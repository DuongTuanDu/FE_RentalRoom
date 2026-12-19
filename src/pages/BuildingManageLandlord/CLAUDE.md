# pages/BuildingManageLandlord

Chủ trọ/staff quản lý tòa nhà. Route `/landlord/buildings` (`routes/private/landlord.route.tsx`, lazyLoad). Staff mặc định vào đây sau login.

## File

| File | Việc |
| --- | --- |
| `BuildingManageLandlord.tsx` | Bảng tòa nhà: search (debounce), phân trang server, Switch bật/tắt `active`/`inactive`, tải template + import Excel, mở modal/drawer |
| `components/ModalBuilding.tsx` | Form tạo/sửa (zod: tên, địa chỉ, `eIndexType`/`ePrice` điện, `wIndexType`/`wPrice` nước, mô tả...) |
| `components/ModalQuickBuilding.tsx` | "Tạo nhanh": react-hook-form tạo tòa + số tầng + số phòng/tầng + mặc định phòng (`floors`, `rooms.defaults`, `dryRun`) |
| `components/DrawerBuildingDetail.tsx` | Drawer chi tiết tòa + danh sách đánh giá (xóa đánh giá bởi chủ trọ) |
| `components/AlertDeleteBuilding.tsx` | AlertDialog xóa (trang admin cũng dùng) |
| `components/BuildingActionsGuide.tsx` | Hướng dẫn thao tác (UI tĩnh) |

## Luồng/state

- Search `_.debounce` -> `debouncedSearch`; `useGetBuildingsQuery({q, page, limit})` (mặc định 20/trang).
- `editingBuilding` null -> `createBuilding`, có -> `updateBuilding`; lỗi 409/400 map thông báo riêng.
- Import Excel: `handleDownload` (`downloadImportTemplate`, Blob) + `handleImport(file)` (`importFromExcel`, FormData, input file ẩn qua `openFileDialog`).
- Tạo nhanh -> `createQuickBuilding`. Đổi trạng thái -> `updateStatus({id,status})`.

## Service (`services/building/building.service.ts`, type `types/building.ts`)

`/landlords/buildings` (GET list, POST) · `/:id` (GET, PUT, DELETE) · `/quick-setup` (POST) · `/:id/status` · `/import-template` · `/import-excel`. Rating: `services/building-rating/rating.service.ts` (`getBuildingRatings`, `deleteRatingByLandlord`).

## Quyền staff

`building:create` bọc cụm nút Tải template/Import/Thêm/Tạo nhanh; `building:edit` bọc nút sửa. Switch trạng thái không bọc Permission.

## Lưu ý

- Nút xóa tòa trong bảng đang bị comment (landlord không xóa được từ UI); `AlertDeleteBuilding` + `handleDeleteBuilding` vẫn còn.
