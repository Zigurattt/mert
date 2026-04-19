import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(supabaseUrl, serviceRoleKey);

    // Find appointments where auto_release_date has passed, not yet released, no active dispute
    const { data: releasable, error: fetchError } = await admin
      .from("appointments")
      .select("id, client_id, lawyer_id, auto_release_date, payment_release_status, grand_total, lawyer_net_amount")
      .lte("auto_release_date", new Date().toISOString())
      .eq("status", "completed")
      .or("payment_release_status.is.null,payment_release_status.neq.released")
      .not("auto_release_date", "is", null);

    if (fetchError) {
      console.error("Fetch error:", fetchError);
      return new Response(JSON.stringify({ error: fetchError.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!releasable || releasable.length === 0) {
      return new Response(JSON.stringify({ released: 0, message: "No appointments to auto-release" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let releasedCount = 0;
    const errors: string[] = [];

    for (const appt of releasable) {
      try {
        // Check if there's an active dispute for this appointment
        const { data: disputes } = await admin
          .from("payment_transactions")
          .select("id")
          .eq("appointment_id", appt.id)
          .eq("status", "disputed")
          .limit(1);

        if (disputes && disputes.length > 0) {
          console.log(`Skipping ${appt.id} - has active dispute`);
          continue;
        }

        // Mark appointment as released
        const { error: updateError } = await admin
          .from("appointments")
          .update({
            payment_release_status: "released",
            updated_at: new Date().toISOString(),
          })
          .eq("id", appt.id);

        if (updateError) {
          errors.push(`${appt.id}: ${updateError.message}`);
          continue;
        }

        // Update held payment transactions to released
        await admin
          .from("payment_transactions")
          .update({
            status: "released",
            updated_at: new Date().toISOString(),
            metadata: {
              auto_released: true,
              released_at: new Date().toISOString(),
              release_type: "auto_48h",
            },
          })
          .eq("appointment_id", appt.id)
          .eq("status", "held");

        // Audit log
        await admin.from("audit_logs").insert({
          action: "escrow_auto_released",
          resource_type: "appointment",
          resource_id: appt.id,
          metadata: {
            auto_release_date: appt.auto_release_date,
            amount: appt.grand_total || appt.lawyer_net_amount,
            lawyer_id: appt.lawyer_id,
            release_type: "auto_48h_no_dispute",
          },
        });

        // Notify lawyer
        const { data: lawyer } = await admin
          .from("lawyers")
          .select("user_id")
          .eq("id", appt.lawyer_id)
          .single();

        if (lawyer) {
          await admin.from("notifications").insert({
            user_id: lawyer.user_id,
            title: "Ödeme Serbest Bırakıldı",
            message: "48 saatlik itiraz süresi doldu, ödemeniz otomatik olarak serbest bırakıldı.",
            type: "payment_released",
            related_id: appt.id,
            related_type: "appointment",
          });
        }

        releasedCount++;
      } catch (e) {
        errors.push(`${appt.id}: ${(e as Error).message}`);
      }
    }

    console.log(`Auto-released ${releasedCount}/${releasable.length} appointments`);

    /* === Consultation deposits: 48h auto-release if no agreement === */
    let depositReleased = 0;
    const depositErrors: string[] = [];

    const { data: depositsToRelease } = await admin
      .from("consultation_deposits")
      .select("id, lawyer_id, client_id, consultation_amount, auto_release_date, credited_appointment_id")
      .lte("auto_release_date", new Date().toISOString())
      .eq("status", "consulted")
      .is("credited_appointment_id", null);

    if (depositsToRelease && depositsToRelease.length > 0) {
      for (const dep of depositsToRelease) {
        try {
          const { error: updErr } = await admin
            .from("consultation_deposits")
            .update({
              status: "released_to_lawyer",
              updated_at: new Date().toISOString(),
            })
            .eq("id", dep.id);

          if (updErr) {
            depositErrors.push(`${dep.id}: ${updErr.message}`);
            continue;
          }

          await admin.from("audit_logs").insert({
            action: "consultation_deposit_auto_released",
            resource_type: "consultation_deposit",
            resource_id: dep.id,
            metadata: {
              auto_release_date: dep.auto_release_date,
              consultation_amount: dep.consultation_amount,
              lawyer_id: dep.lawyer_id,
              release_type: "auto_48h_no_agreement",
            },
          });

          const { data: lawyer } = await admin
            .from("lawyers")
            .select("user_id")
            .eq("id", dep.lawyer_id)
            .single();

          if (lawyer) {
            await admin.from("notifications").insert({
              user_id: lawyer.user_id,
              title: "💰 Ön Görüşme Bedeli Hesabınıza Eklendi",
              message: `Görüşme sonrası 48 saatlik itiraz süresi doldu. ${dep.consultation_amount} TL kazancınız haftalık hakediş havuzuna eklendi.`,
              type: "consultation_deposit_released",
              related_id: dep.id,
              related_type: "consultation_deposit",
            });
          }

          depositReleased++;
        } catch (e) {
          depositErrors.push(`${dep.id}: ${(e as Error).message}`);
        }
      }
    }

    console.log(`Consultation deposits auto-released: ${depositReleased}`);

    return new Response(
      JSON.stringify({
        released: releasedCount,
        total: releasable.length,
        deposits_released: depositReleased,
        errors: errors.length > 0 ? errors : undefined,
        deposit_errors: depositErrors.length > 0 ? depositErrors : undefined,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Auto-release error:", err);
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
