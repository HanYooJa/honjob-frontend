import { apiRequest } from "./client";
import { getTransitTime } from "./transit";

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

type AiChatCommuteCandidate = {
  job: AiChatJobResponse;
  latitude: number;
  longitude: number;
};

type AiChatCommuteData = {
  maxCommuteTime: number;
  startLatitude: number;
  startLongitude: number;
  candidates: AiChatCommuteCandidate[];
};

const MAX_COMMUTE_API_CALLS = 5;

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
  commuteData?: AiChatCommuteData | null;
};

export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

export async function sendAiChat(
  message: string,
  history: AiChatHistoryMessage[] = [],
): Promise<AiChatResponse> {
  const requestToken = sessionStorage.getItem("accessToken");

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

  function checkLoginState() {
    if (sessionStorage.getItem("accessToken") !== requestToken) {
      throw new Error("로그인 상태가 변경되었습니다.");
    }
  }

  checkLoginState();

  const { commuteData, ...chatResponse } = response.data;

  if (!commuteData) {
    return chatResponse;
  }

  const { maxCommuteTime, startLatitude, startLongitude, candidates } =
    commuteData;

  const recommendations: AiChatJobResponse[] = [];
  const routeCache = new Map<string, number | null>();

  let limited = false;

  for (const candidate of candidates) {
    checkLoginState();

    const routeKey = `${candidate.latitude}:${candidate.longitude}`;

    if (!routeCache.has(routeKey)) {
      if (routeCache.size >= MAX_COMMUTE_API_CALLS) {
        limited = true;
        continue;
      }

      const commuteTime = await getTransitTime(
        startLongitude,
        startLatitude,
        candidate.longitude,
        candidate.latitude,
      );

      checkLoginState();

      routeCache.set(routeKey, commuteTime);
    }

    const commuteTime = routeCache.get(routeKey);

    if (commuteTime == null || commuteTime > maxCommuteTime) {
      continue;
    }

    recommendations.push({
      ...candidate.job,
      commuteTime,
      reason:
        `${candidate.job.reason ?? ""} 예상 출퇴근 시간은 ${commuteTime}분으로, 희망하신 ${maxCommuteTime}분 이내 조건을 충족해요.`.trim(),
    });
  }

  checkLoginState();

  let answer =
    recommendations.length > 0
      ? `검색 조건에 맞는 채용공고 ${recommendations.length}건을 찾았습니다.`
      : "검색 조건에 맞는 채용공고를 찾지 못했습니다.";

  if (limited) {
    answer += "\nAPI 호출 제한으로 일부 채용공고의 출퇴근 시간만 계산했습니다.";
  }

  return {
    ...chatResponse,
    answer,
    recommendations,
  };
}
