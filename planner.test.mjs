import test from 'node:test';
import assert from 'node:assert/strict';
import { planMeet } from './planner.mjs';
const entries = (n) => Array.from({length:n},(_,i)=>({athleteId:'DEMO-'+(i+1),event:'300m',division:'U10'}));
test('9 entries split 5/4; lanes and bibs are unique',()=>{
 const {races,bibCount}=planMeet(entries(9),{capacity:5,startBib:101});
 assert.deepEqual(races.map(x=>x.lanes.length),[5,4]); assert.equal(bibCount,9);
 assert.deepEqual(races.flatMap(x=>x.lanes.map(y=>y.bib)),Array.from({length:9},(_,i)=>101+i));
 assert.deepEqual(races[1].lanes.map(x=>x.lane),[1,2,3,4]);
});
test('repeat athlete keeps bib and never races in adjacent slots',()=>{
 const e=entries(3); const r=planMeet([...e,{...e[0],event:'500m'}],{intervalMinutes:4});
 assert.equal(r.races[1].lanes[0].bib,r.races[0].lanes[0].bib); assert.equal(r.races[1].startOffsetMinutes,8);
});
test('divisions are kept separate; extra fields are not returned',()=>{
 const e=entries(2); e[0].extra='NOT_EXPORTED'; e[1].division='U12';
 const r=planMeet(e); assert.deepEqual(r.races.map(x=>x.division),['U10','U12']); assert.ok(!JSON.stringify(r).includes('NOT_EXPORTED'));
});
test('bad limits and duplicate entries are rejected',()=>{
 const e=entries(1);
 assert.throws(()=>planMeet(e,{capacity:0}),/capacity/);
 assert.throws(()=>planMeet([...e,...e]),/Duplicate/);
 assert.throws(()=>planMeet([]),/entries/);
});
test('capacity and balance hold across sample sizes',()=>{
 for (const capacity of [1,3,7,12]) for(let n=1;n<=40;n++){
  const counts=planMeet(entries(n),{capacity}).races.map(x=>x.lanes.length);
  assert.equal(counts.reduce((a,b)=>a+b),n);
  assert.ok(Math.max(...counts)<=capacity && Math.max(...counts)-Math.min(...counts)<=1);
 }
});

test('a four-skater heat limit keeps both nine and five entries balanced',()=>{
 for (const [n, expected] of [[9,[3,3,3]],[5,[3,2]]]) {
  const {races}=planMeet(entries(n),{capacity:4});
  assert.deepEqual(races.map(x=>x.lanes.length), expected);
  assert.equal(new Set(races.flatMap(x=>x.lanes.map(lane=>lane.bib))).size, n);
 }
});
