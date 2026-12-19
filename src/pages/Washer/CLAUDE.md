# pages/Washer

Màn người thuê (resident) xem trạng thái máy giặt/sấy của tòa mình đang ở (chỉ đọc). **Hiện KHÔNG có route hoạt động**: dòng `<Route path={config.washerPath} ...>` (import `@/pages/Washer`) trong `routes/private/resident.route.tsx` đang bị comment; `config.washerPath = '/washers'`.

## File
| File | Việc |
| --- | --- |
| `index.tsx` | re-export |
| `Washer.tsx` | Toàn bộ màn hình (không có `components/`) |

## Luồng/state
- `useGetMyRoomQuery()` (`services/room`) lấy phòng của tôi -> `buildingId = data.room.building._id`; đang tải thì hiện spinner, chưa có phòng thì hiện thông báo trống.
- `useGetLaundryFloorsQuery({buildingId, status?})` (skip khi chưa có buildingId); `statusFilter` `all|running|idle|unknown`.
- Realtime giống `WasherManagement` (không có `floorId`): emit `join_laundry_building`, nghe `laundry_building_status` / `laundry_error`, cleanup `leave_laundry_building`; ưu tiên `realtimeDevices` hơn dữ liệu query.
- `stats` (useMemo): tổng, đang chạy, rảnh, số máy giặt, số máy sấy.

## Service/type
- `services/laundry/laundry.service.ts` (xem `WasherManagement/CLAUDE.md`), `services/socket/socket.service.ts`, `types/laundry.ts`.

## Lưu ý
- Muốn bật lại: bỏ comment route trong `resident.route.tsx` (và thêm menu nếu cần).
- Còn `console.log` debug trong effect socket.
