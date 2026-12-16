import {
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  type SubmitEvent,
} from "react";
import { useAiChat } from "../context/AiChatContext";
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router";
import { getFavorites, addFavorite, deleteFavorite } from "../api/favorites";
import "./AiChatPage.css";

const getApplicationStatusLabel = (status: string) => {
  switch (status) {
    case "OPEN":
      return "신청 가능";
    case "CLOSED":
      return "신청 마감";
    case "UPCOMING":
      return "신청 예정";
    default:
      return "확인 필요";
  }
};

const getApplicationTypeLabel = (type: string | null | undefined) => {
  switch (type) {
    case "ONLINE":
      return "온라인";
    case "OFFLINE":
      return "오프라인";
    default:
      return "확인 필요";
  }
};

export default function AiChatPage() {
  const [input, setInput] = useState("");

  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const [favoriteJobIds, setFavoriteJobIds] = useState<number[]>([]);
  const [favoritesLoading, setFavoritesLoading] = useState(true);
  const [favoritesError, setFavoritesError] = useState("");

  const {
    messages,
    isLoading,
    error,
    sendMessage,
    clearChat,
    saveScrollPosition,
    getScrollPosition,
    collapsedMessageIds,
    toggleRecommendation,
  } = useAiChat();

  const messagesContainerRef = useRef<HTMLElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const previousMessagesRef = useRef<typeof messages | null>(null);
  const previousLoadingRef = useRef(isLoading);

  useLayoutEffect(() => {
    const container = messagesContainerRef.current;

    if (!container) {
      return;
    }

    const isFirstRender = previousMessagesRef.current === null;
    const hasMessagesChanged = previousMessagesRef.current !== messages;
    const hasLoadingChanged = previousLoadingRef.current !== isLoading;

    previousMessagesRef.current = messages;
    previousLoadingRef.current = isLoading;

    if (isFirstRender) {
      const savedPosition = getScrollPosition();

      container.scrollTop = savedPosition ?? container.scrollHeight;
      return;
    }

    if (hasMessagesChanged || hasLoadingChanged) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, isLoading, getScrollPosition]);

  function handleSaveScrollPosition() {
    if (messagesContainerRef.current) {
      saveScrollPosition(messagesContainerRef.current.scrollTop);
    }
  }

  useEffect(() => {
    if (!isLoggedIn) {
      setFavoriteJobIds([]);
      setFavoritesLoading(false);
      setFavoritesError("");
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

  const handleNewChat = () => {
    if (isLoading) {
      return;
    }

    clearChat();
    setInput("");
  };

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const content = input.trim();

    if (!content || isLoading) {
      return;
    }

    setInput("");
    await sendMessage(content);
  };

  return (
    <main className="ai-chat-page">
      <div className="ai-chat-header">
        <h1>AI 채팅</h1>
        <p>원하는 채용공고나 청년정책을 편하게 질문해 보세요.</p>

        <button
          type="button"
          className="ai-chat-new-button"
          onClick={handleNewChat}
          disabled={isLoading || messages.length === 0}
        >
          + 새 대화
        </button>
      </div>

      <div className="ai-chat-container">
        <section
          ref={messagesContainerRef}
          className="ai-chat-messages"
          aria-label="채팅 메시지"
          aria-live="polite"
        >
          {messages.length === 0 ? (
            <div className="ai-chat-empty">
              <h2>무엇을 도와드릴까요?</h2>
              <p>채용공고 검색부터 청년정책 안내까지 질문해 보세요.</p>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`ai-chat-message ${message.role}`}
              >
                <span className="ai-chat-message-label">
                  {message.role === "user" ? "나" : "HonJob AI"}
                </span>

                <div className="ai-chat-bubble">
                  <p>{message.content}</p>
                </div>

                {message.response?.intent === "JOB_SEARCH" &&
                  (message.response.recommendations?.length ?? 0) > 0 && (
                    <button
                      type="button"
                      className="ai-chat-recommendation-toggle"
                      onClick={() => toggleRecommendation(message.id)}
                      aria-expanded={!collapsedMessageIds.includes(message.id)}
                    >
                      <span>
                        추천 채용공고 (
                        {message.response.recommendations?.length}건)
                      </span>

                      <span className="ai-chat-toggle-label">
                        {collapsedMessageIds.includes(message.id)
                          ? "펼치기 ▼"
                          : "접기 ▲"}
                      </span>
                    </button>
                  )}

                {message.response?.intent === "POLICY_SEARCH" &&
                  (message.response.policies?.length ?? 0) > 0 && (
                    <button
                      type="button"
                      className="ai-chat-recommendation-toggle"
                      onClick={() => toggleRecommendation(message.id)}
                      aria-expanded={!collapsedMessageIds.includes(message.id)}
                    >
                      <span>
                        추천 청년정책 ({message.response.policies?.length}건)
                      </span>

                      <span className="ai-chat-toggle-label">
                        {collapsedMessageIds.includes(message.id)
                          ? "펼치기 ▼"
                          : "접기 ▲"}
                      </span>
                    </button>
                  )}

                {message.response?.intent === "JOB_SEARCH" &&
                  !collapsedMessageIds.includes(message.id) &&
                  message.response.recommendations?.map((job) => (
                    <article key={job.jobId} className="ai-chat-result-card">
                      <div className="ai-chat-result-header">
                        <h3>{job.title}</h3>

                        <button
                          type="button"
                          className={`ai-chat-card-favorite ${
                            favoriteJobIds.includes(job.jobId)
                              ? "is-favorite"
                              : ""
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
                              favoriteJobIds.includes(job.jobId)
                                ? "currentColor"
                                : "none"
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
                      </div>

                      <div className="ai-chat-result-info">
                        <p>회사명: {job.companyName}</p>
                        <p>근무 지역: {job.location}</p>
                        <p>경력 조건: {job.careerType}</p>

                        {job.commuteTime != null && (
                          <p>예상 출퇴근 시간: {job.commuteTime}분</p>
                        )}
                      </div>

                      <div className="ai-chat-result-links">
                        <Link
                          to={`/jobs/${job.jobId}`}
                          state={{ fromAiChat: true }}
                          className="ai-chat-card-detail-link"
                          onClick={handleSaveScrollPosition}
                        >
                          채용공고 상세 보기
                        </Link>
                      </div>

                      {job.reason && (
                        <div className="ai-chat-reason">
                          <strong>💡 이 채용공고를 추천하는 이유</strong>
                          <p>{job.reason}</p>
                        </div>
                      )}
                    </article>
                  ))}

                {message.response?.intent === "POLICY_SEARCH" &&
                  !collapsedMessageIds.includes(message.id) &&
                  message.response.policies?.map((policy) => (
                    <article
                      key={policy.policyId}
                      className="ai-chat-result-card"
                    >
                      <h3>{policy.policyName}</h3>

                      <div className="ai-chat-result-info">
                        {policy.description && (
                          <p>정책 설명: {policy.description}</p>
                        )}

                        {policy.eligibility && (
                          <p>지원 자격: {policy.eligibility}</p>
                        )}

                        {policy.supportDetails && (
                          <p>지원 내용: {policy.supportDetails}</p>
                        )}

                        <p>
                          신청 상태:{" "}
                          {getApplicationStatusLabel(policy.applicationStatus)}
                        </p>

                        <p>
                          신청 유형:{" "}
                          {getApplicationTypeLabel(policy.applicationType)}
                        </p>

                        {policy.applicationStart && (
                          <p>신청 시작일: {policy.applicationStart}</p>
                        )}

                        {policy.applicationEnd && (
                          <p>신청 종료일: {policy.applicationEnd}</p>
                        )}
                      </div>

                      <div className="ai-chat-result-links">
                        <Link
                          to={`/policies/${policy.policyId}`}
                          state={{ fromAiChat: true }}
                          className="ai-chat-card-detail-link"
                          onClick={handleSaveScrollPosition}
                        >
                          정책 상세 보기
                        </Link>

                        {policy.applicationUrl && (
                          <a
                            href={policy.applicationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            신청 페이지
                          </a>
                        )}

                        {policy.sourceUrl && (
                          <a
                            href={policy.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            공식 출처
                          </a>
                        )}
                      </div>

                      {policy.recommendationReason && (
                        <div className="ai-chat-reason">
                          <strong>💡 이 정책을 추천하는 이유</strong>
                          <p>{policy.recommendationReason}</p>
                        </div>
                      )}
                    </article>
                  ))}
              </div>
            ))
          )}

          {isLoading && (
            <div className="ai-chat-message assistant">
              <span className="ai-chat-message-label">HonJob AI</span>
              <div className="ai-chat-bubble">
                <p>AI가 답변을 작성하고 있습니다...</p>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </section>

        {error && (
          <p className="ai-chat-error" role="alert">
            {error}
          </p>
        )}

        {favoritesError && (
          <p className="ai-chat-error" role="alert">
            {favoritesError}
          </p>
        )}

        <form className="ai-chat-form" onSubmit={handleSubmit}>
          <input
            className="ai-chat-input"
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="질문을 입력하세요."
            aria-label="질문 입력"
            disabled={isLoading}
          />

          <button
            className="ai-chat-send-button"
            type="submit"
            disabled={!input.trim() || isLoading}
          >
            {isLoading ? "전송 중..." : "전송"}
          </button>
        </form>
      </div>
    </main>
  );
}
