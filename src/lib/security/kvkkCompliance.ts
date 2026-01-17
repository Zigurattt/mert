/**
 * KVKK Compliance Utilities
 * KVKK uyumlu veri saklama için yardımcı fonksiyonlar
 */

import { supabase } from '@/integrations/supabase/client';

export interface KVKKConsent {
  consentType: string;
  consentGiven: boolean;
  consentVersion?: string;
}

export interface DataRetentionPolicy {
  tableName: string;
  retentionDays: number;
  description: string;
  legalBasis: string;
}

/**
 * KVKK onayı kaydet
 */
export const recordKVKKConsent = async (
  userId: string,
  consents: KVKKConsent[],
  ipAddress?: string,
  userAgent?: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    const consentRecords = consents.map(consent => ({
      user_id: userId,
      consent_type: consent.consentType,
      consent_given: consent.consentGiven,
      consent_version: consent.consentVersion || '1.0',
      ip_address: ipAddress,
      user_agent: userAgent
    }));

    const { error } = await supabase
      .from('kvkk_consent_logs')
      .insert(consentRecords);

    if (error) {
      console.error('KVKK consent record error:', error);
      return { success: false, error: error.message };
    }

    // Audit log kaydı
    await supabase.from('audit_logs').insert([{
      user_id: userId,
      action: 'kvkk_consent_given',
      resource_type: 'kvkk_consent',
      ip_address: ipAddress || '0.0.0.0',
      user_agent: userAgent,
      metadata: JSON.parse(JSON.stringify({ consents }))
    }]);

    return { success: true };
  } catch (error) {
    console.error('KVKK consent exception:', error);
    return { success: false, error: 'Onay kaydedilemedi' };
  }
};

/**
 * Kullanıcının KVKK onaylarını getir
 */
export const getUserKVKKConsents = async (
  userId: string
): Promise<{ consents: KVKKConsent[]; error?: string }> => {
  try {
    const { data, error } = await supabase
      .from('kvkk_consent_logs')
      .select('consent_type, consent_given, consent_version, created_at, withdrawn_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      return { consents: [], error: error.message };
    }

    // Her onay türü için en son kaydı al
    const latestConsents = new Map<string, KVKKConsent>();
    (data || []).forEach(record => {
      if (!latestConsents.has(record.consent_type)) {
        latestConsents.set(record.consent_type, {
          consentType: record.consent_type,
          consentGiven: record.consent_given && !record.withdrawn_at,
          consentVersion: record.consent_version
        });
      }
    });

    return { consents: Array.from(latestConsents.values()) };
  } catch (error) {
    return { consents: [], error: 'Onaylar alınamadı' };
  }
};

/**
 * KVKK onayını geri çek
 */
export const withdrawKVKKConsent = async (
  userId: string,
  consentType: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    // En son onayı bul ve geri çek
    const { data: latestConsent, error: fetchError } = await supabase
      .from('kvkk_consent_logs')
      .select('id')
      .eq('user_id', userId)
      .eq('consent_type', consentType)
      .is('withdrawn_at', null)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (fetchError || !latestConsent) {
      return { success: false, error: 'Onay bulunamadı' };
    }

    const { error } = await supabase
      .from('kvkk_consent_logs')
      .update({ withdrawn_at: new Date().toISOString() })
      .eq('id', latestConsent.id);

    if (error) {
      return { success: false, error: error.message };
    }

    // Audit log
    await supabase.from('audit_logs').insert({
      user_id: userId,
      action: 'kvkk_consent_withdrawn',
      resource_type: 'kvkk_consent',
      metadata: { consent_type: consentType }
    });

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Onay geri çekilemedi' };
  }
};

/**
 * Veri saklama politikalarını getir
 */
