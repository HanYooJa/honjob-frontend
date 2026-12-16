export function validatePassword(password: string): string {
  if (!password) {
    return "비밀번호를 입력해 주세요.";
  }

  if (password.length < 8) {
    return "비밀번호는 8자 이상이어야 합니다.";
  }

  if (!/[a-zA-Z]/.test(password)) {
    return "비밀번호에 영문을 포함해 주세요.";
  }

  if (!/[0-9]/.test(password)) {
    return "비밀번호에 숫자를 포함해 주세요.";
  }

  if (!/[\p{P}\p{S}]/u.test(password)) {
    return "비밀번호에 특수문자를 포함해 주세요.";
  }

  if (/[\s\p{Z}]/u.test(password)) {
    return "비밀번호에는 공백을 사용할 수 없습니다.";
  }

  if (new TextEncoder().encode(password).length > 72) {
    return "비밀번호는 72바이트를 초과할 수 없습니다.";
  }

  return "";
}
