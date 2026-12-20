import { useMemo, useState } from "react";
import { Plus, Edit, Trash2, Download } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { BuildingSelectCombobox } from "../FloorManageLandlord/components/BuildingSelectCombobox";
import {
  useCreateContractTemplateMutation,
  useDeleteContractTemplateMutation,
  useGetContractTemplatesQuery,
  useUpdateContractTemplateMutation,
  useLazyGetPreviewContractPdfQuery,
} from "@/services/contract-template/contract-template.service";
import type { IContractTemplate } from "@/types/contract-template";
import { CreateEditContractTemplateModal } from "./components/CreateEditContractTemplateModal";
import { DeleteContractTemplateDialog } from "./components/DeleteContractTemplateDialog";
import { Spinner } from "@/components/ui/spinner";
import { ContractTemplateActionsGuide } from "./components/ContractTemplateActionsGuide";
import TableLoading from "@/components/TableLoading";

const ContractTemplateManagement = () => {
  const [selectedBuildingId, setSelectedBuildingId] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<IContractTemplate | null>(
    null
  );
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deletingItem, setDeletingItem] = useState<IContractTemplate | null>(
    null
  );

  const {
    data: templates,
    isLoading,
    isFetching,
  } = useGetContractTemplatesQuery(
    selectedBuildingId ? { buildingId: selectedBuildingId } : {}
  );
  const [createTemplate, { isLoading: isCreating }] =
    useCreateContractTemplateMutation();
  const [updateTemplate, { isLoading: isUpdating }] =
    useUpdateContractTemplateMutation();
  const [deleteTemplate, { isLoading: isDeleting }] =
    useDeleteContractTemplateMutation();
  const [triggerGetPdf, { isFetching: isDownloading }] =
    useLazyGetPreviewContractPdfQuery();

  const filteredTemplates = useMemo(() => {
    // Dữ liệu đã được filter từ API theo buildingId (nếu có)
    return templates ?? [];
  }, [templates]);

  const handleOpenCreate = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: IContractTemplate) => {
    setEditingItem(item);
    setSelectedBuildingId(item.buildingId._id);
    setIsModalOpen(true);
  };

  const handleOpenDelete = (item: IContractTemplate) => {
    setDeletingItem(item);
    setIsDeleteOpen(true);
  };

  const handleSubmit = async (payload: {
    buildingId: string;
    name: string;
    defaultTermIds: string[];
    defaultRegulationIds: string[];
    status?: "active" | "inactive";
  }) => {
    try {
      if (editingItem) {
        await updateTemplate({
          id: editingItem._id,
          data: {
            name: payload.name,
            defaultTermIds: payload.defaultTermIds,
            defaultRegulationIds: payload.defaultRegulationIds,
            status: payload.status || editingItem.status,
          },
        }).unwrap();
        toast.success("Cập nhật mẫu hợp đồng thành công");
      } else {
        await createTemplate({
          buildingId: payload.buildingId,
          name: payload.name,
          defaultTermIds: payload.defaultTermIds,
          defaultRegulationIds: payload.defaultRegulationIds,
        }).unwrap();
        toast.success("Tạo mẫu hợp đồng thành công");
      }
      setIsModalOpen(false);
      setEditingItem(null);
      return true;
    } catch (error: any) {
      toast.error(error?.message?.message || "Lưu mẫu hợp đồng thất bại");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    try {
      await deleteTemplate(deletingItem._id).unwrap();
      toast.success("Xóa mẫu hợp đồng thành công");
      setIsDeleteOpen(false);
      setDeletingItem(null);
    } catch (error: any) {
      toast.error(error?.message?.message || "Xóa mẫu hợp đồng thất bại");
    }
  };
  const handleDownload = async (item: IContractTemplate) => {
    try {
      const blob = await triggerGetPdf({
        buildingId: item.buildingId._id,
        termIds: item.defaultTermIds ?? [],
        regulationIds: item.defaultRegulationIds ?? [],
        fileName: `${item.name || "HopDong_ThuPhong"}_XemTruoc.pdf`,
      }).unwrap();

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${item.name || "HopDong_ThuPhong"}_XemTruoc.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      toast.success(`Đang tải file PDF: ${item.name}`);
    } catch (e) {
      console.error(e);
      toast.error("Tải file PDF thất bại");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Quản lý mẫu hợp đồng
          </h1>
          <p className="text-muted-foreground">
            Tạo và quản lý mẫu hợp đồng cho từng tòa nhà
          </p>
        </div>
        <Button onClick={handleOpenCreate} className="gap-2">
          <Plus className="h-4 w-4" /> Thêm mẫu hợp đồng
        </Button>
      </div>
      <ContractTemplateActionsGuide />

      {/* Bộ lọc */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Bộ lọc</CardTitle>
          <CardDescription>
            Chọn tòa nhà để lọc danh sách mẫu hợp đồng
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Tòa nhà</Label>
            <BuildingSelectCombobox
              value={selectedBuildingId}
              onValueChange={setSelectedBuildingId}
            />
          </div>
        </CardContent>
      </Card>

      {/* Danh sách mẫu hợp đồng */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Danh sách mẫu hợp đồng</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead className="w-[60px] font-semibold">STT</TableHead>
                  <TableHead className="font-semibold">Tên mẫu</TableHead>
                  <TableHead className="font-semibold">Tòa nhà</TableHead>
                  <TableHead className="font-semibold">Trạng thái</TableHead>
                  <TableHead className="font-semibold">Ngày cập nhật</TableHead>
                  <TableHead className="w-[200px] text-center font-semibold">
                    Hành động
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading || isFetching ? (
                  <TableRow>
                    <TableCell colSpan={6} className="p-0"><TableLoading /></TableCell>
                  </TableRow>
                ) : (filteredTemplates ?? []).length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center py-8 text-muted-foreground"
                    >
                      Không có mẫu hợp đồng
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTemplates.map((t, idx) => (
                    <TableRow key={t._id} className="hover:bg-slate-50">
                      <TableCell>{idx + 1}</TableCell>
                      <TableCell className="font-medium">{t.name}</TableCell>
                      <TableCell className="text-slate-600">{t.buildingId.name}</TableCell>
                      <TableCell>
                        <Badge
                          variant={t.status === "active" ? "default" : "secondary"}
                          className={`${
                            t.status === "active"
                              ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                              : "bg-slate-100 text-slate-600 border-slate-200"
                          } font-medium`}
                        >
                          {t.status === "active"
                            ? "Đang hoạt động"
                            : "Ngừng hoạt động"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-slate-600 text-sm">
                        {new Date(t.updatedAt).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-center gap-2">
                          <TooltipProvider>
                            {/* Nút tải PDF */}
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 p-0"
                                  onClick={() => handleDownload(t)}
                                  disabled={isDownloading}
                                >
                                  <Download className="h-4 w-4 text-blue-600" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Tải xuống</p>
                              </TooltipContent>
                            </Tooltip>

                            {/* Nút sửa */}
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 p-0"
                                  onClick={() => handleOpenEdit(t)}
                                >
                                  <Edit className="h-4 w-4 text-amber-600" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Chỉnh sửa</p>
                              </TooltipContent>
                            </Tooltip>

                            {/* Nút xóa */}
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 p-0"
                                  onClick={() => handleOpenDelete(t)}
                                  disabled={isDeleting}
                                >
                                  <Trash2 className="h-4 w-4 text-red-600" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Xóa</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <CreateEditContractTemplateModal
        open={isModalOpen}
        onOpenChange={(o) => {
          setIsModalOpen(o);
          if (!o) setEditingItem(null);
        }}
        template={editingItem}
        defaultBuildingId={selectedBuildingId}
        onSubmit={handleSubmit}
        isLoading={isCreating || isUpdating}
      />

      <DeleteContractTemplateDialog
        open={isDeleteOpen}
        onOpenChange={(o) => {
          setIsDeleteOpen(o);
          if (!o) setDeletingItem(null);
        }}
        template={deletingItem}
        onConfirm={handleConfirmDelete}
        isLoading={isDeleting}
      />
    </div>
  );
};

export default ContractTemplateManagement;
