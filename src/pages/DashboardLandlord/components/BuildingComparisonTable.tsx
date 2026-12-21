import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type {
  IFinanceBuilding,
  IOverviewStats,
} from "@/services/dashboard/dashboard.service";
import { useFormatPrice } from "@/hooks/useFormatPrice";
import { percent } from "../utils";

interface Props {
  overview: IOverviewStats[];
  finance: IFinanceBuilding[];
  monthLabel: string;
}

/** Chỉ hiện khi xem "Tất cả tòa nhà" và có từ 2 tòa trở lên */
const BuildingComparisonTable = ({ overview, finance, monthLabel }: Props) => {
  const formatPrice = useFormatPrice();
  const financeMap = new Map(finance.map((f) => [String(f.buildingId), f]));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">So sánh theo tòa nhà</CardTitle>
        <CardDescription>Tiền thu theo kỳ hóa đơn {monthLabel}, công nợ quá hạn tính mọi kỳ</CardDescription>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <Table className="min-w-[720px]">
          <TableHeader>
            <TableRow>
              <TableHead>Tòa nhà</TableHead>
              <TableHead>Số phòng</TableHead>
              <TableHead>Lấp đầy</TableHead>
              <TableHead className="text-right">Phải thu</TableHead>
              <TableHead className="text-right">Đã thu</TableHead>
              <TableHead className="text-right">Công nợ quá hạn</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {overview.map((b) => {
              const f = financeMap.get(String(b.buildingId));
              return (
                <TableRow key={b.buildingId}>
                  <TableCell className="font-medium">{b.buildingName}</TableCell>
                  <TableCell>{b.totalRooms}</TableCell>
                  <TableCell>
                    {b.totalRoomsRented}/{b.totalRooms} · {percent(b.totalRoomsRented, b.totalRooms)}%
                  </TableCell>
                  <TableCell className="text-right">{formatPrice(f?.receivable ?? 0)}</TableCell>
                  <TableCell className="text-right">{formatPrice(f?.collected ?? 0)}</TableCell>
                  <TableCell
                    className={
                      (f?.overdueAmount ?? 0) > 0
                        ? "text-right font-semibold text-red-700"
                        : "text-right"
                    }
                  >
                    {formatPrice(f?.overdueAmount ?? 0)}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default BuildingComparisonTable;
