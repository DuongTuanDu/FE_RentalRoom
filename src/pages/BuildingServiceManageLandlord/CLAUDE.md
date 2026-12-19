# pages/BuildingServiceManageLandlord

Chủ trọ/staff quản lý dịch vụ của từng tòa nhà (internet, nước, ...). Route `/landlord/building-services` (`routes/private/landlord.route.tsx`, lazyLoad). Khác `ServiceManageLandlord` (gói dịch vụ).

## File

| File | Việc |
| --- | --- |
| `BuildingServiceManageLandlord.tsx` | Chọn tòa nhà (`BuildingSelectCombobox` từ `pages/FloorManageLandlord/components`), checkbox "Bao gồm dịch vụ đã xóa", bảng dịch vụ, tạo/sửa/xóa/khôi phục |
| `components/ModalBuildingService.tsx` | Form (controlled: nhận `formData`/`setFormData` từ cha): loại `name`, `label`, mô tả, `chargeType`, `fee`, `currency`; có xử lý riêng cho loại `water` |
| `components/DeleteBuildingServicePopup.tsx` | Popup xác nhận xóa |
| `components/BuildingServiceActionsGuide.tsx` | Hướng dẫn thao tác (UI tĩnh) |

## Luồng/state

- `selectedBuildingId` tự chọn tòa active đầu tiên. `useGetBuildingservicesQuery({buildingId, includeDeleted})`.
- `formData` (mặc định `name:'internet'`, `chargeType:'perRoom'`, `fee:0`, `VND`) + `isEdit` + `selectedService` điều khiển modal. Validate tay: bắt buộc `label`, `fee >= 0` (toast).
- Dịch vụ đã xóa (soft delete) khôi phục được: `handleRestoreService` -> `createRestoreBuildingservices`.

## Service (`services/building-services/building-services.service.ts`, type `types/building-services.ts`)

`/landlords/buildings/:buildingId/services` (GET, POST) · `/:id` (PUT, DELETE) · `/:id/restore`. Tag `BuildingServices`.

## Quyền staff

`service:create` (nút Thêm), `service:edit`, `service:delete` (nút từng dòng).
