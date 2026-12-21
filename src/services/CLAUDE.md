# services

Toàn bộ lớp gọi API (RTK Query) + 1 slice (`auth`) + 1 socket client. Mỗi feature = 1 folder `services/<feature>/<feature>.service.ts`. Không có service nào gọi axios trực tiếp (grep `axios` trong `services/` = 0); tất cả đi qua `baseQuery` của `src/lib/api-client.ts`.

## Quy ước chung

- **Khai báo:** `createApi({ reducerPath, baseQuery, tagTypes, endpoints })` từ `@reduxjs/toolkit/query/react`. Export `xxxApi` + hook (`useGetXxxQuery`, `useCreateXxxMutation`, `useLazy…`) ở cuối file.
- **baseQuery:** `baseQuery` import từ `@/lib/api-client` (axios + Bearer + refresh 401), nhận `{ url, method, data, params, config, responseType }` và trả `{ data }`/`{ error }`. Hầu hết service bọc lại: `baseQuery: async (args) => { const {url,method,data,params,config} = args as any; return baseQuery({...}) }`; vài service dùng thẳng `baseQuery` (`auth`, `building-rating`, `notification`). Endpoint viết `query: (x) => ({ url, method, data|params })`; `data` là `FormData` thì tự đổi instance/header (upload ảnh, import excel); tải file dùng `config`/`responseType: "blob"` (`building` import-template, `contract-template` preview-pdf, `contract` download, `revenue` export).
- **Cache tag:** mỗi API khai `tagTypes`; query dùng `providesTags`, mutation dùng `invalidatesTags` (thường cùng 1 tag, vd `Furniture`). Nên giữ tag trùng feature khi thêm endpoint. `dashboard` không khai `tagTypes`.
- **Đăng ký store (bắt buộc):** `store/store.ts` phải có `[xxxApi.reducerPath]: xxxApi.reducer` **và** `xxxApi.middleware`; thiếu 1 trong 2 thì hook không cache/refetch. Lưu ý `contactRequestApi.reducerPath = "ContactRequestApi"` (viết hoa chữ đầu, khác các service còn lại).
- **Type:** request/response ở `src/types/<feature>.ts` (import `@/types/...`, xem cột Type). `dashboard` định nghĩa type ngay trong file service.
- **Phân quyền theo path:** `/landlords/*` (landlord/staff), `/admin/*` (admin), path trần (`/contacts`, `/contracts`, `/invoices`, `/bookings`, `/maintenance`, `/notifications`…) là phía resident. Một service thường chứa cả 2 phía.
- Page chỉ import hook từ service, không gọi `baseQuery` trực tiếp.

## Bảng feature

Method rút gọn: G=GET, P=POST, PU=PUT, PA=PATCH, D=DELETE. `L`=`/landlords`.

