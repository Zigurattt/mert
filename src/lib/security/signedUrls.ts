/**
 * Signed URL Utilities
 * Private storage + signed URL desteği
 */

import { supabase } from '@/integrations/supabase/client';

export interface SignedUrlResult {
  success: boolean;
  url?: string;
  expiresAt?: Date;
  error?: string;
}

export interface SignedUrlOptions {
  expiresIn?: number; // saniye cinsinden, varsayılan 3600 (1 saat)
  download?: boolean;
  transform?: {
    width?: number;
    height?: number;
    quality?: number;
  };
}

/**
 * Private storage'dan signed URL oluştur
 */
export const createSignedUrl = async (
  bucket: string,
  filePath: string,
  options: SignedUrlOptions = {}
): Promise<SignedUrlResult> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: 'Kullanıcı oturumu bulunamadı' };
    }

    const expiresIn = options.expiresIn || 3600; // Varsayılan 1 saat
    const expiresAt = new Date(Date.now() + expiresIn * 1000);

    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrl(filePath, expiresIn, {
        download: options.download,
        transform: options.transform
      });

    if (error) {
      console.error('Signed URL error:', error);
      return { success: false, error: 'URL oluşturulamadı' };
    }

    // Erişim logunu kaydet
    await logSignedUrlAccess(user.id, bucket, filePath, expiresAt);

    return {
      success: true,
      url: data.signedUrl,
      expiresAt
    };
  } catch (error) {
    console.error('Signed URL exception:', error);
    return { success: false, error: 'Beklenmeyen bir hata oluştu' };
  }
};

/**
 * Toplu signed URL oluştur
 */
export const createSignedUrls = async (
  bucket: string,
  filePaths: string[],
  expiresIn: number = 3600
): Promise<{ path: string; url: string | null }[]> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return filePaths.map(path => ({ path, url: null }));
    }

    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrls(filePaths, expiresIn);

    if (error) {
      console.error('Bulk signed URL error:', error);
      return filePaths.map(path => ({ path, url: null }));
    }

    // Her URL için log kaydet
    const expiresAt = new Date(Date.now() + expiresIn * 1000);
    await Promise.all(
      filePaths.map(path => logSignedUrlAccess(user.id, bucket, path, expiresAt))
    );

    return data.map(item => ({
      path: item.path || '',
      url: item.signedUrl || null
    }));
  } catch (error) {
    console.error('Bulk signed URL exception:', error);
    return filePaths.map(path => ({ path, url: null }));
  }
};

/**
 * Signed URL erişimini logla
 */
const logSignedUrlAccess = async (
  userId: string,
  bucketName: string,
  filePath: string,
  expiresAt: Date
): Promise<void> => {
  try {
    await supabase.rpc('log_signed_url_generation', {
      p_user_id: userId,
      p_bucket_name: bucketName,
      p_file_path: filePath,
      p_expires_at: expiresAt.toISOString()
    });
  } catch (error) {
    console.error('Signed URL log error:', error);
  }
};

/**
 * Dosya indirme için güvenli link oluştur
 */
export const getSecureDownloadUrl = async (
  bucket: string,
  filePath: string,
  filename?: string
): Promise<SignedUrlResult> => {
  return createSignedUrl(bucket, filePath, {
    expiresIn: 300, // 5 dakika - indirmeler için kısa süre
    download: true
  });
};

/**
 * Resim önizleme için optimize edilmiş signed URL
 */
export const getImagePreviewUrl = async (
  bucket: string,
  filePath: string,
  width: number = 400,
  quality: number = 80
): Promise<SignedUrlResult> => {
  return createSignedUrl(bucket, filePath, {
    expiresIn: 3600,
    transform: {
      width,
      quality
    }
  });
};

/**
 * Bucket'ın public olup olmadığını kontrol et
 */
export const isBucketPublic = (bucket: string): boolean => {
  const publicBuckets = ['lawyer-profiles'];
  return publicBuckets.includes(bucket);
};

/**
 * Dosya URL'si getir (public veya signed)
 */
export const getFileUrl = async (
  bucket: string,
  filePath: string
): Promise<string | null> => {
  if (isBucketPublic(bucket)) {
    // Public bucket için doğrudan URL
    const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
    return data.publicUrl;
  }

  // Private bucket için signed URL
  const result = await createSignedUrl(bucket, filePath);
  return result.url || null;
};
