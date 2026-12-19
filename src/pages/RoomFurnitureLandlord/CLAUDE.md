# pages/RoomFurnitureLandlord

Gán/quản lý nội thất theo từng phòng (landlord/staff). Route `/landlord/room-furniture` (lazyLoad, `LayoutLandlord`).

| File | Việc |
| --- | --- |
| `index.tsx` | Re-export |
| `RoomFurnitureLandlord.tsx` | Trang chính: chọn tòa nhà + phòng, bảng nội thất (số lượng, tình trạng `CONDITION_*`), thêm/sửa/xóa |
| `components/ModalRoomFurniture.tsx` | Dialog tạo/sửa (react-hook-form + zod: `roomId`, `furnitureId`, `quantity`>=1, `condition` good/damaged/under_repair, `notes`); chọn tòa nhà → phòng, nội thất từ `useGetFurnituresQuery` |
| `components/RoomSelectCombobox.tsx` | Combobox chọn phòng, search debounce + phân trang (`useGetRoomsQuery`) |
| `components/DeleteRoomFurniturePopover.tsx` | Xác nhận xóa |
| `components/RoomFurnitureActionsGuide.tsx` | Hướng dẫn thao tác (UI) |

## Luồng/state
- State: `selectedBuildingId` (tự chọn tòa đầu tiên, dùng `BuildingSelectCombobox` của `FloorManageLandlord`), `selectedRoomId`, modal + item đang sửa.
- `useGetRoomFurnituresQuery` có `skip` khi cả tòa và phòng rỗng; có `roomId` thì lọc theo phòng, ngược lại theo tòa. Tạo mới luôn gửi `status: "active"`.

## Service/type
- `services/room-furniture/room-furniture.service.ts` (`roomFurnitureApi`, tag `RoomFurniture`): `/landlords/furnitures/room` (GET/POST), `/:id` (PUT/DELETE). Type `types/room-furniture.ts`.
- Trang này KHÔNG dùng `<Permission>` (khác các trang CRUD khác).
