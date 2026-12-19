# pages/StaffManagementLandlord

Chủ trọ quản lý nhân viên (staff): tạo tài khoản, bật/tắt hoạt động, sửa thông tin, gán tòa nhà + phân quyền. Route `/landlord/staff-management` (`routes/private/landlord.route.tsx`, lazyLoad). Cùng file route còn có `/landlord/staff-detail` trỏ thẳng `components/ModalStaffDetail` (route phụ). Không dùng `<Permission>`.

## File chính

| File | Việc |
| --- | --- |
| `index.tsx` | re-export `StaffManagementLandlord` |
| `StaffManagementLandlord.tsx` | Trang: thống kê (tổng/hoạt động/ngưng/số tòa), tìm kiếm, lọc trạng thái, bảng, phân trang, switch kích hoạt |
| `components/CreateStaffAccount.tsx` | Modal tạo staff: form thông tin + chọn tòa (`useGetBuildingsQuery`) + chọn quyền (`useGetPermissionsQuery`) |
| `components/ModalEditStaffPermissions.tsx` | Sửa quyền + tòa được gán của staff |
| `components/ModalStaffDetail.tsx` | Xem chi tiết staff; mở `ModalEditStaffInfo` |
| `components/ModalEditStaffInfo.tsx` | Sửa thông tin staff (`updateStaffInfo`) |
| `components/InactiveStaffAccount.tsx` | Dialog xác nhận bật/tắt tài khoản |
| `components/StaffActionsGuide.tsx` | Khối hướng dẫn thao tác (tĩnh) |

## Luồng/state
- `useGetStaffListQuery()` lấy TOÀN BỘ danh sách một lần; **tìm kiếm (email/họ tên/SĐT, debounce 700ms), lọc `isActivated`, phân trang (mặc định 20) đều làm client-side** bằng `useMemo`.
- `selectedStaff` + cờ `isDetailOpen / isCreateOpen / isEditPermissionsOpen / isActivatedOpen` điều khiển các modal.
- Bật/tắt: `updateStaffStatus({staffId, body:{isActive: !hiện tại}})` rồi `refetch()` + toast.

## Service/type
- `services/staff/staff.service.ts` (`staffApi`, tag `Staff`): `getStaffList` GET `/landlords/staffs/list`, `getPermissions` GET `/landlords/staffs/permissions`, `getPermissionsByAccountId`, `createStaff` POST `/landlords/staffs/create`, `updateStaffStatus|Info|Permissions` PATCH `/landlords/staffs/:id/(status|info|permissions)`; `firstTimeChangePassword` POST `/auth/change-password-first` (dùng ở trang Auth). Type: `types/staff.ts` (`IStaff`, `IPermission`).
- Mã quyền dạng `"<module>:<action>"` chính là thứ `<Permission>` kiểm tra ở các trang khác.

## Lưu ý
- Dữ liệu staff lồng: `staff.accountId.{email,isActivated,userInfo}`, `staff.assignedBuildings[]`; `staffId` gửi API là `staff._id` (không phải accountId).
- Lỗi lấy từ `error.data.message`.
