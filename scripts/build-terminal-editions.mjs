import ts from 'typescript';
import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const textKey = key => ts.isStringLiteral(key) || ts.isIdentifier(key) ? key.text : null;
function object(node) {
  if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)
      && node.expression.expression.getText() === 'Object' && node.expression.name.text === 'freeze'
      && node.arguments.length === 1) node = node.arguments[0];
  if (!ts.isObjectLiteralExpression(node)) throw new TypeError('Expected literal Desk edition object');
  return Object.fromEntries(node.properties.map(property => {
    if (!ts.isPropertyAssignment(property) || textKey(property.name) === null) throw new TypeError('Expected literal Desk field');
    return [textKey(property.name), ts.isStringLiteral(property.initializer)
      ? property.initializer.text : object(property.initializer)];
  }));
}
const relative = (path, pattern) => typeof path === 'string' && pattern.test(path) ? path.slice(1) : undefined;
const dayPattern = /^\d{4}-\d{2}-\d{2}$/;

export function terminalEditions(source) {
  const ast = ts.createSourceFile('desk.js', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const candidates = ast.statements.filter(ts.isVariableStatement).flatMap(statement => [...statement.declarationList.declarations]);
  const archive = candidates.find(node => ts.isIdentifier(node.name) && node.name.text === 'archivedEpisodes');
  if (!archive?.initializer) throw new TypeError('Published edition inventory not found');
  return Object.entries(object(archive.initializer)).flatMap(([day, row]) => {
    const page = relative(row.page, /^\.\/[a-z0-9-]+$/);
    const poster = relative(row.poster, /^\.\/video\/[a-z0-9.-]+\.(webp|jpg|png)$/);
    const mp4 = relative(row.video, /^\.\/video\/[a-z0-9.-]+\.mp4$/);
    const stream = relative(row.hls, /^\.\/video\/[a-z0-9./-]+\.m3u8$/);
    if (!dayPattern.test(day) || !page || !poster || !mp4 || !row.title ||
        (row.visibleFrom && !Number.isFinite(Date.parse(row.visibleFrom)))) return [];
    return [{day, title: row.title, visibleFrom: row.visibleFrom ?? (day + 'T08:00:00Z'),
      page, poster, mp4, stream: stream?.includes('..') ? undefined : stream,
      description: row.description ?? ''}];
  });
}

// Keep the Terminal feed's public shape unchanged. The email worker has a
// separate exact fixture manifest built from the same approved release list.
export function morningEmailEditions(source, schedule, now = new Date()) {
  const ast = ts.createSourceFile('desk.js', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const vars=ast.statements.filter(ts.isVariableStatement).flatMap(x=>[...x.declarationList.declarations]);
  const archive=vars.find(n=>ts.isIdentifier(n.name)&&n.name.text==='archivedEpisodes');
  const meta=object(archive.initializer);
  const board=ts.createSourceFile('desk-schedule.js', schedule, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const decl=board.statements.filter(ts.isVariableStatement).flatMap(x=>[...x.declarationList.declarations])
    .find(n=>ts.isIdentifier(n.name)&&n.name.text==='publishedFixtures');
  const init=decl?.initializer;
  if(!init||!ts.isCallExpression(init)||!ts.isPropertyAccessExpression(init.expression)||init.expression.getText(board)!=='Object.freeze'||
    init.arguments.length!==1||!ts.isArrayLiteralExpression(init.arguments[0]))throw TypeError('Published fixture inventory required');
  const times=new Map();
  for(const entry of init.arguments[0].elements){
    if(!ts.isObjectLiteralExpression(entry))continue;
    const props=Object.fromEntries(entry.properties.filter(p=>ts.isPropertyAssignment(p)&&ts.isStringLiteral(p.initializer)&&textKey(p.name)!==null)
      .map(p=>[textKey(p.name),p.initializer.text]));
    if(props.id&&props.startsAt)times.set(props.id,times.has(props.id)?null:props.startsAt);
  }
  const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
  return {schemaVersion:1,episodes:terminalEditions(source).filter(e=>e.day<=day&&Date.parse(e.visibleFrom)<=now.getTime())
    .sort((a,b)=>b.day.localeCompare(a.day)).slice(0,6).flatMap(e=>{
      const fixture=meta[e.day]?.fixture,startsAt=times.get(fixture);
      return typeof fixture==='string'&&Number.isFinite(Date.parse(startsAt))?
        [{day:e.day,fixture,startsAt,visibleFrom:e.visibleFrom,title:e.title,page:e.page,mp4:e.mp4,poster:e.poster}]:[];
    })};
}

export function forPacificDay(editions, now = new Date()) {
  const date = new Intl.DateTimeFormat('en-CA', {timeZone:'America/Los_Angeles',
    year:'numeric', month:'2-digit', day:'2-digit'}).formatToParts(now);
  const value = part => date.find(entry => entry.type === part).value;
  const day = [value('year'),value('month'),value('day')].join('-');
  const visible = editions.filter(e => e.day <= day && Date.parse(e.visibleFrom) <= now.getTime())
    .sort((a,b) => b.day.localeCompare(a.day)).slice(0, 6)
    .map(({visibleFrom, ...episode}) => episode);
  return {schemaVersion:1, today:day, featured:visible.find(e => e.day === day) ?? null,
    archive:visible.filter(e => e.day !== day)};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const source=await readFile(new URL('../public/desk.js', import.meta.url), 'utf8');
  const schedule=await readFile(new URL('../public/desk-schedule.js', import.meta.url), 'utf8');
  const urls = terminalEditions(source);
  const now=new Date();
  const payload = forPacificDay(urls,now);
  await writeFile(new URL('../dist/client/desk-email-editions-v1.json', import.meta.url),
    JSON.stringify(morningEmailEditions(source,schedule,now))+'\n');
  await writeFile(new URL('../dist/client/desk-terminal-editions-v1.json', import.meta.url),
    JSON.stringify({schemaVersion:1, episodes:[payload.featured, ...payload.archive].filter(Boolean)})+'\n');
}
