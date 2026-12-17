import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useSearchParams, useNavigate } from "react-router";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { getFavorites, addFavorite, deleteFavorite } from "../api/favorites";
import "./JobsPage.css";
import {
  getRecommendations,
  type RecommendationJob,
} from "../api/recommendations";
import { addSearchHistory } from "../api/searchHistory";
import { getTransitTime } from "../api/transit";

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
  employmentType?: string;
  jobCategory?: string;
  commuteTime?: number | null;
  deadline?: string | null;
};

type CommuteCandidate = Job & {
  latitude: number;
  longitude: number;
};

type CommuteCandidatesResponse = {
  startLatitude: number;
  startLongitude: number;
  candidates: CommuteCandidate[];
};

const MAX_COMMUTE_API_CALLS = 5;

type JobPageResponse = {
  content: Job[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
};

type SearchFilters = {
  keyword: string;
  location: string;
  jobCategory: string;
  careerType: string;
  employmentType: string;
  certificate: string;
  maxCommuteTime: string;
};

type JobsListState = {
  page: number;
  filters: SearchFilters;
  appliedFilters: SearchFilters;
};

export default function JobsPage() {
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const [favoriteJobIds, setFavoriteJobIds] = useState<number[]>([]);
  const [favoritesLoading, setFavoritesLoading] = useState(false);
  const [favoritesError, setFavoritesError] = useState("");
  const [recommendations, setRecommendations] = useState<RecommendationJob[]>(
    () => {
      if (!isLoggedIn) {
        return [];
      }

      try {
        const saved = sessionStorage.getItem("honjobRecommendations");

        return saved ? JSON.parse(saved) : [];
      } catch {
        return [];
      }
    },
  );
  const [recommendationsLoading, setRecommendationsLoading] = useState(false);
  const [recommendationsError, setRecommendationsError] = useState("");
  const [recommendationsLimited, setRecommendationsLimited] = useState(
    () =>
      isLoggedIn &&
      sessionStorage.getItem("honjobRecommendationsLimited") === "true",
  );
  const [recommendationsRequested, setRecommendationsRequested] = useState(
    () =>
      isLoggedIn && sessionStorage.getItem("honjobRecommendations") !== null,
  );
  const [recommendationsExpanded, setRecommendationsExpanded] = useState(
    () =>
      isLoggedIn &&
      sessionStorage.getItem("honjobRecommendationsExpanded") !== "false",
  );
  const location = useLocation();
  const restoredState = location.state?.jobsListState as
    | JobsListState
    | undefined;

  const [jobs, setJobs] = useState<Job[]>([]);
  const [page, setPage] = useState(restoredState?.page ?? 0);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const pageSize = 5;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [commuteNotice, setCommuteNotice] = useState("");

  const commuteSearchCache = useRef<{
    filters: SearchFilters;
    token: string;
    jobs: Job[];
    limited: boolean;
  } | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const keywordFromUrl = searchParams.get("keyword") ?? "";

  const [filters, setFilters] = useState<SearchFilters>(
    restoredState?.filters ?? {
      keyword: keywordFromUrl,
      location: "",
      jobCategory: "",
      careerType: "",
      employmentType: "",
      certificate: "",
      maxCommuteTime: "",
    },
  );

  const [appliedFilters, setAppliedFilters] = useState<SearchFilters>(
    restoredState?.appliedFilters ?? {
      keyword: keywordFromUrl,
      location: "",
      jobCategory: "",
      careerType: "",
      employmentType: "",
      certificate: "",
      maxCommuteTime: "",
    },
  );

  useEffect(() => {
    if (restoredState) {
      return;
    }

    setPage(0);

    setFilters((prev) => {
      if (prev.keyword === keywordFromUrl) {
        return prev;
      }

      return {
        keyword: keywordFromUrl,
        location: "",
        jobCategory: "",
        careerType: "",
        employmentType: "",
        certificate: "",
        maxCommuteTime: "",
      };
    });

    setAppliedFilters((prev) => {
      if (prev.keyword === keywordFromUrl) {
        return prev;
      }

      return {
        keyword: keywordFromUrl,
        location: "",
        jobCategory: "",
        careerType: "",
        employmentType: "",
        certificate: "",
        maxCommuteTime: "",
      };
    });
  }, [keywordFromUrl, restoredState]);

  useEffect(() => {
    const controller = new AbortController();
    const requestToken = sessionStorage.getItem("accessToken");

    function isActive() {
      return (
        !controller.signal.aborted &&
        sessionStorage.getItem("accessToken") === requestToken
      );
    }

    async function loadJobs() {
      setLoading(true);
      setError("");
      setCommuteNotice("");

      try {
        const params = new URLSearchParams();

        Object.entries(appliedFilters).forEach(([key, value]) => {
          if (value.trim() && key !== "maxCommuteTime") {
            params.append(key, value.trim());
          }
        });

        if (appliedFilters.maxCommuteTime) {
          if (!isLoggedIn || !requestToken) {
            commuteSearchCache.current = null;
            throw new Error("출퇴근 시간 검색은 로그인 후 이용할 수 있습니다.");
          }

          let cached = commuteSearchCache.current;

          if (
            !cached ||
            cached.filters !== appliedFilters ||
            cached.token !== requestToken
          ) {
            const response = await apiRequest<
              ApiResponse<CommuteCandidatesResponse>
            >(`/jobs/commute-candidates?${params.toString()}`);

            if (!isActive()) {
              return;
            }

            const { startLatitude, startLongitude, candidates } = response.data;

            const maxTime = Number(appliedFilters.maxCommuteTime);

            const matchedJobs: Job[] = [];
            const routeCache = new Map<string, number | null>();

            let limited = false;

            for (const candidate of candidates) {
              if (!isActive()) {
                return;
              }

              const routeKey = `${candidate.latitude}:${candidate.longitude}`;

              if (!routeCache.has(routeKey)) {
                if (routeCache.size >= MAX_COMMUTE_API_CALLS) {
                  limited = true;
                  continue;
                }

                const time = await getTransitTime(
                  startLongitude,
                  startLatitude,
                  candidate.longitude,
                  candidate.latitude,
                  controller.signal,
                );

                if (!isActive()) {
                  return;
                }

                routeCache.set(routeKey, time);
              }

              const commuteTime = routeCache.get(routeKey);

              if (commuteTime != null && commuteTime <= maxTime) {
                const { latitude, longitude, ...job } = candidate;

                matchedJobs.push({
                  ...job,
                  commuteTime,
                });
              }
            }

            cached = {
              filters: appliedFilters,
              token: requestToken,
              jobs: matchedJobs,
              limited,
            };

            commuteSearchCache.current = cached;
          }

          if (isActive()) {
            setJobs(cached.jobs.slice(page * pageSize, (page + 1) * pageSize));

            setTotalElements(cached.jobs.length);
            setTotalPages(Math.ceil(cached.jobs.length / pageSize));

            if (cached.limited) {
              setCommuteNotice(
                "API 호출 제한으로 일부 채용공고의 출퇴근 시간만 계산했습니다.",
              );
            }
          }

          return;
        }

        commuteSearchCache.current = null;

        params.set("page", String(page));
        params.set("size", String(pageSize));

        const endpoint = `/jobs?${params.toString()}`;

        const response =
          await apiRequest<ApiResponse<JobPageResponse>>(endpoint);

        if (isActive()) {
          setJobs(response.data.content);
          setTotalElements(response.data.totalElements);
          setTotalPages(response.data.totalPages);
        }
      } catch (err) {
        if (isActive()) {
          setJobs([]);
          setTotalElements(0);
          setTotalPages(0);

          setError(err instanceof Error ? err.message : "알 수 없는 오류");
        }
      } finally {
        if (isActive()) {
          setLoading(false);
        }
      }
    }

    void loadJobs();

    return () => controller.abort();
  }, [appliedFilters, page, pageSize, isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn) {
      setFavoriteJobIds([]);
      setFavoritesLoading(false);
      setFavoritesError("");

      setRecommendations([]);
      setRecommendationsLoading(false);
      setRecommendationsError("");
      setRecommendationsLimited(false);
      sessionStorage.removeItem("honjobRecommendationsLimited");
      setRecommendationsRequested(false);
      setRecommendationsExpanded(false);

      return;
    }

    let cancelled = false;

    async function loadFavorites() {
      setFavoritesLoading(true);
      setFavoritesError("");

      try {
        const response = await getFavorites();

        if (!cancelled) {
          setFavoriteJobIds(response.data.map((favorite) => favorite.jobId));
        }
      } catch (error) {
        if (!cancelled) {
          setFavoritesError(
            "즐겨찾기를 불러오지 못했습니다. 새로고침 후 다시 시도해 주세요.",
          );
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

    if (favoritesLoading || favoritesError) {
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

  function updateRecommendationsExpanded(expanded: boolean) {
    setRecommendationsExpanded(expanded);

    sessionStorage.setItem("honjobRecommendationsExpanded", String(expanded));
  }

  async function handleRecommendations() {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }

    if (recommendationsLoading) {
      return;
    }

    const requestToken = sessionStorage.getItem("accessToken");

    if (!requestToken) {
      navigate("/login");
      return;
    }

    setRecommendationsLoading(true);
    setRecommendationsError("");
    setRecommendationsLimited(false);
    setRecommendations([]);
    setRecommendationsRequested(false);
    updateRecommendationsExpanded(true);

    sessionStorage.removeItem("honjobRecommendations");
    sessionStorage.removeItem("honjobRecommendationsLimited");

    try {
      const response = await getRecommendations();

      if (sessionStorage.getItem("accessToken") !== requestToken) {
        return;
      }

      setRecommendations(response.data.recommendations);
      setRecommendationsRequested(true);
      setRecommendationsLimited(response.data.limited === true);

      sessionStorage.setItem(
        "honjobRecommendationsLimited",
        String(response.data.limited === true),
      );

      sessionStorage.setItem(
        "honjobRecommendations",
        JSON.stringify(response.data.recommendations),
      );
    } catch (error) {
      if (sessionStorage.getItem("accessToken") !== requestToken) {
        return;
      }

      setRecommendationsError(
        error instanceof Error
          ? error.message
          : "맞춤 채용공고 추천 중 오류가 발생했습니다.",
      );
    } finally {
      if (sessionStorage.getItem("accessToken") === requestToken) {
        setRecommendationsLoading(false);
      }
    }
  }

  function handleSearch(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (filters.maxCommuteTime && !isLoggedIn) {
      setNotice("출퇴근 시간 검색은 로그인 후 이용할 수 있습니다.");
      return;
    }

    if (isLoggedIn) {
      updateRecommendationsExpanded(false);
    }

    setNotice("");
    setPage(0);
    setAppliedFilters({ ...filters });

    const hasSearchCondition = Object.values(filters).some(
      (value) => value.trim() !== "",
    );

    if (isLoggedIn && hasSearchCondition) {
      void addSearchHistory({
        keyword: filters.keyword.trim() || undefined,
        filters: {
          location: filters.location || undefined,
          jobCategory: filters.jobCategory || undefined,
          careerType: filters.careerType || undefined,
          employmentType: filters.employmentType || undefined,
          certificate: filters.certificate || undefined,
          maxCommuteTime: filters.maxCommuteTime
            ? Number(filters.maxCommuteTime)
            : undefined,
        },
      }).catch((error) => {
        console.error("검색 기록 저장 실패:", error);
      });
    }
  }

  function handleReset() {
    const emptyFilters: SearchFilters = {
      keyword: "",
      location: "",
      jobCategory: "",
      careerType: "",
      employmentType: "",
      certificate: "",
      maxCommuteTime: "",
    };

    setNotice("");
    setError("");
    setPage(0);
    setFilters(emptyFilters);
    setAppliedFilters({ ...emptyFilters });

    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("keyword");
    setSearchParams(nextParams, {
      replace: true,
      state: null,
    });
  }

  function handlePageChange(nextPage: number) {
    if (nextPage < 0 || nextPage >= totalPages || nextPage === page) {
      return;
    }

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });

    setPage(nextPage);
  }

  return (
    <main className="jobs-page">
      <div className="jobs-header">
        <h1>채용공고</h1>
        <p>나에게 맞는 채용공고를 찾아보세요.</p>
      </div>

      <form className="jobs-search-form" onSubmit={handleSearch}>
        <input
          type="search"
          value={filters.keyword}
          onChange={(event) =>
            setFilters({ ...filters, keyword: event.target.value })
          }
          placeholder="직무, 회사명으로 검색해 보세요."
          aria-label="채용공고 검색어"
        />

        <div className="jobs-filters">
          <select
            value={filters.location}
            onChange={(event) =>
              setFilters({ ...filters, location: event.target.value })
            }
            aria-label="근무 지역"
          >
            <option value="">전체 지역</option>
            <option value="서울">서울</option>
            <option value="경기">경기도</option>
            <option value="인천">인천</option>
          </select>

          <select
            value={filters.jobCategory}
            onChange={(event) =>
              setFilters({ ...filters, jobCategory: event.target.value })
            }
            aria-label="직무"
          >
            <option value="">전체 직무</option>
            <option value="개발">개발</option>
            <option value="디자인">디자인</option>
            <option value="기획">기획</option>
            <option value="마케팅">마케팅</option>
          </select>

          <select
            value={filters.careerType}
            onChange={(event) =>
              setFilters({ ...filters, careerType: event.target.value })
            }
            aria-label="경력"
          >
            <option value="">전체 경력</option>
            <option value="신입">신입</option>
            <option value="경력">경력</option>
            <option value="경력무관">경력무관</option>
          </select>
          <select
            value={filters.employmentType}
            onChange={(event) =>
              setFilters({ ...filters, employmentType: event.target.value })
            }
            aria-label="고용 형태"
          >
            <option value="">전체 고용 형태</option>
            <option value="정규직">정규직</option>
            <option value="계약직">계약직</option>
            <option value="인턴">인턴</option>
          </select>
          <select
            value={filters.certificate}
            onChange={(event) =>
              setFilters({ ...filters, certificate: event.target.value })
            }
            aria-label="자격증"
          >
            <option value="">전체 자격증</option>
            <option value="정보처리기사">정보처리기사</option>
            <option value="네트워크관리사">네트워크관리사</option>
          </select>
          <select
            value={filters.maxCommuteTime}
            onChange={(event) =>
              setFilters({ ...filters, maxCommuteTime: event.target.value })
            }
            aria-label="최대 출퇴근 시간"
          >
            <option value="">전체 출퇴근 시간</option>
            <option value="30">30분 이내</option>
            <option value="60">60분 이내</option>
            <option value="90">90분 이내</option>
            <option value="120">120분 이내</option>
          </select>
        </div>

        <div className="jobs-search-actions">
          <button type="submit">검색</button>
          <button type="button" onClick={handleReset}>
            초기화
          </button>
        </div>
      </form>
      {notice && (
        <p className="jobs-notice" role="status">
          {notice}
        </p>
      )}

      {commuteNotice && (
        <p className="jobs-notice" role="status">
          {commuteNotice}
        </p>
      )}

      {favoritesError && (
        <p className="jobs-notice" role="alert">
          {favoritesError}
        </p>
      )}

      <section className="jobs-recommendation">
        <div className="jobs-recommendation-content">
          <h2>✨ 맞춤 채용공고 추천</h2>
          <p>
            희망 직무, 보유 자격증, 출퇴근 희망 시간, 검색 기록과 관심
            채용공고를 분석하여 나에게 맞는 채용공고를 추천해 드립니다.
          </p>
        </div>

        <button
          type="button"
          className="jobs-recommendation-button"
          onClick={() => void handleRecommendations()}
          disabled={recommendationsLoading}
        >
          {recommendationsLoading ? "추천 공고 분석 중..." : "맞춤 추천 받기"}
        </button>
      </section>

      {isLoggedIn && recommendationsError && (
        <p className="jobs-notice jobs-error" role="alert">
          {recommendationsError}
        </p>
      )}

      {isLoggedIn && recommendationsLimited && !recommendationsLoading && (
        <p className="jobs-notice" role="status">
          API 호출 제한으로 일부 추천 후보의 출퇴근 시간만 계산했습니다.
        </p>
      )}

      {isLoggedIn && recommendationsRequested && !recommendationsLoading && (
        <div className="jobs-recommendation-summary">
          <p className="jobs-notice" role="status">
            {recommendations.length > 0
              ? `나에게 맞는 채용공고 ${recommendations.length}건을 찾았습니다.`
              : "현재 분석한 후보 중 추천 조건에 맞는 채용공고가 없습니다."}
          </p>

          {recommendations.length > 0 && (
            <button
              type="button"
              className="jobs-recommendation-toggle"
              onClick={() =>
                updateRecommendationsExpanded(!recommendationsExpanded)
              }
              aria-expanded={recommendationsExpanded}
              aria-controls="jobs-recommendation-list"
            >
              {recommendationsExpanded ? "추천 접기 ▲" : "추천 펼치기 ▼"}
            </button>
          )}
        </div>
      )}

      {isLoggedIn && !recommendationsLoading && recommendations.length > 0 && (
        <div
          id="jobs-recommendation-list"
          className="jobs-recommendation-list"
          hidden={!recommendationsExpanded}
        >
          {recommendations.map((job) => (
            <article
              key={job.jobId}
              className="jobs-card jobs-recommendation-card"
            >
              <button
                type="button"
                className={`jobs-card-favorite ${
                  favoriteJobIds.includes(job.jobId) ? "is-favorite" : ""
                }`}
                onClick={() => void handleFavorite(job.jobId)}
                disabled={favoritesLoading || !!favoritesError}
                aria-label={
                  favoriteJobIds.includes(job.jobId)
                    ? "즐겨찾기 해제"
                    : "즐겨찾기 추가"
                }
                aria-pressed={favoriteJobIds.includes(job.jobId)}
                title={
                  favoriteJobIds.includes(job.jobId)
                    ? "즐겨찾기 해제"
                    : "즐겨찾기 추가"
                }
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill={
                    favoriteJobIds.includes(job.jobId) ? "currentColor" : "none"
                  }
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
                state={{
                  jobsListState: {
                    page,
                    filters,
                    appliedFilters,
                  },
                  returnTo: `/jobs${location.search}`,
                }}
                className="jobs-card-link"
              >
                <div className="jobs-card-content">
                  <span className="jobs-recommendation-badge">
                    ✨ 맞춤 추천
                  </span>

                  <h3>{job.title || "제목 없음"}</h3>

                  <p className="jobs-company">
                    {job.companyName || "회사 정보 없음"}
                  </p>

                  <div className="jobs-card-details">
                    <span>
                      <strong>근무 지역</strong>
                      {job.location || "정보 없음"}
                    </span>
                    <span>
                      <strong>경력</strong>
                      {job.careerType || "정보 없음"}
                    </span>
                    <span>
                      <strong>고용 형태</strong>
                      {job.employmentType || "정보 없음"}
                    </span>
                    <span>
                      <strong>마감일</strong>
                      {job.deadline ? job.deadline.replace(/-/g, ".") : "미정"}
                    </span>

                    {job.commuteTime != null && (
                      <span>
                        <strong>대중교통</strong>약 {job.commuteTime}분
                      </span>
                    )}
                  </div>

                  <div className="jobs-recommendation-reason">
                    <strong>✨ 추천 이유</strong>
                    <p>{job.reason}</p>
                  </div>
                </div>

                <span className="jobs-detail-button">상세 보기</span>
              </Link>
            </article>
          ))}
        </div>
      )}

      <div className="jobs-list-header">
        <h2>채용공고 목록</h2>
        {!loading && !error && <span>총 {totalElements}건</span>}
      </div>

      {loading ? (
        <div className="jobs-state">채용공고를 불러오는 중...</div>
      ) : error ? (
        <div className="jobs-state jobs-error" role="alert">
          채용공고 조회 중 오류가 발생했습니다: {error}
        </div>
      ) : jobs.length === 0 ? (
        <div className="jobs-state">검색 조건에 맞는 채용공고가 없습니다.</div>
      ) : (
        <div className="jobs-list">
          {jobs.map((job) => {
            const isFavorite = favoriteJobIds.includes(job.jobId);

            return (
              <article key={job.jobId} className="jobs-card">
                <button
                  type="button"
                  className={`jobs-card-favorite ${isFavorite ? "is-favorite" : ""}`}
                  onClick={() => void handleFavorite(job.jobId)}
                  disabled={
                    isLoggedIn && (favoritesLoading || !!favoritesError)
                  }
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
                  state={{
                    jobsListState: {
                      page,
                      filters,
                      appliedFilters,
                    },
                    returnTo: `/jobs${location.search}`,
                  }}
                  className="jobs-card-link"
                >
                  <div className="jobs-card-content">
                    <span className="jobs-card-category">
                      {job.jobCategory || "채용공고"}
                    </span>

                    <h3>{job.title || "제목 없음"}</h3>

                    <p className="jobs-company">
                      {job.companyName || "회사 정보 없음"}
                    </p>

                    <div className="jobs-card-details">
                      <span>
                        <strong>근무 지역</strong>
                        {job.location || "정보 없음"}
                      </span>

                      <span>
                        <strong>경력</strong>
                        {job.careerType || "정보 없음"}
                      </span>

                      {job.employmentType && (
                        <span>
                          <strong>고용 형태</strong>
                          {job.employmentType}
                        </span>
                      )}

                      <span>
                        <strong>마감일</strong>
                        {job.deadline
                          ? job.deadline.replace(/-/g, ".")
                          : "미정"}
                      </span>

                      {job.commuteTime != null && (
                        <span>
                          <strong>대중교통</strong>약 {job.commuteTime}분
                        </span>
                      )}
                    </div>
                  </div>

                  <span className="jobs-detail-button">상세 보기</span>
                </Link>
              </article>
            );
          })}
        </div>
      )}
      {!loading && !error && totalPages > 1 && (
        <nav className="jobs-pagination" aria-label="채용공고 페이지 이동">
          <button
            type="button"
            disabled={page === 0}
            onClick={() => handlePageChange(page - 1)}
          >
            이전
          </button>

          {Array.from({ length: totalPages }, (_, index) => (
            <button
              type="button"
              key={index}
              className={page === index ? "active" : ""}
              aria-current={page === index ? "page" : undefined}
              onClick={() => handlePageChange(index)}
            >
              {index + 1}
            </button>
          ))}

          <button
            type="button"
            disabled={page >= totalPages - 1}
            onClick={() => handlePageChange(page + 1)}
          >
            다음
          </button>
        </nav>
      )}
    </main>
  );
}
