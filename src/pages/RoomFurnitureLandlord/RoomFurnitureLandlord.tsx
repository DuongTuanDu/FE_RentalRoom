import { useState, useEffect } from "react";
import { Plus, Edit, Sofa, DoorOpen } from "lucide-react";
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useFormatDate } from "@/hooks/useFormatDate";
import { useFormatPrice } from "@/hooks/useFormatPrice";
import { BuildingSelectCombobox } from "../FloorManageLandlord/components/BuildingSelectCombobox";
import { RoomSelectCombobox } from "./components/RoomSelectCombobox";
import { ModalRoomFurniture } from "./components/ModalRoomFurniture";
import { DeleteRoomFurniturePopover } from "./components/DeleteRoomFurniturePopover";
import { useGetBuildingsQuery } from "@/services/building/building.service";
import {
  useGetRoomFurnituresQuery,
  useCreateRoomFurnitureMutation,
  useUpdateRoomFurnitureMutation,
  useDeleteRoomFurnitureMutation,
} from "@/services/room-furniture/room-furniture.service";
import { toast } from "sonner";
import type {
  IFurnitureRoom,
  IFurnitureRoomRequest,
} from "@/types/room-furniture";
import { RoomFurnitureActionsGuide } from "./components/RoomFurnitureActionsGuide";

const CONDITION_LABELS = {
  good: "Tốt",
  damaged: "Hỏng",
  under_repair: "Đang sửa chữa",
};

const CONDITION_COLORS = {
  good: "bg-green-100 text-green-800",
  damaged: "bg-red-100 text-red-800",
  under_repair: "bg-yellow-100 text-yellow-800",
};

