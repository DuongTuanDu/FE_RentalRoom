# pages/MaintenanceManagement

Xử lý yêu cầu bảo trì của chủ trọ/staff. Route `/landlord/maintenance` (lazyLoad). Phía người thuê: `pages/Maintenance`.

## File chính

| File | Việc |
| --- | --- |
| `MaintenanceManagement.tsx` | Bảng yêu cầu, lọc, phân trang, mở sheet chi tiết/dialog cập nhật |
| `components/MaintenanceDetailSheet.tsx` | Chi tiết + timeline + bình luận (`useGetMaintenanceDetailsQuery`) |
| `components/UpdateMaintenanceDialog.tsx` | Đổi trạng thái (`open|in_progress|resolved|rejected`), gửi `FormData` |
| `components/TimelineItem.tsx`, `CommentItem.tsx` | Dòng timeline, bình luận (sửa/xóa) |
| `components/CreateCommentForm.tsx` | Thêm bình luận |
| `components/MaintenanceActionsGuide.tsx` | Hướng dẫn |

## Luồng/state

- Filter: `searchQuery` (debounce), `statusFilter`, `buildingFilter` (dùng `BuildingSelectCombobox` của `FloorManageLandlord`), `currentPage`, `pageLimit` 20. Item đang chọn cho sheet và dialog cập nhật là state riêng.

## Service / quyền

- `services/maintenance/maintenance.service.ts` (phần `/landlords/maintenance`): list, `GET :id`, `PATCH :id`, `POST|PUT|DELETE :id/comment[/:commentId]`. Type `types/maintenance.ts`.
- Quyền: chỉ `maintenance:edit` (bọc nút cập nhật); thao tác bình luận không bọc `<Permission>`.
