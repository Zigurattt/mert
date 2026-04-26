-- 1) lawyers.slug + foreign_languages
ALTER TABLE public.lawyers
  ADD COLUMN IF NOT EXISTS slug TEXT,
  ADD COLUMN IF NOT EXISTS foreign_languages TEXT[] DEFAULT '{}'::TEXT[];

CREATE UNIQUE INDEX IF NOT EXISTS lawyers_slug_unique_idx ON public.lawyers (slug) WHERE slug IS NOT NULL;

-- 2) Slug üretici (Türkçe karakter normalize + çakışmada -2,-3,...)
CREATE OR REPLACE FUNCTION public.generate_lawyer_slug()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  base_slug TEXT;
  candidate TEXT;
  n INT := 1;
BEGIN
  IF NEW.name IS NULL OR length(trim(NEW.name)) = 0 THEN
    RETURN NEW;
  END IF;

  -- Sadece insert'te veya isim değiştiyse üret
  IF TG_OP = 'UPDATE' AND OLD.name = NEW.name AND NEW.slug IS NOT NULL THEN
    RETURN NEW;
  END IF;

  base_slug := lower(NEW.name);
  base_slug := translate(base_slug,
    'çğıİöşüÇĞIÖŞÜâîûÂÎÛ',
    'cgiiosuCGIOSUaiuAIU');
  base_slug := regexp_replace(base_slug, '[^a-z0-9]+', '-', 'g');
  base_slug := regexp_replace(base_slug, '(^-+|-+$)', '', 'g');

  IF base_slug = '' THEN
    base_slug := 'avukat';
  END IF;

  candidate := base_slug;
  WHILE EXISTS (SELECT 1 FROM public.lawyers WHERE slug = candidate AND id <> COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid)) LOOP
    n := n + 1;
    candidate := base_slug || '-' || n::text;
  END LOOP;

  NEW.slug := candidate;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS lawyers_slug_trigger ON public.lawyers;
CREATE TRIGGER lawyers_slug_trigger
  BEFORE INSERT OR UPDATE OF name ON public.lawyers
  FOR EACH ROW EXECUTE FUNCTION public.generate_lawyer_slug();

-- Backfill mevcut avukatlar için
UPDATE public.lawyers SET name = name WHERE slug IS NULL;

-- 3) lawyer_articles
CREATE TABLE IF NOT EXISTS public.lawyer_articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lawyer_id UUID NOT NULL REFERENCES public.lawyers(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL,
  category TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(lawyer_id, slug)
);

CREATE INDEX IF NOT EXISTS lawyer_articles_lawyer_idx ON public.lawyer_articles(lawyer_id);
CREATE INDEX IF NOT EXISTS lawyer_articles_status_idx ON public.lawyer_articles(status, published_at DESC);

ALTER TABLE public.lawyer_articles ENABLE ROW LEVEL SECURITY;

-- Yayımlanmış makaleler herkese açık
CREATE POLICY "Published articles are public"
  ON public.lawyer_articles FOR SELECT
  USING (status = 'published');

-- Avukat kendi makalelerini görür (taslak dahil)
CREATE POLICY "Lawyers view own articles"
  ON public.lawyer_articles FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.lawyers l
    WHERE l.id = lawyer_articles.lawyer_id AND l.user_id = auth.uid()
  ));

CREATE POLICY "Lawyers insert own articles"
  ON public.lawyer_articles FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.lawyers l
    WHERE l.id = lawyer_articles.lawyer_id AND l.user_id = auth.uid()
  ));

CREATE POLICY "Lawyers update own articles"
  ON public.lawyer_articles FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM public.lawyers l
    WHERE l.id = lawyer_articles.lawyer_id AND l.user_id = auth.uid()
  ));

CREATE POLICY "Lawyers delete own articles"
  ON public.lawyer_articles FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM public.lawyers l
    WHERE l.id = lawyer_articles.lawyer_id AND l.user_id = auth.uid()
  ));

CREATE POLICY "Admins manage all articles"
  ON public.lawyer_articles FOR ALL
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 4) TBB uyum trigger'ı: makale title + content
CREATE OR REPLACE FUNCTION public.validate_lawyer_article_compliance()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  combined_text TEXT;
BEGIN
  combined_text := lower(COALESCE(NEW.title,'') || ' ' || COALESCE(NEW.excerpt,'') || ' ' || COALESCE(NEW.content,''));

  IF combined_text ~* 'eski\s+(c\.?\s*)?savcı'
     OR combined_text ~* 'emekli\s+(savcı|hakim|yarg[ıi][çc]|noter)'
     OR combined_text ~* 'eski\s+(noter|milletvekili|bakan|müfettiş|kaymakam|vali|hakim|yarg[ıi][çc])'
  THEN
    RAISE EXCEPTION 'TBB Reklam Yasağı (Madde 6): Geçmiş kamu görevi unvanları makalede kullanılamaz.';
  END IF;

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
    RAISE EXCEPTION 'TBB Reklam Yasağı (Madde 7): Reklam/iddia içerikli ifadeler makalede kullanılamaz.';
  END IF;

  -- published_at otomatik
  IF NEW.status = 'published' AND NEW.published_at IS NULL THEN
    NEW.published_at := now();
  END IF;

  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS lawyer_articles_compliance ON public.lawyer_articles;
CREATE TRIGGER lawyer_articles_compliance
  BEFORE INSERT OR UPDATE ON public.lawyer_articles
  FOR EACH ROW EXECUTE FUNCTION public.validate_lawyer_article_compliance();