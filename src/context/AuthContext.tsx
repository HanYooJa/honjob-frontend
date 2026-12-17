import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { isTokenExpired, getUserIdFromToken } from "../utils/token";

type AuthContextType = {
  isLoggedIn: boolean;
  userId: number | null;
  email: string | null;
  login: (accessToken: string, email: string) => void;
  logout: () => void;
  updateEmail: (newEmail: string) => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [accessToken, setAccessToken] = useState<string | null>(() => {
    const savedToken = sessionStorage.getItem("accessToken");

    if (!savedToken) {
      sessionStorage.removeItem("honjobRecommendations");
      sessionStorage.removeItem("honjobRecommendationsExpanded");
      sessionStorage.removeItem("honjobRecommendationsLimited");
      return null;
    }

    if (isTokenExpired(savedToken)) {
      sessionStorage.removeItem("accessToken");
      sessionStorage.removeItem("email");
      sessionStorage.removeItem("honjobChatMessages");
      sessionStorage.removeItem("honjobRecommendations");
      sessionStorage.removeItem("honjobRecommendationsExpanded");
      sessionStorage.removeItem("honjobRecommendationsLimited");
      return null;
    }

    return savedToken;
  });

  const [email, setEmail] = useState<string | null>(() =>
    sessionStorage.getItem("email"),
  );

  function login(token: string, userEmail: string) {
    if (isTokenExpired(token)) {
      logout();
      return;
    }

    sessionStorage.removeItem("honjobChatMessages");
    sessionStorage.removeItem("honjobRecommendations");
    sessionStorage.removeItem("honjobRecommendationsExpanded");
    sessionStorage.removeItem("honjobRecommendationsLimited");
    sessionStorage.setItem("accessToken", token);
    sessionStorage.setItem("email", userEmail);

    setAccessToken(token);
    setEmail(userEmail);
  }

  function updateEmail(newEmail: string) {
    if (!accessToken) {
      return;
    }

    sessionStorage.setItem("email", newEmail);
    setEmail(newEmail);
  }

  function logout() {
    sessionStorage.removeItem("accessToken");
    sessionStorage.removeItem("email");
    sessionStorage.removeItem("honjobChatMessages");
    sessionStorage.removeItem("honjobRecommendations");
    sessionStorage.removeItem("honjobRecommendationsExpanded");
    sessionStorage.removeItem("honjobRecommendationsLimited");

    setAccessToken(null);
    setEmail(null);
  }

  // JWT 만료 시간에 자동 로그아웃
  useEffect(() => {
    if (!accessToken) {
      return;
    }

    const payload = accessToken.split(".")[1];

    let remainingTime = 0;

    try {
      if (payload) {
        const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
        const decoded = JSON.parse(atob(base64));

        if (typeof decoded.exp === "number") {
          remainingTime = decoded.exp * 1000 - Date.now();
        }
      }
    } catch {
      remainingTime = 0;
    }

    const timer = window.setTimeout(
      () => {
        sessionStorage.removeItem("accessToken");
        sessionStorage.removeItem("email");
        sessionStorage.removeItem("honjobChatMessages");
        sessionStorage.removeItem("honjobRecommendations");
        sessionStorage.removeItem("honjobRecommendationsExpanded");
        sessionStorage.removeItem("honjobRecommendationsLimited");

        setAccessToken(null);
        setEmail(null);
      },
      Math.max(0, remainingTime),
    );

    return () => window.clearTimeout(timer);
  }, [accessToken]);

  // HTTP 401 인증 오류 발생 시 로그아웃
  useEffect(() => {
    function handleUnauthorized() {
      sessionStorage.removeItem("accessToken");
      sessionStorage.removeItem("email");
      sessionStorage.removeItem("honjobChatMessages");
      sessionStorage.removeItem("honjobRecommendations");
      sessionStorage.removeItem("honjobRecommendationsExpanded");
      sessionStorage.removeItem("honjobRecommendationsLimited");

      setAccessToken(null);
      setEmail(null);
    }

    window.addEventListener("auth:unauthorized", handleUnauthorized);

    return () => {
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn: accessToken !== null,
        userId: accessToken ? getUserIdFromToken(accessToken) : null,
        email: accessToken !== null ? email : null,
        login,
        logout,
        updateEmail,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth는 AuthProvider 내부에서 사용해야 합니다.");
  }

  return context;
}
