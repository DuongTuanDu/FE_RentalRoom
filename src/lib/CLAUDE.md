# lib

Hạ tầng phiên đăng nhập + HTTP. Nghiệp vụ auth tổng thể xem CLAUDE.md gốc; đây là chi tiết từng file.

| File | Việc |
| --- | --- |
| `api-client.ts` | 2 axios instance (`jsonInstance` – default export; `formDataInstance` – tự chọn khi `data instanceof FormData`), baseURL `VITE_APP_API_URl`, timeout 100s, `withCredentials`. Request interceptor gắn `Authorization: Bearer <cookie>`. Response interceptor: 401 → `refreshAccessToken()` (dùng chung 1 promise) → retry 1 lần (`_retry`). Export `baseQuery` (adapter cho RTK Query; lỗi trả `{status, message}`, không có response → status `"FETCH_ERROR"`), `registerAuthHandlers`, `refreshAccessToken`, `isSessionExpiredError` |
| `token.ts` | Cookie `accessToken` (js-cookie): `getAccessToken/setAccessToken/removeAccessToken`; hạn cookie = `exp` của JWT, fallback 1 giờ; `secure` khi https |
| `auth-session.ts` | `performLogout`, `initAuthSession`, `bootstrapAuth` |
| `utils.ts` | `cn()` (clsx + tailwind-merge) |

## Luồng

- `main.tsx` gọi `initAuthSession()` → đăng ký 3 callback vào api-client (`isLoggedIn` = `auth.isAuthenticated`, `onTokenRefreshed` → `setAccessToken`, `onAuthFailure` → `performLogout({callServer:false})`). Lý do: api-client không import store (tránh vòng import), còn `auth-session.ts` thì import store/service.
- `bootstrapAuth` (PersistGate `onBeforeLift`): nếu Redux nhớ đã login: có cookie → đồng bộ vào state; không có → refresh; chỉ `setLogout` khi refresh lỗi 401/403 (lỗi mạng/5xx giữ phiên).
- Service RTK Query dùng `baseQuery` này làm `baseQuery` của `createApi`.

## Lưu ý

- Interceptor chỉ refresh khi 401 **và** Redux `isAuthenticated`; bỏ qua URL chứa `/auth/login|refresh-token|logout`.
- Response refresh dùng `access_token` (snake_case).
- `API_URL` trong `api-client.ts` được bỏ `/` cuối: `refreshAccessToken` nối chuỗi thủ công (`${API_URL}/auth/refresh-token`), nếu `.env` có `/` cuối sẽ ra `//auth/refresh-token` → 404 (axios instance thì tự gộp baseURL nên không bị).
- `performLogout` hiện `window.location.replace(config.homePath)` tức về `/` (CLAUDE.md gốc ghi `/auth/login`, code thực tế là trang chủ). Có cờ `isLoggingOut` chống gọi lặp.
- `store.dispatch` được ép `as any` khi dispatch thunk RTK vì store khai báo `getDefaultMiddleware: any`.
