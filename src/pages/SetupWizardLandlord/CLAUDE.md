# pages/SetupWizardLandlord

Trình hướng dẫn "Thiết lập tòa trọ" cho **chủ trọ** (staff/role khác thấy thông báo, không dùng được). Route `/landlord/setup` (`config.landlordSetupWizardPath`, lazyLoad). Lối vào: thẻ chào mừng/checklist ở `DashboardLandlord`, nút "Thiết lập theo hướng dẫn" ở `BuildingManageLandlord`.

## File

| File | Việc |
| --- | --- |
| `SetupWizardLandlord.tsx` | State toàn wizard, thanh 5 bước (có đường nối giữa các vòng tròn, xanh khi bước đã xong), Tiếp tục/Bước trước, gọi API, màn hình tạo xong |
| `const/wizard.ts` | `WizardState` (mọi ô là chuỗi), giá trị mặc định/gợi ý, `validateStep`, `toRequest`, `renderRoomNumber` (giống backend), `ROOM_TEMPLATES`, `SERVICE_OPTIONS`, `WIZARD_LIMITS` (khớp backend) |
| `components/fields.tsx` | `Field`, `MoneyInput` (hiện 2.500.000, lưu chữ số), `NumberInput`, `ChoiceCard` (ô chọn dạng thẻ lớn) |
| `components/StepBuilding.tsx` | B1: tên, địa chỉ, giá điện, cách tính + giá nước (đổi cách tính thì đổi giá gợi ý nếu chưa sửa) |
| `components/StepRooms.tsx` | B2: số tầng, phòng/tầng, tầng bắt đầu, kiểu đặt tên (+ chữ dãy), xem trước tại chỗ |
| `components/StepPrices.tsx` | B3: giá thuê, diện tích (không bắt buộc), số người tối đa, doanh thu khi kín |
| `components/StepServices.tsx` | B4: tick internet / vệ sinh-rác / gửi xe / an ninh, cách tính + giá |
| `components/StepReview.tsx` | B5: tóm tắt, danh sách phòng do backend xem trước (dryRun), nút "Sửa" về từng bước |

## Luồng
- "Tiếp tục" chạy `validateStep`; lỗi hiện dưới ô, sửa ô thì kiểm tra lại ngay.
- Vào bước Xác nhận → `previewSetupWizard` (POST `/landlords/buildings/setup-wizard` với `dryRun: true`). Lỗi (trùng tên 409, hết gói/vượt giới hạn phòng 403, dữ liệu 400) hiện trong bước, nút "Tạo tòa nhà" khóa tới khi xem trước thành công. Lỗi gói dịch vụ có `code` (`getSubscriptionError`) hiện banner riêng (tiêu đề theo code, message server, nút tới trang gói/lịch sử gói) và toast có nút tương ứng khi bấm Tạo.
- "Tạo tòa nhà" → `setupWizard` (invalidate `Building`), sau đó `dashboardApi.util.resetApiState()` + invalidate `Floor`, `Room`, `BuildingServices`.
- Nháp lưu sessionStorage `rental_setup_wizard_draft` (tải lại trang vẫn còn, mở lại tối đa ở bước 4), xóa khi tạo thành công.

## Lưu ý
- Kiểu đặt tên, dịch vụ, giới hạn số tầng/phòng phải khớp whitelist ở backend (`BuildingController.setupWizard`). Thêm kiểu mới thì sửa cả 2 nơi.
- Dịch vụ "water" không có ở đây: backend tự tạo khi chọn nước theo đầu người.
- Chỉ tiếng Việt (không dùng i18n), giống các trang landlord khác.
