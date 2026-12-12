import { scoreboardCacheRoute } from "./scoreboard-cache.mjs";
import scoreboardFixtures from "./scoreboard-fixtures.generated.json";
import { gameLiveRoute } from "./game-live.mjs";
import handler from "vinext/server/fetch-handler";
import { runWithConnectorBinding } from "../lib/connector-context";
import type { ConnectorBinding } from "../lib/connector-contract.mjs";

import { gameCenterScoreRoute } from "./game-center-score.mjs";
import { simulatorMarksRoute } from "./simulator-marks.mjs";
import { marketQuoteRoute } from "./market-quotes.mjs";
import { sportsbookRoute } from "./sportsbook-route.mjs";
import { sportsbookPaperGateway } from "./sportsbook-paper-gateway.mjs";
import { marketPilotRoute } from "./market-pilot.mjs";
import { subscriptionRoute } from "./subscriptions.mjs";

import { scenarioPublicRoute } from "./scenario-public.mjs";
import { dailyEditionRoute,loadEdition,isEditionReady } from "./daily-edition.mjs";
import { leanDailyReadRoute,readDailyWithLean } from "./lean-daily-read.mjs";
import { dailyDeliveryRoute } from "./daily-delivery.mjs";

const worker = {
  fetch(request: Request, env: Cloudflare.Env, ctx: ExecutionContext<{ CONNECTORS?: ConnectorBinding }>) {
    const boardScores = scoreboardCacheRoute(request, env, scoreboardFixtures);
    if (boardScores) return boardScores;
    const live = gameLiveRoute(request);
    if (live) return live;
    const paper = sportsbookPaperGateway(request, env, scoreboardFixtures);
    if (paper) return paper;
    const leanDaily = leanDailyReadRoute(request, env);
    if (leanDaily) return leanDaily;
    const daily = readDailyWithLean(request, env, dailyEditionRoute);
    if (daily) return daily;
    const delivery = dailyDeliveryRoute(request, env, Date.now(), fetch, {loadEdition: id=>loadEdition(env,id),isEditionReady});
    if (delivery) return delivery;
    const scenario = scenarioPublicRoute(request, env);
    if (scenario) return scenario;
    const score = gameCenterScoreRoute(request, env);
    if (score) return score;
    const simulatorMarks = simulatorMarksRoute(request, env);
    if (simulatorMarks) return simulatorMarks;
    const sportsbook = sportsbookRoute(request, env);
    if (sportsbook) return sportsbook;
    const quotes = marketQuoteRoute(request, env);
    if (quotes) return quotes;
    const marketPilot = marketPilotRoute(request, env);
    if (marketPilot) return marketPilot;
    const subscription = subscriptionRoute(request, env);
    if (subscription) return subscription;
    let binding = ctx.props?.CONNECTORS;
    // Local preview emulates the same request-scoped capability. This branch and
    // the auxiliary service binding are absent from production builds.
    if (import.meta.env.DEV && !binding && env.CONNECTORS) {
      const preview = env.CONNECTORS;
      const expiresAt = Date.now() + 60_000;
      binding = {
        async getContext() {
          if (Date.now() >= expiresAt) return { status: "request_context_expired" };
          return preview.getContext?.() ?? { status: "binding_unavailable" };
        },
        async invoke(connectorId, actionName, args) {
          if (Date.now() >= expiresAt) {
            return { status: "request_context_expired", message: "This request has expired. Please try again." };
          }
          return preview.invoke(connectorId, actionName, args);
        },
      };
    }
    return runWithConnectorBinding(binding, () => handler.fetch(request, env, ctx));
  },
};

export default worker;
