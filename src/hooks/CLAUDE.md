# hooks

Hook dùng chung. Không có test.

| File | Việc | Ghi chú |
| --- | --- | --- |
| `useAuth.ts` | Export `useAuth()` → `{isLoggedIn, role, hasRole(allowed)}` và `getHomePathByRole(role)` | `isLoggedIn = isAuthenticated && accessToken` (Redux `auth`); `hasRole` nhận string hoặc mảng. Dùng bởi `RequireRole`, `GuestRoute`. admin → `/admin/dashboard`, landlord/staff → `/landlord/dashboard`, còn lại `/` |
| `useNotification.ts` | `useNotifications()` (list, unread/read, `markAsRead`, `isNotificationRead`, `refetch`…) và `useUnreadCount()` | Resident gọi `getMyNotificationsResident` (cờ `isRead`); landlord/staff gọi `getMyNotifications` (đã đọc = `readBy[].accountId === userId`); query còn lại bị `skipToken`. Cache được `socket.middleware` cập nhật realtime. Dùng ở `NotificationDropdown`, Header |
| `useManageTheme.ts` | Bật class `theme-manage`/`dark` lên `<html>`, trả `{isDark, toggle}` | Chỉ LayoutAdmin/LayoutLandlord; lưu localStorage `manage-theme` |
| `useViewedPosts.ts` | Lịch sử bài đăng đã xem (localStorage `viewedPosts`, tối đa 12, mới nhất đầu) | Dùng ở `pages/PostPage` |
| `useFormatPrice.ts` | Trả hàm format VND (`Intl` `vi-VN`) | Trả `""` nếu null/NaN |
| `useFormatDate.ts` / `useFormatDateNoHours.ts` | Trả hàm format ngày `vi-VN` có / không giờ | Trả `""` nếu rỗng |
| `use-mobile.ts` | Hook breakpoint mobile | shadcn sidebar dùng |
| `login/useValidateLoginForm.hook.ts`, `register/useValidateRegisterForm.hook.ts`, `setting/useValidateChangePasswordForm.hook.ts` | Validate form tương ứng | `pages/Auth`, `pages/SettingLandlord` |

## Lưu ý

- `useFormat*` thực chất là hàm thuần bọc `useCallback`; vẫn phải gọi ở top-level component như hook.
- Hook gọi API theo feature đến từ `services/<feature>` (RTK Query), không nằm ở đây; `useNotifications` là ngoại lệ vì gộp logic theo role.
