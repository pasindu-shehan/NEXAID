import { useState, type FormEvent } from "react";
import axios from "axios";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  HeartHandshake,
  Loader2,
  MapPin,
  Send,
} from "lucide-react";
import { DashboardLayout } from "@/components/DashboardLayout";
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
import { addComplaint } from "@/services/complaintService";
import type { CreateComplaintPayload } from "@/types/complaint";

const CATEGORY_OPTIONS = [
  "Flood",
  "Landslide",
  "Tsunami",
  "Medical Emergency",
  "Food & Drinking Water",
  "Shelter & Housing",
  "Infrastructure Damage",
  "Other",
];

export function AffectedDashboardPage() {
  const [formData, setFormData] = useState<CreateComplaintPayload>({
    title: "",
    category: "",
    location: "",
    description: "",
  });

  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleChange = (
    field: keyof CreateComplaintPayload,
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);

    if (!formData.title.trim()) {
      setErrorMessage("Please enter a title for the complaint.");
      return;
    }
    if (!formData.category) {
      setErrorMessage("Please select a category.");
      return;
    }
    if (!formData.location.trim()) {
      setErrorMessage("Please enter the location.");
      return;
    }
    if (!formData.description.trim()) {
      setErrorMessage("Please describe the issue or required assistance.");
      return;
    }

    setLoading(true);

    try {
      const response = await addComplaint(formData);
      setSuccessMessage(
        response.message || "Complaint submitted successfully."
      );
      setFormData({
        title: "",
        category: "",
        location: "",
        description: "",
      });
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 409) {
          const detail = err.response.data?.Message || err.response.data?.message;
          setErrorMessage(
            detail || "A similar complaint has already been reported for this location."
          );
        } else {
          const errorDetail =
            err.response?.data?.message ||
            err.response?.data?.title ||
            err.message;
          setErrorMessage(errorDetail || "Failed to submit complaint. Please try again.");
        }
      } else if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("An unexpected error occurred.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout
      title="Affected Person Dashboard"
      subtitle="Report emergency incidents and request urgent relief assistance."
    >
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Simple & Clean Complaint Form Card */}
        <div className="lg:col-span-2">
          <Card className="shadow-sm">
            <CardHeader>
              <div className="flex items-center gap-2">
                <FileText className="size-5 text-primary" />
                <CardTitle className="text-xl">Add New Complaint</CardTitle>
              </div>
              <CardDescription>
                Provide details about the emergency or required assistance.
              </CardDescription>
            </CardHeader>

            <CardContent>
              {successMessage && (
                <Alert className="mb-5 border-emerald-500/50 bg-emerald-50/50 text-emerald-900 dark:bg-emerald-950/20 dark:text-emerald-200">
                  <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                  <AlertTitle className="font-medium">Success</AlertTitle>
                  <AlertDescription>{successMessage}</AlertDescription>
                </Alert>
              )}

              {errorMessage && (
                <Alert variant="destructive" className="mb-5">
                  <AlertCircle className="size-4" />
                  <AlertTitle className="font-medium">Error</AlertTitle>
                  <AlertDescription>{errorMessage}</AlertDescription>
                </Alert>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    type="text"
                    placeholder="e.g. Flooding in Colombo"
                    value={formData.title}
                    onChange={(e) => handleChange("title", e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="category">Category *</Label>
                    <select
                      id="category"
                      value={formData.category}
                      onChange={(e) => handleChange("category", e.target.value)}
                      className="h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-900"
                      required
                      disabled={loading}
                    >
                      <option value="" disabled>
                        Select a category
                      </option>
                      {CATEGORY_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="location">Location *</Label>
                    <Input
                      id="location"
                      type="text"
                      placeholder="e.g. colombo 05"
                      value={formData.location}
                      onChange={(e) => handleChange("location", e.target.value)}
                      required
                      disabled={loading}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="description">Description *</Label>
                  <textarea
                    id="description"
                    rows={4}
                    placeholder="e.g. Families urgently need drinking water due to flooding in colombo."
                    value={formData.description}
                    onChange={(e) => handleChange("description", e.target.value)}
                    className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-900"
                    required
                    disabled={loading}
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <Button type="submit" disabled={loading} className="gap-2">
                    {loading ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send className="size-4" />
                        Submit Complaint
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Helpful Info Sidebar Cards */}
        <div className="space-y-4">
          <Card className="shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <HeartHandshake className="size-4 text-primary" />
                <CardTitle className="text-base">Emergency Assistance</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-2">
              <p>
                Be as specific as possible regarding your immediate needs (clean
                water, food, medical attention, rescue).
              </p>
              <p>
                Emergency teams and local coordinators are alerted once your request
                is submitted.
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <MapPin className="size-4 text-primary" />
                <CardTitle className="text-base">Accurate Location</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              <p>
                Mentioning recognizable landmarks or postal codes (e.g., Colombo 05)
                helps dispatch rescue and relief aid faster.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
