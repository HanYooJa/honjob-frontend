import { useEffect, useState } from "react";
import { Link, useLocation, useParams, useNavigate } from "react-router";
import { apiRequest } from "../api/client";
import "./JobDetailPage.css";
import { useAuth } from "../context/AuthContext";
import { saveRecentJob } from "../utils/recentJobs";
import { getFavorites, addFavorite, deleteFavorite } from "../api/favorites";

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

type Job = {
  jobId: number;
  companyName: string;
  title: string;
  jobCategory: string | null;
  careerType: string | null;
  employmentType: string | null;
  location: string | null;
  latitude: number | null;
  longitude: number | null;
  salary: string | null;
  description: string | null;
  requiredSkills: string | null;
  sourceUrl: string | null;
  deadline: string | null;
};

export default function JobDetailPage() {
  const { jobId } = useParams();
  const location = useLocation();
  const isFromAiChat = location.state?.fromAiChat === true;
  const returnTo = isFromAiChat
    ? "/ai/chat"
    : (location.state?.returnTo ?? "/jobs");

  const isFromHome = returnTo === "/";
  const isFromMyPage = returnTo === "/mypage";
  const jobsListState = location.state?.jobsListState;
  const { isLoggedIn, userId } = useAuth();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoritesLoading, setFavoritesLoading] = useState(true);
  const [favoritesError, setFavoritesError] = useState("");
  const [favoriteUpdating, setFavoriteUpdating] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadJob() {
      setLoading(true);
      setError("");
      setJob(null);

      if (!jobId || !/^\d+$/.test(jobId)) {
        setError("올바르지 않은 채용공고 ID입니다.");
        setLoading(false);
        return;
      }

      try {
        const response = await apiRequest<ApiResponse<Job>>(`/jobs/${jobId}`);

        if (active) {
          setJob(response.data);
          setLoading(false);

          if (isLoggedIn && userId !== null) {
            try {
              saveRecentJob(userId, {
                jobId: response.data.jobId,
                title: response.data.title,
                companyName: response.data.companyName,
                location: response.data.location,
                careerType: response.data.careerType,
              });
            } catch (err) {
              console.error("최근 본 채용공고 저장 실패:", err);
            }
          }
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "채용공고를 불러오지 못했습니다.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadJob();

    return () => {
      active = false;
    };
  }, [jobId, isLoggedIn, userId]);

  useEffect(() => {
    let active = true;

    setIsFavorite(false);
    setFavoritesError("");

    if (!isLoggedIn || !jobId) {
      setFavoritesLoading(false);
      return;
    }

    async function loadFavorite() {
      setFavoritesLoading(true);

      try {
        const response = await getFavorites();

        if (active) {
          setIsFavorite(
            response.data.some((favorite) => favorite.jobId === Number(jobId)),
          );
        }
      } catch {
        if (active) {
          setFavoritesError(
            "즐겨찾기를 불러오지 못했습니다. 새로고침 후 다시 시도해 주세요.",
          );
        }
      } finally {
        if (active) {
          setFavoritesLoading(false);
        }
      }
    }

    void loadFavorite();

    return () => {
      active = false;
    };
  }, [jobId, isLoggedIn]);

  async function handleFavorite() {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }

    if (!job || favoritesLoading || favoritesError || favoriteUpdating) {
      return;
    }

    setFavoriteUpdating(true);

    try {
      if (isFavorite) {
        await deleteFavorite(job.jobId);
        setIsFavorite(false);
      } else {
        await addFavorite(job.jobId);
        setIsFavorite(true);
      }
    } catch {
      alert("즐겨찾기 처리에 실패했습니다. 다시 시도해 주세요.");
    } finally {
      setFavoriteUpdating(false);
    }
  }

  if (loading || error || !job) {
    return (
      <main className="job-detail-page">
        <div className="job-detail-back-links">
          <Link
            to={returnTo}
            state={{ jobsListState }}
            className="job-detail-back"
          >
            {isFromAiChat
              ? "← AI 채팅"
              : isFromHome
                ? "← 메인 화면"
                : isFromMyPage
                  ? "← 마이페이지"
                  : "← 채용공고 목록"}
          </Link>
        </div>

        <div
          className={`job-detail-state ${error ? "job-detail-error" : ""}`}
          role={error ? "alert" : undefined}
        >
          {loading
            ? "채용공고를 불러오는 중..."
            : error
              ? `오류: ${error}`
              : "채용공고 정보가 없습니다."}
        </div>
      </main>
    );
  }

  return (
    <main className="job-detail-page">
      <Link to={returnTo} state={{ jobsListState }} className="job-detail-back">
        {isFromAiChat
          ? "← AI 채팅"
          : isFromHome
            ? "← 메인 화면"
            : isFromMyPage
              ? "← 마이페이지"
              : "← 채용공고 목록"}
      </Link>

      <article className="job-detail-card">
        <button
          type="button"
          className={`job-detail-favorite ${isFavorite ? "is-favorite" : ""}`}
          onClick={handleFavorite}
          disabled={
            isLoggedIn &&
            (favoritesLoading || !!favoritesError || favoriteUpdating)
          }
          aria-pressed={isFavorite}
          aria-label={isFavorite ? "즐겨찾기 해제" : "즐겨찾기 등록"}
          title={isFavorite ? "즐겨찾기 해제" : "즐겨찾기 등록"}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill={isFavorite ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z" />
          </svg>
        </button>

        {job.jobCategory && (
          <span className="job-detail-category">{job.jobCategory}</span>
        )}

        <h1>{job.title}</h1>
        <p className="job-detail-company">{job.companyName}</p>
        {favoritesError && (
          <p className="job-detail-error" role="alert">
            {favoritesError}
          </p>
        )}

        <div className="job-detail-info">
          {[
            ["근무 지역", job.location],
            ["경력 조건", job.careerType],
            ["고용 형태", job.employmentType],
            ["급여", job.salary],
            ["마감일", job.deadline],
          ].map(([label, value]) => (
            <div className="job-detail-info-item" key={label}>
              <strong>{label}</strong>
              <span>{value || "정보 없음"}</span>
            </div>
          ))}
        </div>

        {job.description && (
          <section className="job-detail-section">
            <h2>상세 설명</h2>
            <p>{job.description}</p>
          </section>
        )}

        {job.requiredSkills && (
          <section className="job-detail-section">
            <h2>요구 기술</h2>
            <p>{job.requiredSkills}</p>
          </section>
        )}

        <div className="job-detail-actions">
          <Link
            to={returnTo}
            state={{ jobsListState }}
            className="job-detail-list-button"
          >
            {isFromAiChat
              ? "AI 채팅으로 돌아가기"
              : isFromHome
                ? "메인 화면으로 돌아가기"
                : isFromMyPage
                  ? "마이페이지로 돌아가기"
                  : "목록으로 돌아가기"}
          </Link>

          {job.sourceUrl && (
            <a
              href={job.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="job-detail-source-button"
            >
              채용공고 원문 보기
            </a>
          )}
        </div>
      </article>
    </main>
  );
}
