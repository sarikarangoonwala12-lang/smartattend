import assert from 'node:assert/strict';
import { blankState } from '../logic.js';
import { TYPES,SHOW,newEditor,snapshot } from '../share/data.js';
import { PALETTES,cardTheme } from '../share/art.js';
import {fixture,today} from './share-fixture.mjs';
const state=fixture(),ed=newEditor(today);
assert.equal(TYPES.length,8); assert.equal(SHOW.length,6);
for(const [type,,leads] of TYPES){assert(leads.length>=2&&leads.length<=6);const d=snapshot(state,state.subjects,ed,type);assert.equal(d.identity.length,0);assert.equal(d.gpa,null);assert.equal(d.subjects.length,0);assert.equal(d.target,81);assert(!JSON.stringify(d.values).includes('undefined'));assert(d.current.c>0);}
const empty=blankState();assert.equal(snapshot(empty,[],ed,'journey').values.pct,null);assert.equal(snapshot(empty,[],ed,'milestone').values.milestone,null);
const one=fixture();one.records={};const [subject]=one.subjects;
for(const [i,status] of ['present','absent','cancelled','holiday','unmarked'].entries())one.records[i]={subjectId:subject.id,status,date:'2026-12-10'};
const result=snapshot(one,one.subjects,ed,'journey');assert.deepEqual(result.current,{a:1,c:2,p:50,date:''});assert.equal(result.eligible.length,1);assert.equal(result.values.milestone,null);
const chart=ed.cards.chart;chart.range='custom';chart.start='2026-12-11';assert.equal(snapshot(one,one.subjects,ed,'chart').chart.length,0);
chart.start='2026-12-10';chart.trend='total';const plotted=snapshot(one,one.subjects,ed,'chart');assert.deepEqual(plotted.chart,[{p:50,date:'2026-12-10'}]);
const show=ed.cards.journey.show;show.date=show.pct=show.a=false;ed.name='PRIVATE NAME';const priv=snapshot(state,state.subjects,ed,'journey');assert(!priv.range&&!priv.values.pct&&!priv.values.a&&!priv.values.days&&!priv.identity.length);show.identity=show.subjects=show.gpa=true;
const opt=snapshot(state,state.subjects,ed,'journey');assert(opt.identity.includes(ed.name));assert.equal(opt.subjects.length,3);assert.equal(opt.gpa,8.72);
for(const p of Object.keys(PALETTES)){for(const v of Object.values(cardTheme('mono',p))){assert.equal(v.slice(1,3),v.slice(3,5));assert.equal(v.slice(3,5),v.slice(5));}}
console.log('Data, privacy, format options, monochrome and attendance logic passed');
