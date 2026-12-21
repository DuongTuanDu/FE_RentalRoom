import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQuery } from "@/lib/api-client";

export interface IOverviewStats {
  buildingId: string;
  buildingName: string;
  totalPeople: number;
  totalRooms: number;
  totalRoomsAvailable: number;
  totalRoomsRented: number;
  activeContracts: number;
  /** Tổng giá thuê/tháng của các phòng đang trống */
  vacantRentLoss: number;
  /** Số ngày trống lâu nhất trong các phòng đang trống */
  longestVacantDays: number;
  /** Hợp đồng hiệu lực hết hạn trong 30 ngày tới */
  expiringContracts30: number;
  /** Yêu cầu gia hạn đang chờ duyệt */
  pendingRenewals: number;
}

export interface IActivityStats {
  range: {
    start: string;
    end: string;
    month: string | null;
  };
  labels: string[];
  series: {
    postsActive: number[];
    contactsActive: number[];
  };
}

export interface IOverviewResponse {
  success: boolean;
  data: IOverviewStats[];
}

export interface IActivityResponse {
  success: boolean;
  data: IActivityStats;
}

export type SetupItemKey =
  | "building"
  | "floors"
  | "rooms"
  | "utilityPrices"
  | "services"
  | "furniture"
  | "posts"
  | "contractTemplate"
  | "terms"
  | "regulations";

export interface ISetupProgress {
  hasBuilding: boolean;
  building: { _id: string; name: string } | null;
  items: Record<SetupItemKey, boolean>;
}

export interface ISetupProgressResponse {
  success: boolean;
  data: ISetupProgress;
}

export interface IFinanceBuilding {
  buildingId: string;
  buildingName: string;
  /** Tổng tiền hóa đơn đúng kỳ của tháng (bỏ nháp, hủy, bị thay thế) */
  receivable: number;
  /** Đã thu trên các hóa đơn đó */
  collected: number;
  /** Công nợ quá hạn, mọi kỳ */
  overdueAmount: number;
  overdueCount: number;
  transferPendingCount: number;
  /** Doanh thu / chi phí theo sổ thu chi trong tháng và tháng trước */
  revenue: number;
  expense: number;
  prevRevenue: number;
  prevExpense: number;
}

export interface IFinanceResponse {
  success: boolean;
  data: {
    month: { year: number; month: number };
    buildings: IFinanceBuilding[];
  };
}

export interface IRevenueTrendResponse {
  success: boolean;
  data: {
    year: number;
    revenueFromInvoices: number[];
    revenueOther: number[];
    expense: number[];
  };
}

export interface ITodoCounts {
  overdueInvoices: number;
  transferPendingInvoices: number;
  missingUtilityReadings: number;
  draftInvoices: number;
  openMaintenance: number;
  pendingContacts: number;
  upcomingBookings: number;
}

export interface ITodosResponse {
  success: boolean;
  data: ITodoCounts;
}

export type ContractRequestStatus =
  | "none"
  | "renewal_pending"
  | "termination_pending";

export interface IExpiringContract {
  contractId: string;
  roomNumber: string;
  buildingName: string;
  tenantName: string;
  endDate: string;
  requestStatus: ContractRequestStatus;
}

export interface IExpiringContractsResponse {
  success: boolean;
  data: IExpiringContract[];
}

export interface IUtilityTrendResponse {
  success: boolean;
  data: {
    year: number;
    electricity: number[];
    water: number[];
    month: { year: number; month: number };
    averageElectricity: number;
    highUsageRooms: { roomNumber: string; eConsumption: number; ratio: number }[];
  };
}

type BuildingMonthParams = { buildingId?: string; month?: string };
type BuildingYearParams = { buildingId?: string; year?: number };

export const dashboardApi = createApi({
  reducerPath: "dashboardApi",
  baseQuery: async (args) => {
    const { url, method, data, params, config } = args as any;
    return baseQuery({ url, method, data, params, config });
  },
  endpoints: (builder) => ({
    getOverview: builder.query<IOverviewResponse, { buildingId?: string }>({
      query: (params) => ({
        url: "/landlords/dashboard/overview",
        method: "GET",
        params,
      }),
    }),
    getActivity: builder.query<
      IActivityResponse,
      { buildingId?: string; month?: string }
    >({
      query: (params) => ({
        url: "/landlords/dashboard/activity",
        method: "GET",
        params,
      }),
    }),
    /** Tiến độ checklist thiết lập của 1 tòa (không truyền buildingId = tòa tạo sớm nhất) */
    getSetupProgress: builder.query<
      ISetupProgressResponse,
      { buildingId?: string }
    >({
      query: (params) => ({
        url: "/landlords/dashboard/setup-progress",
        method: "GET",
        params,
      }),
    }),
    getFinance: builder.query<IFinanceResponse, BuildingMonthParams>({
      query: (params) => ({
        url: "/landlords/dashboard/finance",
        method: "GET",
        params,
      }),
    }),
    getRevenueTrend: builder.query<IRevenueTrendResponse, BuildingYearParams>({
      query: (params) => ({
        url: "/landlords/dashboard/revenue-trend",
        method: "GET",
        params,
      }),
    }),
    getTodos: builder.query<ITodosResponse, BuildingMonthParams>({
      query: (params) => ({
        url: "/landlords/dashboard/todos",
        method: "GET",
        params,
      }),
    }),
    getExpiringContracts: builder.query<
      IExpiringContractsResponse,
      { buildingId?: string; days?: number }
    >({
      query: (params) => ({
        url: "/landlords/dashboard/expiring-contracts",
        method: "GET",
        params,
      }),
    }),
    getUtilityTrend: builder.query<
      IUtilityTrendResponse,
      BuildingYearParams & { month?: string }
    >({
      query: (params) => ({
        url: "/landlords/dashboard/utility-trend",
        method: "GET",
        params,
      }),
    }),
  }),
});

export const {
  useGetOverviewQuery,
  useGetActivityQuery,
  useGetSetupProgressQuery,
  useGetFinanceQuery,
  useGetRevenueTrendQuery,
  useGetTodosQuery,
  useGetExpiringContractsQuery,
  useGetUtilityTrendQuery,
} = dashboardApi;
