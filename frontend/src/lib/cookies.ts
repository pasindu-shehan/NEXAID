export interface CookieOptions {
  maxAgeSeconds?: number;
  expires?: Date;
  path?: string;
  sameSite?: "Strict" | "Lax" | "None";
  secure?: boolean;
}

export function setCookie(
  name: string,
  value: string,
  options: CookieOptions = {}
): void {
  const {
    maxAgeSeconds,
    expires,
    path = "/",
    sameSite = "Lax",
    secure = typeof window !== "undefined" &&
      window.location.protocol === "https:",
  } = options;

  let cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}`;
  cookie += `; path=${path}`;
  cookie += `; SameSite=${sameSite}`;

  if (typeof maxAgeSeconds === "number" && Number.isFinite(maxAgeSeconds)) {
    cookie += `; max-age=${Math.max(0, Math.floor(maxAgeSeconds))}`;
  }

  if (expires) {
    cookie += `; expires=${expires.toUTCString()}`;
  }

  if (secure) {
    cookie += "; Secure";
  }

  document.cookie = cookie;
}

export function getCookie(name: string): string | null {
  if (typeof document === "undefined") {
    return null;
  }

  const target = `${encodeURIComponent(name)}=`;
  const parts = document.cookie.split(";");

  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(target)) {
      return decodeURIComponent(trimmed.slice(target.length));
    }
  }

  return null;
}

export function deleteCookie(name: string, path = "/"): void {
  setCookie(name, "", {
    maxAgeSeconds: 0,
    expires: new Date(0),
    path,
  });
}
