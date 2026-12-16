import {
  Box,
  Divider,
  Inline,
  Link,
  PageModule,
} from "@stripe/ui-extension-sdk/ui";
import { useNavigation } from "@stripe/ui-extension-sdk/navigation";
import { formatPoints } from "@/utils/format";
import type { CloseToNextTier } from "../insights";

type CloseToNextTierModuleProps = {
  entries: CloseToNextTier[];
};

export function CloseToNextTierModule({ entries }: CloseToNextTierModuleProps) {
  const { createAppRoute } = useNavigation();

  return (
    <PageModule title="Close to next tier">
      {entries.length === 0 ? (
        <Inline css={{ font: "caption", color: "secondary" }}>
          No members are close to the next tier.
        </Inline>
      ) : (
        <Box css={{ stack: "y", gap: "small" }}>
          {entries.map(({ member, nextTier, pointsToNextTier }, i) => (
            <Box key={member.id} css={{ stack: "y", gap: "small" }}>
              {i > 0 && <Divider />}
              <Box
                css={{
                  stack: "x",
                  distribute: "space-between",
                  alignY: "center",
                  gap: "small",
                }}
              >
                <Link
                  href={createAppRoute({
                    key: "member",
                    params: { id: member.id },
                  })}
                >
                  <Box css={{ stack: "y" }}>
                    <Box css={{ fontWeight: "semibold" }}>{member.name}</Box>
                    <Box css={{ font: "caption", color: "secondary" }}>
                      {member.tier}
                    </Box>
                  </Box>
                </Link>
                <Inline css={{ font: "caption", color: "secondary" }}>
                  {formatPoints(pointsToNextTier)} pts to {nextTier}
                </Inline>
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </PageModule>
  );
}