| Folder | Endpoint chính | Tag cache | Type (`@/types/`) | Page/nơi dùng |
| --- | --- | --- | --- | --- |
| `account` | G `/admin/accounts` (+`/:id`), PA `/:id/status`, PA `/:id/role` | `Account` | `account` | AccountManagement |
| `analysis` | G `/admin/dashboard` | `Analysis` | `analysis` | DashBoard (admin) |
| `auth` | P `/auth/login\|register\|send-otp\|verify-otp\|reset-password\|change-password\|logout` | `auth` | `auth` | Auth, SettingLandlord, hooks/, lib/ |
| `building` | CRUD `L/buildings`, P `/quick-setup`, P `/setup-wizard` (`previewSetupWizard` dryRun, `setupWizard`), PA `/:id/status`, G `/import-template`, P `/import-excel` | `Building` | `building` | BuildingManage(Landlord), BuildingManagement (admin), DetailBuilding, Floor/Room/Regulation/Washer/Availability…, nhiều page cần dropdown tòa |
| `building-furniture` | G/P(bulk)/PU/D `L/furnitures/building`, P `L/furnitures/:buildingId/apply-to-rooms` | `BuildingFurniture` | `building-furniture` | BuildingFurnitureLandlord |
| `building-rating` (file `rating.service.ts`, `ratingApi`) | P `/ratings`, G/D `/ratings/:id`, G/D `L/ratings(/:id)` | `Ratings`, `BuildingRatings`, `ManagedRatings` | `rating` | BuildingManageLandlord, DetailBuilding, PostDetail |
| `building-services` | CRUD `L/buildings/:buildingId/services`, P `/:id/restore` | `BuildingServices` | `building-services` | BuildingServiceManageLandlord, DetailBuilding, InvoiceManagement |
| `contact-request` | Landlord: G `L/contacts`, PA `L/contacts/:id/status`; Resident: P/G `/contacts`, PA `/contacts/:id/status` | `ContactRequest` | `contact-request` | ContactManageLandlord, ContactRequest, PostDetail |
| `contract` | Landlord: G/PU/D `L/contracts(/:id)`, P `from-contact`, `sign-landlord`, `send-to-tenant`, `confirm-move-in`, `approve-extension`, `reject-extension`, `terminate`, `void`, `clone`, PA `approve-terminate`/`reject-terminate`, G `renewal-requests`, G `download`; Resident: G `/contracts(/:id)`, PA `/:id`, P `/:id/sign`, G `upcoming-expire`, P `request-extend`, PA `request-terminate`, P `verify-identity`, G `download` | `Contract`, `TenantContract`, `ContractRenewal` | `contract` | ContractManagement, ContactManageLandlord, Contracts |
| `contract-template` | G/P/PU/D `L/contract-templates`, G `/preview-pdf` | `ContractTemplate` | `contract-template` | ContractTemplateManagement |
| `dashboard` | G `L/dashboard/overview`, G `L/dashboard/activity`, G `L/dashboard/setup-progress`, G `L/dashboard/finance`, G `L/dashboard/revenue-trend`, G `L/dashboard/todos`, G `L/dashboard/expiring-contracts`, G `L/dashboard/utility-trend` | (không có) | định nghĩa trong file | DashboardLandlord (+ `SetupChecklist`); `SetupWizardLandlord` gọi `resetApiState()` sau khi tạo tòa |
| `floor` | G/P/PU `L/floors`, D `/:id/hard-delete`, PA `/:id/status`, P `/quick-create` | `Floor` | `floor` | FloorManageLandlord, RoomManage, Washer, NotificationManage |
| `furniture` | CRUD `L/furnitures` (danh mục nội thất) | `Furniture` | `furniture` | FurnitureManageLandlord, BuildingFurniture, RoomFurniture |
| `invoice` | Landlord: G `L/invoices(/:id)`, P `generate`, `generate-monthly-bulk`, `/:id/pay`, `/:id/send`, `send-drafts`, `/:id/replace`, G `rooms`, G `/:id/history`, PA/D `/:id`; Resident: G `/invoices(/:id)`, P `/:id/pay`, P `/:id/request-transfer-confirmation` | `Invoice`, `TenantInvoice`, `InvoiceHistory` | `invoice` | InvoiceManagement, Invoice |
| `landlord-schedule` | P `L/schedules`, G/D `L/schedules/:buildingId` | `LandlordSchedule` | `landlord-schedule` | AvailabilityManageLandlord |
| `laundry` | G `L/buildings/:id/laundry-devices`, P/PA/D `L/floors/:id/laundry-devices(/:deviceId)` | `Laundry` | `laundry` | WasherManagement, Washer, MyRoom |
| `maintenance` | Landlord: G `L/maintenance(/:id)`, PA `/:id`, P/PU/D `/:id/comment(/:commentId)`; Resident: G `/maintenance/my-room`, P `/maintenance`, G `/:id`, P/PU/D `/:id/comment…` | `Maintenance`, `MaintenanceDetail` | `maintenance` | MaintenanceManagement, Maintenance |
| `notification` | Landlord: P/PA/D/G `L/notifications(/:id)`, G `/me`, G `/my-sent`, P `/read`; Resident: G `/notifications/me`, P `/read`, G `/:id`, G `/unread-count` | `Notifications`, `NotificationDetail` | `notification` | NotificationManageLandlord, hooks/useNotification, `middleware/socket.middleware.ts` (cập nhật cache realtime) |
| `package-services` | `package-services.service.ts` (`packageServicesApi`): G/P/PU/D `/admin/packages`, PA `/admin/packages/:id/toggle-active`; `package-subscription.service.ts` (`packageSubscriptionApi`): G `/subscriptions/history\|current\|return\|:id`, P `start-trial\|renew\|buy`, PA `cancel/:id` | `PackageServices`; `PackageSubscription` | `package-services`; `package-subscription` | ServiceManagement (admin), ServiceManageLandlord, PaymentSubscription, HistorySubscription |
| `post` | Landlord: G/P/PU `L/posts`, P `ai-generate`, PA `/:id/soft-delete`, G `/:buildingId/info`, G `/:id`; Public: G `/posts`, G `/posts/:id`, G `/posts/rooms/:roomId` | `Post` | `post`, `room` | PostPage, PostDetail, PostManageLandlord, MyRoom, MyAppointment, Maintenance |
| `profile` | G/PU `/profiles`, PA `L/bank-info`, P `L/bank-info/qr-upload`, G tỉnh/huyện/xã (`VITE_APP_API_SHIP_URL/master-data/province\|district\|ward`) | `Profile` | `profile` | Profile, ProfileLandlord, SettingLandlord, Auth (login), PostDetail, layouts |
| `regulation` | CRUD `L/regulations` | `Regulation` | `regulation` | RegulationManageLandlord, DetailBuilding, ContractTemplateManagement |
| `revenue` | CRUD `L/revenue-expenditure`, G `/stats`, G `/export` (blob), G `/monthly-comparison` | `Revenue` | `revenue` | RevenueManagement |
| `room` | Landlord: CRUD `L/rooms`, PA `/:id/active`, P/D `/:id/images`, P `/quick-create`, G `/:id/active-contract`; Resident: G `/rooms/my-room`; Roommate: G `/roommates/search`, G `/roommates/:roomId`, G `/roommates/:userId/detail`, P `/roommates/add\|remove\|leave` | `Room`, `MyRoom`, `Roommate` | `room`, `roommate` | RoomManageLandlord, MyRoom, UtilityManagement, RoomFurniture, Washer, Maintenance, NotificationManage |
| `room-appointment` | Landlord: G `L/bookings(/:id)`, PA `/:id/status`; Resident: G `/bookings/my`, P `/bookings`, G `/bookings/available-slots/:buildingId`, PA `/bookings/:id/cancel` | `RoomAppointments`, `AppointmentDetail`, `AvailableSlots` | `room-appointment` | AppointmentManageLandlord, MyAppointment, PostDetail |
| `room-furniture` | G/P/PU/D `L/furnitures/room` | `RoomFurniture` | `room-furniture` | RoomFurnitureLandlord |
| `staff` | G `L/staffs/list\|permissions`, G `/:accountId/permissions`, P `create`, PA `/:id/status\|info\|permissions`, P `/auth/change-password-first` | `Staff` | `staff` | StaffManagementLandlord, Auth (lấy permission lúc login / đổi mật khẩu lần đầu) |
| `term` | G `L/terms/building/:buildingId`, G `/detail/:id`, P `L/terms`, PA/D `/:id` | `Term` | `term` | TermManagement, ContractTemplateManagement |
| `utility` | G `L/utility-readings(/rooms)`, P `/`, P `/bulk`, G/PA/D `/:id`, P `/:id/confirm` | `UtilityReading`, `UtilityReadingRoom` | `utility` | UtilityManagement, InvoiceManagement |

