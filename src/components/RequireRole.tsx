import { Navigate, Outlet, useLocation } from "react-router-dom";
import config from "@/config/config";
import { getHomePathByRole, useAuth } from "@/hooks/useAuth";

interface RequireRoleProps {
  allowedRoles: string | string[];
}

/**
 * Chặn route theo đăng nhập + role.
 * - Chưa đăng nhập: về trang login (nhớ trang đang vào)
 * - Sai role: về trang chủ của role hiện tại
 */
const RequireRole = ({ allowedRoles }: RequireRoleProps) => {
  const location = useLocation();
  const { isLoggedIn, role, hasRole } = useAuth();

  if (!isLoggedIn) {
    return <Navigate to={config.loginPath} state={{ from: location }} replace />;
  }

  if (!hasRole(allowedRoles)) {
    return <Navigate to={getHomePathByRole(role)} replace />;
  }

  return <Outlet />;
};

export default RequireRole;
