# pages/ServiceManagement

Admin quản lý gói dịch vụ (package) bán cho chủ trọ. Route `/admin/package-services` (`routes/private/admin.route.tsx`, import trực tiếp, `LayoutAdmin`).

| File | Việc |
| --- | --- |
| `index.tsx` | Re-export |
| `ServiceManagement.tsx` | Bảng gói (giá `useFormatPrice`, ngày `useFormatDate`), nút thêm/sửa/xóa |
| `components/ModalPackage.tsx` | Dialog tạo/sửa (`CreatePackageRequest`) |
| `components/DeletePackagePopover.tsx` | Xác nhận xóa |
| `components/ServicePackageActionsGuide.tsx` | Hướng dẫn thao tác (UI) |

## Luồng/state
- State: `isModalOpen`, item đang sửa, `isDeleteDialogOpen` + item xóa. Không có filter/phân trang: `useGetPackageServicesQuery()` lấy toàn bộ.
- Create/update/delete → mutation, invalidate tag `PackageServices`.

## Service/type
- `services/package-services/package-services.service.ts` (`packageServicesApi`): `/admin/packages` (GET/POST), `/admin/packages/:id` (PUT/DELETE); `CreatePackageRequest` export từ file service. Type `types/package-services.ts` (`IPackage`).
- Không dùng `<Permission>` (chỉ admin).
- Phía landlord mua gói: `pages/ServiceManageLandlord`.
