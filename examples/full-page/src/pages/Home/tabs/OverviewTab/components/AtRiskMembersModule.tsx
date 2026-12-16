import { DataTable, PageModule } from "@stripe/ui-extension-sdk/ui";
import { useNavigation } from "@stripe/ui-extension-sdk/navigation";
import type { Member, ProgramConfig } from "@/data";

type AtRiskMembersModuleProps = {
  members: Member[];
  engagementWindows: ProgramConfig["engagementWindows"];
  currency: ProgramConfig["currency"];
  onGrantPoints: (memberId: string) => void;
};

export function AtRiskMembersModule({
  members,
  engagementWindows,
  currency,
  onGrantPoints,
}: AtRiskMembersModuleProps) {
  const { navigateToAppRoute, createAppRoute } = useNavigation();

  return (
    <PageModule
      title="Members at risk"
      subtitle={`Last order ${engagementWindows.active + 1}–${engagementWindows.atRisk} days ago. Grant points to win them back.`}
      extraActions={[
        {
          label: "View all",
          // Opens the Members list with its Status filter applied.
          href: createAppRoute({
            key: "members",
            searchParams: { status: "At risk" },
          }),
        },
      ]}
    >
      <DataTable
        emptyMessage="No members at risk"
        columns={[
          { key: "name", label: "Name" },
          {
            key: "lastOrder",
            label: "Last order",
            cell: { type: "date", options: { style: "medium-year-month-day" } },
          },
          {
            key: "lifetimeSpend",
            label: "Lifetime spend",
            cell: { type: "currency", currency: currency.toUpperCase() },
          },
        ]}
        items={members.map((member) => ({
          id: member.id,
          name: member.name,
          lastOrder: member.lastOrder,
          lifetimeSpend: Math.round(member.lifetimeSpend * 100),
        }))}
        onRowClick={(item) =>
          navigateToAppRoute({ key: "member", params: { id: String(item.id) } })
        }
        rowQuickAction={{
          id: "grant",
          label: "Grant points",
          onPress: (item) => onGrantPoints(String(item.id)),
        }}
      />
    </PageModule>
  );
}
