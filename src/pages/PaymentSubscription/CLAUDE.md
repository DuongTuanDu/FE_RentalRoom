# pages/PaymentSubscription

Trang kết quả thanh toán gói dịch vụ qua VNPay (return URL). Route `/landlord/payment-success` (`landlord.route.tsx`, lazyLoad). Không phải trang mua gói (mua nằm ở `ServiceManageLandlord`, lịch sử ở `HistorySubscription`).

## File

| File | Việc |
| --- | --- |
| `index.tsx` | re-export `PaymentSuccess` |
| `PaymentSuccess.tsx` | Đọc query `vnp_*` từ URL, gọi backend xác nhận, hiển thị thành công/thất bại + chi tiết gói |

## Luồng

1. VNPay redirect về trang kèm `vnp_ResponseCode`, `vnp_Amount`, `vnp_OrderInfo`, `vnp_TransactionNo`, `vnp_TxnRef`...
2. Gom toàn bộ query thành `paramsObject` → `useHandleVNPayReturnQuery({params})` (skip nếu không có `vnp_ResponseCode`).
3. `useEffect` xử lý: `paymentResult.success && data` → `setSubscriptionDetails(data.subscription)`, toast, xóa `localStorage.pendingSubscription`; lỗi → `handlePaymentError(code)` map mã VNPay (`24`, `09`, `10`, `11`...) sang thông báo tiếng Việt.
4. Không có `vnp_ResponseCode`: đọc `localStorage.pendingSubscription` để hiện "đang chờ thanh toán"; không có thì báo "không tìm thấy thông tin".
5. Nút: "Chọn gói khác" → `/landlord/package-services`; "Lịch sử" → `/landlord/history-subscription`.

## Service

- `services/package-services/package-subscription.service.ts`: `handleVNPayReturn` (GET `/subscriptions/return`, không providesTags/invalidatesTags). Type `ISubscription` ở `types/package-subscription.ts`.
- Không dùng `<Permission>`.

## Lưu ý

- Là query GET nên chạy lại khi refresh trang; backend nên idempotent.
- `useEffect` thiếu `handlePaymentError` trong deps.
- `localStorage.pendingSubscription` chỉ được đọc/xóa ở file này, không thấy chỗ nào set trong `src/` (nhánh "đang chờ thanh toán" gần như không xảy ra).
- Mua gói redirect `window.location.href = paymentUrl` ở `ServiceManageLandlord.tsx` (`buySubscription`).
