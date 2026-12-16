import { useState } from "react";
import { ListPage } from "@stripe/ui-extension-sdk/ui";
import { useNavigation } from "@stripe/ui-extension-sdk/navigation";

import type { Member } from "@/data";
import { GrantPointsDrawer } from "@/components/GrantPointsDrawer";
import { EditMemberDrawer } from "./components/EditMemberDrawer";
import { useMembersPage } from "./hooks/useMembersPage";

type GrantDrawerState = { open: false } | { open: true; memberId?: string };

export function MembersPage() {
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
    findMember,
    currency,
    pending,
    error,
  } = useMembersPage();

  const [grantDrawer, setGrantDrawer] = useState<GrantDrawerState>({
    open: false,
  });
  // Snapshot the member when the drawer opens so a background refetch doesn't
  // reset the form while it's being edited.
  const [editingMember, setEditingMember] = useState<Member | null>(null);

  const openEditMember = (id: string) => {
    const member = findMember(id);
    if (member) setEditingMember(member);
  };

  return (
    // `ListPage` is a root page component: it renders its own page shell, so
    // it can't be nested inside `FullPageView`. Drawers render alongside it.
    <>
      <ListPage
        title="Members"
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
          { key: "name", label: "Name", pinned: true, sortable: true },
          { key: "email", label: "Email" },
          { key: "tier", label: "Tier" },
          { key: "points", label: "Points", sortable: true },
          {
            key: "lifetimeSpend",
            label: "Lifetime spend",
            sortable: true,
            cell: { type: "currency", currency },
          },
          {
            key: "lastOrder",
            label: "Last order",
            sortable: true,
            cell: { type: "date", options: { style: "medium-year-month-day" } },
          },
          {
            key: "status",
            label: "Status",
            cell: {
              type: "status",
              statusMap: {
                Active: "positive",
                "At risk": "warning",
                Inactive: "neutral",
              },
            },
          },
        ]}
        data={{ items }}
        search={{
          state: search,
          onChange: onSearchChange,
          placeholder: "Search by name or email",
        }}
        filters={{ state: filters, onChange: onFiltersChange }}
        sort={{ state: sort, onChange: onSortChange }}
        pagination={{ pageSize, currentPage, totalItems, onPageChange }}
        rowConfig={{
          onPress: (item) =>
            navigateToAppRoute({ key: "member", params: { id: item.id } }),
          quickAction: {
            id: "grant",
            label: "Grant points",
            onPress: (item) =>
              setGrantDrawer({ open: true, memberId: item.id }),
          },
          actions: [
            {
              id: "edit",
              label: "Edit",
              onPress: (item) => openEditMember(item.id),
            },
          ],
        }}
        states={{
          empty: error
            ? error
            : hasQuery
              ? {
                  message: "No members match your search or filters.",
                  action: {
                    label: "Clear search and filters",
                    onPress: onClearQuery,
                  },
                }
              : "No members yet.",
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
      <EditMemberDrawer
        shown={editingMember !== null}
        setShown={(shown) => {
          if (!shown) setEditingMember(null);
        }}
        member={editingMember}
      />
    </>
  );
}
