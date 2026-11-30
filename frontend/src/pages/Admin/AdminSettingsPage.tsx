import { Lock, Settings } from "lucide-react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function AdminSettingsPage() {
  return (
    <DashboardLayout
      title="System Settings"
      subtitle="Restricted admin-only route for NEXAID platform configuration."
    >
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Settings className="size-4 text-muted-foreground" />
              <CardTitle className="text-base">Platform Configuration</CardTitle>
            </div>
            <Badge className="gap-1">
              <Lock className="size-3" />
              Admin Only
            </Badge>
          </div>
          <CardDescription>
            Only users with the <code>Admin</code> role can access{" "}
            <code>/admin/settings</code>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            System-wide settings, duplicate detection thresholds, and access
            policies can be managed from this protected view.
          </p>
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
