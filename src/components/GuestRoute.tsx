import { Navigate, Outlet } from "react-router-dom";
import { getHomePathByRole, useAuth } from "@/hooks/useAuth";

const GuestRoute = () => {
  const { isLoggedIn, role } = useAuth();

  if (isLoggedIn) {
    return <Navigate to={getHomePathByRole(role)} replace />;
  }

  return <Outlet />;
};

export default GuestRoute;
