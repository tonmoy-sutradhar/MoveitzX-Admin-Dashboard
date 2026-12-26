import { apiSlice } from "../../api/apiSlice";
import { attributes, type ApiResponse, type Paginated } from "../../api/types";

export type UserStatusFilter = "all" | "active" | "suspended";
export type SubscriptionStatus = "none" | "trialing" | "active" | "grace_period" | "expired";

export interface UserRow {
  id: string;
  fullName: string;
  email: string;
  image: string | null;
  isSuspended: boolean;
  subscriptionStatus: SubscriptionStatus;
  plan: string | null;
  joinedAt: string;
}

export interface UserList extends Paginated {
  counts: Record<UserStatusFilter, number>;
  users: UserRow[];
}

export interface UserListParams {
  search?: string;
  status?: UserStatusFilter;
  page?: number;
  limit?: number;
}

export interface UserDetails {
  profile: {
    id: string;
    fullName: string;
    email: string;
    phoneNumber: string | null;
    image: string | null;
    isEmailVerified: boolean;
    isSuspended: boolean;
    joinedAt: string;
  };
  onboarding: {
    completed: boolean;
    gender: string | null;
    age: number | null;
    heightCm: number | null;
    weight: { value: number; unit: string } | null;
    goalWeight: { value: number; unit: string } | null;
    goal: string | null;
    goals: string[];
    experienceLevel: string | null;
    trainingLocation: string[];
    trainingFrequency: string | null;
  };
  subscription: {
    status: SubscriptionStatus;
    hasAccess: boolean;
    plan: string | null;
    isTrial: boolean;
    trialEndsAt: string | null;
    expiresAt: string | null;
    nextBillingDate: string | null;
    willRenew: boolean;
    store: string | null;
  };
  activity: {
    aiRequests: number;
    mealsLogged: number;
    completedExercises: number;
    lastWeightLoggedAt: string | null;
  };
}

export const userManagementApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getUsers: builder.query<UserList, UserListParams>({
      query: (params) => ({ url: "/admin/users", params }),
      transformResponse: (res: ApiResponse<UserList>) => attributes(res),
      providesTags: ["Users"],
    }),
    getUserDetails: builder.query<UserDetails, string>({
      query: (userId) => `/admin/users/${userId}`,
      transformResponse: (res: ApiResponse<UserDetails>) => attributes(res),
      providesTags: ["Users"],
    }),
    updateUserStatus: builder.mutation<
      { id: string; isSuspended: boolean },
      { userId: string; isSuspended: boolean }
    >({
      query: ({ userId, isSuspended }) => ({
        url: `/admin/users/${userId}/status`,
        method: "PATCH",
        body: { isSuspended },
      }),
      transformResponse: (res: ApiResponse<{ id: string; isSuspended: boolean }>) => attributes(res),
      invalidatesTags: ["Users"],
    }),
  }),
});

export const { useGetUsersQuery, useGetUserDetailsQuery, useUpdateUserStatusMutation } = userManagementApi;
