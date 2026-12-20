import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import config from "@/config/config";
import { useAuth } from "@/hooks/useAuth";
import { toText } from "@/utils/errors";
import { getSubscriptionError, type SubscriptionErrorInfo } from "@/utils/subscriptionError";
import {
  usePreviewSetupWizardMutation,
  useSetupWizardMutation,
} from "@/services/building/building.service";
import { dashboardApi } from "@/services/dashboard/dashboard.service";
import { floorApi } from "@/services/floor/floor.service";
import { roomApi } from "@/services/room/room.service";
import { buildingServicesApi } from "@/services/building-services/building-services.service";
import type {
  SetupWizardCreateResponse,
  SetupWizardPreviewResponse,
} from "@/types/building";
import StepBuilding from "./components/StepBuilding";
import StepRooms from "./components/StepRooms";
import StepPrices from "./components/StepPrices";
import StepServices from "./components/StepServices";
import StepReview from "./components/StepReview";
import {
  DRAFT_KEY,
  STEPS,
  createInitialState,
  toRequest,
  validateStep,
  type StepErrors,
  type WizardState,
} from "./const/wizard";
import TableLoading from "@/components/TableLoading";

const REVIEW_STEP = STEPS.length - 1;

const loadDraft = (): { state: WizardState; step: number } | null => {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const base = createInitialState();
    const state: WizardState = {
      ...base,
      ...parsed.state,
      services: { ...base.services, ...(parsed.state?.services || {}) },
    };
    const step = Number.isInteger(parsed.step)
      ? Math.min(Math.max(parsed.step, 0), REVIEW_STEP - 1)
      : 0;
    return { state, step };
  } catch {
    return null;
  }
};

/**
 * Trình hướng dẫn thiết lập tòa trọ (chỉ chủ trọ). Route /landlord/setup.
 * Gọi POST /landlords/buildings/setup-wizard (dryRun ở bước Xác nhận, rồi tạo thật).
 */
