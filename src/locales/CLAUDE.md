# locales

i18n bằng i18next.

| File | Việc |
| --- | --- |
| `i18n.tsx` | Khởi tạo i18next + `LanguageDetector` + `initReactI18next`, resource `vi`/`en` (namespace `translation`), `fallbackLng: 'en'`, `escapeValue: false`. Được import 1 lần ở `main.tsx` |
| `vi.json`, `en.json` | Từ điển |

## Lưu ý

- Từ điển rất nhỏ (~10 dòng: `welcome`, `loginDescription`, `email`, `password`, `errorMessages.required/email`); CHỈ trang login (`pages/Auth/components/login.page.tsx`) dùng `useTranslation`. Phần lớn UI chứa text tiếng Việt hardcode trong component.
- Vì `fallbackLng` là `en` và detector theo trình duyệt, máy không phải tiếng Việt sẽ hiện bản `en` ở trang login.
- `LanguageSelector` (`components/language`) đang bị comment ở Header nên chưa có cách đổi ngôn ngữ trên UI.
- Thêm key phải thêm vào cả `vi.json` và `en.json`.
