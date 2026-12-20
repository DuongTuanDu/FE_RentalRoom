import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  ListChecks,
  Rocket,
  X,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import config from "@/config/config";
import { useAuth } from "@/hooks/useAuth";
import {
  useGetSetupProgressQuery,
  type SetupItemKey,
} from "@/services/dashboard/dashboard.service";

type SetupGroup = "required" | "recommended" | "later";

interface SetupItem {
  key: SetupItemKey;
  label: string;
  hint: string;
  path: string;
  duration: string;
  group: SetupGroup;
}

const SETUP_ITEMS: SetupItem[] = [
  {
    key: "building",
    label: "Tạo tòa nhà",
    hint: "Dùng trình hướng dẫn để tạo tòa, tầng, phòng và dịch vụ trong một lần.",
    path: config.landlordSetupWizardPath,
    duration: "Khoảng 4 phút",
    group: "required",
  },
  {
    key: "floors",
    label: "Thêm tầng",
    hint: "Chia tòa nhà thành các tầng để xếp phòng.",
    path: "/landlord/floors",
    duration: "Khoảng 2 phút",
    group: "required",
  },
  {
    key: "rooms",
    label: "Thêm phòng",
    hint: "Mỗi phòng có giá thuê, diện tích và số người ở tối đa.",
    path: "/landlord/rooms",
    duration: "Khoảng 3 phút",
    group: "required",
  },
  {
    key: "utilityPrices",
    label: "Nhập giá điện, nước",
    hint: "Bấm sửa tòa nhà và nhập đơn giá điện, nước để tính hóa đơn.",
    path: "/landlord/buildings",
    duration: "Khoảng 1 phút",
    group: "required",
  },
  {
    key: "services",
    label: "Thêm dịch vụ (wifi, gửi xe, rác...)",
    hint: "Các khoản thu hàng tháng ngoài tiền phòng và điện nước.",
    path: "/landlord/building-services",
    duration: "Khoảng 3 phút",
    group: "recommended",
  },
  {
    key: "furniture",
    label: "Khai báo nội thất",
    hint: "Tạo danh mục nội thất rồi gán cho tòa nhà hoặc từng phòng.",
    path: "/landlord/furnitures",
    duration: "Khoảng 5 phút",
    group: "recommended",
  },
  {
    key: "posts",
    label: "Đăng bài cho thuê",
    hint: "Đăng tin để khách tìm thấy phòng trống của bạn.",
    path: "/landlord/posts",
    duration: "Khoảng 3 phút",
    group: "recommended",
  },
  {
    key: "contractTemplate",
    label: "Tạo mẫu hợp đồng",
    hint: "Dùng để lập hợp đồng nhanh khi có khách thuê.",
    path: "/landlord/contracts-template",
    duration: "Khoảng 5 phút",
    group: "later",
  },
  {
    key: "terms",
    label: "Thêm điều khoản hợp đồng",
    hint: "Các điều khoản sẽ được đưa vào hợp đồng thuê.",
    path: "/landlord/terms",
    duration: "Khoảng 5 phút",
    group: "later",
  },
  {
    key: "regulations",
    label: "Thêm nội quy tòa nhà",
    hint: "Giờ giấc, vệ sinh, khách đến chơi...",
    path: "/landlord/regulations",
    duration: "Khoảng 3 phút",
    group: "later",
  },
];

const GROUPS: { key: SetupGroup; title: string }[] = [
  { key: "required", title: "Bắt buộc để cho thuê" },
  { key: "recommended", title: "Nên làm" },
  { key: "later", title: "Làm sau cũng được" },
];

/** Khóa localStorage (theo từng tài khoản): chủ trọ đã bấm ẩn checklist */
const HIDE_KEY_PREFIX = "rental_setup_checklist_hidden_";

const readHidden = (key: string) => {
  try {
    return localStorage.getItem(key) === "true";
  } catch {
    return false;
  }
};

interface SetupChecklistProps {
  /** Tòa đang chọn ở Dashboard ("all" = tất cả) */
  selectedBuildingId: string;
}

/**
 * Checklist tiến độ thiết lập trên Dashboard (chỉ chủ trọ).
 * Tiến độ tính ở backend từ dữ liệu sẵn có (GET /landlords/dashboard/setup-progress).
 */
