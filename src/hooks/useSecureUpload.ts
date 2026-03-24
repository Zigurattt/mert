/**
 * useSecureUpload — Merkezi Güvenli Dosya Yükleme Hook'u
 *
 * Tüm upload noktaları bu hook'u kullanmalıdır.
 * Şu güvenlik katmanlarını uygular:
 *  1. İstemci tarafı magic-bytes + extension + MIME whitelist
 *  2. Supabase Storage'a yükleme
 *  3. Sunucu taraflı AV taraması (scan-file edge function)
 *  4. Karantina: tehditli dosyalar kullanıcıya sunulmaz
 *  5. file_uploads + file_scan_logs kaydı
 *  6. Kısa ömürlü signed URL (15 dk varsayılan)
 */

import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { validateFile as scanValidateFile } from "@/lib/security/fileScanning";
import { sanitizeFileName } from "@/lib/validations/file-upload";

// ─── Tipler ────────────────────────────────────────────────────────────────

export type UploadCategory = "image" | "document" | "legal" | "graduation";
export type UploadBucket =
  | "lawyer-profiles"
  | "lawyer-cvs"
  | "case-documents"
  | "shared-documents"
  | "case-legal-documents"
  | "case-file-documents"
  | "lawyer-graduation-docs";

export interface SecureUploadResult {
  success: boolean;
  fileUploadId?: string;
  filePath?: string;
  signedUrl?: string;
  publicUrl?: string;
  scanStatus?: "clean" | "infected" | "error" | "pending";
  quarantined?: boolean;
  error?: string;
  issues?: string[];
}

export interface SecureUploadOptions {
  bucket: UploadBucket;
  category?: UploadCategory;
  pathPrefix?: string;
  maxSizeMB?: number;
  /** Signed URL süresi (saniye). Varsayılan: 900 (15 dk) */
  signedUrlExpiry?: number;
  /** true: yükleme sonrası AV taraması yap */
  scanAfterUpload?: boolean;
  /** false: tarama 'infected' döndürse bile dosyayı silme */
  blockIfInfected?: boolean;
}

// ─── Yapılandırma ──────────────────────────────────────────────────────────

const CATEGORY_CONFIG: Record<UploadCategory, {
  allowedMime: string[];
  allowedExt: string[];
  maxSizeMB: number;
}> = {
  image: {
    allowedMime: ["image/jpeg", "image/png", "image/webp", "image/gif"],
    allowedExt: ["jpg", "jpeg", "png", "webp", "gif"],
    maxSizeMB: 5,
  },
  document: {
    allowedMime: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "text/plain",
      "text/csv",
    ],
    allowedExt: ["pdf", "doc", "docx", "xls", "xlsx", "txt", "csv"],
    maxSizeMB: 20,
  },
  legal: {
    allowedMime: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "image/jpeg",
      "image/png",
    ],
    allowedExt: ["pdf", "doc", "docx", "jpg", "jpeg", "png"],
    maxSizeMB: 30,
  },
  graduation: {
    allowedMime: ["application/pdf", "image/jpeg", "image/png"],
    allowedExt: ["pdf", "jpg", "jpeg", "png"],
    maxSizeMB: 15,
  },
};

const DANGEROUS_EXTENSIONS = new Set([
  "exe", "bat", "cmd", "com", "pif", "scr", "vbs", "vbe", "js", "jse",
  "ws", "wsf", "wsc", "wsh", "ps1", "ps2", "msc", "msi", "msp", "reg",
  "scf", "lnk", "inf", "dll", "sys", "drv", "bin", "sh", "bash", "zsh",
  "py", "rb", "pl", "php", "asp", "aspx", "jsp", "cgi", "jar", "class",
  "swf", "apk", "ipa", "iso", "dmg", "torrent",
]);

// ─── İstemci Tarafı Ön Validasyon ─────────────────────────────────────────

async function clientValidate(
  file: File,
  category: UploadCategory,
  maxSizeMB: number
): Promise<{ valid: boolean; errors: string[] }> {
  const cfg = CATEGORY_CONFIG[category];
  const errors: string[] = [];

  // Extension kontrolü
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (DANGEROUS_EXTENSIONS.has(ext)) {
    errors.push(`Tehlikeli dosya uzantısı engellendi: .${ext}`);
  } else if (!cfg.allowedExt.includes(ext)) {
    errors.push(`Bu dosya türüne izin verilmiyor: .${ext}`);
  }

  // MIME whitelist
  if (!cfg.allowedMime.includes(file.type)) {
    errors.push(`Geçersiz dosya tipi: ${file.type || "bilinmiyor"}`);
  }

  // Boyut kontrolü
  const limit = Math.min(maxSizeMB, cfg.maxSizeMB);
  if (file.size > limit * 1024 * 1024) {
    errors.push(`Dosya boyutu ${limit}MB sınırını aşıyor`);
  }

  // Magic-bytes (ilk 8 byte) — tarayıcıda
  if (errors.length === 0) {
    const res = await scanValidateFile(file, { category: category === "image" ? "image" : "document", maxSizeMB: limit, checkMagicBytes: true });
    if (!res.valid) errors.push(...res.errors);
  }

  return { valid: errors.length === 0, errors };
}

// ─── Hook ──────────────────────────────────────────────────────────────────

