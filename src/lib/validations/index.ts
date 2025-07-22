import { createSearchParamsCache, parseAsArrayOf, parseAsInteger, parseAsString } from "nuqs/server";
import * as z from "zod";

export const DateRange = createSearchParamsCache({
  createdAt: parseAsArrayOf(z.coerce.number()).withDefault([]),
});

export type GetDateRange = Awaited<
  ReturnType<typeof DateRange.parse>
>;

// Enhanced search params cache dengan validasi yang lebih baik
export const searchParamsCache = createSearchParamsCache({
  available: parseAsString.withDefault(""),
  perPageAvailable: parseAsInteger.withDefault(3),
});

export type GetSearch = Awaited<
  ReturnType<typeof searchParamsCache.parse>
>;


// Helper function untuk validasi search input
