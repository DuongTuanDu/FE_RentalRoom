import type { ReactElement } from "react";
import { Route } from "react-router-dom";
import config from "@/config/config";

import adminRoutes from "./admin.route";
import LayoutAdmin from "@/layouts/LayoutAdmin";
import LayoutLandlord from "@/layouts/LayoutLandlord";
import landlordRoutes from "./landlord.route";
import residentRoute from "./resident.route";
import LayoutUser from "@/layouts/LayoutUser";
import RequireRole from "@/components/RequireRole";

const routes = (
  <>
    <Route element={<RequireRole allowedRoles="resident" />}>
      <Route element={<LayoutUser />}>{residentRoute}</Route>
    </Route>
    <Route path="admin" element={<RequireRole allowedRoles={config.roleAdmin} />}>
      <Route element={<LayoutAdmin />}>{adminRoutes}</Route>
    </Route>
    <Route
      path="landlord"
      element={
        <RequireRole allowedRoles={[config.roleLandlord, config.roleStaff]} />
      }
    >
      <Route element={<LayoutLandlord />}>{landlordRoutes}</Route>
    </Route>
  </>
) as ReactElement;

export default routes;
