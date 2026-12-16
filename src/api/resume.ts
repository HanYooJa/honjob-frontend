import { apiRequest } from "./client";

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

export type ResumeRequest = {
  title: string;
  desiredJob: string;
  education: string;
  career: string;
  skills: string;
  certificates: string;
  introduction: string;
};

export type Resume = {
  resumeId: number;
  title: string;
  desiredJob: string | null;
  education: string | null;
  career: string | null;
  skills: string | null;
  certificates: string | null;
  introduction: string | null;
  createdAt: string;
  updatedAt: string;
};

// 이력서 조회
export function getResume() {
  return apiRequest<ApiResponse<Resume>>("/resumes/me");
}

// 이력서 등록
export function createResume(request: ResumeRequest) {
  return apiRequest<ApiResponse<Resume>>("/resumes/me", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });
}

// 이력서 수정
export function updateResume(request: ResumeRequest) {
  return apiRequest<ApiResponse<Resume>>("/resumes/me", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });
}

// 이력서 삭제
export function deleteResume() {
  return apiRequest<{ success: boolean; message: string }>("/resumes/me", {
    method: "DELETE",
  });
}
