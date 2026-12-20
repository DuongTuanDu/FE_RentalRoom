# utils

Tiện ích nhỏ. (Các folder liên quan có CLAUDE.md riêng: `../helpers`, `../constants`, `../config`, `../locales`; `cn()` ở `../lib/utils.ts`.)

| File | Việc | Dùng ở |
| --- | --- | --- |
| `lazyLoad.tsx` | `lazyLoad(() => import(...))` → trả element `<Suspense fallback=spinner toàn màn hình><LazyComponent/></Suspense>`; component phải `export default` | `routes/private/*.route.tsx`, `routes/common/home.route.tsx` |
| `subscriptionError.ts` | `getSubscriptionError(err)`: đọc `code` lỗi gói dịch vụ (backend `checkSubscription`, 403) ở `err.message.code` (baseQuery) hoặc `err.data.code` → `{code, title, message (từ server), actionLabel, actionPath}`; không có code → `null` (nơi gọi hiện `toText` như cũ). `NO_SUBSCRIPTION`/`SUBSCRIPTION_EXPIRED` → `/landlord/package-services`, `SUBSCRIPTION_INACTIVE` → `/landlord/history-subscription` | `SetupWizardLandlord` |
| `errors.ts` | `toText(input, fallback = "Đã xảy ra lỗi.")`: chuẩn hóa mọi dạng lỗi (string, `Error`, `{message}` lồng nhau, RTK `{data:{message}}`, `{error}`) thành chuỗi hiển thị | Các page khi `toast.error(toText(err))` (~4 file) |

## Lưu ý

- `lazyLoad` tạo `lazy()` mới mỗi lần gọi (gọi trong JSX route nên chỉ chạy khi định nghĩa route, không phải mỗi render); đừng gọi trong component.
- `baseQuery` (`lib/api-client.ts`) trả lỗi `{status, message}` nên `toText` đọc được qua nhánh `message`.
- Format giá/ngày hiển thị nằm ở `hooks/useFormat*`, không phải ở đây.
