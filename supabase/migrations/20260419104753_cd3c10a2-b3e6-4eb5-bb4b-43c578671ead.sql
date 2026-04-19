-- TBB Reklam Yasağı uyumluluk fonksiyonu
CREATE OR REPLACE FUNCTION public.validate_lawyer_profile_compliance()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  combined_text TEXT;
  forbidden_match TEXT;
BEGIN
  combined_text := COALESCE(NEW.name, '') || ' ' || COALESCE(NEW.bio, '');
  combined_text := lower(combined_text);

  -- Yasaklı geçmiş kamu görevi unvanları (Madde 6/5)
  IF combined_text ~* 'eski\s+(c\.?\s*)?savcı'
     OR combined_text ~* 'emekli\s+(savcı|hakim|yarg[ıi][çc]|noter)'
     OR combined_text ~* 'eski\s+(noter|milletvekili|bakan|müfettiş|kaymakam|vali|hakim|yarg[ıi][çc])'
  THEN
    RAISE EXCEPTION 'TBB Reklam Yasağı (Madde 6): Geçmiş kamu görevi unvanları (eski savcı/hakim/noter/milletvekili vb.) profilde belirtilemez.';
  END IF;

  -- Yasaklı reklam/iddia ifadeleri (Madde 7)
  IF combined_text ~* '\ben\s+iyi\b'
     OR combined_text ~* 'garanti(li)?'
     OR combined_text ~* '%\s*100\s+(başarı|kazan)'
     OR combined_text ~* 'kazan(ır|dırırım|dık|dırır)'
     OR combined_text ~* 'davayı\s+kazand'
     OR combined_text ~* 'ödüllü'
     OR combined_text ~* 'lider\s+avukat'
     OR combined_text ~* 'başarı\s+oran'
     OR combined_text ~* '\breferans(lar)?\b'
     OR combined_text ~* 'şampiyon'
  THEN
    RAISE EXCEPTION 'TBB Reklam Yasağı (Madde 7): "En iyi", "garanti", "başarı oranı", "referans", "kazanırım" gibi iddia ve reklam içerikli ifadeler kullanılamaz.';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_validate_lawyer_profile_compliance ON public.lawyers;
CREATE TRIGGER trg_validate_lawyer_profile_compliance
BEFORE INSERT OR UPDATE OF name, bio ON public.lawyers
FOR EACH ROW
EXECUTE FUNCTION public.validate_lawyer_profile_compliance();