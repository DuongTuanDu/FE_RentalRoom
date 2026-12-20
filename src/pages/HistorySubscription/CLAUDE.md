# pages/HistorySubscription

Lịch sử gói đăng ký (subscription) của chủ trọ + gia hạn/hủy gói. Route `/landlord/history-subscription` (lazyLoad). Mua gói mới nằm ở `PaymentSubscription`. Chỉ có `HistorySubscription.tsx` + `index.tsx`, không có `components/`.

## Luồng/state

- `useGetMySubscriptionsQuery()` lấy toàn bộ lịch sử; lọc và phân trang **phía client**: `statusFilter` (`all|active|upcoming|expired|cancelled`), `currentPage`, `pageLimit` (20).
- `renewDialogOpen` / `cancelDialogOpen` + `subscriptionToCancel`.
- Gia hạn: `renewSubscription` → nhận `paymentUrl` → `window.location.href` (chuyển sang VNPay). Server báo lỗi khi gói còn >30 ngày, là gói dùng thử, hoặc đã có yêu cầu gia hạn (toast theo message). Trang tự suy ra gói `upcoming` được tạo từ gói active qua `renewedFrom`.
- Hủy: `cancelSubscription(id)`; nội dung xác nhận khác nhau cho gói `upcoming`.

## Service

- `services/package-services/package-subscription.service.ts` (`packageSubscriptionApi`): `GET /subscriptions/history`, `POST /subscriptions/renew`, `PATCH /subscriptions/cancel/:id`. Type `ISubscription`.
- Không dùng `<Permission>`.
- Dark mode: hàng/badge theo trạng thái dùng nền trong suốt `dark:bg-<màu>-500/10..15` + chữ `dark:text-<màu>-300`; không để `hover:bg-slate-50` trần (sẽ thành nền xám sáng).
