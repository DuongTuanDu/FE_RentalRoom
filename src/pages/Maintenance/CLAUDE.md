# pages/Maintenance

Yêu cầu bảo trì của người thuê. Route `config.maintenancePath` (`/maintenance`) trong `resident.route.tsx`, role `resident` (lazyLoad). Phía chủ trọ: `MaintenanceManagement`.

## File chính

| File | Việc |
| --- | --- |
| `Maintenance.tsx` | Danh sách dạng thẻ (9/trang), lọc trạng thái + tìm kiếm, nút tạo mới |
| `components/CreateMaintenanceModal.tsx` | Form tạo yêu cầu (zod): category, mô tả, ảnh. `furnitureId` chỉ bắt buộc khi `category="furniture"`; dữ liệu phòng/nội thất lấy từ `useGetPostRoomDetailsQuery` (`post.service`) |
| `components/MaintenanceDetailModal.tsx` | Chi tiết + thêm bình luận (`useCreateCommentTenantMutation`) |
| `components/TimelineItemTenant.tsx`, `CommentItemTenant.tsx` | Timeline và bình luận, sửa/xóa bình luận |

## Luồng/state

- State: `statusFilter` (`all|open|in_progress|resolved|rejected`), `searchQuery`, `currentPage`, `pageLimit` cố định 9, `selectedMaintenance` (id), `isCreateModalOpen`. Phòng hiện tại lấy bằng `useGetMyRoomQuery` (`room.service`).
- Tạo yêu cầu gửi `FormData` (có file ảnh, state `uploadingImages`).

## Service

- `services/maintenance/maintenance.service.ts` (phần tenant): `GET /maintenance/my-room`, `POST /maintenance`, `GET /maintenance/:id`, `POST|PUT|DELETE /maintenance/:id/comment[/:commentId]`. Type `types/maintenance.ts`.
- Không dùng `<Permission>`.
