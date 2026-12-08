import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as E from './engine.mjs';

test('previews deterministic weather and lets the home club prepare a pitch',()=>{
 const s=E.createCareer(0,98,'FC'),f=s.fixtures[0];
 const preview=E.matchConditions(s,f,'Green');assert.equal(preview.pitch,'Green');assert.ok(['Clear','Overcast','Hot','Humid','Damp'].includes(preview.weather));assert.ok(['Fast','Standard','Slow'].includes(preview.outfield));
 E.startMatch(s,f,true,'Green');assert.deepEqual(s.active.conditions,preview);
});
test('fatigue and ball wear accrue only on legal deliveries and survive restore',()=>{
 const s=E.createCareer(0,89,'FC');E.startMatch(s,s.fixtures[0]);let guard=0;while(s.active.innings[0].balls<6&&guard++<30)E.step(s);
 const i=s.active.innings.at(-1);assert.equal(i.ball.age,i.balls);assert.ok(Object.values(s.active.players).flat().some(p=>p.fatigue>0));
 const restored=E.decode(E.encode(s));assert.deepEqual(restored.active.conditions,s.active.conditions);assert.deepEqual(restored.active.innings.at(-1).ball,i.ball);assert.ok(Object.values(restored.active.players).flat().some(p=>p.fatigue>0));
});
test('new red ball is available after 80 overs and resets its wear counter',()=>{
 const s=E.createCareer(0,23,'FC');E.startMatch(s,s.fixtures[0]);const i=s.active.innings.at(-1);i.bowl=s.team;i.balls=480;i.ball.age=480;i.overDeliveries=0;
 E.takeNewBall(s);assert.equal(i.ball.age,0);assert.equal(i.ball.changes,1);assert.match(i.pendingNote,/new ball/i);
});
test('match injuries carry into the squad and clear after two appearances',()=>{
 const s=E.createCareer(0,71,'T20'),f=s.fixtures[0],p=s.teams[s.team].players[s.teams[s.team].xi[0]];E.startMatch(s,f);s.active.injuries.push({team:s.team,id:p.id,name:p.name,type:'side strain',matches:2});E.finish(s);E.commit(s);assert.equal(p.injury.matchesRemaining,2);assert.equal(E.decode(E.encode(s)).teams[s.team].players.find(x=>x.id===p.id).injury.matchesRemaining,2);
 while(E.currentRound(s,'empire','T20')===1)E.simulateOtherTeams(s);const next=s.fixtures.find(x=>!x.result&&(x.home===s.team||x.away===s.team));if(next){E.startMatch(s,next);assert.ok(s.active.players.flat().some(x=>x.id===p.id&&x.injury?.matchesRemaining===2));E.finish(s);E.commit(s);assert.equal(p.injury.matchesRemaining,1);while(E.currentRound(s,'empire','T20')===2)E.simulateOtherTeams(s);const second=s.fixtures.find(x=>!x.result&&(x.home===s.team||x.away===s.team));E.startMatch(s,second);E.finish(s);E.commit(s);assert.equal(p.injury,undefined);}
});

test('pre-match choices and live bowling plans survive save and restore',()=>{
 const s=E.createCareer(0,42,'ALL');
 const fixture=s.fixtures.find(f=>f.home===s.team&&f.format==='ODI');
 assert.ok(fixture);
 E.autoPickFormatXI(s,'ODI');
 const xi=[...E.teamXI(s,s.team,'ODI')];
 E.moveXI(s,0,1,'ODI');
 const preview=E.matchConditions(s,fixture,'Green');
 assert.match(E.assessMatchConditions(preview).toss,/bowling first/);
 E.startMatch(s,fixture,true,'Green','recovery');
 assert.deepEqual(s.active.conditions,preview);
 assert.deepEqual(s.active.lineups[s.team].slice(0,2),[xi[1],xi[0]]);
 s.active.toss=s.team;
 E.chooseTossDecision(s,'bowl');
 const inning=s.active.innings[0],batter=s.active.players[inning.bat][inning.striker];
 E.setBatterBowlingPlan(s,batter.id,{line:'Outside off',length:'Yorker'});
 const restored=E.decode(E.encode(s));
 assert.deepEqual(restored.active.batterBowlingPlans[batter.id],{line:'Outside off',length:'Yorker'});
 E.step(restored);
 assert.match(E.deliveryDescription(restored.active.innings[0].log[0].dl),/yorker.*outside off/i);
});

test('custom field positions are saved and only apply to the manager’s field',()=>{
 const s=E.createCareer(0,42,'T20');
 const before=E.fieldPositions(s,'Balanced')[2];
 E.moveFielder(s,'Balanced',2,-5,0);
 const restored=E.decode(E.encode(s));
 assert.equal(E.fieldPositions(restored,'Balanced')[2].x,before.x-5);
 assert.deepEqual(E.fieldPositions(restored,'Balanced',false)[2],before);
});
