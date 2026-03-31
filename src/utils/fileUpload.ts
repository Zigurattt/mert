import { supabase } from '@/integrations/supabase/client';
import { validateFile, sanitizeFileName } from '@/lib/validations/file-upload';
import { convertToWebP } from '@/utils/imageOptimizer';

interface UploadResult {
  success: boolean;
  url?: string;
  path?: string;
  error?: string;
}

/**
 * Securely upload an image file to Supabase Storage
 */
export const uploadImage = async (
  file: File,
  bucket: 'lawyer-profiles' | 'lawyer-cvs' = 'lawyer-profiles',
  prefix: string = 'profile'
): Promise<UploadResult> => {
  try {
    // Validate file
    const validation = validateFile(file, 'image');
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    // Convert to WebP for better performance
    const optimizedFile = await convertToWebP(file);

    // Sanitize filename
    const fileExt = optimizedFile.name.split('.').pop()?.toLowerCase();
    const sanitizedName = sanitizeFileName(optimizedFile.name.replace(`.${fileExt}`, ''));
    const fileName = `${prefix}-${Date.now()}-${sanitizedName}.${fileExt}`;

    // Upload to Supabase
    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(fileName, optimizedFile, {
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      return { success: false, error: 'Dosya yüklenirken hata oluştu' };
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(fileName);

    // Log upload to database
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase.from('file_uploads').insert({
        user_id: user.id,
        file_name: fileName,
        file_size: optimizedFile.size,
        mime_type: optimizedFile.type,
        storage_path: fileName,
        upload_type: 'profile_image'
      });
    }

    return {
      success: true,
      url: urlData.publicUrl,
      path: fileName
    };
  } catch (error) {
    console.error('Upload exception:', error);
    return { success: false, error: 'Beklenmeyen bir hata oluştu' };
  }
};

/**
 * Securely upload a document file to Supabase Storage
 */
export const uploadDocument = async (
  file: File,
  bucket: 'lawyer-cvs' = 'lawyer-cvs',
  prefix: string = 'cv'
): Promise<UploadResult> => {
  try {
    // Validate file
    const validation = validateFile(file, 'document');
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    // Sanitize filename
    const fileExt = file.name.split('.').pop()?.toLowerCase();
    const sanitizedName = sanitizeFileName(file.name.replace(`.${fileExt}`, ''));
    const fileName = `${prefix}-${Date.now()}-${sanitizedName}.${fileExt}`;

    // Upload to Supabase
    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      return { success: false, error: 'Dosya yüklenirken hata oluştu' };
    }

    // Log upload to database
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase.from('file_uploads').insert({
        user_id: user.id,
        file_name: fileName,
        file_size: file.size,
        mime_type: file.type,
        storage_path: fileName,
        upload_type: 'cv'
      });
    }

    return {
      success: true,
      path: fileName
    };
  } catch (error) {
    console.error('Upload exception:', error);
    return { success: false, error: 'Beklenmeyen bir hata oluştu' };
  }
};

/**
 * Delete a file from Supabase Storage
 */
export const deleteFile = async (
  path: string,
  bucket: 'lawyer-profiles' | 'lawyer-cvs'
): Promise<{ success: boolean; error?: string }> => {
  try {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([path]);

    if (error) {
      console.error('Delete error:', error);
      return { success: false, error: 'Dosya silinirken hata oluştu' };
    }

    return { success: true };
  } catch (error) {
    console.error('Delete exception:', error);
    return { success: false, error: 'Beklenmeyen bir hata oluştu' };
  }
};
