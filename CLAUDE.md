# CLAUDE.md

## Project map (đọc phần này trước, KHÔNG quét toàn repo)

**Frontend nền tảng quản lý & tìm kiếm phòng trọ "Rental Room"** (Vite + React 19 + TypeScript + react-router-dom v6 + Tailwind/shadcn(Radix) + Redux Toolkit/RTK Query + redux-persist + i18next `vi`/`en` + socket.io-client). Chỉ có FE (SPA), gọi 1 backend REST qua axios. UI/text tiếng Việt. Deploy Vercel (`vercel.json`: rewrite `/api/*` → backend, còn lại → `index.html`). Alias `@` = `src/`.

**3 vai trò (role):** `admin` · `landlord`/`staff` (chủ trọ / nhân viên của chủ trọ, cùng dùng layout landlord) · `resident` (người thuê). Khách (chưa đăng nhập) xem được trang chủ, danh sách/chi tiết bài đăng, about-us.

**Flow chung:** `src/routes/**` (khai báo route + guard theo role) → `src/pages/<Page>/index.tsx` → component trong `pages/<Page>/components` → RTK Query trong `src/services/<feature>/<feature>.service.ts` → `src/lib/api-client.ts` (axios + Bearer `accessToken` cookie, tự refresh khi 401) → backend. Mọi service phải đăng ký reducer **và** middleware ở `src/store/store.ts`.

## Cấu trúc `src/`

| Folder                | Việc của nó                                                                                                                  |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `main.tsx`, `App.tsx` | Entry: Provider + PersistGate (`onBeforeLift=bootstrapAuth`) + BrowserRouter; `App` = Toaster + `routes`                     |
| `routes/`             | `index.tsx` (gộp), `common/` (home, auth, about-us – public), `private/` (`admin`/`landlord`/`resident.route.tsx` + `index.tsx` bọc guard `RequireRole`) |
| `pages/`              | Mỗi thư mục = 1 màn hình (xem bảng dưới). Thường có `index.tsx`, `<Page>.tsx`, `components/`, `const/`                       |
| `services/<feature>/` | RTK Query `*.service.ts`. Riêng `auth/` có thêm `auth.slice.ts`; `socket/socket.service.ts` (Socket.IO client)               |
| `store/store.ts`      | Redux gốc: reducer + middleware của mọi service, `persistConfig` cho `auth`                                                  |
| `middleware/`         | `socket.middleware.ts`: kết nối/ngắt socket theo token, cập nhật cache thông báo realtime                                    |
| `lib/`                | `api-client.ts` (axios + refresh token), `token.ts` (cookie accessToken), `auth-session.ts` (`performLogout`, `bootstrapAuth`, `initAuthSession`), `utils.ts` (`cn`) |
| `hooks/`              | `useAuth.ts` (`isLoggedIn`, `role`, `hasRole`, `getHomePathByRole`), `useNotification`, `useFormat{Date,DateNoHours,Price}`, `useViewedPosts`, `use-mobile`, `login/`, `register/`, `setting/` |
| `components/`         | `ui/` (shadcn), `RequireRole.tsx` + `GuestRoute.tsx` (guard), `PostCard`, `ScrollToTop`, `animation/`, `language/`           |
| `layouts/`            | `LayoutUser` (header + footer, resident & trang chủ), `LayoutLandlord` + `SiderLandlord`, `LayoutAdmin` + `SiderAdmin`, `LayoutAboutUs`, `header/`, `footer/`, `logo/`, `NotificationDropdown`, `Permission.tsx` (ẩn/hiện nút theo quyền staff) |
| `types/`              | Type theo feature (`room.ts`, `contract.ts`, `invoice.ts`, `auth.ts`…), tên file trùng tên service                           |
| `config/config.ts`    | Hằng số đường dẫn route + tên role (`roleAdmin/roleLandlord/roleStaff`). Role người thuê dùng literal `"resident"`           |
| `locales/`            | `vi.json`, `en.json`, `i18n.tsx` (fallback `en`)                                                                             |
| `helpers/`, `utils/`, `constants/` | `cloudinary.ts` (upload ảnh), `date.ts`, `validation.ts`; `lazyLoad.tsx`, `errors.ts`; `CreateBuilding.ts`     |

## Pages → nghiệp vụ (theo role / route)

**Public** (`routes/common`): `Home` (`/`), `PostPage` (`/posts`), `PostDetail` (`/posts/:slug`), `About-us`, `Auth` (`/auth/login|register|verify|send-otp|reset-password`, `/auth/change-password-first`).

**Resident** (`LayoutUser`, guard `resident`): `Profile` · `ContactRequest` (yêu cầu hợp đồng) · `MyAppointment` (lịch hẹn xem phòng) · `Contracts` · `MyRoom` · `Maintenance` (yêu cầu bảo trì) · `Invoice` (hóa đơn của tôi) · `SettingLandlord` (`/settings`) · `Washer` (đang comment tắt).

