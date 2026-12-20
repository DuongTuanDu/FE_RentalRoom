import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import type { CreateFloorRequest, IFloor } from "@/types/floor";

interface ModalFloorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  buildingId: string;
  floor?: IFloor | null;
  onSubmit: (data: CreateFloorRequest | any) => unknown;
  isLoading: boolean;
}

export const ModalFloor = ({
  open,
  onOpenChange,
  buildingId,
  floor,
  onSubmit,
  isLoading,
}: ModalFloorProps) => {
  const isEdit = !!floor;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateFloorRequest>({
    defaultValues: {
      buildingId,
      level: 1,
      description: "",
    },
  });

  const wasEditRef = useRef(false);

  useEffect(() => {
    if (floor) {
      reset({
        buildingId: floor.buildingId,
        level: floor.level,
        description: floor.description || "",
      });
      wasEditRef.current = true;
    } else if (wasEditRef.current) {
      // Chỉ reset khi vừa thoát edit; create mode giữ nguyên bản nháp
      wasEditRef.current = false;
      reset({
        buildingId: buildingId,
        level: 1,
        description: "",
      });
    }
  }, [floor, buildingId, reset, open]);

  const handleFormSubmit = async (data: CreateFloorRequest) => {
    const payload = isEdit 
      ? {
          level: data.level,
          description: data.description,
        }
      : {
          ...data,
          buildingId: buildingId,
        };
    
    const ok = await onSubmit(payload);
    if (ok === true && !isEdit) {
      reset({ buildingId: buildingId, level: 1, description: "" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Cập nhật Tầng" : "Thêm Tầng Mới"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="level">
              Tầng <span className="text-destructive">*</span>
            </Label>
            <Input
              id="level"
              type="number"
              placeholder="Ví dụ: 1, 2, 3..."
              {...register("level", {
                required: "Tầng là bắt buộc",
                valueAsNumber: true,
                min: {
                  value: -2,
                  message: "Tầng phải lớn hơn hoặc bằng -2",
                },
              })}
            />
            {errors.level && (
              <p className="text-sm text-destructive">{errors.level.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Mô tả</Label>
            <Textarea
              id="description"
              placeholder="Nhập mô tả cho tầng..."
              rows={3}
              {...register("description")}
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Hủy
          </Button>
          <Button
            type="button"
            onClick={handleSubmit(handleFormSubmit)}
            disabled={isLoading}
          >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isEdit ? "Cập nhật" : "Thêm mới"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};