import { apiRequest } from "./client";
import { getTransitTime } from "./transit";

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
  limited?: boolean;
};

type RecommendationCandidate = {
  job: RecommendationJob;
  latitude: number | null;
  longitude: number | null;
};

type RecommendationCandidatesResponse = {
  maxCommuteTime: number | null;
  startLatitude: number | null;
  startLongitude: number | null;
  candidates: RecommendationCandidate[];
};

const MAX_COMMUTE_API_CALLS = 5;

export async function getRecommendations(): Promise<
  ApiResponse<RecommendationResponse>
> {
  const requestToken = sessionStorage.getItem("accessToken");

  const response = await apiRequest<
    ApiResponse<RecommendationCandidatesResponse>
  >("/recommendations/commute-candidates");

  const { maxCommuteTime, startLatitude, startLongitude, candidates } =
    response.data;

  // 출퇴근 희망 시간이 없는 경우
  if (maxCommuteTime == null) {
    return {
      success: response.success,
      message: response.message,
      data: {
        recommendations: candidates
          .slice(0, 5)
          .map((candidate) => candidate.job),
      },
    };
  }

  if (startLatitude == null || startLongitude == null) {
    throw new Error("출퇴근 시간 계산을 위해 출발지를 확인해 주세요.");
  }

  const recommendations: RecommendationJob[] = [];
  const routeCache = new Map<string, number | null>();

  let limited = false;

  for (const candidate of candidates) {
    if (sessionStorage.getItem("accessToken") !== requestToken) {
      throw new Error("로그인 상태가 변경되었습니다.");
    }

    if (recommendations.length >= 5) {
      break;
    }

    if (candidate.latitude == null || candidate.longitude == null) {
      continue;
    }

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

      if (sessionStorage.getItem("accessToken") !== requestToken) {
        throw new Error("로그인 상태가 변경되었습니다.");
      }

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
        `${candidate.job.reason} 예상 출퇴근 시간은 ${commuteTime}분입니다.`.trim(),
    });
  }

  return {
    success: true,
    message: "맞춤 채용공고 추천에 성공했습니다.",
    data: {
      recommendations,
      limited,
    },
  };
}
