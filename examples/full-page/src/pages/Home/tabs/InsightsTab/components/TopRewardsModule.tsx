import { DataTable, PageModule } from "@stripe/ui-extension-sdk/ui";
import { useNavigation } from "@stripe/ui-extension-sdk/navigation";
import type { Reward } from "@/data";

type TopRewardsModuleProps = {
  rewards: Reward[];
};

export function TopRewardsModule({ rewards }: TopRewardsModuleProps) {
  const { navigateToAppRoute, createAppRoute } = useNavigation();

  return (
    <PageModule
      title="Top rewards"
      subtitle="Most redeemed, all time"
      extraActions={[
        { label: "View all", href: createAppRoute({ key: "rewards" }) },
      ]}
    >
      <DataTable
        emptyMessage="No rewards redeemed yet"
        columns={[
          { key: "name", label: "Reward" },
          { key: "pointsCost", label: "Cost (points)" },
          { key: "redemptionCount", label: "Redemptions" },
        ]}
        items={rewards.map((reward) => ({
          id: reward.id,
          name: reward.name,
          pointsCost: reward.pointsCost,
          redemptionCount: reward.redemptionCount,
        }))}
        onRowClick={(item) =>
          navigateToAppRoute({ key: "reward", params: { id: String(item.id) } })
        }
      />
    </PageModule>
  );
}
