import { NavLink } from "react-router";
import { useAuth } from "../context/AuthContext";
import "./Header.css";

function Header() {
  const { isLoggedIn, email, logout } = useAuth();

  return (
    <header>
      <nav>
        <NavLink to="/">HonJob</NavLink>
        <NavLink to="/ai/chat">AI 채팅</NavLink>
        <NavLink to="/jobs">채용공고</NavLink>
        <NavLink to="/policies">청년정책</NavLink>

        {isLoggedIn ? (
          <>
            <NavLink to="/mypage">마이페이지</NavLink>
            <span>{email ?? "로그인 중"}</span>
            <button
              type="button"
              className="header-logout-button"
              onClick={logout}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M10 17l5-5-5-5" />
                <path d="M15 12H3" />
                <path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" />
              </svg>
              로그아웃
            </button>
          </>
        ) : (
          <NavLink to="/login">로그인</NavLink>
        )}
      </nav>
    </header>
  );
}

export default Header;
