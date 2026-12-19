# pages/ServiceManageLandlord

Landlord xem và mua/kích hoạt gói dịch vụ (gói bán cho chủ trọ, giới hạn số phòng + số ngày). Route `/landlord/package-services` (lazyLoad). Không có `components/`.

| File | Việc |
| --- | --- |
| `index.tsx` | Re-export |
| `ServiceManageLandlord.tsx` | Danh sách gói: gói dùng thử (price = 0) + gói trả phí (price > 0), modal xác nhận mua/dùng thử, dialog xác nhận rủi ro |

## Luồng/state
- `trialPackage` = gói price===0, `paidPackages` = price>0, từ `useGetPackageServicesQuery`.
- `hasUsedTrial` / `hasPaid` tính trong `useEffect` từ `useGetMySubscriptionsQuery` (`isTrial`); thẻ dùng thử chỉ hiện khi chưa dùng thử và chưa mua gói nào.
- Dùng thử: `useStartTrialSubscriptionMutation` → toast + `window.location.reload()`.
- Mua: `useBuySubscriptionMutation`; nếu response có `data.paymentUrl` thì `window.location.href` sang cổng thanh toán (VNPay), ngược lại kích hoạt ngay + reload.

## Service/type
- `services/package-services/package-services.service.ts` (`GET /admin/packages`) và `package-subscription.service.ts` (`/subscriptions/history`, `/start-trial`, `/buy`). Type `types/package-services.ts`.
- Lịch sử/thanh toán chi tiết ở `PaymentSubscription`, `HistorySubscription`. Admin CRUD gói ở `pages/ServiceManagement`. Không dùng `<Permission>`.
