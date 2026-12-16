import { useMemo, useState } from "react";
import type {
  ListPageFilter,
  ListPageSortState,
} from "@stripe/ui-extension-sdk/ui";
import {
  useArchiveRewardMutation,
  useArchiveRewardsMutation,
  useRewardsQuery,
  type Reward,
} from "@/data";
import { useQueuedToast } from "@/hooks/useQueuedToast";
import { getFilterValue, isOption } from "@/utils/listPage";
import {
  CATEGORY_LABELS,
  queryRewards,
  STATUS_LABELS,
  type RewardStatusFilter,
} from "./queryRewards";

const PAGE_SIZE = 15;

export function useRewardsPage() {
  const rewardsQuery = useRewardsQuery();
  const archiveOne = useArchiveRewardMutation();
  const archiveMany = useArchiveRewardsMutation();
  const { queueToast } = useQueuedToast();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<Reward["category"]>();
  const [status, setStatus] = useState<RewardStatusFilter>();
  const [sort, setSort] = useState<ListPageSortState>();
  const [currentPage, setCurrentPage] = useState(1);

  const filters = useMemo<ListPageFilter[]>(
    () => [
      {
        column: "category",
        type: "select",
        label: "Category",
        options: CATEGORY_LABELS,
        value: category,
      },
      {
        column: "status",
        type: "select",
        label: "Status",
        options: STATUS_LABELS,
        value: status,
      },
    ],
    [category, status],
  );

  // `ListPage` keeps rows selected after a batch action, and its selection
  // can't be cleared from code. Instead, mark the rewards that are already
  // archived as invalid for "Archive", and show in-flight ones as "Archiving…".
  const archivingIds = useMemo(() => {
    const ids = new Set<string>();
    if (archiveOne.isPending && archiveOne.variables) {
      ids.add(archiveOne.variables);
    }
    if (archiveMany.isPending && archiveMany.variables) {
      archiveMany.variables.forEach((id) => ids.add(id));
    }
    return ids;
  }, [
    archiveOne.isPending,
    archiveOne.variables,
    archiveMany.isPending,
    archiveMany.variables,
  ]);

  const unavailableIds = useMemo(
    () =>
      (rewardsQuery.data ?? [])
        .filter((reward) => !reward.available || archivingIds.has(reward.id))
        .map((reward) => reward.id),
    [rewardsQuery.data, archivingIds],
  );

  const { items, totalItems } = useMemo(
    () =>
      queryRewards(rewardsQuery.data ?? [], {
        search,
        filters: { category, status },
        sort,
        currentPage,
        pageSize: PAGE_SIZE,
        archivingIds,
      }),
    [
      rewardsQuery.data,
      search,
      category,
      status,
      sort,
      currentPage,
      archivingIds,
    ],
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
    const nextCategory = getFilterValue(next, "category");
    const nextStatus = getFilterValue(next, "status");
    setCategory(
      isOption(CATEGORY_LABELS, nextCategory) ? nextCategory : undefined,
    );
    setStatus(isOption(STATUS_LABELS, nextStatus) ? nextStatus : undefined);
    setCurrentPage(1);
  };

  const onClearQuery = () => {
    setSearch("");
    setCategory(undefined);
    setStatus(undefined);
    setCurrentPage(1);
  };

  const archiveReward = (id: string) =>
    archiveOne.mutate(id, {
      onSuccess: () => queueToast("Reward archived", "success"),
      onError: () => queueToast("Could not archive reward", "caution"),
    });

  const archiveRewards = (ids: string[]) => {
    const toArchive = ids.filter((id) => !unavailableIds.includes(id));
    if (toArchive.length === 0) return;

    archiveMany.mutate(toArchive, {
      onSuccess: () =>
        queueToast(
          toArchive.length === 1
            ? "Reward archived"
            : `${toArchive.length} rewards archived`,
          "success",
        ),
      onError: () => queueToast("Could not archive rewards", "caution"),
    });
  };

  const findReward = (id: string): Reward | undefined =>
    rewardsQuery.data?.find((reward) => reward.id === id);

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
    hasQuery: Boolean(search || category || status),
    onClearQuery,
    unavailableIds,
    archiveReward,
    archiveRewards,
    findReward,
    pending: rewardsQuery.isPending,
    error: rewardsQuery.isError
      ? (rewardsQuery.error?.message ?? "Something went wrong")
      : undefined,
  };
}
