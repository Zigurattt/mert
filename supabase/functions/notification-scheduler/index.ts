import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const APP_URL = "https://crlseucbcjeqpgrvlnzl.lovable.app";

// Helper function to send email via send-email-notification edge function
async function sendEmail(to: string, subject: string, template: string, data: any) {
  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const response = await fetch(`${supabaseUrl}/functions/v1/send-email-notification`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to, subject, template, data }),
    });
    if (response.ok) {
      console.log(`Email sent to ${to}`);
    }
  } catch (error) {
    console.error('Email send error:', error);
  }
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    console.log('Starting notification scheduler...');

    const now = new Date();
    const oneDayFromNow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const oneHourFromNow = new Date(now.getTime() + 60 * 60 * 1000);

    // 1. Check for upcoming appointment deadlines (24 hours and 1 hour before)
    console.log('Checking upcoming appointments...');
    
    const { data: upcomingAppointments, error: appointmentError } = await supabase
      .from('appointments')
      .select(`
        id,
        appointment_date,
        start_time,
        status,
        workflow_status,
        client_id,
        lawyer_id,
        document_upload_deadline,
        remaining_payment_deadline,
        clients(id, user_id, name),
        lawyers(id, user_id, name)
      `)
      .gte('appointment_date', now.toISOString().split('T')[0])
      .lte('appointment_date', oneDayFromNow.toISOString().split('T')[0])
      .in('status', ['confirmed', 'pending']);

    if (appointmentError) {
      console.error('Error fetching appointments:', appointmentError);
    } else {
      console.log(`Found ${upcomingAppointments?.length || 0} upcoming appointments`);
      
      for (const _appointment of upcomingAppointments || []) {
        const appointment: any = _appointment;
        const appointmentDateTime = new Date(`${appointment.appointment_date}T${appointment.start_time}`);
        const hoursUntil = (appointmentDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);
        
        // Check if notification already sent
        const { data: existingNotification } = await supabase
          .from('notifications')
          .select('id')
          .eq('related_id', appointment.id)
          .eq('type', 'deadline')
          .gte('created_at', new Date(now.getTime() - 23 * 60 * 60 * 1000).toISOString())
          .limit(1);

        if (existingNotification && existingNotification.length > 0) {
          console.log(`Notification already sent for appointment ${appointment.id}`);
          continue;
        }

        // Send 24 hour reminder
        if (hoursUntil <= 24 && hoursUntil > 23) {
          console.log(`Sending 24h reminder for appointment ${appointment.id}`);
          
          // Notify client with email
          if (appointment.clients?.user_id) {
            await supabase.from('notifications').insert({
              user_id: appointment.clients.user_id,
              title: 'Randevu Hatırlatması - 24 Saat',
              message: `Yarın saat ${appointment.start_time}'da randevunuz var. Hazırlıklarınızı kontrol edin.`,
              type: 'deadline',
              related_id: appointment.id,
              related_type: 'appointment'
            });
            
            // Get client email and send
            const { data: clientAuth } = await supabase.auth.admin.getUserById(appointment.clients.user_id);
            if (clientAuth?.user?.email) {
              await sendEmail(
                clientAuth.user.email,
                '📅 Yarın Randevunuz Var!',
                'appointment_reminder_24h',
                {
                  userName: appointment.clients.name,
                  userType: 'client',
                  otherPartyName: appointment.lawyers?.name,
                  appointmentDate: appointment.appointment_date,
                  appointmentTime: appointment.start_time,
                  dashboardUrl: `${APP_URL}/client-dashboard`
                }
              );
            }
          }
          
          // Notify lawyer
          if (appointment.lawyers?.user_id) {
            await supabase.from('notifications').insert({
              user_id: appointment.lawyers.user_id,
              title: 'Randevu Hatırlatması - 24 Saat',
              message: `Yarın saat ${appointment.start_time}'da ${appointment.clients?.name || 'müvekkil'} ile randevunuz var.`,
              type: 'deadline',
              related_id: appointment.id,
              related_type: 'appointment'
            });
          }
        }
        
        // Send 1 hour reminder
        if (hoursUntil <= 1 && hoursUntil > 0) {
          console.log(`Sending 1h reminder for appointment ${appointment.id}`);
          
          if (appointment.clients?.user_id) {
            await supabase.from('notifications').insert({
              user_id: appointment.clients.user_id,
              title: 'Randevu Başlamak Üzere!',
              message: `Randevunuz 1 saat içinde başlayacak. Görüşmeye hazır olun.`,
              type: 'deadline',
              related_id: appointment.id,
              related_type: 'appointment'
            });
          }
          
          if (appointment.lawyers?.user_id) {
            await supabase.from('notifications').insert({
              user_id: appointment.lawyers.user_id,
              title: 'Randevu Başlamak Üzere!',
              message: `${appointment.clients?.name || 'Müvekkil'} ile randevunuz 1 saat içinde başlayacak.`,
              type: 'deadline',
              related_id: appointment.id,
              related_type: 'appointment'
            });
          }
        }

        // Check document upload deadline
        if (appointment.document_upload_deadline) {
          const deadlineDate = new Date(appointment.document_upload_deadline);
          const hoursUntilDeadline = (deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60);
          
          if (hoursUntilDeadline <= 24 && hoursUntilDeadline > 0) {
            console.log(`Document deadline approaching for appointment ${appointment.id}`);
            
            if (appointment.clients?.user_id) {
              await supabase.from('notifications').insert({
                user_id: appointment.clients.user_id,
                title: 'Belge Yükleme Tarihi Yaklaşıyor!',
                message: `Belge yükleme süreniz ${hoursUntilDeadline < 1 ? '1 saatten az' : Math.floor(hoursUntilDeadline) + ' saat'} içinde doluyor.`,
                type: 'deadline',
                related_id: appointment.id,
                related_type: 'appointment'
              });
            }
          }
        }

        // Check remaining payment deadline
        if (appointment.remaining_payment_deadline) {
          const paymentDeadline = new Date(appointment.remaining_payment_deadline);
          const hoursUntilPayment = (paymentDeadline.getTime() - now.getTime()) / (1000 * 60 * 60);
          
          if (hoursUntilPayment <= 24 && hoursUntilPayment > 0) {
            console.log(`Payment deadline approaching for appointment ${appointment.id}`);
            
            if (appointment.clients?.user_id) {
              await supabase.from('notifications').insert({
                user_id: appointment.clients.user_id,
                title: 'Ödeme Tarihi Yaklaşıyor!',
                message: `Kalan ödeme süreniz ${hoursUntilPayment < 1 ? '1 saatten az' : Math.floor(hoursUntilPayment) + ' saat'} içinde doluyor.`,
                type: 'deadline',
                related_id: appointment.id,
                related_type: 'appointment'
              });
            }
          }
        }
      }
    }

    // 2. Check for expiring case listings
    console.log('Checking expiring case listings...');
    
    const { data: expiringListings, error: listingError } = await supabase
      .from('case_listings')
      .select('id, title, expires_at, client_id, clients(user_id, name)')
      .lte('expires_at', oneDayFromNow.toISOString())
      .gte('expires_at', now.toISOString())
      .eq('status', 'open');

    if (listingError) {
      console.error('Error fetching case listings:', listingError);
    } else {
      console.log(`Found ${expiringListings?.length || 0} expiring case listings`);
      
      for (const _listing of expiringListings || []) {
        const listing: any = _listing;
        const expiresAt = new Date(listing.expires_at);
        const hoursUntil = (expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60);
        
        // Check if notification already sent
        const { data: existingNotification } = await supabase
          .from('notifications')
          .select('id')
          .eq('related_id', listing.id)
          .eq('type', 'case_deadline')
          .gte('created_at', new Date(now.getTime() - 23 * 60 * 60 * 1000).toISOString())
          .limit(1);

        if (existingNotification && existingNotification.length > 0) continue;
        
        if (listing.clients?.user_id) {
          await supabase.from('notifications').insert({
            user_id: listing.clients.user_id,
            title: 'Dava İlanı Süresi Doluyor!',
            message: `"${listing.title}" ilanınızın süresi ${hoursUntil < 1 ? '1 saatten az' : Math.floor(hoursUntil) + ' saat'} içinde doluyor.`,
            type: 'case_deadline',
            related_id: listing.id,
            related_type: 'case_listing'
          });
        }
      }
    }

    // 3. Check for incomplete lawyer profiles
    console.log('Checking incomplete lawyer profiles...');
    
    const { data: incompleteLawyers, error: lawyerError } = await supabase
      .from('lawyers')
      .select('id, user_id, name, bio, profile_image, cv_file, bar_registry_number')
      .eq('approval_status', 'approved')
      .eq('is_active', true);

    if (lawyerError) {
      console.error('Error fetching lawyers:', lawyerError);
    } else {
      for (const lawyer of incompleteLawyers || []) {
        const missingFields: string[] = [];
        
        if (!lawyer.bio || lawyer.bio.length < 50) missingFields.push('biyografi');
        if (!lawyer.profile_image) missingFields.push('profil fotoğrafı');
        if (!lawyer.cv_file) missingFields.push('özgeçmiş');
        if (!lawyer.bar_registry_number) missingFields.push('baro sicil numarası');
        
        if (missingFields.length > 0) {
          // Check if we already sent a profile reminder this week
          const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          
          const { data: existingReminder } = await supabase
            .from('notifications')
            .select('id')
            .eq('user_id', lawyer.user_id)
            .eq('type', 'profile_incomplete')
            .gte('created_at', oneWeekAgo.toISOString())
            .limit(1);

          if (!existingReminder || existingReminder.length === 0) {
            console.log(`Sending profile completion reminder to lawyer ${lawyer.id}`);
            
            await supabase.from('notifications').insert({
              user_id: lawyer.user_id,
              title: 'Profilinizi Tamamlayın',
              message: `Eksik bilgiler: ${missingFields.join(', ')}. Tam profil daha fazla müvekkil çeker!`,
              type: 'profile_incomplete',
              related_id: lawyer.id,
              related_type: 'lawyer_profile'
            });
          }
        }
      }
    }

    // 4. Check for incomplete client profiles  
    console.log('Checking incomplete client profiles...');
    
    const { data: incompleteClients, error: clientError } = await supabase
      .from('clients')
      .select('id, user_id, name, phone');

    if (clientError) {
      console.error('Error fetching clients:', clientError);
    } else {
      for (const client of incompleteClients || []) {
        const missingFields: string[] = [];
        
        if (!client.phone) missingFields.push('telefon numarası');
        if (!client.name || client.name === 'Kullanıcı') missingFields.push('isim');
        
        if (missingFields.length > 0) {
          const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          
          const { data: existingReminder } = await supabase
            .from('notifications')
            .select('id')
            .eq('user_id', client.user_id)
            .eq('type', 'profile_incomplete')
            .gte('created_at', oneWeekAgo.toISOString())
            .limit(1);

          if (!existingReminder || existingReminder.length === 0) {
            console.log(`Sending profile completion reminder to client ${client.id}`);
            
            await supabase.from('notifications').insert({
              user_id: client.user_id,
              title: 'Profilinizi Tamamlayın',
              message: `Eksik bilgiler: ${missingFields.join(', ')}. Profil bilgilerinizi tamamlayın.`,
              type: 'profile_incomplete',
              related_id: client.id,
              related_type: 'client_profile'
            });
          }
        }
      }
    }

    console.log('Notification scheduler completed successfully');

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Notifications processed successfully',
        timestamp: now.toISOString()
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    );

  } catch (error: any) {
    console.error('Error in notification scheduler:', error);
    return new Response(
      JSON.stringify({ error: error?.message ?? String(error) }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    );
  }
});