**Admin** (`/admin/*`, `LayoutAdmin`): `DashBoard` · `BuildingManagement` · `ServiceManagement` (gói dịch vụ, `package-services`) · `AccountManagement`.

**Landlord/Staff** (`/landlord/*`, `LayoutLandlord`, lazyLoad):

| Nhóm                | Page (route)                                                                                                                                                             |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Tòa nhà/phòng       | `DashboardLandlord` (`dashboard`, có checklist thiết lập) · `SetupWizardLandlord` (`setup`, wizard tạo tòa+tầng+phòng+dịch vụ, chỉ chủ trọ) · `BuildingManageLandlord` (`buildings`) · `FloorManageLandlord` (`floors`) · `RoomManageLandlord` (`rooms`) · `RegulationManageLandlord` (`regulations`) |
| Nội thất/dịch vụ    | `FurnitureManageLandlord` (`furnitures`) · `BuildingFurnitureLandlord` · `RoomFurnitureLandlord` · `ServiceManageLandlord` (`package-services`) · `BuildingServiceManageLandlord` · `UtilityManagement` (`utilities`) · `WasherManagement` (`laundry-devices`) |
| Bài đăng/khách thuê | `PostManageLandlord` (`posts`) · `ContactManageLandlord` (`contact-management`) · `AvailabilityManageLandlord` + `AppointmentManageLandlord` (lịch hẹn xem phòng) · `ContractManagement` (`contracts`) · `ContractTemplateManagement` · `TermManagement` (`terms`) |
| Tài chính           | `InvoiceManagement` (`invoices`) · `RevenueManagement` (`revenues`) · `PaymentSubscription` + `HistorySubscription` (mua/lịch sử gói) |
| Khác                | `MaintenanceManagement` · `NotificationManageLandlord` · `StaffManagementLandlord` (`staff-management`) · `ProfileLandlord` · `SettingLandlord`                           |

## Services (`src/services/<feature>/`)

`account` · `analysis` · `auth` · `building` · `building-furniture` · `building-rating` · `building-services` · `contact-request` · `contract` · `contract-template` · `dashboard` · `floor` · `furniture` · `invoice` · `landlord` · `landlord-schedule` · `laundry` · `maintenance` · `notification` · `package-services` (gồm `package-subscription.service`) · `post` · `profile` · `regulation` · `revenue` · `room` · `room-appointment` · `room-furniture` · `socket` · `staff` · `term` · `utility`.

## Auth & phân quyền (đã chuẩn hóa — đọc kỹ trước khi sửa)

- **Token:** `accessToken` (JWT ~1h) lưu cookie, hạn = `exp` của JWT (`lib/token.ts`). `refresh_token` là cookie **httpOnly** do backend set (7 ngày) → axios phải `withCredentials: true` (đã bật). Response refresh trả `access_token` (snake_case), login trả `accessToken`.
- **Refresh:** interceptor trong `api-client.ts` gặp 401 → `refreshAccessToken()` (dùng chung 1 lượt cho nhiều request) → retry. Bỏ qua `/auth/login|refresh-token|logout`. Refresh lỗi → `performLogout({callServer:false})`. `api-client` không import store; callback đăng ký qua `registerAuthHandlers` trong `initAuthSession()` (gọi ở `main.tsx`).
- **Redux `auth`** (`services/auth/auth.slice.ts`): persist `isAuthenticated, role, userInfo, staffPermissions`. **`accessToken` KHÔNG persist** – nguồn duy nhất là cookie, đồng bộ vào state bởi `bootstrapAuth` (mở app) / `setLogin` / `setAccessToken` (sau refresh). `setLogin` không bật `isAuthenticated`; trang login bật sau khi tải xong permissions + profile.
- **Guard:** `useAuth().isLoggedIn = isAuthenticated && accessToken`. `RequireRole allowedRoles=...` (chưa login → `/auth/login`, sai role → `getHomePathByRole`); `GuestRoute` chặn trang login khi đã đăng nhập.
- **Đăng xuất:** luôn gọi `performLogout()` (POST `/auth/logout` → `setLogout` → flush persist → hard redirect `/` (trang chủ) để xóa cache RTK Query). Không tự `dispatch(setLogout())` + `navigate`.
- **Quyền staff:** `staffPermissions` dạng `"<module>:<action>"` (vd `room:create`, `post:edit`), lấy qua `staff.service` lúc login. Dùng `<Permission permission="room:edit">…</Permission>` (`layouts/Permission.tsx`); landlord full quyền, role khác = không có.
- **Realtime:** `socket.middleware.ts` + `services/socket/socket.service.ts`; thông báo cập nhật vào cache `notificationApi`.

