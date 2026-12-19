import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building2,
  CalendarClock,
  ChevronRight,
  CircleDollarSign,
  ClipboardList,
  FileSignature,
  FileText,
  Layers,
  Lightbulb,
  Newspaper,
  Package,
  ScrollText,
  Sofa,
  Users,
  DoorOpen,
  WashingMachine,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/hooks/useAuth";
import config from "@/config/config";

interface OnboardingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Khóa localStorage: người dùng chọn "Không hiển thị lại lần sau" */
export const ONBOARDING_HIDE_KEY = "rental_onboarding_hide";

interface OnboardingStep {
  label: string;
  path: string;
  description: string;
  why: string;
  tip: string;
  icon: LucideIcon;
  duration?: string;
  /** Chỉ chủ trọ thấy (staff không có quyền vào trang này) */
  landlordOnly?: boolean;
}

const onboardingSteps: OnboardingStep[] = [
  {
    label: "Tạo nhà trọ",
    path: "/landlord/buildings",
    description:
      "Đây là nền tảng của hệ thống. Hãy khai báo từng tòa nhà/nhà trọ bạn đang quản lý: tên, địa chỉ, ảnh, thông tin liên hệ. Mọi tầng, phòng, hợp đồng và hóa đơn sau này đều gắn với một nhà trọ.",
    why: "Không có nhà trọ thì không thể tạo tầng, phòng hay đăng tin cho thuê.",
    tip: "Nhập đúng địa chỉ và ảnh rõ nét để bài đăng hiển thị đẹp, dễ tìm kiếm.",
    icon: Building2,
    duration: "Khoảng 5 phút",
  },
  {
    label: "Thêm tầng",
    path: "/landlord/floors",
    description:
      "Chia nhà trọ thành các tầng để dễ sắp xếp và quản lý phòng theo vị trí thực tế.",
    why: "Phòng được tạo theo tầng, giúp bạn nhìn tổng quan tòa nhà rõ ràng hơn.",
    tip: "Tạo đủ số tầng trước khi thêm phòng để khỏi phải chỉnh sửa lại.",
    icon: Layers,
    duration: "Khoảng 2 phút",
  },
  {
    label: "Thêm phòng",
    path: "/landlord/rooms",
    description:
      "Tạo từng phòng với diện tích, giá thuê, sức chứa và hình ảnh. Trạng thái phòng (trống, đang thuê...) sẽ được cập nhật theo hợp đồng.",
    why: "Phòng là đối tượng trung tâm để đăng tin, ký hợp đồng và phát hành hóa đơn.",
    tip: "Cập nhật giá và ảnh thật của phòng để khách thuê tin tưởng và liên hệ nhanh hơn.",
    icon: DoorOpen,
    duration: "Khoảng 3 phút/phòng",
  },
  {
    label: "Quản lý nội thất",
    path: "/landlord/furnitures",
    description:
      "Tạo danh mục nội thất (giường, tủ, điều hòa...) rồi gán cho tòa nhà hoặc từng phòng để theo dõi số lượng và tình trạng.",
    why: "Giúp đối chiếu tài sản khi bàn giao phòng và hạn chế mất mát, hư hỏng.",
    tip: "Tạo danh mục trước, sau đó gán theo tòa nhà hoặc theo phòng ở các mục kế bên.",
    icon: Sofa,
    duration: "Khoảng 5 phút",
  },
  {
    label: "Dịch vụ tòa nhà",
    path: "/landlord/building-services",
    description:
      "Khai báo các dịch vụ tính phí như điện, nước, internet, vệ sinh, gửi xe... cùng đơn giá và cách tính cho từng tòa nhà.",
    why: "Dịch vụ là cơ sở để hệ thống tự tính tiền khi phát hành hóa đơn hàng tháng.",
    tip: "Kiểm tra đơn vị tính (theo số, theo người, theo phòng) để hóa đơn không bị sai.",
    icon: Package,
    duration: "Khoảng 5 phút",
  },
  {
    label: "Quản lý điện nước",
    path: "/landlord/utilities",
    description:
      "Ghi chỉ số điện, nước theo kỳ cho từng phòng. Hệ thống dùng chỉ số này để tính tiền trong hóa đơn.",
    why: "Chỉ số chính xác giúp hóa đơn minh bạch, tránh tranh chấp với người thuê.",
    tip: "Ghi chỉ số vào cùng một thời điểm mỗi tháng và chụp ảnh đồng hồ nếu cần đối chiếu.",
    icon: Zap,
    duration: "Hàng tháng",
  },
  {
    label: "Thiết bị giặt sấy",
    path: "/landlord/laundry-devices",
    description:
      "Quản lý máy giặt, máy sấy dùng chung trong tòa nhà: trạng thái hoạt động và thông tin thiết bị.",
    why: "Người thuê biết thiết bị nào đang sẵn sàng, bạn theo dõi được tình trạng sử dụng.",
    tip: "Cập nhật trạng thái ngay khi thiết bị hỏng để người thuê không phải chờ vô ích.",
    icon: WashingMachine,
    duration: "Khoảng 3 phút",
  },
  {
    label: "Quy định tòa nhà",
    path: "/landlord/regulations",
    description:
      "Soạn các nội quy áp dụng cho người thuê như giờ giấc, vệ sinh, an ninh, khách đến chơi...",
    why: "Quy định rõ ràng ngay từ đầu giúp hạn chế mâu thuẫn trong quá trình ở.",
    tip: "Viết ngắn gọn, mỗi quy định một ý để người thuê dễ đọc và dễ nhớ.",
    icon: ScrollText,
    duration: "Khoảng 5 phút",
  },
  {
    label: "Đăng bài cho thuê",
    path: "/landlord/posts",
    description:
      "Tạo bài đăng giới thiệu phòng trống để khách thuê tìm thấy trên trang chủ và danh sách bài đăng.",
    why: "Bài đăng là kênh chính để có khách xem phòng và gửi yêu cầu thuê.",
    tip: "Tiêu đề rõ ràng, ảnh đẹp và mô tả đầy đủ tiện ích sẽ thu hút nhiều lượt xem hơn.",
    icon: Newspaper,
    duration: "Khoảng 5 phút",
  },
  {
    label: "Lịch xem phòng",
    path: "/landlord/availability-management",
    description:
      "Cài đặt khung giờ bạn rảnh để khách đặt lịch xem phòng, sau đó duyệt và theo dõi các lịch hẹn ở mục Lịch xem phòng.",
    why: "Khách tự chọn giờ phù hợp, bạn không phải nhắn tin qua lại để hẹn.",
    tip: "Cài lịch cho cả tuần và nhớ xác nhận lịch hẹn mới để khách yên tâm.",
    icon: CalendarClock,
    duration: "Khoảng 3 phút",
  },
  {
    label: "Mẫu hợp đồng & điều khoản",
    path: "/landlord/contracts-template",
    description:
      "Soạn điều khoản và mẫu hợp đồng thuê. Khi tạo hợp đồng, hệ thống sẽ dùng mẫu này để điền sẵn thông tin.",
    why: "Có mẫu chuẩn giúp tạo hợp đồng nhanh, thống nhất và đầy đủ điều khoản.",
    tip: "Tạo điều khoản trước rồi chọn vào mẫu hợp đồng, có thể dùng lại cho nhiều phòng.",
    icon: FileText,
    duration: "Khoảng 10 phút",
  },
  {
    label: "Yêu cầu & hợp đồng thuê",
    path: "/landlord/contact-management",
    description:
      "Xem các yêu cầu thuê từ khách, duyệt và chuyển thành hợp đồng. Sau đó theo dõi hợp đồng đang hiệu lực, sắp hết hạn hoặc đã kết thúc.",
    why: "Hợp đồng là căn cứ để gán người thuê vào phòng và phát hành hóa đơn.",
    tip: "Chú ý ngày hết hạn để gia hạn hoặc chốt hợp đồng đúng thời điểm.",
    icon: FileSignature,
    duration: "Khoảng 5 phút/hợp đồng",
  },
  {
    label: "Hóa đơn",
    path: "/landlord/invoices",
    description:
      "Tạo hóa đơn tiền phòng, điện, nước và các dịch vụ cho từng phòng theo kỳ, đồng thời theo dõi trạng thái thanh toán.",
    why: "Thu tiền đúng hạn, minh bạch và người thuê có thể xem hóa đơn của mình trực tiếp.",
    tip: "Kiểm tra chỉ số điện nước trước khi phát hành hóa đơn để tránh phải sửa lại.",
    icon: ClipboardList,
    duration: "Hàng tháng",
  },
  {
    label: "Thu chi",
    path: "/landlord/revenues",
    description:
      "Ghi nhận các khoản thu và chi của nhà trọ, xem tổng hợp doanh thu theo thời gian.",
    why: "Nắm rõ dòng tiền và lợi nhuận thực tế của từng nhà trọ.",
    tip: "Ghi chép ngay khi phát sinh để số liệu cuối tháng luôn chính xác.",
    icon: CircleDollarSign,
    duration: "Hàng tháng",
  },
  {
    label: "Yêu cầu sửa chữa",
    path: "/landlord/maintenance",
    description:
      "Tiếp nhận yêu cầu bảo trì từ người thuê, phân công xử lý và cập nhật tiến độ đến khi hoàn tất.",
    why: "Xử lý sự cố nhanh giúp người thuê hài lòng và giữ chân khách lâu dài.",
    tip: "Cập nhật trạng thái thường xuyên để người thuê biết yêu cầu của họ đang ở bước nào.",
    icon: Wrench,
    duration: "Khi có yêu cầu",
  },
  {
    label: "Quản lý nhân viên",
    path: "/landlord/staff-management",
    description:
      "Thêm nhân viên hỗ trợ quản lý và phân quyền chi tiết cho từng người (xem, thêm, sửa theo từng chức năng).",
    why: "Chia sẻ công việc mà vẫn kiểm soát được những gì nhân viên được phép làm.",
    tip: "Chỉ cấp những quyền cần thiết cho từng vị trí để đảm bảo an toàn dữ liệu.",
    icon: Users,
    duration: "Khoảng 5 phút",
    landlordOnly: true,
  },
  {
    label: "Gói dịch vụ",
    path: "/landlord/package-services",
    description:
      "Chọn và thanh toán gói dịch vụ phù hợp với quy mô nhà trọ để mở rộng giới hạn và tính năng sử dụng.",
    why: "Gói dịch vụ quyết định số lượng nhà trọ, phòng và tính năng bạn được dùng.",
    tip: "Theo dõi ngày hết hạn ở Lịch sử gói dịch vụ để gia hạn kịp thời.",
    icon: Package,
    duration: "Khoảng 3 phút",
    landlordOnly: true,
  },
];

