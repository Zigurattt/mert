/**
 * Security Headers Configuration
 * HTTPS + HSTS yapılandırması için güvenlik başlıkları
 */

// Content Security Policy direktifleri
export const CSP_DIRECTIVES = {
  'default-src': ["'self'"],
  'script-src': [
    "'self'",
    "'unsafe-inline'",
    "https://cdn.jsdelivr.net",
    "https://meet.jit.si",
    "https://*.iyzipay.com",
  ],
  'style-src': [
    "'self'",
    "'unsafe-inline'",
    "https://fonts.googleapis.com",
    "https://meet.jit.si",
  ],
  'font-src': ["'self'", "https://fonts.gstatic.com"],
  'img-src': [
    "'self'",
    "data:",
    "blob:",
    "https://*.tile.openstreetmap.org",
    "https://*.supabase.co",
  ],
  'connect-src': [
    "'self'",
    "https://*.supabase.co",
    "wss://*.supabase.co",
    "https://api.openstreetmap.org",
    "https://nominatim.openstreetmap.org",
    "https://*.iyzipay.com",
    "https://api.iyzipay.com",
    "https://sandbox-api.iyzipay.com",
    "https://meet.jit.si",
    "wss://meet.jit.si",
    "https://www.googleapis.com",
    "https://accounts.google.com",
    "https://sentry.io",
    "https://*.sentry.io",
  ],
  'frame-src': [
    "'self'",
    "https://meet.jit.si",
    "https://*.iyzipay.com",
    "https://accounts.google.com",
  ],
  'object-src': ["'none'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'", "https://*.iyzipay.com"],
  'frame-ancestors': ["'self'"],
  'upgrade-insecure-requests': [],
};

// CSP string oluştur
export const buildCSP = (): string => {
  return Object.entries(CSP_DIRECTIVES)
    .map(([directive, values]) => {
      if (values.length === 0) return directive;
      return `${directive} ${values.join(' ')}`;
    })
    .join('; ');
};

// Güvenlik başlıkları
export const SECURITY_HEADERS = {
  // HSTS - 2 yıl, subdomainler dahil
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  
  // XSS koruması
  'X-XSS-Protection': '1; mode=block',
  
  // İçerik tipi sniffing engelleme
  'X-Content-Type-Options': 'nosniff',
  
  // Referrer politikası
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  
  // Frame seçenekleri
  'X-Frame-Options': 'SAMEORIGIN',
  
  // Permissions policy
  'Permissions-Policy': 'camera=(), microphone=(self), geolocation=(self), payment=()',
  
  // Content Security Policy
  'Content-Security-Policy': buildCSP()
};

// Edge function için CORS başlıkları
export const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Max-Age': '86400'
};

// Güvenli response başlıkları
export const getSecureResponseHeaders = (additionalHeaders?: Record<string, string>) => {
  return {
    ...SECURITY_HEADERS,
    ...CORS_HEADERS,
    ...additionalHeaders
  };
};
