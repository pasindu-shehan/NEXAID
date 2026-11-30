import { getCookie } from "@/lib/cookies";
import {
  isValidUserRole,
  type LoginRequest,
  type LoginResponse,
} from "@/types/auth";

export const TOKEN_COOKIE_NAME = "nexaid_token";
export const ROLE_COOKIE_NAME = "nexaid_role";
export const EMAIL_COOKIE_NAME = "nexaid_email";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "") ||
  "https://localhost:7060";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function extractErrorMessage(response: Response): Promise<string> {
  const fallback = `Request failed with status ${response.status}`;
  try {
    const text = await response.text();
    if (!text) return fallback;

    try {
      const data: unknown = JSON.parse(text);
      if (data && typeof data === "object") {
        const record = data as Record<string, unknown>;
        if (typeof record.message === "string" && record.message.trim()) {
          return record.message;
        }
        if (typeof record.error === "string" && record.error.trim()) {
          return record.error;
        }
        if (typeof record.title === "string" && record.title.trim()) {
          return record.title;
        }
      }
    } catch {
      // Plain text error body
    }

    return text;
  } catch {
    return fallback;
  }
}

export async function loginRequest(
  credentials: LoginRequest
): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE_URL}/api/Auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  if (!response.ok) {
    const message = await extractErrorMessage(response);
    throw new ApiError(
      response.status === 401
        ? message || "Invalid email or password."
        : message,
      response.status
    );
  }

  const data: unknown = await response.json();
  if (!data || typeof data !== "object") {
    throw new ApiError("Unexpected response format from login endpoint.", 500);
  }

  const record = data as Record<string, unknown>;
  const token = record.token;
  const role = record.role;

  if (typeof token !== "string" || !token.trim()) {
    throw new ApiError("Login response did not include a valid JWT token.", 500);
  }

  if (!isValidUserRole(role)) {
    throw new ApiError(
      `Unsupported user role received: ${String(role ?? "unknown")}.`,
      500
    );
  }

  return { token, role };
}

export async function authFetch(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const token = getCookie(TOKEN_COOKIE_NAME);
  const headers = new Headers(init.headers);

  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const url = path.startsWith("http")
    ? path
    : `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;

  return fetch(url, {
    ...init,
    headers,
  });
}