export const OnboardingModal = ({
  open,
  onOpenChange,
}: OnboardingModalProps) => {
  const navigate = useNavigate();
  const { role } = useAuth();
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  const steps = useMemo(
    () =>
      onboardingSteps.filter(
        (step) => !(step.landlordOnly && role === config.roleStaff)
      ),
    [role]
  );

  const currentStep = steps[activeStep];

  const handleClose = () => {
    if (dontShowAgain) {
      try {
        localStorage.setItem(ONBOARDING_HIDE_KEY, "true");
      } catch {
        // ignore
      }
    }
    onOpenChange(false);
  };

  const handleRedirect = () => {
    if (currentStep?.path) navigate(currentStep.path);
    handleClose();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => (next ? onOpenChange(true) : handleClose())}
    >
      <DialogContent className="max-h-[90vh] overflow-hidden border-0 bg-card p-0 text-card-foreground shadow-2xl sm:max-w-5xl">
        <div className="flex h-full max-h-[90vh] flex-col md:h-[600px] md:flex-row">
          {/* Danh sách bước */}
          <aside className="flex w-full shrink-0 flex-col gap-4 border-b border-sidebar-border bg-sidebar px-3 py-5 md:w-[280px] md:border-b-0 md:border-r">
            <p className="px-3 text-sm text-sidebar-foreground">
              <span className="italic">Chào mừng đến với </span>
              <span className="font-semibold">Rental Room</span>
            </p>

            <div className="flex max-h-40 flex-1 flex-col gap-1.5 overflow-y-auto px-1 md:max-h-none">
              {steps.map((step, index) => {
                const isActive = index === activeStep;
                return (
                  <button
                    key={step.label}
                    type="button"
                    onClick={() => setActiveStep(index)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                      isActive
                        ? "bg-primary/10 ring-1 ring-primary/25"
                        : "hover:bg-sidebar-accent"
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold ${
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "border border-border bg-background text-foreground"
                      }`}
                    >
                      {index + 1}
                    </span>
                    <span
                      className={`min-w-0 flex-1 truncate font-medium ${
                        isActive ? "text-primary" : "text-sidebar-foreground"
                      }`}
                    >
                      {step.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <label className="flex cursor-pointer items-center gap-2 px-3 text-xs text-muted-foreground">
              <Checkbox
                checked={dontShowAgain}
                onCheckedChange={(checked) => setDontShowAgain(Boolean(checked))}
              />
              <span>Không hiển thị lại lần sau</span>
            </label>
          </aside>

          {/* Nội dung bước */}
          <section className="flex-1 space-y-6 overflow-y-auto bg-gradient-to-br from-background via-background to-secondary px-6 py-8 md:px-8">
            <DialogHeader className="space-y-2">
              <DialogTitle className="text-2xl font-semibold md:text-3xl">
                Bắt đầu thiết lập{" "}
                <span className="text-primary">Nhà trọ của bạn</span>
              </DialogTitle>
              <DialogDescription className="max-w-2xl">
                Làm theo các bước gợi ý dưới đây để quản lý nhà trọ, phòng,
                hợp đồng và hóa đơn một cách nhanh chóng và chính xác.
              </DialogDescription>
            </DialogHeader>

            {currentStep && (
              <div className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/30">
                    <currentStep.icon className="h-7 w-7" />
                  </div>
                  <div>
                    <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                      <span className="rounded-lg bg-[hsl(var(--peach)/0.35)] px-2 py-1 text-xs font-medium uppercase text-foreground">
                        Bước {activeStep + 1}
                      </span>
                      {currentStep.duration}
                    </p>
                    <h3 className="mt-1 text-lg font-semibold">
                      {currentStep.label}
                    </h3>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-foreground/85">
                  {currentStep.description}
                </p>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-2 rounded-xl border border-border bg-muted/60 p-4">
                    <p className="text-sm font-semibold">Tại sao cần làm?</p>
                    <p className="text-sm text-foreground/80">
                      {currentStep.why}
                    </p>
                  </div>
                  <div className="space-y-2 rounded-xl border border-border bg-muted/60 p-4">
                    <p className="flex items-center gap-2 text-sm font-semibold">
                      Mẹo nhỏ
                      <Lightbulb className="h-4 w-4 text-[hsl(var(--peach-deep))]" />
                    </p>
                    <p className="text-sm text-foreground/80">
                      {currentStep.tip}
                    </p>
                  </div>
                </div>

                <Button
                  size="lg"
                  className="w-full gap-2 rounded-lg font-semibold"
                  onClick={handleRedirect}
                >
                  Đi đến tính năng này
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default OnboardingModal;
