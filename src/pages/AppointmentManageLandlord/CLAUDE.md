# pages/AppointmentManageLandlord

Chủ trọ/staff quản lý lịch hẹn xem phòng do người thuê đặt. Route `/landlord/appointment-management` (`routes/private/landlord.route.tsx`, lazyLoad). Cặp với `AvailabilityManageLandlord` (cấu hình khung giờ nhận hẹn).

## File

| File | Việc |
| --- | --- |
| `AppointmentManageLandlord.tsx` | Bảng lịch hẹn: lọc `statusFilter`, phân trang server-side (`page`, `limit` mặc định 20), badge trạng thái, mở modal chi tiết |
| `components/AppointmentDetail.tsx` | Modal chi tiết (`appointmentId`): xem thông tin + nút chấp nhận/từ chối -> dialog nhập `landlordNote` -> cập nhật trạng thái |
| `components/ScheduleActionsGuide.tsx` | Hướng dẫn thao tác (UI tĩnh) |

## Luồng/state

- Trạng thái: `pending` (Chờ xác nhận) / `accepted` / `rejected` / `cancelled`. `status` filter truyền lên API (bỏ khi `all`).
- Danh sách: `useGetLandlordAppointmentsQuery({page, limit, status})`; tổng trang từ `data.pagination.total`.
- Chi tiết: `useGetLandlordAppointmentDetailQuery(id)`; hành động: `useUpdateAppointmentStatusMutation({id, data:{action:'accept'|'reject', landlordNote}})` (cả list và detail đều khai báo hook này).
- State `searchQuery/debouncedSearch` có trong list nhưng KHÔNG được truyền vào query (ô tìm kiếm chưa lọc server).

## Service (`services/room-appointment/room-appointment.service.ts`, type `types/room-appointment.ts`)

GET `/landlords/bookings` · GET `/landlords/bookings/:id` · PATCH `/landlords/bookings/:id/status`. Tag `RoomAppointments`, `AppointmentDetail`. (Cùng service còn endpoint phía người thuê: `/bookings/my`, `/bookings`, `/bookings/available-slots/:buildingId`, `/bookings/:id/cancel`.)

## Lưu ý

- Không có `<Permission>` trong page này.
