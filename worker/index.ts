import { morningRoute } from "./morning-release.mjs";
import { startTradeBook, tradeHeartbeat, tradeRoute } from "./trades.mjs";
import { autopilotRoute, readBoard } from "./autopilot.mjs";
import { terminalLive } from "./terminal-live.mjs";
import { scoreboardCacheRoute } from "./scoreboard-cache.mjs";
import scoreboardFixtures from "./scoreboard-fixtures.generated.json";
import { gameLiveRoute } from "./game-live.mjs";
import handler from "vinext/server/fetch-handler";
import { runWithConnectorBinding } from "../lib/connector-context";
import type { ConnectorBinding } from "../lib/connector-contract.mjs";

import { gameCenterScoreRoute } from "./game-center-score.mjs";
import { simulatorMarksRoute } from "./simulator-marks.mjs";
import { marketQuoteRoute } from "./market-quotes.mjs";
import { bestPriceRoute } from "./best-price.mjs";
import { sportsbookRoute } from "./sportsbook-route.mjs";
import { sportsbookPaperGateway } from "./sportsbook-paper-gateway.mjs";
import { marketPilotRoute } from "./market-pilot.mjs";
import { subscriptionRoute } from "./subscriptions.mjs";
import { reelRoute } from "./reel-links.mjs";
import { growthRoute } from "./growth-metrics.mjs";

import { scenarioPublicRoute } from "./scenario-public.mjs";
import { dailyEditionRoute,loadEdition,isEditionReady } from "./daily-edition.mjs";
import { leanDailyReadRoute,readDailyWithLean } from "./lean-daily-read.mjs";
import { dailyDeliveryRoute } from "./daily-delivery.mjs";

const worker = {
  fetch(request: Request, env: Cloudflare.Env, ctx: ExecutionContext<{ CONNECTORS?: ConnectorBinding }>) {
    const path = new URL(request.url).pathname;
    if (path === "/video/dal-den-nov24-full-v1.mp4" || path === "/video/dal-den-nov24-full-v1.en.vtt") {
      return Response.redirect(new URL(path.replace("-v1.", "-v2."), request.url).href, 307);
    }
    if (new URL(request.url).pathname === "/video/lakers-wolves-dec16-cc9f00f09ae5d7ed.mp4") return Response.redirect("https://watch-the-desk-media.open-panda-1520.chatgpt.site/video/lakers-wolves-dec16-cc9f00f09ae5d7ed.mp4", 307);
    const morning = morningRoute(request,env);
    if (morning) return morning;
    const reel = reelRoute(request);
    if (reel) return reel;
    const trades = tradeRoute(request,env,ctx);
    if (trades) return trades;
    const growth = growthRoute(request, env);
    if (growth) return growth;
    const auto = autopilotRoute(request, env, Date.now(), (day: string) => {
      ctx.waitUntil(startTradeBook(env, day).catch(() => console.warn('Opening ledger deferred')));
    });
    if (auto) return auto;
    const terminal = terminalLive(request, env, (day:string) => readBoard(env.DB,day));
    if (terminal) return terminal;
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
    if (scenario) {
      // The deployed background worker already calls these authenticated
      // routes continuously. Never delay or alter its primary response.
      if(request.method==='POST' && ['/api/desk-scenario/runner','/api/desk-scenario/runner/compute','/api/desk-scenario/evidence'].includes(new URL(request.url).pathname)){
        return Promise.resolve(scenario).then(response=>{
          if(response.ok)ctx.waitUntil(tradeHeartbeat(env).catch(()=>console.warn('Trade refresh deferred')));
          return response;
        });
      }
      return scenario;
    }
    const score = gameCenterScoreRoute(request, env);
    if (score) return score;
    const simulatorMarks = simulatorMarksRoute(request, env);
    if (simulatorMarks) return simulatorMarks;
    const sportsbook = sportsbookRoute(request, env);
    if (sportsbook) return sportsbook;
    const bestPrice = bestPriceRoute(request, env, readBoard);
    if (bestPrice) return bestPrice;
    const quotes = marketQuoteRoute(request, env);
    if (quotes) return quotes;
    const marketPilot = marketPilotRoute(request, env);
    if (marketPilot) return marketPilot;
    const subscription = subscriptionRoute(request, env, ctx);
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
