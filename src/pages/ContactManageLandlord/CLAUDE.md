# pages/ContactManageLandlord

Landlord/staff duyệt **yêu cầu hợp đồng** (contact request) của người thuê, rồi tạo/soạn/ký/gửi hợp đồng. Route `/landlord/contact-management` (`routes/private/landlord.route.tsx`, import thẳng `ContactManageLandlord/ContactManageLandlord`, không qua `index.tsx`).

| File | Việc |
| --- | --- |
| `ContactManageLandlord.tsx` | Bảng yêu cầu: tìm kiếm (debounce), lọc status, phân trang (`currentPage`, `pageLimit`=20), dialog xem chi tiết, dialog duyệt/từ chối kèm `landlordNote` |
| `components/SendContractModal.tsx` | Modal lớn (~1360 dòng) chỉnh hợp đồng vừa tạo, vẽ chữ ký (`react-signature-canvas`, upload Cloudinary qua `helpers/cloudinary`), rồi ký + gửi cho người thuê |
| `components/ContactRequestActionsGuide.tsx` | Hướng dẫn thao tác (tĩnh) |

## Luồng
- `pending` → chọn accepted/rejected → `updateContactStatus({id, status, landlordNote})`.
- Khi accepted: nút tạo hợp đồng → `createContract({ contactId })` → lưu `contractData` → mở `SendContractModal`; `acceptedContactIds` (Set local) đánh dấu contact đã tạo hợp đồng trong phiên.
- Trong modal: `updateContract` → (nếu đã có chữ ký) `signLandlord` → `sendToTenant`.

## Service / type
- `services/contact-request`: `useGetContactsQuery` (GET `/landlords/contacts`), `useUpdateContactStatusMutation` (`/landlords/contacts/:id/status`). Type `types/contact-request` (`IContact`, `ContactStatus`).
- `services/contract`: `useCreateContractMutation` (`POST /landlords/contracts/from-contact`), `useUpdateContractMutation`, `useSignLandlordMutation`, `useSendToTenantMutation`. Type `types/contract`.

## Lưu ý
- Không dùng `<Permission>` trong page này.
- Lọc status vừa gửi lên server vừa lọc lại client trên `data.data` (`useMemo`).
- Phía người thuê tương ứng: `pages/ContactRequest`; quản lý hợp đồng sau đó: `pages/ContractManagement`.
