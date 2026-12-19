# pages/WasherManagement

Chủ trọ/staff quản lý thiết bị giặt/sấy theo tầng của tòa, có trạng thái realtime. Route `/landlord/laundry-devices` (`routes/private/landlord.route.tsx`, lazyLoad). Không dùng `<Permission>`. (Màn xem của người thuê: `pages/Washer`.)

## File chính

| File | Việc |
| --- | --- |
| `index.tsx` | re-export |
| `WasherManagement.tsx` | Trang: chọn tòa/tầng, lọc trạng thái, danh sách thiết bị, thêm/sửa/xóa |
| `components/WasherModal.tsx` | Dialog tạo/sửa thiết bị |
| `components/DeleteLaundryPopover.tsx` | Xác nhận xóa |
| `components/LaundryActionsGuide.tsx` | Hướng dẫn (tĩnh) |

## Luồng/state
- `selectedBuildingId` (chọn bằng `useGetBuildingsQuery`), `selectedFloorId` (`useGetFloorsQuery`, reset khi đổi tòa), `statusFilter` (`all|running|idle|unknown`).
- `useGetLaundryFloorsQuery({buildingId, floorId?, status?})`, `skip` khi chưa chọn tòa.
- **Realtime:** `useEffect` lấy `socketService.getSocket()`, emit `join_laundry_building` với `{buildingId, floorId, status}`, nghe `laundry_building_status` (ghi đè `realtimeDevices`) và `laundry_error` (toast); cleanup emit `leave_laundry_building`. `laundryDevices = realtimeDevices ?? dữ liệu query`.
- Thêm thiết bị **bắt buộc đã chọn tầng** (toast cảnh báo nếu chưa). Sửa/xóa dùng `editingDevice`/`deletingDevice`.

## Service/type
- `services/laundry/laundry.service.ts` (tag `Laundry`): GET `/landlords/buildings/:buildingId/laundry-devices`; POST `/landlords/floors/:id/laundry-devices`; PATCH/DELETE `/landlords/floors/:id/laundry-devices/:deviceId`. Type: `types/laundry.ts` (`IWasherItem`; `type` washer/dryer, `status` running/idle/unknown).

## Lưu ý
- Khi đang có `realtimeDevices` thì danh sách hiển thị là dữ liệu socket, không phải cache RTK (nên invalidate tag sau mutation không đổi UI ngay nếu socket không đẩy lại).
- Còn nhiều `console.log` debug trong effect socket.
