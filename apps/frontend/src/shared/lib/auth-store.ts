/**
 * In-memory access token store.
 * The token is NEVER written to localStorage, sessionStorage, or cookies.
 * It lives only in this module-level variable and is lost on page refresh —
 * at which point the silent-refresh flow (HttpOnly cookie) will restore it.
 */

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

export function hasAccessToken(): boolean {
  return _accessToken !== null;
}
