import { apiSlice } from "../../api/apiSlice";
import { attributes, type ApiResponse } from "../../api/types";
import type { AuthTokens } from "../../../lib/authStorage";
import type { AdminProfile } from "../profile/profileApi";

export interface LoginResult {
  user: AdminProfile;
  tokens: AuthTokens;
}

export const authApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<LoginResult, { email: string; password: string }>({
      query: (body) => ({ url: "/auth/login", method: "POST", body }),
      transformResponse: (res: ApiResponse<LoginResult>) => attributes(res),
    }),
    forgotPassword: builder.mutation<void, { email: string }>({
      query: (body) => ({ url: "/auth/forgot-password", method: "POST", body }),
    }),
    verifyResetCode: builder.mutation<{ resetToken: string }, { email: string; code: string }>({
      query: (body) => ({ url: "/auth/verify-reset-code", method: "POST", body }),
      transformResponse: (res: ApiResponse<{ resetToken: string }>) => attributes(res),
    }),
    resetPassword: builder.mutation<
      void,
      { resetToken: string; password: string; confirmPassword: string }
    >({
      query: (body) => ({ url: "/auth/reset-password", method: "POST", body }),
    }),
    changePassword: builder.mutation<
      void,
      { oldPassword: string; newPassword: string; confirmPassword: string }
    >({
      query: (body) => ({ url: "/auth/change-password", method: "POST", body }),
    }),
    logout: builder.mutation<void, { refreshToken: string }>({
      query: (body) => ({ url: "/auth/logout", method: "POST", body, timeout: 5000 }),
    }),
  }),
});

export const {
  useLoginMutation,
  useForgotPasswordMutation,
  useVerifyResetCodeMutation,
  useResetPasswordMutation,
  useChangePasswordMutation,
  useLogoutMutation,
} = authApi;