const SetupChecklist = ({ selectedBuildingId }: SetupChecklistProps) => {
  const navigate = useNavigate();
  const { role } = useAuth();
  const isLandlord = role === config.roleLandlord;
  const userId = useSelector(
    (state: any) => state.auth?.userInfo?._id as string | undefined,
  );
  const hideKey = `${HIDE_KEY_PREFIX}${userId || "me"}`;

  const [hidden, setHidden] = useState(() => readHidden(hideKey));
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    setHidden(readHidden(hideKey));
  }, [hideKey]);

  const { data, isLoading, isError } = useGetSetupProgressQuery(
    {
      buildingId:
        selectedBuildingId === "all" ? undefined : selectedBuildingId,
    },
    { skip: !isLandlord, refetchOnMountOrArgChange: true },
  );

  const progress = data?.data;
  const doneCount = useMemo(
    () =>
      progress ? SETUP_ITEMS.filter((i) => progress.items[i.key]).length : 0,
    [progress],
  );
  const total = SETUP_ITEMS.length;
  const percent = Math.round((doneCount / total) * 100);

  const setHiddenPersist = (value: boolean) => {
    setHidden(value);
    try {
      if (value) localStorage.setItem(hideKey, "true");
      else localStorage.removeItem(hideKey);
    } catch {
      // storage bị chặn: chỉ ẩn trong phiên hiện tại
    }
  };

  if (!isLandlord || isError) return null;

  if (isLoading) {
    return <Skeleton className="h-32 w-full rounded-xl" />;
  }

  if (!progress || doneCount === total) return null;

  if (hidden) {
    return (
      <div className="flex justify-end">
        <Button
          variant="ghost"
          size="sm"
          className="gap-2 text-muted-foreground"
          onClick={() => setHiddenPersist(false)}
        >
          <ListChecks className="h-4 w-4" />
          Hiện danh sách thiết lập ({doneCount}/{total})
        </Button>
      </div>
    );
  }

  // Chưa có tòa nào: thẻ chào mừng dẫn vào trình hướng dẫn
  if (!progress.hasBuilding) {
    return (
      <Card className="border-primary/30 bg-primary/5">
        <CardContent className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10">
              <Rocket className="h-6 w-6 text-primary" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-semibold">
                Chào mừng bạn! Hãy thiết lập tòa trọ đầu tiên
              </h2>
              <p className="text-sm text-muted-foreground">
                Trả lời vài câu hỏi ngắn, hệ thống sẽ tự tạo tòa nhà, tầng,
                phòng và dịch vụ cho bạn. Mất khoảng 4 phút.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              size="lg"
              onClick={() => navigate(config.landlordSetupWizardPath)}
            >
              Thiết lập ngay
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/landlord/buildings")}
            >
              Tạo thủ công
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="gap-3">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2 text-lg">
              Thiết lập tòa trọ: đã xong {doneCount}/{total} bước
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Đang xem tòa{" "}
              <span className="font-medium text-foreground">
                {progress.building?.name}
              </span>
              {selectedBuildingId === "all" &&
                ". Chọn tòa khác ở ô Tòa nhà bên dưới để xem tiến độ của tòa đó"}
              .
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setCollapsed((v) => !v)}
              aria-label={collapsed ? "Mở rộng" : "Thu gọn"}
              title={collapsed ? "Mở rộng" : "Thu gọn"}
            >
              {collapsed ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronUp className="h-4 w-4" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setHiddenPersist(true)}
              aria-label="Ẩn danh sách thiết lập"
              title="Ẩn danh sách thiết lập"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div
          className="h-2 w-full overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <div
            className="h-full rounded-full bg-green-500 transition-all"
            style={{ width: `${percent}%` }}
          />
        </div>
      </CardHeader>

      {!collapsed && (
        <CardContent className="grid gap-6 lg:grid-cols-3">
          {GROUPS.map((group) => {
            const items = SETUP_ITEMS.filter((i) => i.group === group.key);
            const groupDone = items.filter((i) => progress.items[i.key]).length;
            return (
              <div key={group.key} className="space-y-2">
                <h3 className="text-sm font-semibold text-muted-foreground">
                  {group.title} ({groupDone}/{items.length})
                </h3>
                <ul className="space-y-2">
                  {items.map((item) => {
                    const done = progress.items[item.key];
                    return (
                      <li
                        key={item.key}
                        className={cn(
                          "flex items-start gap-3 rounded-lg border p-3",
                          done && "bg-muted/40",
                        )}
                      >
                        {done ? (
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
                        ) : (
                          <Circle className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
                        )}
                        <div className="min-w-0 flex-1 space-y-1">
                          <p
                            className={cn(
                              "font-medium leading-tight",
                              done && "text-muted-foreground line-through",
                            )}
                          >
                            {item.label}
                          </p>
                          {!done && (
                            <p className="text-xs text-muted-foreground">
                              {item.hint} ({item.duration})
                            </p>
                          )}
                        </div>
                        {!done && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="shrink-0"
                            onClick={() => navigate(item.path)}
                          >
                            Làm ngay
                          </Button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </CardContent>
      )}
    </Card>
  );
};

export default SetupChecklist;
