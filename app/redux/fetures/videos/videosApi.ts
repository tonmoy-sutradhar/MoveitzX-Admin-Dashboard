import { apiSlice } from "../../api/apiSlice";
import { attributes, type ApiResponse, type Paginated } from "../../api/types";

export type VideoStatus = "published" | "draft";

export interface Video {
  id: string;
  title: string;
  description: string;
  category: string;
  muscleGroup: string;
  equipment: string[];
  reps: number | null;
  sets: number | null;
  durationSec: number | null;
  restSec: number | null;
  instructions: string[];
  video: string | null;
  thumbnail: string | null;
  source: "ai" | "manual";
  status: VideoStatus;
  createdAt: string;
  qrCode: string;
}

export interface VideoList extends Paginated {
  totalVideos: number; // ignores search / filters
  videos: Video[];
}

export interface VideoListParams {
  search?: string;
  category?: string;
  status?: VideoStatus;
  page?: number;
  limit?: number;
}

export interface VideoInput {
  /** Text fields. equipment: comma separated. instructions: one step per line. */
  fields: {
    title?: string;
    description?: string;
    category?: string;
    muscleGroup?: string;
    equipment?: string;
    reps?: string;
    sets?: string;
    durationSec?: string; // "" = reps based
    restSec?: string;
    instructions?: string;
    status?: VideoStatus;
    videoUrl?: string;
  };
  videoFile?: File | null;
  thumbnailFile?: File | null;
}

/** JSON normally, multipart/form-data when a file is attached. */
const toBody = ({ fields, videoFile, thumbnailFile }: VideoInput) => {
  if (!videoFile && !thumbnailFile) return fields;
  const form = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined) form.append(key, value);
  });
  if (videoFile) form.append("video", videoFile);
  if (thumbnailFile) form.append("thumbnail", thumbnailFile);
  return form;
};

export const videosApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getVideos: builder.query<VideoList, VideoListParams>({
      query: (params) => ({ url: "/admin/videos", params }),
      transformResponse: (res: ApiResponse<VideoList>) => attributes(res),
      providesTags: ["Videos"],
    }),
    getVideo: builder.query<Video, string>({
      query: (videoId) => `/admin/videos/${videoId}`,
      transformResponse: (res: ApiResponse<Video>) => attributes(res),
      providesTags: ["Videos"],
    }),
    createVideo: builder.mutation<Video, VideoInput>({
      query: (input) => ({ url: "/admin/videos", method: "POST", body: toBody(input) }),
      transformResponse: (res: ApiResponse<Video>) => attributes(res),
      invalidatesTags: ["Videos"],
    }),
    updateVideo: builder.mutation<Video, { videoId: string; input: VideoInput }>({
      query: ({ videoId, input }) => ({
        url: `/admin/videos/${videoId}`,
        method: "PATCH",
        body: toBody(input),
      }),
      transformResponse: (res: ApiResponse<Video>) => attributes(res),
      invalidatesTags: ["Videos"],
    }),
    deleteVideo: builder.mutation<void, string>({
      query: (videoId) => ({ url: `/admin/videos/${videoId}`, method: "DELETE" }),
      invalidatesTags: ["Videos"],
    }),
  }),
});

export const {
  useGetVideosQuery,
  useGetVideoQuery,
  useCreateVideoMutation,
  useUpdateVideoMutation,
  useDeleteVideoMutation,
} = videosApi;
