import { Routes, Route } from "react-router";

import Header from "./components/Header";
import ProtectedRoute from "./components/ProtectedRoute";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import AiChatPage from "./pages/AiChatPage";
import JobsPage from "./pages/JobsPage";
import PoliciesPage from "./pages/PoliciesPage";
import JobDetailPage from "./pages/JobDetailPage";
import PolicyDetailPage from "./pages/PolicyDetailPage";
import MyPage from "./pages/MyPage";
import SignUpPage from "./pages/SignUpPage";
import SocialSignUpPage from "./pages/SocialSignUpPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import KakaoCallbackPage from "./pages/KakaoCallbackPage";
import NaverCallbackPage from "./pages/NaverCallbackPage";
import ScrollToTop from "./components/ScrollToTop";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage";
import TermsPage from "./pages/TermsPage";

function App() {
  return (
    <>
      <ScrollToTop />
      <Header />

      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/privacy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/signup/google" element={<SocialSignUpPage />} />
          <Route path="/signup/kakao" element={<SocialSignUpPage />} />
          <Route path="/signup/naver" element={<SocialSignUpPage />} />

          <Route path="/auth/kakao/callback" element={<KakaoCallbackPage />} />
          <Route path="/auth/naver/callback" element={<NaverCallbackPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/ai/chat" element={<AiChatPage />} />
            <Route path="/mypage" element={<MyPage />} />
          </Route>

          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/jobs/:jobId" element={<JobDetailPage />} />

          <Route path="/policies" element={<PoliciesPage />} />
          <Route path="/policies/:policyId" element={<PolicyDetailPage />} />
        </Routes>
      </main>
    </>
  );
}

export default App;
