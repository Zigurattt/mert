-- Mert Hamza'nın 3 aylık müsaitlik planı (random boşluklarla)
-- Lawyer ID: 804bd8f3-9c3d-49a8-b591-806a27c88744

-- Önce mevcut hizmetlerin açıklamalarını AAÜT bazlı ve müvekkil dostu hale getir
-- Süreleri kaldır, müvekkil anlayacağı açıklamalar ekle

UPDATE lawyer_services 
SET 
  description = CASE 
    WHEN service_name ILIKE '%danışmanlık%online%' THEN 'Hukuki sorununuz hakkında online görüşme ile ön bilgi alabilirsiniz. AAÜT asgari tarifesine uygun ücretlendirilir.'
    WHEN service_name ILIKE '%danışmanlık%yüz yüze%' THEN 'Avukat bürosunda yüz yüze görüşerek durumunuzu detaylı değerlendirebilirsiniz.'
    WHEN service_name ILIKE '%ceza%soruşturma%' THEN 'Savcılık aşamasında haklarınızı koruyoruz. İfade öncesi ve sonrası destek.'
    WHEN service_name ILIKE '%ceza%ağır%' THEN 'Ağır ceza mahkemesinde görülen ciddi suçlamalarda savunma hizmeti.'
    WHEN service_name ILIKE '%ceza%asliye%' THEN 'Asliye ceza mahkemesinde görülen suçlamalarda savunma hizmeti.'
    WHEN service_name ILIKE '%ceza davası%' THEN 'Ceza davalarında savunma ve hukuki temsil hizmeti.'
    WHEN service_name ILIKE '%boşanma%anlaşmalı%' THEN 'Eşler arasında anlaşma sağlanmış boşanma davası. Daha hızlı ve az masraflı süreç.'
    WHEN service_name ILIKE '%boşanma%çekişmeli%' THEN 'Anlaşmazlık olan boşanma davası. Mal paylaşımı, nafaka, velayet konularını içerir.'
    WHEN service_name ILIKE '%velayet%' THEN 'Çocuğunuzun velayeti için açılan davalarda temsil hizmeti.'
    WHEN service_name ILIKE '%nafaka%' THEN 'Nafaka talebi veya nafaka artırım/azaltım davalarında destek.'
    WHEN service_name ILIKE '%işe iade%' THEN 'Haksız fesih durumunda işe geri dönüş davası açılır.'
    WHEN service_name ILIKE '%kıdem%ihbar%' THEN 'İşten çıkarılma sonrası hak ettiğiniz tazminatları talep ederiz.'
    WHEN service_name ILIKE '%iş kazası%' THEN 'İş kazası sonucu tazminat haklarınız için hukuki destek.'
    WHEN service_name ILIKE '%mobbing%' THEN 'İşyerinde psikolojik tacize karşı hukuki mücadele.'
    ELSE description
  END,
  duration = NULL
WHERE lawyer_id = '804bd8f3-9c3d-49a8-b591-806a27c88744';

-- Mert Hamza için 3 aylık müsaitlik slotları ekle (Ocak, Şubat, Mart 2026)
-- Random boşluklar bırakarak

-- Ocak 2026 müsaitlikleri
INSERT INTO lawyer_availability (lawyer_id, date, start_time, end_time, is_available)
SELECT 
  '804bd8f3-9c3d-49a8-b591-806a27c88744',
  d::date,
  '09:00',
  '17:00',
  true
FROM generate_series('2026-01-16'::date, '2026-01-31'::date, '1 day') AS d
WHERE EXTRACT(DOW FROM d) NOT IN (0, 6) -- Hafta sonları hariç
  AND d NOT IN ('2026-01-20', '2026-01-24', '2026-01-28') -- Random boşluklar
ON CONFLICT DO NOTHING;

-- Şubat 2026 müsaitlikleri
INSERT INTO lawyer_availability (lawyer_id, date, start_time, end_time, is_available)
SELECT 
  '804bd8f3-9c3d-49a8-b591-806a27c88744',
  d::date,
  '09:00',
  '17:00',
  true
FROM generate_series('2026-02-01'::date, '2026-02-28'::date, '1 day') AS d
WHERE EXTRACT(DOW FROM d) NOT IN (0, 6)
  AND d NOT IN ('2026-02-04', '2026-02-11', '2026-02-18', '2026-02-25') -- Her Çarşamba boş
ON CONFLICT DO NOTHING;

-- Mart 2026 müsaitlikleri
INSERT INTO lawyer_availability (lawyer_id, date, start_time, end_time, is_available)
SELECT 
  '804bd8f3-9c3d-49a8-b591-806a27c88744',
  d::date,
  '09:00',
  '17:00',
  true
FROM generate_series('2026-03-01'::date, '2026-03-31'::date, '1 day') AS d
WHERE EXTRACT(DOW FROM d) NOT IN (0, 6)
  AND d NOT IN ('2026-03-05', '2026-03-12', '2026-03-19', '2026-03-26') -- Her Perşembe boş
ON CONFLICT DO NOTHING;

-- Nisan 2026 müsaitlikleri (3 aylık periyot için)
INSERT INTO lawyer_availability (lawyer_id, date, start_time, end_time, is_available)
SELECT 
  '804bd8f3-9c3d-49a8-b591-806a27c88744',
  d::date,
  '09:00',
  '17:00',
  true
FROM generate_series('2026-04-01'::date, '2026-04-15'::date, '1 day') AS d
WHERE EXTRACT(DOW FROM d) NOT IN (0, 6)
  AND d NOT IN ('2026-04-07', '2026-04-10') -- Random boşluklar
ON CONFLICT DO NOTHING;