import { Input } from "@/components/ui/input";
import { ChoiceCard, Field, NumberInput } from "./fields";
import {
  ROOM_TEMPLATES,
  WIZARD_LIMITS,
  numbers,
  renderRoomNumber,
  type StepErrors,
  type WizardState,
} from "../const/wizard";

interface StepProps {
  state: WizardState;
  errors: StepErrors;
  update: (patch: Partial<WizardState>) => void;
}

/** Bước 2: số tầng, số phòng mỗi tầng, kiểu đặt tên phòng + xem trước */
const StepRooms = ({ state, errors, update }: StepProps) => {
  const { floorCount, perFloor, startLevel, totalRooms } = numbers(state);
  const needBlock = state.template.includes("{block}");
  const block = state.block.trim().toUpperCase() || "A";
  const canPreview =
    !errors.floorCount &&
    !errors.perFloor &&
    !errors.startLevel &&
    Number.isInteger(floorCount) && floorCount >= 1 && floorCount <= WIZARD_LIMITS.maxFloors &&
    Number.isInteger(perFloor) && perFloor >= 1 && perFloor <= WIZARD_LIMITS.maxRoomsPerFloor &&
    Number.isInteger(startLevel) && startLevel >= 0;

  // Xem trước tối đa 3 tầng đầu, mỗi tầng tối đa 6 phòng
  const previewFloors = canPreview
    ? Array.from({ length: Math.min(floorCount, 3) }, (_, i) => startLevel + i)
    : [];
  const sample = (floor: number) => {
    const shown = Array.from({ length: Math.min(perFloor, 6) }, (_, i) =>
      renderRoomNumber(state.template, { block, floor, seq: i + 1 }),
    );
    if (perFloor > 6) shown.push("...", renderRoomNumber(state.template, { block, floor, seq: perFloor }));
    return shown;
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-3">
        <Field id="wz-floors" label="Tòa có mấy tầng?" required error={errors.floorCount} hint="Chỉ tính các tầng có phòng cho thuê">
          <NumberInput id="wz-floors" value={state.floorCount} onChange={(v) => update({ floorCount: v })} invalid={!!errors.floorCount} suffix="tầng" />
        </Field>
        <Field id="wz-perfloor" label="Mỗi tầng có mấy phòng?" required error={errors.perFloor} hint="Tầng nào khác số phòng, sau này bạn thêm hoặc bớt ở trang Phòng">
          <NumberInput id="wz-perfloor" value={state.perFloor} onChange={(v) => update({ perFloor: v })} invalid={!!errors.perFloor} suffix="phòng" />
        </Field>
        <Field id="wz-startlevel" label="Bắt đầu từ tầng mấy?" required error={errors.startLevel} hint="Thường là tầng 1. Nhập 0 nếu tầng trệt cũng có phòng">
          <NumberInput id="wz-startlevel" value={state.startLevel} onChange={(v) => update({ startLevel: v })} invalid={!!errors.startLevel} />
        </Field>
      </div>

      <div className="space-y-2">
        <p className="text-base font-medium">Bạn đặt tên phòng theo kiểu nào?</p>
        <div className="grid gap-3 md:grid-cols-2">
          {ROOM_TEMPLATES.map((t) => (
            <ChoiceCard
              key={t.value}
              selected={state.template === t.value}
              onSelect={() => update({ template: t.value })}
              title={t.title}
              description={`Ví dụ: ${t.example}`}
            />
          ))}
        </div>
      </div>

      {needBlock && (
        <Field id="wz-block" label="Chữ dãy/khu" required error={errors.block} hint="1-3 ký tự, ví dụ A hoặc B" className="max-w-xs">
          <Input
            id="wz-block"
            className="h-11 text-base uppercase md:text-base"
            value={state.block}
            maxLength={3}
            aria-invalid={!!errors.block || undefined}
            onChange={(e) => update({ block: e.target.value.replace(/[^A-Za-z0-9]/g, "").toUpperCase() })}
          />
        </Field>
      )}

      <div className="rounded-lg border bg-muted/40 p-4">
        {canPreview ? (
          <div className="space-y-3">
            <p className="font-medium">
              Sẽ tạo {floorCount} tầng, tổng cộng {totalRooms} phòng
            </p>
            <div className="space-y-2">
              {previewFloors.map((floor) => (
                <div key={floor} className="flex flex-wrap items-center gap-2">
                  <span className="w-16 shrink-0 text-sm text-muted-foreground">Tầng {floor}:</span>
                  {sample(floor).map((num, idx) => (
                    <span key={`${num}-${idx}`} className="rounded-md border bg-background px-2 py-1 text-sm">
                      {num}
                    </span>
                  ))}
                </div>
              ))}
              {floorCount > 3 && (
                <p className="text-sm text-muted-foreground">... và {floorCount - 3} tầng nữa</p>
              )}
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Nhập số tầng và số phòng để xem trước danh sách phòng.</p>
        )}
      </div>
    </div>
  );
};

export default StepRooms;
