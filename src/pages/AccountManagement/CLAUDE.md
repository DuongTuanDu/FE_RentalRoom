# pages/AccountManagement

Admin quản lý tài khoản người dùng. Route `/admin/account-management` (`routes/private/admin.route.tsx`, `LayoutAdmin`). `index.tsx` chỉ re-export.

## File

| File | Việc |
| --- | --- |
| `AccountManagement.tsx` | Bảng tài khoản: tìm kiếm, lọc role, phân trang, bật/tắt trạng thái |
| `components/ModalAccountDetail.tsx` | Xem chi tiết tài khoản (`useGetAccountByIdQuery`) + đổi role (select -> `useUpdateAccountRoleMutation`) |
| `components/AlertInactiveAccount.tsx` | AlertDialog xác nhận khóa/mở khóa (`AlertToggleAccountStatus`, prop `isActive`) |
| `components/AccountActionsGuide.tsx` | Hướng dẫn thao tác (UI tĩnh) |

## Luồng/state

- Search có debounce 700ms (lodash) -> `debouncedSearch`, reset `currentPage=1`.
- **Phân trang + lọc role làm phía client**: gọi `useGetAccountsQuery({page:1, limit:1000, search})` rồi `filter` theo `roleFilter` và `slice` theo `currentPage/pageLimit` (mặc định 20). Danh sách role trong filter = `uniq` role của dữ liệu tải về.
- Toggle status: chọn account -> `AlertInactiveAccount` -> `updateAccountStatus({id})` -> toast + `refetch()`.
- Mở chi tiết: `selectedAccount` + `isAccountDetailOpen`.

## Service (`services/account/account.service.ts`, type `types/account.ts`)

`getAccounts` GET `/admin/accounts` · `getAccountById` GET `/admin/accounts/:id` · `updateAccountStatus` PATCH `/admin/accounts/:id/status` · `updateAccountRole` PATCH `/admin/accounts/:id/role`. Tag `Account` (mutation invalidate).

## Lưu ý

- Không có `<Permission>` (chỉ admin).
- `ModalAccountDetail` ép kiểu role `"admin" | "landlord" | "tenant"`, trong khi app dùng `resident` cho người thuê - kiểm tra lại nếu đổi role lỗi.
- Chỉ lấy tối đa 1000 tài khoản.
