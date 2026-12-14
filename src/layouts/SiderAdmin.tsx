import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Settings,
  Wrench,
  UserCheck,
  Package,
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
    path: "/admin/dashboard",
  },
  {
    title: "Tài khoản",
    icon: Users,
    items: [
      {
        title: "Danh sách tài khoản",
        icon: UserCheck,
        path: "/admin/account-management",
      },
    ],
  },
  {
    title: "Dịch vụ & Tiện ích",
    icon: Wrench,
    items: [
      {
        title: "Gói dịch vụ",
        icon: Package,
        path: "/admin/package-services",
      },
    ],
  },
];

const AppSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const authState = useSelector((state: any) => state.auth);
  const submenuPopovers = useSubmenuPopoverGroup();

  const adminInfo = {
    name:
      authState.user?.name || authState.accessToken ? "Quản trị viên" : "Khách",
    email: authState.user?.email || "admin@phongtro.com",
    avatar: authState.user?.avatar || "/default-avatar.png",
    role: "Admin",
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
              {menuItems.map((item) => {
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
                            {item.items.map((subItem) => {
                              const SubIcon = subItem.icon;
                              return (
                                <SidebarMenuSubItem key={subItem.title}>
                                  <SidebarMenuSubButton
                                    onClick={() =>
                                      handleNavigation(subItem.path)
                                    }
                                    isActive={isActivePath(subItem.path)}
                                    className="cursor-pointer"
                                  >
                                    <SubIcon className="h-4 w-4" />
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
                      onClick={() => handleNavigation(item.path!)}
                      isActive={isActivePath(item.path!)}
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
                        .map((n) => n[0])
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
                <DropdownMenuItem onClick={() => navigate("/admin/profile")}>
                  <UserCheck className="mr-2 h-4 w-4" />
                  <span>Hồ sơ</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/admin/settings")}>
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
