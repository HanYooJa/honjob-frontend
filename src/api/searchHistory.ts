import { apiRequest } from "./client";

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

export type SearchHistoryFilters = {
  location?: string;
  jobCategory?: string;
  careerType?: string;
  employmentType?: string;
  certificate?: string;
  maxCommuteTime?: number;
};

export type SearchHistoryRequest = {
  keyword?: string;
  filters?: SearchHistoryFilters;
};

export type SearchHistoryResponse = {
  searchHistoryId: number;
  keyword: string | null;
  filters: {
    location: string | null;
    jobCategory: string | null;
    careerType: string | null;
    employmentType: string | null;
    certificate: string | null;
    maxCommuteTime: number | null;
  };
  searchedAt: string;
};

export function addSearchHistory(request: SearchHistoryRequest) {
  return apiRequest<ApiResponse<SearchHistoryResponse>>("/search-history", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });
}
