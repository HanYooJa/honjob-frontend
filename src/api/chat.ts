import { apiRequest } from "./client";

export type AiChatHistoryMessage = {
  role: "user" | "assistant";
  content: string;
};

export type AiChatRequest = {
  message: string;
  history?: AiChatHistoryMessage[];
};

export type AiChatJobResponse = {
  jobId: number;
  title: string;
  companyName: string;
  location: string;
  careerType: string;
  commuteTime: number | null;
  reason: string | null;
};

export type AiChatPolicyResponse = {
  policyId: number;
  policyName: string;
  description: string | null;
  eligibility: string | null;
  supportDetails: string | null;
  applicationStart: string | null;
  applicationEnd: string | null;
  applicationStatus: string;
  applicationUrl: string | null;
  sourceUrl: string | null;
  lastVerifiedAt: string | null;
  applicationType: string | null;
  recommendationReason: string | null;
};

export type AiChatResponse = {
  answer: string;
  recommendations: AiChatJobResponse[] | null;
  intent: "JOB_SEARCH" | "POLICY_SEARCH" | "GENERAL";
  policies: AiChatPolicyResponse[] | null;
};

export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

export async function sendAiChat(
  message: string,
  history: AiChatHistoryMessage[] = [],
) {
  const request: AiChatRequest = {
    message,
    history: history.slice(-10),
  };

  const response = await apiRequest<ApiResponse<AiChatResponse>>("/ai/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  return response.data;
}
