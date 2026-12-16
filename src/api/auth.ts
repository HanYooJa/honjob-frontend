import { apiRequest } from "./client";

export type LoginRequest = {
  email: string;
  password: string;
};

export type LoginResponse = {
  accessToken: string;
  userId: number;
  email: string;
  username: string;
};

export type SignUpRequest = {
  email: string;
  password: string;
  username: string;
  phoneNumber?: string;
  location?: string;
  desiredJob?: string;
  maxCommuteTime?: number;
  termsAgreed: boolean;
  privacyAgreed: boolean;
  marketingAgreed: boolean;
};

export type SignUpResponse = {
  userId: number;
  email: string;
  username: string;
};

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

export async function login(
  request: LoginRequest,
): Promise<ApiResponse<LoginResponse>> {
  return apiRequest<ApiResponse<LoginResponse>>("/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });
}

export async function signUp(
  request: SignUpRequest,
): Promise<ApiResponse<SignUpResponse>> {
  return apiRequest<ApiResponse<SignUpResponse>>("/users", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });
}

export interface EmailCheckRequest {
  email: string;
}

export interface EmailCheckResponse {
  available: boolean;
}

export function checkEmail(request: EmailCheckRequest) {
  return apiRequest<ApiResponse<EmailCheckResponse>>("/users/check-email", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });
}

export type PasswordForgotRequest = {
  email: string;
};

export type PasswordResetVerifyRequest = {
  token: string;
};

export type PasswordResetRequest = {
  token: string;
  newPassword: string;
};

export function forgotPassword(request: PasswordForgotRequest) {
  return apiRequest<ApiResponse<null>>("/users/password/forgot", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });
}

export function verifyPasswordResetToken(request: PasswordResetVerifyRequest) {
  return apiRequest<ApiResponse<null>>("/users/password/verify", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });
}

export function resetPassword(request: PasswordResetRequest) {
  return apiRequest<ApiResponse<null>>("/users/password/reset", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });
}

export type GoogleNonceResponse = {
  nonce: string;
  browserToken: string;
};

export type GoogleLoginRequest = {
  idToken: string;
  browserToken: string;
};

export type SocialLoginResponse = {
  registrationRequired: boolean;
  login: LoginResponse | null;
  registrationToken: string | null;
  email: string | null;
  name: string | null;
};

export type SocialSignUpRequest = {
  username: string;
  termsAgreed: boolean;
  privacyAgreed: boolean;
  marketingAgreed: boolean;
};

export type SocialRegistrationRequest = {
  registrationToken: string;
  browserToken: string;
  signUpRequest: SocialSignUpRequest;
};

export function createGoogleNonce() {
  return apiRequest<GoogleNonceResponse>("/auth/google/nonce", {
    method: "POST",
  });
}

export function loginWithGoogle(request: GoogleLoginRequest) {
  return apiRequest<SocialLoginResponse>("/auth/google", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });
}

export type KakaoStateResponse = {
  state: string;
  browserToken: string;
};

export type KakaoLoginRequest = {
  code: string;
  state: string;
  browserToken: string;
};

export function signUpWithGoogle(request: SocialRegistrationRequest) {
  return apiRequest<LoginResponse>("/auth/google/signup", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });
}

export function createKakaoState() {
  return apiRequest<KakaoStateResponse>("/auth/kakao/state", {
    method: "POST",
  });
}

export function loginWithKakao(request: KakaoLoginRequest) {
  return apiRequest<SocialLoginResponse>("/auth/kakao", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });
}

export function signUpWithKakao(request: SocialRegistrationRequest) {
  return apiRequest<LoginResponse>("/auth/kakao/signup", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });
}

export type NaverStateResponse = {
  state: string;
  browserToken: string;
};

export type NaverLoginRequest = {
  code: string;
  state: string;
  browserToken: string;
};

export function createNaverState() {
  return apiRequest<NaverStateResponse>("/auth/naver/state", {
    method: "POST",
  });
}

export function loginWithNaver(request: NaverLoginRequest) {
  return apiRequest<SocialLoginResponse>("/auth/naver", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });
}

export function signUpWithNaver(request: SocialRegistrationRequest) {
  return apiRequest<LoginResponse>("/auth/naver/signup", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });
}
