import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQuery } from "@/lib/api-client";

export interface IOverviewStats {
  buildingId: string;
  buildingName: string;
  totalPeople: number;
  totalRoomsAvailable: number;
  totalRoomsRented: number;
  activeContracts: number;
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
  }),
});

export const {
  useGetOverviewQuery,
  useGetActivityQuery,
  useGetSetupProgressQuery,
} = dashboardApi;
