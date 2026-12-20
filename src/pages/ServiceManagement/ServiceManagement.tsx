import { useState } from "react";
import {
  Package,
  Plus,
  Edit,
  Trash2,
  Clock,
  Users,
  Power,
  PowerOff,
  ClipboardList,
} from "lucide-react";
import {
  useGetPackageServicesQuery,
  useCreatePackageMutation,
  useUpdatePackageMutation,
  useDeletePackageMutation,
  useTogglePackageActiveMutation,
} from "@/services/package-services/package-services.service";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { useFormatPrice } from "@/hooks/useFormatPrice";
import { useFormatDate } from "@/hooks/useFormatDate";
import { ModalPackage } from "./components/ModalPackage";
import { DeletePackagePopover } from "./components/DeletePackagePopover";
import { TogglePackageDialog } from "./components/TogglePackageDialog";
import { toast } from "sonner";
import type { IPackage as PackageType } from "@/types/package-services";
import type { CreatePackageRequest } from "@/services/package-services/package-services.service";
import { ServicePackageActionsGuide } from "./components/ServicePackageActionsGuide";
import TableLoading from "@/components/TableLoading";

// baseQuery trả lỗi dạng { status, message: <body BE> } → message nằm ở error.message.message
const getApiErrorMessage = (error: any, fallback: string): string => {
  const body = error?.message ?? error?.data;
  if (body && typeof body === "object" && typeof body.message === "string") {
    return body.message;
  }
  return fallback;
};