export const getDataRetentionPolicies = async (): Promise<DataRetentionPolicy[]> => {
  try {
    const { data, error } = await supabase
      .from('data_retention_policies')
      .select('table_name, retention_days, description, legal_basis')
      .order('table_name');

    if (error) {
      console.error('Data retention policies error:', error);
      return [];
    }

    return (data || []).map(policy => ({
      tableName: policy.table_name,
      retentionDays: policy.retention_days,
      description: policy.description,
      legalBasis: policy.legal_basis
    }));
  } catch (error) {
    return [];
  }
};

/**
 * Kullanıcı verilerini dışa aktar (KVKK Madde 11)
 */
export const exportUserData = async (
  userId: string
): Promise<{ data: Record<string, unknown>; error?: string }> => {
  try {
    // Kullanıcının tüm verilerini topla
    const [
      clientData,
      lawyerData,
      appointmentsData,
      messagesData,
      paymentsData,
      consentsData
    ] = await Promise.all([
      supabase.from('clients').select('*').eq('user_id', userId).maybeSingle(),
      supabase.from('lawyers').select('*').eq('user_id', userId).maybeSingle(),
      supabase.from('appointments').select('*').or(`client_id.eq.${userId},lawyer_id.eq.${userId}`),
      supabase.from('messages').select('*').eq('sender_id', userId),
      supabase.from('payment_transactions').select('*').eq('client_id', userId),
      supabase.from('kvkk_consent_logs').select('*').eq('user_id', userId)
    ]);

    const exportData = {
      exportDate: new Date().toISOString(),
      userId,
      client: clientData.data || null,
      lawyer: lawyerData.data || null,
      appointments: appointmentsData.data || [],
      messages: messagesData.data || [],
      payments: paymentsData.data || [],
      consents: consentsData.data || []
    };

    // Audit log
    await supabase.from('audit_logs').insert({
      user_id: userId,
      action: 'user_data_exported',
      resource_type: 'user_data',
      metadata: { tables_exported: Object.keys(exportData).filter(k => k !== 'exportDate' && k !== 'userId') }
    });

    return { data: exportData };
  } catch (error) {
    return { data: {}, error: 'Veriler dışa aktarılamadı' };
  }
};

/**
 * Kullanıcı verilerini anonim hale getir (KVKK Madde 7)
 */
export const anonymizeUserData = async (
  userId: string,
  reason: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    const anonymizedId = `anonymized_${Date.now()}`;
    const anonymizedEmail = `${anonymizedId}@deleted.local`;

    // Client tablosunu anonimleştir
    await supabase
      .from('clients')
      .update({
        name: 'Silinmiş Kullanıcı',
        email: anonymizedEmail,
        phone: null
      })
      .eq('user_id', userId);

    // Lawyer tablosunu anonimleştir
    await supabase
      .from('lawyers')
      .update({
        name: 'Silinmiş Avukat',
        phone: null,
        bio: null,
        profile_image: null,
        cv_file: null
      })
      .eq('user_id', userId);

    // Audit log
    await supabase.from('audit_logs').insert({
      user_id: userId,
      action: 'user_data_anonymized',
      resource_type: 'user_data',
      metadata: { reason, anonymized_at: new Date().toISOString() }
    });

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Veriler anonim hale getirilemedi' };
  }
};

/**
 * KVKK uyumluluk durumunu kontrol et
 */
export const checkKVKKCompliance = async (
  userId: string
): Promise<{
  compliant: boolean;
  missingConsents: string[];
  expiringConsents: string[];
}> => {
  const requiredConsents = ['kvkk_general', 'kvkk_transfer', 'terms'];
  const { consents } = await getUserKVKKConsents(userId);

  const givenConsents = consents
    .filter(c => c.consentGiven)
    .map(c => c.consentType);

  const missingConsents = requiredConsents.filter(
    required => !givenConsents.includes(required)
  );

  return {
    compliant: missingConsents.length === 0,
    missingConsents,
    expiringConsents: [] // Gelecekte yıllık yenileme için
  };
};
