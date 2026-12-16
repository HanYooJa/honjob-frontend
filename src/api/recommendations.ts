import { apiRequest } from "./client";

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

export type RecommendationJob = {
  jobId: number;
  title: string;
  companyName: string;
  location: string;
  careerType: string;
  reason: string;
  employmentType: string;
  deadline: string | null;
  commuteTime: number | null;
};

export type RecommendationResponse = {
  recommendations: RecommendationJob[];
};

export function getRecommendations() {
  return apiRequest<ApiResponse<RecommendationResponse>>("/recommendations");
}
