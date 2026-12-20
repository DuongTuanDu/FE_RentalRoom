import axios, {
  AxiosError,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
  type Method,
} from "axios";
import { getAccessToken, setAccessToken } from "@/lib/token";

// Bỏ "/" cuối để `${API_URL}/auth/...` không thành "//auth/..." (404)
const API_URL = String(import.meta.env.VITE_APP_API_URl ?? "").replace(/\/+$/, "");
const TIMEOUT = 100000;

// Các endpoint không được tự refresh khi gặp 401 (tránh vòng lặp / sai mật khẩu)
const NO_REFRESH_URLS = ["/auth/login", "/auth/refresh-token", "/auth/logout"];

const shouldSkipRefresh = (url?: string) =>
  typeof url === "string" && NO_REFRESH_URLS.some((u) => url.includes(u));

/**
 * api-client không import store (tránh circular import), nên store đăng ký
 * các callback này khi khởi tạo.
 */
type AuthHandlers = {
  /** Redux đang ở trạng thái đã đăng nhập? */
  isLoggedIn?: () => boolean;
  /** Đã refresh xong, cần đồng bộ access token mới vào Redux */
  onTokenRefreshed?: (accessToken: string) => void;
  /** Không thể khôi phục phiên đăng nhập -> logout */
  onAuthFailure?: () => void;
};

let authHandlers: AuthHandlers = {};

export const registerAuthHandlers = (handlers: AuthHandlers) => {
  authHandlers = handlers;
};

/**
 * Refresh lỗi do phiên không còn hiệu lực (401/403) -> phải đăng nhập lại.
 * Lỗi mạng / 5xx chỉ là sự cố tạm thời, không được coi là hết phiên.
 */
export const isSessionExpiredError = (error: unknown) => {
  const status = (error as AxiosError)?.response?.status;
  return status === 401 || status === 403;
};

let refreshPromise: Promise<string> | null = null;

/**
 * Gọi POST /auth/refresh-token. Refresh token nằm trong cookie httpOnly nên chỉ
 * cần withCredentials. Nhiều request lỗi cùng lúc dùng chung 1 lần refresh.
 */
export const refreshAccessToken = (): Promise<string> => {
  refreshPromise ??= axios
    .post(`${API_URL}/auth/refresh-token`, undefined, {
      withCredentials: true,
      timeout: TIMEOUT,
    })
    .then(({ data }) => {
      const accessToken: string | undefined = data?.access_token;
      if (!accessToken) throw new Error("Refresh token response is invalid");
      setAccessToken(accessToken);
      authHandlers.onTokenRefreshed?.(accessToken);
      return accessToken;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
};

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

const createAxiosInstance = ({ json }: { json: boolean }) => {
  const instance = axios.create({
    baseURL: API_URL,
    timeout: TIMEOUT,
    // Bắt buộc để cookie refresh_token được lưu (login) và gửi kèm (refresh)
    withCredentials: true,
    headers: {
      Accept: "application/json",
      // FormData: để axios tự set multipart + boundary
      ...(json ? { "Content-Type": "application/json" } : {}),
    },
  });

  instance.interceptors.request.use((config) => {
    const accessToken = getAccessToken();
    if (accessToken) {
      config.headers["Authorization"] = `Bearer ${accessToken}`;
    }
    return config;
  });

  instance.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const original = error.config as RetriableConfig | undefined;

      if (
        error.response?.status === 401 &&
        original &&
        !original._retry &&
        !shouldSkipRefresh(original.url) &&
        authHandlers.isLoggedIn?.()
      ) {
        original._retry = true;
        try {
          const accessToken = await refreshAccessToken();
          original.headers["Authorization"] = `Bearer ${accessToken}`;
          return instance(original);
        } catch (refreshError) {
          if (isSessionExpiredError(refreshError)) {
            authHandlers.onAuthFailure?.();
          }
          return Promise.reject(error);
        }
      }

      if (error.response) {
        console.error(
          "Response error:",
          error.response.status,
          error.response.data
        );
      } else if (error.request) {
        console.error("Request error:", error.request);
      } else {
        console.error("Error:", error.message);
      }
      return Promise.reject(error);
    }
  );

  return instance;
};

const jsonInstance = createAxiosInstance({ json: true });
const formDataInstance = createAxiosInstance({ json: false });

type BaseQueryArgs = {
  url: string;
  method?: Method;
  data?: unknown;
  params?: Record<string, any>;
  config?: AxiosRequestConfig;
  responseType?: AxiosRequestConfig["responseType"];
};

type BaseQueryResult<T = any> =
  | { data: T }
  | { error: { status: number | string; message: any } };

export const baseQuery = async <T = any>({
  url,
  method = "GET",
  data,
  params,
  config = {},
  responseType,
}: BaseQueryArgs): Promise<BaseQueryResult<T>> => {
  try {
    const instance = data instanceof FormData ? formDataInstance : jsonInstance;

    const response = await instance({
      url,
      method,
      data,
      params,
      responseType,
      ...config,
    });

    return { data: response.data as T };
  } catch (error) {
    const err = error as AxiosError;
    return {
      error: {
        status: err.response ? err.response.status! : "FETCH_ERROR",
        message: err.response ? err.response.data : err.message,
      },
    };
  }
};

export default jsonInstance;
