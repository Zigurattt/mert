import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { lawyerId, workMode, addressCity, addressDistrict, addressNeighborhood, addressStreet, addressRoad, buildingNo, apartmentNo, addressFull, officeLat, officeLng } = await req.json();

    if (!lawyerId) {
      return new Response(
        JSON.stringify({ error: 'lawyerId is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { data, error } = await supabase
      .from('lawyers')
      .update({
        work_mode: workMode,
        address_city: addressCity,
        address_district: addressDistrict,
        address_neighborhood: addressNeighborhood,
        address_street: addressStreet,
        address_road: addressRoad,
        building_no: buildingNo,
        apartment_no: apartmentNo,
        address_full: addressFull,
        office_lat: officeLat,
        office_lng: officeLng,
        updated_at: new Date().toISOString()
      })
      .eq('id', lawyerId)
      .select()
      .single();

    if (error) {
      console.error('Update error:', error);
      return new Response(
        JSON.stringify({ error: error.message }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: true, data }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
