# pages/BuildingManagement

Admin quản lý tòa nhà toàn hệ thống. Route `/admin/buildings` (`routes/private/admin.route.tsx`, `LayoutAdmin`). `index.tsx` chỉ re-export.

## File

| File | Việc |
| --- | --- |
| `BuildingManagement.tsx` | Bảng tòa nhà: search (debounce), phân trang server (20/trang), Switch trạng thái, xóa, xem chi tiết |

Không có `components/`: **tái dùng** `../BuildingManageLandlord/components/AlertDeleteBuilding` và `DrawerBuildingDetail`; skeleton `components/TableLoading`.

## Luồng/state

- `useGetBuildingsQuery({q: debouncedSearch, page, limit})`, `totalPages = data.total / limit`.
- `useUpdateStatusMutation` (Switch) và `useDeleteBuildingMutation` (nút xóa -> `AlertDeleteBuilding` -> `handleDeleteBuilding`); `viewingBuilding`/`isDrawerOpen` cho drawer.
- Khác bản landlord: có nút Xóa hoạt động, không tạo/sửa/import.

## Service

Dùng chung `services/building/building.service.ts` (endpoint `/landlords/buildings...`, kể cả vai trò admin) + type `types/building.ts`. Không có service admin riêng.

## Lưu ý

- Không có `<Permission>`.
- Sửa `AlertDeleteBuilding`/`DrawerBuildingDetail` sẽ ảnh hưởng cả trang landlord.
