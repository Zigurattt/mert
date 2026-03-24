/**
 * AES-256-GCM Field-Level Encryption
 * Hassas alanlar (TCKN, telefon, adres, dava özeti) için
 * Web Crypto API kullanarak istemci tarafı şifreleme
 */

import { supabase } from '@/integrations/supabase/client';

// Şifrelenecek hassas alan tipleri
export type SensitiveFieldType =
  | 'tc_no'
  | 'passport_no'
  | 'phone'
  | 'address_full'
  | 'case_description'
  | 'opponent_tc_no'
  | 'opponent_passport_no';

export type RecordType = 'client' | 'lawyer' | 'case_party_info' | 'case_listing' | 'appointment';

export interface EncryptedFieldResult {
  success: boolean;
  error?: string;
}

export interface DecryptedFieldResult {
  success: boolean;
  value?: string | null;
  error?: string;
}

// ─── AES-256-GCM ile istemci tarafı şifreleme ───────────────────────────────

/**
 * Metni AES-256-GCM ile şifrele (Web Crypto API)
 * Sunucuya göndermeden önce hassas verileri şifreler
 */
export const encryptAES256 = async (plainText: string, keyBase64: string): Promise<string> => {
  const keyData = Uint8Array.from(atob(keyBase64), c => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('raw', keyData, { name: 'AES-GCM' }, false, ['encrypt']);

  const iv = crypto.getRandomValues(new Uint8Array(12)); // 96-bit IV for GCM
  const encoded = new TextEncoder().encode(plainText);

  const cipherBuffer = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);

  // IV + ciphertext birleştir → base64
  const combined = new Uint8Array(iv.byteLength + cipherBuffer.byteLength);
  combined.set(iv, 0);
  combined.set(new Uint8Array(cipherBuffer), iv.byteLength);

  return btoa(String.fromCharCode(...combined));
};

/**
 * AES-256-GCM ile şifresi çözülmüş metni döndür
 */
export const decryptAES256 = async (cipherBase64: string, keyBase64: string): Promise<string> => {
  const keyData = Uint8Array.from(atob(keyBase64), c => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('raw', keyData, { name: 'AES-GCM' }, false, ['decrypt']);

  const combined = Uint8Array.from(atob(cipherBase64), c => c.charCodeAt(0));
  const iv = combined.slice(0, 12);
  const ciphertext = combined.slice(12);

  const plainBuffer = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext);
  return new TextDecoder().decode(plainBuffer);
};

// ─── Supabase DB katmanı üzerinden şifreli alan yönetimi ─────────────────────

/**
 * Hassas alanı şifreleyerek veritabanına kaydet
 * Doğrudan DB fonksiyonu (pgcrypto AES-256) çağırır
 */
export const saveEncryptedField = async (
  recordId: string,
  recordType: RecordType,
  fieldName: SensitiveFieldType,
  plainValue: string
): Promise<EncryptedFieldResult> => {
  try {
    if (!plainValue || plainValue.trim() === '') {
      return { success: true }; // Boş değer şifrelemeye gerek yok
    }

    const { error } = await supabase.rpc('upsert_encrypted_field', {
      p_record_id: recordId,
      p_record_type: recordType,
      p_field_name: fieldName,
      p_plain_value: plainValue,
    });

    if (error) {
      console.error('Encryption save error:', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error('Encryption exception:', err);
    return { success: false, error: 'Şifreleme sırasında hata oluştu' };
  }
};

/**
 * Şifrelenmiş alanı veritabanından okuyup çöz
 */
export const readEncryptedField = async (
  recordId: string,
  recordType: RecordType,
  fieldName: SensitiveFieldType
): Promise<DecryptedFieldResult> => {
  try {
    const { data, error } = await supabase.rpc('read_encrypted_field', {
      p_record_id: recordId,
      p_record_type: recordType,
      p_field_name: fieldName,
    });

    if (error) {
      console.error('Decryption read error:', error);
      return { success: false, error: error.message };
    }

    return { success: true, value: data };
  } catch (err) {
    console.error('Decryption exception:', err);
    return { success: false, error: 'Şifre çözme sırasında hata oluştu' };
  }
};

/**
 * Bir kaydın birden fazla hassas alanını toplu kaydet
 */
export const saveMultipleEncryptedFields = async (
  recordId: string,
  recordType: RecordType,
  fields: Partial<Record<SensitiveFieldType, string>>
): Promise<{ success: boolean; errors: string[] }> => {
  const errors: string[] = [];

  await Promise.all(
    Object.entries(fields).map(async ([fieldName, value]) => {
      if (value && value.trim() !== '') {
        const result = await saveEncryptedField(
          recordId,
          recordType,
          fieldName as SensitiveFieldType,
          value
        );
        if (!result.success && result.error) {
          errors.push(`${fieldName}: ${result.error}`);
        }
      }
    })
  );

  return { success: errors.length === 0, errors };
};

/**
 * Bir kaydın birden fazla hassas alanını toplu oku
 */
export const readMultipleEncryptedFields = async (
  recordId: string,
  recordType: RecordType,
  fieldNames: SensitiveFieldType[]
): Promise<Partial<Record<SensitiveFieldType, string | null>>> => {
  const results: Partial<Record<SensitiveFieldType, string | null>> = {};

  await Promise.all(
    fieldNames.map(async (fieldName) => {
      const result = await readEncryptedField(recordId, recordType, fieldName);
      results[fieldName] = result.success ? result.value ?? null : null;
    })
  );

  return results;
};

// ─── TC Kimlik No Maskeleme (Görüntüleme için) ───────────────────────────────

/**
 * TC Kimlik No'yu maskele: 123****4567 → güvenli gösterim
 */
export const maskTCKN = (tcno: string | null | undefined): string => {
  if (!tcno || tcno.length < 4) return '***';
  return tcno.substring(0, 3) + '****' + tcno.substring(tcno.length - 4);
};

/**
 * Telefon numarasını maskele: +90 5** *** 5678
 */
export const maskPhone = (phone: string | null | undefined): string => {
  if (!phone || phone.length < 7) return '***';
  const clean = phone.replace(/\D/g, '');
  if (clean.length >= 10) {
    return clean.substring(0, 2) + ' 5** *** ' + clean.substring(clean.length - 4);
  }
  return phone.substring(0, 3) + '****';
};

/**
 * TCKN formatını doğrula (Türk vatandaşlık numarası algoritması)
 */
export const validateTCKN = (value: string): boolean => {
  if (!/^\d{11}$/.test(value)) return false;
  if (value[0] === '0') return false;

  const digits = value.split('').map(Number);

  // 10. hane kontrolü
  const sumOdd = digits[0] + digits[2] + digits[4] + digits[6] + digits[8];
  const sumEven = digits[1] + digits[3] + digits[5] + digits[7];
  const d10 = ((sumOdd * 7) - sumEven) % 10;
  if (d10 !== digits[9]) return false;

  // 11. hane kontrolü
  const sumFirst10 = digits.slice(0, 10).reduce((a, b) => a + b, 0);
  if (sumFirst10 % 10 !== digits[10]) return false;

  return true;
};
