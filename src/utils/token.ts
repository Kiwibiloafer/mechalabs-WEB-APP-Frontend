/**
 * Token management utilities.
 *
 * Strategy:
 * - accessToken → in-memory only (module-level variable). Never persisted to
 *   storage so it cannot be stolen via XSS.
 * - refreshToken → localStorage. Survives page reloads so sessions persist.
 *   If the backend ever configures HttpOnly cookies, this module can be updated
 *   to a no-op without touching the rest of the codebase.
 */

const REFRESH_TOKEN_KEY = "ml_rt";

// ─── In-Memory Access Token ─────────────────────────────────────────────────

let _accessToken: string | null = null;

export function getAccessToken(): string | null {
  return _accessToken;
}

export function setAccessToken(token: string): void {
  _accessToken = token;
}

export function clearAccessToken(): void {
  _accessToken = null;
}

// ─── Persisted Refresh Token ────────────────────────────────────────────────

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setRefreshToken(token: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(REFRESH_TOKEN_KEY, token);
}

export function clearRefreshToken(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

// ─── Helpers ────────────────────────────────────────────────────────────────

export function clearAllTokens(): void {
  clearAccessToken();
  clearRefreshToken();
}

export function hasTokens(): boolean {
  return Boolean(getRefreshToken());
}
