import axios from "axios";
import { getCookie } from "@/lib/cookies";
import { TOKEN_COOKIE_NAME } from "@/lib/api";
import type { CreateComplaintPayload, ComplaintResponse } from "@/types/complaint";

const COMPLAINT_API_URL = "https://localhost:7060/api/complaints/addcomplaint";

export async function addComplaint(
  payload: CreateComplaintPayload
): Promise<ComplaintResponse> {
  const token = getCookie(TOKEN_COOKIE_NAME);

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await axios.post<ComplaintResponse>(
    COMPLAINT_API_URL,
    payload,
    { headers }
  );

  return response.data;
}
