import { useState } from "react";
import { ListPage } from "@stripe/ui-extension-sdk/ui";
import { useNavigation } from "@stripe/ui-extension-sdk/navigation";

import { GrantPointsDrawer } from "@/components/GrantPointsDrawer";
import { useActivityPage } from "./hooks/useActivityPage";

type GrantDrawerState = { open: false } | { open: true; memberId?: string };

export function ActivityPage() {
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
    pending,
    error,
  } = useActivityPage();

  const [grantDrawer, setGrantDrawer] = useState<GrantDrawerState>({
    open: false,
  });

  return (
    <>
      <ListPage
        title="Activity"
        pending={pending}
        breadcrumbs={[
          {
            type: "link",
            label: "Overview",
            route: createAppRoute({ key: "home" }),
          },
        ]}
        headerActions={[
          {
            id: "grant-points",
            label: "Grant points",
            type: "primary",
            icon: "add",
            onPress: () => setGrantDrawer({ open: true }),
          },
        ]}
        columns={[
          { key: "memberName", label: "Member", pinned: true, sortable: true },
          { key: "memberEmail", label: "Email" },
          {
            key: "type",
            label: "Type",
            cell: {
              type: "status",
              statusMap: { Earned: "positive", Redeemed: "info" },
            },
          },
          { key: "description", label: "Description" },
          { key: "points", label: "Points", sortable: true },
          {
            key: "timestamp",
            label: "Time",
            sortable: true,
            cell: { type: "date" },
          },
        ]}
        data={{ items }}
        search={{
          state: search,
          onChange: onSearchChange,
          placeholder: "Search by member or description",
        }}
        filters={{ state: filters, onChange: onFiltersChange }}
        sort={{ state: sort, onChange: onSortChange }}
        pagination={{ pageSize, currentPage, totalItems, onPageChange }}
        rowConfig={{
          onPress: (item) =>
            navigateToAppRoute({ key: "transaction", params: { id: item.id } }),
          actions: [
            {
              id: "grant",
              label: "Grant points",
              onPress: (item) =>
                setGrantDrawer({ open: true, memberId: String(item.memberId) }),
            },
          ],
        }}
        states={{
          empty: error
            ? error
            : hasQuery
              ? {
                  message: "No activity matches your search or filters.",
                  action: {
                    label: "Clear search and filters",
                    onPress: onClearQuery,
                  },
                }
              : "No activity yet.",
        }}
      />

      <GrantPointsDrawer
        shown={grantDrawer.open}
        setShown={(shown) => {
          if (!shown) setGrantDrawer({ open: false });
        }}
        preselectedMemberId={
          grantDrawer.open ? grantDrawer.memberId : undefined
        }
      />
    </>
  );
}
