import { useState } from "react";
import { FullPageView } from "@stripe/ui-extension-sdk/ui";
import { Tab, Tabs } from "@stripe/ui-extension-sdk/ui/next";
import {
  useNavigation,
  useAppRoute,
} from "@stripe/ui-extension-sdk/navigation";

import { GrantPointsDrawer } from "@/components/GrantPointsDrawer";
import {
  DEFAULT_TIME_HORIZON,
  type TimeHorizon,
} from "./components/TimeHorizonMenu";
import { InsightsTab } from "./tabs/InsightsTab";
import { OverviewTab } from "./tabs/OverviewTab";

const DEFAULT_TAB = "overview";
type HomeTabId = "overview" | "insights";

type GrantDrawerState = { open: false } | { open: true; memberId?: string };

export function Home() {
  const { routeParams, key } = useAppRoute();
  const { navigateToAppRoute } = useNavigation();

  const [grantDrawer, setGrantDrawer] = useState<GrantDrawerState>({
    open: false,
  });

  // Held here rather than in the Overview tab so the selected date range
  // survives switching tabs.
  const [timeHorizon, setTimeHorizon] =
    useState<TimeHorizon>(DEFAULT_TIME_HORIZON);

  const currentTab = (key === "home" && routeParams.tabId) || DEFAULT_TAB;

  return (
    // Members, Rewards, and Activity are `ListPage` routes of their own:
    // `ListPage` must be the root of the view, so it can't live in a tab.
    <FullPageView
      pageAction={{
        label: "Grant points",
        onPress: () => setGrantDrawer({ open: true }),
      }}
    >
      <Tabs
        selectedKey={currentTab}
        onSelectionChange={(tabId) =>
          navigateToAppRoute({
            key: "home",
            params: { tabId: tabId as HomeTabId },
          })
        }
      >
        <Tab id="overview" label="Overview">
          <OverviewTab
            timeHorizon={timeHorizon}
            onTimeHorizonChange={setTimeHorizon}
          />
        </Tab>
        <Tab id="insights" label="Insights">
          <InsightsTab
            onGrantPoints={(memberId) =>
              setGrantDrawer({ open: true, memberId })
            }
          />
        </Tab>
      </Tabs>

      <GrantPointsDrawer
        shown={grantDrawer.open}
        setShown={(shown) => {
          if (!shown) setGrantDrawer({ open: false });
        }}
        preselectedMemberId={
          grantDrawer.open ? grantDrawer.memberId : undefined
        }
      />
    </FullPageView>
  );
}
