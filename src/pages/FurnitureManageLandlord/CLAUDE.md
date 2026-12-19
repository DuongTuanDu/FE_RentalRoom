# pages/FurnitureManageLandlord

Danh mục nội thất của chủ trọ (CRUD). Route `/landlord/furnitures`, role landlord/staff (lazyLoad). `index.tsx` chỉ re-export.

## File chính

| File | Việc |
| --- | --- |
| `FurnitureManageLandlord.tsx` | Bảng nội thất (tên, giá, trạng thái, ngày tạo), nút thêm/sửa/xóa |
| `components/ModalFurniture.tsx` | Form tạo/sửa |
| `components/DeleteFurniturePopover.tsx` | Xác nhận xóa |
| `components/FurnitureActionsGuide.tsx` | Hộp hướng dẫn |

## Luồng/state

- `useGetFurnituresQuery()` không tham số, không phân trang/lọc phía server. State: `isModalOpen`, `editingFurniture` (null = tạo mới), `isDeleteDialogOpen`, `deletingFurniture`.
- Hiển thị giá/ngày bằng `useFormatPrice`, `useFormatDate`; badge `active`/`inactive`.

## Service / quyền

- `services/furniture/furniture.service.ts` (`furnitureApi`): `GET/POST /landlords/furnitures`, `PUT/DELETE /landlords/furnitures/:id`. Type: `types/furniture.ts`.
- Quyền: `furniture:create`, `furniture:edit`, `furniture:delete`.

## Liên quan

- Gán nội thất vào tòa/phòng nằm ở `BuildingFurnitureLandlord`, `RoomFurnitureLandlord`, không phải ở đây.
