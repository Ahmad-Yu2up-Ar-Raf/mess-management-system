import { createSearchParamsCache, parseAsArrayOf, parseAsString } from "nuqs/server";
import * as z from "zod";

export const DateRange = createSearchParamsCache({
  createdAt: parseAsArrayOf(z.coerce.number()).withDefault([]),
});

export type GetDateRange = Awaited<
  ReturnType<typeof DateRange.parse>
>;

// Perbaikan: Pastikan search parameter di-parse dengan benar
export const searchParamsCache = createSearchParamsCache({
  search: parseAsString.withDefault(""),
});

export type GetSearch = Awaited<
  ReturnType<typeof searchParamsCache.parse>
>;
