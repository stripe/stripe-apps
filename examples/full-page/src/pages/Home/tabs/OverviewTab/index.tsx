import { Box, OverviewPage } from "@stripe/ui-extension-sdk/ui";

import { useQueuedToast } from "@/hooks/useQueuedToast";
import type { TimeHorizon } from "@/pages/Home/components/TimeHorizonMenu";
import { useProgramMetrics } from "@/pages/Home/hooks/useProgramMetrics";
import { AtRiskMembersModule } from "./components/AtRiskMembersModule";
import { CloseToNextTierModule } from "./components/CloseToNextTierModule";
import { ProgramSummaryModule } from "./components/ProgramSummaryModule";
import { QuickActionsModule } from "./components/QuickActionsModule";
import { RecentActivityModule } from "./components/RecentActivityModule";
import { TopRewardsModule } from "./components/TopRewardsModule";
import { useOverviewInsights } from "./hooks/useOverviewInsights";

type OverviewTabProps = {
  timeHorizon: TimeHorizon;
  onTimeHorizonChange: (value: TimeHorizon) => void;
  onGrantPoints: (memberId: string) => void;
};

export function OverviewTab({
  timeHorizon,
  onTimeHorizonChange,
  onGrantPoints,
}: OverviewTabProps) {
  const { queueToast } = useQueuedToast();
  const { pending, isError, error, settings, recentTransactions, summary } =
    useProgramMetrics(timeHorizon);
  const insights = useOverviewInsights();

  if (isError) {
    return (
      <Box css={{ font: "caption", color: "critical" }}>
        {error?.message ?? "Something went wrong"}
      </Box>
    );
  }

  return (
    <OverviewPage
      pending={pending || insights.pending}
      primaryColumn={
        <>
          {summary ? (
            <ProgramSummaryModule
              timeHorizon={timeHorizon}
              onTimeHorizonChange={onTimeHorizonChange}
              summary={summary}
              currency={settings?.currency}
            />
          ) : null}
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
        <>
          <QuickActionsModule
            onExportMembers={() =>
              queueToast("Member data exported", "success")
            }
          />
          <CloseToNextTierModule entries={insights.closeToNextTier} />
          <RecentActivityModule transactions={recentTransactions} />
        </>
      }
    />
  );
}
