# pages/NotificationManageLandlord

Landlord/staff soạn & quản lý thông báo đã gửi cho người thuê. Route `/landlord/notifications` (`landlord.route.tsx`, lazyLoad). (Chuông thông báo nhận nằm ở `layouts/NotificationDropdown`, không phải ở đây.)

## File

| File | Việc |
| --- | --- |
| `NotificationManageLandlord.tsx` | Danh sách thông báo đã gửi + tìm kiếm + lọc loại + phân trang + xóa |
| `components/ModalCreateNotification.tsx` | Dialog tạo/sửa: title, content, type, ảnh (tối đa 10), chọn phạm vi nhận |
| `components/ModalViewNotification.tsx` | Xem chi tiết; có `notification.link` thì `navigate(link)` |
| `components/NotificationActionsGuide.tsx` | Khối hướng dẫn thu gọn (Collapsible), tĩnh |

## Luồng / state

- `useGetSentNotificationsQuery()` lấy hết, **lọc/tìm/phân trang client** (`searchQuery` trên title+content, `filterType`, `currentPage`, `pageLimit`=20), bỏ `isDeleted`.
- Loại (`typeLabels`): `general`, `bill`, `maintenance`, `reminder`, `event`.
- State dialog: `isModalOpen` + `editingNotification` (null = tạo), `isViewModalOpen` + `viewingNotification`, `isDeleteDialogOpen` + `deletingNotification`.
- Form tạo: `scope` = `buildings | floors | rooms`; chọn tòa (`useGetBuildingsQuery` limit 100) → tầng (`useGetFloorsQuery`) → phòng (`useGetRoomsQuery`); component con `FloorsByBuilding` query tầng theo tòa được tick. Gửi `FormData`: `title, content, type, target` (JSON string `{buildings|floors|rooms:[ids]}`), `images` (file thô, không qua Cloudinary).

## Service

- `services/notification/notification.service.ts` (type `types/notification.ts`): `createNotification` POST `/landlords/notifications`, `updateNotification` PATCH `/landlords/notifications/:id`, `deleteNotification`, `getSentNotifications` (`/landlords/notifications/my-sent`); tag `Notifications`.
- Quyền staff: `notification:create` (nút Tạo), `notification:edit`, `notification:delete`.

## Lưu ý

- Khi sửa, `scope` bị reset về `"buildings"`; ảnh cũ chỉ hiển thị preview (`editingNotification.images`).
- Validate bắt buộc chọn ít nhất 1 tòa, kể cả khi scope là floors/rooms.
- Các endpoint nhận (`getMyNotifications*`, `markNotificationAsRead*`, unread count) nằm cùng service nhưng thuộc dropdown/`useNotification`, không dùng ở trang này.
