# pages/ContractManagement

Landlord/staff quản lý **hợp đồng** + **yêu cầu gia hạn/chấm dứt**. Route `/landlord/contracts` (lazyLoad `@/pages/ContractManagement`). `index.tsx` re-export.

| File | Việc |
| --- | --- |
| `ContractManagement.tsx` | Container: giữ toàn bộ state (search/lọc/phân trang cho hợp đồng và riêng cho renewal, các cờ mở dialog, lý do/ghi chú) và handler gọi mutation |
| `components/ContractFilters.tsx`, `ContractTable.tsx`, `ContractActionsMenu.tsx` | Lọc, bảng, menu thao tác theo trạng thái hợp đồng |
| `components/ContractDetailSheet.tsx` | Sheet chi tiết (`useGetContractDetailsQuery`) |
| `components/UpdateContractDialog.tsx` (~1200 dòng) | Sửa nội dung hợp đồng (`useUpdateContractMutation`) |
| `components/SignContractDialog.tsx` | Vẽ chữ ký chủ trọ, upload Cloudinary, ký |
| `components/RenewalRequests{Section,Filters,Table}.tsx` | Danh sách yêu cầu gia hạn/chấm dứt của người thuê |
| `ApproveExtensionDialog`, `RejectExtensionDialog`, `TerminateContractDialog`, `RejectTerminateDialog`, `DisableContractDialog`, `DeleteContractDialog`, `ConfirmMoveInDialog` | Dialog xác nhận từng thao tác |
| `ContractActionsGuide.tsx` | Hướng dẫn tĩnh |

## Service (`services/contract/contract.service.ts`, prefix `/landlords/contracts`)
`useGetContractsQuery`, `useGetContractDetailsQuery`, `useUpdateContractMutation`, `useSignLandlordMutation` (`/sign-landlord`), `useSendToTenantMutation`, `useConfirmMoveInMutation`, `useDeleteContractMutation`, `useDisableContractMutation` (`/void`), `useTerminateContractMutation`, `useApproveTerminateContractMutation` / `useRejectTerminateContractMutation`, `useGetRenewalRequestsQuery` (`/renewal-requests`), `useApproveExtensionMutation` / `useRejectExtensionMutation`, `useDownloadContractMutation`, `useCreateCloneContractMutation` (`/clone`). Type `types/contract`.

## Lưu ý
- Không dùng `<Permission>` trong page.
- Hợp đồng được tạo từ `ContactManageLandlord` (`/from-contact`), không tạo ở đây (chỉ clone).
- Phía người thuê: `pages/Contracts`.
