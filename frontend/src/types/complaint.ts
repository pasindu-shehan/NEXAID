export interface CreateComplaintPayload {
  title: string;
  description: string;
  category: string;
  location: string;
}

export interface DuplicateComplaintItem {
  id?: number;
  title?: string;
  description?: string;
  category?: string;
  location?: string;
  similarityScore?: number;
}

export interface ComplaintResponse {
  message?: string;
  complaintId?: number;
  isDuplicate?: boolean;
  similarComplaints?: DuplicateComplaintItem[];
}
