import { useState } from "react";
import { Link, Navigate } from "react-router";
import { forgotPassword } from "../api/auth";
import { useAuth } from "../context/AuthContext";
import "./LoginPage.css";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const { isLoggedIn } = useAuth();

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) return;

    setMessage("");
    setSuccess(false);

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setMessage("이메일을 입력해주세요.");
      return;
    }

    if (trimmedEmail.length > 255) {
      setMessage("이메일은 255자 이하로 입력해주세요.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(trimmedEmail)) {
      setMessage("올바른 이메일 형식으로 입력해주세요.");
      return;
    }

    setLoading(true);

    try {
      const response = await forgotPassword({
        email: trimmedEmail,
      });

      setSuccess(response.success);
      setMessage(response.message);
    } catch (error) {
      setSuccess(false);
      setMessage(
        error instanceof Error
          ? error.message
          : "비밀번호 재설정 요청 중 오류가 발생했습니다.",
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
          <div className="login-icon">🔑</div>
          <h1>비밀번호 찾기</h1>
          <p>
            가입하신 이메일을 입력하시면 비밀번호 재설정 링크를 보내드립니다.
          </p>
        </div>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="login-field">
            <label htmlFor="email">이메일</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setMessage("");
                setSuccess(false);
              }}
              placeholder="이메일을 입력하세요"
              autoComplete="email"
              maxLength={255}
              disabled={loading}
              required
            />
          </div>

          {message && (
            <p
              className={`login-message ${
                success ? "forgot-success-message" : ""
              }`}
              role={success ? "status" : "alert"}
            >
              {message}
            </p>
          )}

          <button
            className="login-submit-button"
            type="submit"
            disabled={loading}
          >
            {loading ? "발송 요청 중..." : "비밀번호 재설정 링크 발송"}
          </button>
        </form>

        <p className="login-footer">
          <Link to="/login">로그인으로 돌아가기</Link>
        </p>
      </div>
    </main>
  );
}
