import { Box, OverviewPage } from "@stripe/ui-extension-sdk/ui";

import {
  TimeHorizonMenu,
  type TimeHorizon,
} from "@/pages/Home/components/TimeHorizonMenu";
import { useProgramMetrics } from "@/pages/Home/hooks/useProgramMetrics";
import { ChartsModule } from "./components/ChartsModule";
import { MembersByTierModule } from "./components/MembersByTierModule";

type AnalyticsTabProps = {
  timeHorizon: TimeHorizon;
  onTimeHorizonChange: (value: TimeHorizon) => void;
};

export function AnalyticsTab({
  timeHorizon,
  onTimeHorizonChange,
}: AnalyticsTabProps) {
  const {
    pending,
    isError,
    error,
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
    // `OverviewPage` can live inside a `Tab`, unlike `ListPage` and
    // `DetailPage`, which must be the root of the view.
    <OverviewPage
      pending={pending}
      primaryColumn={
        <Box css={{ stack: "y", gap: "medium" }}>
          <TimeHorizonMenu value={timeHorizon} onChange={onTimeHorizonChange} />
          <ChartsModule
            memberGrowthChartData={memberGrowthChartData}
            revenueChartData={revenueChartData}
          />
        </Box>
      }
      secondaryColumn={<MembersByTierModule tierData={tierData} />}
    />
  );
}
