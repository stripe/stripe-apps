export function memberTierRoute(tier: string) {
  return {
    key: "members" as const,
    searchParams: { tier },
  };
}
