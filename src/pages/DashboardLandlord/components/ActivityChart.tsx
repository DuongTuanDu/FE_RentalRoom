import { useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { IActivityStats } from "@/services/dashboard/dashboard.service";

interface Props {
  data: IActivityStats | undefined;
  isLoading: boolean;
}

/** Biểu đồ bài đăng và liên hệ 6 tháng (có từ trước, chỉ tách ra file riêng) */
const ActivityChart = ({ data, isLoading }: Props) => {
  const chartData = useMemo(() => {
    if (!data) return [];
    const { labels, series } = data;
    if (!labels || !series) return [];
    return labels.map((label, index) => ({
      name: label,
      "Bài đăng": series.postsActive?.[index] || 0,
      "Liên hệ": series.contactsActive?.[index] || 0,
    }));
  }, [data]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">Hoạt động gần đây</CardTitle>
            <CardDescription>
              Thống kê số lượng bài đăng và liên hệ từ khách thuê trong 6
              tháng qua
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pl-0">
        {isLoading ? (
          <div className="h-[400px] w-full pl-6 pr-4">
            <Skeleton className="h-full w-full" />
          </div>
        ) : (
          <div className="h-[400px] w-full pr-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{
                  top: 20,
                  right: 10,
                  left: 0,
                  bottom: 0,
                }}
              >
                <defs>
                  <linearGradient id="colorPost" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient
                    id="colorContact"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#82ca9d" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#82ca9d" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e5e7eb"
                />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#6b7280", fontSize: 12 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#6b7280", fontSize: 12 }}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--popover))",
                    color: "hsl(var(--popover-foreground))",
                    borderRadius: "8px",
                    border: "1px solid hsl(var(--border))",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                    padding: "12px",
                  }}
                  labelStyle={{ color: "hsl(var(--popover-foreground))", fontWeight: 600 }}
                  itemStyle={{ fontSize: "14px", fontWeight: 500 }}
                />
                <Legend
                  wrapperStyle={{ paddingTop: "20px" }}
                  iconType="circle"
                />
                <Area
                  type="monotone"
                  dataKey="Bài đăng"
                  stroke="#8884d8"
                  fillOpacity={1}
                  fill="url(#colorPost)"
                  strokeWidth={3}
                  dot={{ r: 4, strokeWidth: 2, fill: "#fff" }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
                <Area
                  type="monotone"
                  dataKey="Liên hệ"
                  stroke="#82ca9d"
                  fillOpacity={1}
                  fill="url(#colorContact)"
                  strokeWidth={3}
                  dot={{ r: 4, strokeWidth: 2, fill: "#fff" }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ActivityChart;
