import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { MoneyInput } from "./fields";
import {
  CHARGE_TYPE_LABELS,
  SERVICE_OPTIONS,
  type ServiceChargeType,
  type StepErrors,
  type WizardServiceState,
  type WizardState,
} from "../const/wizard";
import type { SetupWizardServiceName } from "@/types/building";

interface StepProps {
  state: WizardState;
  errors: StepErrors;
  update: (patch: Partial<WizardState>) => void;
}

/** Bước 4: tick các dịch vụ thu hàng tháng, giá gợi ý sẵn */
const StepServices = ({ state, errors, update }: StepProps) => {
  const setService = (name: SetupWizardServiceName, patch: Partial<WizardServiceState>) =>
    update({ services: { ...state.services, [name]: { ...state.services[name], ...patch } } });

  return (
    <div className="space-y-4">
      <p className="text-muted-foreground">
        Chọn các khoản bạn thu hằng tháng ngoài tiền phòng. Tiền điện, nước đã
        nhập ở bước 1. Có thể bỏ qua bước này và thêm sau ở trang Dịch vụ tòa nhà.
      </p>
      <div className="space-y-3">
        {SERVICE_OPTIONS.map((opt) => {
          const sv = state.services[opt.name];
          const err = errors[`service_${opt.name}`];
          const checkboxId = `wz-svc-${opt.name}`;
          return (
            <div
              key={opt.name}
              className={cn(
                "rounded-lg border-2 p-4 transition-colors",
                sv.enabled ? "border-primary/60 bg-primary/5" : "border-border",
              )}
            >
              <div className="flex items-start gap-3">
                <Checkbox
                  id={checkboxId}
                  className="mt-1 size-5"
                  checked={sv.enabled}
                  onCheckedChange={(v) => setService(opt.name, { enabled: v === true })}
                />
                <div className="flex-1 space-y-3">
                  <Label htmlFor={checkboxId} className="cursor-pointer text-base">
                    {opt.label}
                  </Label>
                  <p className="text-sm text-muted-foreground">{opt.hint}</p>
                  {sv.enabled && (
                    <div className="grid gap-3 md:grid-cols-2">
                      <Select
                        value={sv.chargeType}
                        onValueChange={(v) => setService(opt.name, { chargeType: v as ServiceChargeType })}
                      >
                        <SelectTrigger className="w-full text-base data-[size=default]:h-11" aria-label={`Cách tính ${opt.label}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {(Object.keys(CHARGE_TYPE_LABELS) as ServiceChargeType[]).map((ct) => (
                            <SelectItem key={ct} value={ct}>
                              {CHARGE_TYPE_LABELS[ct]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {sv.chargeType !== "included" && (
                        <div className="space-y-1">
                          <MoneyInput
                            id={`wz-svc-fee-${opt.name}`}
                            value={sv.fee}
                            onChange={(v) => setService(opt.name, { fee: v })}
                            invalid={!!err}
                            suffix={sv.chargeType === "perRoom" ? "đ/phòng" : "đ/người"}
                          />
                          {err && <p className="text-sm text-destructive">{err}</p>}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StepServices;
