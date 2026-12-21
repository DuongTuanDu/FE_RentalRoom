import { Wallet } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import ProgressBar from "./ProgressBar";
import { formatMoneyShort, percent } from "../utils";

export interface FinanceTotals {
  receivable: number;
  collected: number;
  overdueAmount: number;
  overdueCount: number;
  transferPendingCount: number;
  revenue: number;
  expense: number;
  prevRevenue: number;
  prevExpense: number;
}

interface Props {
  totals: FinanceTotals | null;
  monthLabel: string;
  isLoading: boolean;
}

/** Thẻ tài chính tháng chọn (đã thu theo kỳ hóa đơn, lợi nhuận theo sổ Thu chi) */
const FinanceCards = ({ totals: t, monthLabel, isLoading }: Props) => {
  const collectedPct = t ? percent(t.collected, t.receivable) : 0;
  const profit = t ? t.revenue - t.expense : 0;
  // % chi phí so với tháng trước (không tính được khi tháng trước = 0)
  const expenseChange =
    t && t.prevExpense > 0
      ? Math.round(((t.expense - t.prevExpense) / t.prevExpense) * 100)
      : 0;

  return (
    <Card>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-100 dark:bg-green-500/15">
              <Wallet className="h-5 w-5 text-green-700 dark:text-green-400" />
            </div>
            <p className="truncate text-sm font-medium text-muted-foreground">
              Đã thu {monthLabel}
            </p>
          </div>
          <span className="shrink-0 text-xs text-muted-foreground">Kỳ hóa đơn</span>
        </div>

        {isLoading ? (
          <Skeleton className="h-16 w-full" />
        ) : (
          <>
            <div className="space-y-2">
              <p className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-4xl font-bold leading-none text-green-700 dark:text-green-400">
                  {formatMoneyShort(t?.collected ?? 0)}
                </span>
                <span className="text-sm text-muted-foreground">
                  {t && t.receivable > 0
                    ? `${collectedPct}% trên ${formatMoneyShort(t.receivable)} phải thu · còn ${formatMoneyShort(Math.max(0, t.receivable - t.collected))}`
                    : "chưa có hóa đơn"}
                </span>
              </p>
              {t && t.receivable > 0 && (
                <ProgressBar value={collectedPct} className="bg-green-500" />
              )}
            </div>
            <div className="flex items-center justify-between gap-2 border-t pt-3 text-xs">
              <p
                className={`flex items-center gap-1.5 font-medium ${profit < 0 ? "text-red-600 dark:text-red-400" : "text-emerald-600 dark:text-emerald-400"}`}
              >
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${profit < 0 ? "bg-red-500" : "bg-emerald-500"}`}
                />
                Lợi nhuận {formatMoneyShort(profit)}
              </p>
              <p className="text-muted-foreground">
                Thu {formatMoneyShort(t?.revenue ?? 0)} · Chi {formatMoneyShort(t?.expense ?? 0)}
                {expenseChange !== 0 && (
                  <span
                    className={`ml-1 font-medium ${expenseChange > 0 ? "text-orange-600 dark:text-orange-400" : "text-emerald-600 dark:text-emerald-400"}`}
                    title="So với tháng trước"
                  >
                    {expenseChange > 0 ? "▲" : "▼"}
                    {Math.abs(expenseChange)}%
                  </span>
                )}
              </p>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default FinanceCards;
