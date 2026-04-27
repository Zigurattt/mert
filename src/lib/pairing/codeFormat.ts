/**
 * Pairing code helpers — display formatting and shape validation.
 * The plain code is shown ONCE on generation; afterwards only the prefix
 * is stored on the client (in memory) and the masked form is displayed.
 */

export function maskCode(prefix: string | null | undefined): string {
  if (!prefix) return "•••-••••-••••-••••";
  // prefix looks like "AVK-7K2Q"
  return `${prefix}-••••-••••`;
}

export function formatCodeForDisplay(code: string): string {
  const cleaned = code.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (cleaned.length !== 15) return code.toUpperCase().trim();
  const prefix = cleaned.slice(0, 3);
  const rest = cleaned.slice(3);
  return `${prefix}-${rest.slice(0, 4)}-${rest.slice(4, 8)}-${rest.slice(8, 12)}`;
}

export function validateCodeShape(raw: string): boolean {
  const normalized = formatCodeForDisplay(raw);
  return /^(AVK|MVK)-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(normalized);
}

export function buildInvitationUrl(token: string): string {
  if (typeof window === "undefined") return `/auth?ref=${token}`;
  return `${window.location.origin}/auth?ref=${token}`;
}
