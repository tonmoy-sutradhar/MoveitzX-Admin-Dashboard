import { apiSlice } from "../../api/apiSlice";
import { attributes, type ApiResponse } from "../../api/types";

export type ContentType = "terms" | "privacy" | "about";

export interface ContentPage {
  type: ContentType;
  content: string; // HTML
  updatedAt: string | null;
}

export interface SupportInfo {
  email: string;
  phoneNumber: string;
  updatedAt: string | null;
}

export const contentApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getContentPage: builder.query<ContentPage, ContentType>({
      query: (type) => `/content/${type}`,
      transformResponse: (res: ApiResponse<ContentPage>) => attributes(res),
      providesTags: (_result, _error, type) => [{ type: "Content", id: type }],
    }),
    updateContentPage: builder.mutation<ContentPage, { type: ContentType; content: string }>({
      query: ({ type, content }) => ({ url: `/content/${type}`, method: "PATCH", body: { content } }),
      transformResponse: (res: ApiResponse<ContentPage>) => attributes(res),
      invalidatesTags: (_result, _error, { type }) => [{ type: "Content", id: type }],
    }),
    getSupportInfo: builder.query<SupportInfo, void>({
      query: () => "/content/support",
      transformResponse: (res: ApiResponse<SupportInfo>) => attributes(res),
      providesTags: [{ type: "Content", id: "support" }],
    }),
    updateSupportInfo: builder.mutation<SupportInfo, { email: string; phoneNumber: string }>({
      query: (body) => ({ url: "/content/support", method: "PATCH", body }),
      transformResponse: (res: ApiResponse<SupportInfo>) => attributes(res),
      invalidatesTags: [{ type: "Content", id: "support" }],
    }),
  }),
});

export const {
  useGetContentPageQuery,
  useUpdateContentPageMutation,
  useGetSupportInfoQuery,
  useUpdateSupportInfoMutation,
} = contentApi;
