import { useState } from "react";
import {
  HelpCircle,
  ChevronUp,
  ChevronDown,
  Package,
  Plus,
  Edit,
  Trash2,
  Clock,
  Users,
  Tag,
  Power,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";

export const ServicePackageActionsGuide = () => {
  const [isOpen, setIsOpen] = useState(false);

  const actions = [
    {
      icon: Plus,
      iconBg: "bg-green-100 dark:bg-green-900/40",
      iconColor: "text-green-600 dark:text-green-400",
      title: "Thêm gói dịch vụ mới",
      description:
        "Tạo các gói dịch vụ mới cho chủ nhà đăng ký sử dụng. Thiết lập giá, thời hạn và giới hạn số lượng phòng.",
      availableWhen: "Luôn có sẵn",
    },
    {
      icon: Edit,
      iconBg: "bg-amber-100 dark:bg-amber-900/40",
      iconColor: "text-amber-600 dark:text-amber-400",
      title: "Chỉnh sửa gói",
      description:
        "Cập nhật thông tin gói dịch vụ như tên, giá tiền, mô tả hoặc các giới hạn.",
      availableWhen: "Tại mỗi thẻ gói dịch vụ",
    },
    {
      icon: Trash2,
      iconBg: "bg-red-100 dark:bg-red-900/40",
      iconColor: "text-red-600 dark:text-red-400",
      title: "Xóa gói dịch vụ",
      description:
        "Xóa gói dịch vụ khỏi hệ thống. Lưu ý: Cần kiểm tra xem có người dùng đang sử dụng gói này không.",
      availableWhen: "Tại mỗi thẻ gói dịch vụ",
    },
    {
      icon: Tag,
      iconBg: "bg-emerald-100 dark:bg-emerald-900/40",
      iconColor: "text-emerald-600 dark:text-emerald-400",
      title: "Loại gói",
      description:
        "Gói Trả phí phải có giá lớn hơn 0. Gói Dùng thử luôn miễn phí, mỗi chủ trọ chỉ dùng một lần. Không đổi được loại gói khi gói đã có lượt đăng ký.",
      availableWhen: "Khi tạo hoặc sửa gói",
    },
    {
      icon: Power,
      iconBg: "bg-slate-100 dark:bg-slate-800/60",
      iconColor: "text-slate-600 dark:text-slate-300",
      title: "Bật / Tắt gói",
      description:
        "Gói đã tắt sẽ không hiển thị cho chủ trọ, người đang dùng vẫn giữ nguyên. Chỉ một gói dùng thử được bật cùng lúc: muốn đổi gói dùng thử thì tắt gói cũ rồi bật gói mới.",
      availableWhen: "Tại mỗi thẻ gói dịch vụ",
    },
    {
      icon: Clock,
      iconBg: "bg-blue-100 dark:bg-blue-900/40",
      iconColor: "text-blue-600 dark:text-blue-400",
      title: "Thời hạn sử dụng",
      description:
        "Thiết lập số ngày sử dụng cho mỗi gói (ví dụ: 30 ngày, 365 ngày). Sửa thời hạn chỉ áp dụng cho lượt đăng ký mới.",
      availableWhen: "Khi tạo hoặc sửa gói",
    },
    {
      icon: Users,
      iconBg: "bg-purple-100 dark:bg-purple-900/40",
      iconColor: "text-purple-600 dark:text-purple-400",
      title: "Giới hạn phòng",
      description:
        "Quy định số lượng phòng tối đa mà chủ nhà có thể quản lý với gói dịch vụ này. Sửa số phòng áp dụng ngay cho người đang dùng gói.",
      availableWhen: "Khi tạo hoặc sửa gói",
    },
  ];

  return (
    <Card className="border-blue-200 bg-blue-50/50 dark:border-blue-900/60 dark:bg-blue-950/30 mb-6">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/40 rounded-lg">
                <HelpCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <CardTitle className="text-lg">
                  Hướng dẫn quản lý gói dịch vụ
                </CardTitle>
                <CardDescription>
                  Tìm hiểu cách tạo và quản lý các gói dịch vụ cho hệ thống
                </CardDescription>
              </div>
            </div>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                {isOpen ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </Button>
            </CollapsibleTrigger>
          </div>
        </CardHeader>
        <CollapsibleContent>
          <CardContent className="pt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {actions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <div
                    key={index}
                    className="p-4 rounded-lg border bg-white dark:bg-slate-900/60 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`p-2 rounded-lg ${action.iconBg} ${action.iconColor}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 space-y-2">
                        <h4 className="font-semibold text-sm">
                          {action.title}
                        </h4>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {action.description}
                        </p>
                        <div className="pt-2 border-t">
                          <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                            Có sẵn khi:
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {action.availableWhen}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
};
