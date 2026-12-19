# pages/BuildingFurnitureLandlord

Quản lý nội thất gắn với tòa nhà (có thể áp dụng xuống toàn bộ phòng). Route `/landlord/building-furniture` (`routes/private/landlord.route.tsx`, lazyLoad). Liên quan: `FurnitureManageLandlord` (danh mục nội thất), `RoomFurnitureLandlord` (nội thất từng phòng).

## File

| File | Việc |
| --- | --- |
| `BuildingFurnitureLandlord.tsx` | Chọn tòa nhà + bảng nội thất của tòa; nút Thêm / Sửa / Xóa / "Áp dụng cho phòng" (AlertDialog) |
| `components/ModalBuildingFurniture.tsx` | Form thêm (chọn tòa + nhiều nội thất, cấu hình từng món `furnitureConfigs`) hoặc sửa 1 món (`isEdit = !!buildingFurniture`) |
| `components/DeleteBuildingFurniturePopover.tsx` | Popover xác nhận xóa |

## Luồng/state

- `selectedBuildingId` tự chọn tòa active đầu tiên; `useGetBuildingsQuery({page:1,limit:100,status:'active'})` cho bộ chọn.
- Bảng: `useGetBuildingFurnituresQuery({buildingId}, {skip})`. Modal dùng thêm `useGetFurnituresQuery()` (danh mục).
- `editingItem` null -> tạo (bulk), có -> cập nhật `{id, data}`. Xóa qua `deletingItem`.
- Áp dụng cho phòng: `applyToRooms({buildingId, body:{mode:'set', furnitureIds:[], roomIds:[], floorIds:[]}})` - luôn ghi đè, mảng rỗng = tất cả.

## Service (`services/building-furniture/building-furniture.service.ts`, type `types/building-furniture.ts`; danh mục: `services/furniture`)

GET `/landlords/furnitures/building` · POST `/landlords/furnitures/building/bulk` · PUT/DELETE `/landlords/furnitures/building/:id` · POST `/landlords/furnitures/:buildingId/apply-to-rooms`. Tag `BuildingFurniture`.

## Lưu ý

- Không có `<Permission>` (staff thấy mọi nút nếu vào được route).
- "Áp dụng" ghi đè toàn bộ nội thất phòng của tòa (`mode:'set'`) - giữ bước xác nhận.
