import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useEffect, useRef } from "react";
import {
  Dialog,
  DialogContent,

  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Package, Loader2, AlertTriangle, Info } from "lucide-react";
import type { IPackage } from "@/types/package-services";
import type { CreatePackageRequest } from "@/services/package-services/package-services.service";

const packageSchema = z
  .object({
  type: z.enum(["paid", "trial"]),
  name: z
    .string()
    .min(1, "Tên gói dịch vụ không được để trống")
    .max(100, "Tên gói không được quá 100 ký tự"),
  price: z.coerce
    .number()
    .min(0, "Giá phải lớn hơn hoặc bằng 0")
    .max(1000000000, "Giá không hợp lệ"),
  durationDays: z.coerce
    .number()
    .min(1, "Thời hạn phải ít nhất 1 ngày")
    .max(365, "Thời hạn tối đa 365 ngày"),
  roomLimit: z.coerce
    .number()
    .min(1, "Số phòng tối thiểu là 1")
    .max(10000, "Số phòng tối đa là 10000"),
  description: z.string().optional(),
  })
  .superRefine((values, ctx) => {
    // Gói trả phí phải có giá > 0 (BE cũng chặn: PAID_PRICE_REQUIRED).
    if (values.type === "paid" && !(values.price > 0)) {
      ctx.addIssue({
        code: "custom",
        path: ["price"],
        message: "Gói trả phí phải có giá lớn hơn 0",
      });
    }
  });

type PackageFormValues = z.infer<typeof packageSchema>;

const getDefaultForm = (): PackageFormValues => ({
  type: "paid",
  name: "",
  price: 0,
  durationDays: 30,
  roomLimit: 10,
  description: "",
});

interface ModalPackageProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  package?: IPackage | null;
  onSubmit: (data: CreatePackageRequest) => Promise<boolean | void>;
  isLoading?: boolean;
}

export const ModalPackage = ({
  open,
  onOpenChange,
  package: pkg,
  onSubmit,
  isLoading = false,
}: ModalPackageProps) => {
  const isEditMode = !!pkg;
  // Gói đã có lượt đăng ký: không đổi được loại gói (BE trả 409 PACKAGE_TYPE_LOCKED).
  const subscriptionCount = pkg?.subscriptionCount ?? 0;
  const isTypeLocked = isEditMode && subscriptionCount > 0;

  const form = useForm<PackageFormValues>({
    resolver: zodResolver(packageSchema) as any,
    defaultValues: getDefaultForm(),
  });

  const wasEditing = useRef(false);

  // Edit: đổ dữ liệu theo gói. Chuyển từ edit sang tạo mới: về form trống.
  // Tạo mới: giữ nguyên nội dung đang nhập khi đóng/mở lại.
  useEffect(() => {
    if (pkg) {
      wasEditing.current = true;
      if (open) {
        form.reset({
          type: pkg.type === "trial" ? "trial" : "paid",
          name: pkg.name,
          price: pkg.price,
          durationDays: pkg.durationDays,
          roomLimit: pkg.roomLimit,
          description: pkg.description || "",
        });
      }
    } else if (wasEditing.current) {
      wasEditing.current = false;
      form.reset(getDefaultForm());
    }
  }, [open, pkg, form]);

  const selectedType = form.watch("type");
  const isTrial = selectedType === "trial";

  const handleSubmit = async (data: PackageFormValues) => {
    const payload: CreatePackageRequest = {
      ...data,
      price: data.type === "trial" ? 0 : data.price,
    };
    const ok = await onSubmit(payload);
    if (ok !== false) form.reset(getDefaultForm());
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
          {isEditMode ? "Cập nhật gói dịch vụ" : "Thêm gói dịch vụ mới"}
        </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-5"
          >
            {/* Package Info */}
            <div className="space-y-4 p-4 bg-secondary/50 rounded-lg border">
              <h3 className="text-sm font-semibold">Thông tin gói</h3>

              {isTypeLocked && (
                <div className="flex gap-2 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <div className="space-y-1">
                    <p className="font-medium">
                      Gói đang có {subscriptionCount} lượt đăng ký.
                    </p>
                    <p>
                      Thay đổi thời hạn và giá chỉ áp dụng cho lượt đăng ký
                      mới. Thay đổi số phòng áp dụng ngay cho người đang dùng
                      gói. Không thể đổi loại gói.
                    </p>
                  </div>
                </div>
              )}

              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Loại gói <span className="text-red-500">*</span>
                    </FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={(value) => {
                        field.onChange(value);
                        if (value === "trial") {
                          form.setValue("price", 0);
                          form.clearErrors("price");
                        }
                      }}
                      disabled={isLoading || isTypeLocked}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Chọn loại gói" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="paid">Trả phí</SelectItem>
                        <SelectItem value="trial">Dùng thử (miễn phí)</SelectItem>
                      </SelectContent>
                    </Select>
                    {isTrial && (
                      <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        Gói dùng thử luôn miễn phí. Mỗi chủ trọ chỉ dùng thử
                        một lần và hệ thống chỉ cho một gói dùng thử hoạt động
                        cùng lúc.
                      </p>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Tên gói dịch vụ <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="VD: Gói Cơ bản, Gói Premium..."
                        {...field}
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Giá (VNĐ) <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="500000"
                          {...field}
                          disabled={isLoading || isTrial}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="durationDays"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Thời hạn (ngày) <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="30"
                          {...field}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="roomLimit"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Số phòng <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="50"
                          {...field}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mô tả</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Mô tả chi tiết về gói dịch vụ (không bắt buộc)"
                        className="resize-none"
                        rows={4}
                        {...field}
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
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
              <Button type="submit" disabled={isLoading} className="gap-2">
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Đang xử lý...
                  </>
                ) : (
                  <>
                    <Package className="w-4 h-4" />
                    {isEditMode ? "Cập nhật" : "Thêm gói"}
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};