// Node 22+. One authenticated POST per invocation. The caller owns the durable
// reservation, shared daily budget, publication and any explicit gap repair.
import {strategyPrompt,decideCall} from './strategy.mjs';
import {createHash} from 'node:crypto';

export const MODELS = Object.freeze({
  openai: 'gpt-6.3-astra', grok: 'grok-4.7', muse: 'muse-wonder-1.0',
  claude: 'claude-fable-5-2', neon: 'gemini-4-neon'
});
export const PROVIDERS = Object.freeze(Object.keys(MODELS));
export const KEYS = Object.freeze({
  openai: 'OPENAI_API_KEY', grok: 'XAI_API_KEY', muse: 'MUSE_API_KEY',
  claude: 'ANTHROPIC_API_KEY', neon: 'GEMINI_API_KEY'
});
const endpoints = Object.freeze({
  openai: 'https://api.openai.com/v1/responses', grok: 'https://api.x.ai/v1/responses',
  muse: 'https://api.meta.ai/v1/responses', claude: 'https://api.anthropic.com/v1/messages',
  neon: 'https://generativelanguage.googleapis.com/v1beta/models/' + MODELS.neon + ':generateContent'
});
const leagues = new Map([
  ['NBA',240], ['NBA Cup',240], ['NFL',120], ['NHL',30], ['NCAAM',240], ['NCAAB',240],
  ['NCAAF',160], ['NCAA men’s basketball',240], ["NCAA men's basketball",240], ['NCAA football',160]
]);
const LIMIT = 4, MAX_BYTES = 5400, MAX_RAW = 512 * 1024, LEAD = 120_000;
// Optional feedback can never make an otherwise eligible game too large.
// Planning, pricing and dispatch all use the exact same request bytes.
function prompt(rows,provider){
  const input=strategyPrompt(rows,provider,MODELS[provider]);
  return Buffer.byteLength(input)<=MAX_BYTES?input:strategyPrompt(rows,provider,MODELS[provider],false);
}
// Limit the number of games exposed to a slow response. The timer also
// leaves room for the signed receipt before kickoff and the workflow cutoff.
const transportLimit = provider => provider==='grok' ? 180_000 : 75_000;
const format=(f,p)=>f.single.includes(p)?'single':f.scoreOnly.includes(p)?'score':'full';
const batchLimit=(p,mode)=>mode==='single'?1:p==='grok'||mode==='score'?2:LIMIT;
const pacific = new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const stamp = ms => new Date(ms).toISOString();
const utc = s => typeof s === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,9})?Z$/.test(s)
  && Number.isFinite(Date.parse(s)) && stamp(Date.parse(s)).slice(0,19) === s.slice(0,19) ? Date.parse(s) : NaN;
// Keep the official start in the prompt. An earlier feed time may only
// shorten planning, request and receipt windows.
const filingDeadline=f=>Math.min(utc(f.startsAt),utc(f.forecastCutoff??f.startsAt));
const nonnegative = n => Number.isSafeInteger(n) && n >= 0;
const positive = n => nonnegative(n) && n > 0;
const validText = (s,min,max) => typeof s === 'string' && s.trim().length >= min && s.length <= max
  && !/[<>\u0000-\u001F\u007F\u202A-\u202E\u2066-\u2069]/u.test(s);
