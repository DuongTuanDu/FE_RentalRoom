# config

`config.ts`: một object default-export chứa hằng số path + tên role. Import `import config from "@/config/config"`.

| Nhóm | Khóa |
| --- | --- |
| Public/auth | `homePath` `/`, `loginPath` `/auth/login`, `registerPath`, `verifyPath`, `sendOtpPath`, `resetPasswordPath`, `postDetailUserPath` `/posts/:slug` |
| Dashboard | `adminDashboardPath` `/admin/dashboard`, `landlordDashboardPath` `/landlord/dashboard` |
| Wizard | `landlordSetupWizardPath` `/landlord/setup` (trang `SetupWizardLandlord`) |
| Resident | `profilePath` `/profile`, `contactRequestPath` `/contact-requests`, `maintenancePath` `/maintenance`, `myInvoicePath` `/my-invoices`, `settingPath` `/settings`, `washerPath` `/washers`, `myRoomPath` `/my-rooms`, `contractPath` `/contracts` |
| Role | `roleAdmin` `"admin"`, `roleLandlord` `"landlord"`, `roleStaff` `"staff"` (không có role resident; dùng literal `"resident"`) |

## Lưu ý

- Dùng ở routes, `hooks/useAuth` (`getHomePathByRole`), `RequireRole`, `lib/auth-session` (logout → `homePath`).
- Chưa có trong config (hardcode): `/auth/change-password-first`, `/resident/my-appointments`, toàn bộ path `/landlord/*` và `/admin/*` khác dashboard và `/landlord/setup`.
- `postDetailUserPath` có tham số `:slug`, dùng làm path route; khi điều hướng phải tự ghép slug.
- `washerPath` có nhưng route Washer đang comment trong `resident.route.tsx`.
