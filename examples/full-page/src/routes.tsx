import {
  createRoutes,
  Redirect,
  route,
} from "@stripe/ui-extension-sdk/navigation";

import { ActivityPage } from "./pages/Activity";
import { Home } from "./pages/Home";
import { MemberDetailPage } from "./pages/MemberDetail";
import { MembersPage } from "./pages/Members";
import { RewardDetailPage } from "./pages/RewardDetail";
import { RewardsPage } from "./pages/Rewards";
import { TransactionDetailPage } from "./pages/TransactionDetail";

// The router renders the first route whose pattern matches, in declaration
// order. Static list routes must come before `home`, otherwise its optional
// `/:tabId?` segment would also match them (e.g. `/members`).
export const routes = createRoutes({
  members: route("/members", () => <MembersPage />),
  rewards: route("/rewards", (_params, context) => (
    <RewardsPage userContext={context.userContext} />
  )),
  activity: route("/activity", () => <ActivityPage />),
  home: route("/:tabId?", () => <Home />),
  member: route("/members/:id", ({ id }) => <MemberDetailPage id={id} />),
  reward: route("/rewards/:id", ({ id }) => <RewardDetailPage id={id} />),
  transaction: route("/activity/:id", ({ id }) => (
    <TransactionDetailPage id={id} />
  )),

  // Legacy route (Pizzazz v0.9)
  // v0.9 called them "customers"; v1.0 renamed to "members".
  // Keep this so bookmarked /customers/:id links still open the right member.
  legacyCustomer: route("/customers/:id", ({ id }) => (
    <Redirect route={{ key: "member", params: { id } }} />
  )),
});

declare module "@stripe/ui-extension-sdk/navigation" {
  interface RouteRegister {
    routes: typeof routes;
  }
}
