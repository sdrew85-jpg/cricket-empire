import {COMPETITIONS} from './competitions.mjs';
import {FIELD_PRESET_SPOTS,fieldingInterception} from './field-placements.mjs';
import {countryStrength,countrySkillModifiers,countryStartingRating,countryRanking,countryRating,legacyCountrySkillModifiers,legacyCountryStartingRating} from './country-ratings.mjs';
export {countryStrength,countrySkillModifiers,countryRanking,countryRating} from './country-ratings.mjs';
export {COMPETITIONS,competitionOf,competitionTitle} from './competitions.mjs';
import {setupManagement,expireContracts,validateXI,squadIssue,prepareContracts,setupAuctionState,isBowler,beginSeason as beginManagedSeason,generateAgent,makeContract} from './management.mjs';
export * from './management.mjs';
import {initializeClub,leadershipFor,settleClubSeason,coachTrainingBonus,physioRecovery,setPreferredPosition as setPlayerPosition} from './club.mjs';
export * from './club.mjs';
import {FORMATS,formatOf,matchBalls,totalFor,regulationInnings,sessionOf} from './formats.mjs';
export {FORMATS,formatOf,matchBalls,totalFor,sessionOf,competitionRules} from './formats.mjs';
export const overs = n => `${Math.floor(n/6)}.${n%6}`;
export function rng(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296;}
const names=['Adrian','Blake','Callum','Dev','Elliot','Finn','Hassan','Isaac','Jai','Kai','Liam','Miles','Noah','Oscar','Ravi','Sam'];
const surnames=['Archer','Bennett','Cole','Dawson','Ellis','Farooq','Grant','Hayes','Iqbal','Jones','Khan','Lane','Morgan','Patel','Reed','Shaw'];
function skill(s,mean,spread,teamLevel=0){const bell=rng(s)+rng(s)+rng(s)-1.5;return Math.max(8,Math.min(95,Math.round(mean+teamLevel+bell*spread)));}
function generatedPlayer(s,id,i,teamLevel=0,countryModifiers=null){const role=i<4?'Batter':i===4?'Keeper':i<7?'All-rounder':'Bowler',batMeans=[81,76,72,68],bowlMeans=[83,79,76,73,70,67,65,63],skillValue=(mean,spread,key)=>skill(s,mean,spread,teamLevel+(countryModifiers?.[key]||0));let bat,bowl,field;
 if(role==='Batter'){bat=skillValue(batMeans[i],7,'bat');bowl=skillValue(34,8,'bowl');field=skillValue(73,9,'field');}
 else if(role==='Keeper'){bat=skillValue(69,8,'bat');bowl=skillValue(14,5,'bowl');field=skillValue(84,7,'field');}
 else if(role==='All-rounder'){bat=skillValue(i===5?68:64,8,'bat');bowl=skillValue(i===5?72:68,8,'bowl');field=skillValue(76,8,'field');}
 else{const n=i-7;bat=skillValue(Math.max(28,43-n*2),8,'bat');bowl=skillValue(bowlMeans[n],7,'bowl');field=skillValue(70,9,'field');}
 return {id:`${id}-${i}`,name:`${names[(i+id)%16]} ${surnames[(i+id)%16]}`,role,bat,bowl,field};}
export function teamRatings(team){const players=(team?.xi||[]).map(n=>team.players?.[n]).filter(Boolean);if(!players.length)players.push(...(team?.players||[]));if(!players.length&&team?.ratingBaseline)return {...team.ratingBaseline};if(!players.length)return {bat:0,bowl:0,field:0,available:false};const bestAverage=(key,count)=>Math.round(players.map(p=>p[key]).sort((a,b)=>b-a).slice(0,Math.min(count,players.length)).reduce((n,value)=>n+value,0)/Math.min(count,players.length));return {bat:bestAverage('bat',7),bowl:bestAverage('bowl',5),field:bestAverage('field',players.length),available:true};}
export function createCareer(team=0,seed=42,format="T20",competition="empire",options={}){const calendarMode=format==='CALENDAR',allFormats=format==='ALL'||calendarMode;if(!FORMATS[format]&&!allFormats)throw Error("Unknown format");if(!COMPETITIONS[competition])throw Error("Unknown competition");if(competition==='franchise'&&format!=='T20'&&!allFormats)throw Error('Franchise careers are T20 only.');if(competition==='franchise'&&allFormats)throw Error('Franchise careers are T20 only.');if(!Number.isInteger(team)||team<0||team>=COMPETITIONS[competition].teams.length)throw Error("Choose a team in this competition");if(competition==='combined'&&team>=COMPETITIONS.sydney.teams.length+COMPETITIONS.empire.teams.length&&format!=='T20'&&!allFormats)throw Error('T20 franchises are only included in T20 and All formats combined careers.');if(options.customTournament&&(competition==='franchise'||competition==='combined'||competition==='world'||allFormats))throw Error('Custom tournaments are available for a single Sydney or Empire domestic format.');const competitions=competition==='combined'?['sydney','empire','franchise']:[competition],s={version:9,ratingsModel:2,...(competition==='world'?{countryRatingsModel:2}:{}),competition,...(competition==='combined'?{competitions,champions:{}}:{}),format:allFormats?'T20':format,...(allFormats?{formatMode:'ALL',viewFormat:'T20',champions:{}}:{}),...(calendarMode?{calendarMode:true}:{}),...(options.customTournament?{customTournament:{...options.customTournament,competition,format,teamIds:[...new Set([...options.customTournament.teamIds,team])].sort((a,b)=>a-b),rounds:options.customTournament.rounds===2?2:1}}:{}),autoDeclare:true,...(competition==='state'?{coachingPath:{stateSeasons:0,titles:0,internationalRole:false}}:{}),tactics:{batting:"Balanced",bowling:"Balanced",fielding:"Balanced"},seed,team,round:1,fixtures:[],teams:[],active:null,champion:null,...(competition==='franchise'?{phase:'Pre-season'}:{})};
 for(const key of competitions){const def=COMPETITIONS[key],teamOffset=s.teams.length;def.teams.forEach((name,n)=>{const id=teamOffset+n,teamLevel=Math.round((rng(s)-.5)*(key==='world'?4:8)+(key==='grade'?-7:key==='state'?-2:0)),teamName=competition==='combined'&&key==='franchise'&&n===4?'Valley Vipers Franchise':name,countryFormat=allFormats?'ALL':format,countryModifiers=key==='world'?countrySkillModifiers(name,countryFormat):null;const players=Array.from({length:15},(_,i)=>generatedPlayer(s,id,i,teamLevel,countryModifiers)),xi=Array.from({length:11},(_,i)=>i),teamData={id,name:teamName,short:def.shorts[n],competition:key,players,xi,...(key==='world'?{countryStrength:countryStrength(name,countryFormat)}:{})};if(key==='franchise')teamData.ratingBaseline=teamRatings(teamData);s.teams.push(teamData);});}
 if(competition==='grade')s.gradePremier=[...s.teams].sort((a,b)=>gradeClubStrength(b)-gradeClubStrength(a)||a.id-b.id).slice(0,5).map(t=>t.id);
 s.fixtures=seasonFixtures(s,1);
 if(competition==='franchise'){for(const t of s.teams){s.freeAgents??=[];s.freeAgents.push(...t.players);t.players=[];t.xi=[];}}
 setupManagement(s);setupDevelopment(s);for(const t of s.teams)initializeClub(t,seed);{const t=s.teams[s.team];t.captain=t.players[t.xi[0]]?.id??null;t.viceCaptain=t.players[t.xi[1]]?.id??null;}if(allFormats)initializeFormatSquads(s);if(competition==='franchise'){s.auction={purse:100,budgets:s.teams.map(()=>100),remaining:[...s.freeAgents].map(p=>p.id),sold:[],complete:false,last:null};setupAuctionState(s);}if(competition==='world')setupWorld(s);if(s.phase!=='Pre-season')startObjectives(s);return s;}
