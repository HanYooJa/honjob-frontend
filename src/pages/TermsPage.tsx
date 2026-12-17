import { Link, useSearchParams } from "react-router";
import "./LegalPage.css";

export default function TermsPage() {
  const [searchParams] = useSearchParams();
  const fromSignUp = searchParams.get("from") === "signup";

  return (
    <div className="legal-page">
      {fromSignUp ? (
        <button
          type="button"
          className="legal-back-link"
          onClick={() => window.close()}
        >
          ← 회원가입으로 돌아가기
        </button>
      ) : (
        <Link to="/" className="legal-back-link">
          ← 메인으로 돌아가기
        </Link>
      )}

      <article className="legal-card">
        <h1>서비스 이용약관</h1>

        <p className="legal-description">시행일: 2026년 12월 17일</p>

        <section className="legal-section">
          <h2>제1조 (목적)</h2>
          <p>
            본 약관은 HonJob이 제공하는 서비스의 이용 조건 및 절차와 운영자와
            이용자 간의 권리 및 의무를 규정하는 것을 목적으로 합니다.
          </p>
        </section>

        <section className="legal-section">
          <h2>제2조 (서비스의 제공)</h2>
          <p>
            HonJob은 취업 준비를 지원하기 위한 비영리 개인 개발 프로젝트로
            다음과 같은 기능을 제공합니다.
          </p>
          <ul>
            <li>채용공고 검색 및 상세 정보 조회</li>
            <li>위치 기반 출퇴근 시간 조회</li>
            <li>청년정책 정보 제공</li>
            <li>AI 채팅 및 맞춤형 취업 정보 추천</li>
            <li>이력서, 즐겨찾기 및 검색 기록 관리</li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>제3조 (회원가입 및 계정 관리)</h2>
          <p>
            이용자는 필수 약관에 동의하고 회원가입에 필요한 정보를 입력하여
            서비스를 이용할 수 있습니다.
          </p>
          <p>
            이용자는 자신의 계정과 비밀번호를 안전하게 관리해야 하며 타인의
            계정을 무단으로 이용해서는 안 됩니다.
          </p>
        </section>

        <section className="legal-section">
          <h2>제4조 (이용자의 의무)</h2>
          <p>이용자는 다음 행위를 해서는 안 됩니다.</p>
          <ul>
            <li>타인의 개인정보 또는 계정을 무단으로 이용하는 행위</li>
            <li>허위 정보를 등록하거나 타인을 사칭하는 행위</li>
            <li>서비스의 정상적인 운영을 방해하는 행위</li>
            <li>자동화된 과도한 요청 및 외부 API의 악용</li>
            <li>관련 법령을 위반하는 행위</li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>제5조 (채용공고 및 정책 정보)</h2>
          <p>
            서비스에서 제공하는 채용공고 및 청년정책 정보는 외부 정보 제공처의
            자료를 기반으로 합니다.
          </p>
          <p>
            채용 조건, 모집 기간 및 정책 지원 자격 등은 변경될 수 있으므로 실제
            지원 전 해당 기관의 공식 공고를 확인해야 합니다.
          </p>
        </section>

        <section className="legal-section">
          <h2>제6조 (AI 추천 및 출퇴근 시간 정보)</h2>
          <p>
            AI 채팅과 맞춤 추천 결과는 이용자의 취업 준비를 지원하기 위한 참고
            정보이며, 취업이나 채용 결과를 보장하지 않습니다.
          </p>
          <p>
            출퇴근 시간은 외부 교통 API를 기반으로 산출되며 실제 교통 상황에
            따라 달라질 수 있습니다.
          </p>
        </section>

        <section className="legal-section">
          <h2>제7조 (개인정보 보호)</h2>
          <p>
            이용자의 개인정보 처리에 관한 사항은{" "}
            <Link to="/privacy">개인정보처리방침</Link>에 따릅니다.
          </p>
        </section>

        <section className="legal-section">
          <h2>제8조 (서비스 변경 및 중단)</h2>
          <p>
            서비스는 시스템 점검, 외부 API 이용 제한, 서버 장애 또는 프로젝트
            운영 상황에 따라 변경되거나 일시적으로 중단될 수 있습니다.
          </p>
          <p>
            서비스의 중요한 변경이나 종료가 예정된 경우 가능한 범위에서
            이용자에게 안내합니다.
          </p>
        </section>

        <section className="legal-section">
          <h2>제9조 (회원탈퇴)</h2>
          <p>이용자는 마이페이지를 통해 회원탈퇴를 요청할 수 있습니다.</p>
          <p>회원탈퇴에 따른 개인정보 처리는 개인정보처리방침에 따릅니다.</p>
        </section>

        <section className="legal-section">
          <h2>제10조 (책임의 범위)</h2>
          <p>
            HonJob은 제공되는 정보의 정확성과 안정적인 서비스 운영을 위해
            노력합니다.
          </p>
          <p>
            외부 정보의 변경, AI 추천 결과의 오류 및 서비스 이용과 관련된 책임은
            관련 법령에 따릅니다.
          </p>
        </section>

        <section className="legal-section">
          <h2>제11조 (약관의 변경)</h2>
          <p>
            서비스 기능 또는 운영 정책이 변경되는 경우 본 약관을 개정할 수
            있으며, 변경 사항은 관련 법령에 따라 안내합니다.
          </p>
        </section>
      </article>
    </div>
  );
}
