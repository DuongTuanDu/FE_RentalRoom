# components

Component dùng chung toàn app (component riêng của 1 page nằm ở `pages/<Page>/components`).

| Thành phần | Việc |
| --- | --- |
| `ui/` | shadcn/Radix primitive (button, dialog, alert-dialog, select, table, form, sheet, drawer, sidebar, calendar, chart, carousel, command, pagination, tooltip, skeleton, spinner, sonner…). Sinh bằng shadcn, ít sửa tay; import `@/components/ui/<name>` |
| `ui/shadcn-io/calendar/` | Biến thể calendar (index.tsx) |
| `RequireRole.tsx` | Guard route: chưa login → `config.loginPath` (kèm `state.from`), sai role → `getHomePathByRole`; nhận `allowedRoles` string/mảng; render `<Outlet/>`. Dùng ở `routes/private/index.tsx` |
| `GuestRoute.tsx` | Guard ngược: đã login → về trang chủ theo role. Bọc các trang `/auth/*` (trừ change-password-first) |
| `PostCard.tsx` | Thẻ bài đăng (ảnh, giá, diện tích, trạng thái; nhận `formatDate/formatPrice/onViewDetail/children`). Import `STATUS_COLORS/STATUS_LABELS` từ `pages/PostManageLandlord/const/data` (dùng ở trang public và landlord) |
| `TableLoading.tsx` | Spinner căn giữa cho bảng đang tải, nhận `className`; dùng rất nhiều ở các page quản lý (~30 file) |
| `ScrollToTop.tsx` | Nút cuộn lên đầu (hiện khi scroll > 300px), gắn trong `LayoutUser`/`LayoutAboutUs` |
| `onboarding/OnboardingModal.tsx` | Modal "Xem hướng dẫn sử dụng" cho landlord/staff: danh sách bước bên trái, chi tiết + nút "Đi đến tính năng này" bên phải. Mảng `onboardingSteps` chứa nội dung/path từng bước; bước `landlordOnly` bị ẩn với staff. Màu dùng token theme-manage (`primary`, `peach`...). Thêm/bớt bước chỉ cần sửa mảng này (path phải khớp `SiderLandlord`) |
| `animation/` | `CountUp`, `SplitText`, `TextType`: hiệu ứng cho trang chủ/about-us |
| `language/LanguageSelector.tsx` | Select đổi ngôn ngữ vi/en qua `i18n.changeLanguage`; hiện bị comment ở `Header.tsx` nên chưa hiển thị |

## Lưu ý

- Guard chỉ nằm ở `RequireRole`/`GuestRoute`; ẩn nút theo quyền staff dùng `layouts/Permission.tsx` (không ở đây).
- Thêm shadcn component mới: chạy lệnh shadcn (cấu hình alias `@`), đừng tự viết lại vào `ui/`.
