// StaffManagementLandlord.tsx
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useState, useMemo, useCallback } from "react";
import {
  Search,
  Plus,
  Eye,
  Users,
  Shield,
  Settings,
} from "lucide-react";
import _ from "lodash";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useGetStaffListQuery,
  useUpdateStaffStatusMutation,
} from "@/services/staff/staff.service";
import type { IStaff } from "@/types/staff";
import { toast } from "sonner";
import InactiveStaffAccount from "./components/InactiveStaffAccount";
import ModalStaffDetail from "./components/ModalStaffDetail";
import ModalCreateStaffAccount from "./components/CreateStaffAccount";
import ModalEditStaffPermissions from "./components/ModalEditStaffPermissions";
import { StaffActionsGuide } from "./components/StaffActionsGuide";

const StaffManagementLandlord = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageLimit, setPageLimit] = useState(20);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedStaff, setSelectedStaff] = useState<IStaff | null>(null);
  const [isActivatedOpen, setIsActivatedOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const {
    data: staffList,
    isLoading,
    isFetching,
    refetch,
  } = useGetStaffListQuery();
  const [updateStaffStatus, { isLoading: isUpdatingStatus }] =
    useUpdateStaffStatusMutation();
  const [isEditPermissionsOpen, setIsEditPermissionsOpen] = useState(false);

  const debouncedSetSearch = useMemo(
    () =>
      _.debounce((value: string) => {
        setDebouncedSearch(value);
        setCurrentPage(1);
      }, 700),
    [],
  );

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setSearchQuery(value);
      debouncedSetSearch(value);
    },
    [debouncedSetSearch],
  );

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("vi-VN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  };

  const filteredStaff = useMemo(() => {
    if (!staffList) return [];

    let filtered = staffList;

    if (statusFilter !== "all") {
      const isActive = statusFilter === "active";
      filtered = filtered.filter(
        (staff) => staff.accountId.isActivated === isActive,
      );
    }

    if (debouncedSearch) {
      const searchLower = debouncedSearch.toLowerCase();
      filtered = filtered.filter(
        (staff) =>
          staff.accountId.email.toLowerCase().includes(searchLower) ||
          staff.accountId.userInfo.fullName
            .toLowerCase()
            .includes(searchLower) ||
          staff.accountId.userInfo.phoneNumber.includes(searchLower),
      );
    }

    return filtered;
  }, [staffList, statusFilter, debouncedSearch]);

  const paginatedStaff = useMemo(() => {
    const startIndex = (currentPage - 1) * pageLimit;
    return filteredStaff.slice(startIndex, startIndex + pageLimit);
  }, [filteredStaff, currentPage, pageLimit]);

  const totalPages = Math.ceil(filteredStaff.length / pageLimit);

  const getStaffStats = () => {
    if (!staffList) {
      return { total: 0, active: 0, inactive: 0, totalBuildings: 0 };
    }

    const total = staffList.length;
    const active = staffList.filter((s) => s.accountId.isActivated).length;
    const inactive = total - active;
    const totalBuildings = _.uniq(
      staffList.flatMap((s) => s.assignedBuildings.map((b) => b.id)),
    ).length;

    return { total, active, inactive, totalBuildings };
  };

  const stats = getStaffStats();

  const handleUpdateStatus = async () => {
    if (!selectedStaff) return;
    const staff = selectedStaff;

    try {
      const result = await updateStaffStatus({
        staffId: staff._id,
        body: { isActive: !staff.accountId.isActivated },
      }).unwrap();
      setIsActivatedOpen(false);
      setSelectedStaff(null);
      refetch();
      toast.success(result.message || "Cập nhật trạng thái thành công");
    } catch (error: any) {
      toast(error?.data?.message || "Cập nhật trạng thái thất bại");
    }
  };

  const handleOpenActivatedModal = (staff: IStaff) => {
    setSelectedStaff(staff);
    setIsActivatedOpen(true);
  };

  const handleOpenDetailModal = (staff: IStaff) => {
    setSelectedStaff(staff);
    setIsDetailOpen(true);
  };

  const handleOpenCreateModal = () => {
    setIsCreateOpen(true);
  };

  const handleOpenEditPermissionsModal = (staff: IStaff) => {
    setSelectedStaff(staff);
    setIsEditPermissionsOpen(true);
  };

  return (
    <div className="min-h-screen">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              Quản lý người quản lý tòa nhà
            </h1>
            <p className="text-slate-600 mt-1">
              Quản lý người phụ trách vận hành và giám sát các tòa nhà
            </p>
          </div>
          <Button className="gap-2" onClick={handleOpenCreateModal}>
            <Plus className="w-4 h-4" />
            Thêm quản lý
          </Button>
        </div>

        <StaffActionsGuide />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Tổng quản lý</p>
                  <p className="text-3xl font-bold text-slate-900">
                    {stats.total}
                  </p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Đang hoạt động</p>
                  <p className="text-3xl font-bold text-emerald-600">
                    {stats.active}
                  </p>
                </div>
                <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                  <Shield className="w-6 h-6 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Vô hiệu hóa</p>
                  <p className="text-3xl font-bold text-slate-600">
                    {stats.inactive}
                  </p>
                </div>
                <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-slate-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Thông tin tìm kiếm</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div className="sm:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    placeholder="Tìm kiếm theo tên, email hoặc số điện thoại"
                    value={searchQuery}
                    onChange={handleSearchChange}
                    className="pl-10"
                  />
                </div>
              </div>
              <div>
                <Select
                  value={statusFilter}
                  onValueChange={(value) => {
                    setStatusFilter(value);
                    setCurrentPage(1);
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả trạng thái</SelectItem>
                    <SelectItem value="active">Đang hoạt động</SelectItem>
                    <SelectItem value="inactive">Vô hiệu hóa</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              Danh sách các quản lý ({filteredStaff.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading || isFetching ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            ) : paginatedStaff.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600 font-medium">
                  Không tìm thấy quản lý nào
                </p>
                <p className="text-slate-500 text-sm mt-2">
                  {searchQuery || statusFilter !== "all"
                    ? "Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm"
                    : "Chưa có quản lý trong hệ thống"}
                </p>
              </div>
            ) : (
              <div>
                <div className="rounded-lg border overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-slate-50">
                        <TableHead className="w-[60px] font-semibold">STT</TableHead>
                        <TableHead className="font-semibold">
                          Người quản lý
                        </TableHead>
                        <TableHead className="font-semibold">
                          Liên hệ
                        </TableHead>
                        <TableHead className="font-semibold">
                          Tòa nhà
                        </TableHead>
                        <TableHead className="font-semibold">
                          Ngày tạo
                        </TableHead>
                        <TableHead className="text-center font-semibold">
                          Trạng thái
                        </TableHead>
                        <TableHead className="text-center font-semibold">
                          Thao tác
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedStaff.map((staff, index) => (
                        <TableRow
                          key={staff._id}
                          className="hover:bg-slate-50"
                        >
                          <TableCell className="text-slate-600">
                            {(currentPage - 1) * pageLimit + index + 1}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div>
                                <p className="font-medium text-slate-900">
                                  {staff.accountId.userInfo.fullName}
                                </p>
                                <p className="text-sm text-slate-500">
                                  {staff.accountId.email}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <p className="text-sm text-slate-600">
                              {staff.accountId.userInfo.phoneNumber}
                            </p>
                          </TableCell>
                          <TableCell>
                            {staff.assignedBuildings.length > 0 ? (
                              <div className="flex flex-col gap-1">
                                {staff.assignedBuildings
                                  .slice(0, 2)
                                  .map((building) => (
                                    <Badge
                                      key={building.id}
                                      variant="outline"
                                      className="border-purple-200"
                                    >
                                      {building.name}
                                    </Badge>
                                  ))}
                                {staff.assignedBuildings.length > 2 && (
                                  <Badge
                                    variant="outline"
                                    className="bg-slate-50 text-slate-600 border-slate-200"
                                  >
                                    +{staff.assignedBuildings.length - 2}
                                  </Badge>
                                )}
                              </div>
                            ) : (
                              <span className="text-sm text-slate-400">
                                Chưa phân công
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="text-slate-600 text-sm">
                            {formatDate(staff.createdAt)}
                          </TableCell>
                          <TableCell>
                            <div className="flex justify-center">
                              <Badge
                                variant={
                                  staff.accountId.isActivated
                                    ? "default"
                                    : "secondary"
                                }
                                className={`${
                                  staff.accountId.isActivated
                                    ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                                    : "bg-slate-100 text-slate-600 border-slate-200"
                                } font-medium`}
                              >
                                {staff.accountId.isActivated
                                  ? "Đang hoạt động"
                                  : "Vô hiệu hóa"}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center justify-center gap-2">
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <div className="flex items-center">
                                      <Switch
                                        checked={staff.accountId.isActivated}
                                        onCheckedChange={() => handleOpenActivatedModal(staff)}
                                        disabled={isUpdatingStatus}
                                      />
                                    </div>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>
                                      {staff.accountId.isActivated
                                        ? "Click để vô hiệu hóa quản lý"
                                        : "Click để kích hoạt quản lý"}
                                    </p>
                                  </TooltipContent>
                                </Tooltip>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-8 w-8 p-0"
                                      onClick={() => handleOpenDetailModal(staff)}
                                    >
                                      <Eye className="h-4 w-4 text-blue-600" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>Xem chi tiết</p>
                                  </TooltipContent>
                                </Tooltip>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-8 w-8 p-0"
                                      onClick={() => handleOpenEditPermissionsModal(staff)}
                                    >
                                      <Settings className="h-4 w-4 text-amber-600" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>Phân quyền</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="flex items-center justify-between pt-4">
                  <p className="text-sm text-slate-600">
                    Hiển thị{" "}
                    <span className="font-medium">
                      {(currentPage - 1) * pageLimit + 1}
                    </span>{" "}
                    đến{" "}
                    <span className="font-medium">
                      {Math.min(currentPage * pageLimit, filteredStaff.length)}
                    </span>{" "}
                    trong tổng số{" "}
                    <span className="font-medium">{filteredStaff.length}</span>{" "}
                    quản lý
                  </p>
                  <div className="flex items-center gap-2">
                    <Select
                      value={pageLimit.toString()}
                      onValueChange={(value) => {
                        setPageLimit(Number(value));
                        setCurrentPage(1);
                      }}
                    >
                      <SelectTrigger className="w-[130px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="10">10 quản lý</SelectItem>
                        <SelectItem value="20">20 quản lý</SelectItem>
                        <SelectItem value="50">50 quản lý</SelectItem>
                        <SelectItem value="100">100 quản lý</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setCurrentPage((prev) => Math.max(1, prev - 1))
                      }
                      disabled={currentPage === 1}
                    >
                      Trước
                    </Button>
                    <div className="flex items-center gap-1">
                      {Array.from(
                        { length: Math.min(5, totalPages) },
                        (_, i) => {
                          let pageNum;
                          if (totalPages <= 5) {
                            pageNum = i + 1;
                          } else if (currentPage <= 3) {
                            pageNum = i + 1;
                          } else if (currentPage >= totalPages - 2) {
                            pageNum = totalPages - 4 + i;
                          } else {
                            pageNum = currentPage - 2 + i;
                          }
                          return (
                            <Button
                              key={pageNum}
                              variant={
                                currentPage === pageNum ? "default" : "outline"
                              }
                              size="sm"
                              onClick={() => setCurrentPage(pageNum)}
                              className="w-9"
                            >
                              {pageNum}
                            </Button>
                          );
                        },
                      )}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                      }
                      disabled={currentPage === totalPages}
                    >
                      Sau
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <InactiveStaffAccount
        open={isActivatedOpen}
        onOpenChange={(open) => {
          setIsActivatedOpen(open);
          if (!open) {
            setSelectedStaff(null);
          }
        }}
        staff={selectedStaff}
        onConfirm={handleUpdateStatus}
        isActive={selectedStaff?.accountId.isActivated ?? false}
      />

      <ModalStaffDetail
        open={isDetailOpen}
        onOpenChange={(open) => {
          setIsDetailOpen(open);
          if (!open) {
            setSelectedStaff(null);
          }
        }}
        staff={selectedStaff}
      />

      <ModalCreateStaffAccount
        open={isCreateOpen}
        onOpenChange={(open) => {
          setIsCreateOpen(open);
        }}
        onSuccess={async () => {
          await refetch();
        }}
      />

      <ModalEditStaffPermissions
        open={isEditPermissionsOpen}
        onOpenChange={setIsEditPermissionsOpen}
        staffId={selectedStaff?._id ?? ""}
        staffName={selectedStaff?.accountId?.userInfo?.fullName ?? ""}
        staffPermissions={selectedStaff?.permissions ?? []}
        staffBuildings={
          selectedStaff?.assignedBuildings?.map((b) => b.id) || []
        }
        onSuccess={() => {
          setIsEditPermissionsOpen(false);
        }}
      />
    </div>
  );
};

export default StaffManagementLandlord;
