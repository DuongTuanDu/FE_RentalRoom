# routes

Khai báo `<Route>` (là JSX element, không phải component) + guard theo role.

## Cấu trúc

| File | Nội dung |
| --- | --- |
| `index.tsx` | `<Routes>` gốc (được `App.tsx` dùng): `LayoutUser` ← `common/home.route`; `LayoutAboutUs` ← `common/auth.route`; `LayoutAboutUs` ← `common/about-us.route`; rồi `private` |
| `common/home.route.tsx` | `/` (Home), `/posts` (PostPage), `config.postDetailUserPath` (`/posts/:slug` → `PostDetail/PostDetailResident`, lazy) |
| `common/auth.route.tsx` | login/register/verify/send-otp/reset-password bọc `GuestRoute`; `/auth/change-password-first` nằm ngoài `GuestRoute` |
| `common/about-us.route.tsx` | `/about-us` |
| `private/index.tsx` | Gộp 3 nhóm, bọc `RequireRole`: resident (`allowedRoles="resident"`, `LayoutUser`, path gốc không prefix) · `admin` (`config.roleAdmin`, `LayoutAdmin`) · `landlord` (landlord + staff, `LayoutLandlord`) |
| `private/admin.route.tsx` | `dashboard`, `buildings`, `package-services`, `account-management` (import trực tiếp, không lazy) |
| `private/landlord.route.tsx` | ~30 route con của `/landlord/*`, đều `lazyLoad(() => import('@/pages/...'))` |
| `private/resident.route.tsx` | Path từ `config.ts` (`/profile`, `/contact-requests`, `/contracts`, `/my-rooms`, `/maintenance`, `/my-invoices`, `/settings`) + hardcode `/resident/my-appointments` (import trực tiếp) |

## Thêm route

Thêm `<Route>` vào đúng file role (landlord/resident dùng `lazyLoad` từ `@/utils/lazyLoad`) → thêm menu ở `layouts/SiderLandlord|SiderAdmin|header/Header` → path dùng chung thì thêm vào `config/config.ts`.

## Lưu ý đã xác minh

- Path landlord là tương đối (`rooms`, `contracts`…), URL thực = `/landlord/<path>`. Vài tên route khác tên page: `contracts-template` → `ContractTemplateManagement`, `payment-success` → `PaymentSubscription`, `history-subscription`, `availability-management`, `appointment-management`, `building-services`, `building-furniture`, `room-furniture`, `notifications`, `setup` → `SetupWizardLandlord` (chỉ chủ trọ, page tự chặn role khác), `staff-detail` (trỏ thẳng `StaffManagementLandlord/components/ModalStaffDetail`).
- `landlord/posts/:slug` dùng `pages/PostDetail` (khác bản resident ở route public).
- `/resident/contact-requests` chỉ `Navigate` về `config.contactRequestPath`.
- Resident route không có prefix nên `/contracts`, `/settings`… không được trùng path public.
- Không có route 404/catch-all.
- Guard chỉ chặn theo role; quyền chi tiết của staff xử lý bằng `layouts/Permission.tsx` + menu.
