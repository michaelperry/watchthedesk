import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseSchedule} from './schedule.mjs';

const first={id:'nba-1',startsAt:'2026-12-21T03:00:00Z',label:'A "quoted" name ]); \\ [',facts:[['a','b']]};
const second={id:'nhl-2',startsAt:'2026-12-21T04:00:00Z'};
const rows=[first,second];
const wrap=data=>'const publishedFixtures=Object.freeze('+data+');';
const compact='"use strict";const publishedSources=Object.freeze({});'+wrap(JSON.stringify(rows));

test('formatted, compact and CRLF schedules expose the identical ordered fixture data',()=>{
  const formatted='// source\nconst publishedFixtures = Object.freeze([\n'+
    rows.map(row=>JSON.stringify(row)).join(',\n')+',\n]);\n';
  for (const input of [formatted,formatted.replaceAll('\n','\r\n'),compact,compact.slice(0,-1)]) {
    assert.deepEqual(parseSchedule(input),rows);
  }
});

test('truncated, ambiguous, non-JSON or invalid schedules fail without executing source',()=>{
  const bad=[null,'',compact.slice(0,-3),compact+compact,wrap('[]'),wrap('{}'),wrap('[process.exit(1)]'),
    wrap(JSON.stringify([first,first])),wrap(JSON.stringify([null])),wrap(JSON.stringify([{...first,id:''}])),
    wrap(JSON.stringify([{...first,startsAt:'bad'}])),wrap(JSON.stringify([first])+'.reverse()')];
  for (const source of bad) assert.throws(()=>parseSchedule(source),{code:'invalid_schedule'});
});
