import { apiSlice } from "../../api/apiSlice";
import { attributes, type ApiResponse } from "../../api/types";

export interface FreePlan {
  id: "free";
  name: string;
  trialDays: number;
}

export interface MonthlyPlan {
  id: "monthly";
  name: string;
  priceUsd: number;
  period: string;
}

export interface YearlyPlan {
  id: "yearly";
  name: string;
  priceUsd: number;
  period: string;
  savePercent: number;
  monthlyEquivalentUsd: number;
}

export type Plan = FreePlan | MonthlyPlan | YearlyPlan;

export interface Wallet {
  currency: string;
  totalEarning: number;
  lastMonthEarning: number;
  thisMonthEarning: number;
  plans: Plan[];
  note: string;
}

export interface UpdatePlansBody {
  trialDays?: number; // 0 - 30
  monthlyPriceUsd?: number; // 0.5 - 1000
  yearlyPriceUsd?: number; // 0.5 - 10000
}

export const walletApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getWallet: builder.query<Wallet, void>({
      query: () => "/admin/wallet",
      transformResponse: (res: ApiResponse<Wallet>) => attributes(res),
      providesTags: ["Wallet"],
    }),
    updatePlans: builder.mutation<Pick<Wallet, "plans" | "note">, UpdatePlansBody>({
      query: (body) => ({ url: "/admin/wallet/plans", method: "PATCH", body }),
      transformResponse: (res: ApiResponse<Pick<Wallet, "plans" | "note">>) => attributes(res),
      invalidatesTags: ["Wallet"],
    }),
  }),
});

export const { useGetWalletQuery, useUpdatePlansMutation } = walletApi;
