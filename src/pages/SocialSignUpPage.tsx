import { useState } from "react";
import {
  signUpWithGoogle,
  signUpWithKakao,
  signUpWithNaver,
} from "../api/auth";
import { ApiError } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { isTokenExpired } from "../utils/token";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import "./LoginPage.css";
import "./LegalPage.css";

type SocialSignUpState = {
  registrationToken: string;
  browserToken: string;
  email: string;
  name: string | null;
};

export default function SocialSignUpPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const provider =
    location.pathname === "/signup/google"
      ? "GOOGLE"
      : location.pathname === "/signup/kakao"
        ? "KAKAO"
        : location.pathname === "/signup/naver"
          ? "NAVER"
          : null;

  const providerName =
    provider === "KAKAO"
      ? "카카오"
      : provider === "NAVER"
        ? "네이버"
        : "Google";

  const state = location.state as SocialSignUpState | null;

  const [username, setUsername] = useState(state?.name ?? "");
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [privacyAgreed, setPrivacyAgreed] = useState(false);
  const [marketingAgreed, setMarketingAgreed] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [tokenInvalid, setTokenInvalid] = useState(false);

  const { isLoggedIn, login: saveLogin } = useAuth();

  async function handleSignUp(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!provider || !state || loading || tokenInvalid) return;

    setMessage("");

    if (!username.trim()) {
      setMessage("이름을 입력해 주세요.");
      return;
    }

    if (username.trim().length > 50) {
      setMessage("이름은 50자 이하로 입력해 주세요.");
      return;
    }

    if (!termsAgreed) {
      setMessage("이용약관에 동의해 주세요.");
      return;
    }

    if (!privacyAgreed) {
      setMessage("개인정보 수집 및 이용에 동의해 주세요.");
      return;
    }

    setLoading(true);

    try {
      const signUp =
        provider === "KAKAO"
          ? signUpWithKakao
          : provider === "NAVER"
            ? signUpWithNaver
            : signUpWithGoogle;

      const response = await signUp({
        registrationToken: state.registrationToken,
        browserToken: state.browserToken,
        signUpRequest: {
          username: username.trim(),
          termsAgreed,
          privacyAgreed,
          marketingAgreed,
        },
      });

      if (!response.accessToken || isTokenExpired(response.accessToken)) {
        setTokenInvalid(true);
        setMessage("로그인 정보가 올바르지 않습니다. 다시 로그인해 주세요.");
        return;
      }

      saveLogin(response.accessToken, response.email);

      navigate("/", { replace: true });
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.errorCode === "INVALID_SOCIAL_REGISTRATION_TOKEN"
      ) {
        setTokenInvalid(true);
        setMessage(
          `회원가입 인증이 올바르지 않거나 만료되었습니다. ${providerName} 로그인을 다시 진행해 주세요.`,
        );
      } else {
        setMessage(
          error instanceof Error
            ? error.message
            : "회원가입 중 오류가 발생했습니다.",
        );
      }
    } finally {
      setLoading(false);
    }
  }

  if (isLoggedIn) {
    return <Navigate to="/" replace />;
  }

  if (
    !provider ||
    !state?.registrationToken ||
    !state?.browserToken ||
    !state?.email
  ) {
    return <Navigate to="/login" replace />;
  }

  return (
    <main className="login-page">
      <div className="login-card">
        <div className="login-header">
          <div className="login-icon">💼</div>
          <h1>HonJob 회원가입</h1>
          <p>{providerName} 계정으로 회원가입을 완료해 주세요.</p>
        </div>

        <form className="login-form" onSubmit={handleSignUp}>
          <div className="login-field">
            <label htmlFor="email">이메일 (아이디)</label>
            <input id="email" type="email" value={state.email} readOnly />
            <p className="password-guide">
              {providerName}에서 인증된 이메일입니다.
            </p>
          </div>

          <div className="login-field">
            <label htmlFor="username">이름</label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setMessage("");
              }}
              placeholder="이름을 입력하세요"
              autoComplete="name"
              maxLength={50}
              disabled={loading || tokenInvalid}
              required
            />
          </div>

          <div className="signup-agreements">
            <label className="signup-agreement">
              <input
                type="checkbox"
                checked={termsAgreed}
                onChange={(e) => {
                  setTermsAgreed(e.target.checked);
                  setMessage("");
                }}
                disabled={loading || tokenInvalid}
              />
              <span>
                이용약관 동의 <span className="agreement-required">(필수)</span>
                <Link
                  to="/terms?from=signup"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="agreement-detail-link"
                >
                  상세보기
                </Link>
              </span>
            </label>

            <label className="signup-agreement">
              <input
                type="checkbox"
                checked={privacyAgreed}
                onChange={(e) => {
                  setPrivacyAgreed(e.target.checked);
                  setMessage("");
                }}
                disabled={loading || tokenInvalid}
              />
              <span>
                개인정보 수집 및 이용 동의{" "}
                <span className="agreement-required">(필수)</span>
                <Link
                  to="/privacy?from=signup"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="agreement-detail-link"
                >
                  상세보기
                </Link>
              </span>
            </label>

            <label className="signup-agreement">
              <input
                type="checkbox"
                checked={marketingAgreed}
                onChange={(e) => {
                  setMarketingAgreed(e.target.checked);
                  setMessage("");
                }}
                disabled={loading || tokenInvalid}
              />
              <span>
                마케팅 정보 수신 동의{" "}
                <span className="agreement-optional">(선택)</span>
              </span>
            </label>
          </div>

          {message && (
            <p className="login-message" role="status">
              {message}
            </p>
          )}

          <button
            className="login-submit-button"
            type="submit"
            disabled={loading || tokenInvalid}
          >
            {loading ? "회원가입 중..." : "회원가입 완료"}
          </button>
        </form>

        <p className="login-footer">
          <Link to="/login" replace>
            로그인 화면으로 돌아가기
          </Link>
        </p>
      </div>
    </main>
  );
}
