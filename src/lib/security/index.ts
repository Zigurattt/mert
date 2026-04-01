/**
 * Security Module - Central Export
 * Tüm güvenlik fonksiyonlarını tek noktadan dışa aktar
 */

// Security Headers (HTTPS + HSTS)
export {
  CSP_DIRECTIVES,
  buildCSP,
  SECURITY_HEADERS,
  CORS_HEADERS,
  getSecureResponseHeaders
} from './securityHeaders';

// Two-Factor Authentication (JWT + RBAC + 2FA)
export {
  getTwoFactorSettings,
  enableTwoFactor,
  disableTwoFactor,
  sendEmailVerificationCode,
  logSecurityEvent,
  checkBruteForceProtection,
  recordFailedLogin,
  clearFailedLogins
} from './twoFactorAuth';

export type { TwoFactorSettings, TwoFactorVerification } from './twoFactorAuth';

// Signed URLs (Private Storage)
export {
  createSignedUrl,
  createSignedUrls,
  getSecureDownloadUrl,
  getImagePreviewUrl,
  isBucketPublic,
  getFileUrl
} from './signedUrls';

export type { SignedUrlResult, SignedUrlOptions } from './signedUrls';

// File Scanning
export {
  hasValidExtension,
  hasValidMimeType,
  hasValidSize,
  validateMagicBytes,
  validateFile,
  createFileScanRecord,
  updateFileScanStatus,
  getFileScanStatus
} from './fileScanning';

export type { FileScanResult } from './fileScanning';

// KVKK Compliance
export {
  recordKVKKConsent,
  getUserKVKKConsents,
  withdrawKVKKConsent,
  getDataRetentionPolicies,
  exportUserData,
  anonymizeUserData,
  checkKVKKCompliance
} from './kvkkCompliance';

export type { KVKKConsent, DataRetentionPolicy } from './kvkkCompliance';

// IDOR Protection & RBAC Guards
export {
  canAccessCaseFile,
  canAccessAppointment,
  canAccessCaseListing,
  canAccessCaseDocument,
  getCurrentUserRole,
  isCurrentUserAdmin,
  isCurrentUserLawyer,
  logIDORAttempt,
  withIDORGuard,
} from './idor';

export type { UserRole } from './idor';

// Field-Level Encryption (AES-256-GCM)
export {
  encryptAES256,
  decryptAES256,
  saveEncryptedField,
  readEncryptedField,
  saveMultipleEncryptedFields,
  readMultipleEncryptedFields,
  maskTCKN,
  maskPhone,
  validateTCKN,
} from './encryption';

export type {
  SensitiveFieldType,
  RecordType,
  EncryptedFieldResult,
  DecryptedFieldResult,
} from './encryption';

// Escrow Payment
export {
  initiateEscrowPayment,
  releaseEscrowPayment,
  refundEscrowPayment,
  getEscrowStatus,
  getPaymentHistory
} from './escrowPayment';

export type { EscrowStatus, EscrowPayment, EscrowAuditLog } from './escrowPayment';

// Financial Transaction Integrity
export {
  checkPaymentIntegrity,
  generateIdempotencyKey,
  createSafePaymentTransaction,
} from './financialIntegrity';

export type { PaymentIntegrityResult, SafePaymentOptions } from './financialIntegrity';

// KVKK Compliant Sensitive File Access Logging
export {
  logSensitiveFileAccess,
} from './sensitiveAccessLogger';

export type {
  SensitiveAccessType,
  SensitiveResourceType,
} from './sensitiveAccessLogger';
