/**
 * KVKK Uyumlu Hassas Dosya Erişim Loglama
 * Vekaletname, dava dosyası vb. hassas belgelere her erişimde
 * silinemez log kaydı oluşturur.
 */

import { supabase } from "@/integrations/supabase/client";

export type SensitiveAccessType = "view" | "download" | "share" | "print" | "signed_url";

export type SensitiveResourceType =
  | "vekaletname"
  | "dava_dosyasi"
  | "tensip_tutanagi"
  | "taraf_bilgileri"
  | "case_document"
  | "case_file_document"
  | "shared_document"
  | "lawyer_cv"
  | "graduation_doc"
  | "bank_receipt"
  | "meeting_recording";

interface LogAccessParams {
  filePath: string;
  bucketName: string;
  accessType: SensitiveAccessType;
  resourceType: SensitiveResourceType;
  resourceId?: string;
  metadata?: Record<string, unknown>;
}

/**
 * Hassas dosyaya erişimi logla (KVKK uyumlu, silinemez).
 * Hata durumunda sessizce başarısız olur — asıl işlemi engellemez.
 */
export async function logSensitiveFileAccess(params: LogAccessParams): Promise<void> {
  try {
    await supabase.rpc("log_sensitive_file_access", {
      p_file_path: params.filePath,
      p_bucket_name: params.bucketName,
      p_access_type: params.accessType,
      p_resource_type: params.resourceType,
      p_resource_id: params.resourceId ?? null,
      p_user_agent: navigator.userAgent,
      p_session_id: null,
      p_metadata: (params.metadata ?? {}) as unknown as Record<string, string>,
    });
  } catch {
    // Loglama hatası asıl işlemi engellememelidir
    console.warn("[KVKK] Erişim logu kaydedilemedi");
  }
}
