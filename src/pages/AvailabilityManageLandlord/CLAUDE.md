# pages/AvailabilityManageLandlord

Chủ trọ/staff cấu hình lịch rảnh nhận hẹn xem phòng theo từng tòa nhà. Route `/landlord/availability-management` (`routes/private/landlord.route.tsx`, lazyLoad). Cặp với `AppointmentManageLandlord`.

## File

| File | Việc |
| --- | --- |
| `AvailabilityManageLandlord.tsx` | Chọn tòa nhà, sửa khung giờ mặc định theo thứ trong tuần + danh sách ngoại lệ (override), Lưu / Xóa lịch |
| `ScheduleActionsGuide.tsx` | Hướng dẫn thao tác (UI tĩnh; nằm cạnh file chính, không trong `components/`) |

## Luồng/state

- `selectedBuildingId`: tự chọn tòa nhà active đầu tiên (`useGetBuildingsQuery({status:'active', limit:10})`).
- `useGetScheduleByBuildingQuery(buildingId, {skip})` -> `useEffect` đổ vào state cục bộ `defaultSlots` (7 ngày: `isAvailable`, `startTime`, `endTime`, mặc định 08:00-17:00) và `overrides`. Chưa có lịch -> khởi tạo 7 ngày tắt.
- Override sửa qua Dialog (`isOverrideDialogOpen`, `editingOverrideIndex`, `currentOverride`); chỉ đổi state cục bộ, **phải bấm Lưu** mới gửi.
- Lưu: `upsertSchedule({buildingId, defaultSlots, overrides})`; Xóa: `deleteSchedule(buildingId)` rồi reset state về mặc định. Lỗi dùng `toText` (utils/errors).

## Service (`services/landlord-schedule/landlord-schedule.service.ts`, type `types/landlord-schedule.ts`)

POST `/landlords/schedules` (upsert) · GET/DELETE `/landlords/schedules/:buildingId`. Tag `LandlordSchedule`.

## Lưu ý

- Không có `<Permission>`.
- Chỉ lấy 10 tòa nhà active đầu cho bộ chọn (không phân trang).
