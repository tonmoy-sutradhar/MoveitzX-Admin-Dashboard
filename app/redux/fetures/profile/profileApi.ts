import { apiSlice } from "../../api/apiSlice";
import { attributes, type ApiResponse } from "../../api/types";

export interface AdminProfile {
  id: string;
  fullName: string;
  email: string;
  image: string | null;
  role: string;
  phoneNumber?: string;
  address?: string;
  createdAt: string;
}

export interface UpdateProfileBody {
  fullName?: string;
  phoneNumber?: string;
  address?: string;
}

export const profileApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getMyProfile: builder.query<AdminProfile, void>({
      query: () => "/users/self/in",
      transformResponse: (res: ApiResponse<{ user: AdminProfile }>) => attributes(res).user,
      providesTags: ["Profile"],
    }),
    updateMyProfile: builder.mutation<AdminProfile, UpdateProfileBody>({
      query: (body) => ({ url: "/users/self/update", method: "PATCH", body }),
      transformResponse: (res: ApiResponse<AdminProfile>) => attributes(res),
      invalidatesTags: ["Profile"],
    }),
    updateMyPhoto: builder.mutation<AdminProfile, File>({
      query: (photo) => {
        const body = new FormData();
        body.append("image", photo);
        return { url: "/users/self/update", method: "PATCH", body };
      },
      transformResponse: (res: ApiResponse<AdminProfile>) => attributes(res),
      invalidatesTags: ["Profile"],
    }),
  }),
});

export const { useGetMyProfileQuery, useUpdateMyProfileMutation, useUpdateMyPhotoMutation } = profileApi;
