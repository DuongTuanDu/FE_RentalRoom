import config from "@/config/config";
import { getAccessToken } from "@/lib/token";
import {
  isSessionExpiredError,
  refreshAccessToken,
  registerAuthHandlers,
} from "@/lib/api-client";
import { persistor, store } from "@/store/store";
import { authApi } from "@/services/auth/auth.service";
import { setAccessToken, setLogout } from "@/services/auth/auth.slice";

let isLoggingOut = false;

/**
 * Đăng xuất: xoá phiên (cookie + Redux), flush persist rồi chuyển hẳn về trang login.
 * Dùng hard redirect để dọn luôn cache RTK Query của user cũ.
 */
export const performLogout = async ({ callServer = true } = {}) => {
  if (isLoggingOut) return;
  isLoggingOut = true;

  if (callServer) {
    try {
      // Backend xoá cookie refresh_token (httpOnly, JS không tự xoá được)
      // store.dispatch mất kiểu thunk vì store khai báo getDefaultMiddleware: any
      await (store.dispatch as any)(authApi.endpoints.logout.initiate()).unwrap();
    } catch {
      // Vẫn đăng xuất phía FE dù server lỗi
    }
  }

  store.dispatch(setLogout());
  await persistor.flush();
  window.location.replace(config.loginPath);
};

/** Đăng ký callback cho api-client (gọi 1 lần khi khởi động app) */
export const initAuthSession = () => {
  registerAuthHandlers({
    isLoggedIn: () => store.getState().auth.isAuthenticated,
    onTokenRefreshed: (accessToken) => store.dispatch(setAccessToken(accessToken)),
    // Refresh thất bại = phiên không thể khôi phục, server đã không còn refresh token
    onAuthFailure: () => void performLogout({ callServer: false }),
  });
};

/**
 * Chạy sau khi redux-persist rehydrate, trước khi render app.
 * Redux nhớ "đã đăng nhập" nhưng cookie access token (1 giờ) có thể đã hết hạn
 * -> thử refresh bằng cookie refresh_token (7 ngày), không được thì xoá phiên.
 */
export const bootstrapAuth = async () => {
  if (!store.getState().auth.isAuthenticated) return;

  const accessToken = getAccessToken();
  if (accessToken) {
    store.dispatch(setAccessToken(accessToken));
    return;
  }

  try {
    await refreshAccessToken();
  } catch (error) {
    // Chỉ xoá phiên khi refresh token thật sự không còn hiệu lực (401/403).
    // Lỗi mạng/5xx: giữ phiên, request sau sẽ tự refresh lại.
    if (isSessionExpiredError(error)) {
      store.dispatch(setLogout());
    }
  }
};
