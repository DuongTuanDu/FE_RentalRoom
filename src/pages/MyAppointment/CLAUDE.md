# pages/MyAppointment

Lịch hẹn xem phòng của người thuê. Route `/resident/my-appointments` (hardcode, import trực tiếp, không lazyLoad) trong `routes/private/resident.route.tsx`, guard `resident`.

## File

| File | Việc |
| --- | --- |
| `index.tsx` | re-export `MyAppointment` |
| `MyAppointment.tsx` | Toàn bộ màn hình (1 file, ~580 dòng): lọc, danh sách thẻ lịch hẹn, phân trang, dialog hủy, mở form yêu cầu hợp đồng |

## Luồng / state

- `useGetTenantAppointmentsQuery()` lấy toàn bộ lịch hẹn của tôi; **lọc/tìm/phân trang phía client** (`statusFilter`, `searchQuery` debounce 600ms bằng lodash, `currentPage`, `pageLimit` mặc định 10).
- Trạng thái: `pending` (Chờ xác nhận), `accepted`, `rejected`, `cancelled` (`getStatusBadge`, fallback `pending`).
- `pending` → nút "Hủy lịch" → `AlertDialog` → `useCancelAppointmentMutation(id)`.
- `accepted` → "Yêu cầu tạo hợp đồng": set `selectedPostId` → `useGetPostDetailsResidentsQuery` (skip khi chưa chọn) → khi tải xong `useEffect` mở `CreateContact` (import từ `../PostDetail/components/CreateContact`) với `postId/buildingId/rooms` của bài đăng.
- "Xem chi tiết" → `navigate('/posts/<postId>')` (dùng `postId` thô, không có slug).

## Service

- `services/room-appointment/room-appointment.service.ts`: `getTenantAppointments` (GET `/bookings/my`), `cancelAppointment` (PATCH `/bookings/:id/cancel`, invalidate `RoomAppointments`, `AppointmentDetail`, `AvailableSlots`).
- `services/post/post.service.ts`: `getPostDetailsResidents` (GET `/posts/:id`).
- Không có `<Permission>` (chỉ resident).

## Lưu ý

- `appt.postId` / `appt.landlordId` có thể là object (populate) hoặc string; code xử lý cả hai bằng `typeof === "object"`.
- Dữ liệu dùng `any` nhiều, chưa gõ type chặt.
- Tạo lịch hẹn nằm ở `PostDetail/components/BookingAppointment.tsx`, không phải ở đây.
