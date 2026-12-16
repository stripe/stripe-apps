import type { ListPageSortState } from "@stripe/ui-extension-sdk/ui";
import {
  getMemberEngagementStatus,
  type Member,
  type ProgramConfig,
  type TierName,
} from "@/data";
import { isWithinDays } from "@/utils/date";
import { matchesSearch, paginate } from "@/utils/listPage";

export type MemberStatus = "Active" | "At risk" | "Inactive";

// Declared with `type` (not `interface`) so it's assignable to `ListPageItem`.
export type MemberRow = {
  id: string;
  name: string;
  email: string;
  tier: TierName;
  points: number;
  /** In cents, as `ListPage` currency cells expect the smallest unit. */
  lifetimeSpend: number;
  lastOrder: string;
  status: MemberStatus;
};

export type MembersFilters = {
  tier?: TierName;
  status?: MemberStatus;
  lastOrderWithinDays?: number;
};

export type MembersQuery = {
  search: string;
  filters: MembersFilters;
  sort: ListPageSortState | undefined;
  /** 1-indexed. */
  currentPage: number;
  pageSize: number;
  engagementWindows?: ProgramConfig["engagementWindows"];
};

const STATUS_BY_ENGAGEMENT = {
  active: "Active",
  "at-risk": "At risk",
  dormant: "Inactive",
} as const satisfies Record<
  ReturnType<typeof getMemberEngagementStatus>,
  MemberStatus
>;

function toRow(
  member: Member,
  engagementWindows: MembersQuery["engagementWindows"],
): MemberRow {
  return {
    id: member.id,
    name: member.name,
    email: member.email,
    tier: member.tier,
    points: member.points,
    lifetimeSpend: Math.round(member.lifetimeSpend * 100),
    lastOrder: member.lastOrder,
    status:
      STATUS_BY_ENGAGEMENT[
        getMemberEngagementStatus(member, engagementWindows)
      ],
  };
}

function compareRows(a: MemberRow, b: MemberRow, key: string): number {
  switch (key) {
    case "points":
    case "lifetimeSpend":
      return a[key] - b[key];
    case "lastOrder":
      return new Date(a.lastOrder).getTime() - new Date(b.lastOrder).getTime();
    case "name":
    case "email":
    case "tier":
    case "status":
      return a[key].localeCompare(b[key]);
    default:
      return 0;
  }
}

/**
 * `ListPage` doesn't search, filter, sort, or paginate on its own: it renders
 * whatever items you pass. This applies the page's current query to the
 * members the app already has in memory. With a real back end, you'd send the
 * same query to your API instead.
 */
export function queryMembers(
  members: readonly Member[],
  {
    search,
    filters,
    sort,
    currentPage,
    pageSize,
    engagementWindows,
  }: MembersQuery,
): { items: MemberRow[]; totalItems: number } {
  const matching = members
    .map((member) => toRow(member, engagementWindows))
    .filter(
      (row) =>
        matchesSearch(search, [row.name, row.email]) &&
        (!filters.tier || row.tier === filters.tier) &&
        (!filters.status || row.status === filters.status) &&
        (!filters.lastOrderWithinDays ||
          isWithinDays(row.lastOrder, filters.lastOrderWithinDays)),
    );

  if (sort) {
    const direction = sort.direction === "asc" ? 1 : -1;
    matching.sort((a, b) => compareRows(a, b, sort.key) * direction);
  }

  return paginate(matching, currentPage, pageSize);
}
