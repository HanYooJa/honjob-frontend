function decodeToken(token: string) {
  try {
    const payload = token.split(".")[1];

    if (!payload) {
      return null;
    }

    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");

    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

export function isTokenExpired(token: string): boolean {
  const decoded = decodeToken(token);

  if (!decoded || typeof decoded.exp !== "number") {
    return true;
  }

  return Date.now() >= decoded.exp * 1000;
}

export function getUserIdFromToken(token: string): number | null {
  const decoded = decodeToken(token);

  if (!decoded || typeof decoded.sub !== "string") {
    return null;
  }

  if (!/^\d+$/.test(decoded.sub)) {
    return null;
  }

  const userId = Number(decoded.sub);

  if (!Number.isSafeInteger(userId) || userId <= 0) {
    return null;
  }

  return userId;
}
