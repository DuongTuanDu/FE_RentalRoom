# pages/Auth

Các màn hình xác thực (public). Không có `index.tsx`; route khai báo ở `src/routes/common/auth.route.tsx`, trừ `firstTimeChangePassword` nằm ngoài `GuestRoute`.

## Màn hình (`components/`)

| File | Path | Việc |
| --- | --- | --- |
| `login.page.tsx` | `config.loginPath` | Đăng nhập (+ Google qua `VITE_APP_API_URl/auth/google`). Sau login: tải permissions (staff) + profile → `setIsAuthenticated(true)` → điều hướng theo role (admin → dashboard admin, landlord → dashboard landlord, staff → `/landlord/buildings`, còn lại → home) |
| `register.page.tsx` | `config.registerPath` | Đăng ký → lưu `setEmailVerify` → `config.verifyPath` |
| `veriryOTP.page.tsx` | `config.verifyPath` | Xác thực OTP đăng ký → `config.loginPath` |
| `sendOtp.page.tsx` | `config.sendOtpPath` | Quên mật khẩu: gửi OTP → lưu `setEmailVerify` → `config.resetPasswordPath` |
| `resetPassword.page.tsx` | `config.resetPasswordPath` | Nhập OTP + mật khẩu mới → `config.loginPath` |
| `firstTimeChangePassword.tsx` | `/auth/change-password-first` (hardcode, chưa vào `config.ts`) | Đổi mật khẩu lần đầu (tài khoản do hệ thống cấp), đọc `searchParams`; xong → `/auth/login` |

## Liên quan

- API: `services/auth/auth.service.ts` (`login`, `register`, `sentOTP`, `verifyOTP`, `resetPassword`, `changePassword`, `logout`), state: `services/auth/auth.slice.ts`.
- Guard: `components/GuestRoute.tsx` chặn các trang này khi đã đăng nhập.
- Đăng xuất **không** nằm ở đây: dùng `performLogout()` (`lib/auth-session.ts`), hiện redirect về trang chủ `/`.
- Logic form tách thêm ở `hooks/login/`, `hooks/register/`.