export function useSecureUpload() {
  const [uploading, setUploading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);

  const upload = useCallback(async (
    file: File,
    options: SecureUploadOptions
  ): Promise<SecureUploadResult> => {
    const {
      bucket,
      category = "document",
      pathPrefix = "uploads",
      maxSizeMB = 20,
      signedUrlExpiry = 900,
      scanAfterUpload = true,
      blockIfInfected = true,
    } = options;

    setUploading(true);
    setProgress(0);

    try {
      // ─── Aşama 1: İstemci validasyonu ─────────────────────────────────
      setProgress(10);
      const validation = await clientValidate(file, category, maxSizeMB);
      if (!validation.valid) {
        return {
          success: false,
          error: validation.errors[0],
          issues: validation.errors,
        };
      }

      // ─── Aşama 2: Dosya adını sanitize et ─────────────────────────────
      setProgress(20);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return { success: false, error: "Oturum bulunamadı" };
      }

      const ext = file.name.split(".").pop()?.toLowerCase() ?? "bin";
      const safeName = sanitizeFileName(file.name.replace(`.${ext}`, ""));
      const uniqueId = crypto.randomUUID().split("-")[0];
      const filePath = `${pathPrefix}/${user.id}/${uniqueId}-${safeName}.${ext}`;

      // ─── Aşama 3: Supabase Storage'a yükle ────────────────────────────
      setProgress(40);
      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(filePath, file, {
          cacheControl: "no-cache",
          upsert: false,
          contentType: file.type,
        });

      if (uploadError) {
        console.error("Upload error:", uploadError);
        return { success: false, error: "Dosya yüklenirken hata oluştu" };
      }

      // ─── Aşama 4: file_uploads kaydı ──────────────────────────────────
      setProgress(60);
      const { data: uploadRecord, error: recordError } = await supabase
        .from("file_uploads")
        .insert({
          user_id: user.id,
          file_name: filePath,
          original_name: file.name,
          sanitized_name: `${uniqueId}-${safeName}.${ext}`,
          file_size: file.size,
          mime_type: file.type,
          storage_path: filePath,
          upload_type: category,
          bucket_name: bucket,
          virus_scan_status: "pending",
        })
        .select("id")
        .single();

      const fileUploadId = uploadRecord?.id ?? undefined;

      // ─── Aşama 5: Sunucu taraflı AV taraması ──────────────────────────
      let scanStatus: "clean" | "infected" | "error" | "pending" = "pending";
      let quarantined = false;
      let scanIssues: string[] = [];

      if (scanAfterUpload) {
        setScanning(true);
        setProgress(75);

        try {
          const { data: scanData, error: scanError } = await supabase.functions.invoke("scan-file", {
            body: {
              file_upload_id: fileUploadId,
              bucket_name: bucket,
              file_path: filePath,
              declared_mime: file.type,
              file_name: file.name,
            },
          });

          if (!scanError && scanData) {
            scanStatus = scanData.scan_status ?? "clean";
            scanIssues = scanData.issues ?? [];

            if (scanStatus === "infected" && blockIfInfected) {
              // Dosyayı Storage'dan sil
              await supabase.storage.from(bucket).remove([filePath]);
              quarantined = true;
              return {
                success: false,
                fileUploadId,
                scanStatus,
                quarantined: true,
                issues: scanIssues,
                error: `Güvenlik taraması başarısız: ${scanData.threat_name ?? "Tehdit tespit edildi"}`,
              };
            }
          }
        } catch (scanErr) {
          console.warn("Scan service unavailable:", scanErr);
          scanStatus = "pending"; // Tarama erişilemezse engelleme
        }

        setScanning(false);
      }

      // ─── Aşama 6: Signed URL veya Public URL üret ─────────────────────
      setProgress(90);
      let signedUrl: string | undefined;
      let publicUrl: string | undefined;

      const PUBLIC_BUCKETS = new Set(["lawyer-profiles"]);
      if (PUBLIC_BUCKETS.has(bucket)) {
        const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
        publicUrl = data.publicUrl;
      } else {
        const { data: signed } = await supabase.storage
          .from(bucket)
          .createSignedUrl(filePath, signedUrlExpiry);
        signedUrl = signed?.signedUrl ?? undefined;

        // Erişim logu
        await supabase.from("file_access_logs").insert({
          user_id: user.id,
          file_upload_id: fileUploadId ?? null,
          file_path: filePath,
          bucket_name: bucket,
          access_type: "signed_url",
          signed_url_expires_at: new Date(Date.now() + signedUrlExpiry * 1000).toISOString(),
        });
      }

      setProgress(100);

      return {
        success: true,
        fileUploadId,
        filePath,
        signedUrl,
        publicUrl,
        scanStatus,
        quarantined,
        issues: scanIssues,
      };
    } catch (err) {
      console.error("useSecureUpload error:", err);
      return { success: false, error: "Beklenmeyen bir hata oluştu" };
    } finally {
      setUploading(false);
      setScanning(false);
    }
  }, []);

  /**
   * Mevcut bir dosya için kısa ömürlü signed URL üretir
   * ve erişim log kaydı oluşturur
   */
  const getSecureUrl = useCallback(async (
    bucket: UploadBucket,
    filePath: string,
    expirySeconds = 900
  ): Promise<string | null> => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { data, error } = await supabase.storage
        .from(bucket)
        .createSignedUrl(filePath, expirySeconds);

      if (error || !data?.signedUrl) return null;

      // Log
      if (user) {
        await supabase.from("file_access_logs").insert({
          user_id: user.id,
          file_path: filePath,
          bucket_name: bucket,
          access_type: "signed_url",
          signed_url_expires_at: new Date(Date.now() + expirySeconds * 1000).toISOString(),
        });
      }

      return data.signedUrl;
    } catch {
      return null;
    }
  }, []);

  return { upload, getSecureUrl, uploading, scanning, progress };
}
