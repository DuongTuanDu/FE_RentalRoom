# pages/DashboardLandlord

Dashboard **landlord/staff** (tổng quan + hoạt động theo tòa nhà). Route `/landlord/dashboard` (lazyLoad). Khác `DashBoard` (admin).

| File | Việc |
| --- | --- |
| `index.tsx` | re-export |
| `DashboardLandlord.tsx` | Một file ~390 dòng: thẻ số liệu tổng quan, select tòa nhà, biểu đồ `AreaChart` (recharts qua `components/ui/chart`) |
| `components/SetupChecklist.tsx` | Thẻ checklist thiết lập ở đầu trang (chỉ chủ trọ): 10 mục chia 3 nhóm (Bắt buộc / Nên làm / Làm sau), nút "Làm ngay" đi tới trang tương ứng, thu gọn, ẩn |

## Luồng
- State duy nhất: `selectedBuildingId` (`"all"` mặc định → gửi `undefined`).
- `useGetOverviewQuery({})` (GET `/landlords/dashboard/overview`, không phụ thuộc tòa nhà) và `useGetActivityQuery({ buildingId })` (GET `/landlords/dashboard/activity`) từ `services/dashboard/dashboard.service.ts`.

## Lưu ý
- Không dùng `<Permission>`; staff vào qua layout landlord (menu lọc bởi `filterMenuItems` trong `SiderLandlord.tsx`).

## Checklist thiết lập (`SetupChecklist`)
- `useGetSetupProgressQuery({ buildingId })` (GET `/landlords/dashboard/setup-progress`, `refetchOnMountOrArgChange`), `skip` nếu không phải `landlord` (staff không thấy; API cũng chỉ cho landlord).
- Theo `selectedBuildingId` của Dashboard; `"all"` → backend lấy tòa tạo sớm nhất.
- Chưa có tòa → thẻ chào mừng (nút "Bắt đầu thiết lập" → `config.landlordSetupWizardPath`, "Tự tạo thủ công" → `/landlord/buildings`). Xong cả 10 mục → không hiện.
- Ẩn: localStorage `rental_setup_checklist_hidden_<userId>`; khi ẩn còn nút nhỏ "Hiện danh sách thiết lập".
- Danh sách mục/đường dẫn khai báo trong `SETUP_ITEMS` (key khớp `items` backend trả về). Popup hướng dẫn cũ (`components/onboarding/OnboardingModal`) giữ nguyên, không dùng chung dữ liệu.
