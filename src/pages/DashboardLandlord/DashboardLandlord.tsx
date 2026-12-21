import { useMemo, useState } from "react";
import { Building2, Calendar } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useGetActivityQuery,
  useGetExpiringContractsQuery,
  useGetFinanceQuery,
  useGetOverviewQuery,
  useGetRevenueTrendQuery,
  useGetTodosQuery,
  useGetUtilityTrendQuery,
} from "@/services/dashboard/dashboard.service";
import SetupChecklist from "./components/SetupChecklist";
import RoomStatsCards from "./components/RoomStatsCards";
import type { RoomStats } from "./components/RoomStatsCards";
import FinanceCards from "./components/FinanceCards";
import type { FinanceTotals } from "./components/FinanceCards";
import TodoList from "./components/TodoList";
import RevenueTrendChart from "./components/RevenueTrendChart";
import BuildingComparisonTable from "./components/BuildingComparisonTable";
import ExpiringContractsCard from "./components/ExpiringContractsCard";
import UtilityTrendChart from "./components/UtilityTrendChart";
import ActivityChart from "./components/ActivityChart";
import { currentMonthValue, parseMonthValue } from "./utils";

const EMPTY_ROOM_STATS: RoomStats = {
  totalPeople: 0,
  totalRooms: 0,
  totalRoomsAvailable: 0,
  totalRoomsRented: 0,
  activeContracts: 0,
  vacantRentLoss: 0,
  longestVacantDays: 0,
  expiringContracts30: 0,
  pendingRenewals: 0,
};

const EMPTY_FINANCE: FinanceTotals = {
  receivable: 0,
  collected: 0,
  overdueAmount: 0,
  overdueCount: 0,
  transferPendingCount: 0,
  revenue: 0,
  expense: 0,
  prevRevenue: 0,
  prevExpense: 0,
};

// Số liệu tài chính đổi ở trang khác (hóa đơn, thu chi) nên luôn tải lại khi vào trang.
// Dùng currentData: đổi tòa/tháng thì hiện khung chờ thay vì số liệu của lựa chọn cũ.
const FRESH = { refetchOnMountOrArgChange: true } as const;

