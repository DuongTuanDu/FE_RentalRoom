import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TooltipProps } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useFormatPrice } from "@/hooks/useFormatPrice";
import type { IRevenueTrendResponse } from "@/services/dashboard/dashboard.service";
import { formatMoneyShort, formatNumber } from "../utils";

interface ChartRow {
  name: string;
  month: number;
  revenue: number;
  fromInvoices: number;
  other: number;
  expense: number;
  profit: number;
  prevRevenue: number | null;
}

interface Props {
  data: IRevenueTrendResponse["data"] | undefined;
  year: number;
  isLoading: boolean;
}

const isCurrentMonth = (year: number, month: number) => {
  const now = new Date();
  return now.getFullYear() === year && now.getMonth() + 1 === month;
};

const RevenueTooltip = ({
  active,
  payload,
  year,
}: TooltipProps<number, string> & { year: number }) => {
  const formatPrice = useFormatPrice();
  if (!active || !payload?.length) return null;
  const row = payload[0].payload as ChartRow;
  const margin = row.revenue > 0 ? Math.round((row.profit / row.revenue) * 100) : null;
  const change =
    row.prevRevenue && row.prevRevenue > 0
      ? ((row.revenue - row.prevRevenue) / row.prevRevenue) * 100
      : null;

  return (
    <div className="w-64 rounded-lg border bg-background p-3 text-sm shadow-lg">
      <p className="mb-2 font-semibold">
        Tháng {row.month}/{year}
        {isCurrentMonth(year, row.month) && (
          <span className="font-normal text-muted-foreground"> (đang diễn ra)</span>
        )}
      </p>
      <div className="flex justify-between gap-3">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-blue-600" /> Doanh thu
        </span>
        <span className="font-semibold">{formatPrice(row.revenue)}</span>
      </div>
      <p className="mb-1.5 ml-3.5 text-xs text-muted-foreground">
        Từ hóa đơn {formatMoneyShort(row.fromInvoices)} · thu khác {formatMoneyShort(row.other)}
      </p>
      <div className="flex justify-between gap-3">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-orange-500" /> Chi phí
        </span>
        <span className="font-semibold">{formatPrice(row.expense)}</span>
      </div>
      <div className="mt-1 flex justify-between gap-3">
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-2.5 bg-green-600" /> Lợi nhuận
        </span>
        <span className={row.profit < 0 ? "font-semibold text-red-700" : "font-semibold text-green-700"}>
          {formatPrice(row.profit)}
        </span>
      </div>
      <div className="mt-2 space-y-0.5 border-t pt-2 text-xs text-muted-foreground">
        {margin !== null && <p>Tỷ suất lợi nhuận {margin}%</p>}
        {change !== null ? (
          <p>
            Doanh thu {change >= 0 ? "tăng" : "giảm"} {formatNumber(Math.abs(change), 1)}% so với
            tháng {row.month - 1}
          </p>
        ) : (
          row.month > 1 && <p>Tháng {row.month - 1} chưa có doanh thu để so sánh</p>
        )}
      </div>
    </div>
  );
};

const RevenueTrendChart = ({ data, year, isLoading }: Props) => {
  const rows = useMemo<ChartRow[]>(() => {
    if (!data) return [];
    return data.expense.map((expense, i) => {
      const fromInvoices = data.revenueFromInvoices[i] || 0;
      const other = data.revenueOther[i] || 0;
      const revenue = fromInvoices + other;
      const prev =
        i > 0 ? (data.revenueFromInvoices[i - 1] || 0) + (data.revenueOther[i - 1] || 0) : null;
      return {
        name: `T${i + 1}`,
        month: i + 1,
        revenue,
        fromInvoices,
        other,
        expense,
        profit: revenue - expense,
        prevRevenue: prev,
      };
    });
  }, [data]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle className="text-lg">Doanh thu, chi phí, lợi nhuận</CardTitle>
            <CardDescription>
              12 tháng năm {year}, theo sổ Thu chi. Di chuột vào từng tháng để xem chi tiết.
            </CardDescription>
          </div>
          <Link to="/landlord/revenues" className="shrink-0 text-sm font-medium text-primary hover:underline">
            Mở trang Thu chi
          </Link>
        </div>
      </CardHeader>
      <CardContent className="pl-0">
        {isLoading ? (
          <div className="h-[380px] w-full pl-6 pr-4">
            <Skeleton className="h-full w-full" />
          </div>
        ) : (
          <div className="h-[380px] w-full pr-4">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={rows} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#6b7280", fontSize: 12 }} />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  width={64}
                  tick={{ fill: "#6b7280", fontSize: 12 }}
                  tickFormatter={(v: number) => formatMoneyShort(v)}
                />
                <Tooltip content={<RevenueTooltip year={year} />} cursor={{ fill: "#f1f5f9" }} />
                <Legend wrapperStyle={{ paddingTop: 12 }} iconType="circle" />
                <Bar dataKey="revenue" name="Doanh thu" fill="#2563eb" radius={[3, 3, 0, 0]} maxBarSize={28} />
                <Bar dataKey="expense" name="Chi phí" fill="#f97316" radius={[3, 3, 0, 0]} maxBarSize={28} />
                <Line dataKey="profit" name="Lợi nhuận" type="monotone" stroke="#16a34a" strokeWidth={2.5} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RevenueTrendChart;
