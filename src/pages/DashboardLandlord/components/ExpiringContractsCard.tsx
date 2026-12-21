import { Link } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type {
  ContractRequestStatus,
  IExpiringContract,
} from "@/services/dashboard/dashboard.service";
import { formatDateVN } from "../utils";

const STATUS_LABEL: Record<ContractRequestStatus, { text: string; className: string }> = {
  none: { text: "Chưa có yêu cầu", className: "text-muted-foreground" },
  renewal_pending: { text: "Chờ duyệt gia hạn", className: "font-medium text-amber-700" },
  termination_pending: { text: "Xin chấm dứt", className: "font-medium text-red-700" },
};

interface Props {
  contracts: IExpiringContract[];
  showBuilding: boolean;
  isLoading: boolean;
}

const HEAD_CLASS = "sticky top-0 z-10 bg-card shadow-[inset_0_-1px_0_var(--border)]";

const ExpiringContractsCard = ({ contracts, showBuilding, isLoading }: Props) => {
  // Hợp đồng gần hết hạn nhất lên đầu, không phụ thuộc thứ tự API trả về
  const sorted = [...contracts].sort(
    (a, b) => new Date(a.endDate).getTime() - new Date(b.endDate).getTime()
  );

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle className="text-lg">Hợp đồng sắp hết hạn</CardTitle>
            <CardDescription>
              Trong 60 ngày tới{sorted.length > 0 && ` · ${sorted.length} hợp đồng`}
            </CardDescription>
          </div>
          <Link to="/landlord/contracts" className="shrink-0 text-sm font-medium text-primary hover:underline">
            Xem hợp đồng
          </Link>
        </div>
      </CardHeader>
      <CardContent className="[&_[data-slot=table-container]]:max-h-[340px] [&_[data-slot=table-container]]:overflow-y-auto">
        {isLoading ? (
          <Skeleton className="h-40 w-full" />
        ) : contracts.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Không có hợp đồng nào hết hạn trong 60 ngày tới
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className={HEAD_CLASS}>Phòng</TableHead>
                <TableHead className={HEAD_CLASS}>Khách thuê</TableHead>
                <TableHead className={HEAD_CLASS}>Hết hạn</TableHead>
                <TableHead className={HEAD_CLASS}>Trạng thái</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.map((c) => (
                <TableRow key={c.contractId}>
                  <TableCell>
                    <div className="font-medium">{c.roomNumber}</div>
                    {showBuilding && <div className="text-xs text-muted-foreground">{c.buildingName}</div>}
                  </TableCell>
                  <TableCell>{c.tenantName}</TableCell>
                  <TableCell>{formatDateVN(c.endDate)}</TableCell>
                  <TableCell className={STATUS_LABEL[c.requestStatus].className}>
                    {STATUS_LABEL[c.requestStatus].text}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};

export default ExpiringContractsCard;
