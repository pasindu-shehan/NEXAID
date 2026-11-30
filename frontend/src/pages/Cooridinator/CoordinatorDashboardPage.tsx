import { ClipboardList, Radio, Users } from "lucide-react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";

export function CoordinatorDashboardPage() {
  const { user } = useAuth();

  return (
    <DashboardLayout
      title="Emergency Coordinator Dashboard"
      subtitle="Monitor incoming complaints, review duplicate alerts, and dispatch field aid."
    >
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Incoming Complaints</CardTitle>
              <ClipboardList className="size-4 text-muted-foreground" />
            </div>
            <CardDescription>
              Triage requests submitted by affected individuals.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Badge variant="outline">Triage Queue</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Field Operations</CardTitle>
              <Radio className="size-4 text-muted-foreground" />
            </div>
            <CardDescription>
              Coordinate emergency teams and active relief routes.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Badge variant="secondary">Coordinator Role</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Affected People Registry</CardTitle>
              <Users className="size-4 text-muted-foreground" />
            </div>
            <CardDescription>
              Review verified needs and assign priority relief.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Signed in as {user?.email}
            </p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
