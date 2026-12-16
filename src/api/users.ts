import { apiRequest } from "./client";

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

export type UserInfo = {
  userId: number;
  username: string;
  email: string;
  phoneNumber: string | null;
  location: string | null;
  departureAddress: string | null;
  maxCommuteTime: number | null;
  createdAt: string;
  socialMember: boolean;
};

export function getMyInfo() {
  return apiRequest<ApiResponse<UserInfo>>("/users/me");
}

export type UserUpdateRequest = {
  username?: string;
  email?: string;
  phoneNumber?: string;
  location?: string;
  departureAddress?: string;
  maxCommuteTime?: number;
};

export type UserUpdateResponse = {
  userId: number;
  username: string;
  email: string;
  phoneNumber: string | null;
  location: string | null;
  departureAddress: string | null;
  maxCommuteTime: number | null;
};

export function updateMyInfo(request: UserUpdateRequest) {
  return apiRequest<ApiResponse<UserUpdateResponse>>("/users/me", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });
}

export type UserDeleteResponse = {
  userId: number;
};

export function deleteMyAccount() {
  return apiRequest<ApiResponse<UserDeleteResponse>>("/users/me", {
    method: "DELETE",
  });
}
