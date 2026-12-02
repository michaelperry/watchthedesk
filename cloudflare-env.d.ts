declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    BALLDONTLIE_API_KEY?: string;
    DESK_SCORE_PILOT_ENABLED?: string;
    BUCKET?: R2Bucket;
  }
}
