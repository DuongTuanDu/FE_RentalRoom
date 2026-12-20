import { useEffect, useState } from "react";
import { Plus, Edit, Trash2, Eye } from "lucide-react";
import { toast } from "sonner";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";

import { BuildingSelectCombobox } from "../FloorManageLandlord/components/BuildingSelectCombobox";
import { ModalTerm } from "./components/ModalTerm";
import { DeleteTermPopover } from "./components/DeleteTermPopover";
import { TermDetailSheet } from "./components/TermDetailSheet";
import {
  useCreateTermMutation,
  useDeleteTermMutation,
  useGetTermsQuery,
  useUpdateTermMutation,
} from "@/services/term/term.service";
import type { ITerm } from "@/types/term";
import { TermActionsGuide } from "./components/TermActionsGuide";
import Permission from "@/layouts/Permission";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import TableLoading from "@/components/TableLoading";

// Helper function để strip HTML tags và lấy text thuần (dùng cho tooltip)
const stripHtmlTags = (html: string): string => {
  if (!html) return "";
  const tmp = document.createElement("DIV");
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || "";
};

const TermManagement = () => {
  const [selectedBuildingId, setSelectedBuildingId] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageLimit, setPageLimit] = useState(20);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTerm, setEditingTerm] = useState<ITerm | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletingTerm, setDeletingTerm] = useState<ITerm | null>(null);
  const [isDetailSheetOpen, setIsDetailSheetOpen] = useState(false);
  const [selectedTermId, setSelectedTermId] = useState<string | null>(null);

  const {
    data: termsData,
    isLoading: isTermsLoading,
    isFetching: isTermsFetching,
  } = useGetTermsQuery(
    {
      buildingId: selectedBuildingId,
      page: currentPage,
      limit: pageLimit,
      status: selectedStatus === "all" ? undefined : selectedStatus,
    },
    { skip: !selectedBuildingId }
  );

  const [createTerm, { isLoading: isCreating }] = useCreateTermMutation();
  const [updateTerm, { isLoading: isUpdating }] = useUpdateTermMutation();
  const [deleteTerm, { isLoading: isDeleting }] = useDeleteTermMutation();

  const totalItems = termsData?.pagination?.total ?? 0;
  const totalPages = termsData?.pagination?.totalPages ?? 0;

  // Reset pagination when building/status changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedBuildingId, selectedStatus]);

  const handleOpenCreateModal = () => {
    setEditingTerm(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (term: ITerm) => {
    setEditingTerm(term);
    setIsModalOpen(true);
  };

  const handleOpenDeleteDialog = (term: ITerm) => {
    setDeletingTerm(term);
    setIsDeleteDialogOpen(true);
  };

  const handleOpenDetailSheet = (termId: string) => {
    setSelectedTermId(termId);
    setIsDetailSheetOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingTerm) return;
    try {
      await deleteTerm(deletingTerm._id).unwrap();
      toast.success("Xóa điều khoản thành công");
      setIsDeleteDialogOpen(false);
      setDeletingTerm(null);
    } catch (error: any) {
      toast.error(error?.message?.message || "Xóa điều khoản thất bại");
    }
  };

  const handleSubmit = async (data: {
    name: string;
    description: string;
    status?: "active" | "inactive";
  }) => {
    const { name, description, status } = data;
    if (!name) {
      toast.error("Vui lòng nhập tên điều khoản");
      return false;
    }
    try {
      if (editingTerm) {
        await updateTerm({
          id: editingTerm._id,
          data: { name, description, status: status || "active" },
        }).unwrap();
        toast.success("Cập nhật điều khoản thành công");
      } else {
        await createTerm({
          buildingId: selectedBuildingId,
          name,
          description,
        }).unwrap();
        toast.success("Tạo điều khoản thành công");
      }
      setIsModalOpen(false);
      setEditingTerm(null);
      return true;
    } catch (error: any) {
      toast.error(error?.message?.message || "Lưu điều khoản thất bại");
      return false;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Quản lý điều khoản
          </h1>
          <p className="text-muted-foreground">
            Tạo và quản lý điều khoản cho từng tòa nhà
          </p>
        </div>
        <Permission permission="term:create">
          <Button
            onClick={handleOpenCreateModal}
            className="gap-2"
            disabled={!selectedBuildingId}
          >
            <Plus className="h-4 w-4" /> Thêm điều khoản
          </Button>
        </Permission>
        
      </div>

      <TermActionsGuide />

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Thông tin tìm kiếm</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Tòa nhà</Label>
            <BuildingSelectCombobox
              value={selectedBuildingId}
              onValueChange={setSelectedBuildingId}
            />
          </div>
          <div className="space-y-2">
            <Label>Trạng thái</Label>
            <Select
              value={selectedStatus}
              onValueChange={(v: "all" | "active" | "inactive") =>
                setSelectedStatus(v)
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Chọn trạng thái" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                <SelectItem value="active">Hoạt động</SelectItem>
                <SelectItem value="inactive">Ngừng hoạt động</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle className="text-lg">Danh sách điều khoản</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead className="w-[60px] font-semibold">STT</TableHead>
                  <TableHead className="font-semibold">Tên</TableHead>
                  <TableHead className="font-semibold">Mô tả</TableHead>
                  <TableHead className="font-semibold">Trạng thái</TableHead>
                  <TableHead className="font-semibold">Ngày tạo</TableHead>
                  <TableHead className="w-[140px] text-center font-semibold">
                    Hành động
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!selectedBuildingId ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center py-8 text-muted-foreground"
                    >
                      Vui lòng chọn tòa nhà để xem điều khoản
                    </TableCell>
                  </TableRow>
                ) : isTermsLoading ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="p-0"
                    ><TableLoading /></TableCell>
                  </TableRow>
                ) : !termsData || termsData.data.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center py-8 text-muted-foreground"
                    >
                      Không có điều khoản
                    </TableCell>
                  </TableRow>
                ) : (
                  termsData.data.map((term, idx) => {
                    const plainDescription = stripHtmlTags(
                      term.description || ""
                    );
                    return (
                      <TableRow key={term._id} className="hover:bg-slate-50">
                        <TableCell className="text-slate-600">
                          {(currentPage - 1) * pageLimit + idx + 1}
                        </TableCell>
                        <TableCell className="font-medium">
                          {term.name}
                        </TableCell>
                        <TableCell
                          className="max-w-[500px] text-slate-600"
                          title={plainDescription}
                        >
                          {term.description ? (
                            <div
                              className="prose prose-sm max-w-none dark:prose-invert [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-1 [&_p]:mb-2 [&_p]:mt-0 line-clamp-3"
                              dangerouslySetInnerHTML={{
                                __html: term.description,
                              }}
                            />
                          ) : (
                            <span className="text-muted-foreground">
                              Không có mô tả
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              term.status === "active" ? "default" : "secondary"
                            }
                            className={`${
                              term.status === "active"
                                ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                                : "bg-slate-100 text-slate-600 border-slate-200"
                            } font-medium`}
                          >
                            {term.status === "active"
                              ? "Đang hoạt động"
                              : "Ngừng hoạt động"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-slate-600 text-sm">
                          {new Date(term.createdAt).toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-center gap-2">
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-8 w-8 p-0"
                                      onClick={() => handleOpenDetailSheet(term._id)}
                                    >
                                      <Eye className="h-4 w-4 text-blue-600" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>Xem chi tiết</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                            <Permission permission = "term:edit">
                               <TooltipProvider>
                                 <Tooltip>
                                   <TooltipTrigger asChild>
                                     <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-8 w-8 p-0"
                                        onClick={() => handleOpenEditModal(term)}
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
                              
                            <Permission permission = "term:delete">  
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-8 w-8 p-0"
                                      onClick={() => handleOpenDeleteDialog(term)}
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
                            </Permission>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col gap-3 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-600">
              Hiển thị{" "}
              <span className="font-medium">
                {totalItems === 0 ? 0 : (currentPage - 1) * pageLimit + 1}
              </span>{" "}
              đến{" "}
              <span className="font-medium">
                {Math.min(currentPage * pageLimit, totalItems)}
              </span>{" "}
              trong tổng số{" "}
              <span className="font-medium">{totalItems}</span> điều khoản
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={String(pageLimit)}
                onValueChange={(v) => setPageLimit(Number(v))}
              >
                <SelectTrigger className="w-[130px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10 điều khoản</SelectItem>
                  <SelectItem value="20">20 điều khoản</SelectItem>
                  <SelectItem value="50">50 điều khoản</SelectItem>
                  <SelectItem value="100">100 điều khoản</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage <= 1 || isTermsFetching}
              >
                Trước
              </Button>
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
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
                      variant={currentPage === pageNum ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentPage(pageNum)}
                      disabled={isTermsFetching}
                      className="w-9"
                    >
                      {pageNum}
                    </Button>
                  );
                })}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setCurrentPage((p) =>
                    totalPages ? Math.min(totalPages, p + 1) : p
                  )
                }
                disabled={
                  totalPages === 0 ||
                  currentPage >= totalPages ||
                  isTermsFetching
                }
              >
                Sau
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <ModalTerm
        open={isModalOpen}
        onOpenChange={(open) => {
          setIsModalOpen(open);
          if (!open) setEditingTerm(null);
        }}
        term={editingTerm}
        onSubmit={handleSubmit}
        isLoading={isCreating || isUpdating}
      />

      {/* Delete Term Popover */}
      <DeleteTermPopover
        open={isDeleteDialogOpen}
        onOpenChange={(open) => {
          setIsDeleteDialogOpen(open);
          if (!open) setDeletingTerm(null);
        }}
        term={deletingTerm}
        onConfirm={handleConfirmDelete}
        isLoading={isDeleting}
      />

      {/* Term Detail Sheet */}
      <TermDetailSheet
        open={isDetailSheetOpen}
        onOpenChange={(open) => {
          setIsDetailSheetOpen(open);
          if (!open) setSelectedTermId(null);
        }}
        termId={selectedTermId}
      />
    </div>
  );
};

export default TermManagement;
