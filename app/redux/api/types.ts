/** Every successful response has this shape. */
export interface ApiResponse<T> {
  code: number;
  message: string;
  data: { attributes: T };
}

export interface Paginated {
  page: number;
  limit: number;
  totalPages: number;
  totalResults: number;
}

/** Use as `transformResponse` so hooks return the attributes directly. */
export const attributes = <T>(res: ApiResponse<T>): T => res.data.attributes;
