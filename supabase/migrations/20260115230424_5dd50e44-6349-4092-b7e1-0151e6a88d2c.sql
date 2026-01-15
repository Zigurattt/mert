-- Insert test services for Mert Hamza (ID: 804bd8f3-9c3d-49a8-b591-806a27c88744)
-- These are test data for: Hukuki Danışmanlık, Ceza Hukuku, Medeni Hukuk, İş Hukuku

INSERT INTO public.lawyer_services (lawyer_id, service_name, description, price, duration, is_active)
VALUES
  -- Hukuki Danışmanlık (Online/Yüzyüze)
  ('804bd8f3-9c3d-49a8-b591-806a27c88744', 'Hukuki Danışmanlık (Online)', 'Online görüşme ile hukuki danışmanlık hizmeti', 4500, 60, true),
  ('804bd8f3-9c3d-49a8-b591-806a27c88744', 'Hukuki Danışmanlık (Yüzyüze)', 'Ofiste yüzyüze hukuki danışmanlık', 6000, 60, true),
  
  -- Ceza Hukuku
  ('804bd8f3-9c3d-49a8-b591-806a27c88744', 'Ceza Davası - Sulh Ceza', 'Sulh Ceza Mahkemesi davaları', 18000, 180, true),
  ('804bd8f3-9c3d-49a8-b591-806a27c88744', 'Ceza Davası - Asliye Ceza', 'Asliye Ceza Mahkemesi davaları', 45000, 240, true),
  ('804bd8f3-9c3d-49a8-b591-806a27c88744', 'Ceza Davası - Ağır Ceza', 'Ağır Ceza Mahkemesi davaları', 75000, 300, true),
  ('804bd8f3-9c3d-49a8-b591-806a27c88744', 'Ceza Soruşturması Takibi', 'Savcılık aşamasında takip', 15000, 120, true),
  
  -- Medeni Hukuk
  ('804bd8f3-9c3d-49a8-b591-806a27c88744', 'Boşanma Davası (Anlaşmalı)', 'Anlaşmalı boşanma davası', 25000, 120, true),
  ('804bd8f3-9c3d-49a8-b591-806a27c88744', 'Boşanma Davası (Çekişmeli)', 'Çekişmeli boşanma davası', 55000, 240, true),
  ('804bd8f3-9c3d-49a8-b591-806a27c88744', 'Velayet Davası', 'Çocuk velayeti davaları', 40000, 180, true),
  ('804bd8f3-9c3d-49a8-b591-806a27c88744', 'Nafaka Davası', 'Nafaka talebi/artırım davaları', 20000, 120, true),
  ('804bd8f3-9c3d-49a8-b591-806a27c88744', 'Miras Davası', 'Miras paylaşımı ve tenkis davaları', 50000, 240, true),
  
  -- İş Hukuku
  ('804bd8f3-9c3d-49a8-b591-806a27c88744', 'İşe İade Davası', 'İşe iade ve tazminat davaları', 35000, 180, true),
  ('804bd8f3-9c3d-49a8-b591-806a27c88744', 'Kıdem/İhbar Tazminatı Davası', 'Tazminat alacağı davaları', 30000, 150, true),
  ('804bd8f3-9c3d-49a8-b591-806a27c88744', 'İş Kazası Davası', 'İş kazası tazminat davaları', 60000, 240, true),
  ('804bd8f3-9c3d-49a8-b591-806a27c88744', 'Arabuluculuk (İş Uyuşmazlıkları)', 'İş hukuku arabuluculuk görüşmesi', 12000, 90, true);

-- Update lawyer specialization to include test specializations
UPDATE public.lawyers 
SET specialization = 'Ceza Hukuku, Medeni Hukuk, İş Hukuku, Hukuki Danışmanlık',
    location = 'İstanbul, Kadıköy'
WHERE id = '804bd8f3-9c3d-49a8-b591-806a27c88744';