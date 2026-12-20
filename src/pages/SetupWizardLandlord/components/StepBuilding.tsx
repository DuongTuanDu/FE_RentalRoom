import { Input } from "@/components/ui/input";
import { ChoiceCard, Field, MoneyInput } from "./fields";
import { WATER_PRICE_SUGGEST, type StepErrors, type WizardState } from "../const/wizard";

interface StepProps {
  state: WizardState;
  errors: StepErrors;
  update: (patch: Partial<WizardState>) => void;
}

/** Bước 1: tên, địa chỉ, giá điện, cách tính + giá nước */
const StepBuilding = ({ state, errors, update }: StepProps) => {
  const changeWaterType = (type: WizardState["wIndexType"]) => {
    if (type === state.wIndexType) return;
    // Nếu đang để giá gợi ý của kiểu cũ thì đổi sang giá gợi ý của kiểu mới
    const keepPrice = state.wPrice !== WATER_PRICE_SUGGEST[state.wIndexType];
    update({ wIndexType: type, wPrice: keepPrice ? state.wPrice : WATER_PRICE_SUGGEST[type] });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <Field id="wz-name" label="Tên tòa nhà / nhà trọ" required error={errors.name} hint="Ví dụ: Nhà trọ Hoa Mai">
          <Input
            id="wz-name"
            className="h-11 text-base md:text-base"
            value={state.name}
            maxLength={200}
            placeholder="Nhập tên tòa nhà"
            aria-invalid={!!errors.name || undefined}
            onChange={(e) => update({ name: e.target.value })}
          />
        </Field>
        <Field id="wz-address" label="Địa chỉ" required error={errors.address} hint="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành">
          <Input
            id="wz-address"
            className="h-11 text-base md:text-base"
            value={state.address}
            placeholder="Nhập địa chỉ"
            aria-invalid={!!errors.address || undefined}
            onChange={(e) => update({ address: e.target.value })}
          />
        </Field>
      </div>

      <Field id="wz-eprice" label="Giá điện (mỗi số kWh)" required error={errors.ePrice} hint="Giá gợi ý 3.500 đ, bạn sửa lại cho đúng giá đang thu">
        <MoneyInput
          id="wz-eprice"
          value={state.ePrice}
          onChange={(v) => update({ ePrice: v })}
          invalid={!!errors.ePrice}
          suffix="đ/kWh"
        />
      </Field>

      <div className="space-y-2">
        <p className="text-base font-medium">Tiền nước tính thế nào?</p>
        <div className="grid gap-3 md:grid-cols-2">
          <ChoiceCard
            selected={state.wIndexType === "byNumber"}
            onSelect={() => changeWaterType("byNumber")}
            title="Theo đồng hồ (số khối)"
            description="Mỗi tháng ghi chỉ số nước của từng phòng"
          />
          <ChoiceCard
            selected={state.wIndexType === "byPerson"}
            onSelect={() => changeWaterType("byPerson")}
            title="Theo đầu người"
            description="Mỗi người ở trả một mức cố định"
          />
        </div>
      </div>

      <Field
        id="wz-wprice"
        label={state.wIndexType === "byNumber" ? "Giá nước (mỗi khối)" : "Giá nước (mỗi người/tháng)"}
        required
        error={errors.wPrice}
        hint="Giá gợi ý, bạn sửa lại cho đúng giá đang thu"
      >
        <MoneyInput
          id="wz-wprice"
          value={state.wPrice}
          onChange={(v) => update({ wPrice: v })}
          invalid={!!errors.wPrice}
          suffix={state.wIndexType === "byNumber" ? "đ/m³" : "đ/người"}
        />
      </Field>
    </div>
  );
};

export default StepBuilding;
