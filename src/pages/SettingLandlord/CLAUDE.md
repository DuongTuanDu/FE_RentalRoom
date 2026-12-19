# pages/SettingLandlord

Màn hình cài đặt: đổi mật khẩu. Dùng CHUNG cho landlord/staff (`/landlord/settings`) và resident (`config.settingPath`, `/settings`, trong `LayoutUser`). Một file, không có `components/`.

| File | Việc |
| --- | --- |
| `index.tsx` | Re-export |
| `SettingLandlord.tsx` | Form đổi mật khẩu: mật khẩu cũ / mới / xác nhận, nút ẩn-hiện từng ô |

## Luồng/state
- Validation: `hooks/setting/useValidateChangePasswordForm.hook` (trả `errors`, type `IChangePasswordRequest`).
- Submit → `useChangePasswordMutation` (`services/auth/auth.service.ts`) → toast thành công/lỗi (`error.message.message`).
- `useGetProfileQuery` chỉ để lấy `user.role`: resident được thêm padding `py-6`, không đổi hành vi khác.
- State cục bộ: 3 cờ `show*Password`.

## Lưu ý
- Tên "Landlord" gây hiểu nhầm: resident cũng dùng page này. Không dùng `<Permission>`.
