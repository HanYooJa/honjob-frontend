import { useEffect, useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router";
import { verifyPasswordResetToken, resetPassword } from "../api/auth";
import { validatePassword } from "../utils/password";
import PasswordToggle from "../components/PasswordToggle";
import { ApiError } from "../api/client";
import "./LoginPage.css";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";

  const [checking, setChecking] = useState(true);
  const [validToken, setValidToken] = useState(false);
  const [message, setMessage] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
  const [formMessage, setFormMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    async function verifyToken() {
      setChecking(true);
      setValidToken(false);
      setMessage("");

      if (!token) {
        setMessage("비밀번호 재설정 토큰이 없습니다.");
        setChecking(false);
        return;
      }

      try {
        const response = await verifyPasswordResetToken({ token });

        if (cancelled) {
          return;
        }

        if (response.success) {
          setValidToken(true);
        } else {
          setMessage(response.message || "유효하지 않은 재설정 링크입니다.");
        }
      } catch (error) {
        if (!cancelled) {
          setMessage(
            error instanceof Error
              ? error.message
              : "토큰 확인 중 오류가 발생했습니다.",
          );
        }
      } finally {
        if (!cancelled) {
          setChecking(false);
        }
      }
    }

    verifyToken();

    return () => {
      cancelled = true;
    };
  }, [token]);

  async function handleResetPassword(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading || checking || !validToken) {
      return;
    }

    setFormMessage("");

    const passwordError = validatePassword(password);

    if (passwordError) {
      setFormMessage(passwordError);
      return;
    }

    if (password !== passwordConfirm) {
      setFormMessage("비밀번호가 일치하지 않습니다.");
      return;
    }

    setLoading(true);

    try {
      const response = await resetPassword({
        token,
        newPassword: password,
      });

      if (response.success) {
        setPassword("");
        setPasswordConfirm("");

        alert("비밀번호가 정상적으로 변경되었습니다.");

        navigate("/login", { replace: true });
      } else {
        setFormMessage(response.message || "비밀번호 변경에 실패했습니다.");
      }
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.errorCode === "INVALID_RESET_TOKEN"
      ) {
        setValidToken(false);
        setPassword("");
        setPasswordConfirm("");
        setShowPassword(false);
        setShowPasswordConfirm(false);
        setFormMessage("");
        setMessage("유효하지 않거나 만료된 인증 링크입니다.");
        return;
      }

      setFormMessage(
        error instanceof Error
          ? error.message
          : "비밀번호 변경 중 오류가 발생했습니다.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-card">
        <div className="login-header">
          <div className="login-icon">🔑</div>
          <h1>비밀번호 재설정</h1>
          <p>새로운 비밀번호를 설정해 주세요.</p>
        </div>

        {checking ? (
          <p className="login-message" role="status">
            재설정 링크를 확인하고 있습니다...
          </p>
        ) : validToken ? (
          <form className="login-form" onSubmit={handleResetPassword}>
            <div className="login-field">
              <label htmlFor="password">새 비밀번호</label>

              <div className="password-input-wrapper">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setFormMessage("");
                  }}
                  placeholder="새 비밀번호를 입력하세요"
                  autoComplete="new-password"
                  aria-describedby="password-guide"
                  required
                  disabled={loading}
                />

                <PasswordToggle
                  visible={showPassword}
                  onToggle={() => setShowPassword((prev) => !prev)}
                  label="새 비밀번호"
                />
              </div>

              <p className="password-guide" id="password-guide">
                영문, 숫자, 특수문자를 포함하여 8자 이상 입력해 주세요. (공백
                제외)
              </p>
            </div>

            <div className="login-field">
              <label htmlFor="passwordConfirm">새 비밀번호 확인</label>

              <div className="password-input-wrapper">
                <input
                  id="passwordConfirm"
                  type={showPasswordConfirm ? "text" : "password"}
                  value={passwordConfirm}
                  onChange={(e) => {
                    setPasswordConfirm(e.target.value);
                    setFormMessage("");
                  }}
                  placeholder="새 비밀번호를 다시 입력하세요"
                  autoComplete="new-password"
                  required
                  disabled={loading}
                />

                <PasswordToggle
                  visible={showPasswordConfirm}
                  onToggle={() => setShowPasswordConfirm((prev) => !prev)}
                  label="새 비밀번호 확인"
                />
              </div>
            </div>

            {formMessage && (
              <p className="login-message" role="status">
                {formMessage}
              </p>
            )}

            <button
              className="login-submit-button"
              type="submit"
              disabled={loading}
            >
              {loading ? "비밀번호 변경 중..." : "비밀번호 변경"}
            </button>
          </form>
        ) : (
          <>
            <p className="login-message" role="status">
              {message}
            </p>

            <div className="reset-password-retry">
              <Link to="/forgot-password">
                비밀번호 재설정 링크 다시 요청하기
              </Link>
            </div>
          </>
        )}

        <p className="login-footer">
          <Link to="/login">로그인으로 돌아가기</Link>
        </p>
      </div>
    </main>
  );
}
