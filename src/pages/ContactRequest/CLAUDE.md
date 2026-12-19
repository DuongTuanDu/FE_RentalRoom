# pages/ContactRequest

Màn hình **resident** xem/hủy yêu cầu hợp đồng của mình. Route `config.contactRequestPath` (`/contact-requests`) trong `routes/private/resident.route.tsx` (lazyLoad, `LayoutUser`). `/resident/contact-requests` chỉ redirect về đây.

| File | Việc |
| --- | --- |
| `index.tsx` | re-export |
| `ContactRequest.tsx` | Toàn bộ UI (~600 dòng): bảng, tìm kiếm debounce, lọc status (`all/pending/accepted/rejected/cancelled`), phân trang, dialog chi tiết, dialog xác nhận hủy |

## Luồng
- `useGetContactsResidentQuery` (GET `/contacts`) → bảng; dữ liệu còn được lọc/tìm lại client bằng `useMemo`.
- Chỉ yêu cầu `pending` mới có nút hủy (bảng + dialog chi tiết) → `useUpdateContactStatusResidentMutation` (`/contacts/:id/status`, status `cancelled`).
- State cục bộ: `selectedContact`, `viewingContact`, `isCancelDialogOpen`, `isDetailDialogOpen`.

## Service / type
`services/contact-request/contact-request.service.ts`, `types/contact-request` (`IContact`, `ContactStatus`). Không có `<Permission>`. Endpoint tạo yêu cầu (POST `/contacts`) nằm ở service nhưng không gọi từ page này.

Phía landlord: `pages/ContactManageLandlord`.
