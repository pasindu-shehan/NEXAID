import type { ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  LogOut,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { ROLE_LABELS, type UserRole } from "@/types/auth";

interface NavItem {
  label: string;
  to: string;
  roles: UserRole[];
  icon: typeof LayoutDashboard;
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "My Dashboard",
    to: "/affected/dashboard",
    roles: ["AffectedPerson"],
    icon: LayoutDashboard,
  },
  {
    label: "Coordinator Hub",
    to: "/coordinator/dashboard",
    roles: ["Coordinator"],
    icon: LayoutDashboard,
  },
  {
    label: "Admin Overview",
    to: "/admin/dashboard",
    roles: ["Admin"],
    icon: LayoutDashboard,
  },
  {
    label: "User Management",
    to: "/admin/users",
    roles: ["Admin"],
    icon: Users,
  },
  {
    label: "System Settings",
    to: "/admin/settings",
    roles: ["Admin"],
    icon: Settings,
  },
];

interface DashboardLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function DashboardLayout({
  title,
  subtitle,
  children,
}: DashboardLayoutProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const visibleNavItems = user
    ? NAV_ITEMS.filter((item) => item.roles.includes(user.role))
    : [];

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 font-semibold tracking-tight">
              <div className="flex size-8 items-center justify-center rounded-lg border border-border bg-card">
                <ShieldCheck className="size-4 text-primary" />
              </div>
              <span>NEXAID</span>
            </div>

            <nav className="hidden items-center gap-1 md:flex">
              {visibleNavItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      cn(
                        "inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-secondary text-foreground"
                          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                      )
                    }
                  >
                    <Icon className="size-4" />
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <div className="hidden items-center gap-2 sm:flex">
                <span className="text-sm text-muted-foreground">
                  {user.email}
                </span>
                <Badge variant="secondary">{ROLE_LABELS[user.role]}</Badge>
              </div>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="gap-1.5"
            >
              <LogOut className="size-3.5" />
              Sign out
            </Button>
          </div>
        </div>

        {visibleNavItems.length > 1 && (
          <nav className="flex items-center gap-1 overflow-x-auto border-t border-border px-4 py-2 md:hidden">
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      "inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                      isActive
                        ? "bg-secondary text-foreground"
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    )
                  }
                >
                  <Icon className="size-3.5" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-8 flex flex-col gap-1 border-b border-border pb-6">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
        {children}
      </main>
    </div>
  );
}
