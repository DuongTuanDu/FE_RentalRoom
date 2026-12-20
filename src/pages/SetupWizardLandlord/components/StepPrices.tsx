import { useFormatPrice } from "@/hooks/useFormatPrice";
import { Field, MoneyInput, NumberInput } from "./fields";
import { numbers, type StepErrors, type WizardState } from "../const/wizard";

interface StepProps {
  state: WizardState;
  errors: StepErrors;
  update: (patch: Partial<WizardState>) => void;
}

/** Bước 3: giá thuê, diện tích, số người mặc định cho mọi phòng */
const StepPrices = ({ state, errors, update }: StepProps) => {
  const formatPrice = useFormatPrice();
  const { totalRooms } = numbers(state);
  const price = Number(state.price);

  return (
    <div className="space-y-6">
      <p className="text-muted-foreground">
        Nhập một lần, áp dụng cho tất cả {totalRooms} phòng. Phòng nào khác giá
        hoặc diện tích, sau này bạn sửa riêng ở trang Phòng.
      </p>
      <div className="grid gap-6 md:grid-cols-3">
        <Field id="wz-price" label="Giá thuê mỗi tháng" required error={errors.price}>
          <MoneyInput id="wz-price" value={state.price} onChange={(v) => update({ price: v })} invalid={!!errors.price} placeholder="Ví dụ: 2.500.000" />
        </Field>
        <Field id="wz-area" label="Diện tích" error={errors.area} hint="Không bắt buộc">
          <NumberInput id="wz-area" value={state.area} onChange={(v) => update({ area: v })} invalid={!!errors.area} suffix="m²" decimal placeholder="Ví dụ: 20" />
        </Field>
        <Field id="wz-maxtenants" label="Tối đa mấy người ở?" required error={errors.maxTenants}>
          <NumberInput id="wz-maxtenants" value={state.maxTenants} onChange={(v) => update({ maxTenants: v })} invalid={!!errors.maxTenants} suffix="người" />
        </Field>
      </div>

      {price > 0 && totalRooms > 0 && (
        <div className="rounded-lg border bg-muted/40 p-4">
          <p className="text-sm text-muted-foreground">Doanh thu tiền phòng khi cho thuê kín</p>
          <p className="text-2xl font-semibold text-green-600">
            {formatPrice(price * totalRooms)} / tháng
          </p>
          <p className="text-sm text-muted-foreground">
            {totalRooms} phòng x {formatPrice(price)}, chưa gồm điện nước và dịch vụ
          </p>
        </div>
      )}
    </div>
  );
};

export default StepPrices;
