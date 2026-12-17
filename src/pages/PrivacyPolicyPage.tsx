import { Link, useSearchParams } from "react-router";
import "./LegalPage.css";

export default function PrivacyPolicyPage() {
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
        <h1>개인정보처리방침</h1>

        <p className="legal-description">시행일: 2026년 12월 17일</p>

        <section className="legal-section">
          <h2>1. 개인정보의 처리 목적</h2>
          <p>
            HonJob은 위치 기반 채용공고 검색, 출퇴근 시간 조회, 청년정책 정보
            제공, 자연어 기반 검색 및 맞춤형 채용공고 추천 기능을 제공하는 개인
            개발 프로젝트입니다.
          </p>
          <p>
            회원 관리, 본인 인증, 비밀번호 재설정 및 맞춤형 취업 정보 제공을
            목적으로 개인정보를 처리합니다.
          </p>
        </section>

        <section className="legal-section">
          <h2>2. 수집하는 개인정보 항목</h2>
          <ul>
            <li>일반 회원가입: 이름, 이메일, 비밀번호</li>
            <li>소셜 로그인: 제공자 식별 정보, 이메일, 이름</li>
            <li>
              추가 회원정보: 전화번호, 거주 지역, 출발지, 희망 직무 및 최대
              출퇴근 희망 시간
            </li>
            <li>이력서 정보: 학력, 경력, 기술, 자격증 및 자기소개</li>
            <li>
              서비스 이용 정보: 검색 기록, 즐겨찾기, 약관 동의 정보 및 AI 채팅
              입력 내용
            </li>
          </ul>
          <p>
            추가 회원정보와 이력서 정보는 사용자가 해당 기능을 이용하는 과정에서
            제공할 수 있습니다.
          </p>
        </section>

        <section className="legal-section">
          <h2>3. 개인정보의 이용 목적</h2>
          <ul>
            <li>회원가입, 로그인 및 회원정보 관리</li>
            <li>비밀번호 재설정 이메일 발송</li>
            <li>위치 기반 채용공고 및 출퇴근 시간 조회</li>
            <li>사용자 맞춤형 채용공고 및 청년정책 추천</li>
            <li>이력서, 즐겨찾기 및 검색 기록 관리</li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>4. 외부 서비스 이용</h2>
          <p>HonJob은 서비스 기능 제공을 위해 다음 외부 서비스를 이용합니다.</p>

          <ul>
            <li>
              Google, 카카오, 네이버: 소셜 로그인 및 회원 식별을 위한 인증 정보
              처리
            </li>
            <li>네이버 지도 API: 출발지 및 지역 주소의 좌표 변환</li>
            <li>
              ODsay API: 이용자의 웹 브라우저에서 출발지와 근무지 좌표를
              전송하여 대중교통 경로 및 예상 이동시간 조회
            </li>
            <li>
              Gmail API: 수신자 이메일 주소 및 비밀번호 재설정 링크를 포함한
              이메일 발송
            </li>
            <li>Render: 웹 서비스 호스팅 및 서비스 요청 처리</li>
            <li>TiDB Cloud: 회원정보 및 서비스 이용 데이터 저장</li>
          </ul>

          <p>
            출퇴근 시간 조회 기능을 이용하는 경우 사용자가 등록한 출발지의
            좌표와 채용공고의 근무지 좌표가 이용자의 웹 브라우저에서 ODsay API로
            직접 전송됩니다. 이 과정에서 이용자의 IP 주소 등 접속 정보가 외부
            서비스에 전달될 수 있으며, 회원 이름, 이메일, 비밀번호 및 HonJob의
            JWT 인증 토큰은 전송하지 않습니다.
          </p>

          <p>
            자연어 기반 채용공고 및 청년정책 검색은 HonJob의 백엔드 서버에서
            질문 유형과 검색 조건을 분석하는 방식으로 처리합니다.
          </p>

          <p>
            맞춤형 채용공고 추천은 희망 직무, 거주 지역, 보유 자격증, 이력서
            정보, 최근 검색 기록 및 즐겨찾기를 기반으로 서버 내부에서 추천
            점수를 계산하는 방식으로 제공됩니다. 출퇴근 시간 조건이 설정된
            경우에는 이용자의 웹 브라우저에서 대중교통 이동시간을 조회하고 해당
            조건을 충족하는 채용공고를 선별합니다.
          </p>

          <p>
            현재 Google Gemini API는 비활성화되어 있으며, 사용자의 질문, 대화
            기록 및 맞춤 추천을 위한 개인정보를 해당 API로 전송하지 않습니다.
          </p>

          <p>
            이용자는 채팅 및 자유 입력 항목에 주민등록번호, 비밀번호 등 서비스
            이용에 불필요한 개인정보나 민감정보를 입력하지 않도록 주의해 주세요.
          </p>
        </section>

        <section className="legal-section">
          <h2>4-1. 개인정보의 국외 이전</h2>
          <p>
            HonJob은 서비스 운영 및 데이터 저장을 위해 싱가포르에 위치한 서버를
            이용합니다.
          </p>

          <ul>
            <li>이전 국가: 싱가포르</li>
            <li>이전받는 서비스: Render, TiDB Cloud(AWS)</li>
            <li>
              이전 항목: 회원정보, 이력서 정보, 검색 기록, 즐겨찾기 및 서비스
              이용에 필요한 개인정보
            </li>
            <li>이전 목적: 서비스 운영, 데이터 저장 및 관리</li>
            <li>
              이전 시기 및 방법: 서비스 이용 시 네트워크를 통한 데이터 전송
            </li>
          </ul>

          <p>
            이용자는 개인정보 보호 관련 문의처를 통해 국외 이전에 관한 문의 및
            거부 의사를 전달할 수 있습니다. 다만 국외 이전을 거부하는 경우
            서비스 이용이 제한될 수 있습니다.
          </p>
        </section>

        <section className="legal-section">
          <h2>5. Google 사용자 데이터 처리</h2>
          <p>
            Google 소셜 로그인으로 제공받은 사용자 정보는 회원 식별 및 계정 관리
            목적으로 이용합니다.
          </p>
          <p>
            Gmail API는 HonJob 운영자의 발송용 계정을 통해 비밀번호 재설정
            이메일을 전송하는 목적으로 이용합니다. 일반 회원의 Gmail
            받은편지함을 조회하거나 관리하지 않습니다.
          </p>
          <p>
            Google API를 통해 제공받은 정보의 이용 및 전송은{" "}
            <a
              href="https://developers.google.com/terms/api-services-user-data-policy"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google API 서비스 사용자 데이터 정책
            </a>
            의 제한적 사용 요건을 준수하도록 운영합니다.
          </p>
        </section>

        <section className="legal-section">
          <h2>6. 개인정보의 보유 및 파기</h2>

          <p>
            HonJob은 서비스 제공에 필요한 개인정보를 회원탈퇴 또는 개인정보 처리
            목적이 달성될 때까지 보유합니다. 관계 법령에 따라 보존이 필요한
            경우에는 해당 법령에서 정한 기간 동안 보존합니다.
          </p>

          <p>회원탈퇴 시 운영 데이터베이스에 저장된 다음 정보를 삭제합니다.</p>

          <ul>
            <li>회원정보 및 약관 동의 정보</li>
            <li>즐겨찾기 및 검색 기록</li>
            <li>등록한 자격증 및 이력서 정보</li>
            <li>소셜 로그인 연동 정보</li>
            <li>비밀번호 재설정 토큰</li>
          </ul>

          <p>
            전자적 형태로 저장된 개인정보는 데이터베이스에서 삭제하는 방식으로
            파기합니다.
          </p>

          <p>
            외부 서비스에서 처리된 정보 및 백업 데이터는 해당 서비스의 개인정보
            처리 정책과 보유 정책에 따라 별도로 관리될 수 있습니다.
          </p>
        </section>

        <section className="legal-section">
          <h2>7. 개인정보 보호 조치</h2>
          <ul>
            <li>BCrypt를 이용한 비밀번호 단방향 해시 처리</li>
            <li>JWT 기반 인증 및 사용자별 접근 권한 검증</li>
            <li>HTTPS를 통한 운영 환경 통신</li>
            <li>비밀번호 재설정 토큰 해시 저장 및 만료 처리</li>
            <li>서버용 외부 API 인증 정보의 환경변수 관리</li>
            <li>브라우저용 ODsay Web Key의 허용 도메인 설정</li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>8. 이용자의 권리</h2>
          <p>
            이용자는 마이페이지에서 자신의 회원정보를 조회하거나 수정할 수
            있으며, 회원탈퇴를 요청할 수 있습니다.
          </p>
        </section>

        <section className="legal-section">
          <h2>9. 개인정보 보호 관련 문의</h2>
          <p>
            이용자는 개인정보의 열람, 정정, 삭제 및 처리 정지와 관련하여 HonJob
            운영자에게 문의할 수 있습니다.
          </p>
          <ul>
            <li>개인정보 보호 담당자: HonJob 운영자</li>
            <li>
              문의 이메일:{" "}
              <a href="mailto:hyj6347@gmail.com">hyj6347@gmail.com</a>
            </li>
          </ul>
        </section>
      </article>
    </div>
  );
}
