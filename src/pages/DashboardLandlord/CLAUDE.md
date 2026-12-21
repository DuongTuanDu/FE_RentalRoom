# pages/DashboardLandlord

Màn **Thống kê** của chủ trọ (phòng, tài chính, việc cần xử lý, danh sách cần theo dõi, theo tòa nhà và tháng). Route `/landlord/dashboard` (lazyLoad). Khác `DashBoard` (admin).

| File | Việc |
| --- | --- |
| `index.tsx` | re-export |
| `DashboardLandlord.tsx` | State lọc (tòa, tháng), gọi 7 query, cộng số liệu theo tòa, bố cục |
| `utils.ts` | `formatNumber`, `formatDateVN`, `currentMonthValue`, `parseMonthValue`, `percent` |
| `components/ProgressBar.tsx` | Thanh tiến độ dùng cho thẻ phòng đang thuê |
| `components/RoomStatsCards.tsx` | 2 thẻ (không có thẻ cư dân vì số người theo đầu người đã nằm trong hợp đồng; số người `totalPeople` chỉ hiển thị nhỏ cạnh số phòng): phòng đang thuê (icon + badge % lấp đầy, "đang thuê / tổng · số người", thanh tiến độ, chân thẻ: số phòng trống + tiền mất/tháng, link "Đăng tin cho thuê" → `/landlord/posts`; `longestVacantDays` vẫn được tính nhưng không còn hiển thị), hợp đồng hiệu lực (badge "N sắp hết hạn", chân thẻ: hết hạn trong 30 ngày, xin gia hạn, link "Xem ngay" → `/landlord/contracts`). Cả 2 thẻ tự dựng bằng `Card`, cùng kiểu: ô icon + tiêu đề, số lớn, chân thẻ có đường kẻ |
| `components/FinanceCards.tsx` | 2 thẻ tháng chọn: đã thu (số lớn + dòng chữ "% trên phải thu · còn", không có thanh tiến độ; theo kỳ hóa đơn; chân thẻ: lợi nhuận, thu/chi theo sổ Thu chi kèm ▲▼% chi phí so tháng trước), công nợ quá hạn (mọi kỳ; số tiền, chân thẻ số hóa đơn quá hạn + CK chờ xác nhận). |
| `components/TodoList.tsx` | 7 loại việc cần xử lý, ẩn dòng = 0, mỗi dòng `Link` tới trang xử lý (trang đích chưa lọc sẵn theo URL) |
| `components/RevenueTrendChart.tsx` | `ComposedChart` 12 tháng: cột doanh thu, cột chi phí, đường lợi nhuận; tooltip tự vẽ (tách hóa đơn/thu khác, tỷ suất, % so tháng trước) |
| `components/BuildingComparisonTable.tsx` | Bảng so sánh tòa, chỉ hiện khi "Tất cả tòa nhà" và có ≥ 2 tòa |
| `components/ExpiringContractsCard.tsx` | Hợp đồng hết hạn trong 60 ngày: FE sắp theo `endDate` tăng dần, bảng cao tối đa 340px rồi cuộn dọc (header dính), mô tả kèm số hợp đồng |
| `components/UtilityTrendChart.tsx` | Area chart tương tác (`ChartContainer` shadcn, gradient): điện (kWh, trục trái), nước (m³, trục phải); Select 12/6/3 tháng (kết thúc ở tháng đang chọn nếu cùng năm) + phòng dùng điện cao bất thường |
| `components/ActivityChart.tsx` | Biểu đồ bài đăng/liên hệ 6 tháng (có từ trước, tách ra file, đặt cuối trang) |
| `components/SetupChecklist.tsx` | Thẻ checklist thiết lập ở đầu trang (chỉ chủ trọ): 10 mục chia 3 nhóm (Bắt buộc / Nên làm / Làm sau), nút "Làm ngay" đi tới trang tương ứng, thu gọn, ẩn |

## Luồng
- State: `selectedBuildingId` (`"all"` → gửi `undefined`) và `selectedMonth` (`YYYY-MM`, mặc định tháng hiện tại; năm của nó dùng cho 2 biểu đồ 12 tháng).
- `overview` và `finance` luôn lấy tất cả tòa (không gửi `buildingId`); FE cộng lại hoặc lọc 1 tòa (`longestVacantDays` lấy max). Bảng so sánh tòa dùng chính 2 kết quả này.
- `todos`, `revenue-trend`, `expiring-contracts`, `utility-trend`, `activity` gửi `buildingId`.
- Thứ tự: tiêu đề kèm bộ lọc (chọn tòa + chọn tháng nằm bên phải tiêu đề, không còn thẻ "Thông tin tìm kiếm"), checklist, 2 thẻ phòng, 2 thẻ tài chính, biểu đồ doanh thu (cả hàng), bảng so sánh tòa, hàng [Hợp đồng sắp hết hạn | Việc cần xử lý], điện nước, hoạt động gần đây.
- Các query tài chính dùng `refetchOnMountOrArgChange` (số liệu đổi ở trang Hóa đơn/Thu chi, `dashboardApi` không có tag) và đọc `currentData` để đổi tòa/tháng thì hiện khung chờ, không hiện số của lựa chọn cũ.

## Lưu ý
- Hàng `TodoList` + `ExpiringContractsCard`: `lg:grid-cols-5`, TodoList 2 phần, thẻ hợp đồng sắp hết hạn 3 phần (mỗi thẻ bọc div `lg:col-span-N`) vì bảng cần rộng hơn.
- Bố cục hàng `TodoList` + `RevenueTrendChart`: `lg:grid-cols-3`, TodoList chiếm 1 phần, biểu đồ doanh thu chiếm 2 phần.
- Không dùng `<Permission>`. Menu "Tổng quan" có `staffAccess: false` và mọi API `/landlords/dashboard/*` chỉ cho `landlord`, nên nhân viên không xem được màn này.

## Checklist thiết lập (`SetupChecklist`)
- `useGetSetupProgressQuery({ buildingId })` (GET `/landlords/dashboard/setup-progress`, `refetchOnMountOrArgChange`), `skip` nếu không phải `landlord` (staff không thấy; API cũng chỉ cho landlord).
- Theo `selectedBuildingId` của Dashboard; `"all"` → backend lấy tòa tạo sớm nhất.
- Chưa có tòa → thẻ chào mừng (nút "Bắt đầu thiết lập" → `config.landlordSetupWizardPath`, "Tự tạo thủ công" → `/landlord/buildings`). Xong cả 10 mục → không hiện.
- Ẩn: localStorage `rental_setup_checklist_hidden_<userId>`; khi ẩn còn nút nhỏ "Hiện danh sách thiết lập".
- Danh sách mục/đường dẫn khai báo trong `SETUP_ITEMS` (key khớp `items` backend trả về). Popup hướng dẫn cũ (`components/onboarding/OnboardingModal`) giữ nguyên, không dùng chung dữ liệu.
