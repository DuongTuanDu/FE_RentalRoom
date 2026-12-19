# pages/MyRoom

"Phòng của tôi" cho người thuê: thông tin phòng/tòa, đồ đạc, chỉ số điện nước, bạn cùng phòng, thiết bị giặt sấy, tạo yêu cầu bảo trì. Route `config.myRoomPath` (`/my-rooms`), `resident.route.tsx`, lazyLoad.

## File

| File | Việc |
| --- | --- |
| `MyRoom.tsx` | Màn chính (~815 dòng): gallery ảnh, thông tin phòng/hợp đồng, đồ đạc, chọn phòng khác, ghép các card con, modal bảo trì + chi tiết tòa nhà |
| `components/RoommateList.tsx` | Danh sách bạn cùng phòng, thêm/xóa/rời; quyền theo `isMainTenant`, `canAddMore` từ API |
| `components/RoommateCard.tsx` | 1 thẻ roommate; nút xóa (`canRemove`) hoặc "rời phòng" (`isMe` và không phải chủ hợp đồng) có AlertDialog |
| `components/AddRoommateDialog.tsx` | Tìm user (debounce) → chọn nhiều `selectedUserIds` → thêm |
| `components/DeleteRoommateDialog.tsx` | Xác nhận xóa roommate |
| `components/RoommateDetailSheet.tsx` | Sheet chi tiết roommate (`useGetRoommateDetailQuery`) |
| `components/LaundryDevicesCard.tsx` | Thiết bị giặt sấy của tòa, lọc theo status, cập nhật realtime qua socket |
| `components/index.ts` | barrel export |

## Luồng / state

- `useGetMyRoomQuery()` → `data.room` (phòng mặc định) + `availableRooms` (nhiều phòng/hợp đồng). Nếu `availableRooms.length > 1` có bộ chọn phòng → `selectedRoomId` (null = phòng mặc định).
- Thông tin hiển thị (tòa, phòng, điện nước, đồ đạc) lấy từ `useGetPostRoomDetailsQuery(roomId)` (2 hook, skip xen kẽ theo `selectedRoomId`); chỉ giữ `currentContract/tenants/contractRoommates` từ my-room.
- Hợp đồng của phòng đang chọn có `status === "upcoming"` → `isUpcomingContract`: tắt `canManage` của `RoommateList` (không thêm roommate) và disable nút tạo bảo trì.
- Bảo trì: `CreateMaintenanceModal` import từ `pages/Maintenance/components` (state `isCreateMaintenanceOpen`, `selectedFurnitureId`, `selectedBuildingId`). Chi tiết tòa: `BuildingDetailModal` từ `pages/DetailBuilding`.
- Laundry: `useGetLaundryFloorsQuery({buildingId,status})`, socket `join_laundry_building`, nghe `laundry_building_status`/`laundry_error`; `realtimeDevices` ghi đè dữ liệu query.

## Service

- `services/room/room.service.ts`: `getMyRoom` (`/rooms/my-room`), `getRoommatesByRoomId` (`/roommates/:roomId`), `getRoommateSearch` (`/roommates/search?q`), `getRoommateDetail`, `addRoommate` (`/roommates/add`), `removeRoommate` (`/roommates/remove`), `leaveRoommate` (`/roommates/leave`).
- `services/post/post.service.ts`: `getPostRoomDetails` (`/posts/rooms/:id`). `services/laundry/laundry.service.ts`: `getLaundryFloors`. `services/socket/socket.service.ts`.
- Không có `<Permission>`.

## Lưu ý

- Chỉ người thuê chính (`isMainTenant` trong response roommates) mới thêm/xóa roommate.
- `LaundryDevicesCard` gọi endpoint `/landlords/buildings/:id/laundry-devices` dù dùng ở trang resident.
- Nhiều chỗ `(error as any)?.message.message` (không optional chain ở `.message` thứ hai).
