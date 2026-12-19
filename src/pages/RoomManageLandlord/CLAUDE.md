# pages/RoomManageLandlord

Quản lý phòng (landlord/staff). Route `/landlord/rooms` (lazyLoad, `LayoutLandlord`).

| File | Việc |
| --- | --- |
| `index.tsx` | Re-export |
| `RoomManageLandlord.tsx` | Trang chính: lọc tòa/tầng/trạng thái/search (debounce), bảng phòng, phân trang, bật/tắt `active`, mở modal/detail/xóa |
| `const/data.ts` | `STATUS_OPTIONS`, `STATUS_COLORS`, `STATUS_LABELS` (available/rented/maintenance) |
| `components/ModalRoom.tsx` | Dialog tạo/sửa phòng, có ảnh (cờ `replaceAllImages`), tầng từ `useGetFloorsQuery` |
| `components/ModalQuickRoom.tsx` | Tạo nhanh nhiều phòng theo tầng (`useQuickCreateMutation`) |
| `components/ImageManager.tsx` | Thêm/xóa ảnh phòng (`useAddRoomImagesMutation`, `useRemoveRoomImagesMutation`) |
| `components/RoomDetail.tsx` | Drawer chi tiết (`useGetRoomByIdQuery`, carousel ảnh) |
| `components/DeleteRoomPopover.tsx`, `RoomActionsGuide.tsx` | Xác nhận xóa / hướng dẫn (UI) |

## Luồng/state
- State: `selectedBuildingId` (mặc định tòa đầu tiên active), `selectedFloorId`, `selectedStatus` ("all"), `searchInput`→`debouncedSearch`, `currentPage`/`pageLimit` (20), `isModalOpen`, `isQuickModalOpen`, `isRoomDetailOpen`.
- `useGetRoomsQuery` + `useGetFloorsQuery` theo tòa; lỗi create/update xử lý theo `error.status` trong `switch`.

## Service/type/quyền
- `services/room/room.service.ts` (`roomApi`, tag `Room`): `/landlords/rooms` (GET, POST — dùng FormData khi có ảnh), `/:id` (GET/PUT/DELETE), `/:id/active` (PATCH), `/:id/images` (POST/DELETE), `/quick-create` (POST). File service còn chứa API resident/roommate (`/rooms/my-room`, `/roommates/*`) dùng ở trang khác. Type `types/room.ts`.
- Quyền: `room:create`, `room:edit`, `room:delete`.
