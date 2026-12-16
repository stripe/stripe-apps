import { useMemo } from "react";
import { useMembersQuery, useRewardsQuery, useSettingsQuery } from "@/data";
import { initialProgramConfig } from "@/data/config";
import {
  getAtRiskMembers,
  getMembersCloseToNextTier,
  getTopRewards,
} from "../insights";

/** Actionable lists for the Overview tab, derived from members and rewards. */
export function useOverviewInsights() {
  const membersQuery = useMembersQuery();
  const rewardsQuery = useRewardsQuery();
  const { data: settings } = useSettingsQuery();
  const config = settings ?? initialProgramConfig;

  const insights = useMemo(() => {
    const members = membersQuery.data ?? [];
    return {
      atRiskMembers: getAtRiskMembers(members, config.engagementWindows),
      closeToNextTier: getMembersCloseToNextTier(
        members,
        config.tierThresholds,
      ),
      topRewards: getTopRewards(rewardsQuery.data ?? []),
    };
  }, [
    membersQuery.data,
    rewardsQuery.data,
    config.engagementWindows,
    config.tierThresholds,
  ]);

  return {
    ...insights,
    engagementWindows: config.engagementWindows,
    currency: config.currency,
    pending: membersQuery.isPending || rewardsQuery.isPending,
  };
}
