import { AlertCircle, RefreshCw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useFormatPrice } from "@/hooks/useFormatPrice";
import type { SetupWizardPreviewResponse } from "@/types/building";
import type { SubscriptionErrorInfo } from "@/utils/subscriptionError";
import {
  CHARGE_TYPE_LABELS,
  SERVICE_OPTIONS,
  type WizardState,
} from "../const/wizard";

interface StepReviewProps {
  state: WizardState;
  preview?: SetupWizardPreviewResponse["preview"];
  isLoading: boolean;
  error?: string;
  /** Lỗi gói dịch vụ (403 + code) -> banner riêng có nút dẫn tới trang gói */
  subscriptionError?: SubscriptionErrorInfo | null;
  onRetry: () => void;
  onEditStep: (step: number) => void;
}

const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-4">
    <span className="w-40 shrink-0 text-muted-foreground">{label}</span>
    <span className="font-medium">{value}</span>
  </div>
);

const Section = ({
  title,
  step,
  onEditStep,
  children,
}: {
  title: string;
  step: number;
  onEditStep: (step: number) => void;
  children: React.ReactNode;
}) => (
  <div className="space-y-2 rounded-lg border p-4">
    <div className="flex items-center justify-between">
      <h3 className="font-semibold">{title}</h3>
      <Button variant="link" className="h-auto p-0" onClick={() => onEditStep(step)}>
        Sửa
      </Button>
    </div>
    {children}
  </div>
);

/** Bước 5: tóm tắt + danh sách phòng do backend xem trước (dryRun) */
const StepReview = ({ state, preview, isLoading, error, subscriptionError, onRetry, onEditStep }: StepReviewProps) => {
  const navigate = useNavigate();
  const formatPrice = useFormatPrice();
  const services = SERVICE_OPTIONS.filter((o) => state.services[o.name].enabled);

  return (
    <div className="space-y-4">
      <Section title="Tòa nhà" step={0} onEditStep={onEditStep}>
        <Row label="Tên" value={state.name.trim()} />
        <Row label="Địa chỉ" value={state.address.trim()} />
        <Row label="Giá điện" value={`${formatPrice(Number(state.ePrice))} / kWh`} />
        <Row
          label="Giá nước"
          value={`${formatPrice(Number(state.wPrice))} / ${state.wIndexType === "byNumber" ? "m³" : "người"}`}
        />
      </Section>

      <Section title="Tầng & phòng" step={1} onEditStep={onEditStep}>
        {isLoading ? (
          <Skeleton className="h-16 w-full" />
        ) : subscriptionError ? (
          <div className="flex flex-col gap-3 rounded-md border border-destructive/40 bg-destructive/5 p-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2 text-sm text-destructive">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="space-y-0.5">
                <p className="font-semibold">{subscriptionError.title}</p>
                <p>{subscriptionError.message}</p>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Button size="sm" onClick={() => navigate(subscriptionError.actionPath)}>
                {subscriptionError.actionLabel}
              </Button>
              <Button variant="outline" size="sm" className="gap-2" onClick={onRetry}>
                <RefreshCw className="h-4 w-4" />
                Kiểm tra lại
              </Button>
            </div>
          </div>
        ) : error ? (
          <div className="flex flex-col gap-3 rounded-md border border-destructive/40 bg-destructive/5 p-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-start gap-2 text-sm text-destructive">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </p>
            <Button variant="outline" size="sm" className="gap-2" onClick={onRetry}>
              <RefreshCw className="h-4 w-4" />
              Kiểm tra lại
            </Button>
          </div>
        ) : preview ? (
          <div className="space-y-2">
            <p className="font-medium">
              {preview.totalFloors} tầng, {preview.totalRooms} phòng
            </p>
            <div className="max-h-60 space-y-2 overflow-y-auto pr-2">
              {preview.floors.map((f) => (
                <div key={f.level} className="flex flex-wrap items-center gap-1.5">
                  <span className="w-16 shrink-0 text-sm text-muted-foreground">Tầng {f.level}:</span>
                  {f.roomNumbers.map((n) => (
                    <span key={n} className="rounded border bg-muted/40 px-1.5 py-0.5 text-sm">
                      {n}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </Section>

      <Section title="Giá phòng" step={2} onEditStep={onEditStep}>
        <Row label="Giá thuê" value={`${formatPrice(Number(state.price))} / tháng`} />
        <Row label="Diện tích" value={state.area.trim() ? `${state.area} m²` : "Chưa nhập"} />
        <Row label="Số người tối đa" value={`${state.maxTenants} người`} />
      </Section>

      <Section title="Dịch vụ" step={3} onEditStep={onEditStep}>
        {services.length === 0 ? (
          <p className="text-muted-foreground">Không chọn dịch vụ nào (có thể thêm sau)</p>
        ) : (
          services.map((o) => {
            const sv = state.services[o.name];
            return (
              <Row
                key={o.name}
                label={o.label}
                value={
                  sv.chargeType === "included"
                    ? CHARGE_TYPE_LABELS.included
                    : `${formatPrice(Number(sv.fee))} ${sv.chargeType === "perRoom" ? "mỗi phòng" : "mỗi người"}`
                }
              />
            );
          })
        )}
        {state.wIndexType === "byPerson" && (
          <p className="text-sm text-muted-foreground">
            Dịch vụ "Nước (theo đầu người)" sẽ được tạo tự động theo giá nước ở bước 1.
          </p>
        )}
      </Section>
    </div>
  );
};

export default StepReview;
