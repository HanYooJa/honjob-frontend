import { useEffect, useState } from "react";
import { Link, useParams, useLocation } from "react-router";
import { apiRequest } from "../api/client";
import "./PolicyDetailPage.css";

type Policy = {
  policyId: number;
  policyName: string;
  description: string | null;
  region: string | null;
  minAge: number | null;
  maxAge: number | null;
  eligibility: string | null;
  supportDetails: string | null;
  applicationType: string | null;
  applicationStart: string | null;
  applicationEnd: string | null;
  applicationUrl: string | null;
  sourceUrl: string | null;
  lastVerifiedAt: string | null;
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

export default function PolicyDetailPage() {
  const { policyId } = useParams();
  const location = useLocation();
  const isFromAiChat = location.state?.fromAiChat === true;
  const policyListSearch = location.state?.policyListSearch;

  const returnTo = isFromAiChat
    ? "/ai/chat"
    : policyListSearch
      ? `/policies?${policyListSearch}`
      : "/policies";
  const [policy, setPolicy] = useState<Policy | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadPolicy() {
      setLoading(true);
      setError("");
      setPolicy(null);

      if (!policyId || !/^\d+$/.test(policyId)) {
        setError("올바르지 않은 청년정책 ID입니다.");
        setLoading(false);
        return;
      }

      try {
        const response = await apiRequest<Policy>(`/policies/${policyId}`);

        if (active) {
          setPolicy(response);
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

    void loadPolicy();

    return () => {
      active = false;
    };
  }, [policyId]);

  if (loading || error || !policy) {
    return (
      <main className="policy-detail-page">
        <div className="policy-detail-back-links">
          <Link to={returnTo} className="policy-detail-back">
            {isFromAiChat ? "← AI 채팅으로 돌아가기" : "← 목록으로 돌아가기"}
          </Link>
        </div>

        <div
          className={`policy-detail-state ${error ? "policy-detail-error" : ""}`}
          role={error ? "alert" : undefined}
        >
          {loading
            ? "청년정책을 불러오는 중..."
            : error
              ? `오류: ${error}`
              : "청년정책 정보가 없습니다."}
        </div>
      </main>
    );
  }

  return (
    <main className="policy-detail-page">
      <Link to={returnTo} className="policy-detail-back">
        {isFromAiChat ? "← AI 채팅으로 돌아가기" : "← 목록으로 돌아가기"}
      </Link>

      <article className="policy-detail-card">
        <div className="policy-detail-tags">
          <span className="policy-detail-tag">{policy.region || "전국"}</span>

          <span className="policy-detail-tag policy-detail-tag-secondary">
            {getApplicationTypeLabel(policy.applicationType)}
          </span>
        </div>

        <h1>{policy.policyName}</h1>

        {policy.description && (
          <p className="policy-detail-description">{policy.description}</p>
        )}

        <div className="policy-detail-info">
          <div className="policy-detail-info-item">
            <strong>지원 지역</strong>
            <span>{policy.region || "정보 없음"}</span>
          </div>

          <div className="policy-detail-info-item">
            <strong>지원 연령</strong>
            <span>
              {policy.minAge === null && policy.maxAge === null
                ? "제한 없음"
                : `${policy.minAge ?? "제한 없음"}세 ~ ${policy.maxAge ?? "제한 없음"}세`}
            </span>
          </div>

          <div className="policy-detail-info-item">
            <strong>신청 유형</strong>
            <span>{getApplicationTypeLabel(policy.applicationType)}</span>
          </div>

          <div className="policy-detail-info-item">
            <strong>신청 기간</strong>
            <span>
              {policy.applicationStart || "미정"} ~{" "}
              {policy.applicationEnd || "미정"}
            </span>
          </div>
        </div>

        {policy.eligibility && (
          <section className="policy-detail-section">
            <h2>지원 자격</h2>
            <p>{policy.eligibility}</p>
          </section>
        )}

        {policy.supportDetails && (
          <section className="policy-detail-section">
            <h2>지원 내용</h2>
            <p>{policy.supportDetails}</p>
          </section>
        )}

        {policy.lastVerifiedAt && (
          <p className="policy-detail-verified">
            마지막 확인일: {policy.lastVerifiedAt.slice(0, 10)}
          </p>
        )}

        <div className="policy-detail-actions">
          <Link to={returnTo} className="policy-detail-list-button">
            {isFromAiChat ? "AI 채팅으로 돌아가기" : "목록으로 돌아가기"}
          </Link>
          {policy.sourceUrl && (
            <a
              href={policy.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="policy-detail-source-button"
            >
              공식 출처
            </a>
          )}

          {policy.applicationUrl && (
            <a
              href={policy.applicationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="policy-detail-apply-button"
            >
              신청 페이지
            </a>
          )}
        </div>
      </article>
    </main>
  );
}
