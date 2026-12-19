# pages/About-us

Trang giới thiệu nền tảng (public, tĩnh, không gọi API). Route `/about-us` ở `src/routes/common/about-us.route.tsx`, bọc `LayoutAboutUs`.

## File

| File | Việc |
| --- | --- |
| `index.tsx` | Trang chính: `Header` (layouts/header) + ghép các section; mảng `features`, `platforms` (nội dung hardcode tiếng Việt, icon lucide). Khởi tạo AOS (`aos`) + scroll lên đầu khi mount |
| `components/HeroSection.tsx` | Banner đầu trang; nút `useNavigate` về `config.homePath` |
| `components/StatsSection.tsx` | Số liệu thống kê (mảng `stats` hardcode) |
| `components/WhyChoose.tsx` | Lý do chọn (mảng `reasons` hardcode) |
| `components/Testimonials.tsx` | Đánh giá khách hàng (mảng `testimonials` hardcode), dùng `Marquee` |
| `components/Marquee.tsx` | Hiệu ứng chạy ngang, chỉ `Testimonials` import |

## Lưu ý

- Không có state/service/Permission; sửa nội dung = sửa thẳng mảng hardcode trong file (không qua `locales/*.json`, không i18n).
- `index.tsx` tự render `<Header/>` dù route đã nằm trong `LayoutAboutUs`.
