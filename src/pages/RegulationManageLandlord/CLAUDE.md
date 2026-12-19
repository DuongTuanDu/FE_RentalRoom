# pages/RegulationManageLandlord

Quản lý nội quy của tòa nhà (landlord/staff). Route `/landlord/regulations` (lazyLoad, `LayoutLandlord`).

| File | Việc |
| --- | --- |
| `index.tsx` | Re-export |
| `RegulationManageLandlord.tsx` | Trang chính: chọn tòa nhà, bảng nội quy, phân trang, mở modal/drawer/xóa |
| `components/ModalRegulation.tsx` | Dialog tạo/sửa (`IRegulationRequest`) |
| `components/RegulationDetailDrawer.tsx` | Drawer xem chi tiết (dùng `useFormatDate`) |
| `components/DeleteRegulationPopover.tsx` | Xác nhận xóa |
| `components/RegulationActionsGuide.tsx` | Hướng dẫn thao tác (collapsible, chỉ UI) |

## Luồng/state
- State: `selectedBuildingId` (tự chọn tòa đầu tiên từ `useGetBuildingsQuery` status active), `currentPage`, `pageLimit` (mặc định 20), cờ mở modal/drawer/xóa + item đang chọn.
- `useGetRegulationsQuery` theo tòa + phân trang; create/update/delete là mutation rồi invalidate tag `Regulation`.

## Service/type/quyền
- `services/regulation/regulation.service.ts` (`regulationApi`): `/landlords/regulations` (GET list, POST), `/landlords/regulations/:id` (PUT, DELETE). Type `types/regulation.ts`. Tòa nhà từ `services/building`.
- Quyền: `regulation:create` (nút thêm), `regulation:edit`, `regulation:delete`.
