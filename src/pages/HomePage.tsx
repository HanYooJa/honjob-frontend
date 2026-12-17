import { useEffect, useState, type SubmitEvent } from "react";
import { Link, useNavigate } from "react-router";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { getFavorites, addFavorite, deleteFavorite } from "../api/favorites";
import "./HomePage.css";
import { addSearchHistory } from "../api/searchHistory";

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

type Job = {
  jobId: number;
  title?: string;
  companyName?: string;
  location?: string;
  careerType?: string;
  jobCategory?: string;
};

type JobPageResponse = {
  content: Job[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
};

export default function HomePage() {
  const [keyword, setKeyword] = useState("");
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();

  const [favoriteJobIds, setFavoriteJobIds] = useState<number[]>([]);
  const [favoritesLoading, setFavoritesLoading] = useState(false);

  const [jobs, setJobs] = useState<Job[]>([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [jobsError, setJobsError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadJobs() {
      try {
        const response = await apiRequest<ApiResponse<JobPageResponse>>(
          "/jobs?page=0&size=3",
        );

        if (!cancelled) {
          setJobs(response.data.content);
        }
      } catch (error) {
        if (!cancelled) {
          setJobsError(
            error instanceof Error
              ? error.message
              : "채용공고를 불러오지 못했습니다.",
          );
        }
      } finally {
        if (!cancelled) {
          setJobsLoading(false);
        }
      }
    }

    void loadJobs();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isLoggedIn) {
      setFavoriteJobIds([]);
      return;
    }

    let cancelled = false;

    async function loadFavorites() {
      setFavoritesLoading(true);

      try {
        const response = await getFavorites();

        if (!cancelled) {
          setFavoriteJobIds(response.data.map((favorite) => favorite.jobId));
        }
      } catch (error) {
        if (!cancelled) {
          console.error("즐겨찾기 조회 실패:", error);
        }
      } finally {
        if (!cancelled) {
          setFavoritesLoading(false);
        }
      }
    }

    void loadFavorites();

    return () => {
      cancelled = true;
    };
  }, [isLoggedIn]);

  async function handleFavorite(jobId: number) {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }

    if (favoritesLoading) {
      return;
    }

    const isFavorite = favoriteJobIds.includes(jobId);

    setFavoritesLoading(true);

    try {
      if (isFavorite) {
        await deleteFavorite(jobId);

        setFavoriteJobIds((prev) => prev.filter((id) => id !== jobId));
      } else {
        await addFavorite(jobId);

        setFavoriteJobIds((prev) => [...prev, jobId]);
      }
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "즐겨찾기 처리 중 오류가 발생했습니다.",
      );
    } finally {
      setFavoritesLoading(false);
    }
  }

  function handleSearch(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedKeyword = keyword.trim();

    if (!trimmedKeyword) {
      return;
    }

    if (isLoggedIn) {
      void addSearchHistory({
        keyword: trimmedKeyword,
      }).catch((error) => {
        console.error("검색 기록 저장 실패:", error);
      });
    }

    const searchParams = new URLSearchParams({
      keyword: trimmedKeyword,
    });

    navigate(`/jobs?${searchParams.toString()}`);
  }

  return (
    <main className="home-page">
      <section className="home-hero">
        <span className="home-eyebrow">청년 맞춤형 취업 지원 서비스</span>

        <h1>
          나에게 맞는 일자리,
          <br />
          <span>HonJob에서 찾아보세요.</span>
        </h1>

        <p className="home-hero-description">
          채용공고 검색부터 출퇴근 시간 확인,
          <br />
          청년 지원 정책 안내까지 한곳에서 만나보세요.
        </p>

        <form className="home-search" onSubmit={handleSearch}>
          <input
            type="search"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="직무나 키워드를 입력해 보세요. 예: Java 개발자"
            aria-label="채용공고 검색어"
          />
          <button type="submit">검색</button>
        </form>

        <div className="home-hero-actions">
          <Link to="/ai/chat" className="home-button home-button-primary">
            AI에게 질문하기
          </Link>

          <Link to="/jobs" className="home-button home-button-secondary">
            채용공고 살펴보기
          </Link>
        </div>
      </section>

      <section className="home-jobs">
        <div className="home-section-heading">
          <h2>최근 채용공고</h2>
          <p>새로운 채용 기회를 확인해 보세요.</p>
        </div>

        {jobsLoading ? (
          <p className="home-jobs-state">채용공고를 불러오는 중...</p>
        ) : jobsError ? (
          <p className="home-jobs-state" role="alert">
            채용공고 조회 중 오류가 발생했습니다.
          </p>
        ) : jobs.length === 0 ? (
          <p className="home-jobs-state">등록된 채용공고가 없습니다.</p>
        ) : (
          <div className="home-jobs-grid">
            {jobs.map((job) => {
              const isFavorite = favoriteJobIds.includes(job.jobId);

              return (
                <article key={job.jobId} className="home-job-card">
                  <button
                    type="button"
                    className={`home-job-favorite ${isFavorite ? "is-favorite" : ""}`}
                    onClick={() => void handleFavorite(job.jobId)}
                    disabled={favoritesLoading}
                    aria-label={isFavorite ? "즐겨찾기 해제" : "즐겨찾기 추가"}
                    aria-pressed={isFavorite}
                    title={isFavorite ? "즐겨찾기 해제" : "즐겨찾기 추가"}
                  >
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill={isFavorite ? "currentColor" : "none"}
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z" />
                    </svg>
                  </button>

                  <Link
                    to={`/jobs/${job.jobId}`}
                    state={{ returnTo: "/" }}
                    className="home-job-card-link"
                  >
                    <span className="home-job-category">
                      {job.jobCategory || "채용공고"}
                    </span>

                    <h3>{job.title || "제목 없음"}</h3>

                    <p className="home-job-company">
                      🏢 {job.companyName || "회사 정보 없음"}
                    </p>

                    <p>📍 {job.location || "지역 정보 없음"}</p>

                    <p>👤 {job.careerType || "경력 정보 없음"}</p>

                    <span className="home-job-detail">상세 보기 →</span>
                  </Link>
                </article>
              );
            })}
          </div>
        )}

        <div className="home-jobs-more">
          <Link to="/jobs" className="home-button home-button-secondary">
            전체 채용공고 보기
          </Link>
        </div>
      </section>

      <section className="home-features">
        <div className="home-section-heading">
          <h2>HonJob에서 할 수 있는 일</h2>
          <p>취업 준비에 필요한 정보를 편리하게 찾아보세요.</p>
        </div>

        <div className="home-feature-grid">
          <Link to="/ai/chat" className="home-feature-card">
            <span className="home-feature-icon">💬</span>
            <h3>AI 맞춤 검색</h3>
            <p>
              원하는 조건을 자연스럽게 질문하고 채용공고와 청년정책을 추천받아
              보세요.
            </p>
            <span className="home-feature-link">AI 채팅 시작하기 →</span>
          </Link>

          <Link to="/jobs" className="home-feature-card">
            <span className="home-feature-icon">💼</span>
            <h3>채용공고 검색</h3>
            <p>
              근무 지역과 경력 조건 등을 확인하고 관심 있는 채용공고를
              찾아보세요.
            </p>
            <span className="home-feature-link">채용공고 보기 →</span>
          </Link>

          <Link to="/ai/chat" className="home-feature-card">
            <span className="home-feature-icon">🚇</span>
            <h3>출퇴근 시간 고려</h3>
            <p>
              희망하는 출퇴근 시간을 AI에게 알려주고 조건에 맞는 채용공고를
              검색해 보세요.
            </p>
            <span className="home-feature-link">출퇴근 조건 검색하기 →</span>
          </Link>

          <Link to="/policies" className="home-feature-card">
            <span className="home-feature-icon">📋</span>
            <h3>청년정책 안내</h3>
            <p>
              지역과 나이 등 조건을 기준으로 청년 취업 지원 정책을 살펴보세요.
            </p>
            <span className="home-feature-link">청년정책 보기 →</span>
          </Link>
        </div>
      </section>

      <footer className="home-footer">
        <nav className="home-footer-links" aria-label="서비스 약관">
          <Link to="/terms">이용약관</Link>
          <span aria-hidden="true">|</span>
          <Link to="/privacy">개인정보처리방침</Link>
        </nav>

        <p>© 2026 HonJob. All rights reserved.</p>
      </footer>

      <Link
        to="/ai/chat"
        className="home-ai-helper"
        aria-label="AI 취업도우미 채팅으로 이동"
      >
        <span className="home-ai-helper-icon">🤖</span>
        <span className="home-ai-helper-text">
          <strong>취업도우미 AI</strong>
          <small>나에게 맞는 일자리 찾기</small>
        </span>
      </Link>
    </main>
  );
}
