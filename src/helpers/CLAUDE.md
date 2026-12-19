# helpers

| File | Việc | Dùng ở |
| --- | --- | --- |
| `cloudinary.ts` | `uploadFile({file, type})` → POST unsigned tới `https://api.cloudinary.com/v1_1/<VITE_APP_CLOUDINARY_CLOUD_NAME>/image/upload`, trả `CloudinaryUploadResponse` (`secure_url`, `public_id`…). Preset chọn theo `type`: `"customer"` (mặc định) → `clinskin-upload`, `"admin"` → `clinskin-admin-upload` (export `UPLOAD_CLINSKIN_PRESET`, `UPLOAD_CLINSKIN_ADMIN_PRESET`) | Các form upload ảnh |
| `date.ts` | `formatDateForInput(iso)` → `YYYY-MM-DD` cho `<input type="date">` (theo giờ local), `""` nếu rỗng/sai | `ContractManagement/UpdateContractDialog`, `Contracts/RequestExtendDialog`, `UpdateTenantContractDialog` |
| `validation.ts` | Hàm validate trả `string \| null` (thông báo lỗi hoặc null): `validateContractNo` (chỉ số), `validateCCCD` (12 số), `validatePhone` (10 số, bắt đầu 0), `validateEmail`, `validateRequired(value, fieldName)`, `validateNumber` (> 0) | Form hợp đồng (`ContactManageLandlord/SendContractModal`, `UpdateContractDialog`, `UpdateTenantContractDialog`) |

## Lưu ý

- Cloudinary chỉ upload unsigned bằng preset (tên preset còn tiền tố `clinskin`, thừa kế từ dự án cũ); FE không giữ secret, xóa ảnh phải qua backend. Không dùng `api-client`, gọi `fetch` thẳng.
- Thông báo lỗi trong `validation.ts` là tiếng Việt hardcode, không qua i18n.
