# middleware

Duy nhất `socket.middleware.ts`: Redux middleware (đăng ký trong `store/store.ts`) nối realtime với cache thông báo.

## Luồng

- Mỗi action đi qua: nếu `state.auth.accessToken` có và socket chưa kết nối → `socketService.connect(token)` + `attachSocketListeners`.
- `auth/setLogin` có `payload.accessToken` → connect + gắn listener. `auth/setLogout` → gỡ listener + `socketService.disconnect()`.
- Dùng `services/socket/socket.service.ts` (URL = `VITE_APP_SOCKET_URL` || `VITE_APP_API_URl`).

## Sự kiện socket

| Event | Xử lý |
| --- | --- |
| `new_notification` | `notificationApi.util.updateQueryData` chèn đầu list (`getMyNotificationsResident` nếu role resident, còn lại `getMyNotifications`), tăng `pagination.total`, `toast.info` (role khác resident có nút "Xem ngay" → `window.location.href = notification.link`) |
| `unread_count_increment` | Đặt `isRead=false` cho phần tử đầu tiên |
| `notification_updated` | `Object.assign` vào thông báo trùng id + toast success |
| `connect/disconnect/connect_error` | Chỉ log; `disconnect` reset cờ để gắn lại |

## Lưu ý

- Cờ chống gắn trùng listener: `window.__SOCKET_LISTENERS_ATTACHED__`.
- Chỉ cập nhật cache khi query thông báo (args `undefined`) đã được tải; chưa có cache thì không chèn gì.
- `unread_count_increment` chỉ đánh dấu phần tử đầu (không đếm theo `increment`); với landlord/staff "chưa đọc" dựa vào `readBy` nên đoạn này chủ yếu có nghĩa với resident.
- Thêm event mới: viết handler trong `attachSocketListeners` và `socket.off` tương ứng trong `detachSocketListeners`.