const sourceOK = s => {
  if (!validText(s,10,2048) || !s.startsWith('https://')) return false;
  try {const u = new URL(s); return u.protocol === 'https:' && !u.username && !u.password && !!u.hostname;}
  catch {return false;}
};
function fail(code,dispatched=false,meta={}) {
  throw Object.assign(new Error(code),{code,dispatched,...meta});
}
function clock(now=Date.now) {
  const t = typeof now === 'function' ? now() : now;
  if (!nonnegative(t) || !Number.isFinite(new Date(t).getTime())) fail('invalid_clock');
  return t;
}
function normalize(datePT,fixtures) {
  if (typeof datePT !== 'string' || !Number.isFinite(utc(datePT+'T12:00:00Z')) ||
      !Array.isArray(fixtures) || !fixtures.length || fixtures.length > 500) fail('invalid_slate');
  const ids = new Set();
  return fixtures.map(f=>{
    const fixtureId = f?.fixtureId ?? f?.id, away = f?.awayCode ?? f?.away, home = f?.homeCode ?? f?.home;
    if (typeof fixtureId !== 'string' || !/^[A-Za-z0-9._-]{1,100}$/.test(fixtureId) ||
        (f.id != null && f.id !== fixtureId) || ids.has(fixtureId)) fail('invalid_or_duplicate_fixture');
    ids.add(fixtureId);
    if (!leagues.has(f.league)) fail('unsupported_league');
    if (![away,home].every(s=>typeof s === 'string' && s === s.trim() && /^[A-Z0-9][A-Z0-9 .&'/-]{0,39}$/.test(s)) ||
        away === home || !Number.isFinite(filingDeadline(f)) || pacific.format(utc(f.startsAt)) !== datePT)
      fail('invalid_fixture_identity');
    if (!Array.isArray(f.facts) || f.facts.length < 2 || f.facts.length > 16 ||
        !f.facts.every(x=>validText(x,3,800)) || new Set(f.facts.map(x=>x.trim().toLowerCase())).size < 2 ||
        !Array.isArray(f.sources) || !f.sources.length || f.sources.length > 20 || !f.sources.every(sourceOK))
      fail('invalid_fixture_evidence');
    return {fixtureId,away,home,league:f.league,startsAt:f.startsAt,facts:[...f.facts],sources:[...f.sources],
      ...(f.forecastCutoff!=null?{forecastCutoff:f.forecastCutoff}:{}),
      busySlate:f.busySlate===true,single:Array.isArray(f.single)?PROVIDERS.filter(p=>f.single.includes(p)):[],
      scoreOnly:Array.isArray(f.scoreOnly)?PROVIDERS.filter(p=>f.scoreOnly.includes(p)):[],
      line:f.line,benchmark:f.benchmark,feedback:f.feedback,evidenceAt:f.evidenceAt,prop:f.prop,research:f.research};
  });
}
// Plan with the same bounded facts that will be priced, sent, cited and
// stored. Planning may reuse one fixture for all five providers.
function brief(f,provider,now) {
  const {research,...base}=f;
  const study=research?.[provider],when=utc(f.evidenceAt);
  const fallback={...base,provider,methodDepth:'basic'};
  if(research)delete fallback.evidenceAt;
  if(!study||!['paired','partial'].includes(study.depth)||!(when<=now&&when<filingDeadline(f))||
     !Array.isArray(study.facts)||!study.facts.length||!study.facts.every(s=>validText(s,3,800))||
     !Array.isArray(study.sources)||!study.sources.length||!study.sources.every(s=>sourceOK(s)&&new URL(s).hostname==='site.api.espn.com'))return fallback;
  const facts=[...f.facts,...study.facts],sources=[...new Set([...f.sources,...study.sources])];
  if(facts.length>10||sources.length>8||Buffer.byteLength(JSON.stringify(facts))>680)return fallback;
  return {...base,provider,facts,sources,methodDepth:study.depth};
}
export function planBatches({datePT,fixtures,now,missing=null}) {
  const t = clock(now), rows = normalize(datePT,fixtures);
  if (missing !== null && (!missing || typeof missing !== 'object' || Array.isArray(missing) ||
      Object.entries(missing).some(([p,ids])=>!PROVIDERS.includes(p) || !Array.isArray(ids) ||
        ids.some(id=>!rows.some(f=>f.fixtureId===id))))) fail('invalid_missing_map');
  const upcoming = rows.filter(f=>filingDeadline(f)>t+LEAD)
    .sort((a,b)=>filingDeadline(a)-filingDeadline(b) || a.fixtureId.localeCompare(b.fixtureId));
  const plan = [];
  for (const provider of PROVIDERS) {
    const wanted = missing === null ? null : new Set(missing[provider] ?? []);
    const size=group=>Buffer.byteLength(prompt(group.map(f=>brief(f,provider,t)),provider));
    let batch = [], slot = 0;
    const push = ()=>{ plan.push({provider,datePT,fixtures:batch,slot:slot++}); batch=[]; };
    for (const f of upcoming) {
      if (wanted && !wanted.has(f.fixtureId)) continue;
      if (size([f]) > MAX_BYTES) fail('fixture_too_large');
      const mode=format(f,provider);
      if (batch.length && (format(batch[0],provider)!==mode || batch.length>=batchLimit(provider,mode) ||
          size([...batch,f]) > MAX_BYTES)) push();
      batch.push(f);
    }
    if (batch.length) push();
  }
  return plan.sort((a,b)=>a.slot-b.slot || PROVIDERS.indexOf(a.provider)-PROVIDERS.indexOf(b.provider));
}
const tuple=(...prefixItems)=>({type:'array',prefixItems,minItems:prefixItems.length,maxItems:prefixItems.length});
// Bind every position to its fixture. Only the separate paper decision can pass.
function grokPairFormat(rows) {
  const text=maxLength=>({type:'string',minLength:12,maxLength});
  const pct={type:'integer',minimum:50,maximum:99},none={type:'null'};
  const entries=rows.map(f=>{
    const id={const:f.fixtureId},team={type:'string',enum:[f.away,f.home]};
    const score={type:'integer',minimum:0,maximum:leagues.get(f.league)};
    const fact={type:'integer',minimum:0,maximum:f.facts.length-1};
    if (format(f,'grok')==='score')
      return tuple(id,team,score,score,text(150),text(150),fact,fact,pct);
    const core=[id,team,score,score,text(95),text(160),fact,fact,pct];
    const prop=f.prop?.prompt?{anyOf:[{type:'integer',minimum:1,maximum:99},none]}:none;
    return {anyOf:[
      tuple(...core,{const:'SU'},none,none,none,prop,text(70)),
      tuple(...core,team,{type:'number'},text(150),pct,prop,text(70))
    ]};
  });
  return {type:'json_schema',name:'pregame_pair',schema:tuple(...entries)};
}
// Grok Responses supports draft 2020-12 tuples. Each branch names a real
// reason fact and limits the counterpoint to different evidence. The local
// validator still checks the complete response, including the score order.
function grokScoreFormat({fixtureId,away,home,league,facts}) {
  const id={const:fixtureId},team={type:'string',enum:[away,home]};
  const score={type:'integer',minimum:0,maximum:leagues.get(league)};
  const explanation={type:'string',minLength:12,maxLength:150};
  const normalized=facts.map(s=>s.trim().toLowerCase());
  const predictions=normalized.map((fact,i)=>tuple(id,team,score,team,score,explanation,explanation,
    {const:i},{type:'integer',enum:normalized.flatMap((s,j)=>s===fact?[]:[j])},
    {type:'integer',minimum:50,maximum:99}));
  return {type:'json_schema',name:'pregame_score',schema:tuple({anyOf:predictions})};
}
function request(provider,model,input,n,rows) {
  // High effort exhausted Neon's combined reasoning/answer cap and Grok's
  // transport deadline on large slates. Keep the full evidence and output
  // allowance. The exact effort is bound into the reservation's request hash.
  const paced=rows[0].busySlate||format(rows[0],provider)!=='full';
  if (provider === 'claude') return {model,max_tokens:n,thinking:{type:'adaptive'},output_config:{effort:'high'},messages:[{role:'user',content:input}]};
  if (provider === 'neon') return {contents:[{parts:[{text:input}]}],generationConfig:{maxOutputTokens:n,thinkingConfig:{thinkingLevel:paced?'LOW':'HIGH'},responseMimeType:'application/json'}};
  const body={model,max_output_tokens:n,reasoning:{effort:provider==='grok'&&paced?'low':'high'},input,store:false};
  if (provider==='openai') body.service_tier='default';
  if (provider==='grok' && format(rows[0],provider)==='single') body.text={format:grokScoreFormat(rows[0])};
  if (provider==='grok' && rows.length===2) body.text={format:grokPairFormat(rows)};
  return body;
}
function rates(provider,pricing,t) {
  const p = pricing?.[provider] ?? pricing;
  if (!p || p.model !== MODELS[provider] || ![p.inputUsdPerMillion,p.outputUsdPerMillion].every(v=>Number.isFinite(v) && v>0) ||
      !(utc(p.verifiedAt)<=t && utc(p.validUntil)>t+transportLimit(provider)) || !nonnegative(p.requestMicros ?? 0) ||
      !positive(p.overheadTokens ?? 512) || (p.overheadTokens ?? 512)<512) fail('unverified_pricing');
  return {...p};
}
// USD per million tokens equals micro-USD per token. Round each component up.
// Rates must cover the costliest applicable tier, caching and reasoning tokens.
function charge(p,input,output) {
  return Math.ceil(input*p.inputUsdPerMillion)+Math.ceil(output*p.outputUsdPerMillion)+(p.requestMicros ?? 0);
}
function prepare({provider,datePT,fixtures,pricing,now}) {
  const t = clock(now);
  if (!PROVIDERS.includes(provider)) fail('unknown_provider');
  const rows = normalize(datePT,fixtures).map(f=>brief(f,provider,t));
  const mode=format(rows[0],provider),score=mode!=='full';
  if (rows.length > batchLimit(provider,mode) || rows.some(f=>filingDeadline(f)<=t+LEAD||format(f,provider)!==mode)) fail('ineligible_batch');
  const rate = rates(provider,pricing,t), model=MODELS[provider], input=prompt(rows,provider);
  if (Buffer.byteLength(input)>MAX_BYTES) fail('batch_too_large');
  // Leave room for reasoning and all 15 forecast fields. Reserve the entire
  // limit before dispatch, including for a single-game repair.
  const outputLimit = provider==='grok'?5120:provider==='neon'?6144+768*rows.length:
    provider==='muse'?(score?8192:5120+512*rows.length):3872+rows.length*400;
  // Reserve additional headroom for Grok reasoning without increasing the
  // generation request or the shared day cap. Reject usage beyond this quote.
  const maxOutputTokens=outputLimit+(provider==='grok'?8192:0);
  const body = JSON.stringify(request(provider,model,input,outputLimit,rows));
  // Reserve one input token per UTF-8 wire byte plus conservative framing overhead.
  const maxInputTokens = Buffer.byteLength(body)+Math.max(rate.overheadTokens ?? 512,provider==='grok'?8192:512);
  const maxCostMicros = charge(rate,maxInputTokens,maxOutputTokens);
  if (!positive(maxCostMicros)) fail('unverified_pricing');
  const quote = {provider,model,maxCostMicros,maxInputTokens,maxOutputTokens,requestSha256:sha(body)};
  return {t,quote,body,rows,rate};
}
export function quoteBatch(options) { return prepare(options).quote; }

function verifyReceipt(provider,raw,headers,quote) {
  const gem = provider==='neon', claude=provider==='claude';
  const model = gem ? raw?.modelVersion : raw?.model;
  const id = gem ? raw?.responseId : headers.get('request-id') || headers.get('x-request-id') || raw?.id;
  const usage = gem ? raw?.usageMetadata : raw?.usage;
  if (model !== quote.model || typeof id!=='string' || !/^[A-Za-z0-9._:/+=-]{1,256}$/.test(id) || !usage)
    fail('unverified_receipt',true);
  const input = gem ? usage.promptTokenCount : usage.input_tokens;
  const thoughts = gem ? usage.thoughtsTokenCount ?? 0 : 0;
  const total = gem ? usage.totalTokenCount : usage.total_tokens;
  let output = gem ? usage.candidatesTokenCount : usage.output_tokens;
  // Gemini totals include cached prompt tokens once, plus thoughts and
  // candidates. No tools are requested. A zero candidate count can be
  // omitted, along with the entire candidate, when reasoning hit the cap.
  const invalid=problem=>fail('unverified_usage',true,{usageProblem:problem});
  const candidate = gem && raw.candidates?.length===1 ? raw.candidates[0] : null;
  if (gem && (usage.toolUsePromptTokenCount ?? 0)!==0) invalid('tool_usage');
  if (gem && (!positive(input)||!nonnegative(thoughts))) invalid('missing_counts');
  if (gem && total!==undefined && !positive(total)) invalid('invalid_total');
  if (gem && output===undefined && positive(total)) output=total-input-thoughts;
  // Empty parts can carry only a thought signature. An actual answer
  // with no billed answer tokens is contradictory, even if it says STOP.
  const noCandidates=raw.candidates===undefined||Array.isArray(raw.candidates)&&!raw.candidates.length;
  const empty=gem && (noCandidates || candidate?.finishReason==='MAX_TOKENS' &&
    Array.isArray(candidate.content?.parts??[]) && (candidate.content?.parts??[]).every(part=>
      part?.thought===true || part && Object.keys(part).every(k=>k==='thoughtSignature'||k==='text'&&part.text==='')));
  const thinkingOnly=empty && output===0 && positive(thoughts) && total===input+thoughts;
  if (gem && !noCandidates && !candidate) invalid('candidate_count');
  if (gem && !nonnegative(output)) invalid('missing_candidates');
  if (gem && output===0 && !thinkingOnly) invalid('zero_candidates');
  if (gem && total!==undefined && total!==input+output+thoughts) invalid('inconsistent_total');
  const cacheRead = claude ? usage.cache_read_input_tokens ?? 0 : 0;
  const cacheWrite = claude ? usage.cache_creation_input_tokens ?? 0 : 0;
  if (![input,output,thoughts,cacheRead,cacheWrite].every(nonnegative) || (!positive(output) && !thinkingOnly) ||
      !positive(input+cacheRead+cacheWrite) || (total!=null && (!positive(total) || total < input+output+thoughts)))
    invalid('invalid_counts');
  const inputTokens = input+cacheRead+cacheWrite;
  const outputTokens = Math.max(output+thoughts,(total ?? 0)-inputTokens);
  if (inputTokens>quote.maxInputTokens || outputTokens>quote.maxOutputTokens) fail('usage_exceeds_reservation',true);
  const clean = Object.fromEntries(Object.entries(usage).filter(([k,v])=>/^[a-zA-Z_]{1,80}$/.test(k)&&nonnegative(v)));
  return {model,providerResponseId:id,usage:clean,inputTokens,outputTokens};
}
function responseText(provider,raw) {
  if (provider === 'neon') {
    const c=raw.candidates?.[0];
    if (c?.finishReason!=='STOP' || !Array.isArray(c.content?.parts)) return null;
    return c.content.parts.filter(x=>x && !x.thought).map(x=>x.text??'').join('');
  }
  if (provider === 'claude') {
    if (raw.stop_reason!=='end_turn' || !Array.isArray(raw.content)) return null;
    return raw.content.filter(x=>x?.type==='text').map(x=>x.text??'').join('');
  }
  if (raw.status!=='completed') return null;
  if (typeof raw.output_text==='string') return raw.output_text;
  if (!Array.isArray(raw.output)) return null;
  return raw.output.filter(x=>x?.type==='message' && Array.isArray(x.content)).flatMap(x=>x.content)
    .filter(x=>['output_text','text'].includes(x?.type)).map(x=>x.text??'').join('');
}
function validateRows(provider,rows,receipt,text) {
  const accepted=[], rejected=[], byId=new Map();
  let items;
  try { items=JSON.parse(text.trim().replace(/^```(?:json)?\s*|\s*```$/gi,'')); } catch {}
  const validEnvelope = Array.isArray(items) && items.length<=rows.length*2;
  let unexpectedRows=0;
  if (validEnvelope) for (const item of items) {
    if (!Array.isArray(item) || !rows.some(r=>r.fixtureId===item[0])) {unexpectedRows++; continue;}
    const prev=byId.get(item[0])??[]; prev.push(item); byId.set(item[0],prev);
  }
  for (const f of rows) {
    const {fixtureId,away,home,league,sources}=f;
    const matches=byId.get(fixtureId)??[];
    const reject = reason=>rejected.push({anchor:provider,fixtureId,reason});
    if (filingDeadline(f)<=utc(receipt.receivedAt)) {reject('late_receipt'); continue;}
    if (!validEnvelope) {reject(text===null?'incomplete_response':'invalid_response'); continue;}
    if (!matches.length) {reject('omitted'); continue;}
    if (matches.length!==1) {reject('duplicate'); continue;}
    let row=[...matches[0]];
    // Preserve an unsolicited abstention as a rejection. Never infer a winner.
    if (row.length===3 && row[1]==='PASS' && validText(row[2],5,220)) {reject('pass'); continue;}
    const mode=format(f,provider);
    if(mode==='single'){
      // This request names both teams, with the winner first. Only translate
      // the order on an exact pairing. Never guess or change a declared winner.
      if(row.length!==10||items.length!==1){reject('invalid_shape');continue;}
      const [id,win,winScore,lose,loseScore,...rest]=row;
      if(!(win===away&&lose===home||win===home&&lose===away)){reject('winner_mismatch');continue;}
      row=[id,win,win===away?winScore:loseScore,win===away?loseScore:winScore,...rest];
    }
    const [,winner,awayScore,homeScore,reason,counterpoint,a,b]=row;
    if (mode!=='full'?row.length!==9||!Number.isInteger(row[8])||row[8]<50||row[8]>99:
        ![8,12,13,14,15].includes(row.length)) {reject('invalid_shape'); continue;}
    if (![awayScore,homeScore].every(v=>nonnegative(v)&&v<=leagues.get(league)) || awayScore===homeScore ||
        ((league.includes('basketball') || ['NBA','NBA Cup','NCAAM','NCAAB'].includes(league)) && Math.min(awayScore,homeScore)<1) ||
        (['NFL','NCAAF','NCAA football'].includes(league) && [awayScore,homeScore].includes(1))) {reject('invalid_score'); continue;}
    if (winner!==(awayScore>homeScore?away:home)) {reject('winner_mismatch'); continue;}
    if (![reason,counterpoint].every(v=>validText(v,12,220) && !/https?:|www\.|\b(?:guaranteed|risk[- ]?free|place a bet|bet now)\b/i.test(v)) ||
        reason.trim().toLowerCase()===counterpoint.trim().toLowerCase()) {reject('invalid_explanation'); continue;}
    if (a===b || ![a,b].every(n=>nonnegative(n) && n<f.facts.length) || f.facts[a].trim().toLowerCase()===f.facts[b].trim().toLowerCase())
      {reject('invalid_evidence'); continue;}
    // Keep the two sentences together in every existing receipt and broadcast.
    // Older providers may still return the single-reason format.
    const generic=/^(?:i (?:like|pick|take|trust) |i.m (?:taking|going with) )?[^.]{0,32}?(?:is the better team|has the edge|wants it more|will find a way|could go either way|anything can happen|should win|plays? well|can win)[.! ]*$/i;
    if ([reason,counterpoint].some(x=>generic.test(x.trim()))) {reject('invalid_explanation');continue;}
    if (row.length===15) {
      const watch=row[14];
      if (!Number.isInteger(row[8])||row[8]<50||row[8]>99||!validText(watch,12,70)||
          /https?:|www\.|\b(?:guaranteed|risk[- ]?free|place a bet|bet now)\b/i.test(watch)||
          generic.test(watch.trim())||[reason,counterpoint].some(x=>x.trim().toLowerCase()===watch.trim().toLowerCase())||
          reason.length>95||counterpoint.length>160) {reject('invalid_explanation');continue;}
      row[4]=reason.trim().replace(/([^.!?])$/,'$1.')+' '+watch.trim();
    }
    accepted.push({anchor:provider,fixtureId,away,home,winner,awayScore,homeScore,reason:row[4].trim(),counterpoint:counterpoint.trim(),
      ...(row.length===15?{watch:row[14].trim()}:{}),
      ...decideCall(f,row,receipt.receivedAt),factIndices:[a,b],sources:[...sources],model:receipt.model,receivedAt:receipt.receivedAt,receiptSha256:receipt.receiptSha256});
  }
  return {accepted,rejected,unexpectedRows};
}

async function readBounded(response) {
  if (Number(response.headers.get('content-length'))>MAX_RAW) fail('oversized_response',true);
  const chunks=[]; let bytes=0;
  for await (const chunk of response.body) {
    bytes+=chunk.byteLength;
    if (bytes>MAX_RAW) fail('oversized_response',true);
    chunks.push(chunk);
  }
  return Buffer.concat(chunks,bytes);
}
async function postOnce(fetchImpl,provider,apiKey,body,timeoutMs) {
  const auth = provider==='neon'?{'x-goog-api-key':apiKey}:provider==='claude'?
    {'x-api-key':apiKey,'anthropic-version':'2023-06-01'}:{authorization:'Bearer '+apiKey};
  const abort = new AbortController();
  let timer;
  const deadline=new Promise((_,reject)=>{ timer=setTimeout(()=>{
    abort.abort(); reject(Object.assign(new Error('provider_timeout'),{code:'provider_timeout',dispatched:true}));
  },timeoutMs); });
  const post = async ()=>{
    const res=await fetchImpl(endpoints[provider],{method:'POST',redirect:'error',signal:abort.signal,
      headers:{...auth,'content-type':'application/json'},body});
    if (!res.ok) {abort.abort(); fail('provider_http_'+res.status,true);}
    return {bytes:await readBounded(res),headers:res.headers};
  };
  try {return await Promise.race([post(),deadline]);}
  catch (e) {
    if (e?.dispatched && /^(provider_http_\d{3}|provider_timeout|oversized_response)$/.test(e.code)) throw e;
    fail(abort.signal.aborted?'provider_timeout':'provider_transport',true);
  } finally {clearTimeout(timer); abort.abort();}
}

export async function collectBatch(options) {
  const {provider,now,maxCostMicros,fetchImpl=globalThis.fetch,saveRawReceipt,timeoutMs=transportLimit(provider)}=options;
  const {t,quote,body,rows,rate}=prepare(options);
  const apiKey=options.apiKey ?? process.env[KEYS[provider]];
  if (!positive(maxCostMicros) || maxCostMicros<quote.maxCostMicros) fail('reservation_too_small');
  if (options.requestSha256!=null && options.requestSha256!==quote.requestSha256) fail('request_changed');
  if (typeof apiKey!=='string' || !apiKey.trim() || /\s/.test(apiKey)) fail('missing_environment_key');
  if (!positive(timeoutMs) || timeoutMs>transportLimit(provider) || typeof fetchImpl!=='function' ||
      (saveRawReceipt!=null && typeof saveRawReceipt!=='function')) fail('invalid_runtime');
  const pregameMs=Math.min(...rows.map(filingDeadline))-t-15_000;
  const {bytes,headers}=await postOnce(fetchImpl,provider,apiKey,body,Math.min(timeoutMs,pregameMs));
  const end=clock(now);
  if (end<t) fail('clock_reversed',true);
  const meta={...quote,startedAt:stamp(t),receivedAt:stamp(end),receiptSha256:sha(bytes),
    requestedFixtureIds:rows.map(r=>r.fixtureId)};
  if (saveRawReceipt) {
    try {await saveRawReceipt(Buffer.from(bytes),structuredClone(meta));}
    catch {fail('receipt_storage_failed',true,{receipt:meta});}
  }
  let raw;
  try {raw=JSON.parse(bytes.toString('utf8'));} catch {fail('invalid_provider_json',true,{receipt:meta});}
  let receipt;
  try { receipt={...meta,...verifyReceipt(provider,raw,headers,quote)}; }
  catch(e) { if (e?.dispatched) { e.receipt=meta; throw e; } fail('invalid_provider_receipt',true,{receipt:meta}); }
  receipt.costMicros=charge(rate,receipt.inputTokens,receipt.outputTokens);
  const result=validateRows(provider,rows,receipt,responseText(provider,raw));
  return {provider,...result,receipt,complete:result.rejected.length===0 && result.unexpectedRows===0};
}
