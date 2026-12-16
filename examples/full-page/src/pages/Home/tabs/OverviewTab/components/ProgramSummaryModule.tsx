import { Box, Inline, PageModule } from "@stripe/ui-extension-sdk/ui";

import { formatCurrency } from "@/utils/format";
import {
  TimeHorizonMenu,
  type TimeHorizon,
} from "@/pages/Home/components/TimeHorizonMenu";
import type { OverviewSummary } from "@/pages/Home/hooks/useProgramMetrics";
import { GrowthIndicator } from "./GrowthIndicator";
import type { ProgramConfig } from "@/data";

type ProgramSummaryModuleProps = {
  timeHorizon: TimeHorizon;
  onTimeHorizonChange: (value: TimeHorizon) => void;
  summary: OverviewSummary;
  currency?: ProgramConfig["currency"];
};

export function ProgramSummaryModule({
  timeHorizon,
  onTimeHorizonChange,
  summary,
  currency,
}: ProgramSummaryModuleProps) {
  return (
    <PageModule title="Program summary">
      <TimeHorizonMenu value={timeHorizon} onChange={onTimeHorizonChange} />
      <Box
        css={{
          marginTop: "medium",
          stack: "x",
          gap: "large",
          distribute: "space-between",
        }}
      >
        <Box css={{ stack: "y", gap: "xxsmall" }}>
          <Inline css={{ font: "caption", color: "secondary" }}>
            Total members
          </Inline>
          <Box css={{ stack: "x", gap: "xsmall", alignY: "baseline" }}>
            <Inline css={{ font: "subtitle", fontWeight: "bold" }}>
              {summary.totalMembers.value}
            </Inline>
            <GrowthIndicator pct={summary.totalMembers.pct} />
          </Box>
        </Box>
        <Box css={{ stack: "y", gap: "xxsmall" }}>
          <Inline css={{ font: "caption", color: "secondary" }}>Revenue</Inline>
          <Box css={{ stack: "x", gap: "xsmall", alignY: "baseline" }}>
            <Inline css={{ font: "subtitle", fontWeight: "bold" }}>
              {formatCurrency(summary.revenue.value, currency)}
            </Inline>
            <GrowthIndicator pct={summary.revenue.pct} />
          </Box>
        </Box>
        <Box css={{ stack: "y", gap: "xxsmall" }}>
          <Inline css={{ font: "caption", color: "secondary" }}>
            Rewards claimed
          </Inline>
          <Box css={{ stack: "x", gap: "xsmall", alignY: "baseline" }}>
            <Inline css={{ font: "subtitle", fontWeight: "bold" }}>
              {summary.redemptions.value}
            </Inline>
            <GrowthIndicator pct={summary.redemptions.pct} />
          </Box>
        </Box>
        <Box css={{ stack: "y", gap: "xxsmall" }}>
          <Inline css={{ font: "caption", color: "secondary" }}>
            Points liability
          </Inline>
          <Box css={{ stack: "x", gap: "xsmall", alignY: "baseline" }}>
            <Inline css={{ font: "subtitle", fontWeight: "bold" }}>
              {formatCurrency(summary.pointsLiability.value, currency)}
            </Inline>
            <GrowthIndicator pct={summary.pointsLiability.pct} />
          </Box>
        </Box>
      </Box>
    </PageModule>
  );
}
