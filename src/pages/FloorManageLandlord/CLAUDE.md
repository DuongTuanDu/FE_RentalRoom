# pages/FloorManageLandlord

Quản lý tầng của tòa nhà. Route `/landlord/floors` (`routes/private/landlord.route.tsx`, lazyLoad), role landlord/staff. `index.tsx` chỉ re-export.

## File chính

| File | Việc |
| --- | --- |
| `FloorManageLandlord.tsx` | Trang chính: chọn tòa nhà, bảng tầng, phân trang, bật/tắt trạng thái, mở các modal |
| `components/BuildingSelectCombobox.tsx` | Combobox chọn tòa nhà (gọi `useGetBuildingsQuery`), **được page khác dùng lại** (`InvoiceManagement`, `MaintenanceManagement`) |
| `components/ModalFloor.tsx` | Form tạo/sửa 1 tầng |
| `components/ModalQuickFloor.tsx` | Tạo nhanh nhiều tầng (tự gọi `useQuickCreateFloorMutation`) |
| `components/DeleteFloorPopover.tsx` | Xác nhận xóa |
| `components/FloorActionsGuide.tsx` | Hộp hướng dẫn thao tác |

## Luồng/state

- `selectedBuildingId`: tự chọn tòa nhà đầu tiên (limit 10) khi mở; đổi tòa → reset `currentPage=1`. Query tầng `skip` khi chưa có tòa nhà.
- State khác: `currentPage`, `pageSize` (mặc định 10), `selectedFloor` (null = tạo mới, có = sửa), `floorToDelete`, cờ mở 3 modal.
- Switch trong bảng đổi `active` ↔ `inactive` qua `updateStatusFloor`.

## Service / quyền

- `services/floor/floor.service.ts` (`floorApi`): `GET /landlords/floors`, `POST /landlords/floors`, `PUT /landlords/floors/:id`, `DELETE /landlords/floors/:id/hard-delete`, `PATCH /landlords/floors/:id/status`, `POST /landlords/floors/quick-create`. Type: `types/floor.ts`. Tòa nhà: `services/building/building.service`.
- Quyền: `floor:create`, `floor:edit`, `floor:delete` (bọc `<Permission>` trong trang chính).

## Lưu ý

- Xóa là hard-delete (endpoint `/hard-delete`).
