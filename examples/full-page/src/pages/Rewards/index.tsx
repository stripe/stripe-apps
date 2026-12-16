import { useState } from "react";
import { ListPage } from "@stripe/ui-extension-sdk/ui";
import { useNavigation } from "@stripe/ui-extension-sdk/navigation";
import type { ExtensionContextValue } from "@stripe/ui-extension-sdk/utils";

import type { Reward } from "@/data";
import { hasRole } from "@/utils/roles";
import { EditRewardDrawer } from "./components/EditRewardDrawer";
import { useRewardsPage } from "./hooks/useRewardsPage";

type RewardsPageProps = {
  userContext: ExtensionContextValue["userContext"];
};

export function RewardsPage({ userContext }: RewardsPageProps) {
  const isAdmin = hasRole(userContext, "admin");
  const { navigateToAppRoute, createAppRoute } = useNavigation();
  const {
    items,
    totalItems,
    pageSize,
    currentPage,
    onPageChange,
    search,
    onSearchChange,
    filters,
    onFiltersChange,
    sort,
    onSortChange,
    hasQuery,
    onClearQuery,
    unavailableIds,
    archiveReward,
    archiveRewards,
    findReward,
    pending,
    error,
  } = useRewardsPage();

  // Snapshot the reward when the drawer opens so a background refetch doesn't
  // reset the form while it's being edited.
  const [editingReward, setEditingReward] = useState<Reward | null>(null);

  const openEditReward = (id: string) => {
    const reward = findReward(id);
    if (reward) setEditingReward(reward);
  };

  return (
    <>
      <ListPage
        title="Rewards"
        pending={pending}
        breadcrumbs={[
          {
            type: "link",
            label: "Overview",
            route: createAppRoute({ key: "home" }),
          },
        ]}
        columns={[
          { key: "name", label: "Reward", pinned: true, sortable: true },
          { key: "description", label: "Description" },
          { key: "category", label: "Category" },
          { key: "pointsCost", label: "Points cost", sortable: true },
          { key: "redemptionCount", label: "Redemptions", sortable: true },
          {
            key: "status",
            label: "Status",
            cell: {
              type: "status",
              statusMap: {
                Available: "positive",
                "Out of stock": "neutral",
                "Archiving…": "info",
              },
            },
          },
        ]}
        data={{ items }}
        search={{
          state: search,
          onChange: onSearchChange,
          placeholder: "Search by name or description",
        }}
        filters={{ state: filters, onChange: onFiltersChange }}
        sort={{ state: sort, onChange: onSortChange }}
        pagination={{ pageSize, currentPage, totalItems, onPageChange }}
        rowConfig={{
          onPress: (item) =>
            navigateToAppRoute({ key: "reward", params: { id: item.id } }),
          actions: [
            {
              id: "edit",
              label: "Edit",
              onPress: (item) => openEditReward(item.id),
            },
            {
              id: "archive",
              label: "Archive",
              type: "destructive",
              disabledItemIds: unavailableIds,
              onPress: (item) => archiveReward(item.id),
            },
          ],
        }}
        // Selecting rows for batch actions is limited to admins.
        batchActions={
          isAdmin
            ? {
                actions: [
                  {
                    id: "archive",
                    label: "Archive",
                    type: "destructive",
                    invalidItemIds: unavailableIds,
                    onPress: (selected) =>
                      archiveRewards(selected.map((item) => item.id)),
                  },
                ],
              }
            : undefined
        }
        states={{
          empty: error
            ? error
            : hasQuery
              ? {
                  message: "No rewards match your search or filters.",
                  action: {
                    label: "Clear search and filters",
                    onPress: onClearQuery,
                  },
                }
              : "No rewards yet.",
        }}
      />

      <EditRewardDrawer
        shown={editingReward !== null}
        setShown={(shown) => {
          if (!shown) setEditingReward(null);
        }}
        reward={editingReward}
      />
    </>
  );
}
