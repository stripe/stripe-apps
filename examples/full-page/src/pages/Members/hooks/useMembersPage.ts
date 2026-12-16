import { useMemo, useState } from "react";
import { useAllSearchParams } from "@stripe/ui-extension-sdk/navigation";
import type {
  ListPageFilter,
  ListPageSortState,
} from "@stripe/ui-extension-sdk/ui";
import {
  useMembersQuery,
  useSettingsQuery,
  type Member,
  type TierName,
} from "@/data";
import {
  queryMembers,
  type MembersFilters,
  type MemberStatus,
} from "./queryMembers";
import { DATE_RANGE_OPTIONS, type DateRange } from "@/utils/date";
import { getFilterValue, isOption } from "@/utils/listPage";

const PAGE_SIZE = 15;

const TIER_OPTIONS = {
  "Bean Counter": "Bean Counter",
  Barista: "Barista",
  Roastmaster: "Roastmaster",
} satisfies Record<TierName, string>;

const STATUS_OPTIONS = {
  Active: "Active",
  "At risk": "At risk",
  Inactive: "Inactive",
} satisfies Record<MemberStatus, string>;

export function useMembersPage() {
  const membersQuery = useMembersQuery();
  const { data: settings } = useSettingsQuery();

  // Tier and status live in the URL so other pages can deep-link to a
  // filtered list (the Overview links to `?status=At risk`, the tier chart
  // to `?tier=Barista`) and filtered views stay shareable. Unknown values are
  // ignored.
  const [searchParams, setSearchParams] = useAllSearchParams();
  const tier = isOption(TIER_OPTIONS, searchParams.tier)
    ? searchParams.tier
    : undefined;
  const status = isOption(STATUS_OPTIONS, searchParams.status)
    ? searchParams.status
    : undefined;

  // Write both params in one update: separate setters would each read the
  // current params and could overwrite one another.
  const setUrlFilters = (next: { tier?: TierName; status?: MemberStatus }) =>
    setSearchParams((previous) => ({ ...previous, ...next }));

  const [lastOrder, setLastOrder] = useState<DateRange>();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<ListPageSortState>();
  const [currentPage, setCurrentPage] = useState(1);

  // `ListPage` filters are fully controlled: we describe every available
  // filter and its current value, and get the whole list back on change.
  const filters = useMemo<ListPageFilter[]>(
    () => [
      {
        column: "tier",
        type: "select",
        label: "Tier",
        options: TIER_OPTIONS,
        value: tier,
      },
      {
        column: "status",
        type: "select",
        label: "Status",
        options: STATUS_OPTIONS,
        value: status,
      },
      {
        column: "lastOrder",
        type: "select",
        label: "Last order",
        options: DATE_RANGE_OPTIONS,
        value: lastOrder,
      },
    ],
    [tier, status, lastOrder],
  );

  const hasQuery = Boolean(search || tier || status || lastOrder);

  const { items, totalItems } = useMemo(() => {
    const activeFilters: MembersFilters = {
      tier,
      status,
      lastOrderWithinDays: lastOrder ? Number(lastOrder) : undefined,
    };
    return queryMembers(membersQuery.data ?? [], {
      search,
      filters: activeFilters,
      sort,
      currentPage,
      pageSize: PAGE_SIZE,
      engagementWindows: settings?.engagementWindows,
    });
  }, [
    membersQuery.data,
    search,
    tier,
    status,
    lastOrder,
    sort,
    currentPage,
    settings?.engagementWindows,
  ]);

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
    const nextTier = getFilterValue(next, "tier");
    const nextStatus = getFilterValue(next, "status");
    const nextLastOrder = getFilterValue(next, "lastOrder");

    // `undefined` removes the param from the URL.
    setUrlFilters({
      tier: isOption(TIER_OPTIONS, nextTier) ? nextTier : undefined,
      status: isOption(STATUS_OPTIONS, nextStatus) ? nextStatus : undefined,
    });
    setLastOrder(
      isOption(DATE_RANGE_OPTIONS, nextLastOrder) ? nextLastOrder : undefined,
    );
    setCurrentPage(1);
  };

  const onClearQuery = () => {
    setSearch("");
    setUrlFilters({ tier: undefined, status: undefined });
    setLastOrder(undefined);
    setCurrentPage(1);
  };

  const findMember = (id: string): Member | undefined =>
    membersQuery.data?.find((member) => member.id === id);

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
    hasQuery,
    onClearQuery,
    findMember,
    currency: (settings?.currency ?? "usd").toUpperCase(),
    pending: membersQuery.isPending,
    error: membersQuery.isError
      ? (membersQuery.error?.message ?? "Something went wrong")
      : undefined,
  };
}
