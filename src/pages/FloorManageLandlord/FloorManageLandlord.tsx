import { useState, useEffect } from "react";
import {
  Building2,
  Plus,
  Edit,
  Layers,
  Zap,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGetBuildingsQuery } from "@/services/building/building.service";
import {
  useCreateFloorMutation,
  useDeleteFloorMutation,
  useGetFloorsQuery,
  useUpdateFloorMutation,
  useUpdateStatusFloorMutation,
} from "@/services/floor/floor.service";
import { useFormatDate } from "@/hooks/useFormatDate";
import { toast } from "sonner";
import type { CreateFloorRequest, IFloor } from "@/types/floor";
import { ModalFloor } from "./components/ModalFloor";
import { DeleteFloorPopover } from "./components/DeleteFloorPopover";
import { BuildingSelectCombobox } from "./components/BuildingSelectCombobox";
import { ModalQuickFloor } from "./components/ModalQuickFloor";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip";
import Permission from "@/layouts/Permission";
import { FloorActionsGuide } from "./components/FloorActionsGuide";
import TableLoading from "@/components/TableLoading";

const FloorManageLandlord = () => {
  const [selectedBuildingId, setSelectedBuildingId] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isQuickModalOpen, setIsQuickModalOpen] = useState(false);
  const [selectedFloor, setSelectedFloor] = useState<IFloor | null>(null);
  const [floorToDelete, setFloorToDelete] = useState<IFloor | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const formatDate = useFormatDate();

  const { data: initialBuildingData } = useGetBuildingsQuery({
    q: "",
    page: 1,
    limit: 10,
    status: "active",
  });

  const { data: floorsData, isLoading: isFloorsLoading } = useGetFloorsQuery(
    {
      buildingId: selectedBuildingId,
      page: currentPage,
      limit: pageSize,
    },
    {
      skip: !selectedBuildingId,
    }
  );

  const [createFloor, { isLoading: isCreatingFloor }] =
    useCreateFloorMutation();
  const [updateFloor, { isLoading: isUpdatingFloor }] =
    useUpdateFloorMutation();
  const [deleteFloor, { isLoading: isDeletingFloor }] =
    useDeleteFloorMutation();
  const [updateStatusFloor, { isLoading: isUpdatingStatusFloor }] =
    useUpdateStatusFloorMutation();

  // Auto-select first building
  useEffect(() => {
    if (initialBuildingData?.data?.[0]?._id && !selectedBuildingId) {
      setSelectedBuildingId(initialBuildingData.data[0]._id);
    }
  }, [initialBuildingData, selectedBuildingId]);

  // Reset page when building changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedBuildingId]);

  const handleOpenCreateModal = () => {
    setSelectedFloor(null);
    setIsModalOpen(true);
  };

  const handleOpenQuickModal = () => {
    setIsQuickModalOpen(true);
  };

  const handleOpenEditModal = (floor: IFloor) => {
    setSelectedFloor(floor);
    setIsModalOpen(true);
  };

  const handleSubmitFloor = async (data: CreateFloorRequest) => {
    try {
      if (selectedFloor) {
        await updateFloor({
          id: selectedFloor._id,
          level: data.level,
          description: data.description || "",
        }).unwrap();
        toast.success("Cập nhật tầng thành công!");
      } else {
        await createFloor(data).unwrap();
        toast.success("Thêm tầng mới thành công!");
      }
      setIsModalOpen(false);
      setSelectedFloor(null);
      return true;
    } catch (error: any) {
      console.log(error.message.message || "Đã xảy ra lỗi!");
    }
  };

  const handleConfirmDelete = async () => {
    if (!floorToDelete) return;

    try {
      await deleteFloor(floorToDelete._id).unwrap();
      toast.success("Xóa tầng thành công!");
      setIsDeleteDialogOpen(false);
      setFloorToDelete(null);
    } catch (error) {
      toast.error("Xóa tầng thất bại!");
      console.error(error);
    }
  };

  const handleToggleStatus = async (floor: IFloor) => {
    try {
      const newStatus = floor.status === "active" ? "inactive" : "active";
      await updateStatusFloor({
        id: floor._id,
        status: newStatus,
      }).unwrap();
      toast.success(
        `Tầng đã được ${newStatus === "active" ? "kích hoạt" : "vô hiệu hóa"}!`
      );
    } catch (error: any) {
      toast.error(error.message.message || "Cập nhật trạng thái thất bại!");
      console.error(error);
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1);
  };

  const totalPages = floorsData?.pagination?.totalPages ?? 0;

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2">
            Quản lý Tầng
          </h1>
          <p className="text-muted-foreground">
            Quản lý thông tin các tầng trong tòa nhà
          </p>
        </div>

        <Permission permission="floor:create">
          <div className="flex gap-2">
            <Button
              className="gap-2"
              onClick={handleOpenCreateModal}
              disabled={!selectedBuildingId}
            >
              <Plus className="h-4 w-4" />
              Thêm Tầng Mới
            </Button>
            <Button
              variant="outline"
              className="gap-2"
              onClick={handleOpenQuickModal}
              disabled={!selectedBuildingId}
            >
              <Zap className="h-4 w-4 text-yellow-600" />
              Thiết lập nhanh
            </Button>
          </div>
        </Permission>
      </div>

      {/* Guide Section */}
      <FloorActionsGuide />

      {/* Building Selection Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Thông tin tìm kiếm
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div className="space-y-2">
              <label className="text-sm font-medium">Tòa nhà</label>
              <BuildingSelectCombobox
                value={selectedBuildingId}
                onValueChange={setSelectedBuildingId}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Floors Table Card */}
      {selectedBuildingId && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Danh Sách Tầng</CardTitle>
              </div>
              <Badge variant="secondary" className="text-base px-3 py-1">
                {floorsData?.data.length || 0} tầng
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {isFloorsLoading ? (
              <TableLoading />
            ) : floorsData && floorsData.data.length > 0 ? (
              <>
                <div className="rounded-lg border overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-slate-50">
                        <TableHead className="w-[60px] font-semibold">STT</TableHead>
                        <TableHead className="font-semibold">Tầng</TableHead>
                        <TableHead className="font-semibold">Mô tả</TableHead>
                        <TableHead className="font-semibold">Trạng thái</TableHead>
                        <TableHead className="font-semibold">Ngày tạo</TableHead>
                        <TableHead className="text-center font-semibold">
                          Thao tác
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {floorsData.data.map((floor, index) => (
                        <TableRow key={floor._id} className="hover:bg-slate-50">
                          <TableCell className="text-slate-600">
                            {(currentPage - 1) * pageSize + index + 1}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="font-mono">
                              Tầng {floor.level}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-slate-600">
                            {floor.description || "—"}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                floor.status === "active"
                                  ? "default"
                                  : "secondary"
                              }
                              className={
                                floor.status === "active"
                                  ? "bg-emerald-100 text-emerald-800 border-emerald-200 font-medium"
                                  : "bg-slate-100 text-slate-600 border-slate-200 font-medium"
                              }
                            >
                              {floor.status === "active"
                                ? "Đang hoạt động"
                                : "Ngừng hoạt động"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-slate-600 text-sm">
                            {formatDate(floor.createdAt)}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center justify-center gap-2">
                              <Permission permission="floor:edit">
                                <div className="flex items-center">
                                  <TooltipProvider>
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <div className="flex items-center">
                                          <Switch
                                            checked={floor.status === "active"}
                                            onCheckedChange={() =>
                                              handleToggleStatus(floor)
                                            }
                                            disabled={isUpdatingStatusFloor}
                                          />
                                        </div>
                                      </TooltipTrigger>
                                      <TooltipContent>
                                        <p>
                                          {floor.status === "active"
                                            ? "Click để ngừng hoạt động tòa nhà"
                                            : "Click để kích hoạt tòa nhà"}
                                        </p>
                                      </TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>
                                </div>
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-8 w-8 p-0"
                                        onClick={() => handleOpenEditModal(floor)}
                                      >
                                        <Edit className="h-4 w-4 text-amber-600" />
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      <p>Chỉnh sửa</p>
                                    </TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                              </Permission>

                              {/* <Permission permission="floor:delete">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                onClick={() => handleOpenDeleteDialog(floor)}
                                title="Xóa"
                              >
                                <Trash2 className="h-4 w-4 text-red-600" />
                              </Button>
                            </Permission> */}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Pagination */}
                <div className="flex flex-col gap-3 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-slate-600">
                    Hiển thị{" "}
                    <span className="font-medium">
                      {(currentPage - 1) * pageSize + 1}
                    </span>{" "}
                    đến{" "}
                    <span className="font-medium">
                      {Math.min(
                        currentPage * pageSize,
                        floorsData?.pagination.total || 0
                      )}
                    </span>{" "}
                    trong tổng số{" "}
                    <span className="font-medium">
                      {floorsData?.pagination.total || 0}
                    </span>{" "}
                    tầng
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <Select
                      value={pageSize.toString()}
                      onValueChange={(value) =>
                        handlePageSizeChange(Number(value))
                      }
                    >
                      <SelectTrigger className="w-[130px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="10">10 tầng</SelectItem>
                        <SelectItem value="20">20 tầng</SelectItem>
                        <SelectItem value="50">50 tầng</SelectItem>
                        <SelectItem value="100">100 tầng</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage <= 1}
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
                              onClick={() => handlePageChange(pageNum)}
                              className="w-9"
                            >
                              {pageNum}
                            </Button>
                          );
                        }
                      )}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage >= totalPages}
                    >
                      Sau
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-12 space-y-3">
                <Layers className="h-12 w-12 mx-auto text-slate-400" />
                <p className="text-muted-foreground">
                  Chưa có tầng nào trong tòa nhà này
                </p>
                <Button
                  variant="outline"
                  className="gap-2"
                  onClick={handleOpenCreateModal}
                >
                  <Plus className="h-4 w-4 text-green-600" />
                  Thêm Tầng Đầu Tiên
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* No Building Selected State */}
      {!selectedBuildingId && (
        <Card>
          <CardContent className="text-center py-12 space-y-3">
            <Building2 className="h-12 w-12 mx-auto text-blue-200" />
            <p className="text-muted-foreground">
              Vui lòng chọn một tòa nhà để xem danh sách tầng
            </p>
          </CardContent>
        </Card>
      )}

      {/* Modal Floor (Create/Edit) */}
      <ModalFloor
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        buildingId={selectedBuildingId}
        floor={selectedFloor}
        onSubmit={handleSubmitFloor}
        isLoading={isCreatingFloor || isUpdatingFloor}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteFloorPopover
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        floor={floorToDelete}
        onConfirm={handleConfirmDelete}
        isLoading={isDeletingFloor}
      />

      {/* Quick Create Floor Modal */}
      <ModalQuickFloor
        open={isQuickModalOpen}
        onOpenChange={setIsQuickModalOpen}
        buildingId={selectedBuildingId}
      />
    </div>
  );
};

export default FloorManageLandlord;
