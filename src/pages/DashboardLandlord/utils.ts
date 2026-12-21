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
