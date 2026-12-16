import { useMemo, useState } from "react";
import type {
  ListPageFilter,
  ListPageSortState,
} from "@stripe/ui-extension-sdk/ui";
import { useActivityQuery } from "@/data";
import { DATE_RANGE_OPTIONS } from "@/utils/date";
import {
  getActiveNumberFilter,
  getFilterValue,
  isOption,
} from "@/utils/listPage";
import { queryActivity, TYPE_LABELS } from "./queryActivity";

const PAGE_SIZE = 15;

const INITIAL_FILTERS: ListPageFilter[] = [
  { column: "type", type: "select", label: "Type", options: TYPE_LABELS },
  {
    column: "timestamp",
    type: "select",
    label: "Date",
    options: DATE_RANGE_OPTIONS,
  },
  // Users pick the comparison (equals, greater than, less than, or between)
  // and the value in the filter menu.
  { column: "points", type: "number", label: "Points" },
];

export function useActivityPage() {
  const activityQuery = useActivityQuery();

  const [search, setSearch] = useState("");
  // Nothing links into this page with filters applied, so the filter
  // descriptors can live in local state as-is.
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [sort, setSort] = useState<ListPageSortState>();
  const [currentPage, setCurrentPage] = useState(1);

  const type = getFilterValue(filters, "type");
  const dateRange = getFilterValue(filters, "timestamp");
  const points = getActiveNumberFilter(filters, "points");

  const { items, totalItems } = useMemo(
    () =>
      queryActivity(activityQuery.data ?? [], {
        search,
        filters: {
          type: isOption(TYPE_LABELS, type) ? type : undefined,
          withinDays: isOption(DATE_RANGE_OPTIONS, dateRange)
            ? Number(dateRange)
            : undefined,
          points,
        },
        sort,
        currentPage,
        pageSize: PAGE_SIZE,
      }),
    [activityQuery.data, search, type, dateRange, points, sort, currentPage],
  );

  // Any change to what's being shown starts back at the first page.
  const onSearchChange = (query: string) => {
    setSearch(query);
    setCurrentPage(1);
  };

  const onSortChange = (next: ListPageSortState | undefined) => {
    setSort(next);
    setCurrentPage(1);
  };

  const onFiltersChange = (next: ListPageFilter[]) => {
    setFilters(next);
    setCurrentPage(1);
  };

  const onClearQuery = () => {
    setSearch("");
    setFilters(INITIAL_FILTERS);
    setCurrentPage(1);
  };

  return {
    items,
    totalItems,
    pageSize: PAGE_SIZE,
    currentPage,
    onPageChange: setCurrentPage,
    search,
    onSearchChange,
    filters,
    onFiltersChange,
    sort,
    onSortChange,
    hasQuery: Boolean(search || type || dateRange || points),
    onClearQuery,
    pending: activityQuery.isPending,
    error: activityQuery.isError
      ? (activityQuery.error?.message ?? "Something went wrong")
      : undefined,
  };
}
