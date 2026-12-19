# pages/Profile

Hồ sơ cá nhân của người thuê (resident). Route `config.profilePath` (`/profile`) trong `routes/private/resident.route.tsx` (lazyLoad). Landlord dùng `pages/ProfileLandlord`, không phải trang này.

## File

| File | Việc |
| --- | --- |
| `index.tsx` | re-export `Profile` |
| `Profile.tsx` | Toàn bộ màn hình (1 file, ~360 dòng): xem + sửa thông tin cá nhân |

## Luồng / state

- `useGetProfileQuery()` → `data.user`; khi có dữ liệu `useEffect` nạp `formData` (`_id, fullName, phoneNumber, dob` định dạng `YYYY-MM-DD`, `gender`) và `address` (string) kèm bản `originalData/originalAddress` để so sánh.
- `address`: chuỗi đơn. Nếu BE trả mảng kiểu cũ thì ghép `address, wardName, districtName, provinceName` thành chuỗi.
- Họ tên sửa inline (`isEditingFullName`, `tempFullName`, nút Check/X); các field khác qua `renderField`; giới tính là `Select` (`male | female | other`).
- `hasChanges()` so với bản gốc → hiện nút Lưu → `handleSaveChanges` gọi `useUpdateProfileMutation({...formData, address})`, toast. Email và role chỉ hiển thị (không sửa).

## Service

- `services/profile/profile.service.ts` (tag `Profile`, type `types/profile.ts`): `getProfile` (GET `/profiles`), `updateProfile` (PUT `/profiles`, invalidate `Profile`).
- `getProfile` có `onQueryStarted` dispatch `setUserInfo(data.user)` vào `auth` slice, nên mỗi lần tải profile là đồng bộ `userInfo` redux (login cũng dựa vào điều này).
- Cùng service còn: `getProvinces/Districts/Wards` (gọi `VITE_APP_API_SHIP_URL`), `updateBankInfo`, `uploadBankQr` (cho landlord, không dùng ở trang này). Không có `<Permission>`.

## Lưu ý

- Không có upload avatar (Avatar chỉ hiển thị chữ cái đầu qua `getInitials`).
- Đổi mật khẩu không nằm ở đây.
- Lưu xong cập nhật `originalData` cục bộ; `userInfo` trong redux được làm mới sau khi query `Profile` refetch (qua `onQueryStarted`).
