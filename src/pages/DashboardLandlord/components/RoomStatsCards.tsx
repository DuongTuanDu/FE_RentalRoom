import { Link } from "react-router-dom";
import { DoorOpen, FileText, Users } from "lucide-react";
import type { IOverviewStats } from "@/services/dashboard/dashboard.service";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import ProgressBar from "./ProgressBar";
import { formatMoneyShort, percent } from "../utils";

export type RoomStats = Omit<IOverviewStats, "buildingId" | "buildingName">;

interface Props {
  stats: RoomStats | null;
  isLoading: boolean;
}

/** 3 thẻ phòng, cư dân, hợp đồng (có từ trước, đã thay câu cố định bằng số liệu thật) */
const RoomStatsCards = ({ stats, isLoading }: Props) => {
  const s = stats;
  const occupancy = s ? percent(s.totalRoomsRented, s.totalRooms) : 0;

  return (
    <>
      <Card>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/15">
                <Users className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <p className="truncate text-sm font-medium text-muted-foreground">Tổng cư dân</p>
            </div>
          </div>
          {isLoading ? (
            <Skeleton className="h-10 w-full" />
          ) : (
            <p className="flex items-baseline gap-2">
              <span className="text-4xl font-bold leading-none">{s?.totalPeople ?? 0}</span>
              <span className="text-sm text-muted-foreground">người đang cư trú</span>
            </p>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-500/15">
                <DoorOpen className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <p className="truncate text-sm font-medium text-muted-foreground">
                Phòng đang thuê
              </p>
            </div>
            {s && s.totalRooms > 0 && (
              <span className="shrink-0 rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
                {occupancy}% lấp đầy
              </span>
            )}
          </div>

          {isLoading ? (
            <Skeleton className="h-16 w-full" />
          ) : s && s.totalRooms > 0 ? (
            <>
              <div className="space-y-2">
                <p className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold leading-none">{s.totalRoomsRented}</span>
                  <span className="text-sm text-muted-foreground">/ {s.totalRooms} phòng</span>
                </p>
                <ProgressBar value={occupancy} className="bg-blue-500" />
              </div>
              <div className="flex items-center justify-between gap-2 border-t pt-3 text-xs">
                {s.totalRoomsAvailable > 0 ? (
                  <>
                    <p className="flex items-center gap-1.5 font-medium text-orange-600 dark:text-orange-400">
                      <span className="h-2 w-2 shrink-0 rounded-full bg-orange-500" />
                      {s.totalRoomsAvailable} trống (-{formatMoneyShort(s.vacantRentLoss)}/th)
                    </p>
                    <Link
                      to="/landlord/posts"
                      className="shrink-0 font-medium text-primary underline hover:text-primary/80"
                    >
                      Đăng tin cho thuê
                    </Link>
                  </>
                ) : (
                  <p className="flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                    Không còn phòng trống
                  </p>
                )}
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Chưa có phòng</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-100 dark:bg-green-500/15">
              <FileText className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <p className="truncate text-sm font-medium text-muted-foreground">
              Hợp đồng hiệu lực
            </p>
          </div>
          {isLoading ? (
            <Skeleton className="h-16 w-full" />
          ) : (
            <>
              <p className="flex items-baseline gap-2">
                <span className="text-4xl font-bold leading-none">{s?.activeContracts ?? 0}</span>
                <span className="text-sm text-muted-foreground">hợp đồng đang chạy</span>
              </p>
              <div className="flex items-center justify-between gap-2 border-t pt-3 text-xs">
                {s && s.expiringContracts30 > 0 ? (
                  <>
                    <p className="flex items-center gap-1.5 font-medium text-amber-600 dark:text-amber-400">
                      <span className="h-2 w-2 shrink-0 rounded-full bg-amber-500" />
                      {s.expiringContracts30} hợp đồng hết hạn trong 30 ngày
                      {s.pendingRenewals > 0 && ` · ${s.pendingRenewals} xin gia hạn`}
                    </p>
                    <Link
                      to="/landlord/contracts"
                      className="shrink-0 font-medium text-primary hover:underline"
                    >
                      Xem ngay
                    </Link>
                  </>
                ) : (
                  <p className="text-muted-foreground">Không có hợp đồng sắp hết hạn</p>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </>
  );
};

export default RoomStatsCards;
