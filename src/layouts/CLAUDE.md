# layouts

Khung giao diện (shell) bọc các page qua `<Outlet />`. Gắn ở `routes/index.tsx` và `routes/private/index.tsx`.

## Thành phần

| File | Việc | Dùng cho |
| --- | --- | --- |
| `LayoutUser.tsx` | `header/Header` + `<Outlet/>` + `footer/Footer` + `ScrollToTop` (content có `mt-16` do header cố định) | Trang chủ, `/posts`, resident |
| `LayoutAboutUs.tsx` | Khung trống + `ScrollToTop`, không header/footer | `/auth/*`, `/about-us` |
| `LayoutLandlord.tsx` | `SidebarProvider` + `SiderLandlord` + header (toggle theme, nút bóng đèn "Xem hướng dẫn" mở `components/onboarding/OnboardingModal`, `NotificationDropdown`, nút "Gói Dịch Vụ" → `/landlord/package-services`) + footer. Hướng dẫn tự mở 1 lần/phiên (sessionStorage `rental_onboarding_shown`) trừ khi localStorage `rental_onboarding_hide` = `true` | `/landlord/*` |
| `LayoutAdmin.tsx` | Như trên với `SiderAdmin`; ô tìm kiếm ở header chỉ là UI (chưa có logic), không có thông báo | `/admin/*` |
| `SiderLandlord.tsx` | Menu landlord/staff (nhóm + submenu), đăng xuất → `performLogout()`; `filterMenuItems` lọc menu theo cờ `staffAccess` khi role = staff | LayoutLandlord |
| `SiderAdmin.tsx` | Menu admin (path hardcode `/admin/...`), đăng xuất → `performLogout()` | LayoutAdmin |
| `SidebarSubmenuPopover.tsx` | Popover submenu khi sidebar thu gọn (`useSubmenuPopoverGroup`); icon cha tự `isActive` khi có mục con đang active | SiderLandlord |
| `NotificationDropdown.tsx` | Chuông thông báo, dùng `hooks/useNotification` (realtime do `middleware/socket.middleware.ts` cập nhật cache) | LayoutLandlord |
| `Permission.tsx` | `<Permission permission="module:action">`: landlord luôn thấy; staff xem `staffPermissions.includes(key)`; role khác ẩn | Nút/khối trong page landlord |
| `header/Header.tsx` | Header trang public/resident: menu, thông báo, user menu, đăng xuất `performLogout()` | LayoutUser |
| `footer/Footer.tsx`, `logo/LogoHeader.tsx` | Footer, logo | LayoutUser / header |
| `manage-theme.css` | CSS biến màu theme "quản lý" (class `theme-manage` trên `<html>`) | `hooks/useManageTheme` |

## Lưu ý đã xác minh

- Theme admin/landlord: `useManageTheme` thêm class `theme-manage` (+ `dark` theo localStorage `manage-theme`) lên `<html>` khi layout mount, gỡ khi unmount, nên không ảnh hưởng layout resident.
- Thêm trang landlord: ngoài route còn phải thêm mục vào `menuItems` trong `SiderLandlord.tsx`; nếu staff được vào phải đặt `staffAccess: true` (mục không có cờ bị ẩn với staff; menu cha cần ít nhất 1 con có cờ).
- `Permission` chỉ ẩn UI, không chặn route/API.
- `LanguageSelector` trong `Header.tsx` đang bị comment (import + JSX) nên UI hiện không đổi được ngôn ngữ.
- Layout không tự chặn quyền: guard `RequireRole` nằm ở `routes/private/index.tsx`, bọc ngoài layout.
