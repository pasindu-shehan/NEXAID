import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Save,
  Trash2,
  UserCheck,
} from "lucide-react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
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
import {
  deleteEmergencyCoordinator,
  getAllEmergencyCoordinators,
  updateEmergencyCoordinator,
} from "@/services/coordinatorService";
import type { EmergencyCoordinatorDto } from "@/types/coordinator";

export function CoordinatorDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const coordinatorId = Number(id);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [formData, setFormData] = useState<EmergencyCoordinatorDto>({
    name: "",
    age: 0,
    gender: "Male",
    contactNumber: "",
    email: "",
    address: "",
    country: "",
    needsDescription: "",
  });

  useEffect(() => {
    async function loadCoordinator() {
      if (isNaN(coordinatorId)) {
        setError("Invalid Coordinator ID.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const coordinators = await getAllEmergencyCoordinators();
        const found = coordinators.find((c) => c.id === coordinatorId);

        if (!found) {
          setError(`Emergency Coordinator with ID #${coordinatorId} not found.`);
        } else {
          setFormData({
            name: found.name || "",
            age: found.age || 0,
            gender: found.gender || "Male",
            contactNumber: found.contactNumber || "",
            email: found.email || "",
            address: found.address || "",
            country: found.country || "",
            needsDescription: found.needsDescription || "",
          });
        }
      } catch (err: unknown) {
        setError(
          err instanceof Error ? err.message : "Failed to load coordinator."
        );
      } finally {
        setLoading(false);
      }
    }

    loadCoordinator();
  }, [coordinatorId]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "age" ? Number(value) || 0 : value,
    }));
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!formData.name.trim()) {
      setError("Name is required.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await updateEmergencyCoordinator(coordinatorId, formData);
      setSuccess(res || "Emergency coordinator updated successfully.");
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to update emergency coordinator."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (
      !window.confirm(
        `Are you sure you want to delete coordinator "${formData.name}"?`
      )
    ) {
      return;
    }

    try {
      setDeleting(true);
      setError(null);
      await deleteEmergencyCoordinator(coordinatorId);
      navigate("/admin/dashboard");
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to delete emergency coordinator."
      );
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout
      title="Coordinator Details"
      subtitle={`Manage and update coordinator profile for ID #${coordinatorId}`}
    >
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5 text-muted-foreground hover:text-foreground"
            onClick={() => navigate("/admin/dashboard")}
          >
            <ArrowLeft className="size-4" />
            Back to Dashboard
          </Button>

          {!loading && !error && (
            <Button
              variant="destructive"
              size="sm"
              className="gap-1.5"
              onClick={handleDelete}
              disabled={deleting || submitting}
            >
              {deleting ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="size-3.5" />
                  Delete Coordinator
                </>
              )}
            </Button>
          )}
        </div>

        {loading ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Loader2 className="size-8 animate-spin mb-2" />
              <p className="text-sm">Loading coordinator details...</p>
            </CardContent>
          </Card>
        ) : error && !formData.name ? (
          <Alert variant="destructive">
            <AlertCircle className="size-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <UserCheck className="size-5 text-primary" />
                  <CardTitle className="text-lg">Edit Coordinator</CardTitle>
                </div>
                <Badge variant="outline">ID #{coordinatorId}</Badge>
              </div>
              <CardDescription>
                Update contact information, assignment details, and country of operation.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {error && (
                <Alert variant="destructive" className="mb-4">
                  <AlertCircle className="size-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {success && (
                <Alert className="mb-4 border-green-500/40 bg-green-500/10 text-green-700 dark:text-green-300">
                  <CheckCircle2 className="size-4 text-green-600 dark:text-green-400" />
                  <AlertDescription>{success}</AlertDescription>
                </Alert>
              )}

              <form onSubmit={handleUpdate} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                      id="name"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="contactNumber">Contact Number</Label>
                    <Input
                      id="contactNumber"
                      name="contactNumber"
                      value={formData.contactNumber}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="age">Age</Label>
                    <Input
                      id="age"
                      name="age"
                      type="number"
                      min={18}
                      max={100}
                      value={formData.age}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="gender">Gender</Label>
                    <select
                      id="gender"
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    >
                      <option value="Male" className="bg-popover text-popover-foreground">Male</option>
                      <option value="Female" className="bg-popover text-popover-foreground">Female</option>
                      <option value="Other" className="bg-popover text-popover-foreground">Other</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="country">Country</Label>
                    <Input
                      id="country"
                      name="country"
                      value={formData.country}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="needsDescription">Needs / Responsibilities Description</Label>
                  <textarea
                    id="needsDescription"
                    name="needsDescription"
                    rows={4}
                    value={formData.needsDescription}
                    onChange={handleChange}
                    className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/admin/dashboard")}
                    disabled={submitting}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={submitting} className="gap-2">
                    {submitting ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Saving Changes...
                      </>
                    ) : (
                      <>
                        <Save className="size-4" />
                        Save Changes
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
