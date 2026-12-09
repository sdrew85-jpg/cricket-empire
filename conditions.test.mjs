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

test('condition-based lineups and opening bowlers survive save and take the opening overs',()=>{
 const s=E.createCareer(0,42,'ALL'),f=s.fixtures.find(f=>f.home===s.team&&f.format==='T20');
 const conditions=E.matchConditions(s,f,'Green');
 const picks=E.conditionalSelection(s,'T20',conditions);
 assert.equal(picks.length,11);
 E.setFormatXI(s,'T20',picks.map(p=>p.index));
 E.saveLineup(s,'T20','Rotation');
 E.moveXI(s,0,1,'T20');
 E.loadLineup(s,'T20','Rotation');
 assert.deepEqual(E.teamXI(s,s.team,'T20'),picks.map(p=>p.index));
 const [first,second]=picks.filter(p=>E.isBowler(p.player)).map(p=>p.player.id);
 E.setOpeningBowler(s,f.id,0,first);
 E.setOpeningBowler(s,f.id,1,second);
 const restored=E.decode(E.encode(s));
 E.startMatch(restored,restored.fixtures[f.id],true,'Green');
 restored.active.toss=s.team;
 E.chooseTossDecision(restored,'bowl');
 const innings=restored.active.innings[0];
 for(let ball=0;innings.balls<7&&ball<50;ball++)E.step(restored);
 assert.equal(restored.active.players[s.team][innings.log.at(-1).bowler].id,first);
 assert.equal(restored.active.players[s.team][innings.log[0].bowler].id,second);
 assert.equal(innings.bowlingPlanResults.Balanced[0],7);
});

test('squad coaching, practice and rest apply once at the next managed fixture',()=>{
 const s=E.createCareer(0,42,'T20'),f=s.fixtures[0];
 const [coached,practice,resting]=E.teamXI(s).map(index=>s.teams[s.team].players[index]);
 coached.bat=50;
 coached.potential.bat=60;
 resting.fatigue=35;
 E.setSquadSession(s,coached.id,'bat');
 E.setSquadSession(s,practice.id,'practice');
 E.setSquadSession(s,resting.id,'rest');
 s.squadTraining[coached.id].progress.bat=5;
 const restored=E.decode(E.encode(s));
 E.startMatch(restored,restored.fixtures[f.id],true);
 const players=restored.teams[s.team].players;
 assert.equal(players.find(p=>p.id===coached.id).bat,51);
 assert.equal(players.find(p=>p.id===resting.id).fatigue,20);
 assert.equal(restored.active.players[s.team].find(p=>p.id===practice.id).confidence,56);
 E.startMatch(restored,restored.fixtures[f.id],true);
 assert.equal(players.find(p=>p.id===coached.id).bat,51);
 assert.equal(players.find(p=>p.id===resting.id).fatigue,20);
});

test('only three coaching or practice assignments fit, while rest remains available',()=>{
 const s=E.createCareer(0,42,'T20');
 const ids=s.teams[s.team].players.map(p=>p.id);
 for(const id of ids.slice(0,3))E.setSquadSession(s,id,'bat');
 assert.equal(E.squadTrainingPlacesUsed(s),3);
 E.setSquadSession(s,ids[0],'practice');
 assert.throws(()=>E.setSquadSession(s,ids[3],'bowl'),/places are filled/);
 E.setSquadSession(s,ids[3],'rest');
 E.setSquadSession(s,ids[0],'rest');
 E.setSquadSession(s,ids[4],'field');
 s.squadTraining[ids[5]]={session:'bowl',progress:{bowl:4}};
 const restored=E.decode(E.encode(s));
 assert.equal(E.squadTrainingPlacesUsed(restored),3);
 assert.equal(restored.squadTraining[ids[3]].session,'rest');
 assert.equal(restored.squadTraining[ids[5]].session,null);
 assert.equal(restored.squadTraining[ids[5]].progress.bowl,4);
});

test('batters can use different approaches and quick play stops at a wicket or innings break',()=>{
 const s=E.createCareer(0,42,'T20');
 E.startMatch(s,s.fixtures[0],true);
 s.active.toss=s.team;
 E.chooseTossDecision(s,'bat');
 const i=s.active.innings[0],players=s.active.players[s.team];
 E.setBatterAggression(s,players[i.striker].id,'Aggressive');
 E.setBatterAggression(s,players[i.non].id,'Defensive');
 E.step(s);
 assert.equal(i.log[0].tactics.batting,'Aggressive');
 const first=i.wickets;
 E.playUntil(s,'wicket');
 assert.ok(i.done||i.wickets===first+1||s.active.injuries.length);
});

