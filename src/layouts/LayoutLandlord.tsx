import { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { Lightbulb, Moon, Sparkles, Sun } from "lucide-react";
import OnboardingModal, {
  ONBOARDING_HIDE_KEY,
} from "@/components/onboarding/OnboardingModal";
import { useManageTheme } from "@/hooks/useManageTheme";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar";
import AppSidebar from "./SiderLandlord";
import NotificationDropdown from "./NotificationDropdown";

const ONBOARDING_SESSION_KEY = "rental_onboarding_shown";

export default function LayoutLandlord() {
  const navigate = useNavigate();
  const { isDark, toggle } = useManageTheme();
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  // Tự mở hướng dẫn 1 lần mỗi phiên, trừ khi người dùng đã chọn "Không hiển thị lại"
  useEffect(() => {
    try {
      if (
        localStorage.getItem(ONBOARDING_HIDE_KEY) === "true" ||
        sessionStorage.getItem(ONBOARDING_SESSION_KEY) === "true"
      )
        return;
      sessionStorage.setItem(ONBOARDING_SESSION_KEY, "true");
      setOnboardingOpen(true);
    } catch {
      // storage bị chặn: không tự mở
    }
  }, []);

  const handlePackageServiceClick = () => {
    navigate("/landlord/package-services");
  };

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <SidebarInset className="flex flex-col flex-1 min-w-0">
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
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setOnboardingOpen(true)}
                    aria-label="Xem hướng dẫn sử dụng"
                  >
                    <Lightbulb className="h-4 w-4 text-[hsl(var(--peach-deep))]" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Xem hướng dẫn sử dụng</TooltipContent>
              </Tooltip>
              <NotificationDropdown isScrolled={false} />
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
            <div className="mx-auto">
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
      <OnboardingModal open={onboardingOpen} onOpenChange={setOnboardingOpen} />
    </SidebarProvider>
  );
}
