import type { ListPageSortState } from "@stripe/ui-extension-sdk/ui";
import type { Reward } from "@/data";
import { matchesSearch, paginate } from "@/utils/listPage";

export const CATEGORY_LABELS = {
  coffee: "Coffee",
  merchandise: "Merchandise",
} as const satisfies Record<Reward["category"], string>;

export const STATUS_LABELS = {
  available: "Available",
  outOfStock: "Out of stock",
} as const;

export type RewardStatusFilter = keyof typeof STATUS_LABELS;

// Declared with `type` (not `interface`) so it's assignable to `ListPageItem`.
export type RewardRow = {
  id: string;
  name: string;
  description: string;
  category: (typeof CATEGORY_LABELS)[Reward["category"]];
  pointsCost: number;
  redemptionCount: number;
  status: (typeof STATUS_LABELS)[RewardStatusFilter] | "Archiving…";
};

export type RewardsQuery = {
  search: string;
  filters: { category?: Reward["category"]; status?: RewardStatusFilter };
  sort: ListPageSortState | undefined;
  /** 1-indexed. */
  currentPage: number;
  pageSize: number;
  /** Rewards with an archive request in flight, shown as "Archiving…". */
  archivingIds?: ReadonlySet<string>;
};

function toRow(reward: Reward, archiving: boolean): RewardRow {
  return {
    id: reward.id,
    name: reward.name,
    description: reward.description,
    category: CATEGORY_LABELS[reward.category],
    pointsCost: reward.pointsCost,
    redemptionCount: reward.redemptionCount,
    status: archiving
      ? "Archiving…"
      : reward.available
        ? STATUS_LABELS.available
        : STATUS_LABELS.outOfStock,
  };
}

function compareRewards(a: Reward, b: Reward, key: string): number {
  switch (key) {
    case "pointsCost":
    case "redemptionCount":
      return a[key] - b[key];
    case "name":
      return a.name.localeCompare(b.name);
    default:
      return 0;
  }
}

/** Applies the Rewards page's search, filters, sort, and page to rewards. */
export function queryRewards(
  rewards: readonly Reward[],
  {
    search,
    filters,
    sort,
    currentPage,
    pageSize,
    archivingIds = new Set(),
  }: RewardsQuery,
): { items: RewardRow[]; totalItems: number } {
  const matching = rewards.filter(
    (reward) =>
      matchesSearch(search, [reward.name, reward.description]) &&
      (!filters.category || reward.category === filters.category) &&
      (!filters.status ||
        reward.available === (filters.status === "available")),
  );

  if (sort) {
    const direction = sort.direction === "asc" ? 1 : -1;
    matching.sort((a, b) => compareRewards(a, b, sort.key) * direction);
  }

  const page = paginate(matching, currentPage, pageSize);
  return {
    items: page.items.map((reward) =>
      toRow(reward, archivingIds.has(reward.id)),
    ),
    totalItems: page.totalItems,
  };
}
