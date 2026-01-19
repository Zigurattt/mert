-- Insert test case listings
INSERT INTO public.case_listings (
  client_id,
  title,
  description,
  specialization,
  budget,
  status,
  expires_at
) VALUES 
(
  'e5333bcc-0a3c-4b11-a046-d9258b88f8e7',
  'İş Kazası Tazminat Davası',
  'İş yerinde meydana gelen kaza sonucu yaralandım. İşveren güvenlik önlemlerini almamıştı. Kaza sonucu 3 ay çalışamadım ve tedavi masraflarım oldu. Maddi ve manevi tazminat talep ediyorum. Kaza raporu, hastane raporları ve tanık ifadeleri mevcut.',
  'İş Hukuku',
  85000,
  'active',
  now() + interval '30 days'
),
(
  'ebc2e134-af49-460e-a85e-aed6ab0d3152',
  'Boşanma ve Velayet Davası',
  'Eşimle anlaşmalı boşanma sürecindeyiz. 2 çocuğumuz var, velayet konusunda anlaşmaya vardık. Nafaka ve mal paylaşımı konularında da mutabıkız. Süreci en kısa sürede tamamlamak istiyoruz.',
  'Aile Hukuku',
  45000,
  'active',
  now() + interval '30 days'
);