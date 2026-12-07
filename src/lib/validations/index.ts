import { createSearchParamsCache, parseAsArrayOf, parseAsInteger, parseAsString } from "nuqs/server";

export const DateRange = createSearchParamsCache({
  createdAt: parseAsArrayOf(parseAsInteger).withDefault([]),
});

export type GetDateRange = Awaited<
  ReturnType<typeof DateRange.parse>
>;

// Enhanced search params cache dengan validasi yang lebih baik
export const searchParamsCache = createSearchParamsCache({
  available: parseAsString.withDefault(""),
  perPageAvailable: parseAsInteger.withDefault(3),
});
export const searchParamsCacheData = createSearchParamsCache({
  search: parseAsString.withDefault(""),
  
});

export type GetSearchAvailable = Awaited<
  ReturnType<typeof searchParamsCache.parse>
>;


export type GetSearch = Awaited<
  ReturnType<typeof searchParamsCacheData.parse>
>;


// Helper function untuk validasi search input
