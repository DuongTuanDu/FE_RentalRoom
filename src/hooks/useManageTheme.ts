import { useCallback, useEffect, useState } from "react";
import "@/layouts/manage-theme.css";

const STORAGE_KEY = "manage-theme";

const readStoredDark = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === "dark";
  } catch {
    return false;
  }
};

/**
 * Bật theme màu quản lý (class `theme-manage`) lên <html> khi layout admin/landlord mount,
 * gỡ khi rời đi để layout resident không bị ảnh hưởng.
 * Gắn lên <html> (không phải wrapper) để các portal của Radix cũng nhận được màu.
 */
export function useManageTheme() {
  const [isDark, setIsDark] = useState(readStoredDark);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("theme-manage");
    return () => {
      root.classList.remove("theme-manage", "dark");
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    try {
      localStorage.setItem(STORAGE_KEY, isDark ? "dark" : "light");
    } catch {
      // bỏ qua: chỉ mất ghi nhớ lựa chọn
    }
  }, [isDark]);

  const toggle = useCallback(() => setIsDark((v) => !v), []);

  return { isDark, toggle };
}
