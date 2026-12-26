import { apiSlice } from "../../api/apiSlice";
import { attributes, type ApiResponse, type Paginated } from "../../api/types";

export interface Notification {
  id: string;
  title?: string;
  content: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationList extends Paginated {
  unreadCount: number;
  notifications: Notification[];
}

export const notificationsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getNotifications: builder.query<NotificationList, { page?: number; limit?: number }>({
      query: (params) => ({ url: "/notifications", params }),
      transformResponse: (res: ApiResponse<NotificationList>) => attributes(res),
      providesTags: ["Notifications"],
    }),
    getUnreadCount: builder.query<number, void>({
      query: () => "/notifications/unread-count",
      transformResponse: (res: ApiResponse<{ unreadCount: number }>) => attributes(res).unreadCount,
      providesTags: ["Notifications"],
    }),
    markAllNotificationsRead: builder.mutation<void, void>({
      query: () => ({ url: "/notifications/read-all", method: "POST" }),
      invalidatesTags: ["Notifications"],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkAllNotificationsReadMutation,
} = notificationsApi;
