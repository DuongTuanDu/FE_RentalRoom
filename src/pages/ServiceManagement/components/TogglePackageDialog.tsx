import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AlertTriangle, Loader2, Power } from "lucide-react";
import type { IPackage } from "@/types/package-services";

interface TogglePackageDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  package: IPackage | null;
  onConfirm: () => void;
  isLoading?: boolean;
}

export const TogglePackageDialog = ({
  open,
  onOpenChange,
  package: pkg,
  onConfirm,
  isLoading = false,
}: TogglePackageDialogProps) => {
  if (!pkg) return null;

  const turningOff = pkg.isActive;
  const Icon = turningOff ? AlertTriangle : Power;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div
              className={
                turningOff
                  ? "p-2.5 bg-amber-100 dark:bg-amber-900/30 rounded-lg"
                  : "p-2.5 bg-green-100 dark:bg-green-900/30 rounded-lg"
              }
            >
              <Icon
                className={
                  turningOff
                    ? "w-5 h-5 text-amber-600 dark:text-amber-400"
                    : "w-5 h-5 text-green-600 dark:text-green-400"
                }
              />
            </div>
            <AlertDialogTitle className="text-xl font-bold">
              {turningOff ? "Xác nhận tắt gói dịch vụ" : "Xác nhận bật gói dịch vụ"}
            </AlertDialogTitle>
          </div>
          <AlertDialogDescription className="text-base space-y-3 pt-2">
            <p>
              Bạn có chắc chắn muốn {turningOff ? "tắt" : "bật"} gói dịch vụ{" "}
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                "{pkg.name}"
              </span>
              ?
            </p>
            {turningOff ? (
              <p className="text-amber-700 dark:text-amber-400 font-medium">
                Khi tắt, chủ trọ sẽ không thể đăng ký gói này nữa
                {pkg.subscriptionCount
                  ? ` (hiện có ${pkg.subscriptionCount} lượt đăng ký)`
                  : ""}
                .
              </p>
            ) : (
              <p>Sau khi bật, chủ trọ có thể đăng ký gói này trở lại.</p>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>Hủy</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              onConfirm();
            }}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 animate-spin mr-2" />
                Đang xử lý...
              </>
            ) : turningOff ? (
              "Tắt gói"
            ) : (
              "Bật gói"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
