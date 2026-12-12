import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { codexSection } from '../dist/js/platform/sagaCodex.js';
import { CODEX_HISTORY_LIMIT, mergeCodex, parseDiscoveries, RunDiscoveries } from '../dist/js/run/codex.js';
import { createFloorGraph } from '../dist/js/run/floorGraph.js';
import { MortalHearts } from '../dist/js/health/mortalHearts.js';
import { parseRunSnapshot } from '../dist/js/run/runSnapshot.js';

const now=Date.UTC(2026,11,11);
const seed='saga-codex';
const floor=createFloorGraph(seed);
const starting={
  attempt:'record-1',seed,generation:3,room:floor.start,outcome:'running',actor:{x:180,y:110},world:{x:420,y:235},
  health:new MortalHearts().exportSave(),inventory:{silver:0,heartsRestored:0,relics:[]},supplies:{keys:0,bombs:0},
  loadout:{},revealed:[],hoardUnlocked:false,cleared:[],currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0
};

test('Codex observes a foe only after it appears and preserves seen-versus-defeated states',()=>{
  const discoveries=new RunDiscoveries();
  discoveries.collect('shelter-rune');
  discoveries.observe([{kind:'draugr',alive:true},{kind:'wisp',variant:'river-wight',alive:false}]);
  discoveries.rooms=1;
  discoveries.seconds=31.2;
  const run={...starting,discoveries:discoveries.state()};
  const profile=mergeCodex(undefined,run,now);
  assert.ok(codexSection('items',{codex:profile}).entries.some(entry=>entry.name==='Rune of Shelter'));
  assert.deepEqual(codexSection('foes',{codex:profile}).entries.map(entry=>[entry.name,entry.state]),
    [['Draugr','Seen'],['River Wight','Defeated']]);
  assert.equal(codexSection('guardians',{codex:profile}).entries.length,0);
  assert.equal(codexSection('endings',{codex:profile}).entries.length,0);
  assert.equal(mergeCodex(profile,run,now+1),profile);
  assert.deepEqual(parseRunSnapshot(run).discoveries,run.discoveries);
  assert.ok(parseRunSnapshot(starting));
  assert.equal(parseDiscoveries({...run.discoveries,seen:['not-a-real-creature']}),undefined);
  assert.equal(parseDiscoveries({...run.discoveries,seen:[]}),undefined);
});

test('Codex wins, losses and marks stay distinct, idempotent, and bounded across runs',()=>{
  const win={...starting,character:'eira',outcome:'complete',floorNumber:3,boss:'hel',
    discoveries:{items:['seam-shears'],seen:['hel'],defeated:['hel'],seconds:601.5,rooms:24}};
  const completed=mergeCodex(undefined,win,now);
  assert.deepEqual(completed.marks.eira,['guardian:hel','ending:hels-dominion']);
  assert.equal(completed.history[0].seconds,601);
  assert.equal(completed.history[0].rooms,24);
  assert.equal(completed.history[0].outcome,'complete');
  assert.equal(mergeCodex(completed,win,now+1),completed);
  const out=codexSection('marks',{codex:completed});
  assert.ok(out.entries.find(entry=>entry.name.startsWith('Eira')).note.includes('Hel’s Dominion'));
  assert.ok(out.entries.find(entry=>entry.name.startsWith('Vargr')).note.includes('No marks'));
  const unlocked=codexSection('endings',{codex:completed,endingVictories:{'hels-dominion':win.attempt}});
  assert.equal(unlocked.entries[0].name,'Hel’s Dominion');
  let profile=completed;
  for(let i=0;i<=CODEX_HISTORY_LIMIT;i++){
    profile=mergeCodex(profile,{...starting,attempt:`fallen-${i}`,outcome:'dead'},now+i+1);
  }
  assert.equal(profile.history.length,CODEX_HISTORY_LIMIT);
  assert.equal(profile.history[0].outcome,'dead');
  assert.deepEqual(profile.marks.eira,completed.marks.eira);
});

test('offline builds contain the real Codex and keep its menu inside the paused overlay',()=>{
  const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
  for(const path of ['platform/sagaCodex','run/codex']){
    assert.equal(read(`../dist/js/${path}.js`),read(`../js/${path}.js`));
    assert.ok(read('../dist/sw.js').includes(`./js/${path}.js`));
  }
  const html=read('../dist/index.html');
  assert.ok(html.indexOf('id="saga-codex-panel"')>html.indexOf('id="pause-overlay"'));
  assert.ok(html.indexOf('id="saga-codex-panel"')<html.indexOf('id="resume-btn"'));
});

test('only a completed campaign finale grants an ending mark',()=>{
  const final={...starting,outcome:'complete',floorNumber:3,boss:'hel'};
  for(const mismatch of [{outcome:'dead'},{generation:2},{floorNumber:2},
    {boss:'rime-thegn',branch:'frost-crossing'},{realm:'niflheim'},{challenge:'ember-watch'}]){
    const profile=mergeCodex(undefined,{...final,...mismatch},now);
    assert.ok(!profile.marks.wayfarer?.includes('ending:hels-dominion'));
    assert.equal(profile.history[0].ending,undefined);
  }
  const crossing=mergeCodex(undefined,{...final,generation:5,branch:'frost-crossing'},now);
  assert.deepEqual(crossing.marks.wayfarer,['guardian:hel','route:frost-crossing','ending:hels-dominion']);
  assert.match(codexSection('history',{codex:crossing}).entries[0].name,/Hel’s Dominion via Frost Crossing/);
  assert.match(codexSection('marks',{codex:crossing}).entries[0].note,/Frost Crossing/);
});

test('Codex history displays available details for unrecognized routes',()=>{
  const recorded=mergeCodex(undefined,{...starting,outcome:'complete',floorNumber:3,boss:'hel'},now);
  const [ended]=recorded.history;
  const codex={...recorded,history:[
    {...ended,branch:'retired-route'},
    {...ended,outcome:'dead',ending:undefined,branch:'constructor'}
  ]};
  const [clear,fall]=codexSection('history',{codex}).entries;
  assert.match(clear.name,/ · Hel’s Dominion$/);
  assert.match(fall.name,/ · Campaign$/);
});
