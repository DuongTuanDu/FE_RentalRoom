# pages/TermManagement

Chủ trọ/staff quản lý điều khoản (term) theo tòa nhà, nội dung rich text. Route `/landlord/terms` (`routes/private/landlord.route.tsx`, lazyLoad).

## File chính

| File | Việc |
| --- | --- |
| `index.tsx` | re-export |
| `TermManagement.tsx` | Trang: chọn tòa, lọc trạng thái, bảng, phân trang, nút tạo/sửa/xóa/xem |
| `components/ModalTerm.tsx` | Dialog tạo/sửa, giữ nội dung ở dạng Slate rồi `slateToHtml` khi submit |
| `components/SlateEditor.tsx` | Trình soạn thảo rich text (thư viện `slate`) |
| `components/slateHelpers.ts` | `htmlToSlate` / `slateToHtml`: chuyển đổi HTML <-> Slate |
| `components/TermDetailSheet.tsx` | Sheet xem chi tiết, tự gọi `useGetTermDetailQuery(id)` |
| `components/DeleteTermPopover.tsx` | Popover xác nhận xóa |
| `components/TermActionsGuide.tsx` | Hướng dẫn thao tác (tĩnh) |

## Luồng/state
- State: `selectedBuildingId`, `selectedStatus`, `currentPage`/`pageLimit` (20), `editingTerm`, `deletingTerm`, `selectedTermId`, cờ modal/dialog/sheet.
- `useGetTermsQuery({buildingId, page, limit, status})` với `skip: !selectedBuildingId` (chưa chọn tòa thì không tải). Phân trang **server-side** (`pagination.total/totalPages`); `useEffect` reset về trang 1 khi đổi tòa/trạng thái.
- Tạo/sửa dùng chung `ModalTerm` (`editingTerm` null = tạo); `handleSubmit` gọi `createTerm`/`updateTerm`.

## Service/type
- `services/term/term.service.ts` (tag `Term`): GET `/landlords/terms/building/:buildingId`, POST `/landlords/terms`, PATCH/DELETE `/landlords/terms/:id`, GET `/landlords/terms/detail/:id`. Type: `types/term.ts`.
- Quyền staff: `term:create` (nút tạo), `term:edit`, `term:delete`.

## Lưu ý
- Mô tả điều khoản lưu dưới dạng **HTML string**; Slate chỉ là dạng soạn thảo tạm. Sửa `slateHelpers.ts` ảnh hưởng cả tạo và sửa.
- Thông báo lỗi lấy `error.message.message` (không phải `error.data.message`).
