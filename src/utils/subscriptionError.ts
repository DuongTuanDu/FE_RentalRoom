/**
 * Lỗi gói dịch vụ do backend (middleware checkSubscription) trả về: 403 + `code`.
 * Dựa vào `code` để hiển thị, không so khớp chuỗi message.
 */
export type SubscriptionErrorCode =
  | "NO_SUBSCRIPTION"
  | "SUBSCRIPTION_EXPIRED"
  | "SUBSCRIPTION_INACTIVE";

export interface SubscriptionErrorInfo {
  code: SubscriptionErrorCode;
  title: string;
  /** Message từ server (fallback: câu mặc định theo code) */
  message: string;
  actionLabel: string;
  actionPath: string;
}

const PACKAGE_PATH = "/landlord/package-services";
const HISTORY_PATH = "/landlord/history-subscription";

const BY_CODE: Record<SubscriptionErrorCode, Omit<SubscriptionErrorInfo, "code" | "message"> & { fallback: string }> = {
  NO_SUBSCRIPTION: {
    title: "Bạn chưa có gói dịch vụ",
    fallback: "Vui lòng đăng ký hoặc dùng thử gói dịch vụ để tiếp tục.",
    actionLabel: "Đăng ký hoặc dùng thử gói",
    actionPath: PACKAGE_PATH,
  },
  SUBSCRIPTION_EXPIRED: {
    title: "Gói dịch vụ đã hết hạn",
    fallback: "Vui lòng mua gói mới để tiếp tục.",
    actionLabel: "Mua gói mới",
    actionPath: PACKAGE_PATH,
  },
  SUBSCRIPTION_INACTIVE: {
    title: "Gói dịch vụ chưa hoạt động",
    fallback: "Vui lòng kiểm tra trạng thái gói dịch vụ để tiếp tục.",
    actionLabel: "Xem lịch sử gói",
    actionPath: HISTORY_PATH,
  },
};

/**
 * Đọc lỗi gói dịch vụ từ lỗi RTK Query.
 * baseQuery (lib/api-client) trả `{ status, message: response.data }` nên code nằm ở
 * `error.message.code`; vẫn đọc thêm `error.data.code` cho dạng lỗi chuẩn của RTK Query.
 * Không có code hợp lệ -> null (nơi gọi tự hiển thị message server như cũ).
 */
export function getSubscriptionError(error: unknown): SubscriptionErrorInfo | null {
  const err = error as any;
  const body = err?.data ?? err?.message;
  const code = body?.code as SubscriptionErrorCode | undefined;
  if (!code || !(code in BY_CODE)) return null;
  const { fallback, ...rest } = BY_CODE[code];
  const message = typeof body?.message === "string" && body.message ? body.message : fallback;
  return { code, message, ...rest };
}
