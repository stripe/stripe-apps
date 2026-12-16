import { Box, OverviewPage } from "@stripe/ui-extension-sdk/ui";

import { useQueuedToast } from "@/hooks/useQueuedToast";
import type { TimeHorizon } from "@/pages/Home/components/TimeHorizonMenu";
import { useProgramMetrics } from "@/pages/Home/hooks/useProgramMetrics";
import { ChartsModule } from "./components/ChartsModule";
import { MembersByTierModule } from "./components/MembersByTierModule";
import { ProgramSummaryModule } from "./components/ProgramSummaryModule";
import { QuickActionsModule } from "./components/QuickActionsModule";
import { RecentActivityModule } from "./components/RecentActivityModule";

type OverviewTabProps = {
  timeHorizon: TimeHorizon;
  onTimeHorizonChange: (value: TimeHorizon) => void;
};

export function OverviewTab({
  timeHorizon,
  onTimeHorizonChange,
}: OverviewTabProps) {
  const { queueToast } = useQueuedToast();
  const {
    pending,
    isError,
    error,
    settings,
    recentTransactions,
    summary,
    tierData,
    memberGrowthChartData,
    revenueChartData,
  } = useProgramMetrics(timeHorizon);

  if (isError) {
    return (
      <Box css={{ font: "caption", color: "critical" }}>
        {error?.message ?? "Something went wrong"}
      </Box>
    );
  }

  return (
    <OverviewPage
      pending={pending}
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
          <ChartsModule
            memberGrowthChartData={memberGrowthChartData}
            revenueChartData={revenueChartData}
          />
        </>
      }
      secondaryColumn={
        <>
          <QuickActionsModule
            onExportMembers={() =>
              queueToast("Member data exported", "success")
            }
          />
          <MembersByTierModule tierData={tierData} />
          <RecentActivityModule transactions={recentTransactions} />
        </>
      }
    />
  );
}
