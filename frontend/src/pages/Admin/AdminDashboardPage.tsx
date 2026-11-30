import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Filter,
  LayoutGrid,
  List as ListIcon,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  Settings,
  Shield,
  Tag,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/hooks/useAuth";
import { TOKEN_COOKIE_NAME } from "@/lib/api";
import { getAllEmergencyCoordinators } from "@/services/coordinatorService";
import type { EmergencyCoordinator } from "@/types/coordinator";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "") ||
  "https://localhost:7060";

export interface ComplaintDto {
  id?: number;
  Id?: number;
  title?: string;
  Title?: string;
  description?: string;
  Description?: string;
  category?: string | null;
  Category?: string | null;
  status?: string | null;
  Status?: string | null;
  location?: string | null;
  Location?: string | null;
  createdAt?: string;
  CreatedAt?: string;
}

export interface Complaint {
  id: number;
  title: string;
  description: string;
  category: string;
  status: string;
  location: string;
  createdAt: string;
}

function normalizeComplaint(raw: ComplaintDto): Complaint {
  return {
    id: raw.id ?? raw.Id ?? 0,
    title: raw.title ?? raw.Title ?? "Untitled Complaint",
    description: raw.description ?? raw.Description ?? "",
    category: raw.category ?? raw.Category ?? "General",
    status: raw.status ?? raw.Status ?? "Pending",
    location: raw.location ?? raw.Location ?? "Unspecified Location",
    createdAt: raw.createdAt ?? raw.CreatedAt ?? new Date().toISOString(),
  };
}

function formatDate(dateString: string): string {
  if (!dateString) return "N/A";
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateString;
  }
}

// function StatusBadge({ status }: { status: string }) {
//   const normalized = (status || "").toLowerCase().trim();

//   if (normalized === "resolved" || normalized === "closed") {
//     return (
//       <Badge
//         variant="default"
//         className="bg-emerald-600/90 hover:bg-emerald-600 text-white gap-1"
//       >
//         <CheckCircle2 className="size-3" />
//         {status || "Resolved"}
//       </Badge>
//     );
//   }

//   if (normalized === "in progress" || normalized === "investigating") {
//     return (
//       <Badge
//         variant="secondary"
//         className="bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800 gap-1"
//       >
//         <AlertTriangle className="size-3" />
//         {status || "In Progress"}
//       </Badge>
//     );
//   }

//   if (normalized === "rejected" || normalized === "duplicate") {
//     return (
//       <Badge variant="destructive" className="gap-1">
//         <AlertCircle className="size-3" />
//         {status || "Rejected"}
//       </Badge>
//     );
//   }

//   return (
//     <Badge
//       variant="outline"
//       className="bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-300 dark:border-amber-800 gap-1"
//     >
//       <Clock className="size-3" />
//       {status || "Pending"}
//     </Badge>
//   );
// }

