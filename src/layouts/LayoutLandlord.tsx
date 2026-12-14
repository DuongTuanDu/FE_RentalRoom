import { Outlet, useNavigate } from "react-router-dom";
import { Moon, Sparkles, Sun } from "lucide-react";
import { useManageTheme } from "@/hooks/useManageTheme";
import { Button } from "@/components/ui/button";
import {
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar";
import AppSidebar from "./SiderLandlord";
import NotificationDropdown from "./NotificationDropdown";

export default function LayoutLandlord() {
  const navigate = useNavigate();
  const { isDark, toggle } = useManageTheme();

  const handlePackageServiceClick = () => {
    navigate("/landlord/package-services");
  };

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <SidebarInset className="flex flex-col flex-1">
          {/* Header */}
          <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-4 border-b bg-background/70 px-4 backdrop-blur-md">
            <SidebarTrigger className="-ml-1" />
            <div className="flex-1 flex items-center gap-4"></div>

            {/* Package Service Button */}
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={toggle}
                aria-label={isDark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"}
                title={isDark ? "Giao diện sáng" : "Giao diện tối"}
              >
                {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </Button>
              <NotificationDropdown />
              <Button
                onClick={handlePackageServiceClick}
                className="mr-3 bg-gradient-to-r from-[hsl(var(--peach))] to-[hsl(var(--peach-deep))] hover:brightness-95 text-[#1F2A44] shadow-md shadow-[hsl(var(--peach-deep)/0.35)] hover:shadow-lg transition-all duration-300 transform hover:scale-105"
                size="sm"
              >
                <Sparkles className="h-3 w-3 mr-1" />
                <span className="font-medium">Gói Dịch Vụ</span>
              </Button>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 overflow-y-auto p-4 md:p-6">
            <div className="mx-auto max-w-7xl">
              <Outlet />
            </div>
          </main>

          {/* Footer */}
          <footer className="border-t bg-muted/40 py-4 px-4 md:px-6">
            <div className="text-center text-sm text-muted-foreground">
              <strong>Rental Room Landlord</strong> © {new Date().getFullYear()}{" "}
              Created with <span className="text-red-500">❤️</span>
            </div>
          </footer>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
