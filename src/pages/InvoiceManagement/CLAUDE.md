# pages/InvoiceManagement

Quản lý hóa đơn của chủ trọ/staff. Route `/landlord/invoices` (lazyLoad). Phía người thuê là `pages/Invoice`.

## File chính

| File | Việc |
| --- | --- |
| `InvoiceManagement.tsx` | Trang chính: bộ lọc, bảng, phân trang, menu hành động theo trạng thái; giữ toàn bộ state dialog + gọi mutation |
| `components/GenerateMonthlyInvoiceDialog.tsx` | Tạo hóa đơn hàng loạt theo tháng (bulk) |
| `components/GenerateInvoiceDialog.tsx` | Tạo hóa đơn cho 1 phòng (chỉ số điện/nước, dịch vụ) |
| `components/RoomCompletedContractSelectCombobox.tsx` | Chọn phòng có hợp đồng completed trong kỳ |
| `components/InvoiceDetailSheet.tsx` | Chi tiết hóa đơn |
| `components/UpdateInvoiceDialog.tsx` | Sửa hóa đơn |
| `components/ReplaceInvoiceDialog.tsx` | Tạo hóa đơn mới thay thế hóa đơn cũ |
| `components/PayInvoiceDialog.tsx` | Ghi nhận thanh toán (xuất `IPayInvoiceFormData`) |
| `components/SendDraftAllInvoicesDialog.tsx` | Gửi tất cả hóa đơn draft qua email |
| `components/InvoiceErrorDetailsDialog.tsx` | Hiện lỗi chi tiết của bulk-generate |
| `components/InvoiceActionsGuide.tsx` | Hướng dẫn thao tác |

## Luồng/state

- Filter: `searchQuery` (debounce), `statusFilter` (`all|draft|sent|paid|overdue|cancelled|replaced`), `buildingId` (dùng `BuildingSelectCombobox` của `FloorManageLandlord`), `roomId`, `periodMonth`, `periodYear`; đổi filter → `currentPage=1`; `pageLimit` 20.
- Mỗi dialog có cặp state `is...Open` + `...InvoiceId`. Hành động phụ thuộc trạng thái: `sent` có nút riêng, `transfer_pending` có nút riêng; chỉ xóa được hóa đơn `draft`.
- Dialog tạo hóa đơn lấy chỉ số từ `useGetUtilityReadingsQuery` (`utility.service`) và dịch vụ từ `useGetBuildingservicesQuery` (`building-services.service`).
- Hóa đơn gửi kèm thông tin ngân hàng của chủ trọ; link "cập nhật ngay" điều hướng `/landlord/profile`.

## Service

- `services/invoice/invoice.service.ts` (phần `/landlords/invoices`): list, `:id`, `generate`, `generate-monthly-bulk`, `:id/pay`, `:id/send`, `send-drafts`, `rooms`, `PATCH :id`, `DELETE :id`, `:id/history`, `:id/replace`. Type `types/invoice.ts`.

## Lưu ý

- Không có `<Permission>` trong thư mục này (nút chưa bị chặn theo quyền staff).
