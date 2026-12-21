// The public asset is JavaScript. Read only its frozen JSON fixture array,
// whether the host serves the formatted source or a single compact line.
function invalid() {
  throw Object.assign(new Error('invalid_schedule'), {code:'invalid_schedule'});
}

export function parseSchedule(source) {
  if (typeof source!=='string') invalid();
  const declaration=/(?:^|;)[ \t]*const\s+publishedFixtures\s*=\s*Object\.freeze\s*\(\s*(?=\[)/gm;
  const match=declaration.exec(source);
  if (!match) invalid();
  const start=declaration.lastIndex;
  if (declaration.test(source)) invalid();

  // Brackets and even the closing sequence "]);" can occur inside a label.
  let quoted=false,depth=0,end=start;
  for (;end<source.length;end++) {
    const c=source[end];
    if (quoted && c==='\\') {end++;continue;}
    if (c==='"') quoted=!quoted;
    if (quoted) continue;
    if (c==='[') depth++;
    if (c===']' && --depth===0) break;
  }
  if (end>=source.length || !/^\s*\)\s*(?:;|$)/.test(source.slice(end+1))) invalid();
  // Only the outer array in the formatted release has a trailing comma.
  let rows;
  try {rows=JSON.parse(source.slice(start,end+1).replace(/,\s*\]$/,']'));}
  catch {invalid();}
  const ids=new Set();
  if (!Array.isArray(rows)||!rows.length) invalid();
  for (const row of rows) {
    if (typeof row?.id!=='string'||!row.id.trim()||ids.has(row.id)||
        typeof row.startsAt!=='string'||!Number.isFinite(Date.parse(row.startsAt))) invalid();
    ids.add(row.id);
  }
  return rows;
}