const SetupWizardLandlord = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { role } = useAuth();
  const isLandlord = role === config.roleLandlord;

  const [draft] = useState(loadDraft);
  const [state, setState] = useState<WizardState>(() => draft?.state ?? createInitialState());
  const [step, setStep] = useState(() => draft?.step ?? 0);
  const [errors, setErrors] = useState<StepErrors>({});
  const [result, setResult] = useState<SetupWizardCreateResponse["data"] | null>(null);
  const [preview, setPreview] = useState<SetupWizardPreviewResponse["preview"]>();
  const [previewError, setPreviewError] = useState<string>();
  const [previewSubError, setPreviewSubError] = useState<SubscriptionErrorInfo | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const [previewWizard, { isLoading: isPreviewing }] = usePreviewSetupWizardMutation();
  const [setupWizard, { isLoading: isCreating }] = useSetupWizardMutation();

  // Lưu nháp trong phiên để lỡ rời trang vẫn còn
  useEffect(() => {
    if (result) return;
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ state, step }));
    } catch {
      // storage bị chặn: bỏ qua
    }
  }, [state, step, result]);

  const update = useCallback(
    (patch: Partial<WizardState>) => {
      setState((prev) => ({ ...prev, ...patch }));
      // Đã báo lỗi thì kiểm tra lại ngay khi người dùng sửa
      setErrors((prev) => (Object.keys(prev).length ? validateStep(step, { ...state, ...patch }) : prev));
    },
    [step, state],
  );

  const scrollTop = () => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const runPreview = useCallback(async () => {
    setPreview(undefined);
    setPreviewError(undefined);
    setPreviewSubError(null);
    try {
      const res = await previewWizard(toRequest(state)).unwrap();
      setPreview(res.preview);
    } catch (err) {
      setPreviewSubError(getSubscriptionError(err));
      setPreviewError(toText(err, "Không kiểm tra được dữ liệu, vui lòng thử lại."));
    }
  }, [previewWizard, state]);

  const goToStep = (target: number) => {
    setErrors({});
    setStep(target);
    if (target === REVIEW_STEP) runPreview();
    scrollTop();
  };

  const handleNext = () => {
    const e = validateStep(step, state);
    setErrors(e);
    if (Object.keys(e).length) {
      toast.error("Vui lòng kiểm tra lại các ô được đánh dấu đỏ");
      return;
    }
    goToStep(step + 1);
  };

  const handleCreate = async () => {
    try {
      const res = await setupWizard(toRequest(state)).unwrap();
      // Làm mới dữ liệu các trang liên quan
      dispatch(dashboardApi.util.resetApiState());
      dispatch(floorApi.util.invalidateTags(["Floor"]));
      dispatch(roomApi.util.invalidateTags(["Room"]));
      dispatch(buildingServicesApi.util.invalidateTags(["BuildingServices"]));
      try {
        sessionStorage.removeItem(DRAFT_KEY);
      } catch {
        // bỏ qua
      }
      setResult(res.data);
      toast.success("Thành công", { description: res.message });
      scrollTop();
    } catch (err) {
      const subErr = getSubscriptionError(err);
      if (subErr) {
        setPreviewSubError(subErr);
        toast.error(subErr.title, {
          description: subErr.message,
          action: { label: subErr.actionLabel, onClick: () => navigate(subErr.actionPath) },
        });
        return;
      }
      toast.error("Tạo tòa nhà thất bại", {
        description: toText(err, "Đã xảy ra lỗi, vui lòng thử lại."),
      });
    }
  };

  const restart = () => {
    setState(createInitialState());
    setResult(null);
    setPreview(undefined);
    setPreviewError(undefined);
    setPreviewSubError(null);
    setErrors({});
    setStep(0);
    scrollTop();
  };

  if (!isLandlord) {
    return (
      <Card className="mx-auto max-w-xl">
        <CardContent className="space-y-4 text-center">
          <p>Chỉ chủ trọ mới dùng được trình thiết lập tòa trọ.</p>
          <Button onClick={() => navigate(config.landlordDashboardPath)}>Về trang tổng quan</Button>
        </CardContent>
      </Card>
    );
  }

  if (result) {
    return (
      <div ref={topRef} className="mx-auto max-w-3xl">
        <Card>
          <CardContent className="space-y-6 py-4 text-center">
            <CheckCircle2 className="mx-auto h-16 w-16 text-green-600" />
            <div className="space-y-2">
              <h1 className="text-2xl font-bold">Đã tạo xong "{result.buildingName}"</h1>
              <p className="text-muted-foreground">
                {result.floorsCreated} tầng, {result.roomsCreated} phòng
                {result.servicesCreated > 0 && `, ${result.servicesCreated} dịch vụ`}. Bạn có thể đăng bài cho thuê
                hoặc làm tiếp các bước trong danh sách thiết lập ở trang tổng quan.
              </p>
            </div>
            <div className="flex flex-col justify-center gap-3 sm:flex-row">
              <Button size="lg" onClick={() => navigate(config.landlordDashboardPath)}>
                Về trang tổng quan
              </Button>
              <Button size="lg" variant="outline" onClick={() => navigate("/landlord/rooms")}>
                Xem danh sách phòng
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="gap-2 border-dashed"
                onClick={restart}
              >
                <Plus className="h-4 w-4" />
                Thiết lập thêm tòa khác
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div ref={topRef} className="mx-auto space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold sm:text-3xl">Thiết lập tòa trọ</h1>
        <p className="text-muted-foreground">
          Trả lời vài câu hỏi, hệ thống sẽ tạo tòa nhà, tầng, phòng và dịch vụ cho bạn.
        </p>
      </div>

      {/* Thanh các bước */}
      <ol className="grid grid-cols-5">
        {STEPS.map((s, idx) => {
          const done = idx < step;
          const active = idx === step;
          return (
            <li key={s.title} className="relative">
              {idx < STEPS.length - 1 && (
                <span
                  aria-hidden
                  className={cn(
                    "absolute left-1/2 top-[17px] h-0.5 w-full",
                    done ? "bg-green-600" : "bg-border",
                  )}
                />
              )}
              <button
                type="button"
                disabled={!done}
                onClick={() => goToStep(idx)}
                className="relative flex w-full flex-col items-center gap-1 text-center disabled:cursor-default"
                aria-current={active ? "step" : undefined}
              >
                <span
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-semibold",
                    done && "border-green-600 bg-green-600 text-white",
                    active && "border-primary bg-primary text-primary-foreground",
                    !done && !active && "border-border bg-background text-muted-foreground",
                  )}
                >
                  {done ? <Check className="h-4 w-4" /> : idx + 1}
                </span>
                <span className={cn("hidden text-sm sm:block", active ? "font-semibold" : "text-muted-foreground")}>
                  {s.title}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">
            Bước {step + 1}/{STEPS.length}: {STEPS[step].title}
          </CardTitle>
          <p className="text-muted-foreground">{STEPS[step].description}</p>
        </CardHeader>
        <CardContent>
          {step === 0 && <StepBuilding state={state} errors={errors} update={update} />}
          {step === 1 && <StepRooms state={state} errors={errors} update={update} />}
          {step === 2 && <StepPrices state={state} errors={errors} update={update} />}
          {step === 3 && <StepServices state={state} errors={errors} update={update} />}
          {step === REVIEW_STEP && (
            <StepReview
              state={state}
              preview={preview}
              isLoading={isPreviewing}
              error={previewError}
              subscriptionError={previewSubError}
              onRetry={runPreview}
              onEditStep={goToStep}
            />
          )}
        </CardContent>
      </Card>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Button
          size="lg"
          variant="outline"
          className="gap-2"
          onClick={() => (step === 0 ? navigate(-1) : goToStep(step - 1))}
          disabled={isCreating}
        >
          <ArrowLeft className="h-4 w-4" />
          {step === 0 ? "Quay lại" : "Bước trước"}
        </Button>
        {step < REVIEW_STEP ? (
          <Button size="lg" className="gap-2" onClick={handleNext}>
            Tiếp tục
            <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button
            size="lg"
            className="gap-2"
            onClick={handleCreate}
            disabled={isCreating || isPreviewing || !preview}
          >
            {isCreating ? <TableLoading /> : "Tạo tòa nhà"}
          </Button>
        )}
      </div>
    </div>
  );
};

export default SetupWizardLandlord;
