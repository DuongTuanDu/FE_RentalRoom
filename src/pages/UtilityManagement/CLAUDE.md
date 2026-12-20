# pages/UtilityManagement

Chủ trọ/staff quản lý chỉ số điện nước (utility readings) theo kỳ (tháng/năm) cho từng phòng. Route `/landlord/utilities` (`routes/private/landlord.route.tsx`, lazyLoad).

## File chính

| File | Việc |
| --- | --- |
| `index.tsx` | re-export |
| `UtilityManagement.tsx` | Trang: bộ lọc (tòa, phòng, trạng thái, tháng, năm), bảng, phân trang, badge trạng thái, điều phối các dialog |
| `components/CreateUtilityDialog.tsx` | Tạo chỉ số cho 1 phòng (dùng `useRoomActiveContractQuery` + `useGetUtilityReadingsQuery`) |
| `components/CreateUtilityBulkDialog.tsx` | Nhập hàng loạt nhiều phòng; lấy phòng qua `useGetUtilityReadingsRoomQuery` (cần tòa + tháng + năm, limit 100) |
| `components/UpdateUtilityDialog.tsx` | Sửa chỉ số |
| `components/DetailUtilitySheet.tsx` | Sheet chi tiết (`useGetUtilityReadingDetailQuery`) |
| `components/ConfirmUtilityDialog.tsx` | Xác nhận & khóa chỉ số |
| `components/DeleteUtilityDialog.tsx` | Xác nhận xóa |
| `components/UtilityActionsGuide.tsx` | Hướng dẫn (tĩnh) |

## Luồng/state
- `useGetUtilityReadingsQuery({page, limit(20), buildingId, roomId, status, periodMonth, periodYear})` (phân trang server, `totalPages`). Đổi `buildingId` thì reset `roomId`. Mới vào trang tự chọn tòa nhà active đầu tiên (`useGetBuildingsQuery` limit 1). `CreateUtilityDialog` có field Tòa nhà riêng (state cục bộ, khởi tạo từ prop `buildingId` khi mở; đổi tòa thì reset phòng, không đồng bộ ngược ra bộ lọc trang).
- Trạng thái chỉ số: `draft` -> `confirmed` -> `billed`. Chặn ở FE: **xóa và xác nhận chỉ khi `draft`**; **sửa khi `draft` hoặc `confirmed`** (toast lỗi nếu không thỏa).
- Chọn bản ghi qua `selectedUtility` / `selectedUtilityId` + các cờ `is*Open`.

## Service/type
- `services/utility/utility.service.ts` (tag `UtilityReading`, `UtilityReadingRoom`): GET `/landlords/utility-readings` (+ `/rooms`, `/:id`), POST `/landlords/utility-readings` (+ `/bulk`), PATCH/DELETE `/:id`, POST `/:id/confirm`. Type: `types/utility.ts` (`IUtilityItem`).
- Quyền staff: `utility:create`, `utility:edit`, `utility:delete`.

## Lưu ý
- Comment ở service ghi "cập nhật khi draft" nhưng UI cho sửa cả `confirmed`; backend quyết định cuối.
- Lỗi lấy từ `error.message.message`.
- Dialog tạo (`CreateUtilityDialog`, `CreateUtilityBulkDialog`) giữ bản nháp khi đóng/mở lại; chỉ reset sau khi tạo thành công.
