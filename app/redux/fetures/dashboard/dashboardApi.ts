import { apiSlice } from "../../api/apiSlice";
import { attributes, type ApiResponse } from "../../api/types";

export interface OverviewStat {
  value: number;
  trend: number[]; // last 12 months, oldest first
}

export interface DashboardOverview {
  timezone: string;
  months: string[];
  totalUsers: OverviewStat;
  totalApiRequests: OverviewStat;
  totalEarning: OverviewStat & { currency: string };
}

export type UsagePeriod = "yearly" | "monthly" | "weekly";

export interface UsagePoint {
  key: string; // "2026-12" or "2026-12-26"
  label: string;
  total: number;
  failed: number;
}

export interface ApiUsage {
  period: UsagePeriod;
  year: number | null;
  month: number | null;
  timezone: string;
  total: number;
  points: UsagePoint[];
}

export interface ApiUsageParams {
  period: UsagePeriod;
  year?: number;
  month?: number;
}

export interface Activity {
  id: string;
  provider: string;
  feature: string;
  label: string;
  status: string;
  userName: string | null;
  createdAt: string;
}

export const dashboardApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getOverview: builder.query<DashboardOverview, void>({
      query: () => "/admin/dashboard/overview",
      transformResponse: (res: ApiResponse<DashboardOverview>) => attributes(res),
      providesTags: ["Dashboard"],
    }),
    getApiUsage: builder.query<ApiUsage, ApiUsageParams>({
      query: (params) => ({ url: "/admin/dashboard/api-usage", params }),
      transformResponse: (res: ApiResponse<ApiUsage>) => attributes(res),
      providesTags: ["Dashboard"],
    }),
    getRecentActivity: builder.query<Activity[], number | void>({
      query: (limit) => ({ url: "/admin/dashboard/recent-activity", params: { limit: limit ?? 10 } }),
      transformResponse: (res: ApiResponse<{ activities: Activity[] }>) => attributes(res).activities,
      providesTags: ["Dashboard"],
    }),
  }),
});

export const { useGetOverviewQuery, useGetApiUsageQuery, useGetRecentActivityQuery } = dashboardApi;
