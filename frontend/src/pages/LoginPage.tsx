import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import {
  EMAIL_COOKIE_NAME,
  ROLE_COOKIE_NAME,
  TOKEN_COOKIE_NAME,
} from "@/lib/api";
import { decodeJwtPayload } from "@/lib/jwt";
import { normalizeRole, type UserRole } from "@/types/auth";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "") ||
  "https://localhost:7060";

export function LoginPage() {
  const { setSession } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Please enter both your email and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/Auth/login`,
        {
          email: trimmedEmail,
          password: password,
        },
        {
          withCredentials: true,
        }
      );

      // Backend returns { email, AccessToken, ExpiresIn, role }
      const responseData = response.data;
      const accessToken: string =
        responseData.AccessToken || responseData.accessToken || "";
      const rawRole = responseData.role ?? responseData.Role;
      const returnedEmail: string = responseData.email || trimmedEmail;

      // Resolve role: supports backend enum integer (0, 1, 2), string names,
      // JWT token claims, and the UserRole cookie
      let matchedRole: UserRole | null = normalizeRole(rawRole);

      if (!matchedRole && accessToken) {
        const decoded = decodeJwtPayload(accessToken);
        matchedRole = normalizeRole(decoded?.role);
      }

      if (!matchedRole) {
        matchedRole = normalizeRole(Cookies.get("UserRole"));
      }

      // Set cookies for 7 days
      const cookieOptions = {
        expires: 7,
        path: "/",
        sameSite: "Lax" as const,
        secure: window.location.protocol === "https:",
      };

      if (accessToken) {
        Cookies.set("AccessToken", accessToken, cookieOptions);
        Cookies.set(TOKEN_COOKIE_NAME, accessToken, cookieOptions);
      }

      if (matchedRole) {
        Cookies.set("role", matchedRole, cookieOptions);
        Cookies.set(ROLE_COOKIE_NAME, matchedRole, cookieOptions);
      } else if (rawRole !== undefined && rawRole !== null) {
        Cookies.set("role", String(rawRole), cookieOptions);
        Cookies.set(ROLE_COOKIE_NAME, String(rawRole), cookieOptions);
      }

      if (returnedEmail) {
        Cookies.set("email", returnedEmail, cookieOptions);
        Cookies.set(EMAIL_COOKIE_NAME, returnedEmail, cookieOptions);
      }

      // Determine matching route based on role
      let targetRoute = "/unauthorized";

      if (matchedRole === "Admin") {
        targetRoute = "/admin/dashboard";
      } else if (matchedRole === "AffectedPerson") {
        targetRoute = "/affected/dashboard";
      } else if (matchedRole === "Coordinator") {
        targetRoute = "/coordinator/dashboard";
      }

      // Sync with AuthContext so ProtectedRoute grants access immediately
      if (matchedRole && setSession) {
        setSession(accessToken || "cookie-session", {
          email: returnedEmail,
          role: matchedRole,
        });
      }

      navigate(targetRoute, { replace: true });
    } catch (err: unknown) {
      console.error("Login failed", err);

      if (axios.isAxiosError(err)) {
        const data = err.response?.data;
        const message =
          (data &&
            typeof data === "object" &&
            (data.message || data.error || data.title)) ||
          (typeof data === "string" ? data : null) ||
          (err.response?.status === 401
            ? "Invalid email or password."
            : "Login failed. Please check your credentials and try again.");
        setError(message);
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to sign in. Please check your credentials and try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12 text-foreground">
      <div className="mb-8 flex flex-col items-center gap-2 text-center">
        <div className="flex size-11 items-center justify-center rounded-xl border border-border bg-card shadow-sm">
          <ShieldCheck className="size-5 text-primary" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight">NEXAID</h1>
        <p className="text-sm text-muted-foreground">
          Disaster Response &amp; Aid Coordination Portal
        </p>
      </div>

      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-xl">Sign in</CardTitle>
          <CardDescription>
            Enter your account credentials to continue to your dashboard.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4" noValidate>
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="size-4" />
                <AlertTitle>Authentication failed</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isSubmitting}
                  className="pl-9"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isSubmitting}
                  className="pr-10 pl-9"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-muted-foreground transition-colors hover:text-foreground"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign in"
              )}
            </Button>
          </form>
          {/* Signup link for affected people */}
          <div className="mt-4 text-center">
            <a href="/affected-people/signup" className="text-primary hover:underline">
              Create an affected‑people account
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
