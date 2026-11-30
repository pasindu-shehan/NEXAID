import { normalizeRole, type AuthUser, type UserRole } from "@/types/auth";

const MICROSOFT_ROLE_CLAIM =
  "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";
const MICROSOFT_EMAIL_CLAIM =
  "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress";
const MICROSOFT_NAME_CLAIM =
  "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name";

export interface JwtPayload {
  sub?: string;
  email?: string;
  name?: string;
  unique_name?: string;
  role?: string | string[];
  exp?: number;
  [key: string]: unknown;
}

function decodeBase64Url(segment: string): string {
  const base64 = segment.replace(/-/g, "+").replace(/_/g, "/");
  const padding = (4 - (base64.length % 4)) % 4;
  const padded = base64 + "=".repeat(padding);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function decodeJwtPayload(token: string): JwtPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3 || !parts[1]) {
      return null;
    }
    const json = decodeBase64Url(parts[1]);
    const parsed: unknown = JSON.parse(json);
    if (!parsed || typeof parsed !== "object") {
      return null;
    }
    return parsed as JwtPayload;
  } catch {
    return null;
  }
}

export function isTokenExpired(token: string): boolean {
  const payload = decodeJwtPayload(token);
  if (!payload || typeof payload.exp !== "number") {
    return false;
  }
  return payload.exp * 1000 <= Date.now();
}

export function getTokenRemainingSeconds(token: string): number | undefined {
  const payload = decodeJwtPayload(token);
  if (!payload || typeof payload.exp !== "number") {
    return undefined;
  }
  const remaining = Math.floor(payload.exp - Date.now() / 1000);
  return remaining > 0 ? remaining : 0;
}

function resolveRoleFromPayload(payload: JwtPayload | null): UserRole | null {
  if (!payload) {
    return null;
  }

  const rawRole = payload.role ?? payload[MICROSOFT_ROLE_CLAIM];
  const candidate = Array.isArray(rawRole) ? rawRole[0] : rawRole;
  return normalizeRole(candidate);
}

export function extractUserFromToken(
  token: string,
  fallbackRole?: UserRole | null,
  fallbackEmail?: string | null
): AuthUser | null {
  const payload = decodeJwtPayload(token);
  const role = resolveRoleFromPayload(payload) ?? fallbackRole ?? null;

  if (!role) {
    return null;
  }

  const rawEmail =
    payload?.email ??
    payload?.[MICROSOFT_EMAIL_CLAIM] ??
    payload?.sub ??
    fallbackEmail ??
    "";

  const rawName =
    payload?.name ?? payload?.unique_name ?? payload?.[MICROSOFT_NAME_CLAIM];

  return {
    email: typeof rawEmail === "string" ? rawEmail : "",
    name: typeof rawName === "string" ? rawName : undefined,
    role,
    expiresAt:
      typeof payload?.exp === "number" ? payload.exp * 1000 : undefined,
  };
}
