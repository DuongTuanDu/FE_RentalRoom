import { useSelector } from "react-redux";
import config from "@/config/config";

/** Trang chủ tương ứng với từng role */
export const getHomePathByRole = (role?: string) => {
  switch (role) {
    case config.roleAdmin:
      return config.adminDashboardPath;
    case config.roleLandlord:
    case config.roleStaff:
      return config.landlordDashboardPath;
    default:
      return config.homePath;
  }
};

/**
 * Trạng thái đăng nhập dùng chung cho các guard.
 * accessToken không được persist (chỉ có sau khi bootstrapAuth/login thành công),
 * nên isLoggedIn = true nghĩa là phiên thực sự còn hiệu lực.
 */
export const useAuth = () => {
  const { accessToken, isAuthenticated, role } = useSelector(
    (state: any) => state.auth
  );

  const isLoggedIn = Boolean(isAuthenticated && accessToken);

  return {
    isLoggedIn,
    role: (role as string) || "",
    hasRole: (allowed: string | string[]) =>
      isLoggedIn && [allowed].flat().includes(role),
  };
};
