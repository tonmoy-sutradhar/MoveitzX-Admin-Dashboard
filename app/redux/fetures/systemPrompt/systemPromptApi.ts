import { apiSlice } from "../../api/apiSlice";
import { attributes, type ApiResponse } from "../../api/types";

export interface SystemPrompt {
  id: string;
  key: string;
  content: string;
  updatedBy: string | null;
  createdAt: string;
}

export interface SystemPromptData {
  prompt: SystemPrompt;
  integratedAi: { name: string; model: string };
}

export const systemPromptApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getSystemPrompt: builder.query<SystemPromptData, void>({
      query: () => "/system-prompt",
      transformResponse: (res: ApiResponse<SystemPromptData>) => attributes(res),
      providesTags: ["SystemPrompt"],
    }),
    updateSystemPrompt: builder.mutation<SystemPrompt, { content: string }>({
      query: (body) => ({ url: "/system-prompt", method: "PATCH", body }),
      transformResponse: (res: ApiResponse<{ prompt: SystemPrompt }>) => attributes(res).prompt,
      invalidatesTags: ["SystemPrompt"],
    }),
    testSystemPrompt: builder.mutation<string, { message: string }>({
      query: (body) => ({ url: "/system-prompt/test", method: "POST", body }),
      transformResponse: (res: ApiResponse<{ reply: string }>) => attributes(res).reply,
    }),
  }),
});

export const {
  useGetSystemPromptQuery,
  useUpdateSystemPromptMutation,
  useTestSystemPromptMutation,
} = systemPromptApi;
