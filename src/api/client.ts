import { API_BASE_URL } from "./config";

export class ApiError extends Error {
  public readonly status: number;
  public readonly errorCode?: string;

  constructor(message: string, status: number, errorCode?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errorCode = errorCode;
  }
}

// 기존 JWT 인증이 필요하지 않은 공개 인증 API
const PUBLIC_AUTH_ENDPOINTS = new Set([
  "/login",
  "/users",
  "/users/check-email",
  "/users/password/forgot",
  "/users/password/verify",
  "/users/password/reset",
  "/auth/google/nonce",
  "/auth/google",
  "/auth/google/signup",
  "/auth/kakao/state",
  "/auth/kakao",
  "/auth/kakao/signup",
  "/auth/naver/state",
  "/auth/naver",
  "/auth/naver/signup",
]);

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = sessionStorage.getItem("accessToken");
  const headers = new Headers(options.headers);

  const path = endpoint.split("?")[0];
  const method = (options.method ?? "GET").toUpperCase();

  const isPublicAuthEndpoint =
    method === "POST" && PUBLIC_AUTH_ENDPOINTS.has(path);

  if (isPublicAuthEndpoint) {
    headers.delete("Authorization");
  } else if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch (error) {
    // 사용자가 요청을 취소한 경우 기존 오류 유지
    if (
      options.signal?.aborted ||
      (error instanceof Error && error.name === "AbortError")
    ) {
      throw error;
    }

    throw new ApiError(
      "서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.",
      0,
      "NETWORK_ERROR",
    );
  }

  if (
    response.status === 401 &&
    !isPublicAuthEndpoint &&
    token &&
    sessionStorage.getItem("accessToken") === token
  ) {
    window.dispatchEvent(new Event("auth:unauthorized"));
  }

  if (!response.ok) {
    let errorMessage =
      "요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.";
    let errorCode: string | undefined;

    try {
      const errorData: unknown = await response.json();

      if (errorData !== null && typeof errorData === "object") {
        if (
          "message" in errorData &&
          typeof errorData.message === "string" &&
          errorData.message.trim() !== ""
        ) {
          errorMessage = errorData.message;
        }

        if (
          "errorCode" in errorData &&
          typeof errorData.errorCode === "string"
        ) {
          errorCode = errorData.errorCode;
        }
      }
    } catch {
      // 응답이 JSON 형식이 아니면 기본 오류 메시지를 사용
    }

    throw new ApiError(errorMessage, response.status, errorCode);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  try {
    return (await response.json()) as T;
  } catch (error) {
    if (
      options.signal?.aborted ||
      (error instanceof Error && error.name === "AbortError")
    ) {
      throw error;
    }

    throw new ApiError(
      "서버 응답을 정상적으로 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.",
      response.status,
      "INVALID_RESPONSE",
    );
  }
}
