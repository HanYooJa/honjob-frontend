import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { loginWithKakao } from "../api/auth";
import type { SocialLoginResponse } from "../api/auth";
import { useAuth } from "../context/AuthContext";
import { isTokenExpired } from "../utils/token";
import "./LoginPage.css";

type KakaoCallbackResult = {
  response: SocialLoginResponse;
  browserToken: string;
};

let callbackPromise: Promise<KakaoCallbackResult> | null = null;

async function processKakaoCallback(
  search: string,
): Promise<KakaoCallbackResult> {
  try {
    const params = new URLSearchParams(search);

    const code = params.get("code");
    const state = params.get("state");
    const error = params.get("error");

    const savedState = sessionStorage.getItem("kakaoState");
    const browserToken = sessionStorage.getItem("kakaoBrowserToken");

    if (!state || !savedState || state !== savedState || !browserToken) {
      throw new Error("카카오 인증 정보가 올바르지 않거나 만료되었습니다.");
    }

    if (error === "access_denied") {
      throw new Error("카카오 로그인이 취소되었습니다.");
    }

    if (error || !code) {
      throw new Error("카카오 인증에 실패했습니다.");
    }

    const response = await loginWithKakao({
      code,
      state,
      browserToken,
    });

    return {
      response,
      browserToken,
    };
  } finally {
    sessionStorage.removeItem("kakaoState");
    sessionStorage.removeItem("kakaoBrowserToken");
  }
}

export default function KakaoCallbackPage() {
  const [message, setMessage] = useState("");
  const { isLoggedIn, login: saveLogin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isLoggedIn) {
      navigate("/", { replace: true });
      return;
    }

    let cancelled = false;

    const search = window.location.search;

    if (!callbackPromise) {
      callbackPromise = processKakaoCallback(search);
    }

    const currentPromise = callbackPromise;

    async function handleCallback() {
      try {
        const { response, browserToken } = await currentPromise;

        if (cancelled) return;

        if (response.registrationRequired) {
          if (!response.registrationToken || !response.email) {
            throw new Error("회원가입 인증 정보가 올바르지 않습니다.");
          }

          navigate("/signup/kakao", {
            replace: true,
            state: {
              registrationToken: response.registrationToken,
              browserToken,
              email: response.email,
              name: response.name,
            },
          });

          return;
        }

        if (!response.login?.accessToken) {
          throw new Error("카카오 로그인에 실패했습니다.");
        }

        if (isTokenExpired(response.login.accessToken)) {
          throw new Error("로그인 정보가 만료되었습니다.");
        }

        saveLogin(response.login.accessToken, response.login.email);

        navigate("/", { replace: true });
      } catch (error) {
        if (cancelled) return;

        setMessage(
          error instanceof Error
            ? error.message
            : "카카오 로그인 중 오류가 발생했습니다.",
        );

        window.history.replaceState(
          window.history.state,
          "",
          window.location.pathname,
        );
      } finally {
        if (!cancelled && callbackPromise === currentPromise) {
          callbackPromise = null;
        }
      }
    }

    void handleCallback();

    return () => {
      cancelled = true;
    };
  }, [isLoggedIn, saveLogin, navigate]);

  return (
    <main className="login-page">
      <div className="login-card">
        <div className="login-header">
          <div className="login-icon">💬</div>
          <h1>카카오 로그인</h1>
          <p>
            {message
              ? "카카오 로그인을 완료하지 못했습니다."
              : "카카오 인증 정보를 확인하고 있습니다."}
          </p>
        </div>

        {message ? (
          <>
            <p className="login-message" role="alert">
              {message}
            </p>

            <div className="reset-password-retry">
              <Link to="/login">로그인 페이지로 돌아가기</Link>
            </div>
          </>
        ) : (
          <p className="password-guide" role="status">
            잠시만 기다려 주세요.
          </p>
        )}
      </div>
    </main>
  );
}
