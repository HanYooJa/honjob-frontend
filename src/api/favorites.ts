import { apiRequest } from "./client";

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

export type Favorite = {
  favoriteId: number;
  jobId: number;
  title: string;
  companyName: string;
  location: string;
  careerType: string;
  employmentType: string | null;
  createdAt: string;
};

type FavoriteRequest = {
  jobId: number;
};

type FavoriteResponse = {
  favoriteId: number;
  jobId: number;
};

// 즐겨찾기 목록 조회
export function getFavorites() {
  return apiRequest<ApiResponse<Favorite[]>>("/favorites");
}

// 즐겨찾기 등록

export function addFavorite(jobId: number) {
  const request: FavoriteRequest = { jobId };

  return apiRequest<ApiResponse<FavoriteResponse>>("/favorites", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });
}

// 즐겨찾기 삭제
export function deleteFavorite(jobId: number) {
  return apiRequest<ApiResponse<null>>(`/favorites/${jobId}`, {
    method: "DELETE",
  });
}