test('an eligible queued bowler takes the next over after save and restore',()=>{
 const s=E.createCareer(0,42,'T20');
 E.startMatch(s,s.fixtures[0],true);
 s.active.toss=s.team;
 E.chooseTossDecision(s,'bowl');
 E.step(s);
 const i=s.active.innings[0],pos=E.bowlingOptionsNextOver(s)[0].pos;
 E.queueBowler(s,pos);
 const restored=E.decode(E.encode(s)),inning=restored.active.innings[0];
 for(let attempts=0;inning.balls<7&&attempts<50;attempts++)E.step(restored);
 assert.equal(i.queuedBowler,pos);
 assert.equal(inning.log[0].bowler,pos);
 assert.equal(inning.queuedBowler,undefined);
});

test('watched transfer reports accumulate real appearances and narrow estimates',()=>{
 const s=E.createCareer(0,21,'T20');
 const f=s.fixtures.find(f=>[f.home,f.away].includes(s.team));
 const opponent=s.teams[f.home===s.team?f.away:f.home];
 const id=E.suggestedXI(s,opponent.id,'T20')[0],p=opponent.players[id];
 p.listed=true;
 const before=E.scoutingReport(s,p).ratings;
 E.toggleRecruitWatch(s,p.id);
 E.startMatch(s,s.fixtures[f.id]);
 E.finish(s);
 E.commit(s);
 const restored=E.decode(E.encode(s));
 const report=E.scoutingReport(restored,p);
 assert.equal(report.observations.length,1);
 assert.notDeepEqual(report.ratings,before);
 assert.ok(E.selectionCalendar(restored).workload.some(line=>line.appearances===1));
});

test('fixture plans override the default XI only for that fixture and flag an unavailable selection',()=>{
 const s=E.createCareer(0,42,'T20'),f=s.fixtures[0];
 const original=[...E.teamXI(s)],plan=[...original];
 [plan[0],plan[1]]=[plan[1],plan[0]];
 E.setFixtureXI(s,f.id,plan);
 const restored=E.decode(E.encode(s));
 const player=restored.teams[s.team].players[plan[0]];
 player.injury={matchesRemaining:1,type:'strain',severity:.1};
 assert.match(E.fixtureSelection(restored,restored.fixtures[f.id]).issue,/Unavailable/);
 assert.throws(()=>E.startMatch(restored,restored.fixtures[f.id]),/Unavailable/);
 delete player.injury;
 E.startMatch(restored,restored.fixtures[f.id],true);
 assert.deepEqual(restored.active.lineups[s.team],plan);
 assert.deepEqual(E.teamXI(restored),original);
});

test('phase plans apply at the correct delivery boundary and do not alter the opposing team',()=>{
 const s=E.createCareer(0,42,'T20');
 E.setPhaseTactic(s,'T20','Powerplay','batting','Aggressive');
 E.setPhaseTactic(s,'T20','Middle overs','batting','Defensive');
 E.startMatch(s,s.fixtures[0],true);
 s.active.toss=s.team;
 E.chooseTossDecision(s,'bat');
 const i=s.active.innings[0];
 assert.equal(E.effectiveTactics(s,i).batting,'Aggressive');
 i.balls=36;
 assert.equal(E.effectiveTactics(s,i).batting,'Defensive');
 E.setPhaseTactic(s,'T20','Middle overs','batting',null);
 assert.equal(E.effectiveTactics(s,i).batting,s.tactics.batting);
 assert.notEqual(E.effectiveTactics(s,{...i,bat:i.bowl,bowl:i.bat,balls:0}).bowling,'Attack');
});

test('declaration outlook reports the lead, time left, pitch wear and wickets needed',()=>{
 const s=E.createCareer(0,42,'FC');
 E.startMatch(s,s.fixtures[0],true,'Dry');
 s.active.toss=s.team;
 E.chooseTossDecision(s,'bat');
 const inning=s.active.innings[0];
 inning.balls=900;
 inning.runs=315;
 const outlook=E.declarationOutlook(s.active);
 assert.equal(outlook.lead,315);
 assert.equal(outlook.time.remaining,1260);
 assert.equal(outlook.pitchWear,'Moderate');
 assert.equal(outlook.wicketTarget,20);
});