const RoomFurnitureLandlord = () => {
  const [selectedBuildingId, setSelectedBuildingId] = useState("");
  const [selectedRoomId, setSelectedRoomId] = useState("");

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoomFurniture, setEditingRoomFurniture] =
    useState<IFurnitureRoom | null>(null);

  const formatDate = useFormatDate();
  const formatPrice = useFormatPrice();

  // Auto-select first building
  const { data: initialBuildingData } = useGetBuildingsQuery({
    q: "",
    page: 1,
    limit: 1,
    status: "active",
  });

  useEffect(() => {
    if (initialBuildingData?.data?.[0]?._id && !selectedBuildingId) {
      setSelectedBuildingId(initialBuildingData.data[0]._id);
    }
  }, [initialBuildingData, selectedBuildingId]);

  const queryParams = selectedRoomId
    ? { roomId: selectedRoomId }
    : { buildingId: selectedBuildingId };

  const {
    data: roomFurnituresData,
    isLoading,
    isFetching,
  } = useGetRoomFurnituresQuery(queryParams, {
    skip: !selectedBuildingId && !selectedRoomId,
    refetchOnMountOrArgChange: true,
  });

  // Mutations
  const [createRoomFurniture, { isLoading: isCreating }] =
    useCreateRoomFurnitureMutation();
  const [updateRoomFurniture, { isLoading: isUpdating }] =
    useUpdateRoomFurnitureMutation();
  const [deleteRoomFurniture, { isLoading: isDeleting }] =
    useDeleteRoomFurnitureMutation();

  // Use room furnitures data directly
  const filteredRoomFurnitures = roomFurnituresData || [];

  // Handlers
  const handleOpenCreateModal = () => {
    setEditingRoomFurniture(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (roomFurniture: IFurnitureRoom) => {
    setEditingRoomFurniture(roomFurniture);
    setIsModalOpen(true);
  };

  const handleSubmitRoomFurniture = async (data: IFurnitureRoomRequest) => {
    try {
      if (editingRoomFurniture) {
        await updateRoomFurniture({
          id: editingRoomFurniture._id,
          data: {
            quantity: data.quantity,
            condition: data.condition,
            status: "active" as const,
            notes: data.notes,
          },
        }).unwrap();
        toast.success("Cập nhật nội thất phòng thành công!");
      } else {
        await createRoomFurniture(data).unwrap();
        toast.success("Thêm nội thất phòng mới thành công!");
      }
      setIsModalOpen(false);
      setEditingRoomFurniture(null);
    } catch (error: any) {
      toast.error(error?.message?.message || "Đã xảy ra lỗi không xác định.");
      console.error(error);
    }
  };

  const handleConfirmDelete = async (roomFurniture: IFurnitureRoom) => {
    try {
      await deleteRoomFurniture(roomFurniture._id).unwrap();
      toast.success("Xóa nội thất phòng thành công!");
    } catch (error: any) {
      toast.error(error?.message?.message || "Xóa nội thất phòng thất bại!");
      console.error(error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            Quản lý nội thất phòng
          </h1>
          <p className="text-muted-foreground">
            Quản lý nội thất trong từng phòng
          </p>
        </div>
        <Button onClick={handleOpenCreateModal} className="gap-2">
          <Plus className="h-4 w-4" />
          Thêm nội thất phòng
        </Button>
      </div>

      <RoomFurnitureActionsGuide />

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Thông tin tìm kiếm</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Building Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Tòa nhà</label>
              <BuildingSelectCombobox
                value={selectedBuildingId}
                onValueChange={(val) => {
                  setSelectedBuildingId(val);
                  setSelectedRoomId("");
                }}
              />
            </div>

            {/* Room Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Phòng</label>
              <RoomSelectCombobox
                value={selectedRoomId}
                onValueChange={(val) => {
                  setSelectedRoomId(val);
                }}
                buildingId={selectedBuildingId}
                disabled={!selectedBuildingId}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle>
            Danh sách nội thất phòng
          </CardTitle>
          <CardDescription>
            {filteredRoomFurnitures.length || 0} nội thất phòng
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading || isFetching ? (
            <div className="flex items-center justify-center py-8">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              <span className="ml-2 text-muted-foreground">Đang tải...</span>
            </div>
          ) : !Array.isArray(filteredRoomFurnitures) ||
            filteredRoomFurnitures.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {selectedRoomId
                ? "Không có nội thất nào trong phòng này"
                : "Không có nội thất nào trong tòa nhà này"}
            </div>
          ) : (
            <div className="rounded-lg border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead className="w-[60px] font-semibold">STT</TableHead>
                    <TableHead className="font-semibold">Phòng</TableHead>
                    <TableHead className="font-semibold">Nội thất</TableHead>
                    <TableHead className="font-semibold">Số lượng</TableHead>
                    <TableHead className="font-semibold">Tình trạng</TableHead>
                    <TableHead className="font-semibold">Ghi chú</TableHead>
                    <TableHead className="font-semibold">Ngày tạo</TableHead>
                    <TableHead className="text-center font-semibold">Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRoomFurnitures.map((roomFurniture, index) => {
                    const roomInfo = roomFurniture.roomId as any;
                    const roomName = roomInfo?.roomNumber
                      ? `Phòng ${roomInfo.roomNumber}`
                      : roomInfo?.name || "---";

                    const buildingName = roomInfo?.buildingId?.name;
                    const floorLevel = roomInfo?.floorId?.level;

                    const furnitureInfo = roomFurniture.furnitureId as any;
                    const furnitureName = furnitureInfo?.name || "Nội thất";

                    return (
                      <TableRow key={roomFurniture._id} className="hover:bg-slate-50">
                        <TableCell className="text-slate-600">{index + 1}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <DoorOpen className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <div className="font-medium">{roomName}</div>
                              <div className="text-sm text-muted-foreground">
                                {roomInfo?.area ? `${roomInfo.area}m²` : ""}
                                {roomInfo?.maxTenants
                                  ? ` • ${roomInfo.maxTenants} người`
                                  : ""}
                                {!roomInfo?.area && !roomInfo?.maxTenants && (
                                  <>
                                    {buildingName && `Tòa ${buildingName}`}
                                    {floorLevel && ` • Tầng ${floorLevel}`}
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div>
                              <div className="font-medium">{furnitureName}</div>
                              <div className="text-sm text-muted-foreground">
                                {formatPrice(furnitureInfo?.price || 0)}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="font-medium">
                            {roomFurniture.quantity}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={
                              CONDITION_COLORS[roomFurniture.condition]
                            }
                          >
                            {CONDITION_LABELS[roomFurniture.condition]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-slate-600">
                            {roomFurniture.notes || "-"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-slate-600">
                            {formatDate(roomFurniture.createdAt)}
                          </span>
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
                                    onClick={() => handleOpenEditModal(roomFurniture)}
                                  >
                                    <Edit className="h-4 w-4 text-amber-600" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>Chỉnh sửa</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                            <DeleteRoomFurniturePopover
                              roomFurniture={roomFurniture}
                              onConfirm={() =>
                                handleConfirmDelete(roomFurniture)
                              }
                              isOpen={false}
                              onOpenChange={() => {}}
                              isLoading={isDeleting}
                            />
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modals */}
      <ModalRoomFurniture
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingRoomFurniture(null);
        }}
        onSubmit={handleSubmitRoomFurniture}
        editingRoomFurniture={editingRoomFurniture}
        isLoading={isCreating || isUpdating}
      />
    </div>
  );
};

export default RoomFurnitureLandlord;
