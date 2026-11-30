import { useCallback, useMemo, useState, type ReactNode } from "react";
import { AuthContext, type AuthContextValue } from "@/context/auth-context";
import {
  EMAIL_COOKIE_NAME,
  ROLE_COOKIE_NAME,
  TOKEN_COOKIE_NAME,
  loginRequest,
} from "@/lib/api";
import { deleteCookie, getCookie, setCookie } from "@/lib/cookies";
import {
  extractUserFromToken,
  getTokenRemainingSeconds,
  isTokenExpired,
} from "@/lib/jwt";
import {
  normalizeRole,
  type AuthUser,
  type LoginRequest,
} from "@/types/auth";

const DEFAULT_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24;

function clearAuthCookies(): void {
  deleteCookie(TOKEN_COOKIE_NAME);
  deleteCookie(ROLE_COOKIE_NAME);
  deleteCookie(EMAIL_COOKIE_NAME);
  deleteCookie("AccessToken");
  deleteCookie("role");
  deleteCookie("email");
  deleteCookie("UserRole");
}

function readInitialAuthState(): { user: AuthUser | null; token: string | null } {
  const storedToken =
    getCookie("AccessToken") || getCookie(TOKEN_COOKIE_NAME);

  const rawRole =
    getCookie("role") ||
    getCookie("UserRole") ||
    getCookie(ROLE_COOKIE_NAME);

  const fallbackRole = normalizeRole(rawRole);
  const storedEmail = getCookie("email") || getCookie(EMAIL_COOKIE_NAME);

  if (storedToken) {
    if (isTokenExpired(storedToken)) {
      clearAuthCookies();
      return { user: null, token: null };
    }
    const user = extractUserFromToken(storedToken, fallbackRole, storedEmail);
    if (user) {
      return { user, token: storedToken };
    }
  }

  // If the JWT token is in an HttpOnly cookie, JavaScript cannot read it,
  // but the browser still sends it. We restore the session from the role cookie.
  if (fallbackRole) {
    const user: AuthUser = {
      email: storedEmail || "",
      role: fallbackRole,
    };
    return { user, token: storedToken ?? "cookie-session" };
  }

  return { user: null, token: null };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState(readInitialAuthState);

  const logout = useCallback(() => {
    clearAuthCookies();
    setAuthState({ user: null, token: null });
  }, []);

  const login = useCallback(async (credentials: LoginRequest): Promise<AuthUser> => {
    const response = await loginRequest(credentials);
    const maxAgeSeconds =
      getTokenRemainingSeconds(response.token) ?? DEFAULT_COOKIE_MAX_AGE_SECONDS;

    setCookie(TOKEN_COOKIE_NAME, response.token, { maxAgeSeconds });
    setCookie(ROLE_COOKIE_NAME, response.role, { maxAgeSeconds });
    setCookie(EMAIL_COOKIE_NAME, credentials.email.trim(), { maxAgeSeconds });

    const user: AuthUser = extractUserFromToken(
      response.token,
      response.role,
      credentials.email.trim()
    ) ?? {
      email: credentials.email.trim(),
      role: response.role,
    };

    // Always prefer the explicit role returned by the login endpoint
    const resolvedUser: AuthUser = {
      ...user,
      role: response.role,
      email: user.email || credentials.email.trim(),
    };

    setAuthState({ user: resolvedUser, token: response.token });
    return resolvedUser;
  }, []);

  const setSession = useCallback((token: string, user: AuthUser) => {
    setAuthState({ user, token });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: authState.user,
      token: authState.token,
      isAuthenticated: Boolean(authState.user),
      login,
      setSession,
      logout,
    }),
    [authState.token, authState.user, login, setSession, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
