import {
  getMemberEngagementStatus,
  type Member,
  type ProgramConfig,
  type Reward,
  type TierName,
} from "@/data";

/** How close (as a share of the next tier's minimum) counts as "close". */
const CLOSE_TO_NEXT_TIER_RATIO = 0.2;

const NEXT_TIER: Record<TierName, TierName | undefined> = {
  "Bean Counter": "Barista",
  Barista: "Roastmaster",
  Roastmaster: undefined,
};

const THRESHOLD_KEY = {
  "Bean Counter": "beanCounter",
  Barista: "barista",
  Roastmaster: "roastmaster",
} as const satisfies Record<TierName, keyof ProgramConfig["tierThresholds"]>;

/**
 * Members whose last order falls in the "at risk" engagement window, with the
 * highest lifetime spend first: the ones most worth winning back.
 */
export function getAtRiskMembers(
  members: readonly Member[],
  engagementWindows: ProgramConfig["engagementWindows"],
  limit = 5,
): Member[] {
  return members
    .filter(
      (member) =>
        getMemberEngagementStatus(member, engagementWindows) === "at-risk",
    )
    .sort((a, b) => b.lifetimeSpend - a.lifetimeSpend)
    .slice(0, limit);
}

export type CloseToNextTier = {
  member: Member;
  nextTier: TierName;
  pointsToNextTier: number;
};

/** Members within reach of the next tier, closest first. */
export function getMembersCloseToNextTier(
  members: readonly Member[],
  tierThresholds: ProgramConfig["tierThresholds"],
  limit = 5,
): CloseToNextTier[] {
  return members
    .flatMap((member): CloseToNextTier[] => {
      const nextTier = NEXT_TIER[member.tier];
      if (!nextTier) return [];

      const nextTierMin = tierThresholds[THRESHOLD_KEY[nextTier]].min;
      const pointsToNextTier = nextTierMin - member.points;
      const isClose =
        pointsToNextTier > 0 &&
        pointsToNextTier <= nextTierMin * CLOSE_TO_NEXT_TIER_RATIO;

      return isClose ? [{ member, nextTier, pointsToNextTier }] : [];
    })
    .sort((a, b) => a.pointsToNextTier - b.pointsToNextTier)
    .slice(0, limit);
}

/** The most redeemed rewards. */
export function getTopRewards(rewards: readonly Reward[], limit = 3): Reward[] {
  return [...rewards]
    .sort((a, b) => b.redemptionCount - a.redemptionCount)
    .slice(0, limit);
}
