import { useEffect, useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import type { CredentialResponse } from "@react-oauth/google";
import {
  login,
  createGoogleNonce,
  loginWithGoogle,
  createKakaoState,
  createNaverState,
} from "../api/auth";
import type { GoogleNonceResponse } from "../api/auth";
import { useAuth } from "../context/AuthContext";
import { isTokenExpired } from "../utils/token";
import { Link, Navigate, useNavigate } from "react-router";
import "./LoginPage.css";

const GOOGLE_NONCE_REFRESH_INTERVAL = 4 * 60 * 1000;
const KAKAO_CLIENT_ID = import.meta.env.VITE_KAKAO_CLIENT_ID;
const KAKAO_REDIRECT_URI = import.meta.env.VITE_KAKAO_REDIRECT_URI;
const NAVER_CLIENT_ID = import.meta.env.VITE_NAVER_CLIENT_ID;
const NAVER_REDIRECT_URI = import.meta.env.VITE_NAVER_REDIRECT_URI;

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleNonce, setGoogleNonce] = useState<GoogleNonceResponse | null>(
    null,
  );

  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleMessage, setGoogleMessage] = useState("");
  const [googleNonceVersion, setGoogleNonceVersion] = useState(0);
  const [kakaoLoading, setKakaoLoading] = useState(false);
  const [kakaoMessage, setKakaoMessage] = useState("");
  const [naverLoading, setNaverLoading] = useState(false);
  const [naverMessage, setNaverMessage] = useState("");
  const { isLoggedIn, login: saveLogin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isLoggedIn || loading || googleLoading || kakaoLoading || naverLoading)
      return;

    let cancelled = false;
    let refreshTimer: ReturnType<typeof setTimeout> | undefined;

    async function prepareGoogleLogin() {
      try {
        const response = await createGoogleNonce();

        if (cancelled) return;

        setGoogleNonce(response);

        refreshTimer = setTimeout(() => {
          if (!cancelled) {
            void prepareGoogleLogin();
          }
        }, GOOGLE_NONCE_REFRESH_INTERVAL);
      } catch {
        if (!cancelled) {
          setGoogleNonce(null);
          setGoogleMessage(
            "Google 로그인 준비 중 오류가 발생했습니다. 다시 시도해 주세요.",
          );
        }
      }
    }

    void prepareGoogleLogin();

    return () => {
      cancelled = true;

      if (refreshTimer !== undefined) {
        clearTimeout(refreshTimer);
      }
    };
  }, [
    isLoggedIn,
    loading,
    googleLoading,
    kakaoLoading,
    naverLoading,
    googleNonceVersion,
  ]);

  async function handleLogin(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading || googleLoading || kakaoLoading || naverLoading) return;

    setLoading(true);
    setMessage("");

    try {
      const response = await login({ email, password });

      if (response.success && response.data.accessToken) {
        const token = response.data.accessToken;

        if (isTokenExpired(token)) {
          setMessage("로그인 정보가 만료되었습니다. 다시 시도해 주세요.");
          return;
        }

        saveLogin(token, response.data.email);

        setMessage(response.message);
        setPassword("");

        navigate("/", { replace: true });
      } else {
        setMessage("로그인에 실패했습니다.");
      }
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "로그인 중 오류가 발생했습니다.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin(credentialResponse: CredentialResponse) {
    if (loading || googleLoading || kakaoLoading || naverLoading) return;

    if (!credentialResponse.credential || !googleNonce) {
      setGoogleMessage("Google 인증 정보가 올바르지 않습니다.");
      setGoogleNonce(null);
      setGoogleNonceVersion((prev) => prev + 1);
      return;
    }

    setGoogleLoading(true);
    setGoogleMessage("");

    try {
      const response = await loginWithGoogle({
        idToken: credentialResponse.credential,
        browserToken: googleNonce.browserToken,
      });

      if (response.registrationRequired) {
        if (!response.registrationToken || !response.email) {
          throw new Error("회원가입 인증 정보가 올바르지 않습니다.");
        }

        navigate("/signup/google", {
          state: {
            registrationToken: response.registrationToken,
            browserToken: googleNonce.browserToken,
            email: response.email,
            name: response.name,
          },
        });

        return;
      }

      if (!response.login?.accessToken) {
        throw new Error("Google 로그인에 실패했습니다.");
      }

      if (isTokenExpired(response.login.accessToken)) {
        throw new Error("로그인 정보가 만료되었습니다.");
      }

      saveLogin(response.login.accessToken, response.login.email);

      navigate("/", { replace: true });
    } catch (error) {
      setGoogleMessage(
        error instanceof Error
          ? error.message
          : "Google 로그인 중 오류가 발생했습니다.",
      );

      setGoogleNonce(null);
      setGoogleNonceVersion((prev) => prev + 1);
    } finally {
      setGoogleLoading(false);
    }
  }

  async function handleKakaoLogin() {
    if (loading || googleLoading || kakaoLoading || naverLoading) return;

    setKakaoLoading(true);
    setKakaoMessage("");

    try {
      if (!KAKAO_CLIENT_ID || !KAKAO_REDIRECT_URI) {
        throw new Error("카카오 로그인 설정이 올바르지 않습니다.");
      }

      const response = await createKakaoState();

      sessionStorage.setItem("kakaoState", response.state);
      sessionStorage.setItem("kakaoBrowserToken", response.browserToken);

      const params = new URLSearchParams({
        response_type: "code",
        client_id: KAKAO_CLIENT_ID,
        redirect_uri: KAKAO_REDIRECT_URI,
        state: response.state,
      });

      window.location.assign(
        `https://kauth.kakao.com/oauth/authorize?${params.toString()}`,
      );
    } catch (error) {
      sessionStorage.removeItem("kakaoState");
      sessionStorage.removeItem("kakaoBrowserToken");

      setKakaoMessage(
        error instanceof Error
          ? error.message
          : "카카오 로그인 중 오류가 발생했습니다.",
      );

      setKakaoLoading(false);
    }
  }

  async function handleNaverLogin() {
    if (loading || googleLoading || kakaoLoading || naverLoading) return;

    setNaverLoading(true);
    setNaverMessage("");

    try {
      if (!NAVER_CLIENT_ID || !NAVER_REDIRECT_URI) {
        throw new Error("네이버 로그인 설정이 올바르지 않습니다.");
      }

      const response = await createNaverState();

      sessionStorage.setItem("naverState", response.state);
      sessionStorage.setItem("naverBrowserToken", response.browserToken);

      const params = new URLSearchParams({
        response_type: "code",
        client_id: NAVER_CLIENT_ID,
        redirect_uri: NAVER_REDIRECT_URI,
        state: response.state,
      });

      window.location.assign(
        `https://nid.naver.com/oauth2.0/authorize?${params.toString()}`,
      );
    } catch (error) {
      sessionStorage.removeItem("naverState");
      sessionStorage.removeItem("naverBrowserToken");

      setNaverMessage(
        error instanceof Error
          ? error.message
          : "네이버 로그인 중 오류가 발생했습니다.",
      );

      setNaverLoading(false);
    }
  }

  if (isLoggedIn) {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="login-page">
      <div className="login-card">
        <div className="login-header">
          <div className="login-icon">💼</div>
          <h1>HonJob 로그인</h1>
          <p>나에게 맞는 취업 정보를 만나보세요.</p>
        </div>

        <form className="login-form" onSubmit={handleLogin}>
          <div className="login-field">
            <label htmlFor="email">이메일</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="이메일을 입력하세요"
              autoComplete="email"
              required
            />
          </div>

          <div className="login-field">
            <label htmlFor="password">비밀번호</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="비밀번호를 입력하세요"
              autoComplete="current-password"
              required
            />
          </div>

          {message && (
            <p className="login-message" role="status">
              {message}
            </p>
          )}

          <button
            className="login-submit-button"
            type="submit"
            disabled={loading || googleLoading || kakaoLoading || naverLoading}
          >
            {loading ? "로그인 중..." : "로그인"}
          </button>
          <div className="login-forgot-password">
            <Link to="/forgot-password">비밀번호 찾기</Link>
          </div>
        </form>
        <div className="social-login-divider">
          <span>또는</span>
        </div>

        <div className="google-login-area">
          {googleNonce &&
            !googleLoading &&
            !loading &&
            !kakaoLoading &&
            !naverLoading && (
              <GoogleLogin
                key={googleNonce.nonce}
                nonce={googleNonce.nonce}
                onSuccess={handleGoogleLogin}
                onError={() => {
                  setGoogleMessage(
                    "Google 인증에 실패했습니다. 다시 시도해 주세요.",
                  );
                  setGoogleNonce(null);
                  setGoogleNonceVersion((prev) => prev + 1);
                }}
                theme="outline"
                size="large"
                text="signin_with"
                shape="rectangular"
                width="240"
              />
            )}

          {!googleNonce &&
            !googleLoading &&
            !loading &&
            !kakaoLoading &&
            !naverLoading &&
            googleMessage && (
              <button
                type="button"
                className="email-check-button"
                onClick={() => {
                  setGoogleMessage("");
                  setGoogleNonceVersion((prev) => prev + 1);
                }}
              >
                Google 로그인 다시 준비
              </button>
            )}

          {googleLoading && <p>Google 로그인 중...</p>}

          {googleMessage && (
            <p className="login-message" role="status">
              {googleMessage}
            </p>
          )}
        </div>

        <div className="kakao-login-area">
          <button
            type="button"
            className="kakao-login-button"
            onClick={handleKakaoLogin}
            disabled={loading || googleLoading || kakaoLoading || naverLoading}
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 3C6 3 2 6.5 2 11c0 3 2 5.4 5 6.7l-1 3.6c-.1.5.2.6.6.4l4.5-3c.3 0 .6.1.9.1 5.6 0 10-3.5 10-7.8S17.6 3 12 3Z" />
            </svg>

            {kakaoLoading ? "카카오 로그인 중..." : "카카오 로그인"}
          </button>

          {kakaoMessage && (
            <p className="login-message" role="status">
              {kakaoMessage}
            </p>
          )}
        </div>

        <div className="naver-login-area">
          <button
            type="button"
            className="naver-login-button"
            onClick={handleNaverLogin}
            disabled={loading || googleLoading || kakaoLoading || naverLoading}
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M16 3v9.6L9.3 3H3v18h5V11.4L14.7 21H21V3z" />
            </svg>

            {naverLoading ? "네이버 로그인 중..." : "네이버 로그인"}
          </button>

          {naverMessage && (
            <p className="login-message" role="status">
              {naverMessage}
            </p>
          )}
        </div>

        <p className="login-footer">
          아직 계정이 없으신가요? <Link to="/signup">회원가입</Link>
        </p>
      </div>
    </main>
  );
}