const DashboardLandlord = () => {
  const [selectedBuildingId, setSelectedBuildingId] = useState<string>("all");
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthValue);

  const buildingId = selectedBuildingId === "all" ? undefined : selectedBuildingId;
  const { year, month } = parseMonthValue(selectedMonth);
  const monthLabel = `tháng ${month}/${year}`;

  const { data: overviewRes, isLoading: isOverviewLoading } = useGetOverviewQuery({}, FRESH);
  const { currentData: financeRes, isFetching: isFinanceLoadingRaw } = useGetFinanceQuery(
    { month: selectedMonth },
    FRESH
  );
  const isFinanceLoading = isFinanceLoadingRaw && !financeRes;
  const { currentData: todosRes, isFetching: isTodosLoadingRaw } = useGetTodosQuery(
    { buildingId, month: selectedMonth },
    FRESH
  );
  const isTodosLoading = isTodosLoadingRaw && !todosRes;
  const { currentData: trendRes, isFetching: isTrendLoadingRaw } = useGetRevenueTrendQuery(
    { buildingId, year },
    FRESH
  );
  const isTrendLoading = isTrendLoadingRaw && !trendRes;
  const { currentData: expiringRes, isFetching: isExpiringLoadingRaw } = useGetExpiringContractsQuery(
    { buildingId, days: 60 },
    FRESH
  );
  const isExpiringLoading = isExpiringLoadingRaw && !expiringRes;
  const { currentData: utilityRes, isFetching: isUtilityLoadingRaw } = useGetUtilityTrendQuery(
    { buildingId, year, month: selectedMonth },
    FRESH
  );
  const isUtilityLoading = isUtilityLoadingRaw && !utilityRes;
  const { data: activityRes, isLoading: isActivityLoading } = useGetActivityQuery({ buildingId });

  const overviewList = useMemo(() => overviewRes?.data ?? [], [overviewRes]);
  const financeList = useMemo(() => financeRes?.data?.buildings ?? [], [financeRes]);

  // Overview và finance trả theo từng tòa: cộng lại khi xem tất cả, lấy 1 dòng khi chọn 1 tòa
  const roomStats = useMemo<RoomStats | null>(() => {
    if (!overviewRes?.data) return null;
    const rows = buildingId
      ? overviewList.filter((b) => b.buildingId === buildingId)
      : overviewList;
    return rows.reduce<RoomStats>(
      (acc, b) => ({
        totalPeople: acc.totalPeople + b.totalPeople,
        totalRooms: acc.totalRooms + (b.totalRooms ?? 0),
        totalRoomsAvailable: acc.totalRoomsAvailable + b.totalRoomsAvailable,
        totalRoomsRented: acc.totalRoomsRented + b.totalRoomsRented,
        activeContracts: acc.activeContracts + b.activeContracts,
        vacantRentLoss: acc.vacantRentLoss + (b.vacantRentLoss ?? 0),
        longestVacantDays: Math.max(acc.longestVacantDays, b.longestVacantDays ?? 0),
        expiringContracts30: acc.expiringContracts30 + (b.expiringContracts30 ?? 0),
        pendingRenewals: acc.pendingRenewals + (b.pendingRenewals ?? 0),
      }),
      { ...EMPTY_ROOM_STATS }
    );
  }, [overviewRes, overviewList, buildingId]);

  const financeTotals = useMemo<FinanceTotals | null>(() => {
    if (!financeRes?.data) return null;
    const rows = buildingId
      ? financeList.filter((b) => b.buildingId === buildingId)
      : financeList;
    return rows.reduce<FinanceTotals>(
      (acc, b) => {
        const next = { ...acc };
        (Object.keys(EMPTY_FINANCE) as (keyof FinanceTotals)[]).forEach((k) => {
          next[k] = acc[k] + (b[k] ?? 0);
        });
        return next;
      },
      { ...EMPTY_FINANCE }
    );
  }, [financeRes, financeList, buildingId]);

  const showAllBuildings = selectedBuildingId === "all";

  return (
    <div className="mx-auto space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Thống kê</h1>
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={selectedBuildingId}
            onValueChange={setSelectedBuildingId}
            disabled={isOverviewLoading}
          >
            <SelectTrigger className="w-[200px]" aria-label="Chọn tòa nhà">
              <SelectValue placeholder="Chọn tòa nhà" />
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="all">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  <span>Tất cả tòa nhà</span>
                </div>
              </SelectItem>
              {overviewList.map((b) => (
                <SelectItem key={b.buildingId} value={b.buildingId}>
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-slate-500" />
                    <span className="truncate">{b.buildingName}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="relative">
            <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="dashboard-month"
              type="month"
              aria-label="Chọn tháng"
              className="w-[170px] pl-9"
              value={selectedMonth}
              max={currentMonthValue()}
              onChange={(e) => e.target.value && setSelectedMonth(e.target.value)}
            />
          </div>
        </div>
      </div>

      <SetupChecklist selectedBuildingId={selectedBuildingId} />

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        <RoomStatsCards stats={roomStats} isLoading={isOverviewLoading} />
        <FinanceCards totals={financeTotals} monthLabel={monthLabel} isLoading={isFinanceLoading} />
      </div>

      <RevenueTrendChart data={trendRes?.data} year={year} isLoading={isTrendLoading} />

      {showAllBuildings && overviewList.length >= 2 && (
        <BuildingComparisonTable
          overview={overviewList}
          finance={financeList}
          monthLabel={monthLabel}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <TodoList counts={todosRes?.data} monthLabel={monthLabel} isLoading={isTodosLoading} />
        </div>
        <div className="lg:col-span-3">
          <ExpiringContractsCard
            contracts={expiringRes?.data ?? []}
            showBuilding={showAllBuildings}
            isLoading={isExpiringLoading}
          />
        </div>
      </div>

      <UtilityTrendChart data={utilityRes?.data} isLoading={isUtilityLoading} />

      <ActivityChart data={activityRes?.data} isLoading={isActivityLoading} />
    </div>
  );
};

export default DashboardLandlord;
