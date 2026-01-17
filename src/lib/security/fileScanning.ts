/**
 * File Scanning Utilities
 * File upload scanning için yardımcı fonksiyonlar
 */

import { supabase } from '@/integrations/supabase/client';

export interface FileScanResult {
  success: boolean;
  status: 'clean' | 'infected' | 'error' | 'pending';
  threatName?: string;
  error?: string;
}

// Tehlikeli dosya uzantıları
const DANGEROUS_EXTENSIONS = [
  '.exe', '.bat', '.cmd', '.com', '.pif', '.scr', '.vbs', '.vbe',
  '.js', '.jse', '.ws', '.wsf', '.wsc', '.wsh', '.ps1', '.ps1xml',
  '.ps2', '.ps2xml', '.psc1', '.psc2', '.msc', '.msi', '.msp',
  '.reg', '.scf', '.lnk', '.inf', '.dll', '.sys', '.drv'
];

// İzin verilen MIME türleri
const ALLOWED_MIME_TYPES: Record<string, string[]> = {
  image: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'],
  document: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain',
    'text/csv'
  ],
  all: [
    'image/jpeg', 'image/png', 'image/gif', 'image/webp',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
};

/**
 * Dosya uzantısını kontrol et
 */
export const hasValidExtension = (filename: string): boolean => {
  const extension = filename.toLowerCase().slice(filename.lastIndexOf('.'));
  return !DANGEROUS_EXTENSIONS.includes(extension);
};

/**
 * MIME türünü kontrol et
 */
export const hasValidMimeType = (
  mimeType: string,
  category: 'image' | 'document' | 'all' = 'all'
): boolean => {
  const allowedTypes = ALLOWED_MIME_TYPES[category] || ALLOWED_MIME_TYPES.all;
  return allowedTypes.includes(mimeType);
};

/**
 * Dosya boyutunu kontrol et
 */
export const hasValidSize = (
  size: number,
  maxSizeMB: number = 10
): boolean => {
  const maxBytes = maxSizeMB * 1024 * 1024;
  return size <= maxBytes;
};

/**
 * Dosya başlığını (magic bytes) kontrol et
 */
export const validateMagicBytes = async (file: File): Promise<boolean> => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    
    reader.onloadend = () => {
      const arr = new Uint8Array(reader.result as ArrayBuffer).subarray(0, 8);
      const header = Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('');
      
      // Bilinen dosya imzaları
      const signatures: Record<string, string[]> = {
        jpeg: ['ffd8ff'],
        png: ['89504e47'],
        gif: ['47494638'],
        pdf: ['25504446'],
        docx: ['504b0304'],
        doc: ['d0cf11e0']
      };

      // Dosya tipine göre imza kontrolü
      if (file.type.includes('jpeg') || file.type.includes('jpg')) {
        resolve(signatures.jpeg.some(sig => header.startsWith(sig)));
      } else if (file.type.includes('png')) {
        resolve(signatures.png.some(sig => header.startsWith(sig)));
      } else if (file.type.includes('gif')) {
        resolve(signatures.gif.some(sig => header.startsWith(sig)));
      } else if (file.type.includes('pdf')) {
        resolve(signatures.pdf.some(sig => header.startsWith(sig)));
      } else if (file.type.includes('document') || file.type.includes('msword')) {
        resolve(
          signatures.docx.some(sig => header.startsWith(sig)) ||
          signatures.doc.some(sig => header.startsWith(sig))
        );
      } else {
        // Bilinmeyen tip için geçerli kabul et (sunucu tarafında kontrol edilecek)
        resolve(true);
      }
    };

    reader.onerror = () => resolve(false);
    reader.readAsArrayBuffer(file.slice(0, 8));
  });
};

/**
 * Kapsamlı dosya doğrulaması
 */
export const validateFile = async (
  file: File,
  options: {
    category?: 'image' | 'document' | 'all';
    maxSizeMB?: number;
    checkMagicBytes?: boolean;
  } = {}
): Promise<{ valid: boolean; errors: string[] }> => {
  const errors: string[] = [];
  const { category = 'all', maxSizeMB = 10, checkMagicBytes = true } = options;

  // Uzantı kontrolü
  if (!hasValidExtension(file.name)) {
    errors.push('Bu dosya türü güvenlik nedeniyle kabul edilmiyor');
  }

  // MIME türü kontrolü
  if (!hasValidMimeType(file.type, category)) {
    errors.push('Geçersiz dosya türü');
  }

  // Boyut kontrolü
  if (!hasValidSize(file.size, maxSizeMB)) {
    errors.push(`Dosya boyutu ${maxSizeMB}MB'dan küçük olmalıdır`);
  }

  // Magic bytes kontrolü
  if (checkMagicBytes) {
    const validMagicBytes = await validateMagicBytes(file);
    if (!validMagicBytes) {
      errors.push('Dosya içeriği beklenen türle eşleşmiyor');
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
};

/**
 * Dosya tarama kaydı oluştur
 */
export const createFileScanRecord = async (
  fileUploadId: string,
  filePath: string
): Promise<string | null> => {
  try {
    const { data, error } = await supabase
      .from('file_scan_logs')
      .insert({
        file_upload_id: fileUploadId,
        file_path: filePath,
        scan_status: 'pending'
      })
      .select('id')
      .single();

    if (error) {
      console.error('File scan record error:', error);
      return null;
    }

    return data.id;
  } catch (error) {
    console.error('File scan record exception:', error);
    return null;
  }
};

/**
 * Dosya tarama durumunu güncelle
 */
export const updateFileScanStatus = async (
  scanId: string,
  status: 'scanning' | 'clean' | 'infected' | 'error',
  threatName?: string
): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('file_scan_logs')
      .update({
        scan_status: status,
        threat_name: threatName,
        scanned_at: new Date().toISOString()
      })
      .eq('id', scanId);

    return !error;
  } catch (error) {
    console.error('File scan update error:', error);
    return false;
  }
};

/**
 * Dosyanın tarama durumunu kontrol et
 */
export const getFileScanStatus = async (
  filePath: string
): Promise<FileScanResult> => {
  try {
    const { data, error } = await supabase
      .from('file_scan_logs')
      .select('scan_status, threat_name')
      .eq('file_path', filePath)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      return { success: false, status: 'error', error: error.message };
    }

    if (!data) {
      return { success: true, status: 'pending' };
    }

    return {
      success: true,
      status: data.scan_status as FileScanResult['status'],
      threatName: data.threat_name || undefined
    };
  } catch (error) {
    return { success: false, status: 'error', error: 'Tarama durumu alınamadı' };
  }
};
