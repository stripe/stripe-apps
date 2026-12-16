import type {
  ListPageNumberFilter,
  ListPageSortState,
} from "@stripe/ui-extension-sdk/ui";
import type { Transaction } from "@/data";
import { isWithinDays } from "@/utils/date";
import { matchesNumberFilter, matchesSearch, paginate } from "@/utils/listPage";

export const TYPE_LABELS = {
  earned: "Earned",
  redeemed: "Redeemed",
} as const satisfies Record<Transaction["type"], string>;

// Declared with `type` (not `interface`) so it's assignable to `ListPageItem`.
export type ActivityRow = {
  id: string;
  /** Not shown as a column; used by the "Grant points" row action. */
  memberId: string;
  memberName: string;
  memberEmail: string;
  type: (typeof TYPE_LABELS)[Transaction["type"]];
  description: string;
  points: number;
  timestamp: string;
};

export type ActivityQuery = {
  search: string;
  filters: {
    type?: Transaction["type"];
    withinDays?: number;
    points?: ListPageNumberFilter;
  };
  sort: ListPageSortState | undefined;
  /** 1-indexed. */
  currentPage: number;
  pageSize: number;
};

function compareTransactions(
  a: Transaction,
  b: Transaction,
  key: string,
): number {
  switch (key) {
    case "points":
      return a.points - b.points;
    case "timestamp":
      return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
    case "memberName":
      return a.memberName.localeCompare(b.memberName);
    default:
      return 0;
  }
}

/** Applies the Activity page's search, filters, sort, and page. */
export function queryActivity(
  transactions: readonly Transaction[],
  { search, filters, sort, currentPage, pageSize }: ActivityQuery,
): { items: ActivityRow[]; totalItems: number } {
  const matching = transactions.filter(
    (txn) =>
      matchesSearch(search, [
        txn.memberName,
        txn.memberEmail,
        txn.description,
      ]) &&
      (!filters.type || txn.type === filters.type) &&
      (!filters.withinDays ||
        isWithinDays(txn.timestamp, filters.withinDays)) &&
      matchesNumberFilter(txn.points, filters.points),
  );

  if (sort) {
    const direction = sort.direction === "asc" ? 1 : -1;
    matching.sort((a, b) => compareTransactions(a, b, sort.key) * direction);
  }

  const page = paginate(matching, currentPage, pageSize);
  return {
    items: page.items.map((txn) => ({
      id: txn.id,
      memberId: txn.memberId,
      memberName: txn.memberName,
      memberEmail: txn.memberEmail,
      type: TYPE_LABELS[txn.type],
      description: txn.description,
      points: txn.points,
      timestamp: txn.timestamp,
    })),
    totalItems: page.totalItems,
  };
}
