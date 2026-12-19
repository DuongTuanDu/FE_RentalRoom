import { useCallback, useEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { SidebarMenuButton } from "@/components/ui/sidebar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const OPEN_DELAY = 80;
const CLOSE_DELAY = 180;

export interface SubmenuPopoverGroup {
  openKey: string | null;
  hoverEnter: (key: string) => void;
  hoverLeave: (key: string) => void;
  keepOpen: () => void;
  open: (key: string, byKeyboard?: boolean) => void;
  close: (key: string) => void;
  isKeyboard: () => boolean;
}

/**
 * Quản lý popover submenu của sidebar thu gọn: tại một thời điểm chỉ một popover mở.
 * Mở khi hover trễ 80ms; đóng trễ 180ms để chuột kịp di từ icon sang popover.
 * Đang mở popover khác thì rê sang icon mới sẽ chuyển ngay, không chờ.
 */
export function useSubmenuPopoverGroup(): SubmenuPopoverGroup {
  const [openKey, setOpenKey] = useState<string | null>(null);
  const openKeyRef = useRef<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const keyboardRef = useRef(false);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== undefined) {
      clearTimeout(timerRef.current);
      timerRef.current = undefined;
    }
  }, []);

  const commit = useCallback((key: string | null) => {
    openKeyRef.current = key;
    setOpenKey(key);
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  const hoverEnter = useCallback(
    (key: string) => {
      clearTimer();
      if (openKeyRef.current === key) return;
      if (openKeyRef.current !== null) {
        keyboardRef.current = false;
        commit(key);
        return;
      }
      timerRef.current = setTimeout(() => {
        keyboardRef.current = false;
        commit(key);
      }, OPEN_DELAY);
    },
    [clearTimer, commit]
  );

  const hoverLeave = useCallback(
    (key: string) => {
      clearTimer();
      if (keyboardRef.current) return;
      timerRef.current = setTimeout(() => {
        if (openKeyRef.current === key) commit(null);
      }, CLOSE_DELAY);
    },
    [clearTimer, commit]
  );

  const open = useCallback(
    (key: string, byKeyboard = false) => {
      clearTimer();
      keyboardRef.current = byKeyboard;
      commit(key);
    },
    [clearTimer, commit]
  );

  const close = useCallback(
    (key: string) => {
      clearTimer();
      if (openKeyRef.current === key) commit(null);
    },
    [clearTimer, commit]
  );

  return {
    openKey,
    hoverEnter,
    hoverLeave,
    keepOpen: clearTimer,
    open,
    close,
    isKeyboard: () => keyboardRef.current,
  };
}

interface SubmenuItem {
  title: string;
  path: string;
}

interface SidebarSubmenuPopoverProps {
  group: SubmenuPopoverGroup;
  itemKey: string;
  title: string;
  icon: LucideIcon;
  items: SubmenuItem[];
  isActivePath: (path: string) => boolean;
  onNavigate: (path: string) => void;
}

export function SidebarSubmenuPopover({
  group,
  itemKey,
  title,
  icon: Icon,
  items,
  isActivePath,
  onNavigate,
}: SidebarSubmenuPopoverProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);

  return (
    <Popover
      open={group.openKey === itemKey}
      onOpenChange={(open) => {
        if (!open) group.close(itemKey);
      }}
    >
      <PopoverTrigger asChild>
        <div
          className="hidden group-data-[collapsible=icon]:block sb-icon-only"
          onMouseEnter={() => group.hoverEnter(itemKey)}
          onMouseLeave={() => group.hoverLeave(itemKey)}
          onClick={(e) => {
            // Click/Enter/chạm luôn mở (không toggle đóng), để không xung đột với hover.
            // detail === 0 nghĩa là kích hoạt bằng bàn phím.
            e.preventDefault();
            group.open(itemKey, e.detail === 0);
          }}
        >
          <SidebarMenuButton
            ref={buttonRef}
            isActive={items.some((subItem) => isActivePath(subItem.path))}
            className="cursor-pointer group-data-[collapsible=icon]:w-8! group-data-[collapsible=icon]:justify-center! group-data-[collapsible=icon]:mx-auto!"
          >
            <Icon className="h-4 w-4" />
          </SidebarMenuButton>
        </div>
      </PopoverTrigger>
      <PopoverContent
        side="right"
        align="start"
        // before: vùng cầu nối trong suốt phủ khe sideOffset giữa icon và popover
        className="relative w-auto p-2 before:absolute before:inset-y-0 before:right-full before:w-2"
        onOpenAutoFocus={(e) => {
          if (!group.isKeyboard()) e.preventDefault();
        }}
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          if (group.isKeyboard()) buttonRef.current?.focus();
        }}
        onMouseEnter={group.keepOpen}
        onMouseLeave={() => group.hoverLeave(itemKey)}
      >
        <div className="flex flex-col gap-1">
          <div className="px-3 py-2 text-sm font-semibold border-b mb-1">
            {title}
          </div>
          <div className="flex flex-col gap-1 min-w-[200px]">
            {items.map((subItem) => (
              <button
                key={subItem.title}
                onClick={() => {
                  onNavigate(subItem.path);
                  group.close(itemKey);
                }}
                className={`w-full text-left px-3 py-2 rounded-md text-sm cursor-pointer transition-colors hover:bg-sidebar-accent ${
                  isActivePath(subItem.path)
                    ? "font-semibold bg-sidebar-accent text-sidebar-accent-foreground"
                    : ""
                }`}
              >
                {subItem.title}
              </button>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
