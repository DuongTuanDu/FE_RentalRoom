# pages/DashBoard

Dashboard **admin** (thống kê toàn hệ thống). Route `/admin/dashboard` trong `routes/private/admin.route.tsx` (import trực tiếp, không lazy). Khác `DashboardLandlord` (chữ b thường).

| File | Việc |
| --- | --- |
| `index.tsx` | re-export |
| `DashBoard.tsx` | Một file ~600 dòng: bộ lọc thời gian, thẻ số liệu, biểu đồ (recharts qua `components/ui/chart`: `AreaChart`, `PieChart`), bảng |

## Luồng
- State: `filter` (`today|week|month|year|custom`, mặc định `month`), `startDate`, `endDate` (cho `custom`).
- `useGetAnalysisQuery({ filter, ... })` → `services/analysis/analysis.service.ts` (GET `/admin/dashboard`); có xử lý `isLoading`/`isError`.
- Cấu hình biểu đồ khai báo ngay trong component (`areaChartConfig`, `pieChartConfig`).

## Lưu ý
- Không có `<Permission>`; guard bởi `RequireRole` admin.
