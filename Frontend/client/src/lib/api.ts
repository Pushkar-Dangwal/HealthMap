import { apiRequest } from "./queryClient";

export async function fetchHospitals() {
  return apiRequest("/api/hospitals");
}

export async function fetchStatistics() {
  return apiRequest("/api/statistics");
}

export async function fetchResourceRequests() {
  return apiRequest("/api/resource-requests");
}

export async function createResourceRequest(data: any) {
  return apiRequest("/api/resource-requests", {
    method: "POST",
    body: JSON.stringify(data),
    headers: { "Content-Type": "application/json" }
  });
}

export async function predictHospitalBeds(data: any) {
  return apiRequest("/api/predict/hospital-beds", {
    method: "POST",
    body: JSON.stringify(data),
    headers: { "Content-Type": "application/json" }
  });
}

export async function predictIcuBeds(data: any) {
  return apiRequest("/api/predict/icu-beds", {
    method: "POST",
    body: JSON.stringify(data),
    headers: { "Content-Type": "application/json" }
  });
}

export async function fetchFeedback() {
  return apiRequest("/api/feedback");
}

export async function getFeedback(id: number) {
  return apiRequest(`/api/feedback/${id}`);
}

export async function submitFeedback(data: any) {
  return apiRequest("/api/feedback", {
    method: "POST",
    body: JSON.stringify(data),
    headers: { "Content-Type": "application/json" }
  });
}

export async function updateFeedbackStatus(id: number, status: string) {
  return apiRequest(`/api/feedback/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
    headers: { "Content-Type": "application/json" }
  });
}