## Cách tìm nhanh

- Màn hình lỗi/đổi UI → tìm route trong `routes/private/<role>.route.tsx` hoặc `routes/common/` để biết page, rồi mở `pages/<Page>/components/`.
- Lỗi/đổi API → `services/<feature>/<feature>.service.ts` (endpoint, tag cache) + `types/<feature>.ts`; base URL/auth/401/refresh → `lib/api-client.ts`.
- Lỗi đăng nhập/phiên/redirect → `lib/auth-session.ts`, `lib/token.ts`, `services/auth/auth.slice.ts`, `components/RequireRole.tsx`, `pages/Auth/components/login.page.tsx`.
- Thêm API mới → tạo `services/<feature>/`, thêm `reducerPath` + `middleware` vào `store/store.ts`, thêm type ở `types/`.
- Thêm màn hình mới → tạo `pages/<Page>/`, thêm `<Route>` vào đúng file `routes/private/*.route.tsx` (dùng `lazyLoad(() => import(...))`), thêm menu ở `layouts/SiderLandlord.tsx` / `SiderAdmin.tsx` / `layouts/header/Header.tsx`, thêm path vào `config/config.ts` nếu dùng chung.
- Phân quyền nút/menu staff → `layouts/Permission.tsx` + `filterMenuItems` trong `SiderLandlord.tsx`.
- Text/dịch → `locales/{vi,en}.json`.
- Dùng Grep theo tên feature/endpoint trong đúng `services/<feature>` hoặc `pages/<Page>`, không Glob/Read cả `src/pages`, `node_modules`, `dist`.

## Biến môi trường (`.env`, prefix bắt buộc `VITE_` mới đọc được qua `import.meta.env`)

`VITE_APP_API_URl` (base URL backend, cũng dùng cho link đăng nhập Google `/auth/google` – lưu ý chữ `l` thường ở cuối) · `VITE_APP_SOCKET_URL` (tùy chọn, mặc định = API URL) · `VITE_APP_API_SHIP_URL`, `VITE_APP_TOKEN_SHIP` (API địa chỉ tỉnh/huyện/xã) · `VITE_APP_CLOUDINARY_CLOUD_NAME` (upload ảnh).

## Lưu ý

- Socket: URL lấy từ `VITE_APP_SOCKET_URL`, không có thì dùng `VITE_APP_API_URl`. Rewrite `/api` của Vercel không proxy được WebSocket, nên prod phải đặt `VITE_APP_SOCKET_URL` trỏ thẳng backend.
- Cloudinary chỉ upload unsigned bằng preset (`helpers/cloudinary.ts`). FE không được giữ API secret; muốn xóa ảnh phải qua backend.
- `/resident/contact-requests` chỉ còn là redirect về `config.contactRequestPath` (`/contact-requests`).
- `/resident/my-appointments` hardcode path, chưa đưa vào `config.ts`.
- **Modal/dialog tạo mới:** giữ nguyên bản nháp khi đóng/mở lại, chỉ reset sau khi submit thành công. Handler `onSubmit` ở trang cha trả `true` khi thành công (`false` khi lỗi) để modal biết mà reset; modal sửa vẫn nạp lại từ bản ghi, chuyển sửa → tạo thì về form trống.

**CLAUDE.md theo module (bắt buộc):**

- Mỗi module/folder lớn (vd `src/pages/<Page>/`, `src/services/<feature>/`, `src/layouts/`, `src/lib/`) có 1 `CLAUDE.md` riêng mô tả: module làm gì, các file chính + luồng chạy, API/service/route liên quan, lưu ý/bẫy. Ví dụ mẫu: `src/pages/Auth/CLAUDE.md`.
- **Trước khi sửa** module nào, đọc `CLAUDE.md` của module đó (nếu có) thay vì quét toàn bộ code của nó.
- **Sau khi làm mới hoặc sửa đáng kể** 1 module (thêm/xóa/đổi màn hình, endpoint, luồng, quy tắc nghiệp vụ…), tự cập nhật `CLAUDE.md` của module đó ngay trong cùng lượt, không chờ user nhắc. Module chưa có file thì tạo mới.
- Thay đổi mang tính chung (kiến trúc, auth, route, env, quy ước) thì cập nhật cả file `CLAUDE.md` gốc này. Mỗi file chỉ mô tả đúng phạm vi folder của nó, ngắn gọn; không chép lại code.

**Quy ước:** `npm run dev` / `build` (= `tsc -b && vite build`) / `lint`; không có test unit. Không commit `.env`, `dist`, `node_modules`; không tự `git add`/`git commit`/`git push` (user tự kiểm tra rồi tự add, commit, push). Nhánh làm việc `dev-du`, nhánh chính `main`.

---

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:

- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:

- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:

- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:

- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:

```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.
