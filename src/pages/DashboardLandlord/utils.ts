/** Định dạng tiền gọn cho thẻ và biểu đồ: 98500000 -> "98,5 tr", 850000 -> "850 nghìn" */
export const formatMoneyShort = (value: number): string => {
  if (value == null || isNaN(value)) return "0";
  const abs = Math.abs(value);
  if (abs >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toLocaleString("vi-VN", { maximumFractionDigits: 2 })} tỷ`;
  }
  if (abs >= 1_000_000) {
    return `${(value / 1_000_000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} tr`;
  }
  if (abs >= 1_000) {
    return `${Math.round(value / 1_000).toLocaleString("vi-VN")} nghìn`;
  }
  return value.toLocaleString("vi-VN");
};

export const formatNumber = (value: number, maxFractionDigits = 0) =>
  (value ?? 0).toLocaleString("vi-VN", { maximumFractionDigits: maxFractionDigits });

export const formatDateVN = (value: string | Date | undefined) => {
  if (!value) return "";
  const d = new Date(value);
  return isNaN(d.getTime()) ? "" : d.toLocaleDateString("vi-VN");
};

/** Tháng hiện tại dạng "YYYY-MM" theo giờ máy người dùng */
export const currentMonthValue = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};

export const parseMonthValue = (value: string) => {
  const [year, month] = value.split("-").map(Number);
  return { year, month };
};

export const percent = (part: number, total: number) =>
  total > 0 ? Math.round((part / total) * 100) : 0;
