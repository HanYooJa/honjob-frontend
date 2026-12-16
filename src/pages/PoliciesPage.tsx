import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { apiRequest } from "../api/client";
import "./PoliciesPage.css";

type Policy = {
  policyId: number;
  policyName: string;
  description: string | null;
  region: string | null;
  minAge: number | null;
  maxAge: number | null;
  applicationType: string | null;
  applicationStart: string | null;
  applicationEnd: string | null;
};

type SearchFilters = {
  region: string;
  applicationType: string;
};

const emptyFilters: SearchFilters = {
  region: "",
  applicationType: "",
};

function getApplicationTypeLabel(type: string | null) {
  switch (type) {
    case "ONLINE":
      return "온라인 신청";
    case "OFFLINE":
      return "방문 신청";
    default:
      return "신청 유형 미정";
  }
}

export default function PoliciesPage() {
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchParams, setSearchParams] = useSearchParams();

  const region = searchParams.get("region") ?? "";
  const applicationType = searchParams.get("applicationType") ?? "";

  const [filters, setFilters] = useState<SearchFilters>({
    region,
    applicationType,
  });

  useEffect(() => {
    setFilters({
      region,
      applicationType,
    });
  }, [region, applicationType]);

  useEffect(() => {
    let active = true;

    async function loadPolicies() {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams();

        if (region) {
          params.set("region", region);
        }

        if (applicationType) {
          params.set("applicationType", applicationType);
        }

        const query = params.toString();
        const endpoint = query ? `/policies?${query}` : "/policies";

        const response = await apiRequest<Policy[]>(endpoint);

        if (active) {
          setPolicies(response);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "청년정책을 불러오지 못했습니다.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadPolicies();

    return () => {
      active = false;
    };
  }, [region, applicationType]);

  function handleSearch(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const params = new URLSearchParams();

    if (filters.region) {
      params.set("region", filters.region);
    }

    if (filters.applicationType) {
      params.set("applicationType", filters.applicationType);
    }

    setSearchParams(params);
  }

  function handleReset() {
    setFilters({ ...emptyFilters });
    setSearchParams({});
  }

  return (
    <main className="policies-page">
      <div className="policies-header">
        <h1>청년정책</h1>
        <p>나에게 맞는 청년 지원 정책을 확인해 보세요.</p>
      </div>

      <form className="policies-search-form" onSubmit={handleSearch}>
        <div className="policies-filters">
          <select
            value={filters.region}
            onChange={(event) =>
              setFilters({ ...filters, region: event.target.value })
            }
            aria-label="정책 지역"
          >
            <option value="">전체 지역</option>
            <option value="서울">서울</option>
            <option value="경기도">경기도</option>
            <option value="고양시">고양시</option>
            <option value="전국">전국</option>
          </select>

          <select
            value={filters.applicationType}
            onChange={(event) =>
              setFilters({
                ...filters,
                applicationType: event.target.value,
              })
            }
            aria-label="신청 유형"
          >
            <option value="">전체 유형</option>
            <option value="ONLINE">온라인 신청</option>
            <option value="OFFLINE">방문 신청</option>
          </select>
        </div>

        <div className="policies-search-actions">
          <button type="submit">검색</button>
          <button type="button" onClick={handleReset}>
            초기화
          </button>
        </div>
      </form>

      <div className="policies-list-header">
        <h2>청년정책 목록</h2>
        {!loading && !error && <span>총 {policies.length}건</span>}
      </div>

      {loading ? (
        <div className="policies-state">청년정책을 불러오는 중...</div>
      ) : error ? (
        <div className="policies-state policies-error" role="alert">
          청년정책 조회 중 오류가 발생했습니다: {error}
        </div>
      ) : policies.length === 0 ? (
        <div className="policies-state">
          검색 조건에 맞는 청년정책이 없습니다.
        </div>
      ) : (
        <div className="policies-list">
          {policies.map((policy) => (
            <Link
              to={`/policies/${policy.policyId}`}
              state={{ policyListSearch: searchParams.toString() }}
              className="policies-card"
              key={policy.policyId}
            >
              <div className="policies-card-tags">
                <span className="policies-card-tag">
                  {policy.region || "전국"}
                </span>

                <span className="policies-card-tag policies-card-tag-secondary">
                  {getApplicationTypeLabel(policy.applicationType)}
                </span>
              </div>

              <h3>{policy.policyName}</h3>

              {policy.description && (
                <p className="policies-card-description">
                  {policy.description}
                </p>
              )}

              <div className="policies-card-footer">
                <div className="policies-card-period">
                  <strong>신청 기간</strong>
                  <span>
                    {policy.applicationStart || "미정"} ~{" "}
                    {policy.applicationEnd || "미정"}
                  </span>
                </div>

                <span className="policies-detail-button">상세 보기</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
