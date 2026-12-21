declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    BUCKET?: R2Bucket;
    DESK_GITHUB_TOKEN?: string;
    DESK_SCENARIO_TOKEN_KEY?: string;
    DESK_SCENARIO_PUBLIC_ENABLED?: string;
    DESK_EVIDENCE_SYNC_TOKEN?: string;
    DESK_SCENARIO_PROVISION_TOKEN?: string;
    DESK_SCENARIO_PROVISION_EXPIRES?: string;
    DESK_SCENARIO_OWNER_EMAIL?: string;
    DESK_SCENARIO_SUPERVISED?: string;
    DESK_SCENARIO_PILOT_ENABLED?: string;
    DESK_SCENARIO_DAILY_LIMIT?: string;
    BALLDONTLIE_API_KEY?: string;
    DESK_SCORE_PILOT_ENABLED?: string;
    BUCKET?: R2Bucket;
  }
}
