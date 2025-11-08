import { z } from "zod";

// Allowed MIME types
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
const ALLOWED_DOCUMENT_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
] as const;

// File size limits (in bytes)
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
export const MAX_DOCUMENT_SIZE = 10 * 1024 * 1024; // 10MB

// Image Upload Validation
export const imageUploadSchema = z.object({
  file: z.custom<File>()
    .refine((file) => file instanceof File, "Dosya gereklidir")
    .refine(
      (file) => file.size <= MAX_IMAGE_SIZE,
      `Dosya boyutu ${MAX_IMAGE_SIZE / (1024 * 1024)}MB'dan küçük olmalıdır`
    )
    .refine(
      (file) => ALLOWED_IMAGE_TYPES.includes(file.type as any),
      "Sadece JPEG, PNG ve WEBP dosyaları kabul edilir"
    )
    .refine(
      (file) => {
        // Check file extension matches MIME type
        const ext = file.name.split('.').pop()?.toLowerCase();
        const typeMap: Record<string, string[]> = {
          'image/jpeg': ['jpg', 'jpeg'],
          'image/png': ['png'],
          'image/webp': ['webp']
        };
        return typeMap[file.type]?.includes(ext || '');
      },
      "Dosya uzantısı dosya tipiyle eşleşmiyor"
    )
});

// Document Upload Validation
export const documentUploadSchema = z.object({
  file: z.custom<File>()
    .refine((file) => file instanceof File, "Dosya gereklidir")
    .refine(
      (file) => file.size <= MAX_DOCUMENT_SIZE,
      `Dosya boyutu ${MAX_DOCUMENT_SIZE / (1024 * 1024)}MB'dan küçük olmalıdır`
    )
    .refine(
      (file) => ALLOWED_DOCUMENT_TYPES.includes(file.type as any),
      "Sadece PDF, DOC ve DOCX dosyaları kabul edilir"
    )
    .refine(
      (file) => {
        // Check file extension matches MIME type
        const ext = file.name.split('.').pop()?.toLowerCase();
        const typeMap: Record<string, string[]> = {
          'application/pdf': ['pdf'],
          'application/msword': ['doc'],
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['docx']
        };
        return typeMap[file.type]?.includes(ext || '');
      },
      "Dosya uzantısı dosya tipiyle eşleşmiyor"
    )
});

// File name sanitization
export const sanitizeFileName = (fileName: string): string => {
  return fileName
    .toLowerCase()
    .replace(/[^a-z0-9.-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
};

// Validate file before upload
export const validateFile = (
  file: File,
  type: 'image' | 'document'
): { valid: boolean; error?: string } => {
  try {
    const schema = type === 'image' ? imageUploadSchema : documentUploadSchema;
    schema.parse({ file });
    return { valid: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { valid: false, error: error.issues[0].message };
    }
    return { valid: false, error: 'Dosya doğrulama hatası' };
  }
};

export type ImageUploadData = z.infer<typeof imageUploadSchema>;
export type DocumentUploadData = z.infer<typeof documentUploadSchema>;
