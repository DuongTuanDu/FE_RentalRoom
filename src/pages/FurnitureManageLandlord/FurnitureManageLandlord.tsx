import { useState } from "react";
import { Plus, Edit, Trash2, Sofa } from "lucide-react";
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
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { useFormatDate } from "@/hooks/useFormatDate";
import { useFormatPrice } from "@/hooks/useFormatPrice";
import {
  useGetFurnituresQuery,
  useCreateFurnitureMutation,
  useUpdateFurnitureMutation,
  useDeleteFurnitureMutation,
} from "@/services/furniture/furniture.service";
import { toast } from "sonner";
import type { IFurniture, IFurnitureRequest } from "@/types/furniture";
import { ModalFurniture } from "./components/ModalFurniture";
import { DeleteFurniturePopover } from "./components/DeleteFurniturePopover";
import Permission from "@/layouts/Permission";
import { FurnitureActionsGuide } from "./components/FurnitureActionsGuide";
import TableLoading from "@/components/TableLoading";

const FurnitureManageLandlord = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFurniture, setEditingFurniture] = useState<IFurniture | null>(
    null
  );
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletingFurniture, setDeletingFurniture] = useState<IFurniture | null>(
    null
  );

  const formatDate = useFormatDate();
  const formatPrice = useFormatPrice();

  // Queries & Mutations
  const { data, isLoading } = useGetFurnituresQuery();
  const [createFurniture, { isLoading: isCreating }] =
    useCreateFurnitureMutation();
  const [updateFurniture, { isLoading: isUpdating }] =
    useUpdateFurnitureMutation();
  const [deleteFurniture, { isLoading: isDeleting }] =
    useDeleteFurnitureMutation();

  // Handlers
  const handleOpenCreateModal = () => {
    setEditingFurniture(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (furniture: IFurniture) => {
    setEditingFurniture(furniture);
    setIsModalOpen(true);
  };

  const handleOpenDeleteDialog = (furniture: IFurniture) => {
    setDeletingFurniture(furniture);
    setIsDeleteDialogOpen(true);
  };

  const handleSubmitFurniture = async (formData: IFurnitureRequest) => {
    try {
      if (editingFurniture) {
        await updateFurniture({
          id: editingFurniture._id,
          data: formData,
        }).unwrap();
        toast.success("Cập nhật nội thất thành công!");
      } else {
        await createFurniture(formData).unwrap();
        toast.success("Thêm nội thất mới thành công!");
      }

      setIsModalOpen(false);
      setEditingFurniture(null);
      return true;
    } catch (error: any) {
      console.error(error);
      const status = error?.status;
      const detailMessage = error?.data?.message;

      switch (status) {
        case 400:
          toast.error("Tên nội thất này đã tồn tại! Vui lòng đặt tên khác.");
          break;

        case 404:
          toast.error(detailMessage || "Không tìm thấy nội thất!");
          break;

        case 500:
          toast.error("Lỗi hệ thống (Server Error). Vui lòng thử lại sau!");
          break;

        default: {
          const actionName = editingFurniture ? "Cập nhật" : "Thêm mới";
          toast.error(detailMessage || `${actionName} nội thất thất bại!`);
          break;
        }
      }
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingFurniture) return;

    try {
      await deleteFurniture(deletingFurniture._id).unwrap();
      toast.success("Xóa nội thất thành công!");
      setIsDeleteDialogOpen(false);
      setDeletingFurniture(null);
    } catch (error: any) {
      toast.error("Xóa nội thất thất bại!");
      console.error(error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2">
            Quản lý Nội Thất
          </h1>
          <p className="text-muted-foreground">
            Quản lý thông tin các loại nội thất cho phòng trọ
          </p>
        </div>
        <Permission permission="furniture:create">
          <Button className="gap-2" onClick={handleOpenCreateModal}>
            <Plus className="h-4 w-4" />
            Thêm Nội Thất Mới
          </Button>
        </Permission>
      </div>
      <FurnitureActionsGuide />

      {/* Furnitures Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Danh sách nội thất</CardTitle>
            <Badge variant="secondary" className="text-base px-3 py-1">
              {data?.length || 0} nội thất
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <TableLoading />
          ) : !data || data.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <Sofa className="h-12 w-12 mx-auto text-muted-foreground/50" />
              <p className="text-muted-foreground">Chưa có nội thất nào</p>
              <Button
                variant="outline"
                className="gap-2"
                onClick={handleOpenCreateModal}
              >
                <Plus className="h-4 w-4" />
                Thêm nội thất đầu tiên
              </Button>
            </div>
          ) : (
            <div className="rounded-lg border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead className="w-[60px] font-semibold">STT</TableHead>
                    <TableHead className="font-semibold">Tên nội thất</TableHead>

                    <TableHead className="font-semibold">Giá</TableHead>

                    <TableHead className="font-semibold">Mô tả</TableHead>
                    <TableHead className="font-semibold">Trạng thái</TableHead>
                    <TableHead className="font-semibold">Ngày tạo</TableHead>
                    <TableHead className="text-center font-semibold">Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.map((furniture: IFurniture, index: number) => (
                    <TableRow key={furniture._id} className="hover:bg-slate-50">
                      <TableCell className="text-slate-600">{index + 1}</TableCell>
                      <TableCell className="font-medium">
                        <div>
                          {furniture.name}
                        </div>
                      </TableCell>

                      <TableCell className="font-mono">
                        {furniture.price ? formatPrice(furniture.price) : "—"}
                      </TableCell>

                      <TableCell className="max-w-[200px] truncate text-slate-600">
                        {furniture.description || "—"}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            furniture.status === "active" ? "default" : "secondary"
                          }
                          className={`${
                            furniture.status === "active"
                              ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                              : "bg-slate-100 text-slate-600 border-slate-200"
                          } font-medium`}
                        >
                          {furniture.status === "active"
                            ? "Đang hoạt động"
                            : "Ngừng hoạt động"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-slate-600 text-sm">
                        {formatDate(furniture.createdAt)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-center gap-2">
                          <Permission permission="furniture:edit">
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0"
                                    onClick={() => handleOpenEditModal(furniture)}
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
                          <Permission permission="furniture:delete">
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0"
                                    onClick={() => handleOpenDeleteDialog(furniture)}
                                  >
                                    <Trash2 className="h-4 w-4 text-red-600" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>Xóa</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </Permission>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal Furniture (Create/Edit) */}
      <ModalFurniture
        open={isModalOpen}
        onOpenChange={(open) => {
          setIsModalOpen(open);
          if (!open) {
            setEditingFurniture(null);
          }
        }}
        furniture={editingFurniture}
        onSubmit={handleSubmitFurniture}
        isLoading={isCreating || isUpdating}
      />

      {/* Delete Furniture Popover */}
      <DeleteFurniturePopover
        open={isDeleteDialogOpen}
        onOpenChange={(open) => {
          setIsDeleteDialogOpen(open);
          if (!open) {
            setDeletingFurniture(null);
          }
        }}
        furniture={deletingFurniture}
        onConfirm={handleConfirmDelete}
        isLoading={isDeleting}
      />
    </div>
  );
};

export default FurnitureManageLandlord;
