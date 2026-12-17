import { useRef, useState } from "react";
import { checkEmail, signUp } from "../api/auth";
import { useAuth } from "../context/AuthContext";
import { Link, Navigate, useNavigate } from "react-router";
import { validatePassword } from "../utils/password";
import PasswordToggle from "../components/PasswordToggle";
import "./LoginPage.css";
import "./LegalPage.css";

export default function SignUpPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [username, setUsername] = useState("");
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [privacyAgreed, setPrivacyAgreed] = useState(false);
  const [marketingAgreed, setMarketingAgreed] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);

  const [checkedEmail, setCheckedEmail] = useState("");
  const [emailCheckMessage, setEmailCheckMessage] = useState("");
  const [emailAvailable, setEmailAvailable] = useState(false);
  const [emailChecking, setEmailChecking] = useState(false);

  const emailRequestId = useRef(0);

  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();

  async function handleCheckEmail() {
    const targetEmail = email.trim();

    setMessage("");
    setEmailCheckMessage("");
    setEmailAvailable(false);
    setCheckedEmail("");

    if (!targetEmail) {
      setEmailCheckMessage("이메일을 입력해 주세요.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(targetEmail)) {
      setEmailCheckMessage("올바른 이메일 형식을 입력해 주세요.");
      return;
    }

    const requestId = ++emailRequestId.current;

    setEmailChecking(true);

    try {
      const response = await checkEmail({
        email: targetEmail,
      });

      if (requestId !== emailRequestId.current) {
        return;
      }

      if (response.success && response.data.available) {
        setEmailAvailable(true);
        setCheckedEmail(targetEmail);
        setEmailCheckMessage("사용 가능한 이메일입니다.");
      } else {
        setEmailCheckMessage(
          response.message || "이메일 중복 확인에 실패했습니다.",
        );
      }
    } catch (error) {
      if (requestId !== emailRequestId.current) {
        return;
      }

      setEmailCheckMessage(
        error instanceof Error
          ? error.message
          : "이메일 중복 확인 중 오류가 발생했습니다.",
      );
    } finally {
      if (requestId === emailRequestId.current) {
        setEmailChecking(false);
      }
    }
  }

  async function handleSignUp(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    setMessage("");

    if (!emailAvailable || checkedEmail !== email.trim()) {
      setMessage("이메일 중복 확인을 완료해 주세요.");
      return;
    }

    const passwordError = validatePassword(password);

    if (passwordError) {
      setMessage(passwordError);
      return;
    }

    if (password !== passwordConfirm) {
      setMessage("비밀번호가 일치하지 않습니다.");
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
      const response = await signUp({
        email: email.trim(),
        password,
        username: username.trim(),
        termsAgreed,
        privacyAgreed,
        marketingAgreed,
      });

      if (response.success) {
        alert(response.message);
        navigate("/login", { replace: true });
      } else {
        setMessage(response.message || "회원가입에 실패했습니다.");
      }
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "회원가입 중 오류가 발생했습니다.",
      );
    } finally {
      setLoading(false);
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
          <h1>HonJob 회원가입</h1>
          <p>HonJob과 함께 취업 준비를 시작해 보세요.</p>
        </div>

        <form className="login-form" onSubmit={handleSignUp}>
          <div className="login-field">
            <label htmlFor="email">이메일 (아이디)</label>

            <div className="email-check-wrapper">
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setMessage("");

                  emailRequestId.current += 1;

                  setCheckedEmail("");
                  setEmailAvailable(false);
                  setEmailCheckMessage("");
                  setEmailChecking(false);
                }}
                placeholder="이메일을 입력하세요"
                autoComplete="email"
                disabled={loading}
                required
              />

              <button
                type="button"
                className="email-check-button"
                onClick={handleCheckEmail}
                disabled={emailChecking || loading}
              >
                {emailChecking ? "확인 중..." : "중복 확인"}
              </button>
            </div>

            {emailCheckMessage && (
              <p
                className={`email-check-message ${
                  emailAvailable ? "success" : "error"
                }`}
                role="status"
              >
                {emailCheckMessage}
              </p>
            )}
          </div>

          <div className="login-field">
            <label htmlFor="password">비밀번호</label>

            <div className="password-input-wrapper">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setMessage("");
                }}
                placeholder="비밀번호를 입력하세요"
                autoComplete="new-password"
                aria-describedby="password-guide"
                required
              />

              <PasswordToggle
                visible={showPassword}
                onToggle={() => setShowPassword((prev) => !prev)}
                label="비밀번호"
              />
            </div>

            <p className="password-guide" id="password-guide">
              영문, 숫자, 특수문자를 포함하여 8자 이상 입력해 주세요. (공백
              제외)
            </p>
          </div>

          <div className="login-field">
            <label htmlFor="passwordConfirm">비밀번호 확인</label>

            <div className="password-input-wrapper">
              <input
                id="passwordConfirm"
                type={showPasswordConfirm ? "text" : "password"}
                value={passwordConfirm}
                onChange={(e) => {
                  setPasswordConfirm(e.target.value);
                  setMessage("");
                }}
                placeholder="비밀번호를 다시 입력하세요"
                autoComplete="new-password"
                required
              />

              <PasswordToggle
                visible={showPasswordConfirm}
                onToggle={() => setShowPasswordConfirm((prev) => !prev)}
                label="비밀번호 확인"
              />
            </div>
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
                disabled={loading}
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
                disabled={loading}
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
                disabled={loading}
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
            disabled={loading || emailChecking}
          >
            {loading ? "회원가입 중..." : "회원가입"}
          </button>
        </form>

        <p className="login-footer">
          이미 계정이 있으신가요? <Link to="/login">로그인</Link>
        </p>
      </div>
    </main>
  );
}
