# pages/PostDetail

Chi tiết bài đăng, 2 phiên bản theo ngữ cảnh. `slug` dạng `<slug>-<id>`; id = phần sau dấu `-` cuối cùng (`slug.split("-").pop()`).

## Route

- `PostDetailResident.tsx`: public `config.postDetailUserPath` (`/posts/:slug`), trong `routes/common/home.route.tsx` (lazyLoad). Khách, người thuê đều vào được.
- `PostDetail.tsx` (`index.tsx` re-export cái này): `/landlord/posts/:slug` trong `landlord.route.tsx` (lazyLoad), landlord/staff xem bài của mình.

## File

| File | Việc |
| --- | --- |
| `PostDetail.tsx` | Bản landlord: `useGetPostDetailsQuery(id)` → `{post, building, rooms, services, regulations}`; chỉ xem, nút Back `navigate(-1)` |
| `PostDetailResident.tsx` | Bản công khai: `useGetPostDetailsResidentsQuery(id)`, đánh giá tòa (`useGetBuildingRatingsQuery`, limit 1), CTA đặt lịch / yêu cầu hợp đồng, xem chi tiết tòa |
| `components/ImageGallery.tsx` | Gallery ảnh (state `index`) dùng cho cả 2 bản |
| `components/BookingAppointment.tsx` | Modal đặt lịch xem phòng: lịch tháng, khung giờ trống, tên/SĐT/ghi chú |
| `components/CreateContact.tsx` | Modal yêu cầu tạo hợp đồng: tên, SĐT (validate regex SĐT VN), chọn phòng, ghi chú. Giữ bản nháp khi đóng/mở lại, chỉ reset (về tên/SĐT trong hồ sơ) sau khi gửi thành công; ở `MyAppointment` modal bị unmount khi đóng nên bản nháp không giữ được |

## Luồng / state (Resident)

- `visibleRooms` = phòng `status === "available"` hoặc `isSoonAvailable`; `hasBookableRooms=false` → nút "Hết phòng trống" bị disable.
- `isBookingModalOpen` → `BookingAppointment`: `useGetAvailableSlotsQuery({buildingId,startDate,endDate})` (khoảng hôm nay → +3 tuần, skip khi modal đóng) → `useCreateAppointmentMutation` gửi `{postId,buildingId,date,timeSlot(startTime),contactName,contactPhone,tenantNote}`.
- `isContactModalOpen` → `CreateContact` → `useCreateContactRequestMutation` → xong `navigate(config.contactRequestPath)`.
- Cả 2 modal tự điền tên/SĐT từ `useGetProfileQuery` (skip khi chưa `isAuthenticated`).
- `selectedBuildingId` → `BuildingDetailModal` (từ `pages/DetailBuilding`); nút "Xem chi tiết" tòa chỉ hiện khi có `userId` (đã đăng nhập).

## Service

- `services/post/post.service.ts`: `getPostDetails` (`/landlords/posts/:id`), `getPostDetailsResidents` (`/posts/:id`).
- `services/room-appointment/room-appointment.service.ts`: `getAvailableSlots` (`/bookings/available-slots/:buildingId`), `createAppointment` (POST `/bookings`).
- `services/contact-request/contact-request.service.ts`: `createContactRequest` (POST `/contacts`).
- `services/building-rating/rating.service.ts` (`/ratings/:buildingId`). Không có `<Permission>`.

## Lưu ý

- `BookingAppointment` và `CreateContact` cũng được `pages/MyAppointment` import dùng lại.
- Nút đặt lịch/yêu cầu hợp đồng không kiểm tra đăng nhập tại trang này; việc chặn khách (nếu có) nằm ở API/interceptor, chưa thấy ở FE.
- Có đoạn "Wifi mạnh" hardcode trong card thông tin của bản Resident.