export function AdminDashboardPage() {
  const { user } = useAuth();

  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter & Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");

  // Selected complaint detail modal
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(
    null
  );
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  // Coordinators state
  const [coordinators, setCoordinators] = useState<EmergencyCoordinator[]>([]);
  const [loadingCoordinators, setLoadingCoordinators] = useState(true);
  const [coordinatorsError, setCoordinatorsError] = useState<string | null>(null);
  const [coordinatorSearch, setCoordinatorSearch] = useState("");

  const fetchCoordinators = useCallback(async () => {
    try {
      setLoadingCoordinators(true);
      setCoordinatorsError(null);
      const data = await getAllEmergencyCoordinators();
      setCoordinators(Array.isArray(data) ? data : []);
    } catch (err: unknown) {
      console.error("Failed to fetch coordinators", err);
      setCoordinatorsError(
        err instanceof Error ? err.message : "Failed to load coordinators."
      );
    } finally {
      setLoadingCoordinators(false);
    }
  }, []);

  const fetchComplaints = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const token =
        Cookies.get("AccessToken") || Cookies.get(TOKEN_COOKIE_NAME);
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const response = await axios.get<ComplaintDto[]>(
        `${API_BASE_URL}/api/Complaints`,
        {
          withCredentials: true,
          headers,
        }
      );

      const data = Array.isArray(response.data) ? response.data : [];
      setComplaints(data.map(normalizeComplaint));
    } catch (err: unknown) {
      console.error("Failed to fetch complaints", err);
      let message = "Failed to load complaints from the server.";
      if (axios.isAxiosError(err)) {
        message =
          err.response?.data?.message ||
          err.response?.data?.title ||
          (typeof err.response?.data === "string" ? err.response.data : null) ||
          `Server returned status ${err.response?.status || "error"}`;
      } else if (err instanceof Error) {
        message = err.message;
      }
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;

    const loadInitialComplaints = async () => {
      try {
        const token =
          Cookies.get("AccessToken") || Cookies.get(TOKEN_COOKIE_NAME);
        const headers = token ? { Authorization: `Bearer ${token}` } : {};

        const response = await axios.get<ComplaintDto[]>(
          `${API_BASE_URL}/api/Complaints`,
          {
            withCredentials: true,
            headers,
          }
        );

        if (!ignore) {
          const data = Array.isArray(response.data) ? response.data : [];
          setComplaints(data.map(normalizeComplaint));
          setIsLoading(false);
        }
      } catch (err: unknown) {
        if (!ignore) {
          console.error("Failed to fetch complaints", err);
          let message = "Failed to load complaints from the server.";
          if (axios.isAxiosError(err)) {
            message =
              err.response?.data?.message ||
              err.response?.data?.title ||
              (typeof err.response?.data === "string"
                ? err.response.data
                : null) ||
              `Server returned status ${err.response?.status || "error"}`;
          } else if (err instanceof Error) {
            message = err.message;
          }
          setError(message);
          setIsLoading(false);
        }
      }
    };

    void loadInitialComplaints();
    void fetchCoordinators();

    return () => {
      ignore = true;
    };
  }, [fetchCoordinators]);

  // Fetch individual complaint details by ID
  const handleOpenDetail = async (complaint: Complaint) => {
    setSelectedComplaint(complaint);
    setDetailError(null);
    setIsLoadingDetail(true);

    try {
      const token =
        Cookies.get("AccessToken") || Cookies.get(TOKEN_COOKIE_NAME);
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const response = await axios.get(
        `${API_BASE_URL}/api/Complaints/${complaint.id}`,
        {
          withCredentials: true,
          headers,
        }
      );

      if (response.data) {
        // Backend returns either the complaint object or { ComplaintId, Title, ... }
        const item = response.data;
        const normalized = normalizeComplaint({
          id: item.complaintId ?? item.ComplaintId ?? item.id ?? item.Id,
          title: item.title ?? item.Title,
          description: item.description ?? item.Description,
          category: item.category ?? item.Category,
          status: item.status ?? item.Status,
          location: item.location ?? item.Location,
          createdAt: item.createdAt ?? item.CreatedAt ?? complaint.createdAt,
        });
        setSelectedComplaint(normalized);
      }
    } catch (err) {
      console.warn("Could not fetch fresh details by id, using cached", err);
      // Fallback: keep existing complaint data from list
    } finally {
      setIsLoadingDetail(false);
    }
  };

  // Extract distinct categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    complaints.forEach((c) => {
      if (c.category) set.add(c.category);
    });
    return Array.from(set).sort();
  }, [complaints]);

  // Filter complaints
  const filteredComplaints = useMemo(() => {
    return complaints.filter((c) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        String(c.id).includes(q);

      const matchesStatus =
        statusFilter === "all" ||
        c.status.toLowerCase() === statusFilter.toLowerCase();

      const matchesCategory =
        categoryFilter === "all" ||
        c.category.toLowerCase() === categoryFilter.toLowerCase();

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [complaints, searchQuery, statusFilter, categoryFilter]);

  // Filter coordinators
  const filteredCoordinators = useMemo(() => {
    const q = coordinatorSearch.toLowerCase().trim();
    if (!q) return coordinators;
    return coordinators.filter((c) => {
      return (
        c.name?.toLowerCase().includes(q) ||
        c.email?.toLowerCase().includes(q) ||
        c.contactNumber?.toLowerCase().includes(q) ||
        c.country?.toLowerCase().includes(q) ||
        c.address?.toLowerCase().includes(q) ||
        String(c.id).includes(q)
      );
    });
  }, [coordinators, coordinatorSearch]);

  // Statistics
  const stats = useMemo(() => {
    const total = complaints.length;
    let pending = 0;
    let inProgress = 0;
    let resolved = 0;

    complaints.forEach((c) => {
      const s = c.status.toLowerCase();
      if (s === "resolved" || s === "closed") {
        resolved++;
      } else if (s === "in progress" || s === "investigating") {
        inProgress++;
      } else {
        pending++;
      }
    });

    return { total, pending, inProgress, resolved };
  }, [complaints]);

  return (
    <DashboardLayout
      title="Admin Dashboard"
      subtitle="Comprehensive complaint management, status monitoring, and aid coordination oversight."
    >
      <div className="space-y-6">
        {/* Quick Admin Actions & Statistics */}
        {/* <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Complaints
              </CardTitle>
              <FileText className="size-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
              <p className="text-xs text-muted-foreground mt-1">
                All submitted complaints
              </p>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-amber-600 dark:text-amber-400">
                Pending Action
              </CardTitle>
              <Clock className="size-4 text-amber-600 dark:text-amber-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                {stats.pending}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Awaiting review or triage
              </p>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-blue-600 dark:text-blue-400">
                In Progress
              </CardTitle>
              <AlertTriangle className="size-4 text-blue-600 dark:text-blue-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {stats.inProgress}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Currently assigned / handling
              </p>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                Resolved
              </CardTitle>
              <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {stats.resolved}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Successfully resolved
              </p>
            </CardContent>
          </Card>
        </div> */}

        {/* Administration shortcuts */}
        {/* <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold">
                  Administrator Session
                </CardTitle>
                <Shield className="size-4 text-primary" />
              </div>
              <CardDescription className="text-xs">
                Active admin access for {user?.email}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Badge variant="secondary" className="font-mono text-xs">
                Role: Administrator
              </Badge>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold">
                  User Management
                </CardTitle>
                <Users className="size-4 text-muted-foreground" />
              </div>
              <CardDescription className="text-xs">
                Manage user roles and team memberships
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-between"
                render={<Link to="/admin/users" />}
              >
                <span>Manage Users</span>
                <ArrowRight className="size-3.5" />
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold">
                  System Settings
                </CardTitle>
                <Settings className="size-4 text-muted-foreground" />
              </div>
              <CardDescription className="text-xs">
                Platform configurations and policies
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-between"
                render={<Link to="/admin/settings" />}
              >
                <span>Platform Settings</span>
                <ArrowRight className="size-3.5" />
              </Button>
            </CardContent>
          </Card>
        </div> */}


        {/* Complaints Section */}
        <Card className="border-border shadow-sm">
          <CardHeader className="pb-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <FileText className="size-5 text-primary" />
                  All Complaints
                  <Badge variant="secondary" className="ml-1 text-xs">
                    {filteredComplaints.length}
                  </Badge>
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Live feed connected to {API_BASE_URL}/api/Complaints
                </CardDescription>
              </div>

              {/* View mode toggle & Refresh */}
              <div className="flex items-center gap-2">
                <div className="flex items-center rounded-lg border border-border bg-muted/30 p-0.5">
                  <Button
                    type="button"
                    variant={viewMode === "cards" ? "default" : "ghost"}
                    size="icon-sm"
                    onClick={() => setViewMode("cards")}
                    aria-label="Cards View"
                    title="Cards View"
                  >
                    <LayoutGrid className="size-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant={viewMode === "table" ? "default" : "ghost"}
                    size="icon-sm"
                    onClick={() => setViewMode("table")}
                    aria-label="Table View"
                    title="Table View"
                  >
                    <ListIcon className="size-3.5" />
                  </Button>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={fetchComplaints}
                  disabled={isLoading}
                  className="gap-1.5"
                >
                  <RefreshCw
                    className={`size-3.5 ${isLoading ? "animate-spin" : ""}`}
                  />
                  <span>Refresh</span>
                </Button>
              </div>
            </div>

            {/* Filters and Search Bar */}
            <div className="mt-4 grid gap-3 sm:grid-cols-1 md:grid-cols-4">
              <div className="relative md:col-span-2">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search by title, description, location, or ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              {/* Status Filter */}
              <div className="relative">
                <select
                  aria-label="Filter by Status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full h-8 rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-ring focus:ring-2 focus:ring-ring/40"
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="in progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>

              {/* Category Filter */}
              <div className="relative">
                <select
                  aria-label="Filter by Category"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full h-8 rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-ring focus:ring-2 focus:ring-ring/40"
                >
                  <option value="all">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-2">
            {/* Error Message */}
            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="size-4" />
                <AlertTitle>Error Loading Complaints</AlertTitle>
                <AlertDescription className="flex items-center justify-between">
                  <span>{error}</span>
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={fetchComplaints}
                    className="ml-4"
                  >
                    Try Again
                  </Button>
                </AlertDescription>
              </Alert>
            )}

            {/* Loading State */}
            {isLoading && (
              <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                <Loader2 className="size-8 animate-spin text-primary mb-3" />
                <p className="text-sm font-medium">Loading complaints list...</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Fetching data from {API_BASE_URL}/api/Complaints
                </p>
              </div>
            )}

            {/* Empty State */}
            {!isLoading && !error && filteredComplaints.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="flex size-12 items-center justify-center rounded-full bg-muted mb-3">
                  <Filter className="size-6 text-muted-foreground" />
                </div>
                <h3 className="text-base font-semibold">No complaints found</h3>
                <p className="text-xs text-muted-foreground max-w-sm mt-1">
                  {searchQuery ||
                    statusFilter !== "all" ||
                    categoryFilter !== "all"
                    ? "Try adjusting your search query or filters to find what you are looking for."
                    : "There are currently no complaints registered in the system."}
                </p>
                {(searchQuery ||
                  statusFilter !== "all" ||
                  categoryFilter !== "all") && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSearchQuery("");
                        setStatusFilter("all");
                        setCategoryFilter("all");
                      }}
                      className="mt-4 text-xs"
                    >
                      Reset Filters
                    </Button>
                  )}
              </div>
            )}

            {/* Complaints List - Cards View */}
            {!isLoading && !error && filteredComplaints.length > 0 && viewMode === "cards" && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredComplaints.map((item) => (
                  <Card
                    key={item.id}
                    className="flex flex-col justify-between border-border transition-all hover:border-primary/50 hover:shadow-md"
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-2">
                        <Badge
                          variant="outline"
                          className="font-mono text-[0.7rem] px-1.5 py-0 text-muted-foreground"
                        >
                          #{item.id}
                        </Badge>
                        {/* <StatusBadge status={item.status} /> */}
                      </div>
                      <CardTitle className="text-base font-semibold line-clamp-1 mt-1.5">
                        {item.title}
                      </CardTitle>
                    </CardHeader>

                    <CardContent className="space-y-3 pb-3 text-xs">
                      <p className="text-muted-foreground line-clamp-3">
                        {item.description || "No description provided."}
                      </p>

                      <div className="space-y-1.5 pt-1 text-muted-foreground">
                        <div className="flex items-center gap-1.5">
                          <Tag className="size-3.5 shrink-0 text-primary" />
                          <span className="font-medium text-foreground">
                            {item.category || "General"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 truncate">
                          <MapPin className="size-3.5 shrink-0 text-muted-foreground" />
                          <span className="truncate">
                            {item.location || "Unspecified Location"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <Calendar className="size-3.5 shrink-0" />
                          <span>{formatDate(item.createdAt)}</span>
                        </div>
                      </div>
                    </CardContent>

                    <CardFooter className="pt-2 border-t border-border">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full text-xs gap-1.5"
                        onClick={() => handleOpenDetail(item)}
                      >
                        <span>View Details</span>
                        <ExternalLink className="size-3" />
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}

            {/* Complaints List - Table View */}
            {!isLoading && !error && filteredComplaints.length > 0 && viewMode === "table" && (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-16">ID</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Created At</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredComplaints.map((item) => (
                    <TableRow key={item.id} className="cursor-pointer">
                      <TableCell className="font-mono text-xs font-semibold">
                        #{item.id}
                      </TableCell>
                      <TableCell>
                        <div className="font-medium text-foreground line-clamp-1 max-w-[220px]">
                          {item.title}
                        </div>
                        <div className="text-xs text-muted-foreground line-clamp-1 max-w-[220px]">
                          {item.description}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-xs">
                          {item.category}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {/* <StatusBadge status={item.status} /> */}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground max-w-[150px] truncate">
                        {item.location}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {formatDate(item.createdAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="xs"
                          className="gap-1"
                          onClick={() => handleOpenDetail(item)}
                        >
                          <span>Details</span>
                          <ExternalLink className="size-3" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Complaint Detail Modal Dialog */}
      {selectedComplaint && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto animate-in fade-in duration-150"
          onClick={() => setSelectedComplaint(null)}
        >
          <div
            className="w-full max-w-xl rounded-xl border border-border bg-card shadow-2xl text-card-foreground p-6 space-y-4 "
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-border pb-3 ">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="outline" className="font-mono text-xs">
                    Complaint #{selectedComplaint.id}
                  </Badge>
                  {/* <StatusBadge status={selectedComplaint.status} /> */}
                  {isLoadingDetail && (
                    <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
                  )}
                </div>
                <h2 className="text-lg font-bold tracking-tight">
                  {selectedComplaint.title}
                </h2>
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setSelectedComplaint(null)}
                aria-label="Close dialog"
                className="rounded-full"
              >
                <X className="size-4" />
              </Button>
            </div>

            {/* Modal Body */}
            <div className="space-y-4 text-sm">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                  Description
                </h4>
                <div className="rounded-lg bg-muted/40 p-3 text-foreground whitespace-pre-wrap leading-relaxed text-xs sm:text-sm">
                  {selectedComplaint.description || "No description provided."}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-border p-3 space-y-1">
                  <span className="text-muted-foreground font-medium flex items-center gap-1.5">
                    <Tag className="size-3.5 text-primary" />
                    Category
                  </span>
                  <p className="font-semibold text-foreground text-sm">
                    {selectedComplaint.category || "General"}
                  </p>
                </div>

                <div className="rounded-lg border border-border p-3 space-y-1">
                  <span className="text-muted-foreground font-medium flex items-center gap-1.5">
                    <MapPin className="size-3.5 text-muted-foreground" />
                    Location
                  </span>
                  <p className="font-semibold text-foreground text-sm">
                    {selectedComplaint.location || "Unspecified Location"}
                  </p>
                </div>

                <div className="rounded-lg border border-border p-3 space-y-1 sm:col-span-2">
                  <span className="text-muted-foreground font-medium flex items-center gap-1.5">
                    <Calendar className="size-3.5 text-muted-foreground" />
                    Date Submitted
                  </span>
                  <p className="font-semibold text-foreground text-sm">
                    {formatDate(selectedComplaint.createdAt)}
                  </p>
                </div>
              </div>

              {detailError && (
                <p className="text-xs text-destructive">{detailError}</p>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between border-t border-border pt-4">
              <span className="text-xs text-muted-foreground">
                Endpoint: /api/Complaints/{selectedComplaint.id}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedComplaint(null)}
              >
                Close
              </Button>
            </div>
          </div>
        </div>)}


      {/* Emergency Coordinators Section */}
      <Card className="border-border shadow-sm mt-20">
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <Users className="size-5 text-primary" />
                Emergency Coordinators
                <Badge variant="secondary" className="ml-1 text-xs">
                  {filteredCoordinators.length}
                </Badge>
              </CardTitle>
              <CardDescription className="text-xs mt-0.5">
                Registered emergency coordinators from EmergencyCoordinatorController
              </CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={fetchCoordinators}
                disabled={loadingCoordinators}
                className="gap-1.5"
              >
                <RefreshCw
                  className={`size-3.5 ${loadingCoordinators ? "animate-spin" : ""
                    }`}
                />
                <span>Refresh</span>
              </Button>

              <Button
                size="sm"
                render={<Link to="/admin/coordinators/new" />}
                className="gap-1.5"
              >
                <UserPlus className="size-3.5" />
                <span>Add Coordinator</span>
              </Button>
            </div>
          </div>

          {/* Coordinators Search */}
          <div className="pt-2">
            <div className="relative max-w-sm">
              <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search coordinators by name, email, country..."
                className="pl-8 text-xs h-9"
                value={coordinatorSearch}
                onChange={(e) => setCoordinatorSearch(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {coordinatorsError && (
            <div className="p-4">
              <Alert variant="destructive">
                <AlertCircle className="size-4" />
                <AlertTitle>Error Loading Coordinators</AlertTitle>
                <AlertDescription className="text-xs">
                  {coordinatorsError}
                </AlertDescription>
              </Alert>
            </div>
          )}

          {loadingCoordinators ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Loader2 className="size-6 animate-spin mb-2" />
              <p className="text-xs">Loading emergency coordinators...</p>
            </div>
          ) : filteredCoordinators.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
              <Users className="size-8 text-muted-foreground/60 mb-2" />
              <p className="text-sm font-medium">No coordinators found</p>
              <p className="text-xs max-w-xs mt-1">
                {coordinatorSearch
                  ? "Try adjusting your search query to find coordinators."
                  : "There are currently no coordinators in the database. Click 'Add Coordinator' to create one."}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Contact / Email</TableHead>
                  <TableHead>Age / Gender</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Needs / Role</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCoordinators.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-mono text-xs font-semibold">
                      #{c.id}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-foreground">
                        {c.name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-xs text-foreground">
                        {c.contactNumber || "—"}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {c.email || "No email"}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs">
                        {c.age ? `${c.age} yrs` : "—"} • {c.gender || "—"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="text-xs text-foreground">
                        {c.country || "—"}
                      </div>
                      <div className="text-xs text-muted-foreground line-clamp-1 max-w-[150px]">
                        {c.address || "—"}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-xs text-muted-foreground line-clamp-1 max-w-[200px]">
                        {c.needsDescription || "—"}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        render={<Link to={`/admin/coordinators/${c.id}`} />}
                        className="h-8 gap-1 text-xs"
                      >
                        <span>View & Edit</span>
                        <ArrowRight className="size-3" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>



    </DashboardLayout>
  );
}
