import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { getFavorites, deleteFavorite, type Favorite } from "../api/favorites";
import "./MyPage.css";
import {
  getMyInfo,
  updateMyInfo,
  deleteMyAccount,
  type UserInfo,
  type UserUpdateRequest,
} from "../api/users";
import { useAuth } from "../context/AuthContext";
import {
  getRecentJobs,
  deleteRecentJob,
  clearRecentJobs,
  type RecentJob,
} from "../utils/recentJobs";
import { ApiError } from "../api/client";
import {
  getResume,
  createResume,
  updateResume,
  deleteResume,
  type Resume,
  type ResumeRequest,
} from "../api/resume";

export default function MyPage() {
  const { updateEmail, logout } = useAuth();
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingJobId, setDeletingJobId] = useState<number | null>(null);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [recentJobs, setRecentJobs] = useState<RecentJob[]>([]);
  const [userLoading, setUserLoading] = useState(true);
  const [userError, setUserError] = useState("");
  const [resume, setResume] = useState<Resume | null>(null);
  const [resumeLoading, setResumeLoading] = useState(true);
  const [resumeError, setResumeError] = useState("");
  const [resumeSuccess, setResumeSuccess] = useState("");

  const [isResumeWriting, setIsResumeWriting] = useState(false);
  const [isResumeEditing, setIsResumeEditing] = useState(false);

  const [resumeForm, setResumeForm] = useState<ResumeRequest>({
    title: "",
    desiredJob: "",
    education: "",
    career: "",
    skills: "",
    certificates: "",
    introduction: "",
  });

  const [isResumeSaving, setIsResumeSaving] = useState(false);
  const [resumeSaveError, setResumeSaveError] = useState("");

  const [isResumeDeleting, setIsResumeDeleting] = useState(false);
  const [resumeDeleteError, setResumeDeleteError] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    username: "",
    email: "",
    phoneNumber: "",
    location: "",
    departureAddress: "",
    maxCommuteTime: "",
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [isAccountDeleting, setIsAccountDeleting] = useState(false);
  const [accountDeleteError, setAccountDeleteError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadFavorites() {
      try {
        const response = await getFavorites();

        if (!cancelled) {
          setFavorites(response.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "즐겨찾기 목록을 불러오지 못했습니다.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadFavorites();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleRemoveFavorite(jobId: number) {
    if (deletingJobId !== null) return;

    setDeletingJobId(jobId);

    try {
      await deleteFavorite(jobId);

      setFavorites((prev) =>
        prev.filter((favorite) => favorite.jobId !== jobId),
      );
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "즐겨찾기 해제 중 오류가 발생했습니다.",
      );
    } finally {
      setDeletingJobId(null);
    }
  }

  function handleRemoveRecentJob(jobId: number) {
    if (!userInfo) return;

    try {
      const updated = deleteRecentJob(userInfo.userId, jobId);
      setRecentJobs(updated);
    } catch {
      alert("최근 본 채용공고 삭제 중 오류가 발생했습니다.");
    }
  }

  function handleClearRecentJobs() {
    if (!userInfo || recentJobs.length === 0) return;

    const confirmed = window.confirm(
      "최근 본 채용공고를 모두 삭제하시겠습니까?\n삭제한 조회 기록은 복구할 수 없습니다.",
    );

    if (!confirmed) return;

    try {
      clearRecentJobs(userInfo.userId);
      setRecentJobs([]);
    } catch {
      alert("최근 본 채용공고 전체 삭제 중 오류가 발생했습니다.");
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function loadUserInfo() {
      try {
        const response = await getMyInfo();

        if (!cancelled) {
          setUserInfo(response.data);
          setRecentJobs(getRecentJobs(response.data.userId));
        }
      } catch (err) {
        if (!cancelled) {
          setUserError(
            err instanceof Error
              ? err.message
              : "회원정보를 불러오지 못했습니다.",
          );
        }
      } finally {
        if (!cancelled) {
          setUserLoading(false);
        }
      }
    }

    void loadUserInfo();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadResume() {
      try {
        const response = await getResume();

        if (!cancelled) {
          setResume(response.data);
        }
      } catch (err) {
        if (!cancelled) {
          if (err instanceof ApiError && err.errorCode === "RESUME_NOT_FOUND") {
            setResume(null);
          } else {
            setResumeError(
              err instanceof Error
                ? err.message
                : "이력서를 불러오지 못했습니다.",
            );
          }
        }
      } finally {
        if (!cancelled) {
          setResumeLoading(false);
        }
      }
    }

    void loadResume();

    return () => {
      cancelled = true;
    };
  }, []);

  function handleStartResumeWriting() {
    setResumeForm({
      title: "",
      desiredJob: "",
      education: "",
      career: "",
      skills: "",
      certificates: "",
      introduction: "",
    });

    setResumeSaveError("");
    setResumeSuccess("");
    setIsResumeWriting(true);
  }

  function handleStartResumeEditing() {
    if (!resume) return;

    setResumeForm({
      title: resume.title,
      desiredJob: resume.desiredJob ?? "",
      education: resume.education ?? "",
      career: resume.career ?? "",
      skills: resume.skills ?? "",
      certificates: resume.certificates ?? "",
      introduction: resume.introduction ?? "",
    });

    setResumeSaveError("");
    setResumeDeleteError("");
    setResumeSuccess("");
    setIsResumeEditing(true);
  }

  function handleCancelResumeWriting() {
    if (isResumeSaving) return;

    setIsResumeWriting(false);
    setIsResumeEditing(false);
    setResumeSaveError("");
  }

  async function handleSaveResume() {
    if (isResumeSaving) return;
    if (!isResumeWriting && !isResumeEditing) return;

    const request: ResumeRequest = {
      title: resumeForm.title.trim(),
      desiredJob: resumeForm.desiredJob.trim(),
      education: resumeForm.education.trim(),
      career: resumeForm.career.trim(),
      skills: resumeForm.skills.trim(),
      certificates: resumeForm.certificates.trim(),
      introduction: resumeForm.introduction.trim(),
    };

    if (!request.title) {
      setResumeSaveError("이력서 제목을 입력해 주세요.");
      return;
    }

    setIsResumeSaving(true);
    setResumeSaveError("");

    try {
      const response = isResumeEditing
        ? await updateResume(request)
        : await createResume(request);

      setResume(response.data);
      setResumeSuccess(response.message);
      setIsResumeWriting(false);
      setIsResumeEditing(false);
    } catch (err) {
      setResumeSaveError(
        err instanceof Error
          ? err.message
          : "이력서 저장 중 오류가 발생했습니다.",
      );
    } finally {
      setIsResumeSaving(false);
    }
  }

  async function handleDeleteResume() {
    if (!resume || isResumeDeleting || isResumeSaving) return;

    const confirmed = window.confirm(
      "이력서를 삭제하시겠습니까?\n삭제한 이력서는 복구할 수 없습니다.",
    );

    if (!confirmed) return;

    setIsResumeDeleting(true);
    setResumeDeleteError("");
    setResumeSuccess("");

    try {
      const response = await deleteResume();

      setResumeSuccess(response.message);
      setResume(null);
      setIsResumeWriting(false);
      setIsResumeEditing(false);
      setResumeSaveError("");
    } catch (err) {
      setResumeDeleteError(
        err instanceof Error
          ? err.message
          : "이력서 삭제 중 오류가 발생했습니다.",
      );
    } finally {
      setIsResumeDeleting(false);
    }
  }

  function handleStartEdit() {
    if (!userInfo) return;

    setEditForm({
      username: userInfo.username,
      email: userInfo.email,
      phoneNumber: userInfo.phoneNumber ?? "",
      location: userInfo.location ?? "",
      departureAddress: userInfo.departureAddress ?? "",
      maxCommuteTime: userInfo.maxCommuteTime?.toString() ?? "",
    });

    setSaveError("");
    setIsEditing(true);
  }

  function handleCancelEdit() {
    setIsEditing(false);
    setSaveError("");
  }

  async function handleSaveEdit() {
    if (!userInfo || isSaving) return;

    const request: UserUpdateRequest = {};

    const username = editForm.username.trim();
    const email = editForm.email.trim();
    const phoneNumber = editForm.phoneNumber.trim();
    const location = editForm.location.trim();
    const departureAddress = editForm.departureAddress.trim();

    const commuteTimeInput = editForm.maxCommuteTime.trim();

    const maxCommuteTime =
      commuteTimeInput === "" ? 0 : Number(commuteTimeInput);

    if (
      commuteTimeInput !== "" &&
      (!Number.isInteger(maxCommuteTime) ||
        maxCommuteTime < 1 ||
        maxCommuteTime > 180)
    ) {
      setSaveError("출퇴근 희망 시간은 1~180분 사이의 정수로 입력해 주세요.");
      return;
    }

    if (!username) {
      setSaveError("이름을 입력해 주세요.");
      return;
    }

    if (!userInfo.socialMember && !email) {
      setSaveError("이메일을 입력해 주세요.");
      return;
    }

    if (!phoneNumber && userInfo.phoneNumber) {
      setSaveError("등록된 전화번호를 비워 둘 수 없습니다.");
      return;
    }

    if (
      phoneNumber &&
      !/^(010[0-9]{8}|010-[0-9]{4}-[0-9]{4})$/.test(phoneNumber)
    ) {
      setSaveError("올바른 휴대전화 번호를 입력해 주세요.");
      return;
    }

    if (username !== userInfo.username) {
      request.username = username;
    }

    if (!userInfo.socialMember && email !== userInfo.email) {
      request.email = email;
    }

    if (phoneNumber !== (userInfo.phoneNumber ?? "")) {
      request.phoneNumber = phoneNumber;
    }

    if (location !== (userInfo.location ?? "")) {
      request.location = location;
    }

    if (departureAddress !== (userInfo.departureAddress ?? "")) {
      request.departureAddress = departureAddress;
    }

    if (maxCommuteTime !== (userInfo.maxCommuteTime ?? 0)) {
      request.maxCommuteTime = maxCommuteTime;
    }

    if (Object.keys(request).length === 0) {
      setIsEditing(false);
      return;
    }

    setIsSaving(true);
    setSaveError("");

    try {
      const response = await updateMyInfo(request);

      if (request.email && response.data.email) {
        updateEmail(response.data.email);
      }

      setUserInfo((prev) =>
        prev
          ? {
              ...prev,
              ...response.data,
            }
          : prev,
      );

      setIsEditing(false);
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : "회원정보 수정 중 오류가 발생했습니다.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteAccount() {
    if (!userInfo || isAccountDeleting || isSaving) return;

    const confirmed = window.confirm(
      "정말 회원탈퇴를 하시겠습니까?\n" +
        "회원정보, 이력서, 즐겨찾기 및 관련 데이터가 삭제되며 복구할 수 없습니다.",
    );

    if (!confirmed) return;

    setIsAccountDeleting(true);
    setAccountDeleteError("");

    try {
      await deleteMyAccount();
    } catch (err) {
      setAccountDeleteError(
        err instanceof Error ? err.message : "회원탈퇴 중 오류가 발생했습니다.",
      );
      setIsAccountDeleting(false);
      return;
    }

    try {
      clearRecentJobs(userInfo.userId);
    } catch (err) {
      console.error("최근 본 채용공고 삭제 실패:", err);
    }

    logout();

    alert("회원탈퇴가 완료되었습니다.");

    navigate("/", { replace: true });
  }

  return (
    <section className="mypage">
      <div className="mypage-container">
        <div className="mypage-heading">
          <h1>마이페이지</h1>
          <p>내 정보와 이력서, 즐겨찾기한 채용공고를 관리해 보세요.</p>
        </div>

        <section className="mypage-profile">
          <div className="mypage-profile-heading">
            <div className="mypage-profile-icon" aria-hidden="true">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
              </svg>
            </div>

            <div>
              <h2>내 회원정보</h2>
              <p>가입한 계정 정보를 확인할 수 있어요.</p>
            </div>
          </div>

          {userLoading && <p>회원정보를 불러오는 중...</p>}

          {!userLoading && userError && <p role="alert">{userError}</p>}

          {!userLoading && !userError && userInfo && (
            <div className="mypage-profile-details">
              {isEditing ? (
                <form
                  className="mypage-edit-form"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void handleSaveEdit();
                  }}
                >
                  <label>
                    이름
                    <input
                      type="text"
                      value={editForm.username}
                      onChange={(event) =>
                        setEditForm((prev) => ({
                          ...prev,
                          username: event.target.value,
                        }))
                      }
                      required
                    />
                  </label>

                  <label>
                    이메일
                    <input
                      type="email"
                      value={editForm.email}
                      onChange={(event) =>
                        setEditForm((prev) => ({
                          ...prev,
                          email: event.target.value,
                        }))
                      }
                      disabled={userInfo.socialMember || isSaving}
                      required={!userInfo.socialMember}
                    />
                    {userInfo.socialMember && (
                      <span className="mypage-social-email-notice">
                        소셜 로그인 회원은 이메일을 변경할 수 없습니다.
                      </span>
                    )}
                  </label>

                  <label>
                    전화번호
                    <input
                      type="tel"
                      value={editForm.phoneNumber}
                      onChange={(event) =>
                        setEditForm((prev) => ({
                          ...prev,
                          phoneNumber: event.target.value,
                        }))
                      }
                      placeholder="010-1234-5678"
                      maxLength={13}
                      disabled={isSaving}
                    />
                  </label>

                  <label>
                    거주 지역 (선택)
                    <input
                      type="text"
                      value={editForm.location}
                      onChange={(event) =>
                        setEditForm((prev) => ({
                          ...prev,
                          location: event.target.value,
                        }))
                      }
                      placeholder="예: 경기도 고양시"
                      maxLength={100}
                      disabled={isSaving}
                    />
                    <span className="mypage-field-notice">
                      지역 기반 맞춤 추천에 활용돼요.
                    </span>
                  </label>

                  <label>
                    출발지 (선택)
                    <input
                      type="text"
                      value={editForm.departureAddress}
                      onChange={(event) =>
                        setEditForm((prev) => ({
                          ...prev,
                          departureAddress: event.target.value,
                        }))
                      }
                      placeholder="출퇴근 시간 계산에 사용할 주소"
                      maxLength={255}
                      disabled={isSaving}
                    />
                    <span className="mypage-field-notice">
                      출퇴근 시간 계산에 사용되는 주소예요. 실제 집 주소가
                      아니어도 괜찮아요. 출발지가 없으면 거주 지역을 기준으로
                      계산해요.
                    </span>
                  </label>

                  <label>
                    최대 출퇴근 희망 시간 (선택)
                    <input
                      type="number"
                      value={editForm.maxCommuteTime}
                      onChange={(event) =>
                        setEditForm((prev) => ({
                          ...prev,
                          maxCommuteTime: event.target.value,
                        }))
                      }
                      placeholder="예: 60"
                      min={1}
                      max={180}
                      step={1}
                      disabled={isSaving}
                    />
                    <span className="mypage-field-notice">
                      분 단위로 입력해 주세요. AI 맞춤 채용공고 추천에 활용되며,
                      비워 두면 희망 시간 설정이 해제돼요.
                    </span>
                  </label>

                  <div className="mypage-profile-info">
                    <span>가입일</span>
                    <strong>
                      {new Date(userInfo.createdAt).toLocaleDateString("ko-KR")}
                    </strong>
                  </div>

                  {saveError && <p role="alert">{saveError}</p>}

                  <div className="mypage-edit-actions">
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      disabled={isSaving}
                    >
                      취소
                    </button>
                    <button type="submit" disabled={isSaving}>
                      {isSaving ? "저장 중..." : "저장"}
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="mypage-profile-info">
                    <span>이름</span>
                    <strong>{userInfo.username}</strong>
                  </div>

                  <div className="mypage-profile-info">
                    <span>이메일</span>
                    <strong>{userInfo.email}</strong>
                  </div>

                  <div className="mypage-profile-info">
                    <span>전화번호</span>
                    <strong>{userInfo.phoneNumber ?? "등록되지 않음"}</strong>
                  </div>

                  <div className="mypage-profile-info">
                    <span>거주 지역</span>
                    <strong>{userInfo.location || "등록되지 않음"}</strong>
                  </div>

                  <div className="mypage-profile-info">
                    <span>출발지</span>
                    <strong>
                      {userInfo.departureAddress || "등록되지 않음"}
                    </strong>
                  </div>

                  <div className="mypage-profile-info">
                    <span>최대 출퇴근 희망 시간</span>
                    <strong>
                      {userInfo.maxCommuteTime != null
                        ? `${userInfo.maxCommuteTime}분`
                        : "미설정"}
                    </strong>
                  </div>

                  <div className="mypage-profile-info">
                    <span>가입일</span>
                    <strong>
                      {new Date(userInfo.createdAt).toLocaleDateString("ko-KR")}
                    </strong>
                  </div>

                  {accountDeleteError && (
                    <p className="mypage-account-delete-error" role="alert">
                      {accountDeleteError}
                    </p>
                  )}

                  <div className="mypage-edit-actions mypage-account-actions">
                    <button
                      type="button"
                      className="mypage-account-delete"
                      onClick={() => void handleDeleteAccount()}
                      disabled={isAccountDeleting}
                    >
                      {isAccountDeleting ? "탈퇴 처리 중..." : "회원탈퇴"}
                    </button>

                    <button
                      type="button"
                      onClick={handleStartEdit}
                      disabled={isAccountDeleting}
                    >
                      회원정보 수정
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </section>

        <section className="mypage-profile">
          <div className="mypage-profile-heading">
            <div className="mypage-profile-icon" aria-hidden="true">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                <path d="M14 2v6h6" />
                <path d="M8 13h8" />
                <path d="M8 17h8" />
              </svg>
            </div>

            <div>
              <h2>내 이력서</h2>
              <p>나의 이력서를 작성하고 관리할 수 있어요.</p>
            </div>
          </div>

          {resumeSuccess && (
            <p className="mypage-resume-success" role="status">
              {resumeSuccess}
            </p>
          )}

          {resumeLoading && <p>이력서를 불러오는 중...</p>}

          {!resumeLoading && resumeError && (
            <p className="mypage-resume-error" role="alert">
              {resumeError}
            </p>
          )}

          {!resumeLoading && !resumeError && !resume && !isResumeWriting && (
            <div className="mypage-empty">
              <p>아직 등록된 이력서가 없어요.</p>
              <p>나만의 이력서를 작성해 보세요.</p>

              <div className="mypage-edit-actions">
                <button type="button" onClick={handleStartResumeWriting}>
                  이력서 작성
                </button>
              </div>
            </div>
          )}

          {!resumeLoading &&
            !resumeError &&
            ((!resume && isResumeWriting) || (resume && isResumeEditing)) && (
              <form
                className="mypage-edit-form mypage-resume-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  void handleSaveResume();
                }}
              >
                <label>
                  이력서 제목 (필수)
                  <input
                    type="text"
                    value={resumeForm.title}
                    onChange={(event) =>
                      setResumeForm((prev) => ({
                        ...prev,
                        title: event.target.value,
                      }))
                    }
                    placeholder="이력서 제목을 입력해 주세요."
                    maxLength={100}
                    disabled={isResumeSaving}
                    required
                  />
                  <span className="mypage-resume-char-count">
                    {resumeForm.title.length} / 100
                  </span>
                </label>

                <label>
                  희망 직무
                  <input
                    type="text"
                    value={resumeForm.desiredJob}
                    onChange={(event) =>
                      setResumeForm((prev) => ({
                        ...prev,
                        desiredJob: event.target.value,
                      }))
                    }
                    placeholder="예: 백엔드 개발자"
                    maxLength={100}
                    disabled={isResumeSaving}
                  />
                  <span className="mypage-resume-char-count">
                    {resumeForm.desiredJob.length} / 100
                  </span>
                </label>

                <label>
                  학력
                  <input
                    type="text"
                    value={resumeForm.education}
                    onChange={(event) =>
                      setResumeForm((prev) => ({
                        ...prev,
                        education: event.target.value,
                      }))
                    }
                    placeholder="예: 대학교 졸업"
                    maxLength={255}
                    disabled={isResumeSaving}
                  />
                  <span className="mypage-resume-char-count">
                    {resumeForm.education.length} / 255
                  </span>
                </label>

                <label>
                  경력
                  <input
                    type="text"
                    value={resumeForm.career}
                    onChange={(event) =>
                      setResumeForm((prev) => ({
                        ...prev,
                        career: event.target.value,
                      }))
                    }
                    placeholder="예: 신입"
                    maxLength={255}
                    disabled={isResumeSaving}
                  />
                  <span className="mypage-resume-char-count">
                    {resumeForm.career.length} / 255
                  </span>
                </label>

                <label>
                  보유 기술
                  <textarea
                    value={resumeForm.skills}
                    onChange={(event) =>
                      setResumeForm((prev) => ({
                        ...prev,
                        skills: event.target.value,
                      }))
                    }
                    placeholder="예: Java, Spring Boot, MySQL, React"
                    maxLength={2000}
                    rows={3}
                    disabled={isResumeSaving}
                  />
                  <span className="mypage-resume-char-count">
                    {resumeForm.skills.length} / 2,000
                  </span>
                </label>

                <label>
                  자격증
                  <textarea
                    value={resumeForm.certificates}
                    onChange={(event) =>
                      setResumeForm((prev) => ({
                        ...prev,
                        certificates: event.target.value,
                      }))
                    }
                    placeholder="보유한 자격증을 입력해 주세요."
                    maxLength={2000}
                    rows={3}
                    disabled={isResumeSaving}
                  />
                  <span className="mypage-resume-char-count">
                    {resumeForm.certificates.length} / 2,000
                  </span>
                </label>

                <label>
                  자기소개
                  <textarea
                    value={resumeForm.introduction}
                    onChange={(event) =>
                      setResumeForm((prev) => ({
                        ...prev,
                        introduction: event.target.value,
                      }))
                    }
                    placeholder="자신을 소개하는 내용을 작성해 주세요."
                    maxLength={5000}
                    rows={6}
                    disabled={isResumeSaving}
                  />
                  <span className="mypage-resume-char-count">
                    {resumeForm.introduction.length} / 5,000
                  </span>
                </label>

                {resumeSaveError && (
                  <p className="mypage-resume-error" role="alert">
                    {resumeSaveError}
                  </p>
                )}

                <div className="mypage-edit-actions">
                  <button
                    type="button"
                    onClick={handleCancelResumeWriting}
                    disabled={isResumeSaving}
                  >
                    취소
                  </button>

                  <button type="submit" disabled={isResumeSaving}>
                    {isResumeSaving
                      ? "저장 중..."
                      : isResumeEditing
                        ? "수정 내용 저장"
                        : "이력서 저장"}
                  </button>
                </div>
              </form>
            )}

          {!resumeLoading && !resumeError && resume && !isResumeEditing && (
            <div className="mypage-profile-details mypage-resume-details">
              <div className="mypage-profile-info">
                <span>이력서 제목</span>
                <strong>{resume.title}</strong>
              </div>

              <div className="mypage-profile-info">
                <span>희망 직무</span>
                <strong>{resume.desiredJob || "미입력"}</strong>
              </div>

              <div className="mypage-profile-info">
                <span>학력</span>
                <strong>{resume.education || "미입력"}</strong>
              </div>

              <div className="mypage-profile-info">
                <span>경력</span>
                <strong>{resume.career || "미입력"}</strong>
              </div>

              <div className="mypage-profile-info mypage-resume-long-text">
                <span>보유 기술</span>
                <strong>{resume.skills || "미입력"}</strong>
              </div>

              <div className="mypage-profile-info mypage-resume-long-text">
                <span>자격증</span>
                <strong>{resume.certificates || "미입력"}</strong>
              </div>

              <div className="mypage-profile-info mypage-resume-long-text">
                <span>자기소개</span>
                <strong>{resume.introduction || "미입력"}</strong>
              </div>

              <div className="mypage-profile-info">
                <span>최종 수정일</span>
                <strong>
                  {new Date(resume.updatedAt).toLocaleDateString("ko-KR")}
                </strong>
              </div>
              {resumeDeleteError && (
                <p className="mypage-resume-error" role="alert">
                  {resumeDeleteError}
                </p>
              )}

              <div className="mypage-edit-actions mypage-resume-actions">
                <button
                  type="button"
                  className="mypage-resume-delete"
                  onClick={() => void handleDeleteResume()}
                  disabled={isResumeDeleting}
                >
                  {isResumeDeleting ? "삭제 중..." : "이력서 삭제"}
                </button>

                <button
                  type="button"
                  className="mypage-resume-edit"
                  onClick={handleStartResumeEditing}
                  disabled={isResumeDeleting}
                >
                  이력서 수정
                </button>
              </div>
            </div>
          )}
        </section>

        <div className="mypage-section-heading">
          <h2>즐겨찾기한 채용공고</h2>
          {!loading && !error && (
            <span className="mypage-count">{favorites.length}개</span>
          )}
        </div>

        {loading && <p>즐겨찾기 목록을 불러오는 중...</p>}
        {!loading && error && <p role="alert">{error}</p>}

        {!loading && !error && favorites.length === 0 && (
          <div className="mypage-empty">
            <p>아직 즐겨찾기한 채용공고가 없어요.</p>
            <Link to="/jobs">채용공고 둘러보기 →</Link>
          </div>
        )}

        {!loading && !error && favorites.length > 0 && (
          <div className="mypage-job-grid">
            {favorites.map((favorite) => (
              <article key={favorite.favoriteId} className="mypage-job-card">
                <button
                  type="button"
                  className="mypage-job-favorite"
                  onClick={() => void handleRemoveFavorite(favorite.jobId)}
                  disabled={deletingJobId !== null}
                  aria-label={`${favorite.title} 즐겨찾기 해제`}
                  title="즐겨찾기 해제"
                >
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="currentColor"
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
                  to={`/jobs/${favorite.jobId}`}
                  state={{ returnTo: "/mypage" }}
                  className="mypage-job-link"
                >
                  <span className="mypage-job-career">
                    {favorite.careerType}
                  </span>

                  <h3>{favorite.title}</h3>
                  <p className="mypage-job-company">{favorite.companyName}</p>
                  <p className="mypage-job-location">{favorite.location}</p>

                  <span className="mypage-job-detail">상세 보기 →</span>
                </Link>
              </article>
            ))}
          </div>
        )}

        <div className="mypage-section-heading">
          <h2>최근 본 채용공고</h2>
          {!userLoading && !userError && (
            <>
              <span className="mypage-count">{recentJobs.length}개</span>

              {recentJobs.length > 0 && (
                <button
                  type="button"
                  className="mypage-recent-clear"
                  onClick={handleClearRecentJobs}
                >
                  전체 삭제
                </button>
              )}
            </>
          )}
        </div>

        {userLoading && <p>최근 본 채용공고를 불러오는 중...</p>}

        {!userLoading && userError && (
          <p role="alert">최근 본 채용공고를 불러오지 못했습니다.</p>
        )}

        {!userLoading && !userError && recentJobs.length === 0 && (
          <div className="mypage-empty">
            <p>아직 최근에 본 채용공고가 없어요.</p>
            <Link to="/jobs">채용공고 둘러보기 →</Link>
          </div>
        )}

        {!userLoading && !userError && recentJobs.length > 0 && (
          <div className="mypage-job-grid">
            {recentJobs.map((recentJob) => (
              <article key={recentJob.jobId} className="mypage-job-card">
                <button
                  type="button"
                  className="mypage-recent-delete"
                  onClick={() => handleRemoveRecentJob(recentJob.jobId)}
                  aria-label={`${recentJob.title} 조회 기록 삭제`}
                  title="조회 기록 삭제"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>

                <Link
                  to={`/jobs/${recentJob.jobId}`}
                  state={{ returnTo: "/mypage" }}
                  className="mypage-job-link"
                >
                  <span className="mypage-job-career">
                    {recentJob.careerType || "경력 정보 없음"}
                  </span>

                  <h3>{recentJob.title}</h3>

                  <p className="mypage-job-company">{recentJob.companyName}</p>

                  <p className="mypage-job-location">
                    {recentJob.location || "지역 정보 없음"}
                  </p>

                  <span className="mypage-job-detail">상세 보기 →</span>
                </Link>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
