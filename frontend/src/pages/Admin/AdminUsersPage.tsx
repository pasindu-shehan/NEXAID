import { Lock, Users } from "lucide-react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function AdminUsersPage() {
  return (
    <DashboardLayout
      title="User Management"
      subtitle="Restricted admin-only route for reviewing users and role assignments."
    >
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="size-4 text-muted-foreground" />
              <CardTitle className="text-base">Users Directory</CardTitle>
            </div>
            <Badge className="gap-1">
              <Lock className="size-3" />
              Admin Only
            </Badge>
          </div>
          <CardDescription>
            Only users with the <code>Admin</code> role can access{" "}
            <code>/admin/users</code>. AffectedPerson and Coordinator accounts are
            redirected to the Unauthorized page.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Connect your user management endpoints via <code>authFetch</code> to
            display and manage entries from the <code>Users</code> table here.
          </p>
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