## Ngoại lệ

- **`auth/`**: ngoài `auth.service.ts` (`authApi`, dùng `baseQuery` trực tiếp) còn có `auth.slice.ts` (Redux slice `auth`: `isAuthenticated`, `role`, `userInfo`, `staffPermissions`, `accessToken`, `emailVerify`…; action `setLogin`, `setAccessToken`, `setLogout`, `setUserInfo`, `setIsAuthenticated`, `setEmailVerify`…). Trong `store.ts` reducer `auth` bọc `persistReducer` (key `auth`, whitelist `isAuthenticated, role, userInfo, staffPermissions`; `accessToken` KHÔNG persist). `authApi` vẫn đăng ký reducer + middleware như service thường. Chi tiết xem `src/pages/Auth/CLAUDE.md` và CLAUDE.md gốc (mục Auth).
- **`socket/socket.service.ts`**: KHÔNG phải RTK Query, không đăng ký trong store. Class `SocketService` (singleton) bọc `socket.io-client`: `connect(token)` (auth bằng JWT, `transports: websocket+polling`, reconnect tối đa 3 lần), URL = `VITE_APP_SOCKET_URL` || `VITE_APP_API_URl`. Được điều khiển bởi `middleware/socket.middleware.ts` (kết nối/ngắt theo token, ghi vào cache `notificationApi`); một số page (MyRoom, Washer, WasherManagement) import trực tiếp để nghe sự kiện máy giặt.
- **`package-services/` (2 file, 2 API riêng)**: `packageServicesApi` (admin quản lý gói, `/admin/packages`) và `packageSubscriptionApi` (đăng ký/mua gói của landlord, `/subscriptions/*`); mỗi cái có reducer + middleware riêng trong `store.ts`, import từ `@/services/package-services/package-subscription.service`.
- **`profile`**: `baseQuery` tự gắn header `Token: VITE_APP_TOKEN_SHIP` cho mọi endpoint của file; 3 endpoint địa chỉ dùng URL tuyệt đối `VITE_APP_API_SHIP_URL` (API ngoài). `profile` còn `dispatch(setUserInfo)` từ `auth.slice` sau khi cập nhật.
- **`room`**: dùng `customBaseQuery` (cùng chức năng với bọc chuẩn) và gom cả roommate; upload ảnh phòng gửi `FormData`.
- **Tên file khác tên folder:** `building-rating/rating.service.ts` (export `ratingApi`).
- **Không có service nào gọi axios trực tiếp**; mọi chỗ khác (upload Cloudinary ở `helpers/cloudinary.ts`) nằm ngoài `services/`.