function alignLegacyRatings(s){if(s.ratingsModel>=2||s.active)return;const align=p=>{if(p.role==='Batter'){p.bat=Math.max(58,p.bat);p.bowl=Math.min(55,p.bowl);}else if(p.role==='Keeper'){p.bat=Math.max(54,p.bat);p.bowl=Math.min(32,p.bowl);p.field=Math.max(65,p.field);}else if(p.role==='All-rounder'){p.bat=Math.max(50,p.bat);p.bowl=Math.max(50,p.bowl);}else if(p.role==='Bowler'){p.bat=Math.min(55,p.bat);p.bowl=Math.max(60,p.bowl);}for(const k of ['bat','bowl','field'])p.potential[k]=Math.max(p.potential[k],p[k]);};for(const t of s.teams)for(const p of t.players)align(p);for(const p of s.freeAgents||[])align(p);s.ratingsModel=2;}
function alignLegacyCountryRatings(s){if(s.competition!=='world'||(s.countryRatingsModel||0)>=2)return;const model=s.countryRatingsModel||0,format=s.formatMode==='ALL'?'ALL':s.format||'T20';for(const t of s.teams){const old=legacyCountrySkillModifiers(t.name),next=countrySkillModifiers(t.name,format);t.countryStrength=countryStrength(t.name,format);for(const p of t.players)for(const key of ['bat','bowl','field']){const legacyDelta=model<1?old[key]:0,modelDelta=next[key]-old[key],delta=legacyDelta+modelDelta;p[key]=Math.max(8,Math.min(95,p[key]+delta));p.potential[key]=Math.max(p[key],Math.min(100,p.potential[key]+delta));}}if(s.world?.ratings&&model<2)for(const f of Object.keys(FORMATS)){const rows=s.world.ratings[f];if(!Array.isArray(rows)||rows.length!==s.teams.length)continue;const oldStarts=s.teams.map(t=>legacyCountryStartingRating(t.name,f)),newStarts=s.teams.map(t=>countryStartingRating(t.name,f)),oldMean=oldStarts.reduce((a,b)=>a+b,0)/oldStarts.length,newMean=newStarts.reduce((a,b)=>a+b,0)/newStarts.length;rows.forEach((r,id)=>{r.rating+=newStarts[id]-newMean-(oldStarts[id]-oldMean);});}s.countryRatingsModel=2;}
function stableHash(value){let h=2166136261;for(const c of String(value))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
function expandWorldTeams(s){if(s.competition!=='world'||s.teams.length>=COMPETITIONS.world.teams.length)return;const firstNewId=s.teams.length,template=createCareer(0,stableHash(`${s.seed}:world-team-expansion`),'T20','world');s.teams.push(...template.teams.slice(firstNewId).map(t=>JSON.parse(JSON.stringify(t))));for(const format of Object.keys(FORMATS)){const rows=s.world.ratings[format];for(let id=firstNewId;id<s.teams.length;id++)rows.push({id,rating:1000,played:0,wins:0,draws:0});}if(s.formatMode==='ALL')initializeFormatSquads(s);}
function preparePlayer(p){p.age??=18+stableHash(p.id)%12;p.potential??={bat:Math.min(100,p.bat+8+stableHash(p.id+'bat')%18),bowl:Math.min(100,p.bowl+8+stableHash(p.id+'bowl')%18),field:Math.min(100,p.field+8+stableHash(p.id+'field')%18)};return p;}
export function setupDevelopment(s){for(const t of s.teams)for(const p of t.players){preparePlayer(p);Object.assign(p,leadershipFor(p));}for(const p of s.freeAgents||[]){preparePlayer(p);Object.assign(p,leadershipFor(p));}s.academy??={level:1,tokens:0,training:{}};s.academy.level??=1;s.academy.tokens??=0;s.academy.training??={};for(const t of s.teams)initializeClub(t,s.seed);prepareContracts(s);return s.academy;}
export function initializeFormatSquads(s){for(const t of s.teams){t.formatSquads??={};for(const format of Object.keys(FORMATS)){const squad=t.formatSquads[format]??={};if(!Array.isArray(squad.xi)||!validateXI({...t,xi:squad.xi}))squad.xi=[...t.xi];const captain=t.players[squad.xi[0]]?.id??null,vice=t.players[squad.xi.find(n=>t.players[n]?.id!==captain)]?.id??null;squad.captain=t.players.some(p=>p.id===squad.captain)?squad.captain:captain;squad.viceCaptain=t.players.some(p=>p.id===squad.viceCaptain&&p.id!==squad.captain)?squad.viceCaptain:vice;}}return s;}
export function formatSquad(s,teamId=s.team,format=s.active?.format||s.viewFormat||s.format||'T20'){const t=s.teams[teamId];if(!t)return null;if(s.formatMode!=='ALL')return {xi:t.xi,captain:t.captain,viceCaptain:t.viceCaptain};initializeFormatSquads(s);return t.formatSquads[format]||t.formatSquads.T20;}
export function teamXI(s,teamId=s.team,format=s.active?.format||s.viewFormat||s.format||'T20'){return formatSquad(s,teamId,format)?.xi||[];}
export const DEVELOPMENT_FOCUSES=['bat','bowl','field'];
export function scoutYouth(s,role) {
 if(s.active||s.competition==='world'||s.phase!=='Pre-season')throw Error('Scout academy players during club pre-season.');
 if(!['Batter','Keeper','All-rounder','Bowler'].includes(role))throw Error('Choose a role for the scout.');
 const academy=setupDevelopment(s);
 if(academy.scoutedSeason===s.season)throw Error('You have already scouted this season.');
 if(academy.prospect)throw Error('Decide whether to promote or release your current prospect first.');
 const player=generateAgent(s,role);
 player.age=18;
 for(const skill of ['bat','bowl','field'])player[skill]=Math.max(20,player[skill]-12);
 academy.prospect=player;
 academy.scoutedSeason=s.season;
}
export function scoutYouthShortlist(s,role){
 scoutYouth(s,role);
 const first=s.academy.prospect;
 delete s.academy.prospect;
 s.academy.shortlist=[first,...Array.from({length:2},()=>{
  const player=generateAgent(s,role);
  player.age=18;
  for(const skill of ['bat','bowl','field'])player[skill]=Math.max(20,player[skill]-12);
  return player;
 })];
}
export function recruitYouthProspect(s,id){
 if(s.active||s.phase!=='Pre-season'||s.academy.scoutedSeason!==s.season)throw Error('Choose a prospect during the scouting pre-season.');
 const prospect=s.academy.shortlist?.find(player=>player.id===id);
 if(!prospect)throw Error('Choose a player from the shortlist.');
 s.academy.prospect=prospect;
 delete s.academy.shortlist;
}
export function promoteYouth(s) {
 if(s.active||s.competition==='world'||s.phase!=='Pre-season')throw Error('Promote academy players during club pre-season.');
 const academy=setupDevelopment(s),player=academy.prospect,team=s.teams[s.team];
 if(!player)throw Error('Scout a prospect first.');
 if(team.players.length>=20)throw Error('Free a senior squad place before promoting the prospect.');
 player.contract=makeContract(player,s.season,2);
 player.wage=contractDemandForYouth(player);
 team.players.push(player);
 delete academy.prospect;
 setupDevelopment(s);
}
function contractDemandForYouth(player) {
 return Math.round(6000+(player.bat+player.bowl+player.field)*38);
}
export const SQUAD_SESSIONS={
 bat:'Batting technique',bowl:'Bowling technique',field:'Fielding technique',
 practice:'Match practice',rest:'Rest'
};
export const SQUAD_TRAINING_LIMIT=3;
export function usesSquadTrainingPlace(session){
 return session!=='rest'&&Object.hasOwn(SQUAD_SESSIONS,session);
}
function squadTrainingAssignments(s){
 const ids=new Set(s.teams[s.team].players.map(player=>player.id));
 return Object.entries(s.squadTraining||{}).filter(([id,plan])=>ids.has(id)&&usesSquadTrainingPlace(plan.session));
}
export function squadTrainingPlacesUsed(s){
 return squadTrainingAssignments(s).length;
}
function enforceSquadTrainingLimit(s){
 for(const [,plan] of squadTrainingAssignments(s).slice(SQUAD_TRAINING_LIMIT))plan.session=null;
}
export function setSquadSession(s,id,session){
 if(s.active)throw Error('Finish the match before changing training.');
 if(!s.teams[s.team].players.some(p=>p.id===id))throw Error('Choose a player from your squad.');
 if(session!==null&&!Object.hasOwn(SQUAD_SESSIONS,session))throw Error('Choose a training session.');
 const previous=s.squadTraining?.[id]?.session;
 if(usesSquadTrainingPlace(session)&&!usesSquadTrainingPlace(previous)&&squadTrainingPlacesUsed(s)>=SQUAD_TRAINING_LIMIT){
  throw Error('All training places are filled. Clear an assignment or switch a player to rest.');
 }
 s.squadTraining??={};
 const plan=s.squadTraining[id]??={progress:{}};
 plan.session=session;
}
function runSquadTraining(s,players){
 enforceSquadTrainingLimit(s);
 const boosted=[];
 for(const p of players){
  const plan=s.squadTraining?.[p.id],session=plan?.session;
  if(!session)continue;
  const fatigue=p.fatigue||0;
  if(session==='rest'){
   p.fatigue=Math.max(0,fatigue-15);
   plan.last=`Rest recovered ${fatigue-p.fatigue}% fatigue.`;
  }else if(p.injury?.matchesRemaining||fatigue>=65){
   plan.last='Sat out training to recover.';
  }else if(session==='practice'){
   boosted.push(p.id);
   p.fatigue=Math.min(100,fatigue+5);
   plan.last='Match practice improved starting confidence.';
  }else if(p[session]<p.potential[session]){
   const increment=1+coachTrainingBonus(s.teams[s.team],session);
   const progress=(plan.progress[session]||0)+increment;
   const gain=Math.min(p.potential[session]-p[session],Math.floor(progress/6));
   p[session]+=gain;
   plan.progress[session]=progress%6;
   p.fatigue=Math.min(100,fatigue+3);
   plan.last=gain?`${SQUAD_SESSIONS[session]} improved by ${gain}.`:`Training progress ${plan.progress[session]}/6.`;
  }else{
   plan.last='At potential for this skill.';
  }
 }
 return boosted;
}
export function setTraining(s,id,focus){if(s.active)throw Error('Finish the current match before setting academy training.');const academy=setupDevelopment(s),player=s.teams[s.team].players.find(p=>p.id===id);if(!player)throw Error('Choose a player from your team.');if(focus!==null&&!DEVELOPMENT_FOCUSES.includes(focus))throw Error('Choose batting, bowling or fielding training.');if(focus===null){delete academy.training[id];return;}if(!Object.hasOwn(academy.training,id)&&Object.keys(academy.training).length>=academy.level)throw Error(`Your academy has ${academy.level} training place${academy.level===1?'':'s'} this season. Upgrade it for more places.`);academy.training[id]=focus;}
export function setBattingPosition(s,id,position){return setPlayerPosition(s,id,position);}
export function upgradeAcademy(s){if(s.active)throw Error('Finish the current match before upgrading the academy.');if(s.phase!=='Pre-season')throw Error('Academy upgrades are available before a new season.');const academy=setupDevelopment(s);if(academy.level>=5)throw Error('Your academy is already at its highest level.');const cost=academy.level;if(academy.tokens<cost)throw Error(`You need ${cost} academy token${cost===1?'':'s'}; you have ${academy.tokens}.`);academy.tokens-=cost;academy.level++;}
function developSeason(s,seasonStats){const academy=setupDevelopment(s),retirements=[];delete academy.shortlist;if(academy.prospect){const p=academy.prospect;p.age++;for(const skill of ['bat','bowl','field'])p[skill]=Math.min(p.potential[skill],p[skill]+academy.level);}const performances=new Map(seasonStats.map(p=>[p.id,p]));for(const team of s.teams){let aiTrainee=null;if(team.id!==s.team){aiTrainee=team.players.filter(p=>p.age<30).sort((a,b)=>Math.max(b.potential.bat-b.bat,b.potential.bowl-b.bowl,b.potential.field-b.field)-Math.max(a.potential.bat-a.bat,a.potential.bowl-a.bowl,a.potential.field-a.field))[0];}for(const p of [...team.players]){const focus=team.id===s.team?academy.training[p.id]:p===aiTrainee?['bat','bowl','field'].sort((a,b)=>(p.potential[b]-p[b])-(p.potential[a]-p[a]))[0]:null;if(focus&&p[focus]<p.potential[focus]){const staffBonus=team.id===s.team?coachTrainingBonus(team,focus)+(team.club?.staff?.['Fitness coach']?.rating>=85?1:0):0,facilityBonus=team.id===s.team?Math.floor(((team.club?.facilities?.training||1)-1)/2):0;p[focus]=Math.min(p.potential[focus],p[focus]+(team.id===s.team?2+Math.floor(academy.level/2)+staffBonus+facilityBonus:1));}const performance=performances.get(p.id);if(p.age<=24&&performance){const experience=[['bat',performance.balls/60],['bowl',performance.wickets/5],['field',((performance.catches||0)+(performance.runouts||0))/5]].sort((a,b)=>b[1]-a[1])[0];if(experience[1]>=1){const skill=experience[0];p[skill]=Math.min(p.potential[skill],p[skill]+1);}}if(team.id===s.team&&team.captain===p.id){p.leadership=Math.min(100,p.leadership+(team.club?.staff?.['Assistant coach']?.rating>=80?2:1));p.tacticalAwareness=Math.min(100,p.tacticalAwareness+(team.club?.staff?.['Assistant coach']?.rating>=90?2:1));}p.age++;if(p.age>34)for(const key of ['bat','bowl','field'])if(p[key]>30)p[key]--;if(p.age>=38){const index=team.players.indexOf(p),replacement=generateAgent(s,p.role);replacement.age=18+s.nextPlayerId%4;replacement.potential=Object.fromEntries(['bat','bowl','field'].map(key=>[key,Math.min(100,replacement[key]+12+s.nextPlayerId%8)]));replacement.contract=makeContract(replacement,s.season+1,s.competition==='world'?2:3);replacement.wage=contractDemandForYouth(replacement);team.players[index]=replacement;if(team.captain===p.id)team.captain=replacement.id;if(team.viceCaptain===p.id)team.viceCaptain=replacement.id;for(const squad of Object.values(team.formatSquads||{})){if(squad.captain===p.id)squad.captain=replacement.id;if(squad.viceCaptain===p.id)squad.viceCaptain=replacement.id;}retirements.push({name:p.name,role:p.role,age:p.age,team:team.name,replacement:replacement.name});}}}academy.tokens++;academy.training={};setupDevelopment(s);return retirements;}
export function makeFixtures(season=1,teamCount=6){if(!Number.isInteger(teamCount)||teamCount<4)throw Error("At least four clubs are required");const fixtures=[],bye=teamCount%2?teamCount:-1,size=teamCount+(teamCount%2);let a=Array.from({length:size},(_,n)=>n);for(let r=1;r<size;r++){for(let j=0;j<size/2;j++){let pair=[a[j],a[size-1-j]];if(pair.includes(bye))continue;if(season%2===0)pair.reverse();fixtures.push({id:fixtures.length,round:r,home:pair[0],away:pair[1],stage:'League'});}a=[a[0],a[size-1],...a.slice(1,size-1)];}return fixtures;}
export function competitionKeys(s){const keys=s.competition==='combined'?(s.competitions||['sydney','empire','franchise']):[s.competition||'empire'];return s.competition==='combined'&&s.formatMode!=='ALL'&&s.format!=='T20'?keys.filter(key=>key!=='franchise'):keys;}
export function careerCompetition(s){return s.competition==='combined'?(s.teams[s.team]?.competition||'sydney'):s.competition||'empire';}
export function careerFormats(s,competition=s.competition){return s.formatMode==='ALL'?(competition==='franchise'?['T20']:Object.keys(FORMATS)):[s.format||'T20'];}
export function startObjectives(s){const competition=careerCompetition(s),formats=careerFormats(s,competition),fixtures=s.fixtures.filter(f=>(f.competition||s.competition)===competition&&formats.includes(f.format||s.format||'T20')&&f.stage==='League'&&(f.home===s.team||f.away===s.team));s.objectives={season:s.season,competition,formats,winTarget:Math.max(2,Math.ceil(fixtures.length*.5)),finalsAtStart:Object.fromEntries(formats.map(format=>[format,s.fixtures.filter(f=>(f.competition||s.competition)===competition&&(f.format||s.format||'T20')===format&&f.stage==='Final'&&(f.home===s.team||f.away===s.team)).length])),winsAtStart:Object.fromEntries(formats.map(format=>[format,table(s,competition,format).find(row=>row.id===s.team)?.w||0])),developmentStart:Object.fromEntries((s.teams[s.team]?.players||[]).map(p=>[p.id,{bat:p.bat,bowl:p.bowl,field:p.field}]))};return s.objectives;}
 export function careerObjectives(s){const o=s.objectives;if(!o||o.season!==s.season)return [];const reachedFinals=o.formats.filter(format=>{const finalsPlayed=s.fixtures.filter(f=>(f.competition||s.competition)===o.competition&&(f.format||s.format||'T20')===format&&f.stage==='Final'&&(f.home===s.team||f.away===s.team)).length>(o.finalsAtStart?.[format]||0),champion=s.formatMode==='ALL'?s.champions?.[`${o.competition}:${format}`]??(format==='T20'?s.champions?.[o.competition]:null):s.champion;return finalsPlayed||champion===s.team;}).length,wins=o.formats.reduce((sum,format)=>sum+Math.max(0,(table(s,o.competition,format).find(row=>row.id===s.team)?.w||0)-(o.winsAtStart?.[format]||0)),0),developed=(s.teams[s.team]?.players||[]).some(p=>{const before=o.developmentStart?.[p.id];return before&&['bat','bowl','field'].some(key=>p[key]-before[key]>=2);});return [{id:'finals',label:o.formats.length>1?'Reach the finals in every format':'Reach the finals',progress:reachedFinals,target:o.formats.length,complete:reachedFinals===o.formats.length},{id:'wins',label:`Win ${o.winTarget} league matches`,progress:wins,target:o.winTarget,complete:wins>=o.winTarget},{id:'development',label:'Improve a player by 2 skill points',progress:developed?1:0,target:1,complete:developed}];}
export function beginSeason(s){beginManagedSeason(s);startObjectives(s);return s;}
function reviewObjectives(s,summary){const objectives=careerObjectives(s),met=objectives.filter(item=>item.complete).length;summary.objectives=objectives.map(({id,label,progress,target,complete})=>({id,label,progress,target,complete}));summary.boardReview={met,total:objectives.length,approved:met>=2};if(s.competition!=='world'){const club=initializeClub(s.teams[s.team],s.seed);club.reputation=Math.max(1,Math.min(100,club.reputation+(met>=2?2:-2)));club.boardConfidence=Math.max(1,Math.min(100,(club.boardConfidence??55)+(met>=2?8:-12)));summary.boardReview.confidence=club.boardConfidence;}}
export function currentRound(s,competition=s.competition==='combined'?(s.viewCompetition||careerCompetition(s)):careerCompetition(s),format=s.formatMode==='ALL'?(s.viewFormat||'T20'):s.format){return s.calendarMode?s.fixtures.find(f=>!f.result&&(f.competition||s.competition)===competition)?.calendarRound??null:s.fixtures.find(f=>!f.result&&(f.competition||s.competition)===competition&&(s.formatMode!=='ALL'||(f.format||'T20')===format))?.round??null;}
export function nextCalendarFixture(s,competition=s.competition==='combined'?(s.viewCompetition||careerCompetition(s)):careerCompetition(s)){return s.fixtures.find(f=>!f.result&&(f.competition||s.competition)===competition)||null;}
export function formatComplete(s,competition=s.competition==='combined'?(s.viewCompetition||careerCompetition(s)):careerCompetition(s),format=s.viewFormat||s.format){if(s.formatMode!=='ALL')return s.competition==='combined'?Number.isInteger(s.champions?.[competition]):s.champion!==null;return s.fixtures.filter(f=>(f.competition||s.competition)===competition&&(f.format||'T20')===format).every(f=>!!f.result)&&Number.isInteger(s.champions?.[`${competition}:${format}`]);}
export function seasonComplete(s){if(s.formatMode==='ALL')return competitionKeys(s).every(c=>careerFormats(s,c).every(f=>Number.isInteger(s.champions?.[`${c}:${f}`])));return s.competition==='combined'?competitionKeys(s).every(k=>Number.isInteger(s.champions?.[k])):s.champion!==null;}
function snapshot(p,score=null){const form=score?.form||{matches:[]},results=form.matches||[],confidence=results.length?Math.max(20,Math.min(80,Math.round(50+results.reduce((sum,m)=>sum+(m.result==='W'?10:m.result==='D'?3:-7),0)/results.length))):50;return {id:p.id,name:p.name,role:p.role,bat:Math.max(8,Math.min(100,p.bat+Math.round((score?.form?.batBoost||0)*.4)+Math.round((confidence-50)/25))),bowl:Math.max(8,Math.min(100,p.bowl+Math.round((score?.form?.bowlBoost||0)*.4)+Math.round((confidence-50)/25))),field:p.field,confidence,morale:score?.form?.morale??50,leadership:p.leadership??50,composure:p.composure??50,tacticalAwareness:p.tacticalAwareness??50,age:p.age??null,potential:p.potential?{...p.potential}:null,fatigue:p.fatigue||0,...(p.injury?{injury:{...p.injury}}:{})};}
function matchPlayers(s,lineups,teamIds=s.teams.map(t=>t.id),format=s.active?.format||s.format||'T20'){const make=id=>{const t=s.teams[id],scores=new Map(selectionScores(s,id,format).map(x=>[x.p.id,x]));return (lineups?.[id]||t.xi).map(n=>snapshot(t.players[n],scores.get(t.players[n]?.id)));};if(s.competition!=='combined')return s.teams.map((t,id)=>make(id));const players={};for(const id of teamIds)players[id]=make(id);return players;}
function matchLineups(s,teamIds,format=s.format||'T20'){const select=id=>[...(id===s.team?teamXI(s,id,format):suggestedXI(s,id,format))];if(s.competition!=='combined')return s.teams.map(t=>select(t.id));const lineups={};for(const id of teamIds)lineups[id]=select(id);return lineups;}
export function innings(bat,bowl,limit=120,target=null){return {bat,bowl,limit,target,bowlingEnd:'top',runs:0,wickets:0,balls:0,striker:0,non:1,next:2,free:false,extras:{wd:0,nb:0,b:0,lb:0},batting:Array.from({length:11},()=>({runs:0,balls:0,fours:0,sixes:0,out:null})),bowling:Array.from({length:11},()=>({runs:0,balls:0,wickets:0})),log:[],done:false};}
export function matchConditions(s,f,pitchPrep='Balanced'){const h=stableHash(`${s.seed}:${s.season||1}:${f.id}:${f.round}:${f.format||s.format}`),weather=['Clear','Overcast','Hot','Humid','Damp'][h%5],outfield=['Fast','Standard','Slow'][Math.floor(h/7)%3],generatedPitch=['Green','Balanced','Dry','Slow'][Math.floor(h/17)%4],pitch=f.home===s.team&&['Green','Balanced','Dry','Slow'].includes(pitchPrep)?pitchPrep:generatedPitch;return {pitch,weather,outfield,venue:f.home===s.team?'home':'away'};}
export function pitchPreview(c={}){const pitches={Green:'Fresh grass should reward seam and swing early, with careful batting needed.',Balanced:'An even surface should offer a fair contest between bat and ball.',Dry:'A dry surface should help spin and may become harder to bat on later.',Slow:'A slower surface should reward patience and disciplined bowling.'},weather={Overcast:'Cloud cover may help swing bowling.',Hot:'Heat may tire bowlers faster and soften the ball.',Humid:'Humid air may help movement through the air.',Damp:'Damp conditions may make footing and timing less predictable.',Clear:'Clear skies should give stable playing conditions.'},outfield={Fast:'The fast outfield can turn well-timed shots into boundaries.',Slow:'The slow outfield may make boundary hitting harder.',Standard:'The outfield should play at a normal pace.'};return [pitches[c.pitch]||pitches.Balanced,weather[c.weather]||weather.Clear,outfield[c.outfield]||outfield.Standard].join(' ');}
export function assessMatchConditions(conditions) {
 const {pitch,weather,outfield}=conditions;
 const movement=pitch==='Green'||weather==='Overcast'||weather==='Humid';
 const heat=weather==='Hot';
 const scoringPressure=pitch==='Slow'||outfield==='Slow';
 const selection=[];
 if(movement)selection.push('Give your strongest opening bowlers the new ball.');
 if(heat)selection.push('Pick a fresh fifth bowler and rotate short spells.');
 if(scoringPressure)selection.push('Keep reliable batters who can rotate the strike.');
 return {
  selection:selection.join(' ')||'Use a balanced XI with batting depth and five bowling options.',
  toss:movement?'Consider bowling first to use the early movement.':pitch==='Dry'?'Consider batting first while the surface is fresh.':'Use your XI’s strengths to decide whether to set or chase a target.'
 };
}
function newInnings(s,bat,bowl,limit=null,target=null){const f=formatOf(s),format=s.format||'T20',matchLimit=f.overs?f.overs*6:(s.competition==='world'?2700:2160);return {...innings(bat,bowl,limit??matchLimit,target),format,ball:{type:format==='FC'?'red':'white',age:0,changes:0}};}
export function bowlerLimit(s,i=s.active?.innings.at(-1)){return i?.limit===6?6:(formatOf(s).bowlerOvers??Infinity)*6;}
export function fixtureSelection(s,fixture){
 const format=fixture.format||s.viewFormat||s.format||'T20',team=s.teams[s.team];
 const baseline=teamXI(s,s.team,format);
 if(!fixture.plannedXI)return {xi:baseline,planned:false,issue:null};
 const xi=fixture.plannedXI.map(id=>team.players.findIndex(p=>p.id===id));
 const missing=xi.some(index=>index<0);
 const injured=xi.filter(index=>team.players[index]?.injury?.matchesRemaining).map(index=>team.players[index].name);
 const issue=missing?'A player in the planned XI has left the squad.':injured.length?'Unavailable in planned XI: '+injured.join(', '):!validateXI({...team,xi})?'The planned XI needs a keeper and five bowling options.':null;
 return {xi:missing?baseline:xi,planned:true,issue};
}
export function reserveOptions(team,xi,outgoing){
 const position=xi.indexOf(outgoing),leaving=team.players[outgoing];
 if(position<0||!leaving)return [];
 return team.players.flatMap((player,index)=>{
  if(xi.includes(index)||player.injury?.matchesRemaining)return [];
  const replacement=xi.map((pick,slot)=>slot===position?index:pick);
  const players=replacement.map(pick=>team.players[pick]);
  return [{index,player,replacement,valid:validateXI({...team,xi:replacement}),
   sameRole:player.role===leaving.role,keepers:players.filter(p=>p?.role==='Keeper').length,
   bowling:players.filter(p=>p&&isBowler(p)).length}];
 }).sort((a,b)=>Number(b.valid)-Number(a.valid)||Number(b.sameRole)-Number(a.sameRole)||(a.player.fatigue||0)-(b.player.fatigue||0));
}
export function compareFixtureXIs(s,fixtures){
 const team=s.teams[s.team];
 const selections=fixtures.map(f=>({fixture:f,...fixtureSelection(s,f)}));
 const players=team.players.map((player,index)=>{
  const selected=selections.map(selection=>selection.xi.includes(index));
  const rest=player.injury?.matchesRemaining?[]:selections.flatMap((selection,position)=>{
   if(selection.issue||!selected[position])return [];
   const option=reserveOptions(team,selection.xi,index).find(candidate=>candidate.valid&&candidate.sameRole);
   return option?[{fixture:selection.fixture.id,reserve:option.player.name}]:[];
  });
  return {player,selected,appearances:selected.filter(Boolean).length,rest};
 }).sort((a,b)=>b.appearances-a.appearances||(b.player.fatigue||0)-(a.player.fatigue||0));
 return {selections,players};
}
export function setFixtureXI(s,fixtureId,xi){
 const f=s.fixtures.find(f=>f.id===fixtureId),team=s.teams[s.team];
 if(s.active||!f||f.result||![f.home,f.away].includes(s.team))throw Error('Choose one of your upcoming fixtures.');
 if(xi===null){delete f.plannedXI;return;}
 if(!validateXI({...team,xi}))throw Error('Select 11 players, including a keeper and five bowling options.');
 f.plannedXI=xi.map(index=>team.players[index].id);
}
export function startMatch(s,f,deferUserToss=false,pitchPrep='Balanced',training='balanced'){if(s.active) return;if(s.phase==='Pre-season')throw Error('Finish recruitment and begin the season first.');if(!f||f.result)throw Error('Choose an unplayed fixture.');const matchFormat=f.format||s.format||'T20';if((s.calendarMode?f.calendarRound:f.round)!==currentRound(s,f.competition||s.competition,matchFormat))throw Error(s.calendarMode?'Complete the earlier calendar matchday first.':'Finish the earlier matchday in this competition and format first.');const managed=[f.home,f.away].includes(s.team),selection=managed?fixtureSelection(s,f):null;if(selection?.issue)throw Error(selection.issue);for(const id of [f.home,f.away])if(!validateXI({...s.teams[id],xi:id===s.team?selection.xi:teamXI(s,id,matchFormat)}))throw Error('Select a valid XI with a keeper and five bowling options.');s.format=matchFormat;const teams=[f.home,f.away],practice=teams.includes(s.team)&&s.squadTraining?runSquadTraining(s,s.teams[s.team].players):[],lineups=matchLineups(s,teams,matchFormat),conditions=matchConditions(s,{...f,format:matchFormat},pitchPrep),toss=deferUserToss?null:(rng(s)<.5?f.home:f.away);if(selection?.planned)lineups[s.team]=[...selection.xi];s.active={format:matchFormat,competition:f.competition||s.competition,days:matchFormat==='FC'?((f.competition||s.competition)==='world'?5:4):null,training,fixture:f.id,home:f.home,away:f.away,toss,tossCall:null,tossDecision:deferUserToss?null:((toss===s.team?s.tossPreferences?.[matchFormat]:null)||'bat'),conditions,injuries:[],innings:[],result:null,superOver:0,players:matchPlayers(s,lineups,teams),lineups};for(const p of s.active.players[s.team]||[])if(practice.includes(p.id))p.confidence=Math.min(100,p.confidence+6);if(s.openingPlan?.fixture===f.id&&s.openingPlan.season===s.season)s.active.openingBowlers=[...s.openingPlan.bowlers];if(teams.includes(s.team)&&training!=='balanced'){for(const player of s.active.players[s.team]||[]){if(training==='recovery')player.fatigue=Math.max(0,(player.fatigue||0)-10);else if(['bat','bowl','field'].includes(training))player[training]=Math.min(99,(player[training]||0)+2);}}if(!deferUserToss)beginTossInnings(s,s.active.tossDecision);}
export function chooseTossCall(s,call){const m=s.active;if(!m||m.toss!==null||m.tossDecision!==null||!['heads','tails'].includes(call))throw Error('Choose heads or tails before the toss.');const landed=rng(s)<.5?'heads':'tails';m.tossCall=call;m.coinResult=landed;m.toss=landed===call?s.team:(m.home===s.team?m.away:m.home);if(m.toss!==s.team){const pitch=m.conditions?.pitch,decision=pitch==='Green'||pitch==='Slow'?'bowl':'bat';beginTossInnings(s,decision);}return {won:m.toss===s.team,call,landed,decision:m.tossDecision};}
function beginTossInnings(s,decision){const m=s.active;if(!m||m.innings.length||!['bat','bowl'].includes(decision))throw Error('Choose bat or bowl after winning the toss.');m.tossDecision=decision;const bat=decision==='bat'?m.toss:(m.toss===m.home?m.away:m.home);m.innings.push(newInnings(s,bat,bat===m.home?m.away:m.home));}
export function setTossPreference(s,format,value){
 if(s.active||!Object.hasOwn(FORMATS,format)||![null,'bat','bowl'].includes(value))throw Error('Choose a toss preference before the match.');
 s.tossPreferences??={};
 if(value===null)delete s.tossPreferences[format];
 else s.tossPreferences[format]=value;
}
export function tossPlan(s,format,conditions={}){
 const preference=s.tossPreferences?.[format]??null;
 const movement=conditions.pitch==='Green'||['Overcast','Humid'].includes(conditions.weather);
 const recommendation=movement?'bowl':conditions.pitch==='Dry'?'bat':null;
 return {preference,recommendation,decision:preference||recommendation,
  reason:movement?'Early movement can favour bowling first.':recommendation?'A dry pitch may be easier to bat on early.':null};
}
export function chooseTossDecision(s,decision){const m=s.active;if(!m||m.toss!==s.team||m.tossDecision!==null)throw Error('There is no toss decision waiting for your team.');beginTossInnings(s,decision);}
export function setLeadership(s,captainId,viceCaptainId,format=s.viewFormat||s.format||'T20'){if(s.active)throw Error('Finish the current match before changing team leadership.');const t=s.teams[s.team],ids=new Set(t.players.map(p=>p.id));if(!ids.has(captainId)||!ids.has(viceCaptainId)||captainId===viceCaptainId)throw Error('Choose two different players from your squad.');if(s.formatMode==='ALL'){const squad=formatSquad(s,s.team,format);squad.captain=captainId;squad.viceCaptain=viceCaptainId;}else{t.captain=captainId;t.viceCaptain=viceCaptainId;}}
export function setFormatXI(s,format,xi){if(s.active)throw Error('Finish the current match before changing your XI.');const t=s.teams[s.team];if(!Array.isArray(xi)||!validateXI({...t,xi}))throw Error('Keep a wicketkeeper and at least five bowling options in your XI.');if(s.formatMode==='ALL')formatSquad(s,s.team,format).xi=[...xi];else t.xi=[...xi];}
export function autoPickFormatXI(s,format=s.viewFormat||s.format||'T20'){if(s.active)throw Error('Finish the current match before changing your XI.');const xi=suggestedXI(s,s.team,format);if(!validateXI({...s.teams[s.team],xi}))throw Error('Choose a valid squad with a keeper and five bowling options.');setFormatXI(s,format,xi);}
export function recentForm(s,teamId,playerId,format=s.viewFormat||s.format||'T20',limit=5){const matches=[];for(const f of [...(s.history||[]).flatMap(h=>h.fixtures||[]),...(s.fixtures||[])].reverse()){if(!f.result||(f.format||s.format||'T20')!==format||![f.home,f.away].includes(teamId))continue;let runs=0,balls=0,fours=0,sixes=0,wickets=0,conceded=0,played=false;for(const i of f.innings||[]){const batPlayers=i.players?.[i.bat]||[],bowlPlayers=i.players?.[i.bowl]||[];const bp=batPlayers.findIndex(p=>p.id===playerId),op=bowlPlayers.findIndex(p=>p.id===playerId);if(i.bat===teamId&&bp>=0){const b=i.batting[bp];played=true;runs+=b?.runs||0;balls+=b?.balls||0;fours+=b?.fours||0;sixes+=b?.sixes||0;}if(i.bowl===teamId&&op>=0){const b=i.bowling[op];played=true;wickets+=b?.wickets||0;conceded+=b?.runs||0;}}if(played)matches.push({fixture:f.id,format,runs,balls,fours,sixes,wickets,conceded,result:f.winner===teamId?'W':f.winner===null?'D':'L'});if(matches.length>=limit)break;}return matches;}

function calculateTeamMorale(s,teamId=s.team,format=s.viewFormat||s.format||'T20'){
 const team=s.teams?.[teamId];if(!team)return 50;
 const fixtures=[...(s.history||[]).flatMap(h=>h.fixtures||[]),...(s.fixtures||[])].filter(f=>f.result&&(f.format||s.format||'T20')===format&&(f.home===teamId||f.away===teamId)).slice(-5);
 const weights=[1,1.2,1.45,1.7,2],sum=fixtures.reduce((n,f,i)=>n+((f.winner===teamId?8:f.winner===null?2:-7)*weights[Math.max(0,fixtures.length-5+i)]),0),weightTotal=fixtures.reduce((n,_,i)=>n+weights[Math.max(0,fixtures.length-5+i)],0),captain=team.players?.find(p=>p.id===team.captain),leadership=((captain?.leadership??50)+(captain?.composure??50)+(captain?.tacticalAwareness??50))/3,board=team.club?.boardConfidence??55;
 return Math.max(25,Math.min(75,Math.round(50+(weightTotal?sum/weightTotal:0)*2.5+(leadership-50)*.12+(board-55)*.08)));
}
export function teamMorale(s,teamId=s.team,format=s.viewFormat||s.format||'T20'){return calculateTeamMorale(s,teamId,format);}
function selectionScores(s,teamId,format){const t=s.teams[teamId],morale=calculateTeamMorale(s,teamId,format),form=new Map(t.players.map(p=>{const matches=recentForm(s,teamId,p.id,format,5),appearances=Math.max(1,matches.length),runs=matches.reduce((n,x)=>n+x.runs,0),wickets=matches.reduce((n,x)=>n+x.wickets,0),conceded=matches.reduce((n,x)=>n+x.conceded,0),balls=matches.reduce((n,x)=>n+x.balls,0),confidence=matches.length?Math.max(20,Math.min(80,Math.round(50+matches.reduce((sum,m)=>sum+(m.result==='W'?10:m.result==='D'?3:-7),0)/matches.length))):50;return [p.id,{matches,runs,wickets,confidence,morale,batBoost:Math.min(6,runs/appearances/12),bowlBoost:Math.min(6,wickets/appearances*3)-Math.min(3,balls?Math.max(0,conceded*6/balls-7)*.5:0)}];}));return t.players.map((p,index)=>{const f=form.get(p.id),workloadPenalty=Math.round((p.fatigue||0)*.12)+(p.injury?.matchesRemaining?12:0),bat=p.bat+f.batBoost-workloadPenalty,bowl=p.bowl+f.bowlBoost-workloadPenalty;return {p,index,form:f,bat,bowl,keeper:p.bat+p.field*.15+f.batBoost-workloadPenalty};});}
export function playerConfidence(s,teamId,playerId,format=s.viewFormat||s.format||'T20'){return selectionScores(s,teamId,format).find(x=>x.p.id===playerId)?.form.confidence??50;}
export function suggestedXI(s,teamId=s.team,format=s.viewFormat||s.format||'T20',conditions=null){const ranked=selectionScores(s,teamId,format);if(conditions){for(const choice of ranked){
 const {p}=choice, movement=conditions.pitch==='Green'||['Overcast','Humid'].includes(conditions.weather);
 if(movement)choice.bowl+=(p.bowl-50)*.16;
 if(conditions.weather==='Hot')choice.bowl-=(p.fatigue||0)*.25;
 if(conditions.pitch==='Slow'||conditions.outfield==='Slow')choice.bat+=((p.composure||50)-50)*.3;
 }}
 const keeper=ranked.filter(x=>x.p.role==='Keeper').sort((a,b)=>b.keeper-a.keeper||a.index-b.index)[0],bowlers=ranked.filter(x=>isBowler(x.p)).sort((a,b)=>b.bowl-a.bowl||a.index-b.index).slice(0,5);if(!keeper||bowlers.length<5)return [];const used=new Set([keeper.index,...bowlers.map(x=>x.index)]),batters=ranked.filter(x=>!used.has(x.index)).sort((a,b)=>b.bat-a.bat||a.index-b.index).slice(0,5);return [...batters,{...keeper,slot:'keeper'},...bowlers.map(x=>({...x,slot:'bowling'}))].sort((a,b)=>(a.p.preferredPosition??12)-(b.p.preferredPosition??12)||b.bat-a.bat).map(x=>x.index);}
export function conditionalSelection(s,format,conditions){
 const xi=suggestedXI(s,s.team,format,conditions),team=s.teams[s.team];
 return xi.map(index=>{
  const player=team.players[index];
  const reason=player.role==='Keeper'?'Wicketkeeping cover':isBowler(player)?
   conditions.weather==='Hot'?`Bowling cover · ${player.fatigue||0}% fatigue`:`Bowling cover · rating ${player.bowl}`:
   conditions.pitch==='Slow'||conditions.outfield==='Slow'?`Batting composure · ${player.composure}`:`Batting depth · rating ${player.bat}`;
  return {index,player,reason};
 });
}
export const LINEUP_SLOTS=['First choice','Rotation','Tricky pitch'];
export function saveLineup(s,format,slot){
 if(s.active||!FORMATS[format]||!LINEUP_SLOTS.includes(slot))throw Error('Choose a lineup slot before the match.');
 const team=s.teams[s.team],xi=teamXI(s,s.team,format);
 if(!validateXI({...team,xi}))throw Error('Select a valid XI before saving.');
 s.savedLineups??={};
 s.savedLineups[format]??={};
 s.savedLineups[format][slot]=xi.map(index=>team.players[index].id);
}
export function loadLineup(s,format,slot){
 const team=s.teams[s.team],ids=s.savedLineups?.[format]?.[slot];
 if(!ids)throw Error('Save an XI in this slot first.');
 const xi=ids.map(id=>team.players.findIndex(p=>p.id===id));
 if(xi.includes(-1))throw Error('A saved player has left the club. Update the XI and save this slot again.');
 setFormatXI(s,format,xi);
}
export function setOpeningBowler(s,fixtureId,slot,id){
 const fixture=s.fixtures.find(f=>f.id===fixtureId);
 if(s.active||!fixture||fixture.result||![fixture.home,fixture.away].includes(s.team)||![0,1].includes(slot))throw Error('Choose an opening bowler before the match.');
 const team=s.teams[s.team],xi=fixtureSelection(s,fixture).xi;
 if(!xi.some(index=>team.players[index]?.id===id&&isBowler(team.players[index])))throw Error('Choose a bowler in your XI.');
 if(s.openingPlan?.fixture!==fixtureId||s.openingPlan.season!==s.season)s.openingPlan={fixture:fixtureId,season:s.season,bowlers:[null,null]};
 const bowlers=s.openingPlan.bowlers;
 if(bowlers[1-slot]===id)bowlers[1-slot]=bowlers[slot];
 bowlers[slot]=id;
}
export function selectionInsight(s,teamId,playerId,format=s.viewFormat||s.format||'T20'){const t=s.teams[teamId],ranked=selectionScores(s,teamId,format),index=t.players.findIndex(p=>p.id===playerId),p=t.players[index],xi=teamXI(s,teamId,format),suggested=suggestedXI(s,teamId,format),form=ranked[index]?.form;if(!p)return null;const selected=xi.includes(index),recommended=suggested.includes(index),reason=p.role==='Keeper'?'wicketkeeper cover':isBowler(p)?'bowling depth':'batting depth';return {selected,recommended,reason,form};}
export function inningsScoreTotals(innings){
 const sum=(lines,key)=>(lines||[]).reduce((total,line)=>total+(line?.[key]||0),0);
 const extras={b:0,lb:0,wd:0,nb:0,...innings.extras};
 const extraRuns=extras.b+extras.lb+extras.wd+extras.nb;
 const batterRuns=sum(innings.batting,'runs');
 const bowlerRuns=sum(innings.bowling,'runs');
 const bowlerBalls=sum(innings.bowling,'balls');
 const bowlerWickets=sum(innings.bowling,'wickets');
 const runOuts=(innings.batting||[]).filter(line=>line?.out==='run out').length;
 const bothFigures=innings.batting?.length>0&&innings.bowling?.length>0;
 const reconciled=bothFigures&&batterRuns+extraRuns===innings.runs&&bowlerRuns+extras.b+extras.lb===innings.runs&&
   bowlerBalls===innings.balls&&bowlerWickets+runOuts===innings.wickets;
 return {extras,extraRuns,batterRuns,bowlerRuns,bowlerBalls,bowlerWickets,runOuts,bothFigures,reconciled};
}
export function applyBall(i,e){if(i.done)return;const bowler=e.bowler??(6+Math.floor(i.balls/6)%5),b=i.batting[i.striker],bo=i.bowling[bowler];const wide=e.type==='wd',nb=e.type==='nb',legal=!wide&&!nb,extra=e.type==='b'||e.type==='lb';let r=e.runs||0; i.fielding??=Array.from({length:11},()=>({catches:0,runouts:0,saved:0,drops:0}));i.ball??={type:i.format==='FC'?'red':'white',age:0,changes:0};
 // Only completed runs before a winning single count; boundary allowances stand.
 if(i.target&&r<4&&i.runs+r+(wide||nb?1:0)>=i.target)r=Math.max(0,i.target-i.runs-(wide||nb?1:0));
 if(i.balls%6===0&&!i.highlightOverStart)i.highlightOverStart=[i.runs,i.wickets];
 const previousRuns=b.runs;
 const total=r+(wide||nb?1:0);i.runs+=total;bo.runs+=extra?0:total;
 if(wide)i.extras.wd+=total;else {b.balls++;if(nb)i.extras.nb++;if(extra)i.extras[e.type]+=r;else {b.runs+=r;if(r===4)b.fours++;if(r===6)b.sixes++;}}
 if(legal){i.balls++;bo.balls++;i.ball.age++;}
 const wicket=e.wicket&&(!nb&&!i.free&&!wide||e.wicket==='run out');if(wicket){if(Number.isInteger(e.fielder)){if(e.wicket==='caught')i.fielding[e.fielder].catches++;if(e.wicket==='run out')i.fielding[e.fielder].runouts++;}i.wickets++;b.out=e.wicket;if(e.wicket!=='run out')bo.wickets++;if(i.wickets<10){i.striker=i.next++;}}
 if(!wicket&&r%2)[i.striker,i.non]=[i.non,i.striker];
 if(nb)i.free=i.format!=='FC';else if(legal)i.free=false;
 if(legal&&i.balls%6===0){[i.striker,i.non]=[i.non,i.striker];i.bowlingEnd=i.bowlingEnd==='top'?'bottom':'top';}
 if(e.saved)i.fielding[e.fielder].saved+=e.saved;if(e.dropped)i.fielding[e.fielder].drops++;
 const label=wide?`${total}wd`:nb?`${r}+nb`:wicket?'W':extra?`${r}${e.type}`:String(r);
 for(const old of i.log)delete old.flight;
 i.log.unshift({ball:overs(i.balls),bowlingEnd:e.bowlingEnd||i.bowlingEnd||'top',label,text:e.commentary||(wide?'Wide. Another delivery required.':nb?(i.format==='FC'?'No ball. One penalty run.':'No ball! Free hit follows.'):wicket?`Wicket! ${e.wicket}.`:r===6?'SIX! Launched over the rope.':r===4?'FOUR! Finds the gap beautifully.':r?`${r} run${r>1?'s':''}. The batters keep moving.`:'Dot ball. No way through.'),dl:e.dl??null,tactics:e.tactics||null,bowler,fielder:e.fielder??null,flight:e.flight?{...e.flight}:null});if(i.pendingNote){i.log[0].text+=` ${i.pendingNote}`;delete i.pendingNote;}
 const milestone=b.runs>=50&&Math.floor(b.runs/50)>Math.floor(previousRuns/50);
 const winningBall=i.target&&i.runs>=i.target;
 if(wicket||milestone||winningBall){
  const event=wicket?e.wicket:milestone?Math.floor(b.runs/50)*50:'target';
  i.highlights??=[];
  i.highlights.push([i.balls,i.runs,i.wickets,event]);
 }
 if(legal&&i.balls%6===0&&i.highlightOverStart){
  const [startRuns,startWickets]=i.highlightOverStart,runs=i.runs-startRuns,wickets=i.wickets-startWickets;
  const impact=runs+8*wickets,best=i.highlightOver;
  if(impact>=15&&(!best||impact>best[3]+8*best[4]))i.highlightOver=[i.balls,i.runs,i.wickets,runs,wickets];
  delete i.highlightOverStart;
 }
 i.done=i.balls>=i.limit||i.wickets>=(i.limit===6?2:10)||!!(i.target&&i.runs>=i.target);return label;
}
export const TACTICS={batting:['Defensive','Balanced','Aggressive'],bowling:['Contain','Balanced','Attack'],fielding:['Attacking','Powerplay','Balanced','Defensive','Boundary']};
function recordMatchDecision(s,label,{bowler=null,batter=null,queued=false}={}){
 const match=s.active,inning=match?.innings.at(-1);
 if(!inning||match.result||match.spectator||![inning.bat,inning.bowl].includes(s.team))return;
 match.decisions??=[];
 match.decisions.push({label,inning:match.innings.length,at:inning.balls,runs:inning.runs,wickets:inning.wickets,
  phase:matchPhase(s,inning),target:inning.target||null,bowler,batter,
  from:queued?(Math.floor(inning.balls/6)+1)*6:inning.balls,balls:0,runsAfter:0,wicketsAfter:0});
 if(match.decisions.length>12)match.decisions.shift();
}
function reviewDelivery(match,inning,bowler,batter,legal,runs,wickets){
 const before=inning.balls-Number(legal);
 for(const decision of match.decisions||[]){
  if(decision.inning!==match.innings.length||before<decision.from||before>=decision.from+6||
     (decision.bowler!==null&&decision.bowler!==bowler)||(decision.batter!==null&&decision.batter!==batter))continue;
  decision.balls+=Number(legal);
  decision.runsAfter+=inning.runs-runs;
  decision.wicketsAfter+=inning.wickets-wickets;
 }
}
export function setTactic(s,kind,value){if(!TACTICS[kind]?.includes(value))throw Error('Invalid tactic');s.tactics??={batting:'Balanced',bowling:'Balanced',fielding:'Balanced'};if(s.tactics[kind]!==value)recordMatchDecision(s,kind+' plan: '+value);s.tactics[kind]=value;}
export function fieldPositions(s,preset,managed=true) {
 return (managed?s.customFields?.[preset]:null)||FIELD_PRESET_SPOTS[preset]||FIELD_PRESET_SPOTS.Balanced;
}
export function moveFielder(s,preset,index,dx,dy) {
 const match=s.active,inning=match?.innings.at(-1);
 if(match&&(match.spectator||match.result||inning?.bowl!==s.team))throw Error('You can change the field while your team is bowling.');
 if(!Object.hasOwn(FIELD_PRESET_SPOTS,preset)||!Number.isInteger(index)||index<1||index>10||![dx,dy].every(n=>[-5,0,5].includes(n)))throw Error('Choose a fielder and a direction.');
 const spots=fieldPositions(s,preset).map(spot=>({...spot}));
 const spot=spots[index],x=spot.x+dx,y=spot.y+dy;
 if(Math.hypot(x-50,y-50)>46)throw Error('Keep the fielder inside the boundary.');
 if(spots.some((other,n)=>n!==index&&Math.hypot(other.x-x,other.y-y)<3))throw Error('Leave room between fielders.');
 Object.assign(spot,{x,y});
 s.customFields??={};
 s.customFields[preset]=spots;
}
export function setFieldPreset(s,value){const mapped={Aggressive:'Attacking',Attacking:'Attacking',Powerplay:'Powerplay',Balanced:'Balanced',Defensive:'Defensive',Boundary:'Boundary'}[value];if(!mapped)throw Error('Choose Aggressive, Balanced or Defensive field placement.');setTactic(s,'fielding',mapped);}
export function chaseForecast(i){if(!i?.target||i.done)return null;const ballsLeft=Math.max(0,(i.limit||0)-(i.balls||0)),runsNeeded=Math.max(0,i.target-(i.runs||0)),currentRate=i.balls?(i.runs*6/i.balls):0,requiredRate=ballsLeft?runsNeeded*6/ballsLeft:Infinity,projected=Math.round((i.runs||0)+(currentRate*(ballsLeft/6)));const difficulty=ballsLeft?runsNeeded/Math.max(1,ballsLeft/6):runsNeeded?99:0;const wicketFactor=Math.max(.25,1-(i.wickets||0)*.065),probability=Math.round(Math.max(1,Math.min(99,(50+(projected-i.target)*1.5)*wicketFactor)));return {runsNeeded,ballsLeft,currentRate,requiredRate,projected,probability};}
export const BATTER_AGGRESSION=['Defensive','Balanced','Aggressive'];
export function setBatterAggression(s,id,value){
 const match=s.active,inning=match?.innings.at(-1);
 if(!inning||match.result||match.spectator||inning.bat!==s.team||
    ![inning.striker,inning.non].some(pos=>match.players[s.team][pos]?.id===id))throw Error('Choose one of your batters at the crease.');
 if(value!==null&&!BATTER_AGGRESSION.includes(value))throw Error('Choose a valid batting approach.');
 match.batterAggression??={};
 if((match.batterAggression[id]??null)!==value)recordMatchDecision(s,match.players[s.team].find(p=>p.id===id).name+': '+(value||'team batting plan'),{batter:id});
 if(value===null)delete match.batterAggression[id];
 else match.batterAggression[id]=value;
}
export function cricketTraits(player){
 const hash=stableHash(player.id);
 const hand=hash%4===0?'Left':'Right';
 const style=isBowler(player)?['Fast','Swing','Finger spin','Wrist spin'][Math.floor(hash/8)%4]:null;
 return {hand,style};
}
export function bowlingMatchup(batter,bowler,conditions={}){
 const {hand}=cricketTraits(batter),{style,hand:arm}=cricketTraits(bowler);
 const spin=style?.includes('spin');
 const surface=spin&&['Dry','Slow'].includes(conditions.pitch)||
  !spin&&style&& (conditions.pitch==='Green'||['Humid','Overcast'].includes(conditions.weather));
 const turnsAway=spin&&(style==='Finger spin'?hand!==arm:hand===arm);
 return {hand,style,arm,surface,turnsAway,
   line:turnsAway||style==='Swing'?'Outside off':'Top of off',
   field:surface||turnsAway?'Attacking':'Balanced'};
}
export function bowlingOptionsNextOver(s){
 const i=s.active?.innings.at(-1);
 if(!i||i.bowl!==s.team||s.active.result||s.active.spectator)return [];
 if(!i.overDeliveries&&i.balls%6===0)return eligibleBowlers(s);
 const current=i.selectedBowler;
 return (s.active.players[i.bowl]||[]).map((player,pos)=>({player,pos}))
   .filter(({player,pos})=>pos!==current&&isBowler(player)&&!player.injury?.inMatch&&i.bowling[pos].balls<bowlerLimit(s,i));
}
export function queueBowler(s,pos){
 const i=s.active?.innings.at(-1);
 if(!bowlingOptionsNextOver(s).some(option=>option.pos===pos))throw Error('Choose an available bowler for the next over.');
 if(!i.overDeliveries&&i.balls%6===0){
  selectBowler(s,pos);
 }else if(i.queuedBowler!==pos){
  i.queuedBowler=pos;
  recordMatchDecision(s,'Queued '+s.active.players[s.team][pos].name,{bowler:pos,queued:true});
 }
}
function underChasePressure(s,inning){
 if(s.format==='FC'||inning.bat!==s.team||!inning.target||inning.balls<12)return false;
 const chase=chaseForecast(inning);
 const threshold=s.format==='ODI'?7:9;
 return !!chase&&chase.requiredRate>=threshold&&chase.requiredRate-chase.currentRate>=2;
}
export function playUntil(s,stop){
 const match=s.active,inning=match?.innings.at(-1);
 if(!inning||match.result||!['wicket','drinks','session'].includes(stop))return;
 let previousPhase=matchPhase(s,inning),pressure=underChasePressure(s,inning);
 const startWickets=inning.wickets;
 const interval=s.format==='FC'?(stop==='session'?180:90):s.format==='ODI'?90:60;
 const initial=stop==='session'?matchBalls(match):inning.balls;
 const target=(Math.floor(initial/interval)+1)*interval;
 for(let attempt=0;attempt<5000;attempt++){
  const injuries=match.injuries?.length||0;
  step(s);
  const balls=stop==='session'?matchBalls(match):inning.balls;
  if(match.result||match.innings.at(-1)!==inning)return;
  const phase=matchPhase(s,inning),nextPressure=underChasePressure(s,inning);
  const phasePlan=s.phaseTactics?.[inning.format||s.format]?.[phase];
  const boundary=inning.balls%6===0&&!inning.overDeliveries;
  const bowler=match.players?.[inning.bowl]?.[inning.lastBowler];
  let pause;
  if((match.injuries?.length||0)>injuries)pause='A player was injured. Review the lineup on the field.';
  else if(!match.spectator&&boundary&&inning.bowl===s.team&&bowler&&inning.bowling[inning.lastBowler].balls===bowlerLimit(s,inning)){
   pause=bowler.name+' has reached their bowling limit. Choose another bowler.';
  }else if(!match.spectator&&phase!==previousPhase&&Object.keys(phasePlan||{}).length)pause=phase+' has started. Review the saved phase plan.';
  else if(!match.spectator&&nextPressure&&!pressure)pause='The required rate has risen. Review batting aggression.';
  else if(s.format==='FC'&&inning.bowl===s.team&&inning.ball?.age>=480&&boundary)pause='The new ball is available.';
  if(pause){match.quickPlayPause=pause;return;}
  if(stop==='wicket'?inning.wickets>startWickets:balls>=target)return;
  previousPhase=phase;
  pressure=nextPressure;
 }
}
export function eligibleBowlers(s){const i=s.active?.innings.at(-1);if(!i||i.done)return [];const lineup=s.active.lineups?.[i.bowl]||s.teams[i.bowl].xi;const prev=i.lastBowler;return lineup.map((id,pos)=>({id,pos,player:s.active.players?.[i.bowl]?.[pos]||s.teams[i.bowl].players[id]})).filter(x=>(x.player.role==='Bowler'||x.player.role==='All-rounder')&&!x.player.injury?.inMatch&&i.bowling[x.pos].balls<bowlerLimit(s,i)&&x.pos!==prev);}
export function selectBowler(s,pos){const i=s.active?.innings.at(-1);if(!i||s.active.result||i.bowl!==s.team)throw Error('Select a bowler when your team is bowling.');if(i.balls%6!==0||i.overDeliveries)throw Error('Change the bowler between overs.');if(!eligibleBowlers(s).some(x=>x.pos===pos))throw Error('Bowler unavailable: check consecutive overs and the format bowling limit.');if(i.selectedBowler!==pos)recordMatchDecision(s,'Bowling change: '+s.active.players[s.team][pos].name,{bowler:pos});i.selectedBowler=pos;delete i.queuedBowler;}
export function takeNewBall(s){const m=s.active,i=m?.innings.at(-1);if(!m||!i||s.format!=='FC'||i.bowl!==s.team||i.ball.age<480||i.balls%6!==0||i.overDeliveries)throw Error('The red ball is available after 80 overs, between overs, while your team is bowling.');i.ball.age=0;i.ball.changes++;i.pendingNote='The captain takes the new ball after 80 overs.';}

export const DELIVERY_LINES=['Off stump','Top of off','Middle and leg','Outside off'];
export const DELIVERY_LENGTHS=['Yorker','Good length','Full','Short'];
export const MATCH_PHASES=['Powerplay','Middle overs','Death overs','Session play'];
export function deliveryDescription(code){return Number.isInteger(code)&&code>=0&&code<16?DELIVERY_LENGTHS[code%4]+' · '+DELIVERY_LINES[Math.floor(code/4)]:null;}
export function matchPhase(s,i=s.active?.innings.at(-1)){const format=i?.format||s?.active?.format||s?.format||'T20';if(!i)return 'Pre-match';if(format==='FC')return 'Session play';const progress=(i.balls||0)/Math.max(1,i.limit||1),powerplay=format==='ODI' ? .2 : .3,death=format==='ODI' ? .8 : .75;return progress<powerplay?'Powerplay':progress>=death?'Death overs':'Middle overs';}
export const TACTIC_PHASES=['Powerplay','Middle overs','Death overs'];
export function setPhaseTactic(s,format,phase,kind,value){
 if(!['T20','ODI'].includes(format)||!TACTIC_PHASES.includes(phase)||!TACTICS[kind]||
    (value!==null&&!TACTICS[kind].includes(value)))throw Error('Choose a valid phase tactic.');
 if(s.active?.spectator||s.active?.result)throw Error('Phase tactics are editable before or during your match.');
 s.phaseTactics??={};
 s.phaseTactics[format]??={};
 const plan=s.phaseTactics[format][phase]??={};
 const inning=s.active?.innings.at(-1);
 if(inning&&s.active.format===format&&matchPhase(s,inning)===phase&&(plan[kind]??null)!==value)recordMatchDecision(s,phase+' '+kind+': '+(value||'team default'));
 if(value===null)delete plan[kind];
 else plan[kind]=value;
}
export function bowlerAnalysis(inning,pos,player){
 const recent=(inning.log||[]).filter(ball=>ball.bowler===pos).slice(0,18);
 const groups={},concessions={},zones={};
 for(const ball of recent){
  const delivery=deliveryDescription(ball.dl);
  if(delivery)groups[delivery]=(groups[delivery]||0)+1;
  if(ball.label==='4'||ball.label==='6'){
   const length=delivery?.split(' · ')[0]||'Unknown length';
   concessions[length]=(concessions[length]||0)+1;
   const zone=['Straight','Off side','Leg side'][ball.boundaryZone];
   if(zone)zones[zone]=(zones[zone]||0)+1;
  }
 }
 const most=(counts)=>Object.entries(counts).sort((a,b)=>b[1]-a[1])[0];
 return {sample:recent.length,common:most(groups),costly:most(concessions),zone:most(zones),fatigue:Math.round(player.fatigue||0)};
}
export function declarationOutlook(match){
 const inning=match.innings.at(-1),time=sessionOf(match),lead=totalFor(match,inning.bat)-totalFor(match,inning.bowl);
 const wicketTarget=match.innings.length===1?20:match.innings.length===4?0:10;
 const wearIndex=matchBalls(match)/(match.conditions?.pitch==='Dry'?440:540);
 const pitchWear=wearIndex>=3?'Heavy':wearIndex>=1.5?'Moderate':'Light';
 return {time,lead,wicketTarget,pitchWear,ballAge:Math.floor((inning.ball?.age||0)/6),
  wear:inning.ball?.age>=480?'New ball available to the fielding side':inning.ball?.age>=180?'Older ball': 'Relatively fresh ball'};
}
export function effectiveTactics(s,i=s.active?.innings.at(-1)){
 if(!i)return s.tactics;
 const left=i.limit-i.balls,required=i.target&&left>0?(i.target-i.runs)*6/left:0,phase=matchPhase(s,i);
 const aiBat=s.format==='FC'?'Balanced':i.wickets>=7&&left>30?'Defensive':required>8||phase==='Powerplay'||phase==='Death overs'?'Aggressive':'Balanced';
 const managed={...s.tactics,...s.phaseTactics?.[i.format||s.format]?.[phase]};
 const aiBowl=i.wickets>=7?'Attack':phase==='Death overs'?'Contain':phase==='Powerplay'?'Attack':'Balanced';
 return {batting:i.bat===s.team?managed.batting:aiBat,bowling:i.bowl===s.team?managed.bowling:aiBowl,fielding:i.bowl===s.team?managed.fielding:aiBowl==='Attack'?'Attacking':aiBowl==='Contain'?'Defensive':'Balanced'};
}
export function swapXI(s,position,reserve,format=s.viewFormat||s.format||'T20'){if(s.active)throw Error('Finish the current match before changing your XI.');const t=s.teams[s.team],current=teamXI(s,s.team,format);if(!Number.isInteger(position)||position<0||position>10||!Number.isInteger(reserve)||!t.players[reserve]||current.includes(reserve))throw Error('Choose a position and a reserve.');const xi=[...current];xi[position]=reserve;setFormatXI(s,format,xi);}
export function moveXI(s,position,direction,format=s.viewFormat||s.format||'T20'){if(s.active)throw Error('Finish the current match before changing your XI.');const xi=teamXI(s,s.team,format),n=position+direction;if(![-1,1].includes(direction)||!Number.isInteger(position)||!xi[position]&&xi[position]!==0||n<0||n>=xi.length)throw Error('Choose a valid batting position.');[xi[position],xi[n]]=[xi[n],xi[position]];}
function setupWorld(s){s.world??={ratings:Object.fromEntries(Object.keys(FORMATS).map(f=>{const starts=s.teams.map(t=>countryStartingRating(t.name,f)),mean=starts.reduce((a,b)=>a+b,0)/Math.max(1,starts.length);return [f,s.teams.map((t,id)=>({id,rating:starts[id]-mean+1000,played:0,wins:0,draws:0}))]}))};return s.world;}
export function worldRankings(s,format=s.format){if(s.competition!=='world')return [];return [...setupWorld(s).ratings[format]].map(r=>({...r,name:s.teams[r.id].name,short:s.teams[r.id].short})).sort((a,b)=>b.rating-a.rating||b.wins-a.wins||a.id-b.id);}
function rankResult(s,f){if(s.competition!=='world')return;const rows=setupWorld(s).ratings[f.format||s.format],a=rows[f.home],b=rows[f.away],score=f.winner===null?.5:f.winner===a.id?1:0,delta=24*(score-1/(1+10**((b.rating-a.rating)/400)));a.rating+=delta;b.rating-=delta;for(const r of [a,b]){r.played++;r.wins+=f.winner===r.id?1:0;r.draws+=f.winner===null?1:0;}}

export function setBatterBowlingPlan(s,batterId,plan) {
 const match=s.active,inning=match?.innings.at(-1);
 if(!inning||match.result||inning.bowl!==s.team||match.spectator||!match.players[inning.bat].some(p=>p.id===batterId))throw Error('Choose an opposing batter while your team is bowling.');
 if((plan.line&&!DELIVERY_LINES.includes(plan.line))||(plan.length&&!DELIVERY_LENGTHS.includes(plan.length)))throw Error('Choose a valid line and length.');
 match.batterBowlingPlans??={};
 const next={line:plan.line||null,length:plan.length||null};
 const current=match.batterBowlingPlans[batterId];
 if((current?.line??null)!==next.line||(current?.length??null)!==next.length){
  recordMatchDecision(s,'Plan for '+match.players[inning.bat].find(p=>p.id===batterId).name+': '+[next.line,next.length].filter(Boolean).join(', ')+(next.line||next.length?'':'automatic'),{batter:batterId});
 }
 match.batterBowlingPlans[batterId]=next;
}
export function delivery(s,i,bp){const m=s.active,batting=s.teams[i.bat],bowling=s.teams[i.bowl],bat=m.players?.[i.bat]?.[i.striker]||batting.players[(m.lineups?.[i.bat]||batting.xi)[i.striker]],bowl=m.players?.[i.bowl]?.[bp]||bowling.players[(m.lineups?.[i.bowl]||bowling.xi)[bp]];
 const plan=effectiveTactics(s,i),bt=i.bat===s.team&&!m.spectator?(m.batterAggression?.[bat.id]||plan.batting):plan.batting,bw=plan.bowling,ft=plan.fielding,phaseName=matchPhase(s,i);
 const aggression=bt==='Aggressive'?1:bt==='Defensive'?-1:0,attack=bw==='Attack'?1:bw==='Contain'?-1:0,close=ft==='Attacking'?1:ft==='Powerplay' ? .5 : ft==='Defensive'||ft==='Boundary'?-1:0;
 const fp=Math.floor(rng(s)*11),fielder=m.players?.[i.bowl]?.[fp]||bowling.players[(m.lineups?.[i.bowl]||bowling.xi)[fp]],x=rng(s);let e;
 const batterPlan=i.bowl===s.team&&!m.spectator?m.batterBowlingPlans?.[bat.id]:null;
 const matchup=batterPlan?.line?bowlingMatchup(bat,bowl,m.conditions):null;
 const activeBowlingSkill=Math.max(8,bowl.bowl*(1-(bowl.injury?.severity||0))-(bowl.fatigue||0)*.12),lineRoll=rng(s),line=batterPlan?.line||DELIVERY_LINES[Math.floor(lineRoll*4)],lineIndex=DELIVERY_LINES.indexOf(line),lengthRoll=rng(s),length=batterPlan?.length||(lengthRoll<(.1+activeBowlingSkill/1000)?'Yorker':lengthRoll<(.20+activeBowlingSkill/200)?'Good length':lengthRoll<.72?'Full':'Short'),lengthIndex=DELIVERY_LENGTHS.indexOf(length),phaseIndex=phaseName==='Powerplay'?0:phaseName==='Middle overs'?1:phaseName==='Death overs'?2:3,lineEdge=((line==='Off stump'||line==='Top of off') ? .002 : -.001)+(matchup?.line===line?((matchup.turnsAway||matchup.surface) ? .004 : .002):0),lengthEdge=length==='Good length' ? .004 : length==='Yorker' ? .002 : length==='Short' ? -.002 : 0,phaseAttack=phaseName==='Death overs'&&bw==='Attack' ? .006 : phaseName==='Powerplay'&&bw==='Attack' ? .003 : 0,wide=.014+(100-activeBowlingSkill)/7000+(attack===1?.009:0),noBall=.006+(100-activeBowlingSkill)/14000;
 if(x<wide)e={type:'wd'};else if(x<wide+noBall)e={type:'nb',runs:rng(s)<.4?1:0};else if(x<wide+noBall+.012)e={type:rng(s)<.5?'b':'lb',runs:1};else {
 const base=s.format==='FC'?.020:s.format==='ODI'?.034:.057,conditions=m.conditions||{},ball=i.ball||{age:0},fatigueBowl=bowl.fatigue||0,fatigueBat=bat.fatigue||0,bowlSkill=Math.max(8,bowl.bowl*(1-(bowl.injury?.severity||0))-fatigueBowl*.12),batSkill=Math.max(8,bat.bat*(1-(bat.injury?.severity||0))-fatigueBat*.08),ballWear=Math.max(.35,1-ball.age/480),pitchBoost={Green:.012,Balanced:.003,Dry:.008,Slow:.006}[conditions.pitch]||0,weatherBoost={Clear:0,Overcast:.012,Hot:-.005,Humid:.006,Damp:-.008}[conditions.weather]||0;
 const batMental=((bat.confidence||50)-50)*.00012+((bat.composure||50)-50)*.00008+((bat.morale||50)-50)*.0001,bowlMental=((bowl.confidence||50)-50)*.00008+((bowl.tacticalAwareness||50)-50)*.00006+((bowl.morale||50)-50)*.00006,teamBat=(m.players?.[i.bat]||[]).map(p=>p.bat).sort((a,b)=>b-a).slice(0,7).reduce((a,b)=>a+b,0)/7,teamBowl=(m.players?.[i.bowl]||[]).map(p=>p.bowl).sort((a,b)=>b-a).slice(0,5).reduce((a,b)=>a+b,0)/5,oppositionEdge=Math.max(-.012,Math.min(.012,(teamBowl-teamBat)/2500));
 const wicketChance=Math.max(.006,Math.min(.16,base+(bowlSkill-batSkill)/2000+aggression*.017+attack*.012+close*.006+oppositionEdge+bowlMental-batMental+(pitchBoost+weatherBoost)*ballWear+lineEdge+lengthEdge+phaseAttack));
 if(rng(s)<wicketChance&&!i.free){const kind=rng(s);if(kind<.1){if(rng(s)<.25+fielder.field*.006)e={wicket:'run out',fielder:fp};else e={runs:1};}else if(kind<.65){if(rng(s)<Math.min(.98,.22+fielder.field*.007+close*.07))e={wicket:'caught',fielder:fp,commentary:`Caught by ${fielder.name}! Safe hands in the field.`};else e={runs:1,fielder:fp,dropped:true,commentary:`Dropped by ${fielder.name}! One run taken.`};}else e={wicket:'bowled'};}
 else {
 const weights=s.format==='FC'?[.68,.20,.04,.005,.07,.005]:s.format==='ODI'?[.50,.32,.07,.01,.085,.015]:[.40,.32,.10,.01,.13,.04];
 const limited=s.format!=='FC',phase=limited?(phaseName==='Death overs' ? .025 : phaseName==='Powerplay' ? .008 : 0):0,phasePlan=phaseName==='Death overs'?(bw==='Attack' ? .012 : bw==='Contain' ? -.012 : 0):phaseName==='Powerplay'&&bw==='Attack' ? .006 : 0;
 const strategyQuality=Math.max(-.012,Math.min(.012,((bat.tacticalAwareness||50)-(bowl.tacticalAwareness||50))/4000)),oppositionBatEdge=Math.max(-.018,Math.min(.018,(teamBat-teamBowl)/2200));
 const shift=Math.max(-.09,Math.min(.12,(batSkill-bowlSkill)/1600+aggression*.045+attack*.012+close*.015+phase+phasePlan+lineEdge+strategyQuality+oppositionBatEdge+batMental-bowlMental));
 weights[0]-=shift;weights[4]+=shift*.7;weights[5]+=shift*.3;
 const surfaceResistance={Green:.02,Balanced:0,Dry:.01,Slow:.035}[conditions.pitch]||0;weights[0]+=surfaceResistance;weights[4]-=surfaceResistance;
 const outfield=conditions.outfield==='Fast'?.025:conditions.outfield==='Slow'?-.035:0;weights[0]-=outfield;weights[4]+=outfield;
 // Defensive plans reduce boundary attempts; aggression exchanges dots for boundaries.
 const values=[0,1,2,3,4,6],mass=weights.reduce((n,w)=>n+Math.max(.001,w),0),roll=rng(s)*mass;let cumulative=0;
 e={runs:0};for(let n=0;n<weights.length;n++){cumulative+=Math.max(.001,weights[n]);if(roll<cumulative){e.runs=values[n];break;}}
 }
 }
 const fieldSpots=fieldPositions(s,ft,i.bowl===s.team&&!m.spectator);
 if(e.wicket==='caught'||e.wicket==='run out'||e.dropped){const spot=fieldSpots[e.fielder];e.flight={x:spot.x,y:spot.y,lofted:true};}
 else if(e.wicket==='bowled')e.flight={x:50,y:42};
 else if(e.runs!==undefined&&!['wd','nb','b','lb'].includes(e.type)){
  const angle=rng(s)*Math.PI*2,distance=e.runs===6?47:e.runs===4?45:e.runs===3?35:e.runs===2?26:e.runs===1?16:8,target={x:50+Math.cos(angle)*distance,y:50+Math.sin(angle)*distance},fielders=m.players?.[i.bowl]||bowling.players;
  const interception=e.runs===6?null:fieldingInterception(ft,target,fielders,fieldSpots);
  if(interception){const fielderIndex=interception.index,activeFielder=fielders[fielderIndex];e.fielder=fielderIndex;e.flight={x:interception.spot.x,y:interception.spot.y};if(e.runs===4){const saved=activeFielder.field>=75?2:1;e.runs=4-saved;e.saved=saved;e.commentary=`${activeFielder.name} fields it cleanly and saves ${saved} run${saved===1?'':'s'}.`;}else if(e.runs===0)e.commentary=`${activeFielder.name} fields it cleanly. No run.`;}
  else e.flight={...target,lofted:e.runs===6};
 }
 return {...e,bowler:bp,dl:lineIndex*4+lengthIndex,tactics:{batting:bt,bowling:bw,fielding:ft}};
}
export function step(s){const m=s.active;if(!m||m.result)return;delete m.quickPlayPause;const i=m.innings.at(-1);if(s.format==='FC'&&(i.bowl!==s.team||m.autoManageBall)&&i.ball?.age>=480&&i.balls%6===0&&!i.overDeliveries){i.ball.age=0;i.ball.changes++;i.pendingNote='The fielding captain takes the new ball after 80 overs.';}let bp=i.selectedBowler;
 if(bp===undefined){const options=eligibleBowlers(s).sort((a,b)=>i.bowling[a.pos].balls-i.bowling[b.pos].balls||b.player.bowl-a.player.bowl);const opening=i.bowl===s.team&&i.limit!==6&&m.innings.find(entry=>entry.bowl===s.team)===i?m.openingBowlers?.[Math.floor(i.balls/6)]:null;bp=(options.find(option=>option.pos===i.queuedBowler)||(opening&&options.find(option=>option.player.id===opening))||options[0])?.pos;delete i.queuedBowler;if(bp===undefined)throw Error('No eligible bowler.');i.selectedBowler=bp;}
 const priorWickets=i.wickets,priorRuns=i.runs,batterPos=i.striker,e=delivery(s,i,bp);e.bowlingEnd??=i.bowlingEnd||'top';const legal=e.type!=='wd'&&e.type!=='nb';applyBall(i,e);
 if(m.decisions?.length)reviewDelivery(m,i,bp,m.players?.[i.bat]?.[batterPos]?.id,legal,priorRuns,priorWickets);
 if(i.bowl===s.team&&!m.spectator){
  if(e.flight&&['4','6'].includes(i.log[0].label)){
   const offset=e.flight.x-50,hand=cricketTraits(m.players[i.bat][batterPos]).hand;
   i.log[0].boundaryZone=Math.abs(offset)<14?0:(offset>0)===(hand==='Right')?1:2;
  }
  i.bowlingPlanResults??={};
  const result=i.bowlingPlanResults[e.tactics.bowling]??=[0,0];
  result[0]+=Number(legal);
  result[1]+=i.wickets-priorWickets;
 }
 i.overDeliveries=(i.overDeliveries||0)+1;
 if(legal){const bowl=m.players?.[i.bowl]?.[bp],batter=m.players?.[i.bat]?.[batterPos];if(bowl){bowl.fatigue=Math.min(100,(bowl.fatigue||0)+(.42*(m.conditions?.weather==='Hot'?1.35:1)));const risk=Math.max(0,bowl.fatigue-30)*.00007;if(i.balls%6===0&&bowl.fatigue>30&&!bowl.injury?.inMatch&&rng(s)<risk){bowl.injury={type:'side strain',severity:.16,inMatch:true};m.injuries??=[];m.injuries.push({team:i.bowl,id:bowl.id,name:bowl.name,type:'side strain',matches:2});delete i.selectedBowler;if(i.log[0])i.log[0].text+=` ${bowl.name} pulls up with a side strain and cannot bowl again today.`;}}if(batter)batter.fatigue=Math.min(100,(batter.fatigue||0)+.15);if(matchBalls(m)%180===0)for(const squad of Object.values(m.players))for(const p of squad)p.fatigue=Math.max(0,(p.fatigue||0)*.82);}
 if(i.balls%6===0&&e.type!=='wd'&&e.type!=='nb'){i.lastBowler=bp;if(i.bowl===s.team&&!m.spectator){i.lastBowledAt??={};i.lastBowledAt[bp]=i.balls;}delete i.selectedBowler;i.overDeliveries=0;}
 if(s.format==='FC'){
   if(i.done){settleInnings(s);if(m.result)return;}
   if(matchBalls(m)>=(m.days||(m.competition==='world'?5:4))*540){endDraw(s);return;}
   const current=m.innings.at(-1),n=m.innings.length,lead=totalFor(m,current.bat)-totalFor(m,current.bowl);
   const auto=current.bat!==s.team||s.autoDeclare!==false;
   if(auto&&!current.done&&n<4&&((n<3&&(current.balls>=720||current.runs>=450))||(n===3&&lead>=250&&current.balls>=360))){current.declared=true;current.done=true;settleInnings(s);}
 }else if(i.done)settleInnings(s);
}
function endResult(s,winner,result,kind='win'){const m=s.active;m.winner=winner;m.result=result;m.kind=kind;}
function endDraw(s,kind='draw'){const m=s.active,f=s.fixtures[m.fixture];let text=kind==='tie'?'Match tied':'Match drawn';if(f.stage!=='League'){
 const ranks=table(s,f.competition||s.competition,f.format||s.format,f.division).map(t=>t.id);m.advancer=ranks.indexOf(m.home)<ranks.indexOf(m.away)?m.home:m.away;text+=` — ${s.teams[m.advancer].name} advance as higher league seed`;
 }endResult(s,null,text,kind);}
function recoverAtInningsBreak(m){for(const squad of Object.values(m.players||{}))for(const p of squad)p.fatigue=Math.max(0,(p.fatigue||0)*.7);}
export function settleInnings(s){const m=s.active,i=m.innings.at(-1);if(!i.done||m.result)return;recoverAtInningsBreak(m);
 if(s.format==='FC'){
 const n=m.innings.length;
 if(n===1){m.innings.push(newInnings(s,i.bowl,i.bat));return;}
 if(n===2){m.innings.push(newInnings(s,i.bowl,i.bat));return;}
 if(n===3){const lead=totalFor(m,i.bat)-totalFor(m,i.bowl);if(lead<0){endResult(s,i.bowl,`${s.teams[i.bowl].name} win by an innings and ${-lead} runs`);return;}m.innings.push(newInnings(s,i.bowl,i.bat,null,lead+1));return;}
 const difference=totalFor(m,i.bat)-totalFor(m,i.bowl);
 if(difference>0)endResult(s,i.bat,`${s.teams[i.bat].name} win by ${10-i.wickets} wickets`);
 else if(difference<0)endResult(s,i.bowl,`${s.teams[i.bowl].name} win by ${-difference} runs`);
 else endDraw(s,'tie');
 return;
 }
 const group=m.innings.slice(-2);
 if(m.innings.length%2===1)m.innings.push(newInnings(s,i.bowl,i.bat,i.limit,i.runs+1));
 else if(i.runs===group[0].runs&&s.fixtures[m.fixture].stage!=='League'){m.superOver++;m.innings.push(newInnings(s,i.bowl,i.bat,6));}
 else {const first=group[0],winner=i.runs>first.runs?i.bat:i.runs<first.runs?first.bat:null;
 endResult(s,winner,winner===null?'Match tied':`${s.teams[winner].name} win ${winner===i.bat?`by ${(i.limit===6?2:10)-i.wickets} wickets`:`by ${first.runs-i.runs} runs`}${m.superOver?' (Super Over)':''}`,winner===null?'tie':'win');}
}
export function declareInnings(s){const m=s.active,i=m?.innings.at(-1);if(s.format!=='FC'||!i||m.result||i.done||i.bat!==s.team)throw Error('Declare only when your club is batting in a live first-class match.');i.declared=true;i.done=true;settleInnings(s);}
export function nextSession(s){const m=s.active;if(!m||m.result)return;const stop=Math.min((m.days||(m.competition==='world'?5:4))*540,(Math.floor(matchBalls(m)/180)+1)*180);let guard=0;m.autoManageBall=true;try{while(!m.result&&matchBalls(m)<stop&&guard++<3000)step(s);}finally{m.autoManageBall=false;}}
export function finish(s){if(s.active?.toss===null&&s.active?.tossDecision===null)chooseTossCall(s,rng(s)<.5?'heads':'tails');if(s.active?.tossDecision===null)beginTossInnings(s,s.tossPreferences?.[s.active.format||s.format]||(['Green','Slow'].includes(s.active.conditions?.pitch)?'bowl':'bat'));const m=s.active;m.autoManageBall=true;let n=0;while(!m.result&&n++<10000)step(s);m.autoManageBall=false;if(!m.result)throw Error('Match exceeded safety limit');}
export function simulateOtherTeams(s){if(s.active)return s.fixtures[s.active.fixture];const f=s.fixtures.find(f=>!f.result&&f.home!==s.team&&f.away!==s.team&&(s.calendarMode?f.calendarRound===currentRound(s,f.competition||s.competition):f.round===currentRound(s,f.competition||s.competition)));if(!f)return null;startMatch(s,f);finish(s);commit(s);return f;}
export function table(s,competition=s.competition==='combined'?(s.viewCompetition||careerCompetition(s)):careerCompetition(s),format=s.formatMode==='ALL'?(s.viewFormat||'T20'):s.format,division=gradeDivision(s)){const fc=format==='FC',quota=(FORMATS[format]?.overs||0)*6,teams=s.customTournament?s.customTournament.teamIds.map(id=>s.teams[id]):s.competition==='combined'?s.teams.filter(t=>t.competition===competition):s.gradePremier&&division?s.teams.filter(t=>gradeDivision(s,t.id)===division):s.teams;return teams.map(t=>{let p=0,w=0,ties=0,draws=0,rf=0,ra=0,bf=0,ba=0,wf=0,wa=0;
 s.fixtures.filter(f=>f.result&&f.stage==='League'&&(f.competition||s.competition)===competition&&(s.formatMode!=='ALL'||(f.format||'T20')===format)&&(f.home===t.id||f.away===t.id)).forEach(f=>{p++;if(f.winner===t.id)w++;if(f.winner===null){if(f.kind==='draw')draws++;else ties++;}
 regulationInnings(s,f).forEach(i=>{if(i.bat===t.id){rf+=i.runs;bf+=i.wickets===10?quota:i.balls;wf+=i.wickets;}else{ra+=i.runs;ba+=i.wickets===10?quota:i.balls;wa+=i.wickets;}});});
 const quotient=rf===0?0:rf/Math.max(1,wf)/(Math.max(1,ra)/Math.max(1,wa));
 return {...t,p,w,ties,draws,l:p-w-ties-draws,pts:fc?w*16+ties*8+draws*5:w*2+ties,nrr:(bf?rf*6/bf:0)-(ba?ra*6/ba:0),quotient};
 }).sort((a,b)=>b.pts-a.pts||(fc?b.w-a.w||b.quotient-a.quotient:b.nrr-a.nrr)||a.id-b.id);}
export function selectionCalendar(s){
 const upcoming=s.fixtures.filter(f=>!f.result&&[f.home,f.away].includes(s.team));
 const history=[...(s.history||[]).flatMap(h=>h.fixtures||[]),...s.fixtures];
 const recent=history.filter(f=>f.result&&[f.home,f.away].includes(s.team)).slice(-5);
 const squad=s.teams[s.team].players;
 return {
  upcoming,
  workload:squad.map(player=>{
   const appearances=recent.filter(f=>f.innings?.some(i=>i.players?.[s.team]?.some(p=>p.id===player.id))).length;
   return {player,appearances};
  }).sort((a,b)=>Number(!!b.player.injury?.matchesRemaining)-Number(!!a.player.injury?.matchesRemaining)||(b.player.fatigue||0)-(a.player.fatigue||0)||b.appearances-a.appearances)
 };
}
export function toggleRecruitWatch(s,id){
 if(s.active)throw Error('Finish the match before changing your scouting list.');
 const available=s.freeAgents.some(p=>p.id===id)||s.teams.some(t=>t.id!==s.team&&t.players.some(p=>p.id===id&&p.listed));
 if(!available)throw Error('Choose an available recruit.');
 s.recruitWatch??={};
 if(s.recruitWatch[id])delete s.recruitWatch[id];
 else s.recruitWatch[id]=[];
}
export function shortlistRecruit(s,id){
 if(s.active)throw Error('Finish the match before changing the shortlist.');
 s.recruitShortlist??=[];
 if(s.recruitShortlist.includes(id)){
  s.recruitShortlist=s.recruitShortlist.filter(candidate=>candidate!==id);
  return;
 }
 const player=s.freeAgents.find(p=>p.id===id)||s.teams.filter(t=>t.id!==s.team).flatMap(t=>t.players).find(p=>p.id===id&&p.listed);
 if(!player)throw Error('Choose an available recruit.');
 if(!s.recruitWatch?.[id])toggleRecruitWatch(s,id);
 s.recruitShortlist.push(id);
}
function squadRoleNeeds(players){
 return [
  ['Wicketkeeper',players.filter(p=>p.role==='Keeper').length,2],
  ['Bowling option',players.filter(isBowler).length,6],
  ['Specialist batter',players.filter(p=>p.role==='Batter').length,4]
 ].filter(([,count,target])=>count<target);
}
export function recruitCover(player,players){
 const needs=squadRoleNeeds(players);
 const roles=[player.role==='Keeper'?'Wicketkeeper':null,isBowler(player)?'Bowling option':null,player.role==='Batter'?'Specialist batter':null];
 return needs.filter(([role])=>roles.includes(role)).map(([role,count,target])=>role+' cover · '+count+'/'+target);
}
export function scoutingReport(s,player){
 const observations=s.recruitWatch?.[player.id]||[];
 const spread=Math.max(0,12-observations.length*3);
 const ratings=['bat','bowl','field'].map(skill=>{
  const rating=player[skill],center=spread?Math.round(rating/5)*5:rating;
  return spread?`${Math.max(0,center-spread)}–${Math.min(100,center+spread)}`:String(rating);
 });
 return {observations,ratings};
}
function observeRecruits(s,fixture){
 if(!s.recruitWatch)return;
 for(const clubId of [fixture.home,fixture.away]){
  if(clubId===s.team)continue;
  for(const p of s.teams[clubId].players){
   const observations=s.recruitWatch[p.id];
   if(!observations)continue;
   const form=recentForm({...s,history:[],fixtures:[fixture]},clubId,p.id,fixture.format,1)[0];
   if(form){
    observations.unshift({...form,season:s.season,opponent:s.teams[clubId===fixture.home?fixture.away:fixture.home].short});
    observations.length=Math.min(5,observations.length);
   }
  }
 }
}
function selectionReview(s,match){
 const previous=[...(s.history||[]).flatMap(season=>season.fixtures||[]),...s.fixtures.filter(f=>f.id!==match.fixture)]
  .reverse().find(f=>f.result&&f.format===match.format&&[f.home,f.away].includes(s.team));
 const prior=previous?.innings?.find(inning=>inning.players?.[s.team])?.players[s.team];
 if(!prior)return [];
 const priorIds=new Set(prior.map(p=>p.id));
 return match.players[s.team].flatMap((player,pos)=>{
  if(priorIds.has(player.id))return [];
  const runs=match.innings.reduce((sum,i)=>sum+(i.bat===s.team?(i.batting[pos]?.runs||0):0),0);
  const wickets=match.innings.reduce((sum,i)=>sum+(i.bowl===s.team?(i.bowling[pos]?.wickets||0):0),0);
  return [{name:player.name,runs,wickets}];
 });
}
export function matchDecisionReview(s,match){
 const managed=match===s.active&&!match.spectator&&[match.home,match.away].includes(s.team);
 return {selection:managed?selectionReview(s,match):[],decisions:match.decisions||[]};
}
export function injuryOutlook(s){
 const team=s.teams[s.team],recovery=1+physioRecovery(team);
 const {upcoming}=selectionCalendar(s);
 return team.players.flatMap((player,index)=>{
  const remaining=player.injury?.matchesRemaining;
  if(!remaining)return [];
  const missed=upcoming.slice(0,Math.ceil(remaining/recovery));
  const cover=missed.flatMap(f=>{
   const xi=fixtureSelection(s,f).xi;
   if(!xi.includes(index))return [];
   const reserve=reserveOptions(team,xi,index).find(candidate=>candidate.valid&&candidate.sameRole);
   return [{fixture:f.id,reserve:reserve?.player.name}];
  });
  return [{player,missed,cover,returnFixture:upcoming[Math.ceil(remaining/recovery)],matchesToReturn:Math.ceil(remaining/recovery)}];
 });
}
export function successionNeeds(s){
 const team=s.teams[s.team],lineups=careerFormats(s).map(format=>teamXI(s,s.team,format)),xi=new Set(lineups.flat());
 const recruits=[...s.freeAgents,...s.teams.filter(t=>t.id!==s.team).flatMap(t=>t.players.filter(p=>p.listed))];
 return [...xi].flatMap(index=>{
  const player=team.players[index];
  if(!player||player.age<34&&!(player.contract?.expires<=s.season))return [];
  const rank=players=>players.filter(p=>p.role===player.role&&p.id!==player.id)
   .sort((a,b)=>Number(!!a.injury?.matchesRemaining)-Number(!!b.injury?.matchesRemaining)||
    (player.role==='Bowler'?b.bowl-a.bowl:player.role==='All-rounder'?b.bat+b.bowl-a.bat-a.bowl:b.bat-a.bat));
  const prospect=s.academy?.prospect;
  return [{player,youth:prospect?.role===player.role?prospect:null,reserve:rank(team.players.filter((p,i)=>p.age<34&&lineups.some(lineup=>lineup.includes(index)&&!lineup.includes(i))))[0],
   recruit:rank(recruits)[0]}];
 });
}
export function commit(s){const m=s.active;if(!m?.result)return;const f=s.fixtures[m.fixture];m.innings.forEach(i=>{i.lineups=m.lineups;i.players={[i.bat]:m.players[i.bat],[i.bowl]:m.players[i.bowl]};i.log=i.log.slice(0,30);delete i.highlightOverStart;delete i.lastBowledAt;delete i.queuedBowler;});for(const id of [m.home,m.away]){const squad=s.teams[id],xi=m.lineups?.[id]||squad.xi,extraRecovery=id===s.team?physioRecovery(squad):0;for(let n=0;n<squad.players.length;n++){const p=squad.players[n],position=xi.indexOf(n),live=position>=0?m.players?.[id]?.[position]:null;p.fatigue=Math.max(0,Math.round((live?.fatigue??p.fatigue??0)-(position>=0?12:24)));if(p.injury?.matchesRemaining){p.injury.matchesRemaining-=1+extraRecovery;if(p.injury.matchesRemaining<=0)delete p.injury;}}}for(const event of m.injuries||[]){const p=s.teams[event.team]?.players.find(p=>p.id===event.id);if(p)p.injury={type:event.type,matchesRemaining:event.team===s.team?Math.max(1,event.matches-physioRecovery(s.teams[event.team])):event.matches,severity:.16};}Object.assign(f,{result:m.result,winner:m.winner,innings:m.innings,lineups:m.lineups,kind:m.kind,advancer:m.advancer??null,format:m.format||s.format||"T20",toss:m.toss,tossDecision:m.tossDecision,conditions:m.conditions});delete f.plannedXI;if(f.home===s.team||f.away===s.team){
 const review=matchDecisionReview(s,m);
 if(review.selection.length||review.decisions.length)f.decisionReview=review;
 recordPlayerGoalAppearances(s,m);
 }observeRecruits(s,f);rankResult(s,f);s.active=null;advance(s);if(s.formatMode==='ALL'){if(s.calendarMode){const next=nextCalendarFixture(s);if(next){s.format=next.format||'T20';s.viewFormat=s.format;}}else s.format=s.viewFormat||'T20';}}
 function advance(s){if(s.gradePremier){advanceGrade(s);return;}if(s.formatMode==='ALL'){advanceAllFormats(s);return;}const keys=competitionKeys(s);for(const competition of keys){const fixtures=s.fixtures.filter(f=>(f.competition||s.competition)===competition);if(fixtures.some(f=>!f.result))continue;if(s.competition==='combined'&&Number.isInteger(s.champions?.[competition]))continue;const teams=s.customTournament?s.customTournament.teamIds.map(id=>s.teams[id]):s.competition==='combined'?s.teams.filter(t=>t.competition===competition):s.teams,leagueCount=teams.length*(teams.length-1)/2*(s.customTournament?.rounds||1),semiRound=teams.length,add=(home,away,stage,round)=>s.fixtures.push({id:s.fixtures.length,home,away,stage,round,competition});
  if(fixtures.length===leagueCount){const t=table(s,competition);add(t[0].id,t[3].id,'Semi-final',semiRound);add(t[1].id,t[2].id,'Semi-final',semiRound);}
  else if(fixtures.length===leagueCount+2){const semis=fixtures.slice(leagueCount);add(semis[0].advancer??semis[0].winner,semis[1].advancer??semis[1].winner,'Final',semiRound+1);}
  else {const champion=fixtures.at(-1).advancer??fixtures.at(-1).winner;if(s.competition==='combined'){s.champions??={};s.champions[competition]=champion;}else s.champion=champion;}
 }
 if(s.competition==='combined'&&seasonComplete(s))s.champion=s.champions[s.teams[s.team].competition];
}
function advanceAllFormats(s){for(const competition of competitionKeys(s))for(const format of careerFormats(s,competition)){const key=`${competition}:${format}`,fixtures=s.fixtures.filter(f=>(f.competition||s.competition)===competition&&(f.format||'T20')===format);if(fixtures.some(f=>!f.result)||Number.isInteger(s.champions?.[key]))continue;const teams=s.competition==='combined'?s.teams.filter(t=>t.competition===competition):s.teams,leagueCount=teams.length*(teams.length-1)/2,semiRound=teams.length,formatIndex=careerFormats(s,competition).indexOf(format),calendarRound=(round)=>(round-1)*careerFormats(s,competition).length+formatIndex+1,add=(home,away,stage,round)=>s.fixtures.push({id:s.fixtures.length,home,away,stage,round,competition,format,...(s.calendarMode?{calendarRound:calendarRound(round)}:{})});if(fixtures.length===leagueCount){const t=table(s,competition,format);add(t[0].id,t[3].id,'Semi-final',semiRound);add(t[1].id,t[2].id,'Semi-final',semiRound);}else if(fixtures.length===leagueCount+2){const semis=fixtures.slice(leagueCount);add(semis[0].advancer??semis[0].winner,semis[1].advancer??semis[1].winner,'Final',semiRound+1);}else{s.champions??={};s.champions[key]=fixtures.at(-1).advancer??fixtures.at(-1).winner;}}
 if(seasonComplete(s)){const homeCompetition=s.competition==='combined'?s.teams[s.team].competition:s.competition;s.champion=s.champions[`${homeCompetition}:${s.viewFormat||'T20'}`];}}
export function leaders(s,format=null){const rows=new Map();const ensure=(p,team)=>{if(!rows.has(p.id))rows.set(p.id,{...snapshot(p),team,runs:0,balls:0,wickets:0,conceded:0,catches:0,runouts:0,saved:0,drops:0});return rows.get(p.id);};
 for(const t of s.teams)for(const p of t.players)ensure(p,t.short);for(const p of s.freeAgents||[])ensure(p,'Free agent');
 for(const f of s.fixtures.filter(f=>f.result&&(!format||(f.format||s.format)===format)))for(const i of regulationInnings(s,f)){
  for(const side of ['bat','bowl']){const id=i[side],players=i.players?.[id]||(f.lineups?.[id]||s.teams[id].xi).map(n=>s.teams[id].players[n]);
   players.forEach((p,pos)=>{if(!p)return;const row=ensure(p,s.teams[id].short);if(side==='bat'){row.runs+=i.batting[pos].runs;row.balls+=i.batting[pos].balls;}else{row.wickets+=i.bowling[pos].wickets;row.conceded+=i.bowling[pos].runs;for(const k of ['catches','runouts','saved','drops'])row[k]+=i.fielding?.[pos]?.[k]||0;}});
  }
 }return [...rows.values()];}
export function careerLeaders(s,format=null){const rows=new Map(),seasons=[...(s.history||[]),{stats:leaders(s),formatStats:s.formatMode==='ALL'?Object.fromEntries(careerFormats(s).map(f=>[f,leaders(s,f)])):undefined,format:s.format}];for(const season of seasons){const stats=format?(season.formatStats?.[format]||(season.format===format?season.stats:[])):season.stats;for(const p of stats){if(!rows.has(p.id))rows.set(p.id,{...p,runs:0,balls:0,wickets:0,conceded:0,catches:0,runouts:0,saved:0,drops:0});const row=rows.get(p.id);row.team=p.team;for(const k of ['runs','balls','wickets','conceded','catches','runouts','saved','drops'])row[k]+=p[k]||0;}}return [...rows.values()];}
export function playerCareerProfile(s,teamId,playerId,format=null){const fixtures=[...(s.history||[]).flatMap(h=>h.fixtures||[]),...(s.fixtures||[])],played=new Set();let battingInnings=0,runs=0,balls=0,outs=0,fours=0,sixes=0,wickets=0,conceded=0,bowlBalls=0,catches=0,runouts=0;for(const f of fixtures){if(!f.result||(format&&(f.format||s.format||'T20')!==format))continue;for(const i of f.innings||[]){const batPlayers=i.players?.[i.bat]||[],bowlPlayers=i.players?.[i.bowl]||[],batPos=batPlayers.findIndex(p=>p?.id===playerId),bowlPos=bowlPlayers.findIndex(p=>p?.id===playerId);if(batPos>=0){played.add(f);battingInnings++;const b=i.batting?.[batPos]||{};runs+=b.runs||0;balls+=b.balls||0;fours+=b.fours||0;sixes+=b.sixes||0;if(b.out)outs++;}if(bowlPos>=0){played.add(f);const b=i.bowling?.[bowlPos]||{};wickets+=b.wickets||0;conceded+=b.runs||0;bowlBalls+=b.balls||0;}if(i.fielding&&bowlPos>=0){const pos=bowlPos,frow=i.fielding[pos];if(frow){catches+=frow.catches||0;runouts+=frow.runouts||0;}}}}return {matches:played.size,innings:battingInnings,runs,balls,outs,fours,sixes,battingAverage:outs?runs/outs:null,strikeRate:balls?100*runs/balls:null,wickets,conceded,bowlingBalls:bowlBalls,bowlingAverage:wickets?conceded/wickets:null,economy:bowlBalls?6*conceded/bowlBalls:null,catches,runouts,recentForm:recentForm(s,teamId,playerId,format||s.format||'T20',5)};}
export function seasonAwards(stats=[]){const eligible=stats.filter(p=>p.runs||p.wickets||p.catches||p.runouts);const maxBy=(key,score)=>[...eligible].sort((a,b)=>score(b)-score(a)||a.name.localeCompare(b.name))[0]||null;return {playerOfSeason:maxBy('all',p=>p.runs+20*p.wickets+8*(p.catches+p.runouts)),leadingRunScorer:maxBy('runs',p=>p.runs),leadingWicketTaker:maxBy('wickets',p=>p.wickets),bestAllRounder:maxBy('allrounder',p=>2*Math.min(p.runs/20,p.wickets*2)+.25*Math.max(p.runs/20,p.wickets*2))};}
export function careerAchievements(s){
 const history=s.history||[],allFixtures=[...history.flatMap((season,index)=>(season.fixtures||[]).map(f=>({...f,_season:season.season||index+1}))),...(s.fixtures||[]).map(f=>({...f,_season:s.season||history.length+1}))];
 const played=allFixtures.filter(f=>f.result&&(f.home===s.team||f.away===s.team)).sort((a,b)=>(a._season-b._season)||((a.calendarRound??a.round??a.id)-(b.calendarRound??b.round??b.id))||a.id-b.id);
 const wins=played.filter(f=>f.winner===s.team).length;let streak=0,bestStreak=0;for(const f of played){if(f.winner===s.team){streak++;bestStreak=Math.max(bestStreak,streak);}else streak=0;}
 const innings=allFixtures.filter(f=>f.result).flatMap(f=>f.innings||[]),centuries=innings.filter(i=>i.bat===s.team).flatMap(i=>i.batting||[]).filter(b=>b.runs>=100).length,fiveFors=innings.filter(i=>i.bowl===s.team).flatMap(i=>i.bowling||[]).filter(b=>b.wickets>=5).length;
 const finals=played.filter(f=>f.stage==='Final').length,teamRuns=innings.filter(i=>i.bat===s.team).reduce((n,i)=>n+(i.runs||0),0),teamWickets=innings.filter(i=>i.bowl===s.team).reduce((n,i)=>n+(i.wickets||0),0);
 const hasTitle=value=>typeof value==='number'?value===s.team:!!value&&Object.values(value).includes(s.team),titleSeasons=history.filter(h=>hasTitle(h.champion)||hasTitle(h.champions)).length+(hasTitle(s.champion)||hasTitle(s.champions)?1:0),squadSize=s.teams?.[s.team]?.players?.length||0;
 const items=[
  ['debut','Debut Day','Complete your first match.','Play a match to make your mark.',played.length,1,10],
  ['first-win','First Victory','Win your first match.','Every dynasty starts with a win.',wins,1,10],
  ['winning-run','Winning Run','Win three matches in a row.','Keep the momentum rolling.',bestStreak,3,20],
  ['ten-wins','Ten Wins','Win ten career matches.','A strong record across seasons.',wins,10,25],
  ['century','Century Maker','Score an individual century.','One of your batters reaches 100 runs in an innings.',centuries,1,20],
  ['five-for','Five-wicket Club','Take five wickets in an innings.','One of your bowlers claims a five-for.',fiveFors,1,20],
  ['finalist','Finals Day','Reach a completed final.','Your team takes the field in a final.',finals,1,15],
  ['champion','Champion','Win a competition title.','Lift your first trophy.',titleSeasons,1,30],
  ['run-machine','Run Machine','Score 1,000 team runs.','Your batting unit passes four figures.',teamRuns,1000,20],
  ['bowling-unit','Bowling Unit','Take 100 team wickets.','Your bowlers collect 100 wickets.',teamWickets,100,20],
  ['squad-builder','Squad Builder','Build a 20-player squad.','Fill every squad place.',squadSize,20,15],
  ['dynasty','Dynasty Builder','Complete three seasons.','Keep your career moving year after year.',history.length,3,30]
 ];
 return items.map(([id,name,category,description,progress,target,points])=>({id,name,category,description,progress:Math.min(progress,target),total:progress,target,points,unlocked:progress>=target}));
}
export function seasonMilestones(s,stats){const prior=new Map();for(const h of s.history||[])for(const p of h.stats||[]){const row=prior.get(p.id)||{runs:0,wickets:0};row.runs+=p.runs||0;row.wickets+=p.wickets||0;prior.set(p.id,row);}const out=[];for(const p of stats){const old=prior.get(p.id)||{runs:0,wickets:0};for(const [key,marks,label] of [['runs',[500,1000,2000,5000],'career runs'],['wickets',[25,50,100,200],'career wickets']])for(const mark of marks)if(old[key]<mark&&p[key]>=mark)out.push({id:p.id,name:p.name,mark,kind:label});}return out;}
function gradeClubStrength(team){
 const {bat,bowl,field}=teamRatings(team);
 return bat+bowl+field;
}
export function gradeDivision(s,teamId=s.team){
 if(!s.gradePremier)return null;
 return s.gradePremier.includes(teamId)?'Premier':'Division 2';
}
const seasonMonths=['Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar','Apr','May','Jun','Jul'];
function calendarMonth(round,slot,formatCount,roundCount){
 const weeksPerMonth=Math.ceil(roundCount*formatCount/seasonMonths.length);
 return seasonMonths[Math.min(seasonMonths.length-1,Math.floor(((round-1)*formatCount+slot)/weeksPerMonth))];
}
function gradeFixtures(s,season){
 const formats=careerFormats(s),fixtures=[];
 for(const [index,format] of formats.entries()){
  for(const division of ['Premier','Division 2']){
   const teams=s.teams.filter(t=>gradeDivision(s,t.id)===division);
   for(const fixture of makeFixtures(season,teams.length)){
    fixtures.push({...fixture,division,competition:'grade',format,home:teams[fixture.home].id,away:teams[fixture.away].id,...(s.calendarMode?{calendarRound:(fixture.round-1)*formats.length+index+1,calendarMonth:calendarMonth(fixture.round,index,formats.length,teams.length)}:{})});
   }
  }
 }
 if(s.calendarMode)fixtures.sort((a,b)=>a.calendarRound-b.calendarRound);
 else if(formats.length===1)fixtures.sort((a,b)=>a.round-b.round);
 fixtures.forEach((fixture,id)=>fixture.id=id);
 return fixtures;
}
function advanceGrade(s){
 const formats=careerFormats(s);
 for(const [index,format] of formats.entries()){
  const fixtures=s.fixtures.filter(f=>f.format===format);
  if(fixtures.some(f=>!f.result))continue;
  const add=(home,away,division,stage,round)=>s.fixtures.push({id:s.fixtures.length,home,away,division,stage,round,competition:'grade',format,...(s.calendarMode?{calendarRound:(round-1)*formats.length+index+1}:{})});
  for(const division of ['Premier','Division 2']){
   const matches=fixtures.filter(f=>f.division===division);
   const semis=matches.filter(f=>f.stage==='Semi-final'),final=matches.find(f=>f.stage==='Final');
   if(!semis.length){
    const standings=table(s,'grade',format,division);
    add(standings[0].id,standings[3].id,division,'Semi-final',6);
    add(standings[1].id,standings[2].id,division,'Semi-final',6);
   }else if(!final){
    add(semis[0].advancer??semis[0].winner,semis[1].advancer??semis[1].winner,division,'Final',7);
   }
  }
  const managedFinal=fixtures.find(f=>f.division===gradeDivision(s)&&f.stage==='Final');
  if(!managedFinal)continue;
  const champion=managedFinal.advancer??managedFinal.winner;
  if(s.formatMode==='ALL')s.champions[`grade:${format}`]=champion;
  else s.champion=champion;
 }
 if(s.formatMode==='ALL'&&seasonComplete(s))s.champion=s.champions[`grade:${s.viewFormat||'T20'}`];
}
export function gradeRace(s){
 const division=gradeDivision(s);
 if(!division)return null;
 const formats=careerFormats(s),byTeam=new Map(),formatRaces=[];
 for(const format of formats){
  const remaining=s.fixtures.filter(f=>!f.result&&f.stage==='League'&&f.division===division&&f.format===format);
  const standings=table(s,'grade',format,division),winPoints=format==='FC'?16:2;
  const own=standings.find(t=>t.id===s.team),target=division==='Division 2'?standings[0]:standings.at(-2);
  const games=remaining.filter(f=>f.home===s.team||f.away===s.team).length;
  formatRaces.push({format,games,position:standings.indexOf(own)+1,points:own.pts,target:target.name,gap:target.pts-own.pts,winPoints});
  for(const [position,team] of standings.entries()){
   const games=remaining.filter(f=>f.home===team.id||f.away===team.id).length;
   const max=team.pts+games*winPoints;
   const best=standings.filter(r=>r.id!==team.id&&r.pts>max).length;
   const worst=standings.filter(r=>r.id!==team.id&&r.pts+remaining.filter(f=>f.home===r.id||f.away===r.id).length*winPoints>=team.pts).length;
   const line=byTeam.get(team.id)||{id:team.id,name:team.name,rank:0,best:0,worst:0,games:0};
   line.rank+=position;
   line.best+=remaining.length?best:position;
   line.worst+=remaining.length?worst:position;
   line.games+=games;
   byTeam.set(team.id,line);
  }
 }
 const own=byTeam.get(s.team),rivals=[...byTeam.values()].filter(r=>r.id!==s.team);
 const target=division==='Division 2'?'Promotion':'Safety';
 const outranks=(a,b)=>a.rank<b.rank||a.rank===b.rank&&a.id<b.id;
 const clinched=target==='Promotion'?rivals.every(r=>outranks({...own,rank:own.worst},{...r,rank:r.best})):rivals.some(r=>outranks({...own,rank:own.worst},{...r,rank:r.best}));
 const possible=target==='Promotion'?rivals.every(r=>outranks({...own,rank:own.best},{...r,rank:r.worst})):rivals.some(r=>outranks({...own,rank:own.best},{...r,rank:r.worst}));
 return {target,own,formatRaces,rivals:rivals.sort((a,b)=>a.rank-b.rank||a.id-b.id),clinched,possible};
}
function gradeSeasonReview(s,summary){
 const formats=careerFormats(s),rank=division=>s.teams.filter(t=>!division||gradeDivision(s,t.id)===division).map(t=>{
  const rankings=formats.map(format=>table(s,'grade',format,division).findIndex(row=>row.id===t.id));
  return {id:t.id,name:t.name,rank:rankings.reduce((sum,position)=>sum+position,0)};
 }).sort((a,b)=>a.rank-b.rank||a.id-b.id);
 if(!s.gradePremier){
  s.gradePremier=rank(null).slice(0,5).map(t=>t.id);
  return;
 }
 const promoted=rank('Division 2')[0],relegated=rank('Premier').at(-1);
 summary.gradeMovement={division:gradeDivision(s),promoted:promoted.name,relegated:relegated.name};
 s.gradePremier=s.gradePremier.map(id=>id===relegated.id?promoted.id:id);
}
function seasonFixtures(s,season){if(s.gradePremier)return gradeFixtures(s,season);if(s.customTournament){const ids=s.customTournament.teamIds,n=ids.length,base=makeFixtures(season,n),fixtures=[];for(let leg=0;leg<s.customTournament.rounds;leg++)for(const f of base)fixtures.push({...f,id:fixtures.length,round:f.round+leg*(n-1),home:ids[leg%2?f.away:f.home],away:ids[leg%2?f.home:f.away],competition:s.competition,format:s.customTournament.format});return fixtures;}const result=[];let offset=0;for(const key of competitionKeys(s)){const teams=s.competition==='combined'?s.teams.filter(t=>t.competition===key):s.teams,base=teams[0].id,formats=careerFormats(s,key);for(let formatIndex=0;formatIndex<formats.length;formatIndex++){const format=formats[formatIndex];result.push(...makeFixtures(season,teams.length).map(f=>({...f,id:f.id+offset,home:f.home+base,away:f.away+base,competition:key,...(s.formatMode==='ALL'?{format}:{}),...(s.calendarMode?{calendarRound:(f.round-1)*formats.length+formatIndex+1,calendarMonth:calendarMonth(f.round,formatIndex,formats.length,teams.length-1),...(key==='world'?{tournament:format==='FC'?'World Test Championship':format==='ODI'?'Cricket World Cup':'T20 World Cup'}:{})}:{})})));offset=result.length;}}if(s.calendarMode){result.sort((a,b)=>a.competition.localeCompare(b.competition)||a.calendarRound-b.calendarRound);result.forEach((f,id)=>f.id=id);}return result;}
export const PLAYER_GOALS={
 regular:'Play in at least half the club’s matches',
 bat:'Improve batting by 2',
 bowl:'Improve bowling by 2',
 field:'Improve fielding by 2',
 workload:'Finish at least 75% of appearances below 60% fatigue'
};
export function setPlayerGoal(s,id,kind){
 const player=s.teams[s.team].players.find(p=>p.id===id);
 if(s.active||s.phase!=='Pre-season'||!player)throw Error('Set goals for your squad during pre-season.');
 if(kind!==null&&!Object.hasOwn(PLAYER_GOALS,kind))throw Error('Choose a player goal.');
 if(kind&&DEVELOPMENT_FOCUSES.includes(kind)&&player.potential[kind]-player[kind]<2)throw Error('This player is too close to their potential for that goal.');
 s.playerGoals??={};
 if(kind===null)delete s.playerGoals[id];
 else s.playerGoals[id]={name:player.name,kind,baseline:player[kind]??0,appearances:0,manageable:0};
}
function recordPlayerGoalAppearances(s,match){
 if(!s.playerGoals)return;
 for(const player of match.players?.[s.team]||[]){
  const goal=s.playerGoals[player.id];
  if(!goal)continue;
  goal.appearances++;
  if((player.fatigue||0)<60)goal.manageable++;
 }
}
export function playerGoalProgress(s,completed=null){
 const matches=completed??s.fixtures.filter(f=>f.result&&[f.home,f.away].includes(s.team)).length;
 return Object.entries(s.playerGoals||{}).map(([id,goal])=>{
  const player=s.teams[s.team].players.find(p=>p.id===id);
  let progress,target;
  if(goal.kind==='regular'){progress=goal.appearances;target=Math.max(1,Math.ceil(matches/2));}
  else if(goal.kind==='workload'){progress=goal.manageable;target=Math.max(1,Math.ceil(goal.appearances*.75));}
  else{progress=player?player[goal.kind]-goal.baseline:0;target=2;}
  return {id,name:goal.name,label:PLAYER_GOALS[goal.kind],progress,target,complete:progress>=target,available:!!player};
 });
}
export function seasonSquadReview(s){
 const fixtures=s.fixtures.filter(f=>f.result&&[f.home,f.away].includes(s.team));
 const team=s.teams[s.team],baseline=s.objectives?.developmentStart||{};
 const players=team.players.map(p=>{
  const appearances=fixtures.filter(f=>f.innings?.some(i=>i.players?.[s.team]?.some(player=>player.id===p.id))).length;
  const before=baseline[p.id];
  const improvement=before?['bat','bowl','field'].reduce((gain,skill)=>gain+Math.max(0,p[skill]-before[skill]),0):0;
  return {id:p.id,name:p.name,role:p.role,appearances,improvement};
 });
 const underContract=team.players.filter(p=>p.contract?.expires>s.season);
 const gaps=squadRoleNeeds(underContract);
 return {matches:fixtures.length,players,gaps};
}
export function nextSeason(s){if(s.active||!seasonComplete(s)||s.fixtures.some(f=>!f.result))throw Error('Complete every format final before starting the next season.');
 if(s.competition==='state'){s.coachingPath??={stateSeasons:0,titles:0,internationalRole:false};s.coachingPath.stateSeasons++;if(s.champion===s.team||Object.values(s.champions||{}).includes(s.team))s.coachingPath.titles++;if(s.coachingPath.titles>=1&&s.coachingPath.stateSeasons>=2)s.coachingPath.internationalRole=true;}if(s.competition==='combined'&&!seasonComplete(s))throw Error('Finish every included domestic competition before continuing.');const summary={season:s.season,format:s.formatMode==='ALL'?'ALL':s.format,...(s.formatMode==='ALL'?{formatMode:'ALL'}:{}),champion:s.competition==='combined'||s.formatMode==='ALL'?{...s.champions}:s.champion,table:s.competition==='combined'?competitionKeys(s).map(key=>({competition:key,rows:table(s,key).map(({id,name,short,p,w,l,ties,draws,pts,nrr,quotient})=>({id,name,short,p,w,l,ties,draws,pts,nrr,quotient}))})):table(s).map(({id,name,short,p,w,l,ties,draws,pts,nrr,quotient})=>({id,name,short,p,w,l,ties,draws,pts,nrr,quotient})),...(s.formatMode==='ALL'?{formatTables:competitionKeys(s).flatMap(c=>careerFormats(s,c).map(format=>({competition:c,format,rows:table(s,c,format).map(({id,name,short,p,w,l,ties,draws,pts,nrr,quotient})=>({id,name,short,p,w,l,ties,draws,pts,nrr,quotient}))})))}:{}),stats:leaders(s),...(s.formatMode==='ALL'?{formatStats:Object.fromEntries(careerFormats(s).map(format=>[format,leaders(s,format)]))}:{}),fixtures:JSON.parse(JSON.stringify(s.fixtures))};
 for(const f of summary.fixtures)for(const i of f.innings)i.log=[];
 summary.awards=seasonAwards(summary.stats);summary.milestones=seasonMilestones(s,summary.stats);if(s.competition!=='world'){const comp=s.teams[s.team]?.competition||s.competition,format=s.formatMode==='ALL'?(s.viewFormat||'T20'):s.format;settleClubSeason(s,summary,table(s,comp,format));}const retirements=developSeason(s,summary.stats);summary.retirements=retirements;summary.squadReview=seasonSquadReview(s);if(s.playerGoals){summary.playerGoals=playerGoalProgress(s,summary.squadReview.matches);delete s.playerGoals;}reviewObjectives(s,summary);if(s.competition==='grade')gradeSeasonReview(s,summary);s.history.push(summary);s.season++;if(s.competition==='world')expandWorldTeams(s);s.champion=null;if(s.competition==='combined'||s.formatMode==='ALL')s.champions={};else delete s.champions;s.round=1;s.phase='Pre-season';s.fixtures=seasonFixtures(s,s.season);if(s.calendarMode){const next=nextCalendarFixture(s);if(next){s.format=next.format||'T20';s.viewFormat=s.format;}}if(s.competition==='world'){for(const t of s.teams)for(const p of t.players)p.contract.expires=s.season+2;s.phase='Season';startObjectives(s);}else expireContracts(s);
 for(const t of s.teams)if(t.id!==s.team)for(const p of t.players)p.listed=!t.xi.some(n=>t.players[n].id===p.id);
}
export function encode(s){s.version=9;setupDevelopment(s);alignLegacyRatings(s);if(s.formatMode==='ALL')initializeFormatSquads(s);return JSON.stringify({format:'cricket-empire',version:9,career:s});}
export function decode(raw){const x=JSON.parse(raw),s=x.career;if(s)s.competition??=s.teams?.length===10?'sydney':'empire';const fail=()=>{throw Error('This save is incompatible or damaged.');};
 if(x.format!=='cricket-empire'||![1,2,3,4,5,6,7,8,9].includes(x.version)||![1,2,3,4,5,6,7,8,9].includes(s?.version)||!COMPETITIONS[s.competition]||s.teams?.length!==COMPETITIONS[s.competition].teams.length&&!(s.competition==='world'&&s.teams?.length===10)||!Array.isArray(s.fixtures)||!Number.isInteger(s.seed)||!Number.isInteger(s.team)||s.team<0||s.team>=s.teams.length)fail();
  if(s.competition==='combined'){s.competitions??=['sydney','empire','franchise'];s.champions??={};if(JSON.stringify(s.competitions)!==JSON.stringify(['sydney','empire','franchise'])||s.teams.some(t=>!s.competitions.includes(t.competition))||s.teams.some(t=>t.competition==='franchise'&&s.format!=='T20'&&s.formatMode!=='ALL'))fail();}else{for(const t of s.teams)t.competition??=s.competition;}
 for(const t of s.teams){if(!Array.isArray(t.players)||t.players.length>20||![0,11].includes(t.xi?.length)||new Set(t.xi).size!==t.xi.length||t.xi.some(n=>!Number.isInteger(n)||n<0||n>=t.players.length)||t.players.some(p=>!['bat','bowl','field'].every(k=>Number.isFinite(p[k])&&p[k]>=0&&p[k]<=100)))fail();}
  if(s.gradePremier&&(s.competition!=='grade'||!Array.isArray(s.gradePremier)||new Set(s.gradePremier).size!==5||s.gradePremier.length!==5||s.gradePremier.some(id=>!Number.isInteger(id)||!s.teams[id])))fail();
  s.version=9;setupManagement(s);setupDevelopment(s);alignLegacyRatings(s);alignLegacyCountryRatings(s);s.format??='T20';if(s.customTournament&&(!['sydney','empire'].includes(s.competition)||!FORMATS[s.customTournament.format]||!Array.isArray(s.customTournament.teamIds)||s.customTournament.teamIds.length<4||s.customTournament.teamIds.length>10||s.customTournament.teamIds.length%2||new Set(s.customTournament.teamIds).size!==s.customTournament.teamIds.length||s.customTournament.teamIds.some(id=>!Number.isInteger(id)||id<0||id>=s.teams.length)||!s.customTournament.teamIds.includes(s.team)||![1,2].includes(s.customTournament.rounds)))fail();if(!FORMATS[s.format]||(s.competition==='combined'&&s.format!=='T20'&&s.formatMode!=='ALL')||s.formatMode!==undefined&&s.formatMode!=='ALL'||s.formatMode==='ALL'&&(!FORMATS[s.viewFormat]||s.competition==='franchise'))fail();if(s.formatMode==='ALL')for(const f of s.fixtures)if(!FORMATS[f.format]||s.competition==='combined'&&f.competition==='franchise'&&f.format!=='T20')fail();if(s.calendarMode&&(s.formatMode!=='ALL'||s.fixtures.some(f=>!Number.isInteger(f.calendarRound)||f.calendarRound<1)))fail();if(s.formatMode==='ALL')initializeFormatSquads(s);setupAuctionState(s);s.autoDeclare??=true;s.tactics??={batting:'Balanced',bowling:'Balanced',fielding:'Balanced'};for(const k of Object.keys(TACTICS))if(!TACTICS[k].includes(s.tactics[k]))fail();
 if(!Number.isSafeInteger(s.season)||s.season<1||!Array.isArray(s.history)||!Array.isArray(s.freeAgents)||!Array.isArray(s.transactions)||!['Season','Pre-season'].includes(s.phase))fail();
 if(s.competition==='franchise'){
  const a=s.auction,c=a?.current;
  const badBase=!a||a.purse!==100||!Array.isArray(a.budgets)||a.budgets.length!==s.teams.length||a.budgets.some(n=>!Number.isInteger(n)||n<0||n>100)||!Array.isArray(a.remaining)||!Array.isArray(a.sold)||typeof a.complete!=='boolean';
  const badProgress=a?.complete?!!(a.remaining?.length||c!==null):s.phase!=='Pre-season'||!c||c.playerId!==a.remaining?.[0]||!Number.isInteger(c.round)||c.round<1||c.round>3||!Number.isInteger(c.highestBid)||c.highestBid<0||c.highestBid>100||!(c.highestTeam===null||Number.isInteger(c.highestTeam)&&c.highestTeam>=0&&c.highestTeam<s.teams.length)||!Array.isArray(c.history);
  if(s.format!=='T20'||badBase||badProgress||a.remaining.some(id=>!s.freeAgents.some(p=>p.id===id))||new Set(a.remaining).size!==a.remaining.length||a.sold.length+a.remaining.length!==120)fail();
 }
 const allPlayers=[...s.teams.flatMap(t=>t.players),...s.freeAgents];if(new Set(allPlayers.map(p=>p.id)).size!==allPlayers.length||allPlayers.some(p=>typeof p.id!=='string'))fail();
 for(const t of s.teams)if(t.players.some(p=>!Number.isSafeInteger(p.contract?.expires)||p.contract.expires<s.season||!['Rookie','Full'].includes(p.contract?.type)||!Number.isSafeInteger(p.contract?.signedSeason)||p.contract.signedSeason<1||!Number.isInteger(p.age)||p.age<14||p.age>60||!p.potential||['bat','bowl','field'].some(k=>!Number.isInteger(p.potential[k])||p.potential[k]<p[k]||p.potential[k]>100)))fail();if(!Number.isInteger(s.academy.level)||s.academy.level<1||s.academy.level>5||!Number.isInteger(s.academy.tokens)||s.academy.tokens<0||Object.keys(s.academy.training).length>s.academy.level||Object.entries(s.academy.training).some(([id,k])=>!s.teams[s.team].players.some(p=>p.id===id)||!DEVELOPMENT_FOCUSES.includes(k)))fail();
 if(s.active){s.active.days??=s.active.format==='FC'?(s.competition==='world'?5:4):null;s.active.competition??=s.competition;s.active.lineups??=matchLineups(s,[s.active.home,s.active.away],s.active.format||s.format);s.active.players??=matchPlayers(s,s.active.lineups,[s.active.home,s.active.away]);if(s.active.tossDecision===undefined)s.active.tossDecision='bat';s.active.conditions??={pitch:'Balanced',weather:'Clear',outfield:'Standard',venue:'neutral'};s.active.injuries??=[];for(const squad of Object.values(s.active.players))for(const p of squad){p.fatigue??=0;if(p.injury)p.injury={...p.injury};}const pendingToss=s.active.toss===null&&s.active.tossDecision===null&&s.active.innings?.length===0||s.active.tossDecision===null&&s.active.toss===s.team&&s.active.innings?.length===0;const i=s.active.innings?.at(-1);if(!pendingToss&&(!i||i.batting?.length!==11||i.bowling?.length!==11))fail();if(i){i.bowlingEnd??='top';i.ball??={type:s.active.format==='FC'?'red':'white',age:i.balls||0,changes:0};}
 // A v0.1 mid-over save continues with its original rotating bowler.
 if(x.version===1&&i){if(i.balls%6||i.log?.[0]?.label?.includes('wd')||i.free){i.selectedBowler=6+Math.floor(i.balls/6)%5;i.overDeliveries=1;}if(i.balls>=6)i.lastBowler=6+(Math.floor(i.balls/6)-1)%5;}}
 for(const f of [...s.fixtures,...s.history.flatMap(h=>h.fixtures)])for(const i of f.innings||[]){i.players??=matchPlayers(s,f.lineups||i.lineups,[i.bat,i.bowl]);i.players={[i.bat]:i.players[i.bat],[i.bowl]:i.players[i.bowl]};if(Array.isArray(i.log))i.log=i.log.slice(0,30);}
 if(s.competition==='world'){setupWorld(s);for(const f of Object.keys(FORMATS)){const rows=s.world.ratings?.[f];if(!Array.isArray(rows)||rows.length!==s.teams.length||rows.some((r,n)=>r.id!==n||!Number.isFinite(r.rating)||r.rating<0||!Number.isInteger(r.played)||r.played<0))fail();}}if(x.version<9){if(s.phase==='Season')startObjectives(s);else delete s.objectives;}else if(s.phase==='Season'&&(!s.objectives||s.objectives.season!==s.season||!s.objectives.winsAtStart))startObjectives(s);
 enforceSquadTrainingLimit(s);
 return s;
}



