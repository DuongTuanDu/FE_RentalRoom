# pages/Invoice

"Hóa đơn của tôi" cho người thuê. Route `config.myInvoicePath` (`/my-invoices`) trong `routes/private/resident.route.tsx`, role `resident` (lazyLoad). Phía chủ trọ là `InvoiceManagement`.

## File chính

| File | Việc |
| --- | --- |
| `Invoice.tsx` | Trang chính: thống kê (đã trả/chưa trả/quá hạn), lọc, danh sách, phân trang, mở sheet/dialog |
| `components/TenantInvoiceDetailSheet.tsx` | Sheet chi tiết hóa đơn (`useGetTenantInvoiceDetailsQuery`) |
| `components/TenantPayInvoiceDialog.tsx` | Hiển thị thông tin chuyển khoản (ngân hàng, STK, QR, nút copy) sau khi gọi pay |
| `components/RequestTransferConfirmationDialog.tsx` | Người thuê báo "đã chuyển khoản" để chủ trọ xác nhận |

## Luồng/state

- Filter: `searchQuery` (debounce), `statusFilter`, `periodMonth`, `periodYear`, `currentPage`, `pageLimit` (20). Có thêm 1 query `limit: 1000` riêng để tính số liệu thống kê tổng.
- Thanh toán: `payTenantInvoice` → trả `IInvoicePaymentInfoResponse` (bankInfo/QR) → mở `TenantPayInvoiceDialog`; sau đó `requestTransferConfirmation` (hóa đơn có trạng thái `transfer_pending`).
- Trạng thái dùng trong code: `draft, sent, paid, overdue, transfer_pending`.

## Service

- `services/invoice/invoice.service.ts` (`invoiceApi`, phần tenant): `GET /invoices`, `GET /invoices/:id`, `POST /invoices/:id/pay`, `POST /invoices/:id/request-transfer-confirmation`. Type: `types/invoice.ts`.
- Không dùng `<Permission>`.
