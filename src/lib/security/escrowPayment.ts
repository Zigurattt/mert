/**
 * Escrow Payment Utilities
 * Payment escrow + audit logs desteği
 */

import { supabase } from '@/integrations/supabase/client';

export type EscrowStatus = 
  | 'pending'      // Ödeme bekleniyor
  | 'held'         // Ödeme emanette
  | 'released'     // Avukata serbest bırakıldı
  | 'refunded'     // Müvekkile iade edildi
  | 'disputed'     // İhtilaf var
  | 'cancelled';   // İptal edildi

export interface EscrowPayment {
  id: string;
  appointmentId: string;
  clientId: string;
  lawyerId: string;
  amount: number;
  depositAmount: number;
  remainingAmount: number;
  status: EscrowStatus;
  createdAt: string;
  updatedAt: string;
  releasedAt?: string;
  refundedAt?: string;
}

export interface EscrowAuditLog {
  paymentId: string;
  action: string;
  amount: number;
  previousStatus: EscrowStatus;
  newStatus: EscrowStatus;
  performedBy: string;
  reason?: string;
  metadata?: Record<string, unknown>;
}

/**
 * Emanet ödemesini başlat
 */
export const initiateEscrowPayment = async (
  appointmentId: string,
  clientId: string,
  depositAmount: number,
  description?: string
): Promise<{ success: boolean; transactionId?: string; error?: string }> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: 'Kullanıcı oturumu bulunamadı' };
    }

    // Ödeme işlemi oluştur
    const { data, error } = await supabase
      .from('payment_transactions')
      .insert({
        appointment_id: appointmentId,
        client_id: clientId,
        amount: depositAmount,
        transaction_type: 'deposit',
        status: 'held',
        description: description || 'Emanet ödemesi'
      })
      .select('id')
      .single();

    if (error) {
      console.error('Escrow payment error:', error);
      return { success: false, error: error.message };
    }

    // Audit log
    await logPaymentAudit({
      paymentId: data.id,
      action: 'escrow_initiated',
      amount: depositAmount,
      previousStatus: 'pending',
      newStatus: 'held',
      performedBy: user.id
    });

    return { success: true, transactionId: data.id };
  } catch (error) {
    return { success: false, error: 'Emanet ödemesi başlatılamadı' };
  }
};

/**
 * Emanet ödemesini avukata serbest bırak
 */
export const releaseEscrowPayment = async (
  transactionId: string,
  reason?: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: 'Kullanıcı oturumu bulunamadı' };
    }

    // Mevcut işlemi al
    const { data: existing, error: fetchError } = await supabase
      .from('payment_transactions')
      .select('*')
      .eq('id', transactionId)
      .single();

    if (fetchError || !existing) {
      return { success: false, error: 'İşlem bulunamadı' };
    }

    if (existing.status !== 'held') {
      return { success: false, error: 'Bu işlem serbest bırakılamaz' };
    }

    // Durumu güncelle
    const { error } = await supabase
      .from('payment_transactions')
      .update({
        status: 'released',
        updated_at: new Date().toISOString(),
        metadata: {
          ...((existing.metadata as Record<string, unknown>) || {}),
          released_at: new Date().toISOString(),
          released_by: user.id,
          release_reason: reason
        }
      })
      .eq('id', transactionId);

    if (error) {
      return { success: false, error: error.message };
    }

    // Audit log
    await logPaymentAudit({
      paymentId: transactionId,
      action: 'escrow_released',
      amount: existing.amount,
      previousStatus: 'held',
      newStatus: 'released',
      performedBy: user.id,
      reason
    });

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Emanet serbest bırakılamadı' };
  }
};

/**
 * Emanet ödemesini iade et
 */
export const refundEscrowPayment = async (
  transactionId: string,
  reason: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: 'Kullanıcı oturumu bulunamadı' };
    }

    // Mevcut işlemi al
    const { data: existing, error: fetchError } = await supabase
      .from('payment_transactions')
      .select('*')
      .eq('id', transactionId)
      .single();

    if (fetchError || !existing) {
      return { success: false, error: 'İşlem bulunamadı' };
    }

    if (!['held', 'pending'].includes(existing.status)) {
      return { success: false, error: 'Bu işlem iade edilemez' };
    }

    // Durumu güncelle
    const { error } = await supabase
      .from('payment_transactions')
      .update({
        status: 'refunded',
        updated_at: new Date().toISOString(),
        metadata: {
          ...((existing.metadata as Record<string, unknown>) || {}),
          refunded_at: new Date().toISOString(),
          refunded_by: user.id,
          refund_reason: reason
        }
      })
      .eq('id', transactionId);

    if (error) {
      return { success: false, error: error.message };
    }

    // Audit log
    await logPaymentAudit({
      paymentId: transactionId,
      action: 'escrow_refunded',
      amount: existing.amount,
      previousStatus: existing.status as EscrowStatus,
      newStatus: 'refunded',
      performedBy: user.id,
      reason
    });

    return { success: true };
  } catch (error) {
    return { success: false, error: 'İade işlemi başarısız' };
  }
};

/**
 * Ödeme audit log kaydet
 */
const logPaymentAudit = async (log: EscrowAuditLog): Promise<void> => {
  try {
    await supabase.from('audit_logs').insert({
      user_id: log.performedBy,
      action: log.action,
      resource_type: 'payment',
      resource_id: log.paymentId,
      metadata: {
        amount: log.amount,
        previous_status: log.previousStatus,
        new_status: log.newStatus,
        reason: log.reason,
        ...log.metadata
      }
    });
  } catch (error) {
    console.error('Payment audit log error:', error);
  }
};

/**
 * Emanet ödeme durumunu getir
 */
export const getEscrowStatus = async (
  appointmentId: string
): Promise<{ status: EscrowStatus | null; transactions: EscrowPayment[] }> => {
  try {
    const { data, error } = await supabase
      .from('payment_transactions')
      .select('*')
      .eq('appointment_id', appointmentId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Escrow status error:', error);
      return { status: null, transactions: [] };
    }

    const transactions: EscrowPayment[] = (data || []).map(t => ({
      id: t.id,
      appointmentId: t.appointment_id || '',
      clientId: t.client_id,
      lawyerId: '', // Payment tablosunda yok
      amount: t.amount,
      depositAmount: t.amount,
      remainingAmount: 0,
      status: t.status as EscrowStatus,
      createdAt: t.created_at,
      updatedAt: t.updated_at
    }));

    const latestStatus = transactions.length > 0 
      ? transactions[0].status 
      : null;

    return { status: latestStatus, transactions };
  } catch (error) {
    return { status: null, transactions: [] };
  }
};

/**
 * Ödeme geçmişini getir
 */
export const getPaymentHistory = async (
  userId: string,
  role: 'client' | 'lawyer'
): Promise<EscrowPayment[]> => {
  try {
    let query = supabase
      .from('payment_transactions')
      .select('*')
      .order('created_at', { ascending: false });

    if (role === 'client') {
      query = query.eq('client_id', userId);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Payment history error:', error);
      return [];
    }

    return (data || []).map(t => ({
      id: t.id,
      appointmentId: t.appointment_id || '',
      clientId: t.client_id,
      lawyerId: '',
      amount: t.amount,
      depositAmount: t.amount,
      remainingAmount: 0,
      status: t.status as EscrowStatus,
      createdAt: t.created_at,
      updatedAt: t.updated_at
    }));
  } catch (error) {
    return [];
  }
};
