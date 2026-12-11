import {createHash} from 'node:crypto';
export const schema=`CREATE TABLE IF NOT EXISTS desk_sportsbook_paper_editions (
 day TEXT PRIMARY KEY, id TEXT NOT NULL UNIQUE, published_ms INTEGER NOT NULL,
 payload TEXT NOT NULL, sha256 TEXT NOT NULL
);`;
const hash=x=>createHash('sha256').update(x).digest('hex');
const dateOK=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x);
export function sportsbookPaperStore(db,clock=Date.now){
 async function publish(e){
  const pub=Date.parse(e?.publishedAt),now=clock();
  if(!dateOK(e?.day)||e.id!=='sportsbook-paper:'+e.day||e.basis!=='sportsbook-moneyline-paper-v1'||
   e.paperOnly!==true||!Number.isFinite(pub)||pub>now||now-pub>15000||e.anchors?.length!==5)return false;
  const payload=JSON.stringify(e);
  if(payload.length>28000)return false;
  const row=await db.prepare(`INSERT OR IGNORE INTO desk_sportsbook_paper_editions(day,id,published_ms,payload,sha256)
   SELECT ?,?,?,?,? WHERE EXISTS(SELECT 1 FROM desk_model_budget_reservations WHERE id=? AND day=? AND kind='lean-daily')
   AND (SELECT COUNT(DISTINCT anchor) FROM desk_model_attempt_events WHERE reservation_id=? AND stage='dispatching')=5 RETURNING id`)
    .bind(e.day,e.id,pub,payload,hash(payload),e.id,e.day,e.id).first();
  return row?.id===e.id;
 }
 async function read(day){
  if(!dateOK(day))return null;
  const row=await db.prepare('SELECT id,published_ms,payload,sha256 FROM desk_sportsbook_paper_editions WHERE day=?').bind(day).first();
  if(!row||row.published_ms>clock()||hash(row.payload)!==row.sha256)return null;
  const e=JSON.parse(row.payload);
  return e.id===row.id&&e.day===day&&Date.parse(e.publishedAt)===row.published_ms&&e.basis==='sportsbook-moneyline-paper-v1'&&e.paperOnly===true?e:null;
 }
 return {read,publish};
}
