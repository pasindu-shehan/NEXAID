import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, LogOut, ShieldX } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import {
  ROLE_LABELS,
  getDashboardRouteForRole,
  type UserRole,
} from "@/types/auth";

interface UnauthorizedState {
  from?: { pathname?: string };
  requiredRoles?: UserRole[];
}

export function UnauthorizedPage() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as UnauthorizedState | null) ?? null;

  const handleReturnToDashboard = () => {
    if (isAuthenticated && user) {
      navigate(getDashboardRouteForRole(user.role), { replace: true });
      return;
    }
    navigate("/login", { replace: true });
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12 text-foreground">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-2">
          <div className="flex size-10 items-center justify-center rounded-lg border border-destructive/40 bg-destructive/10 text-destructive">
            <ShieldX className="size-5" />
          </div>
          <CardTitle className="text-xl">Access Denied</CardTitle>
          <CardDescription>
            You do not have permission to view{" "}
            {state?.from?.pathname ? (
              <code className="text-foreground">{state.from.pathname}</code>
            ) : (
              "this page"
            )}
            .
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-3 text-sm">
          {user && (
            <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-3 py-2">
              <span className="text-muted-foreground">Current role</span>
              <Badge variant="secondary">{ROLE_LABELS[user.role]}</Badge>
            </div>
          )}

          {state?.requiredRoles && state.requiredRoles.length > 0 && (
            <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-3 py-2">
              <span className="text-muted-foreground">Required role</span>
              <div className="flex flex-wrap gap-1">
                {state.requiredRoles.map((role) => (
                  <Badge key={role} variant="outline">
                    {ROLE_LABELS[role]}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>

        <CardFooter className="flex flex-col gap-2 sm:flex-row">
          <Button
            onClick={handleReturnToDashboard}
            className="w-full gap-1.5 sm:flex-1"
          >
            <ArrowLeft className="size-4" />
            {isAuthenticated ? "Back to my dashboard" : "Go to sign in"}
          </Button>

          {isAuthenticated && (
            <Button
              variant="outline"
              onClick={handleLogout}
              className="w-full gap-1.5 sm:w-auto"
            >
              <LogOut className="size-4" />
              Sign out
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
