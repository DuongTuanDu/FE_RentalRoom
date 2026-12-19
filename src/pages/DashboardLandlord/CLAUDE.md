# pages/DashboardLandlord

Dashboard **landlord/staff** (tổng quan + hoạt động theo tòa nhà). Route `/landlord/dashboard` (lazyLoad). Khác `DashBoard` (admin).

| File | Việc |
| --- | --- |
| `index.tsx` | re-export |
| `DashboardLandlord.tsx` | Một file ~390 dòng: thẻ số liệu tổng quan, select tòa nhà, biểu đồ `AreaChart` (recharts qua `components/ui/chart`) |

## Luồng
- State duy nhất: `selectedBuildingId` (`"all"` mặc định → gửi `undefined`).
- `useGetOverviewQuery({})` (GET `/landlords/dashboard/overview`, không phụ thuộc tòa nhà) và `useGetActivityQuery({ buildingId })` (GET `/landlords/dashboard/activity`) từ `services/dashboard/dashboard.service.ts`.

## Lưu ý
- Không dùng `<Permission>`; staff vào qua layout landlord (menu lọc bởi `filterMenuItems` trong `SiderLandlord.tsx`).
