# pages/PostManageLandlord

Quản lý bài đăng cho thuê của landlord/staff. Route `/landlord/posts` (`landlord.route.tsx`, lazyLoad). Xem chi tiết → `/landlord/posts/<slug>-<id>` (`pages/PostDetail`).

## File

| File | Việc |
| --- | --- |
| `index.tsx` | `export { default } from './PostManageLandlord'` |
| `PostManageLandlord.tsx` | Lưới thẻ bài đăng, tìm kiếm, lọc nháp, phân trang, mở modal tạo/sửa, xóa |
| `components/ModalPost.tsx` | Dialog tạo/sửa (react-hook-form + zod), editor Slate cho mô tả, upload ảnh, nút AI tạo mô tả |
| `components/RoomMultiSelectCombobox.tsx` | Chọn nhiều phòng trống của tòa (search debounce + phân trang) |
| `components/DeletePostPopover.tsx` | Dialog xác nhận xóa |
| `components/PostActionsGuide.tsx` | Khối hướng dẫn thu gọn, tĩnh |
| `const/data.ts` | `STATUS_OPTIONS/LABELS/COLORS` (`active`, `hidden`, `expired`) |

## Luồng / state

- `useGetPostsQuery({page, limit=12, isDraft})` (server phân trang + lọc nháp: tất cả / nháp / đã đăng). Ô tìm kiếm (debounce) **lọc client** trên trang hiện tại theo title/address/description.
- `editingPost` null = tạo mới; `handleSubmitPost(formData)` gọi `createPost` hoặc `updatePost({id,data})`, đóng modal, toast. Tạo xong gợi ý thiết lập lịch xem phòng (link tới `/landlord/availability-management`).
- `ModalPost`: chọn tòa → `useGetVacantRoomsByBuildingIdQuery` tự điền `address`, `priceMin/Max`, `areaMin/Max` từ các phòng trống; `roomIds` bắt buộc ≥1; `isDraft`; mô tả = `slateToHtml(slateValue)` (dùng `SlateEditor`/`slateHelpers` của `TermManagement`); AI: `useAiGeneratePostMutation` → HTML → `htmlToSlate` (cần đủ thông tin cơ bản + tòa). Submit là `FormData` (`title, description, price/area min-max, address, buildingId, roomIds[], isDraft, images[]`) - ảnh gửi file thô, không qua Cloudinary.

## Service / quyền

- `services/post/post.service.ts` (tag `Post`): `getPosts` (`/landlords/posts`), `createPost` (POST), `updatePost` (`/landlords/posts/:id`), `softDeletePost` (`/landlords/posts/:id/soft-delete`), `aiGeneratePost` (`/landlords/posts/ai-generate`), `getVacantRoomsByBuildingId` (`/landlords/posts/:buildingId/info`). Type `types/post.ts`.
- Quyền staff: `post:create` (nút Tạo), `post:edit`, `post:delete`; nút "Xem" không bọc quyền.

## Lưu ý

- Xóa là soft-delete; list hiển thị badge `status` (+ "Bản nháp" khi `isDraft`).
- Tìm kiếm chỉ trên trang đang tải (không gửi keyword lên server).
