import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { ITodoCounts } from "@/services/dashboard/dashboard.service";

type Tone = "red" | "amber" | "indigo" | "green";

const TONE_CLASS: Record<Tone, string> = {
  red: "bg-red-100 text-red-700",
  amber: "bg-amber-100 text-amber-800",
  indigo: "bg-indigo-100 text-indigo-800",
  green: "bg-green-100 text-green-800",
};

const TODO_ITEMS: {
  key: keyof ITodoCounts;
  label: (monthLabel: string) => string;
  action: string;
  path: string;
  tone: Tone;
}[] = [
  { key: "overdueInvoices", label: () => "Hóa đơn quá hạn chưa thanh toán", action: "Xem", path: "/landlord/invoices", tone: "red" },
  { key: "transferPendingInvoices", label: () => "Chuyển khoản chờ xác nhận", action: "Xác nhận", path: "/landlord/invoices", tone: "amber" },
  { key: "missingUtilityReadings", label: (m) => `Phòng chưa nhập chỉ số điện nước ${m}`, action: "Nhập", path: "/landlord/utilities", tone: "amber" },
  { key: "draftInvoices", label: () => "Hóa đơn nháp chưa gửi", action: "Gửi", path: "/landlord/invoices", tone: "indigo" },
  { key: "openMaintenance", label: () => "Yêu cầu bảo trì đang mở", action: "Xem", path: "/landlord/maintenance", tone: "indigo" },
  { key: "pendingContacts", label: () => "Liên hệ mới chờ phản hồi", action: "Xem", path: "/landlord/contact-management", tone: "green" },
  { key: "upcomingBookings", label: () => "Lịch hẹn xem phòng trong 7 ngày tới", action: "Xem", path: "/landlord/appointment-management", tone: "green" },
];

interface Props {
  counts: ITodoCounts | undefined;
  monthLabel: string;
  isLoading: boolean;
}

const TodoList = ({ counts, monthLabel, isLoading }: Props) => {
  const items = TODO_ITEMS.filter((i) => (counts?.[i.key] ?? 0) > 0);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-lg">Việc cần xử lý</CardTitle>
        <CardDescription>Bấm vào từng dòng để tới trang xử lý</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-muted-foreground">
            <CheckCircle2 className="h-8 w-8 text-green-600" />
            Không có việc cần xử lý
          </div>
        ) : (
          <ul className="divide-y">
            {items.map((item) => (
              <li key={item.key}>
                <Link
                  to={item.path}
                  className="flex items-center gap-3 rounded-md py-2.5 text-sm hover:bg-muted/50"
                >
                  <span
                    className={cn(
                      "flex h-7 min-w-8 items-center justify-center rounded-md px-2 text-[13px] font-bold",
                      TONE_CLASS[item.tone]
                    )}
                  >
                    {counts?.[item.key]}
                  </span>
                  <span className="flex-1">{item.label(monthLabel)}</span>
                  <span className="font-medium text-primary">{item.action}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
};

export default TodoList;
