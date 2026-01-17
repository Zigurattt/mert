/**
 * Two-Factor Authentication (2FA) Utilities
 * JWT + RBAC + 2FA desteği
 */

import { supabase } from '@/integrations/supabase/client';

export interface TwoFactorSettings {
  isEnabled: boolean;
  method: 'totp' | 'sms' | 'email';
  phoneNumber?: string;
  lastVerifiedAt?: string;
}

export interface TwoFactorVerification {
  success: boolean;
  error?: string;
}

/**
 * Kullanıcının 2FA ayarlarını getir
 */
export const getTwoFactorSettings = async (userId: string): Promise<TwoFactorSettings | null> => {
  try {
    const { data, error } = await supabase
      .from('two_factor_auth')
      .select('is_enabled, method, phone_number, last_verified_at')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      console.error('2FA settings fetch error:', error);
      return null;
    }

    if (!data) return null;

    return {
      isEnabled: data.is_enabled,
      method: data.method as 'totp' | 'sms' | 'email',
      phoneNumber: data.phone_number || undefined,
      lastVerifiedAt: data.last_verified_at || undefined
    };
  } catch (error) {
    console.error('2FA settings error:', error);
    return null;
  }
};

/**
 * 2FA'yı etkinleştir
 */
export const enableTwoFactor = async (
  userId: string,
  method: 'totp' | 'sms' | 'email',
  phoneNumber?: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    const { error } = await supabase
      .from('two_factor_auth')
      .upsert({
        user_id: userId,
        is_enabled: true,
        method,
        phone_number: phoneNumber,
        updated_at: new Date().toISOString()
      });

    if (error) {
      return { success: false, error: error.message };
    }

    // Log security event
    await logSecurityEvent(userId, '2fa_enabled', 'info', `2FA enabled via ${method}`);

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Beklenmeyen bir hata oluştu' };
  }
};

/**
 * 2FA'yı devre dışı bırak
 */
export const disableTwoFactor = async (userId: string): Promise<{ success: boolean; error?: string }> => {
  try {
    const { error } = await supabase
      .from('two_factor_auth')
      .update({
        is_enabled: false,
        updated_at: new Date().toISOString()
      })
      .eq('user_id', userId);

    if (error) {
      return { success: false, error: error.message };
    }

    // Log security event
    await logSecurityEvent(userId, '2fa_disabled', 'warning', '2FA disabled');

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Beklenmeyen bir hata oluştu' };
  }
};

/**
 * E-posta ile 2FA doğrulama kodu gönder
 */
export const sendEmailVerificationCode = async (email: string): Promise<{ success: boolean; error?: string }> => {
  try {
    // Supabase Auth'un OTP özelliğini kullan
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: false
      }
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Doğrulama kodu gönderilemedi' };
  }
};

/**
 * Güvenlik olayı logla
 */
export const logSecurityEvent = async (
  userId: string | null,
  eventType: string,
  severity: 'info' | 'warning' | 'critical',
  description: string,
  metadata?: Record<string, unknown>
): Promise<void> => {
  try {
    await supabase.rpc('log_security_event', {
      p_user_id: userId,
      p_event_type: eventType,
      p_severity: severity,
      p_description: description,
      p_metadata: metadata ? JSON.parse(JSON.stringify(metadata)) : null
    });
  } catch (error) {
    console.error('Security event logging failed:', error);
  }
};

/**
 * Brute force kontrolü
 */
export const checkBruteForceProtection = async (
  email: string,
  ipAddress?: string
): Promise<{ allowed: boolean; remainingAttempts?: number; blockedUntil?: Date }> => {
  try {
    const { data, error } = await supabase
      .from('failed_login_attempts')
      .select('attempt_count, blocked_until')
      .eq('email', email)
      .maybeSingle();

    if (error) {
      console.error('Brute force check error:', error);
      return { allowed: true };
    }

    if (!data) {
      return { allowed: true, remainingAttempts: 5 };
    }

    // Eğer bloke süresi geçmişse, izin ver
    if (data.blocked_until) {
      const blockedUntil = new Date(data.blocked_until);
      if (blockedUntil > new Date()) {
        return { 
          allowed: false, 
          blockedUntil,
          remainingAttempts: 0 
        };
      }
    }

    const remainingAttempts = Math.max(0, 5 - (data.attempt_count || 0));
    return { 
      allowed: remainingAttempts > 0, 
      remainingAttempts 
    };
  } catch (error) {
    return { allowed: true };
  }
};

/**
 * Başarısız giriş denemesini kaydet
 */
export const recordFailedLogin = async (
  email: string,
  ipAddress?: string
): Promise<void> => {
  try {
    const { data: existing } = await supabase
      .from('failed_login_attempts')
      .select('id, attempt_count')
      .eq('email', email)
      .maybeSingle();

    const attemptCount = (existing?.attempt_count || 0) + 1;
    const blockedUntil = attemptCount >= 5 
      ? new Date(Date.now() + 15 * 60 * 1000).toISOString() // 15 dakika bloke
      : null;

    if (existing) {
      await supabase
        .from('failed_login_attempts')
        .update({
          attempt_count: attemptCount,
          blocked_until: blockedUntil,
          last_attempt: new Date().toISOString()
        })
        .eq('id', existing.id);
    } else {
      await supabase
        .from('failed_login_attempts')
        .insert({
          email,
          ip_address: ipAddress || '0.0.0.0',
          attempt_count: 1,
          last_attempt: new Date().toISOString()
        });
    }

    // 5 başarısız denemede güvenlik olayı logla
    if (attemptCount >= 5) {
      await logSecurityEvent(
        null,
        'brute_force_blocked',
        'warning',
        `Account ${email} blocked after ${attemptCount} failed attempts`
      );
    }
  } catch (error) {
    console.error('Failed to record failed login:', error);
  }
};

/**
 * Başarılı girişte deneme sayısını sıfırla
 */
export const clearFailedLogins = async (email: string): Promise<void> => {
  try {
    await supabase
      .from('failed_login_attempts')
      .delete()
      .eq('email', email);
  } catch (error) {
    console.error('Failed to clear failed logins:', error);
  }
};
