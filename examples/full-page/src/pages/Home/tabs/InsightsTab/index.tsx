import { OverviewPage } from "@stripe/ui-extension-sdk/ui";

import { AtRiskMembersModule } from "./components/AtRiskMembersModule";
import { CloseToNextTierModule } from "./components/CloseToNextTierModule";
import { TopRewardsModule } from "./components/TopRewardsModule";
import { useInsights } from "./hooks/useInsights";

type InsightsTabProps = {
  onGrantPoints: (memberId: string) => void;
};

export function InsightsTab({ onGrantPoints }: InsightsTabProps) {
  const insights = useInsights();

  return (
    // `OverviewPage` can live inside a `Tab`, unlike `ListPage` and
    // `DetailPage`, which must be the root of the view.
    <OverviewPage
      pending={insights.pending}
      primaryColumn={
        <>
          <AtRiskMembersModule
            members={insights.atRiskMembers}
            engagementWindows={insights.engagementWindows}
            currency={insights.currency}
            onGrantPoints={onGrantPoints}
          />
          <TopRewardsModule rewards={insights.topRewards} />
        </>
      }
      secondaryColumn={
        <CloseToNextTierModule entries={insights.closeToNextTier} />
      }
    />
  );
}
