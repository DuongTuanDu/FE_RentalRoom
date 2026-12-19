# pages/RevenueManagement

Quản lý thu/chi của chủ trọ (loại `revenue` | `expenditure`), thống kê + so sánh tháng + xuất Excel. Route `/landlord/revenues` (lazyLoad, `LayoutLandlord`).

| File | Việc |
| --- | --- |
| `index.tsx` | Re-export |
| `RevenueManagement.tsx` (~820 dòng) | Trang chính: lọc (tòa nhà, ngày bắt đầu/kết thúc, năm/tháng thống kê), thẻ thống kê, bảng thu chi, phân trang, nút Xuất Excel |
| `components/ModalRevenue.tsx` | Dialog tạo/sửa khoản thu chi (`IRevenueRequest`, có ảnh `images`) |
| `components/RevenueDetailSheet.tsx` | Sheet chi tiết, tự gọi `useGetRevenueDetailsQuery` |
| `components/MonthlyComparisonChart.tsx` | Biểu đồ so sánh 12 tháng (`IMonthlyComparisonResponse`) |
| `components/DeleteRevenuePopover.tsx` | Xác nhận xóa |

## Luồng/state
- State: `selectedBuildingId`, `startDate`/`endDate`, `statsYear`/`statsMonth`, `currentPage`/`pageLimit` (20), cờ modal/delete/detail.
- 3 query: `useGetRevenuesQuery` (bảng), `useGetRevenueByStatsQuery` (thống kê theo năm/tháng), `useMonthlyComparisonQuery` (biểu đồ).
- Xuất Excel: `useLazyGetExportExcelRevenueQuery` trả `Blob` → tạo object URL tải về (`handleExportExcel`).

## Service/type/quyền
- `services/revenue/revenue.service.ts` (`revenueApi`, tag `Revenue`): `/landlords/revenue-expenditure` (GET/POST), `/:id` (GET/PUT/DELETE), `/stats`, `/export`, `/monthly-comparison`. Type `types/revenue.ts`.
- Quyền: `revenue-expenditure:create|edit|delete`.
