import type { ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FieldProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
  className?: string;
}

/** Nhãn + ô nhập + gợi ý + lỗi (chữ to, dễ đọc) */
export const Field = ({ id, label, required, hint, error, children, className }: FieldProps) => (
  <div className={cn("space-y-2", className)}>
    <Label htmlFor={id} className="text-base">
      {label}
      {required && <span className="text-red-500">*</span>}
    </Label>
    {children}
    {error ? (
      <p className="text-sm text-destructive">{error}</p>
    ) : (
      hint && <p className="text-sm text-muted-foreground">{hint}</p>
    )}
  </div>
);

const formatMoney = (raw: string) =>
  raw === "" ? "" : new Intl.NumberFormat("vi-VN").format(Number(raw));

interface MoneyInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  invalid?: boolean;
  suffix?: string;
}

/** Ô nhập tiền: hiển thị 2.500.000, lưu chuỗi chỉ gồm chữ số */
export const MoneyInput = ({ id, value, onChange, placeholder, invalid, suffix = "đ" }: MoneyInputProps) => (
  <div className="relative">
    <Input
      id={id}
      inputMode="numeric"
      autoComplete="off"
      className="h-11 pr-16 text-base md:text-base"
      value={formatMoney(value)}
      placeholder={placeholder}
      aria-invalid={invalid || undefined}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 12))}
    />
    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground">
      {suffix}
    </span>
  </div>
);

interface NumberInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  invalid?: boolean;
  suffix?: string;
  /** Cho phép số thập phân (diện tích) */
  decimal?: boolean;
}

/** Ô nhập số nguyên/thập phân ngắn (số tầng, số phòng, diện tích) */
export const NumberInput = ({ id, value, onChange, placeholder, invalid, suffix, decimal }: NumberInputProps) => (
  <div className="relative">
    <Input
      id={id}
      inputMode={decimal ? "decimal" : "numeric"}
      autoComplete="off"
      className={cn("h-11 text-base md:text-base", suffix && "pr-16")}
      value={value}
      placeholder={placeholder}
      aria-invalid={invalid || undefined}
      onChange={(e) => {
        const v = decimal
          ? e.target.value.replace(",", ".").replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1")
          : e.target.value.replace(/\D/g, "");
        onChange(v.slice(0, 6));
      }}
    />
    {suffix && (
      <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground">
        {suffix}
      </span>
    )}
  </div>
);

interface ChoiceCardProps {
  selected: boolean;
  onSelect: () => void;
  title: string;
  description?: ReactNode;
}

/** Ô lựa chọn dạng thẻ lớn (thay cho radio nhỏ) */
export const ChoiceCard = ({ selected, onSelect, title, description }: ChoiceCardProps) => (
  <button
    type="button"
    onClick={onSelect}
    aria-pressed={selected}
    className={cn(
      "w-full rounded-lg border-2 p-4 text-left transition-colors",
      selected ? "border-primary bg-primary/5" : "border-border hover:border-primary/50",
    )}
  >
    <p className="font-medium">{title}</p>
    {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
  </button>
);
