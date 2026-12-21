import { useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { IUtilityTrendResponse } from "@/services/dashboard/dashboard.service";
import { formatNumber } from "../utils";

interface Props {
  data: IUtilityTrendResponse["data"] | undefined;
  isLoading: boolean;
}

const chartConfig = {
  electricity: { label: "Điện (kWh)", color: "#ca8a04" },
  water: { label: "Nước (m³)", color: "#8EC5FF" },
} satisfies ChartConfig;

const UtilityTrendChart = ({ data, isLoading }: Props) => {
  const [range, setRange] = useState("12");

  const rows = useMemo(
    () =>
      data
        ? data.electricity.map((e, i) => ({
            name: `T${i + 1}`,
            month: i + 1,
            electricity: e,
            water: data.water[i] || 0,
          }))
        : [],
    [data]
  );

  const monthIdx = data ? data.month.month - 1 : 0;
  const sameYear = data ? data.month.year === data.year : false;

  const visibleRows = useMemo(() => {
    const end = sameYear ? monthIdx : rows.length - 1;
    const start = Math.max(0, end - Number(range) + 1);
    return rows.slice(start, end + 1);
  }, [rows, range, sameYear, monthIdx]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div className="grid gap-1.5">
        <CardTitle className="text-lg">Tiêu thụ điện nước</CardTitle>
        <CardDescription>
          {data && sameYear ? (
            <>
              Tháng {data.month.month}: {formatNumber(data.electricity[monthIdx])} kWh điện,{" "}
              {formatNumber(data.water[monthIdx], 1)} m³ nước (chỉ số đã chốt)
            </>
          ) : (
            <>12 tháng năm {data?.year}, theo chỉ số đã chốt</>
          )}
          {data && data.highUsageRooms.length > 0 && (
            <span className="block text-red-700">
              Dùng điện cao bất thường:{" "}
              {data.highUsageRooms
                .map((r) => `phòng ${r.roomNumber} (gấp ${formatNumber(r.ratio, 1)} lần trung bình)`)
                .join(", ")}
            </span>
          )}
        </CardDescription>
        </div>
        <Select value={range} onValueChange={setRange}>
          <SelectTrigger className="w-[150px] shrink-0" aria-label="Chọn khoảng thời gian">
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end">
            <SelectItem value="12">12 tháng</SelectItem>
            <SelectItem value="6">6 tháng</SelectItem>
            <SelectItem value="3">3 tháng</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="pl-0">
        {isLoading ? (
          <div className="h-[280px] w-full pl-6 pr-4">
            <Skeleton className="h-full w-full" />
          </div>
        ) : (
          <ChartContainer config={chartConfig} className="aspect-auto h-[280px] w-full pr-4">
            <AreaChart data={visibleRows} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="fillElectricity" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-electricity)" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="var(--color-electricity)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="fillWater" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-water)" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="var(--color-water)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tickMargin={8} tick={{ fill: "#6B7280" }} />
              <YAxis yAxisId="e" axisLine={false} tickLine={false} width={44} tick={{ fill: "#6B7280" }} />
              <YAxis yAxisId="w" orientation="right" axisLine={false} tickLine={false} width={36} tick={{ fill: "#6B7280" }} />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    indicator="dot"
                    labelFormatter={(_, payload) => `Tháng ${payload?.[0]?.payload?.month ?? ""}`}
                  />
                }
              />
              <Area
                yAxisId="w"
                dataKey="water"
                type="monotone"
                fill="url(#fillWater)"
                stroke="var(--color-water)"
                fillOpacity={1}
                dot={{ fill: "var(--color-water)", r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Area
                yAxisId="e"
                dataKey="electricity"
                type="monotone"
                fill="url(#fillElectricity)"
                stroke="var(--color-electricity)"
                fillOpacity={1}
                dot={{ fill: "var(--color-electricity)", r: 4 }}
                activeDot={{ r: 6 }}
              />
              <ChartLegend content={<ChartLegendContent />} wrapperStyle={{ paddingTop: "20px" }} />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
};

export default UtilityTrendChart;
