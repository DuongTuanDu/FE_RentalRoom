# pages/ContractTemplateManagement

Landlord/staff quản lý **mẫu hợp đồng** (CRUD + xem trước PDF). Route `/landlord/contracts-template` (lazyLoad). `index.tsx` re-export.

| File | Việc |
| --- | --- |
| `ContractTemplateManagement.tsx` | Danh sách mẫu, mở modal tạo/sửa, xóa, xem trước PDF |
| `components/CreateEditContractTemplateModal.tsx` | Form tạo/sửa mẫu (chọn điều khoản + nội quy) |
| `components/TermMultiSelectCombobox.tsx` | Chọn nhiều điều khoản (`useGetTermsQuery`) |
| `components/RegulationMultiSelectCombobox.tsx` | Chọn nhiều nội quy (`useGetRegulationsQuery`) |
| `components/DeleteContractTemplateDialog.tsx` | Xác nhận xóa |
| `components/ContractTemplateActionsGuide.tsx` | Hướng dẫn tĩnh |

## Service / type
- `services/contract-template/contract-template.service.ts` (`/landlords/contract-templates`): `useGetContractTemplatesQuery`, `useCreateContractTemplateMutation`, `useUpdateContractTemplateMutation`, `useDeleteContractTemplateMutation`, `useLazyGetPreviewContractPdfQuery` (`/preview-pdf`). Type `types/contract-template`.
- Dùng thêm `services/term` (`types/term`) và `services/regulation` (`types/regulation`).

## Lưu ý
- Không dùng `<Permission>`.
- Path là `contracts-template` (khác `contracts` của `ContractManagement`), dễ nhầm.
