import Cookies from "js-cookie";

const ACCESS_TOKEN_KEY = "accessToken";
// Fallback khi không đọc được `exp` trong JWT: access token sống 1 giờ
const FALLBACK_EXPIRES_IN_DAYS = 1 / 24;

/** Lấy thời điểm hết hạn (ms) từ claim `exp` của JWT, null nếu không đọc được */
const getTokenExpiry = (token: string): number | null => {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    const { exp } = JSON.parse(json);
    return typeof exp === "number" ? exp * 1000 : null;
  } catch {
    return null;
  }
};

export const getAccessToken = () => Cookies.get(ACCESS_TOKEN_KEY);

/** Lưu access token vào cookie, hết hạn đúng lúc JWT hết hạn */
export const setAccessToken = (token: string) => {
  const expiry = getTokenExpiry(token);
  Cookies.set(ACCESS_TOKEN_KEY, token, {
    expires: expiry ? new Date(expiry) : FALLBACK_EXPIRES_IN_DAYS,
    sameSite: "lax",
    secure: window.location.protocol === "https:",
  });
};

export const removeAccessToken = () => {
  Cookies.remove(ACCESS_TOKEN_KEY);
};
