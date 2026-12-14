import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  Home,
  Users,
  ClipboardList,
  DollarSign,
  FileText,
  Settings,
  Wrench,
  UserCheck,
  Calendar,
  Bell,
  Layers,
  ListChecks,
  BedDouble,
  Newspaper,
  ScrollText,
  FileSignature,
  FileSpreadsheet,
  BellElectric,
  WashingMachine,
  ChevronRight,
  LogOut,
} from "lucide-react";
import { useSelector } from "react-redux";
import { performLogout } from "@/lib/auth-session";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarSubmenuPopover,
  useSubmenuPopoverGroup,
} from "./SidebarSubmenuPopover";
import LogoHeader from "./logo/LogoHeader";

const menuItems = [
  {
    title: "Tổng quan",
    icon: LayoutDashboard,
    path: "/landlord/dashboard",
    staffAccess: false,
  },
  {
    title: "Quản lý nhà trọ",
    icon: Building2,
    staffAccess: true,
    items: [
      {
        title: "Danh sách nhà trọ",
        path: "/landlord/buildings",
        staffAccess: true,
      },
      {
        title: "Quản lý tầng",
        path: "/landlord/floors",
        staffAccess: true,
      },
      {
        title: "Quản lý phòng",
        path: "/landlord/rooms",
        staffAccess: true,
      },
      {
        title: "Quản lý nhân viên",
        path: "/landlord/staff-management",
        staffAccess: false,
      },
    ],
  },
  {
    title: "Dịch vụ & Tiện ích",
    icon: Wrench,
    staffAccess: true,
    items: [
      {
        title: "Dịch vụ tòa nhà",
        path: "/landlord/building-services",
        staffAccess: true,
      },
      {
        title: "Quản lý điện nước",
        path: "/landlord/utilities",
        staffAccess: true,
      },
      {
        title: "Thiết bị giặt sấy",
        path: "/landlord/laundry-devices",
        staffAccess: true,
      },
      {
        title: "Yêu cầu sửa chữa",
        path: "/landlord/maintenance",
        staffAccess: true,
      },
      {
        title: "Quản lý quy định tòa",
        path: "/landlord/regulations",
        staffAccess: true,
      },
    ],
  },
  {
    title: "Quản lý nội thất",
    icon: Layers,
    staffAccess: true,
    items: [
      {
        title: "Danh mục nội thất",
        path: "/landlord/furnitures",
        staffAccess: true,
      },
      {
        title: "Quản lý theo tòa nhà",
        path: "/landlord/building-furniture",
        staffAccess: true,
      },
      {
        title: "Quản lý theo phòng",
        path: "/landlord/room-furniture",
        staffAccess: true,
      },
    ],
  },
  {
    title: "Quản lý lịch xem phòng",
    icon: Calendar,
    staffAccess: true,
    items: [
      {
        title: "Lịch xem phòng",
        path: "/landlord/appointment-management",
        staffAccess: true,
      },
      {
        title: "Cài đặt lịch",
        path: "/landlord/availability-management",
        staffAccess: true,
      },
    ],
  },
  {
    title: "Quản lý hợp đồng",
    icon: ScrollText,
    staffAccess: true,
    items: [
      {
        title: "Quản lý điều khoản",
        path: "/landlord/terms",
        staffAccess: true,
      },
      {
        title: "Mẫu hợp đồng",
        path: "/landlord/contracts-template",
        staffAccess: true,
      },
      {
        title: "Yêu cầu tạo hợp đồng",
        path: "/landlord/contact-management",
        staffAccess: true,
      },
      {
        title: "Quản lý hợp đồng",
        path: "/landlord/contracts",
        staffAccess: true,
      },
    ],
  },
  {
    title: "Tài chính",
    icon: DollarSign,
    staffAccess: true,
    items: [
      {
        title: "Hóa đơn",
        path: "/landlord/invoices",
        staffAccess: true,
      },
      {
        title: "Thu chi",
        path: "/landlord/revenues",
        staffAccess: true,
      },
    ],
  },
  {
    title: "Gói dịch vụ",
    icon: Layers,
    staffAccess: false,
    items: [
      {
        title: "Các gói dịch vụ",
        path: "/landlord/package-services",
        staffAccess: false,
      },
      {
        title: "Lịch sử gói dịch vụ",
        path: "/landlord/history-subscription",
        staffAccess: false,
      },
    ],
  },
  {
    title: "Quản lý bài viết",
    icon: Newspaper,
    path: "/landlord/posts",
    staffAccess: true,
  },
  {
    title: "Thông báo",
    icon: Bell,
    path: "/landlord/notifications",
    staffAccess: true,
  },
  {
    title: "Cài đặt",
    icon: Settings,
    path: "/landlord/settings",
    staffAccess: true,
  },
];

const AppSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const authState = useSelector((state: any) => state.auth);
  const submenuPopovers = useSubmenuPopoverGroup();

  const isStaff =
    authState.userInfo?.role === "staff" ||
    authState.userInfo?.userType === "staff" ||
    authState.role === "staff";

  const adminInfo = {
    name: authState.userInfo?.name || (isStaff ? "Nhân viên" : "Chủ trọ"),
    email: authState.userInfo?.email || "landlord@phongtro.com",
    avatar:
      authState.userInfo?.avatar || "https://avatar.iran.liara.run/public/41",
    role: isStaff ? "Nhân viên" : "Chủ trọ",
  };

  const handleLogout = () => {
    void performLogout();
  };

  const handleNavigation = (path: string) => {
    navigate(path);
  };

  const isActivePath = (path: string) => {
    if (!location.pathname) return false;
    return (
      location.pathname === path || location.pathname.startsWith(`${path}/`)
    );
  };

  const filterMenuItems = (items: any[]) => {
    return items
      .filter((item) => {
        if (!isStaff) return true;

        if (item.items) {
          const filteredSubItems = item.items.filter(
            (subItem: any) => subItem.staffAccess
          );
          return item.staffAccess && filteredSubItems.length > 0;
        }

        return item.staffAccess;
      })
      .map((item) => {
        if (item.items && isStaff) {
          return {
            ...item,
            items: item.items.filter((subItem: any) => subItem.staffAccess),
          };
        }
        return item;
      });
  };

  const filteredMenuItems = filterMenuItems(menuItems);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-16 justify-center border-b group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-1 group-data-[collapsible=icon]:py-0">
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex h-full items-center px-1 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
              <LogoHeader isScrolled={true} tone="manage" />
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup className="group-data-[collapsible=icon]:items-center">
          <SidebarGroupContent>
            <SidebarMenu className="group-data-[collapsible=icon]:items-center">
              {filteredMenuItems.map((item) => {
                const Icon = item.icon;

                if (item.items) {
                  const itemKey = item.title;

                  return (
                    <Collapsible
                      key={item.title}
                      defaultOpen
                      className="group/collapsible"
                    >
                      <SidebarMenuItem className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
                        <SidebarSubmenuPopover
                          group={submenuPopovers}
                          itemKey={itemKey}
                          title={item.title}
                          icon={Icon}
                          items={item.items}
                          isActivePath={isActivePath}
                          onNavigate={handleNavigation}
                        />

                        <div className="sb-group-wrap">
                          <CollapsibleTrigger asChild>
                            <SidebarMenuButton className="cursor-pointer">
                              <Icon className="h-4 w-4" />
                              <span className="sb-label">{item.title}</span>
                              <ChevronRight className="ml-auto h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-90" />
                            </SidebarMenuButton>
                          </CollapsibleTrigger>
                        </div>
                        <CollapsibleContent>
                          <SidebarMenuSub>
                            {item.items.map((subItem: any) => {
                              return (
                                <SidebarMenuSubItem key={subItem.title}>
                                  <SidebarMenuSubButton
                                    onClick={() =>
                                      handleNavigation(subItem.path)
                                    }
                                    isActive={isActivePath(subItem.path)}
                                    className={`cursor-pointer ${
                                      isActivePath(subItem.path)
                                        ? "font-bold text-primary"
                                        : ""
                                    }`}
                                  >
                                    <span>{subItem.title}</span>
                                  </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                              );
                            })}
                          </SidebarMenuSub>
                        </CollapsibleContent>
                      </SidebarMenuItem>
                    </Collapsible>
                  );
                }

                return (
                  <SidebarMenuItem
                    key={item.title}
                    className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center"
                  >
                    <SidebarMenuButton
                      onClick={() => handleNavigation(item.path)}
                      isActive={isActivePath(item.path)}
                      tooltip={item.title}
                      className="cursor-pointer group-data-[collapsible=icon]:w-8! group-data-[collapsible=icon]:justify-center! group-data-[collapsible=icon]:mx-auto!"
                    >
                      <Icon className="h-4 w-4" />
                      <span className="sb-label">
                        {item.title}
                      </span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu className="group-data-[collapsible=icon]:items-center">
          <SidebarMenuItem className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size="lg"
                  tooltip={adminInfo.name}
                  className="group-data-[collapsible=icon]:w-8! group-data-[collapsible=icon]:justify-center! group-data-[collapsible=icon]:mx-auto!"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={adminInfo.avatar} alt={adminInfo.name} />
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white">
                      {adminInfo.name
                        .split(" ")
                        .map((n: string) => n[0])
                        .join("")
                        .toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col gap-0.5 leading-none text-left sb-label">
                    <span className="font-semibold text-sm">
                      {adminInfo.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {adminInfo.role}
                    </span>
                  </div>
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                side="top"
                className="w-56 bg-popover"
                align="end"
              >
                <DropdownMenuLabel>
                  <div className="flex flex-col gap-1">
                    <span className="font-medium">{adminInfo.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {adminInfo.email}
                    </span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate("/landlord/profile")}>
                  <UserCheck className="mr-2 h-4 w-4" />
                  <span>Hồ sơ</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => navigate("/landlord/settings")}
                >
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Cài đặt</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="text-red-600 focus:text-red-600"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Đăng xuất</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
};

export default AppSidebar;
