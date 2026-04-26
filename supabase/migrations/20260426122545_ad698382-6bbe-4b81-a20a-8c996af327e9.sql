-- Faz 1: lawyer_services.price kolonunu nullable yap
-- Avukat artık fiyat girmek zorunda değil (TBB Reklam Yasağı Madde 7 uyumu)
ALTER TABLE public.lawyer_services
  ALTER COLUMN price DROP NOT NULL;

-- Yorum: müvekkile bu fiyat artık gösterilmiyor, avukatın iç referansı
COMMENT ON COLUMN public.lawyer_services.price IS
  'DEPRECATED for client display. Internal lawyer reference only. Clients see TBB AAÜT minimum instead. (TBB Reklam Yasağı Madde 7 - Faz 1)';