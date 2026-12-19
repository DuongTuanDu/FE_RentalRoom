# pages/Contracts

Màn hình **resident** xem hợp đồng của mình, ký, xác minh danh tính, yêu cầu gia hạn/chấm dứt. Route `config.contractPath` (`/contracts`) trong `routes/private/resident.route.tsx` (lazyLoad). File chính là `Contract.tsx` (số ít), `index.tsx` re-export.

| File | Việc |
| --- | --- |
| `Contract.tsx` | Bảng hợp đồng, tìm kiếm debounce, lọc status (`sent_to_tenant, signed_by_tenant, signed_by_landlord, completed, voided, terminated`), phân trang 10/20/50/100, giữ cờ mở các dialog |
| `components/ContractDetailSheet.tsx` | Sheet chi tiết (`useGetTenantContractDetailsQuery`) |
| `components/UpdateTenantContractDialog.tsx` | Người thuê điền/sửa thông tin hợp đồng |
| `components/VerifyIdentityDialog.tsx` | Xác minh danh tính trước khi ký |
| `components/SignTenantDialog.tsx` | Vẽ chữ ký (`react-signature-canvas`) + upload Cloudinary, ký |
| `components/RequestExtendDialog.tsx`, `RequestTerminateDialog.tsx` | Gửi yêu cầu gia hạn / chấm dứt |
| `components/TenantActionsGuide.tsx` | Hướng dẫn tĩnh |

## Service (`services/contract/contract.service.ts`, prefix `/contracts`)
`useGetTenantContractsQuery`, `useGetTenantContractDetailsQuery`, `useUpdateTenantContractMutation`, `useSignTenantMutation` (`/:id/sign`), `useVerifyIdentityMutation`, `useRequestExtendMutation`, `useRequestTerminateMutation`, `useDownloadTenantContractMutation`, `useGetUpcomingExpireQuery` (`/upcoming-expire`). Type `types/contract`.

## Lưu ý
- Không dùng `<Permission>`.
- Phía landlord (cùng service, prefix `/landlords/contracts`): `pages/ContractManagement`.
