export interface EmergencyCoordinator {
  id: number;
  name: string;
  age: number;
  gender: string;
  contactNumber: string | null;
  email: string | null;
  address: string;
  country: string;
  needsDescription: string | null;
}

export interface EmergencyCoordinatorDto {
  name: string;
  age: number;
  gender: string;
  contactNumber: string;
  email: string;
  address: string;
  country: string;
  needsDescription: string;
}
