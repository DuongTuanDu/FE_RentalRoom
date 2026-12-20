# pages/ServiceManagement

Admin quản lý gói dịch vụ (package) bán cho chủ trọ. Route `/admin/package-services` (`routes/private/admin.route.tsx`, import trực tiếp, `LayoutAdmin`).

| File | Việc |
| --- | --- |
| `index.tsx` | Re-export |
| `ServiceManagement.tsx` | Thẻ gói (giá `useFormatPrice`, ngày `useFormatDate`): nhãn Dùng thử/Trả phí, Đang hoạt động/Đã tắt, số lượt đăng ký (`subscriptionCount`); nút Bật/Tắt, sửa, xóa. Toast lỗi lấy message BE (`getApiErrorMessage`) |
| `components/ModalPackage.tsx` | Dialog tạo/sửa (`CreatePackageRequest`): ô Loại gói (`paid`/`trial`); trial → giá 0 và khóa ô giá; paid → giá > 0 (zod superRefine). Gói đã có lượt đăng ký: khóa Loại gói + cảnh báo (thời hạn/giá chỉ áp dụng lượt mới, số phòng áp dụng ngay) |
| `components/DeletePackagePopover.tsx` | Xác nhận xóa |
| `components/TogglePackageDialog.tsx` | Xác nhận bật/tắt gói (nút Bật/Tắt chỉ mở dialog, bấm xác nhận mới gọi toggle-active; lỗi thì giữ dialog mở) |
| `components/ServicePackageActionsGuide.tsx` | Hướng dẫn thao tác (UI) |

## Luồng/state
- State: `isModalOpen`, item đang sửa, `isDeleteDialogOpen` + item xóa. Không có filter/phân trang: `useGetPackageServicesQuery()` lấy toàn bộ.
- Create/update/delete/toggle-active → mutation, invalidate tag `PackageServices`.
- Ràng buộc nằm ở BE (`Admin/PackageController.js`): paid giá > 0 (`PAID_PRICE_REQUIRED`), chỉ 1 gói trial đang bật (`TRIAL_PACKAGE_EXISTS`), không đổi loại khi đã có lượt đăng ký (`PACKAGE_TYPE_LOCKED`). FE chỉ hiển thị message BE trả về.

## Service/type
- `services/package-services/package-services.service.ts` (`packageServicesApi`): `/admin/packages` (GET/POST), `/admin/packages/:id` (PUT/DELETE), `/admin/packages/:id/toggle-active` (PATCH, `useTogglePackageActiveMutation`); `CreatePackageRequest` export từ file service. Type `types/package-services.ts` (`IPackage`, `PackageType`; `subscriptionCount` chỉ có khi admin gọi).
- Không dùng `<Permission>` (chỉ admin).
- Phía landlord mua gói: `pages/ServiceManageLandlord`.
