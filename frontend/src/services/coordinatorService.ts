import { authFetch } from "@/lib/api";
import type {
  EmergencyCoordinator,
  EmergencyCoordinatorDto,
} from "@/types/coordinator";

export async function getAllEmergencyCoordinators(): Promise<EmergencyCoordinator[]> {
  const response = await authFetch(
    "/api/EmergencyCoordinator/GetAllEmergencyCoordinators"
  );
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      errorText || `Failed to fetch coordinators (Status ${response.status})`
    );
  }
  return response.json();
}

export async function addEmergencyCoordinator(
  data: EmergencyCoordinatorDto
): Promise<string> {
  const response = await authFetch(
    "/api/EmergencyCoordinator/AddEmergencyCoordinator",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      errorText || `Failed to add coordinator (Status ${response.status})`
    );
  }
  return response.text();
}

export async function updateEmergencyCoordinator(
  id: number,
  data: EmergencyCoordinatorDto
): Promise<string> {
  const response = await authFetch(
    `/api/EmergencyCoordinator/UpdateEmergencyCoordinator/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    }
  );
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      errorText || `Failed to update coordinator (Status ${response.status})`
    );
  }
  return response.text();
}

export async function deleteEmergencyCoordinator(id: number): Promise<string> {
  const response = await authFetch(
    `/api/EmergencyCoordinator/DeleteEmergencyCoordinator/${id}`,
    {
      method: "DELETE",
    }
  );
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      errorText || `Failed to delete coordinator (Status ${response.status})`
    );
  }
  return response.text();
}
