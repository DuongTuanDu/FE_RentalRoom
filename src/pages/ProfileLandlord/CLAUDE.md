# pages/ProfileLandlord

Hồ sơ cá nhân + thông tin ngân hàng của landlord/staff. Route `/landlord/profile` (`routes/private/landlord.route.tsx`, lazyLoad, `LayoutLandlord`). Không có `components/`: toàn bộ logic nằm trong 1 file.

| File | Việc |
| --- | --- |
| `index.tsx` | Re-export |
| `ProfileLandlord.tsx` (~450 dòng) | Card header (avatar/tên, sửa tên inline), card thông tin cá nhân (phone, dob, gender, địa chỉ tỉnh/huyện/xã), card ngân hàng (tên NH, số TK, chủ TK, QR) + modal xem/upload QR |

## Luồng/state
- Mọi field là `useState` riêng, đồng bộ từ `useGetProfileQuery()` (`data.user`) bằng `useEffect`; `refetch` sau khi lưu.
- Lưu thông tin cá nhân → `updateProfile`; lưu ngân hàng → `updateBankInfo`; upload ảnh QR → `uploadBankQr(FormData)` (qua backend, không Cloudinary), sau đó cập nhật `qrUrl`.
- Thông báo bằng `toast` (sonner); lỗi đọc từ `err.message.message`.

## Service
`services/profile/profile.service.ts` (`profileApi`, tag `Profile`): `GET/PUT /profiles`, `PATCH /landlords/bank-info`, `POST /landlords/bank-info/qr-upload`; địa chỉ lấy `GET {API_URL}/master-data/province|district?province_id|ward?district_id` (`useGetProvincesQuery`, `useGetDistrictsQuery`, `useGetWardsQuery`). Không dùng `<Permission>`.

## Lưu ý
- Resident dùng page khác (`pages/Profile`), không dùng file này.
