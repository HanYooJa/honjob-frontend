const ODSAY_WEB_API_KEY = import.meta.env.VITE_ODSAY_WEB_API_KEY;

interface TransitPath {
  info?: {
    totalTime?: number;
  };
}

interface TransitResponse {
  result?: {
    path?: TransitPath[];
  };
  error?: { code?: string | number }[] | { code?: string | number };
}

export async function getTransitTime(
  startLongitude: number,
  startLatitude: number,
  endLongitude: number,
  endLatitude: number,
  signal?: AbortSignal,
): Promise<number | null> {
  if (!ODSAY_WEB_API_KEY) {
    throw new Error("대중교통 API 설정이 누락되었습니다.");
  }

  const params = new URLSearchParams({
    SX: String(startLongitude),
    SY: String(startLatitude),
    EX: String(endLongitude),
    EY: String(endLatitude),
    apiKey: ODSAY_WEB_API_KEY,
  });

  const response = await fetch(
    `https://api.odsay.com/v1/api/searchPubTransPathT?${params}`,
    {
      signal,
      credentials: "omit",
    },
  );

  if (response.status === 429) {
    throw new Error("대중교통 API 호출 한도를 초과했습니다.");
  }

  if (!response.ok) {
    throw new Error("대중교통 조회 서비스에 문제가 발생했습니다.");
  }

  const data: TransitResponse = await response.json();

  if (data.error) {
    const error = Array.isArray(data.error) ? data.error[0] : data.error;

    const code = String(error?.code ?? "");

    if (["-98", "-99", "3", "4", "5", "6"].includes(code)) {
      return null;
    }

    throw new Error("대중교통 이동시간을 조회할 수 없습니다.");
  }

  const paths = data.result?.path;

  if (!Array.isArray(paths)) {
    throw new Error("대중교통 응답 형식이 올바르지 않습니다.");
  }

  const times = paths
    .map((path) => path.info?.totalTime)
    .filter(
      (time): time is number =>
        typeof time === "number" && Number.isFinite(time) && time > 0,
    );

  return times.length > 0 ? Math.min(...times) : null;
}
