# types

Type/interface theo feature (thường prefix `I`, vd `IPost`, `IRoommate`). Hầu hết file trùng tên với `services/<feature>/<feature>.service.ts`; service import bằng `@/types/<file>`.

| File | Service dùng |
| --- | --- |
| `account.ts` | `account` |
| `analysis.ts` | `analysis` |
| `auth.ts` | `auth` (login/register/OTP payload) |
| `building.ts` (gồm type wizard `SetupWizard*`) · `floor.ts` · `room.ts` | `building` · `floor` · `room` |
| `roommate.ts` | `room` (API người ở ghép, import trong `room.service.ts`) |
| `building-furniture.ts` · `room-furniture.ts` · `furniture.ts` | `building-furniture` · `room-furniture` · `furniture` |
| `building-services.ts` | `building-services` |
| `package-services.ts` · `package-subscription.ts` | `package-services` (gồm `package-subscription.service`) |
| `rating.ts` | `building-rating` (`rating.service.ts`; tên file khác tên folder) |
| `contact-request.ts` | `contact-request` |
| `contract.ts` · `contract-template.ts` · `term.ts` | `contract` · `contract-template` · `term` |
| `room-appointment.ts` · `landlord-schedule.ts` | `room-appointment` · `landlord-schedule` |
| `invoice.ts` · `revenue.ts` · `utility.ts` | `invoice` · `revenue` · `utility` |
| `maintenance.ts` | `maintenance` |
| `laundry.ts` | `laundry` |
| `notification.ts` | `notification` (cũng dùng bởi `useNotification`) |
| `post.ts` | `post` (`IPost` dùng ở `PostCard`, `useViewedPosts`) |
| `profile.ts` · `staff.ts` | `profile` · `staff` (quyền staff) |
| `regulation.ts` | `regulation` |

## Lưu ý

- Không có type riêng cho `dashboard`, `landlord`, `socket` (service tự định nghĩa/dùng `any`); `analysis.ts` chỉ có 1 export.
- Thêm API mới: tạo `types/<feature>.ts` tên trùng service. Type chỉ dùng trong 1 page thì để ở `pages/<Page>`.
- File lớn nhất: `contract.ts`, `invoice.ts`, `maintenance.ts`, `room-appointment.ts`.
