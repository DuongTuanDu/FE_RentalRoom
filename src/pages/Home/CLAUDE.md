# pages/Home

Trang chủ công khai, route `/` (`routes/common/home.route.tsx`, import trực tiếp, không lazy). Chỉ có `index.tsx` (không có `components/`, `const/`), UI tĩnh, không gọi API.

## Luồng

- Đọc `role` từ `state.auth` (useSelector). `useEffect`: role `landlord`/`staff` → `navigate("/landlord/dashboard", {replace})`; `admin` → `/admin/dashboard`. Khách và resident ở lại trang.
- Hero dùng `SplitText`, `TextType` (`components/animation`), `AOS` (`aos`) khởi tạo trong useEffect.
- Hai thẻ CTA: "chủ trọ" → `/about-us`; "người tìm trọ" → `/posts`. Nút hero cũng đi `/about-us`.
- Layout bọc ngoài là `LayoutUser` (header/footer).

## Lưu ý

- Text hardcode tiếng Việt trong file, không qua `locales/`.
- Path `/about-us`, `/posts` hardcode (không dùng `config.ts`).
