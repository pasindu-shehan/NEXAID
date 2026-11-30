export type UserRole = "AffectedPerson" | "Coordinator" | "Admin";

export const USER_ROLES: readonly UserRole[] = [
  "AffectedPerson",
  "Coordinator",
  "Admin",
] as const;

export const ROLE_DASHBOARD_ROUTES: Record<UserRole, string> = {
  AffectedPerson: "/affected/dashboard",
  Coordinator: "/coordinator/dashboard",
  Admin: "/admin/dashboard",
};

export const ROLE_LABELS: Record<UserRole, string> = {
  AffectedPerson: "Affected Person",
  Coordinator: "Coordinator",
  Admin: "Administrator",
};

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  role: UserRole;
}

export interface AuthUser {
  email: string;
  name?: string;
  role: UserRole;
  expiresAt?: number;
}

export function normalizeRole(value: unknown): UserRole | null {
  if (value === null || value === undefined) return null;

  if (value === 0 || value === "0") return "AffectedPerson";
  if (value === 1 || value === "1") return "Coordinator";
  if (value === 2 || value === "2") return "Admin";

  const str = String(value).trim().toLowerCase();
  if (str === "admin" || str === "2") return "Admin";
  if (str === "affectedperson" || str === "user" || str === "0") return "AffectedPerson";
  if (str === "coordinator" || str === "manager" || str === "1") return "Coordinator";

  return null;
}

export function isValidUserRole(value: unknown): value is UserRole {
  return typeof value === "string" && USER_ROLES.includes(value as UserRole);
}

export function getDashboardRouteForRole(role: UserRole): string {
  return ROLE_DASHBOARD_ROUTES[role];
}