const ServiceManagement = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState<PackageType | null>(
    null,
  );
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletingPackage, setDeletingPackage] = useState<PackageType | null>(
    null,
  );

  const formatPrice = useFormatPrice();
  const formatDate = useFormatDate();

  // Queries & Mutations
  const { data, isLoading } = useGetPackageServicesQuery();
  const [createPackage, { isLoading: isCreating }] = useCreatePackageMutation();
  const [updatePackage, { isLoading: isUpdating }] = useUpdatePackageMutation();
  const [deletePackage, { isLoading: isDeleting }] = useDeletePackageMutation();
  const [togglePackageActive] = useTogglePackageActiveMutation();
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const [togglingPackage, setTogglingPackage] = useState<PackageType | null>(
    null,
  );

  const handleConfirmToggle = async () => {
    const pkg = togglingPackage;
    if (!pkg) return;
    setTogglingId(pkg._id);
    try {
      const res = await togglePackageActive(pkg._id).unwrap();
      toast.success(
        res?.message ||
          (pkg.isActive ? "Đã tắt gói dịch vụ" : "Đã bật gói dịch vụ"),
      );
      setTogglingPackage(null);
    } catch (error: any) {
      toast.error(
        getApiErrorMessage(error, "Đổi trạng thái gói dịch vụ thất bại!"),
      );
      console.error(error);
    } finally {
      setTogglingId(null);
    }
  };

  // Handlers
  const handleOpenCreateModal = () => {
    setEditingPackage(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (pkg: PackageType) => {
    setEditingPackage(pkg);
    setIsModalOpen(true);
  };

  const handleOpenDeleteDialog = (pkg: PackageType) => {
    setDeletingPackage(pkg);
    setIsDeleteDialogOpen(true);
  };

  const handleSubmitPackage = async (formData: CreatePackageRequest) => {
    try {
      if (editingPackage) {
        await updatePackage({
          id: editingPackage._id,
          data: formData,
        }).unwrap();
        toast.success("Cập nhật gói dịch vụ thành công!");
      } else {
        await createPackage(formData).unwrap();
        toast.success("Thêm gói dịch vụ mới thành công!");
      }
      setIsModalOpen(false);
      setEditingPackage(null);
      return true;
    } catch (error: any) {
      toast.error(
        getApiErrorMessage(
          error,
          editingPackage
            ? "Cập nhật gói dịch vụ thất bại!"
            : "Thêm gói dịch vụ mới thất bại!",
        ),
      );
      console.error(error);
      return false;
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingPackage) return;

    try {
      await deletePackage(deletingPackage._id).unwrap();
      toast.success("Xóa gói dịch vụ thành công!");
      setIsDeleteDialogOpen(false);
      setDeletingPackage(null);
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Xóa gói dịch vụ thất bại!"));
      console.error(error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2">
            <Package className="h-8 w-8" />
            Quản lý Gói Dịch Vụ
          </h1>
          <p className="text-muted-foreground">
            Quản lý các gói dịch vụ cho chủ nhà
          </p>
        </div>
        <Button className="gap-2" onClick={handleOpenCreateModal}>
          <Plus className="h-4 w-4" />
          Thêm Gói Mới
        </Button>
      </div>

      <ServicePackageActionsGuide />

      {/* Packages Grid */}
      {isLoading ? (
        <TableLoading />
      ) : !data?.data || data.data.length === 0 ? (
        <Card>
          <CardContent className="text-center py-20 space-y-3">
            <Package className="h-16 w-16 mx-auto text-muted-foreground/50" />
            <p className="text-lg font-medium text-muted-foreground">
              Chưa có gói dịch vụ nào
            </p>
            <Button
              variant="outline"
              className="gap-2"
              onClick={handleOpenCreateModal}
            >
              <Plus className="h-4 w-4" />
              Thêm gói dịch vụ đầu tiên
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {data.data.map((pkg) => (
            <Card
              key={pkg._id}
              className={`relative flex flex-col transition-all duration-500 ease-out hover:-translate-y-2 hover:shadow-2xl ${
                pkg.isActive ? "" : "opacity-60"
              }`}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex flex-wrap gap-2">
                    {pkg.type === "trial" ? (
                      <Badge className="bg-emerald-600 text-white hover:bg-emerald-600">
                        Dùng thử
                      </Badge>
                    ) : (
                      <Badge className="bg-indigo-600 text-white hover:bg-indigo-600">
                        Trả phí
                      </Badge>
                    )}
                  </div>
                  <Badge
                    variant="outline"
                    className="bg-blue-50 text-blue-700 border-blue-200"
                  >
                    {pkg.durationDays} ngày
                  </Badge>
                </div>
                <div className="space-y-1">
                  <CardTitle className="text-2xl">{pkg.name}</CardTitle>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold">
                      {formatPrice(pkg.price)}
                    </span>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="flex-1 space-y-4">
                <CardDescription className="text-base">
                  {pkg.description || "Không có mô tả"}
                </CardDescription>

                <div className="space-y-3 pt-2">
                  <div className="flex items-center gap-2 text-sm">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100">
                      <Users className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium">Giới hạn phòng</p>
                      <p className="text-muted-foreground">
                        Tối đa {pkg.roomLimit} phòng
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-sm">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100">
                      <Clock className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium">Thời hạn sử dụng</p>
                      <p className="text-muted-foreground">
                        {pkg.durationDays} ngày
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-sm">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100">
                      <ClipboardList className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium">Lượt đăng ký</p>
                      <p className="text-muted-foreground">
                        {pkg.subscriptionCount ?? 0} lượt
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <p className="text-xs text-muted-foreground">
                    Ngày tạo: {formatDate(pkg.createdAt)}
                  </p>
                </div>
              </CardContent>

              <CardFooter className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 gap-2"
                  onClick={() => setTogglingPackage(pkg)}
                  disabled={togglingId === pkg._id}
                >
                  {pkg.isActive ? (
                    <PowerOff className="h-4 w-4" />
                  ) : (
                    <Power className="h-4 w-4" />
                  )}
                  {pkg.isActive ? "Tắt" : "Bật"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 gap-2"
                  onClick={() => handleOpenEditModal(pkg)}
                >
                  <Edit className="h-4 w-4" />
                  Chỉnh sửa
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                  onClick={() => handleOpenDeleteDialog(pkg)}
                >
                  <Trash2 className="h-4 w-4" />
                  Xóa
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Modal Package (Create/Edit) */}
      <ModalPackage
        open={isModalOpen}
        onOpenChange={(open) => {
          setIsModalOpen(open);
          if (!open) {
            setEditingPackage(null);
          }
        }}
        package={editingPackage}
        onSubmit={handleSubmitPackage}
        isLoading={isCreating || isUpdating}
      />

      {/* Xác nhận bật/tắt gói */}
      <TogglePackageDialog
        open={!!togglingPackage}
        onOpenChange={(open) => {
          if (!open) setTogglingPackage(null);
        }}
        package={togglingPackage}
        onConfirm={handleConfirmToggle}
        isLoading={!!togglingPackage && togglingId === togglingPackage._id}
      />

      {/* Delete Package Popover */}
      <DeletePackagePopover
        open={isDeleteDialogOpen}
        onOpenChange={(open) => {
          setIsDeleteDialogOpen(open);
          if (!open) {
            setDeletingPackage(null);
          }
        }}
        package={deletingPackage}
        onConfirm={handleConfirmDelete}
        isLoading={isDeleting}
      />
    </div>
  );
};

export default ServiceManagement;
