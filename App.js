import React,{useEffect,useRef,useState} from 'react';
import {SafeAreaView,ScrollView,View,Text as NativeText,Pressable,StyleSheet,TextInput as NativeTextInput,Switch,useWindowDimensions,ImageBackground,Image,Animated,LayoutAnimation} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as E from './engine.mjs';
import {nextFieldPreset} from './field-placements.mjs';
import {newArcadeMatch} from './arcade.mjs';
import CareerStorage from './career-store';
const APP_FONT='Bebas Neue';
function Text({style,...props}){return <NativeText {...props} style={[style,{fontFamily:APP_FONT}]}/>;}
function TextInput({style,...props}){return <NativeTextInput {...props} style={[style,{fontFamily:APP_FONT}]}/>;}
const KEY='cricket-empire-v01';
function StartupLogos({opacity}){
 const logoStyle={width:156,height:156};
 return <SafeAreaView style={{flex:1,backgroundColor:'#FDF7EC',alignItems:'center',justifyContent:'center'}}>
   <Animated.View style={{opacity,alignItems:'center'}}>
     <Image source={require('./assets/bluegum-interactive.png')} resizeMode="contain" style={logoStyle} accessibilityLabel="Bluegum Interactive"/>
     <Image source={require('./assets/cricket-empire-logo.png')} resizeMode="contain" style={logoStyle} accessibilityLabel="Cricket Empire"/>
   </Animated.View>
 </SafeAreaView>;
}
function deliveryMoment(log){if(!log)return null;const label=String(log.label||''),text=String(log.text||''),kind=label==='W'||/wicket|caught by|run out/i.test(text)?'WICKET':label==='6'?'SIX!':label==='4'?'FOUR':/wd|nb|b$|lb$/i.test(label)?'EXTRA':Number(label)>0?`${label} RUN${label==='1'?'':'S'}`:'DOT BALL',color=kind==='WICKET'?'#E0A28E':kind==='SIX!'||kind==='FOUR'?'#E8D15D':kind==='EXTRA'?'#C8D5ED':'#E6ECE8';if(log.flight)return {kind,color,x:(log.flight.x-50)*3,y:(log.flight.y-50)*2.2,flight:log.flight};return {kind,color,x:kind==='FOUR'?-112:kind==='SIX!'?22:kind==='WICKET'?-42:kind==='EXTRA'?0:68,y:kind==='SIX!'?-86:kind==='WICKET'?-70:kind==='EXTRA'?-48:kind==='DOT BALL'?-38:-48};}
function AppScreen(){
 const [startupReady,setStartupReady]=useState(false),[logosShown,setLogosShown]=useState(false),[inningChoice,setInningChoice]=useState(null);
 const startupOpacity=useRef(new Animated.Value(0)).current;
 useEffect(()=>{
   const animation=Animated.timing(startupOpacity,{toValue:1,duration:850,useNativeDriver:true});
   animation.start(({finished})=>{if(finished)setLogosShown(true);});
   return ()=>animation.stop();
 },[startupOpacity]);
const [replacement,setReplacement]=useState(null),[showXIComparison,setShowXIComparison]=useState(false),[goalPlayerId,setGoalPlayerId]=useState(null);const [futureFixtureCount,setFutureFixtureCount]=useState(6);const [setupPanel,setSetupPanel]=useState(null),[compareIds,setCompareIds]=useState([]),[phaseChoice,setPhaseChoice]=useState('Powerplay');const [trainingPlayer,setTrainingPlayer]=useState(null);const [selectionDraft,setSelectionDraft]=useState(null),[openingSlot,setOpeningSlot]=useState(null);const [highlightFilter,setHighlightFilter]=useState('All');const [recruitWage,setRecruitWage]=useState('');const [editFielder,setEditFielder]=useState(null);const [career,setCareer]=useState(null),[saved,setSaved]=useState(null),[saveSlots,setSaveSlots]=useState([]),[activeSaveId,setActiveSaveId]=useState('career-1'),[newCareerSlot,setNewCareerSlot]=useState('career-1'),[newSaveName,setNewSaveName]=useState(''),[careerStep,setCareerStep]=useState('type'),[slotNameEdits,setSlotNameEdits]=useState({}),[pendingDeleteSlot,setPendingDeleteSlot]=useState(null),[careerType,setCareerType]=useState('grade'),[teamLeague,setTeamLeague]=useState('All'),[showTournamentSetup,setShowTournamentSetup]=useState(false),[showSaveSetup,setShowSaveSetup]=useState(false),[showSavedCareers,setShowSavedCareers]=useState(false),[page,setPage]=useState('Menu'),[pageHistory,setPageHistory]=useState([]),[tab,setTab]=useState('Overview'),[showMore,setShowMore]=useState(false),[selected,setSelected]=useState(0),[format,setFormat]=useState('T20'),[competition,setCompetition]=useState('grade'),[confirmDeclare,setConfirmDeclare]=useState(false),[notice,setNotice]=useState(''),[auto,setAuto]=useState(true),[accessibility,setAccessibility]=useState({textSize:'Standard',highContrast:false,reduceBackground:false}),[busy,setBusy]=useState(false),[backup,setBackup]=useState(''),[term,setTerm]=useState(2),[marketRole,setMarketRole]=useState('All'),[marketSource,setMarketSource]=useState('All'),[buyer,setBuyer]=useState(1),[pending,setPending]=useState(null),[historySeason,setHistorySeason]=useState(null),[statsScope,setStatsScope]=useState('Season'),[rankFormat,setRankFormat]=useState('T20'),[trainingFocus,setTrainingFocus]=useState('bat'),[scoreFixture,setScoreFixture]=useState('live'),[showMatchTactics,setShowMatchTactics]=useState(false),[showCommentary,setShowCommentary]=useState(false),[playerProfileId,setPlayerProfileId]=useState(null),[tossAnimating,setTossAnimating]=useState(false),[tossFace,setTossFace]=useState('HEADS'),[showBowlerPicker,setShowBowlerPicker]=useState(false),[fixtureRound,setFixtureRound]=useState('Current'),[fixtureTeamFilter,setFixtureTeamFilter]=useState(''),[fixtureStatus,setFixtureStatus]=useState('All'),[showFixtureFilters,setShowFixtureFilters]=useState(false),[showRoundRecap,setShowRoundRecap]=useState(false),[arcadeCompetition,setArcadeCompetition]=useState('grade'),[arcadeTeam,setArcadeTeam]=useState(0),[arcadeOpponent,setArcadeOpponent]=useState(1),[showArcadeOpponents,setShowArcadeOpponents]=useState(false),[arcadeFormat,setArcadeFormat]=useState('T20'),[arcadeDifficulty,setArcadeDifficulty]=useState('Standard'),[pitchPrep,setPitchPrep]=useState('Balanced'),[matchTraining,setMatchTraining]=useState('balanced'),[customMode,setCustomMode]=useState(false),[customTeamIds,setCustomTeamIds]=useState([0,1,2,3]),[customRounds,setCustomRounds]=useState(1),[customName,setCustomName]=useState(''),[celebration,setCelebration]=useState(null);const {width}=useWindowDimensions(),scorePulse=useRef(new Animated.Value(1)).current,ballFlight=useRef(new Animated.Value(0)).current,bowlerRunIn=useRef(new Animated.Value(0)).current,shotFlight=useRef(new Animated.Value(0)).current,roundPulse=useRef(new Animated.Value(1)).current,celebrationScale=useRef(new Animated.Value(0.85)).current,coinFlip=useRef(new Animated.Value(0)).current,previousMilestones=useRef(null);
 useEffect(()=>{(async()=>{try{const rawSlots=await AsyncStorage.getItem(KEY+'-slots');if(rawSlots){const data=JSON.parse(rawSlots),index=Array.isArray(data.slots)?data.slots:[],entries=[];for(const entry of index){const value=await CareerStorage.getItem(`${KEY}:${entry.id}`);if(value){let normalized=value;try{normalized=E.encode(E.decode(value));if(normalized!==value)await CareerStorage.setItem(`${KEY}:${entry.id}`,normalized);}catch{}entries.push({...entry,save:normalized});}}const active=data.activeId||entries[0]?.id||'career-1';setSaveSlots(entries);setActiveSaveId(active);setNewCareerSlot(entries.length<5?Array.from({length:5},(_,i)=>`career-${i+1}`).find(id=>!entries.some(s=>s.id===id)):active);const current=entries.find(s=>s.id===active)||entries[0];if(current?.save){setSaved(E.decode(current.save));await CareerStorage.setItem(KEY,current.save);}}else{const legacy=await CareerStorage.getItem(KEY);if(legacy){const existing=E.decode(legacy),normalized=E.encode(existing),migrated=[{id:'career-1',name:'My Career',save:normalized,updatedAt:Date.now()}];setSaveSlots(migrated);setActiveSaveId('career-1');setNewCareerSlot('career-2');setSaved(existing);await CareerStorage.setItem(KEY,normalized);await CareerStorage.setItem(`${KEY}:career-1`,normalized);await AsyncStorage.setItem(KEY+'-slots',JSON.stringify({activeId:'career-1',slots:[{id:'career-1',name:'My Career',updatedAt:Date.now()}]}));}}}catch{setNotice('Could not read saved careers. You can restore a backup in Settings.');}finally{setStartupReady(true);}})();AsyncStorage.getItem(KEY+'settings').then(v=>{if(v){const settings=JSON.parse(v);if(typeof settings.auto==='boolean')setAuto(settings.auto);if(settings.accessibility)setAccessibility(current=>({...current,...settings.accessibility}));}}).catch(()=>{});},[]);
 async function saveSettings(next){try{const settings={auto,...next};await AsyncStorage.setItem(KEY+'settings',JSON.stringify(settings));}catch{setNotice('Could not save settings.');}}
 function writeSlotIndex(activeId,entries){return AsyncStorage.setItem(KEY+'-slots',JSON.stringify({activeId,slots:entries.map(({id,name,updatedAt})=>({id,name,updatedAt}))}));}
 function navigatePage(next){if(next===page)return;setPageHistory(history=>[...history,page]);setPage(next);}
 function goHome(){setPageHistory([]);setPage('Menu');setTab('Overview');setShowMore(false);}
 function goBack(){if(page==='Career'&&tab!=='Overview'){setTab('Overview');setShowMore(false);return;}const previous=pageHistory[pageHistory.length-1]||'Menu';setPageHistory(history=>history.slice(0,-1));setPage(previous);}
 async function persist(c,targetId=activeSaveId,requestedName=''){try{const encoded=E.encode(c),id=targetId||'career-1',previous=saveSlots.find(s=>s.id===id),name=(requestedName||previous?.name||`Career ${id.split('-')[1]||1}`).trim(),updated=[...saveSlots.filter(s=>s.id!==id),{id,name,save:encoded,updatedAt:Date.now()}].sort((a,b)=>a.id.localeCompare(b.id));await Promise.all([CareerStorage.setItem(KEY,encoded),CareerStorage.setItem(`${KEY}:${id}`,encoded),writeSlotIndex(id,updated)]);setSaveSlots(updated);setActiveSaveId(id);setSaved(JSON.parse(JSON.stringify(c)));setNotice(`Saved to ${name}.`);}catch(error){console.warn('Career save failed:',error.message);setNotice('Save failed. Copy a backup in Settings before leaving.');}}
 function restoreCareerView(loaded){
   setSelectionDraft(null);
   setScoreFixture('live');
   setInningChoice(null);
   setShowBowlerPicker(!!loaded.active?.view?.bowlers);
   setShowCommentary(!!loaded.active?.view?.commentary);
   setShowMatchTactics(!!loaded.active?.view?.tactics);
   setTab(loaded.active?'Match centre':loaded.competition==='franchise'?'Auction':'Overview');
 }
 function loadCareerSlot(entry){try{const loaded=E.decode(entry.save);setCareer(loaded);setSaved(JSON.parse(JSON.stringify(loaded)));setActiveSaveId(entry.id);navigatePage('Career');restoreCareerView(loaded);CareerStorage.setItem(KEY,entry.save);writeSlotIndex(entry.id,saveSlots);}catch(e){setNotice(`Could not load ${entry.name}: ${e.message}`);}}
 async function deleteCareerSlot(id){const remaining=saveSlots.filter(s=>s.id!==id),nextActive=activeSaveId===id?(remaining[0]?.id||'career-1'):activeSaveId;try{await CareerStorage.setItem(`${KEY}:${id}`,'');if(!remaining.length)await CareerStorage.setItem(KEY,'');else await CareerStorage.setItem(KEY,remaining.find(s=>s.id===nextActive)?.save||remaining[0].save);await writeSlotIndex(nextActive,remaining);setSaveSlots(remaining);setActiveSaveId(nextActive);setSaved(remaining.find(s=>s.id===nextActive)?.save?E.decode(remaining.find(s=>s.id===nextActive).save):null);setNotice('Career slot deleted.');}catch{setNotice('Could not delete this career slot.');}}
 async function renameCareerSlot(id){const name=(slotNameEdits[id]||'').trim();if(!name)return setNotice('Enter a name for this career slot.');const updated=saveSlots.map(s=>s.id===id?{...s,name}:s);try{await writeSlotIndex(activeSaveId,updated);setSaveSlots(updated);setSlotNameEdits(current=>({...current,[id]:name}));setNotice(`Renamed save to ${name}.`);}catch{setNotice('Could not rename this career slot.');}}
 function update(fn){setConfirmDeclare(false);setPending(null);if(!career)return;try{const c=JSON.parse(JSON.stringify(career));fn(c);setCareer(c);if(auto&&!c.arcade)persist(c);return true;}catch(e){setNotice(e.message);return false;}}
 function leaderIds(t,format=activeFormat){const squad=career?E.formatSquad(career,career.team,format):null,xi=squad?.xi||t?.xi||[],captain=squad?.captain||t?.captain,viceCaptain=squad?.viceCaptain||t?.viceCaptain,first=t?.players[xi[0]]?.id,second=t?.players[xi.find(n=>t.players[n]?.id!==first)]?.id;return {captain:t?.players.some(p=>p.id===captain)?captain:first,vice:t?.players.some(p=>p.id===viceCaptain&&p.id!==captain)?viceCaptain:second};}
 function appointLeader(role,id){update(c=>{const t=c.teams[c.team],leaders=leaderIds(t,activeFormat);if(role==='captain')E.setLeadership(c,id,id===leaders.vice?leaders.captain:leaders.vice,activeFormat);else E.setLeadership(c,id===leaders.captain?leaders.vice:leaders.captain,id,activeFormat);});}
 const factor=({Small:.9,Standard:1,Large:1.2})[accessibility.textSize]||1;
 const accessibleText=(style={})=>{const flat=StyleSheet.flatten(style)||{},lowContrast=['#A5B4AE','#81958E','#728780'];return {...flat,fontSize:flat.fontSize?flat.fontSize*factor:undefined,lineHeight:flat.lineHeight?flat.lineHeight*factor:undefined,...(accessibility.highContrast&&lowContrast.includes(String(flat.color||'').toUpperCase())?{color:'#E2EEE8'}:{})};};
 const button=(label,fn,secondary=false,disabled=false,accessibilityLabel=label,selected)=> <Pressable key={label} accessibilityRole="button" accessibilityLabel={String(accessibilityLabel)} accessibilityState={selected===undefined?undefined:{selected}} disabled={disabled} onPress={fn} style={[styles.button,secondary&&styles.secondary,accessibility.highContrast&&{backgroundColor:secondary?'#071211':'#A9E2BE',borderWidth:2,borderColor:'#F2F1E7'},disabled&&{opacity:.4}]}><Text style={accessibleText([styles.buttonText,secondary&&{color:accessibility.highContrast?'#FFFFFF':'#E6ECE8'}])}>{label}</Text></Pressable>;
 const title=(small,big)=><View style={{marginBottom:20}}><Text accessibilityRole="header" style={accessibleText(styles.eyebrow)}>{small}</Text><Text accessibilityRole="header" style={accessibleText(styles.title)}>{big}</Text></View>;
 const card=(children,key)=><View key={key} style={[styles.card,accessibility.highContrast&&{backgroundColor:'rgba(3,10,12,0.94)',borderColor:'#F2F1E7'}]}>{children}</View>;
 const txt=(t,style={})=><Text style={accessibleText([styles.text,style])}>{t}</Text>;
 const row=(a,b,key)=><View key={key} style={styles.row}>{txt(a)}{txt(b,{color:'#E8D15D',fontWeight:'700'})}</View>;
 const saveManager=()=>card(<>{txt('CAREER SAVE SLOTS',styles.eyebrow)}{txt('Keep up to five separate careers on this device. Autosave updates the loaded slot.',styles.muted)}{saveSlots.length===0?txt('No saved careers yet. Start a new career and it will appear here.',styles.muted):saveSlots.map(entry=>{let details='Saved career';try{const c=E.decode(entry.save);details=`${c.teams?.[c.team]?.name||'Career'} · Season ${c.season||1} · ${c.formatMode==='ALL'?'All formats':c.format||'T20'}`;}catch{}return <View key={entry.id} style={{paddingVertical:10,borderBottomWidth:1,borderColor:'#304648'}}>{row(`${entry.name}${entry.id===activeSaveId?' · CONTINUE SLOT':''}`,details,`slot-${entry.id}`)}<TextInput accessibilityLabel={`Name for ${entry.name}`} value={slotNameEdits[entry.id]??entry.name} onChangeText={value=>setSlotNameEdits(current=>({...current,[entry.id]:value}))} placeholder="Save name" placeholderTextColor="#81958E" style={[styles.input,{minHeight:42,marginVertical:6}]}/><View style={styles.actions}>{button('Load career',()=>loadCareerSlot(entry))}{button('Rename slot',()=>renameCareerSlot(entry.id),true)}{pendingDeleteSlot===entry.id?button('Confirm delete',()=>{deleteCareerSlot(entry.id);setPendingDeleteSlot(null);}):button('Delete',()=>setPendingDeleteSlot(entry.id),true)}</View>{pendingDeleteSlot===entry.id&&txt(`Delete “${entry.name}”? This removes that career save.`,styles.muted)}</View>;})}</>, 'save-slots');
 function ratingsLine(t){const r=E.teamRatings(t);return 'BAT '+r.bat+' · BOWL '+r.bowl+' · FIELD '+r.field;}
 function teamPicker(){const allTeams=E.createCareer(0,42,format,competition).teams,teams=allTeams.filter(t=>competition!=='combined'||teamLeague==='All'||E.COMPETITIONS[t.competition].label===teamLeague);return <>{txt(competition==='world'?'YOUR NATION':competition==='state'?'YOUR STATE SIDE':'YOUR GRADE CLUB',styles.eyebrow)}{txt(`${teams.length} ${teams.length===1?'team':'teams'} · Tap one to select`,styles.muted)}<View style={styles.teamChoices}>{teams.map(t=><Pressable key={t.id} accessibilityRole="radio" accessibilityState={{selected:selected===t.id}} onPress={()=>setSelected(t.id)} style={[styles.teamChoice,selected===t.id&&styles.selectedTeamChoice]}><Text style={[styles.clubIcon,styles.teamChoiceIcon]}>{t.short}</Text><View style={{flex:1,minWidth:0}}>{txt(t.name,{fontSize:15,fontWeight:'800',color:'#F2F1E7'})}{t.competition&&competition==='combined'&&txt(E.COMPETITIONS[t.competition].label,{...styles.muted,fontSize:11,lineHeight:14,marginVertical:0})}{txt(ratingsLine(t),{...styles.muted,fontSize:11,lineHeight:15,marginVertical:0})}</View>{txt(selected===t.id?'✓':'',{color:'#E8D15D',fontWeight:'900',fontSize:17})}</Pressable>)}</View></>;}
 function formatPicker(value,onChange,includeAll=false,t20Only=false){const options=t20Only?[['T20','T20','20 overs']]:[['T20','T20','20 overs'],['ODI','ODI','50 overs'],['FC','First-class','Multi-day'],...(includeAll?[['ALL','All formats','T20 · ODI · First-class']]:[])];return <View style={styles.formatChoices}>{options.map(([key,label,hint])=><Pressable key={key} accessibilityRole="radio" accessibilityState={{selected:value===key}} onPress={()=>onChange(key)} style={[styles.formatOption,value===key&&styles.formatOptionSelected]}><Text style={[styles.formatName,value===key&&{color:'#E8D15D'}]}>{label}</Text><Text style={styles.formatHint}>{hint}</Text></Pressable>)}</View>;}
 function changeCareerType(type){setCareerType(type);setCompetition(type);setSelected(0);setTeamLeague('All');setCustomMode(false);setCareerStep('type');}
 function changeCareerCompetition(key){setCompetition(key);setSelected(0);setTeamLeague('All');setCustomMode(false);if(key==='franchise'||key==='combined')setFormat('T20');}
 function changeCareerFormat(key){setFormat(key);if(key==='ALL')setCustomMode(false);if(competition==='combined'&&key!=='T20'&&key!=='ALL'&&selected>=E.COMPETITIONS.sydney.teams.length+E.COMPETITIONS.empire.teams.length){setSelected(0);setTeamLeague('All');}}
 function nextCareerStep(){if(careerStep==='type')setCareerStep('team');}
 function previousCareerStep(){if(careerStep==='team')setCareerStep('type');}
 function startCareer(){const options={};const c=E.createCareer(selected,Date.now()>>>0,competition==='franchise'?'T20':'CALENDAR',competition,options);setSelectionDraft(null);if(competition==='combined')c.viewCompetition=E.careerCompetition(c);setCareer(c);persist(c,newCareerSlot,newSaveName);navigatePage('Career');setTab(competition==='franchise'?'Auction':'Overview');}
 function careerWizard(){const steps=['type','team'],labels={type:'Competition',team:'Team'},stepIndex=steps.indexOf(careerStep),selectedSummary=[E.COMPETITIONS[competition].label,'Season calendar · T20 · 50-over · '+(competition==='world'?'5-day Test':'4-day First-class')].join('  ·  ');return <>{<View style={{marginBottom:18}}>{txt('A new beginning',styles.eyebrow)}<View style={{gap:4}}>{txt('Choose your career',styles.title)}{txt('Build your dynasty',styles.title)}</View></View>}<View style={styles.wizardProgress}>{steps.map((step,index)=><Pressable key={step} accessibilityRole="button" accessibilityState={{selected:careerStep===step}} onPress={()=>{if(index<stepIndex)setCareerStep(step);}} style={[styles.wizardStep,careerStep===step&&styles.wizardStepActive,index<stepIndex&&styles.wizardStepDone]}>{txt(`${index+1}. ${labels[step]}`,{fontSize:12,fontWeight:'800',color:careerStep===step?'#10271F':index<stepIndex?'#E8D15D':'#A5B4AE'})}</Pressable>)}</View>{stepIndex>0&&txt(`YOUR CHOICES  ·  ${selectedSummary}`,styles.muted)}{txt(`STEP ${stepIndex+1} OF ${steps.length}`,styles.eyebrow)}{careerStep==='type'&&card(<>{txt('Choose your competition',styles.heading)}<View style={styles.formatChoices}>{[['grade','Grade Cricket','10 Sydney clubs · Two divisions with promotion and relegation'],['state','State Cricket','All states and ACT · 4-day, 50-over and T20'],['world','International Cricket','Current international sides · 5-day Tests, ODI and T20I']].map(([key,label,hint])=><Pressable key={key} accessibilityRole="radio" accessibilityState={{selected:competition===key}} onPress={()=>changeCareerType(key)} style={[styles.formatOption,competition===key&&styles.formatOptionSelected]}><Text style={[styles.formatName,competition===key&&{color:'#E8D15D'}]}>{label}</Text><Text style={styles.formatHint}>{hint}</Text></Pressable>)}</View>{txt(competition==='world'?'An international season moves through Test, ODI and T20 tournaments.':competition==='state'?'Begin in state cricket. Strong results can earn an international coaching appointment.':'Build a Sydney grade club through a varied season calendar.',styles.muted)}</>)}{careerStep==='competition'&&card(<>{txt('Choose a competition',styles.heading)}<View style={styles.formatChoices}>{['sydney','empire','franchise','combined'].map(key=>{const c=E.COMPETITIONS[key];return <Pressable key={key} accessibilityRole="radio" accessibilityState={{selected:competition===key}} onPress={()=>changeCareerCompetition(key)} style={[styles.formatOption,competition===key&&styles.formatOptionSelected]}><Text style={[styles.formatName,competition===key&&{color:'#E8D15D'}]}>{c.label}</Text><Text style={styles.formatHint}>{key==='combined'?'Three leagues · one club':key==='franchise'?'T20 auction league':`${c.teams.length} clubs`}</Text></Pressable>;})}</View>{txt(competition==='combined'?'Separate tables and fixtures; you manage one club while the other leagues are AI-run.':competition==='franchise'?'Build a squad through the T20 player auction.':`${E.COMPETITIONS[competition].name} · ${E.COMPETITIONS[competition].teams.length-1} league rounds, then finals.`,styles.muted)}</>)}{careerStep==='team'&&<>{card(<>{txt('CAREER SETUP',styles.eyebrow)}{txt(selectedSummary,styles.heading)}{txt(competition==='world'?'Choose the national side you want to coach.':competition==='state'?'Choose the state side you want to coach.':'Choose the Sydney suburb club you want to coach.',styles.muted)}</>)}{competition==='combined'&&<View style={styles.actions}>{(format==='T20'||format==='ALL'?['All','Sydney Suburbs','Empire League','T20 Franchises']:['All','Sydney Suburbs','Empire League']).map(label=>button(`${teamLeague===label?'✓ ':''}${label}`,()=>{setTeamLeague(label);if(label==='Sydney Suburbs')setSelected(0);else if(label==='Empire League')setSelected(10);else if(label==='T20 Franchises')setSelected(16);},teamLeague!==label))}</View>}{teamPicker()}{format==='LEGACY_T20'&&competition!=='combined'&&competition!=='franchise'&&competition!=='world'&&<>{button(showTournamentSetup?'Hide tournament options':'Tournament options',()=>setShowTournamentSetup(v=>!v),true)}{showTournamentSetup&&card(<>{txt('CUSTOM TOURNAMENT',styles.eyebrow)}{txt('Choose an even field of 4–10 clubs; the top four reach the finals.',styles.muted)}<View style={styles.actions}>{button(customMode?'✓ Custom tournament':'Use custom tournament',()=>setCustomMode(!customMode),!customMode)}{button('Standard full league',()=>setCustomMode(false),customMode)}</View>{customMode&&<><TextInput accessibilityLabel="Tournament name" value={customName} onChangeText={setCustomName} placeholder="Tournament name (optional)" placeholderTextColor="#81958E" style={[styles.input,{minHeight:48}]}/><View style={styles.actions}>{[1,2].map(n=>button(`${customRounds===n?'✓ ':''}${n===1?'Single':'Home & away'} round robin`,()=>setCustomRounds(n),customRounds!==n))}</View>{txt(`SELECT CLUBS · ${customTeamIds.length} selected`,styles.eyebrow)}<View style={styles.actions}>{E.COMPETITIONS[competition].teams.map((name,n)=>{const active=customTeamIds.includes(n),blocked=!active&&customTeamIds.length>=10;return button(`${active?'✓ ':''}${name}`,()=>setCustomTeamIds(ids=>active?ids.filter(id=>id!==n):[...ids,n].sort((a,b)=>a-b)),!active,blocked);})}</View>{txt(customTeamIds.length<4?'Select at least four teams.':customTeamIds.length%2?'Add or remove a club so the tournament has an even number of teams.':`${customTeamIds.length*(customTeamIds.length-1)/2*customRounds} league matches · 4 playoff matches.`,styles.muted)}</>}</>)}</>}{button(showSaveSetup?'Hide save options':`Save options · ${saveSlots.find(s=>s.id===newCareerSlot)?.name||`Empty slot ${newCareerSlot.split('-')[1]||1}`}`,()=>setShowSaveSetup(v=>!v),true)}{showSaveSetup&&card(<>{txt('SAVE SLOT',styles.eyebrow)}<View accessibilityRole="radiogroup" accessibilityLabel="Career save slot" style={styles.actions}>{Array.from({length:5},(_,i)=>{const id=`career-${i+1}`,entry=saveSlots.find(s=>s.id===id);return <Pressable key={id} accessibilityRole="radio" accessibilityState={{selected:newCareerSlot===id}} onPress={()=>{setNewCareerSlot(id);setNewSaveName('');}} style={[styles.button,newCareerSlot===id?{backgroundColor:'#E8D15D'}:styles.secondary]}><Text style={[styles.buttonText,newCareerSlot!==id&&{color:'#E6ECE8'}]}>{entry?entry.name:`Empty slot ${i+1}`}</Text></Pressable>;})}</View>{saveSlots.some(s=>s.id===newCareerSlot)?txt(`This will replace “${saveSlots.find(s=>s.id===newCareerSlot)?.name}” only. Your other career slots stay saved.`,styles.muted):<><TextInput accessibilityLabel="New career save name" value={newSaveName} onChangeText={setNewSaveName} placeholder={`Name this save (default: Career ${newCareerSlot.split('-')[1]||1})`} placeholderTextColor="#81958E" style={[styles.input,{minHeight:46}]}/>{txt('Choose a name for this save, or leave it blank to use the default.',styles.muted)}</>}</>)}{button('Start Career',startCareer)}</>}<View style={styles.actions}>{stepIndex>0&&button('Back',previousCareerStep,true)}{careerStep!=='team'&&button('Continue',nextCareerStep)}</View></>;}
 const team=career?.teams[career.team],activeFormat=career?.active?.format||(career?.calendarMode?E.nextCalendarFixture(career,E.careerCompetition(career))?.format:null)||career?.viewFormat||career?.format||'T20',teamFormatSquad=career?E.formatSquad(career,career.team,activeFormat):null,activeXI=teamFormatSquad?.xi||team?.xi||[],currentRound=career?E.currentRound(career,E.careerCompetition(career),activeFormat):null,next=career?.fixtures.find(f=>!f.result&&(f.home===career.team||f.away===career.team)&&(f.competition||career.competition)===E.careerCompetition(career)&&(career.formatMode!=='ALL'||career.calendarMode||(f.format||'T20')===activeFormat)),m=career?.active,upcomingFixture=career?(m?career.fixtures.find(f=>f.id===m.fixture):career.fixtures.find(f=>!f.result&&(f.competition||career.competition)===E.careerCompetition(career)&&(career.formatMode!=='ALL'||career.calendarMode||(f.format||'T20')===activeFormat))):null,playableNext=next&&(career.calendarMode?next.calendarRound:next.round)===currentRound&&upcomingFixture?.id===next.id?next:null,inn=m?.innings.at(-1),stats=career?(statsScope==='Career'?E.careerLeaders(career,career.formatMode==='ALL'?activeFormat:null):E.leaders(career,career.formatMode==='ALL'?activeFormat:null)):[],rules=career?E.FORMATS[activeFormat]:E.FORMATS[format==='ALL'?'T20':format],fc=activeFormat==='FC';
 function currentXIIssue(t=team,xi=activeXI){return E.squadIssue(t)||(!E.validateXI({...t,xi})?'XI needs 11 unique players, a wicketkeeper and five bowling options.':null);}
 const latestBall=inn?.log?.[0]||null,ballMoment=deliveryMoment(latestBall),ballKey=m&&inn?`${m.fixture}:${m.innings.length}:${inn.log?.length||0}:${inn.balls}:${inn.runs}:${inn.wickets}`:null;
 useEffect(()=>{if(!ballKey)return;scorePulse.setValue(.9);Animated.spring(scorePulse,{toValue:1,useNativeDriver:true,speed:18,bounciness:9}).start();bowlerRunIn.setValue(0);ballFlight.setValue(0);shotFlight.setValue(0);Animated.sequence([Animated.timing(bowlerRunIn,{toValue:1,duration:260,useNativeDriver:true}),Animated.timing(ballFlight,{toValue:1,duration:380,useNativeDriver:true}),Animated.timing(shotFlight,{toValue:1,duration:380,useNativeDriver:true})]).start();},[ballKey,scorePulse,ballFlight,bowlerRunIn,shotFlight]);
 useEffect(()=>{if(tab!=='Fixtures'||currentRound===null)return;roundPulse.setValue(.94);Animated.spring(roundPulse,{toValue:1,useNativeDriver:true,speed:16,bounciness:7}).start();},[tab,currentRound,roundPulse]);
 useEffect(()=>{if(!celebration)return;celebrationScale.setValue(.84);Animated.spring(celebrationScale,{toValue:1,useNativeDriver:true,speed:13,bounciness:11}).start();},[celebration,celebrationScale]);
 useEffect(()=>{if(!career){previousMilestones.current=null;return;}const identity=`${activeSaveId}:${career.seed}:${career.team}`,unlocked=E.careerAchievements(career).filter(a=>a.unlocked).map(a=>a.id),titles=[];if(career.champion===career.team)titles.push(`single:${career.season}:${career.competition}:${career.format}`);for(const [key,value] of Object.entries(career.champions||{}))if(value===career.team)titles.push(`multi:${career.season}:${key}`);const current={identity,unlocked,titles},previous=previousMilestones.current;previousMilestones.current=current;if(!previous||previous.identity!==identity)return;const wonTitle=titles.find(key=>!previous.titles.includes(key)),newAchievement=unlocked.find(key=>!previous.unlocked.includes(key));if(wonTitle)setCelebration({kind:'trophy',title:'Champions!',detail:`${career.teams[career.team]?.name||'Your team'} lift the trophy.`});else if(newAchievement){const achievement=E.careerAchievements(career).find(a=>a.id===newAchievement);setCelebration({kind:'achievement',title:achievement?.name||'Achievement unlocked',detail:achievement?.description||'A new career milestone.'});}},[career]);
 function fieldSpots(preset,managed=true){return E.fieldPositions(career,preset,managed);}
 function cycleFieldPreset(){LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);update(c=>E.setFieldPreset(c,nextFieldPreset(c.tactics?.fielding||'Balanced')));}
 function fieldMapView(presetOverride){const preset=presetOverride||career.tactics?.fielding||'Balanced',spots=fieldSpots(preset),pretty=preset==='Attacking'?'Aggressive':preset;return <Pressable accessibilityRole="button" accessibilityLabel={`Field placement ${pretty}. Tap to cycle fielding presets.`} onPress={cycleFieldPreset} style={styles.fieldOval}><View pointerEvents="none" style={styles.groundRing}/><View pointerEvents="none" style={styles.groundInnerRing}/><View style={styles.fieldPitch}><View style={styles.fieldCrease}/></View>{spots.map(({x,y,label},i)=><View key={`${preset}-${i}`} style={[styles.fielder,{left:`${x}%`,top:`${y}%`}]}><Text style={styles.fielderNumber}>{label}</Text></View>)}<View style={styles.fieldBall}><Text style={{color:'#F4EFE0',fontSize:10}}>●</Text></View><Text pointerEvents="none" style={{position:'absolute',bottom:5,alignSelf:'center',fontSize:9,color:'#F2F1E7',backgroundColor:'rgba(9,18,24,0.72)',paddingHorizontal:6,borderRadius:4}}>TAP TO CHANGE FIELD</Text></Pressable>;}
 function matchPitchMap(){
 if(!career||!inn)return null;
 const preset=E.effectiveTactics(career,inn)?.fielding||'Balanced',rawSpots=fieldSpots(preset,inn.bowl===career.team&&!m.spectator),moment=deliveryMoment(inn.log?.[0]),fieldWidth=Math.min(300,width-48),battingPlayers=m?.players?.[inn.bat]||[],bowlingPlayers=m?.players?.[inn.bowl]||[],striker=battingPlayers[inn.striker],nonStriker=battingPlayers[inn.non],latestBowler=inn.log?.[0]?.bowler,bowlerPos=Number.isInteger(latestBowler)?latestBowler:Number.isInteger(inn.selectedBowler)?inn.selectedBowler:Number.isInteger(inn.lastBowler)?inn.lastBowler:E.eligibleBowlers(career)[0]?.pos,bowler=bowlingPlayers[bowlerPos],bowlingEnd=inn.log?.[0]?.bowlingEnd||inn.bowlingEnd||'top',bowlerAtTop=bowlingEnd==='top',strikerAtTop=!bowlerAtTop,spots=rawSpots.map(({x,y,...spot})=>({...spot,x,y:strikerAtTop?100-y:y})),strikerY=strikerAtTop?32:68,dx=moment?.flight?(moment.flight.x-50)*fieldWidth/100:(moment?.x||0),dy=moment?.flight?(moment.flight.y-strikerY)*220/100:(['DOT BALL','EXTRA'].includes(moment?.kind)?(strikerAtTop?-26:26):(moment?.y||-28)*(strikerAtTop?-1:1)),deliveryY=ballFlight.interpolate({inputRange:[0,1],outputRange:[0,bowlerAtTop?88:-88]}),shotX=shotFlight.interpolate({inputRange:[0,1],outputRange:[0,dx]}),shotY=shotFlight.interpolate({inputRange:[0,1],outputRange:[0,dy]}),activeFielder=inn.log?.[0]?.fielder,canChange=inn.bowl===career.team,pretty=preset==='Attacking'?'Aggressive':preset,playerDot={width:26,height:26,borderRadius:13,alignItems:'center',justifyContent:'center',backgroundColor:'#E6ECE8',borderWidth:2,borderColor:'#E8D15D',elevation:3};
 return <Pressable accessibilityRole={canChange?'button':undefined} accessibilityLabel={'Pitch view. Bowler '+(bowler?.name||'ready')+' runs in from the '+bowlingEnd+' end toward '+(striker?.name||'the striker')+'. Non-striker '+(nonStriker?.name||'ready')+' waits at the other end. Wicketkeeper waits behind the striker. '+pretty+' field.'+(canChange?' Tap to cycle fielding presets.':' Opponent field placement.')} disabled={!canChange} onPress={canChange?cycleFieldPreset:undefined} style={[styles.fieldOval,{marginTop:5,marginBottom:8,width:fieldWidth}]}>
 <View pointerEvents="none" style={styles.groundRing}/><View pointerEvents="none" style={styles.groundInnerRing}/><View style={styles.fieldPitch}><View style={[styles.fieldCrease,{position:'absolute',top:0,left:2}]}/><View style={[styles.fieldCrease,{position:'absolute',bottom:0,left:2}]}/></View>
 {spots.map(({x,y,label},i)=><Animated.View key={preset+'-live-'+i} style={[styles.fielder,{left:x+'%',top:y+'%'},activeFielder===i&&{backgroundColor:'#F2F1E7',borderColor:'#B8473A',transform:[{translateX:shotFlight.interpolate({inputRange:[0,1],outputRange:[i%2?12:-12,0]})},{translateY:shotFlight.interpolate({inputRange:[0,1],outputRange:[i%2?8:-8,0]})},{scale:shotFlight.interpolate({inputRange:[0,1],outputRange:[.82,1.18]})}]}]}><Text style={styles.fielderNumber}>{label}</Text></Animated.View>)}
 <View pointerEvents="none" style={{position:'absolute',left:'50%',top:bowlerAtTop?'30%':'68%',marginLeft:-12,marginTop:-2,width:24,height:4,backgroundColor:'#F2EBD7',borderRadius:2}}/>
 <View pointerEvents="none" style={{position:'absolute',left:'50%',top:strikerAtTop?'30%':'68%',marginLeft:-12,marginTop:-2,width:24,height:4,backgroundColor:'#F2EBD7',borderRadius:2}}/>
 <View pointerEvents="none" style={[playerDot,{position:'absolute',left:'32%',top:strikerAtTop?'26%':'64%',marginLeft:-13,marginTop:-13}]}><Text style={{fontSize:9,fontWeight:'900',color:'#23372E'}}>S</Text></View>
 <Text pointerEvents="none" numberOfLines={1} style={{position:'absolute',left:'18%',top:strikerAtTop?'16%':'75%',width:68,textAlign:'center',fontSize:8,color:'#F2F1E7',fontWeight:'800'}}>{striker?.name||'STRIKER'}</Text>
 <View pointerEvents="none" style={[playerDot,{position:'absolute',left:'66%',top:bowlerAtTop?'29%':'63%',marginLeft:-13,marginTop:-13}]}><Text style={{fontSize:8,fontWeight:'900',color:'#23372E'}}>NS</Text></View>
 <Text pointerEvents="none" numberOfLines={1} style={{position:'absolute',left:'66%',top:bowlerAtTop?'17%':'76%',width:78,textAlign:'center',fontSize:8,color:'#F2F1E7',fontWeight:'800'}}>{nonStriker?.name||'NON-STRIKER'}</Text>
 <Animated.View pointerEvents="none" accessibilityLabel={'Bowler '+(bowler?.name||'')+' running in from the '+bowlingEnd+' end'} style={{position:'absolute',left:'50%',top:bowlerAtTop?'8%':'78%',marginLeft:-13,transform:[{translateY:bowlerRunIn.interpolate({inputRange:[0,1],outputRange:[0,bowlerAtTop?34:-34]})}],width:26,height:26,borderRadius:13,alignItems:'center',justifyContent:'center',backgroundColor:'#E8D15D',borderWidth:2,borderColor:'#F2F1E7',elevation:4}}><Text style={{fontSize:9,fontWeight:'900',color:'#23372E'}}>B</Text></Animated.View>
 <Text pointerEvents="none" numberOfLines={1} style={{position:'absolute',left:'50%',top:bowlerAtTop?'1%':undefined,bottom:bowlerAtTop?undefined:'1%',marginLeft:-42,width:84,textAlign:'center',fontSize:8,color:'#F2F1E7',fontWeight:'800'}}>{bowler?.name||'BOWLER'}</Text>
 {moment&&[.28,.52,.76].map((part,n)=><View key={'trail-'+n} style={[styles.shotTrail,{left:(50+(dx/fieldWidth*100)*part)+'%',top:(strikerY+(dy/220*100)*part)+'%'}]}/>)}
 <Animated.View pointerEvents="none" style={[styles.matchBall,{left:'50%',top:bowlerAtTop?'28%':'68%',transform:[{translateX:shotX},{translateY:Animated.add(deliveryY,shotY)}]}]}><Text style={{color:'#F4EFE0',fontSize:9}}>●</Text></Animated.View>
 {moment&&txt(moment.kind,{position:'absolute',top:'45%',alignSelf:'center',fontSize:10,fontWeight:'900',color:moment.color,textShadowColor:'#102017',textShadowRadius:4})}
 {canChange&&<Text pointerEvents="none" style={{position:'absolute',bottom:5,alignSelf:'center',fontSize:9,color:'#F2F1E7',backgroundColor:'rgba(9,18,24,0.72)',paddingHorizontal:6,borderRadius:4}}>TAP TO CHANGE FIELD</Text>}
 </Pressable>;
}
 function classicScoreboard(innings,match){const batting=career.teams[innings.bat],overs=E.overs(innings.balls),rate=innings.balls?(innings.runs*6/innings.balls).toFixed(2):'0.00';return <Animated.View style={{transform:[{scale:scorePulse}]}}><View accessibilityLabel={`${batting.name}, ${innings.runs} runs for ${innings.wickets} wickets, ${overs} overs, run rate ${rate}`} style={{backgroundColor:'#102017',borderWidth:3,borderColor:'#B69A57',borderRadius:8,padding:14,marginVertical:8,shadowColor:'#000',shadowOpacity:.32,shadowRadius:5}}><Text style={{fontSize:12,letterSpacing:2,color:'#D9C279',textAlign:'center'}}>CRICKET GROUND SCOREBOARD</Text><Text style={{fontSize:20,color:'#F3EBCF',textAlign:'center',marginTop:4}} numberOfLines={2}>{batting.name.toUpperCase()}</Text><View style={{flexDirection:'row',alignItems:'baseline',justifyContent:'center',flexWrap:'wrap',gap:8,marginTop:2}}><Text style={{fontSize:width<390?36:43,color:'#F4E6B4',lineHeight:width<390?42:48,fontWeight:'800'}}>{innings.runs}/{innings.wickets}</Text><Text style={{fontSize:15,color:'#D9C279'}}>OVERS {overs}</Text></View><View style={{flexDirection:'row',justifyContent:'center',flexWrap:'wrap',gap:12,borderTopWidth:1,borderColor:'rgba(217,194,121,.38)',paddingTop:8,marginTop:4}}><Text style={{fontSize:13,color:'#E4E1D3'}}>INNINGS {match.innings.length}</Text><Text style={{fontSize:13,color:'#E4E1D3'}}>RUN RATE {rate}</Text>{innings.target>0&&<Text style={{fontSize:13,color:'#F4E6B4',fontWeight:'800'}}>TARGET {innings.target} · NEED {Math.max(0,innings.target-innings.runs)}</Text>}{innings.target>0&&E.chaseForecast(innings)&&<Text style={{fontSize:13,color:'#E4E1D3'}}>REQUIRED RATE {Number.isFinite(E.chaseForecast(innings).requiredRate)?E.chaseForecast(innings).requiredRate.toFixed(2):'—'}</Text>}</View></View></Animated.View>;}

 function liveFigures(innings,match){const bats=match.players?.[innings.bat]||[],bowls=match.players?.[innings.bowl]||[],striker=bats[innings.striker],non=bats[innings.non],bowlerPos=Number.isInteger(innings.selectedBowler)?innings.selectedBowler:innings.log?.[0]?.bowler,bowler=Number.isInteger(bowlerPos)?bowls[bowlerPos]:null,s=innings.batting[innings.striker]||{},n=innings.batting[innings.non]||{},b=Number.isInteger(bowlerPos)?innings.bowling[bowlerPos]||{}:{};return card(<>{txt('AT THE CREASE',styles.eyebrow)}{row('STRIKER',striker?striker.name+' · '+(s.runs||0)+' ('+(s.balls||0)+')*':'—')}{row('NON-STRIKER',non?non.name+' · '+(n.runs||0)+' ('+(n.balls||0)+')':'—')}{row('BOWLING',bowler?bowler.name+' · '+E.overs(b.balls||0)+' · '+(b.runs||0)+'/'+(b.wickets||0):'Bowler warming up')}</>,'live-figures');}
 function seasonRecap(){const played=career.fixtures.filter(f=>f.result&&(f.home===career.team||f.away===career.team)),wins=played.filter(f=>f.winner===career.team).length,draws=played.filter(f=>f.winner===null).length,losses=played.length-wins-draws,table=E.table(career),rank=table.findIndex(t=>t.id===career.team)+1,seasonStats=E.leaders(career,career.formatMode==='ALL'?activeFormat:null),awards=E.seasonAwards(seasonStats),bat=awards.leadingRunScorer,bowl=awards.leadingWicketTaker,totals=career.fixtures.filter(f=>f.result).flatMap(f=>(f.innings||[]).filter(i=>i.bat===career.team).map(i=>({runs:i.runs,wickets:i.wickets}))).sort((a,b)=>b.runs-a.runs);return card(<>{txt('SEASON '+career.season+' REVIEW',styles.eyebrow)}{txt('The campaign at a glance',styles.heading)}{row('RECORD',wins+' wins · '+losses+' losses · '+draws+' draws')}{row('LEAGUE POSITION',rank?rank+(rank===1?'st':rank===2?'nd':rank===3?'rd':'th')+' of '+table.length:'—')}{bat&&row('TOP RUN SCORER',bat.name+' · '+bat.runs+' runs')}{bowl&&row('TOP WICKET TAKER',bowl.name+' · '+bowl.wickets+' wickets')}{totals[0]&&row('HIGHEST TEAM INNINGS',totals[0].runs+'/'+totals[0].wickets)}{txt('Your season results and leading performances stay in History and Statistics.',styles.muted)}</>,'season-review');}
 function careerAction(){if(!career)return null;if(career.arcade){if(m?.result)return {label:'Play another exhibition',onPress:startArcade};if(m){if(m.toss===null||m.tossDecision===null||tab!=='Match centre')return {label:'Resume exhibition match',onPress:()=>setTab('Match centre')};return {label:'Next ball',onPress:()=>update(E.step)};}return {label:'Start exhibition',onPress:()=>navigatePage('Arcade')};}if(m){if(m.result)return {label:m.spectator?'Return to matchday':'Save result & return to matchday',onPress:()=>{update(E.commit);setScoreFixture(String(m.fixture));setTab('Fixtures');}};if(m.toss===null||m.tossDecision===null||tab!=='Match centre')return {label:m.toss===null||m.tossDecision===null?'Continue match setup':'Resume live match',onPress:()=>setTab('Match centre')};return {label:'Next ball',onPress:()=>update(E.step)};}if(career.phase==='Pre-season'){if(career.competition==='franchise'&&!career.auction.complete)return {label:'Open player auction',onPress:()=>setTab('Auction')};if(currentXIIssue())return {label:'Review your squad',onPress:()=>setTab('Squad')};return {label:'Begin season',onPress:()=>update(E.beginSeason)};}if(E.seasonComplete(career))return {label:'Start next season',onPress:()=>setPending({kind:'season',name:'Start season '+(career.season+1)})};if(playableNext)return {label:'Preview next match',onPress:()=>setTab('Match preview')};if(next)return {label:'Open Matchday',onPress:()=>setTab('Fixtures')};return {label:'Review career',onPress:()=>setTab('Overview')};}
 function advanceOver(){
   update(c=>{
     const start=c.active.innings.length,current=c.active.innings.at(-1).balls;
     const limit=(Math.floor(current/6)+1)*6;
     for(let deliveries=0;deliveries<60&&!c.active.result&&c.active.innings.length===start&&c.active.innings.at(-1).balls<limit;deliveries++)E.step(c);
   });
 }
 const liveMatchControls=page==='Career'&&tab==='Match centre'&&!!inn&&!m?.result;
 function tossAction(){
   if(tab!=='Match preview'||m||!playableNext)return null;
   const format=playableNext.format||activeFormat;
   const selection=E.fixtureSelection(career,playableNext);
   const draft=selectionDraft?.key===selectionKey(format,selection.xi,playableNext.id)?selectionDraft:null;
   const picks=draft?.xi||selection.xi;
   const blocked=!!(selection.issue&&!draft||selection.planned&&picks.some(index=>team.players[index]?.injury?.matchesRemaining));
   return {label:draft?'Confirm XI & go to toss':'Go to toss',onPress:enterMatch,
     disabled:blocked||!E.validateXI({...team,xi:picks})};
 }
 const dockAction=tab==='Scorecard'&&scoreFixture==='live'&&m?{label:'Back to match',onPress:()=>setTab('Match centre')}:
   tossAction()||careerAction();
function callToss(call){if(tossAnimating)return;setTossFace(call.toUpperCase());setTossAnimating(true);coinFlip.setValue(0);Animated.timing(coinFlip,{toValue:1,duration:1650,useNativeDriver:true}).start(({finished})=>{if(finished){let outcome=null;update(c=>{outcome=E.chooseTossCall(c,call);});if(outcome)setNotice(outcome.won?`You called ${call} and won the toss; the coin landed ${outcome.landed}.`:`The coin landed ${outcome.landed}. The opposition chose to ${outcome.decision==='bowl'?'bowl':'bat'}.`);}setTossAnimating(false);});}
 function startArcade(){try{const c=newArcadeMatch(arcadeTeam,arcadeOpponent,arcadeFormat,arcadeDifficulty,Date.now()>>>0,arcadeCompetition);setCareer(c);setTab('Match centre');navigatePage('Career');setShowCommentary(false);}catch(e){setNotice(e.message);}}
 function enterMatch(){
   if(m){setTab('Match centre');return;}
   if(!playableNext)return;
   const format=playableNext.format||activeFormat,selection=E.fixtureSelection(career,playableNext);
   const draft=selectionDraft?.key===selectionKey(format,selection.xi,playableNext.id)?selectionDraft:null;
   if(update(c=>{
     const fixture=c.fixtures.find(f=>f.id===playableNext.id);
     if(draft){
       if(selection.planned)E.setFixtureXI(c,fixture.id,draft.xi);
       else E.setFormatXI(c,format,draft.xi);
     }
     E.startMatch(c,fixture,true,pitchPrep,matchTraining);
   })){
     setSelectionDraft(null);
     setSetupPanel(null);
     setTab('Match centre');
   }
 }
 function simulate(){if(busy||(!playableNext&&!m))return;setBusy(true);update(c=>{if(!c.active){const f=c.fixtures.find(f=>f.id===playableNext.id);E.startMatch(c,f,false,pitchPrep,matchTraining);}if(c.active.tossDecision===null)E.chooseTossDecision(c,'bat');E.finish(c);});setTab('Match centre');setBusy(false);}
 function simulateFixture(id,watch=false){if(busy||m)return;setBusy(true);LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);update(c=>{const f=c.fixtures.find(f=>f.id===id);if(!f||f.result)throw Error('Choose an unplayed fixture.');const comp=f.competition||c.competition;if((c.calendarMode?f.calendarRound:f.round)!==E.currentRound(c,comp,f.format||c.viewFormat||c.format))throw Error('Finish the earlier matchday in this competition and format first.');if(f.id!==c.fixtures.find(x=>!x.result&&(x.competition||c.competition)===comp&&(c.formatMode!=='ALL'||c.calendarMode||(x.format||'T20')===(f.format||c.viewFormat||c.format)))?.id)throw Error('Resolve the next fixture in this competition first.');if(f.home===c.team||f.away===c.team)throw Error('Use Play for your own team’s fixture.');E.startMatch(c,f);if(watch)c.active.spectator=true;else{E.finish(c);E.commit(c);}});setBusy(false);setTab(watch?'Match centre':'Fixtures');}
 function customFieldControls() {
   if(m&&(m.result||m.spectator||inn?.bowl!==career.team))return null;
   const preset=career.tactics?.fielding||'Balanced',spots=fieldSpots(preset);
   return <>
     {button(editFielder===null?'Edit field positions':'Done editing field',()=>setEditFielder(editFielder===null?1:null),true)}
     {editFielder!==null&&<>
       {txt('Changes are saved for the '+preset.toLowerCase()+' preset.',styles.muted)}
       <View style={styles.actions}>{spots.slice(1).map(({label},index)=>button(label,()=>setEditFielder(index+1),editFielder!==index+1))}</View>
       <View style={styles.actions}>{[['Left',-5,0],['Right',5,0],['Up',0,-5],['Down',0,5]].map(([label,dx,dy])=>button(label,()=>update(c=>E.moveFielder(c,preset,editFielder,dx,dy)),true))}</View>
       {button('Reset this preset',()=>update(c=>{delete c.customFields?.[preset];}),true,!career.customFields?.[preset])}
     </>}
   </>;
 }
 function fieldMap(){return fieldMapView();}
 function tacticsPanel(compact=false){return card(<>{txt('THE CAPTAIN’S CALL',styles.eyebrow)}{txt('Match tactics',styles.heading)}{txt(`Only ${team.name} is under your control. Choose a clear plan, then adjust individual tactics when the match situation changes.`,styles.muted)}<View style={styles.actions}>{[['Balanced plan','Balanced','Balanced','Balanced'],['Attack','Aggressive','Attack','Attacking'],['Protect lead','Defensive','Contain','Defensive']].map(([label,bat,bowl,field])=>button(label,()=>update(c=>{E.setTactic(c,'batting',bat);E.setTactic(c,'bowling',bowl);E.setTactic(c,'fielding',field);}),false,career.tactics?.batting===bat&&career.tactics?.bowling===bowl&&career.tactics?.fielding===field))}</View>{compact&&inn&&txt(E.matchPhase(career,inn).toUpperCase()+' · '+(E.matchPhase(career,inn)==='Powerplay'?'Two boundary riders keep pressure on the bat.':E.matchPhase(career,inn)==='Death overs'?'Balance wicket chances with protection at the rope.':E.matchPhase(career,inn)==='Session play'?'Manage fields and workloads across the session.':'Build dot-ball pressure through the middle.'),styles.muted)}{compact&&button(showMatchTactics?'Hide tactics':'Adjust tactics',()=>setMatchPanel('tactics',!showMatchTactics,setShowMatchTactics),true)}{(!compact||showMatchTactics)&&Object.entries(E.TACTICS).map(([kind,values])=><View key={kind}>{txt(kind==='fielding'?'FIELD PLACEMENT':kind.toUpperCase(),styles.eyebrow)}<View style={styles.actions}>{values.map(v=>{const label=kind==='fielding'&&v==='Attacking'?'Aggressive':v,active=career.tactics?.[kind]===v;return button(`${active?'● ':''}${label}`,()=>{if(kind==='fielding')LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);update(c=>kind==='fielding'?E.setFieldPreset(c,label):E.setTactic(c,kind,v));},!active);})}</View>{txt(kind==='batting'?'Defensive: lower dismissal risk and fewer boundaries. Aggressive: more boundaries with more risk.':kind==='bowling'?'Contain limits scoring chances. Attack creates more wickets but concedes more runs.':kind==='fielding'?'Attacking packs close catchers. Powerplay crowds the ring with two boundary riders. Balanced covers the main scoring areas. Defensive and Boundary push more players back to protect the rope. Placement affects catches and boundary saves.':'',styles.muted)}{kind==='fielding'&&<>{fieldMap()}{customFieldControls()}{txt(`${career.tactics?.fielding||'Balanced'} field · 11 positions`,styles.eyebrow)}{txt('WK wicketkeeper · SL slip · PT point · CV cover · MO mid-off · MI mid-on · MW midwicket · SQ square leg · FL fine leg · DC deep cover · LO long-off.',styles.muted)}</>}</View>)}</>);}
 function termPicker(){return <>{txt('OFFER LENGTH',styles.eyebrow)}<View style={styles.actions}>{[1,2,3].map(n=>button(`${term===n?'● ':''}${n} season${n>1?'s':''}`,()=>setTerm(n),term!==n))}</View>{txt('Players can turn down short offers. Their requested minimum is shown on each player card; strong first-choice players may ask for a longer commitment.',styles.muted)}</>;}
 function playerProfileCard(playerId){const p=team.players.find(player=>player.id===playerId);if(!p)return null;const stats=E.playerCareerProfile(career,career.team,p.id,activeFormat),form=stats.recentForm||[],runsPerOut=stats.battingAverage===null?'—':stats.battingAverage.toFixed(1),strike=stats.strikeRate===null?'—':stats.strikeRate.toFixed(1),bowlAverage=stats.bowlingAverage===null?'—':stats.bowlingAverage.toFixed(1),economy=stats.economy===null?'—':stats.economy.toFixed(2);return card(<>{txt('PLAYER PROFILE',styles.eyebrow)}{txt(p.name,styles.title)}{txt(`${p.role} · ${p.age} years · preferred batting position ${p.preferredPosition}`,styles.muted)}{txt(`FORM · ${form.length?form.map(f=>`${f.result} ${f.runs}r/${f.wickets}w`).join('  ·  '):'No recent appearances'}`,styles.eyebrow)}<View style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginTop:6}}>{[['BAT',p.bat,p.potential?.bat],['BOWL',p.bowl,p.potential?.bowl],['FIELD',p.field,p.potential?.field]].map(([label,value,potential])=><View key={label} style={{flexGrow:1,minWidth:88,padding:9,borderRadius:6,backgroundColor:'#17251F',borderWidth:1,borderColor:'#486047'}}>{txt(label,{...styles.eyebrow,color:'#D9C279'})}{txt(`${value} / ${potential??'—'}`,styles.heading)}</View>)}</View>{row('BATTING',`${stats.runs} runs · AVG ${runsPerOut} · SR ${strike}`)}{row('BOUNDARIES',`${stats.fours} fours · ${stats.sixes} sixes`)}{row('BOWLING',`${stats.wickets} wickets · AVG ${bowlAverage} · ECON ${economy}`)}{row('FIELDING',`${stats.catches} catches · ${stats.runouts} run outs`)}{row('MATCHES',`${stats.matches} · ${E.FORMATS[activeFormat].name}`)}{txt(`MENTAL · Leadership ${p.leadership} · Composure ${p.composure} · Tactical awareness ${p.tacticalAwareness}`,styles.muted)}{txt(`CONDITION · ${p.injury?`${p.injury.type} · ${p.injury.matchesRemaining} matches remaining`:p.fatigue>15?`${p.fatigue}% fatigue`:'Fit'}`,styles.muted)}<View style={styles.actions}>{button('Earlier preferred slot',()=>update(c=>E.setBattingPosition(c,p.id,p.preferredPosition-1)),true,!!m||p.preferredPosition<=1)}{button('Later preferred slot',()=>update(c=>E.setBattingPosition(c,p.id,p.preferredPosition+1)),true,!!m||p.preferredPosition>=11)}{button('Close profile',()=>setPlayerProfileId(null),true)}</View></>,'profile-'+p.id);}
 function comparisonButton(player){
   return button(compareIds.includes(player.id)?'Remove from comparison':'Compare',()=>setCompareIds(ids=>ids.includes(player.id)?ids.filter(id=>id!==player.id):[...ids.slice(-1),player.id]),true,false,'Compare '+player.name);
 }
 function playerComparison(){
   const candidates=[...career.teams.flatMap(t=>t.players.map(player=>({player,club:t}))),...career.freeAgents.map(player=>({player,club:null})),...[career.academy?.prospect].filter(Boolean).map(player=>({player,club:team}))];
   const selected=compareIds.map(id=>candidates.find(({player})=>player.id===id)).filter(Boolean);
   if(!selected.length)return null;
   return card(<>
     {txt('PLAYER COMPARISON',styles.eyebrow)}
     {selected.length===1&&txt('Choose one more player to compare.',styles.muted)}
     <View style={{flexDirection:'row',gap:12,flexWrap:'wrap'}}>{selected.map(({player:p,club})=>{
       const own=club?.id===career.team,report=E.scoutingReport(career,p);
       const form=own?E.recentForm(career,career.team,p.id,activeFormat,5):report.observations;
       const ratings=own?[p.bat,p.bowl,p.field]:report.ratings;
       return <View key={p.id} style={{flex:1,minWidth:110}}>
         {txt(p.name,styles.heading)}
         {txt(p.role,styles.muted)}
         {txt(`Bat ${ratings[0]} · Bowl ${ratings[1]} · Field ${ratings[2]}`,styles.muted)}
         {txt(p.injury?.matchesRemaining?'Injured':`${Math.round(p.fatigue||0)}% fatigue`,styles.muted)}
         {txt(form.length?`${form.length} matches · ${form.reduce((sum,f)=>sum+f.runs,0)} runs · ${form.reduce((sum,f)=>sum+f.wickets,0)} wickets`:'No recent reports',styles.muted)}
         {txt(`$${(own?p.wage||0:E.contractDemand(p,club).wage).toLocaleString()}/season`,styles.muted)}
       </View>;
     })}</View>
     {button('Clear comparison',()=>setCompareIds([]),true)}
   </>,'player-comparison');
 }
 function recruitScouting(player){
   const watched=!!career.recruitWatch?.[player.id],report=E.scoutingReport(career,player);
   const {hand,style}=E.cricketTraits(player);
   return <>
     {txt(hand+'-hand bat'+(style?' · '+style:''),styles.muted)}
     {row('SCOUT ESTIMATE',`BAT ${report.ratings[0]} · BOWL ${report.ratings[1]} · FIELD ${report.ratings[2]}`)}
     {button(watched?'Stop scouting':'Scout '+player.name,()=>update(c=>E.toggleRecruitWatch(c,player.id)),true,!!m)}
     {watched&&(!report.observations.length?txt(player.sellerId===null?'Free agents have no scheduled club matches.':'Waiting for the player’s next appearance.',styles.muted):<>
       {txt(`${report.observations.length} observed appearances`,styles.eyebrow)}
       {report.observations.map((f,index)=>row(`${f.format} v ${f.opponent} · Season ${f.season}`,`${f.runs} runs · ${f.wickets} wickets`,index))}
     </>)}
   </>;
 }
 function recruitment(){const available=[...career.freeAgents.map(p=>({...p,source:'Free agents',club:'Free agent',sellerId:null})),...career.teams.filter(t=>t.id!==career.team).flatMap(t=>t.players.filter(p=>p.listed).map(p=>({...p,source:'Transfers',club:t.name,sellerId:t.id})))].filter(p=>(marketRole==='All'||p.role===marketRole)&&(marketSource==='All'||(marketSource==='Shortlist'?career.recruitShortlist?.includes(p.id):p.source===marketSource)));return <>{playerComparison()}{card(<>{txt('RECRUITMENT',styles.eyebrow)}{txt('Find your next match winner',styles.title)}{txt(`${team.players.length} / 20 squad places filled. Signings are available between matches. Clubs protect a minimum squad, a keeper and five bowling options.`,styles.muted)}{termPicker()}{row('PLAYER WAGES',`$${E.playerPayroll(team).toLocaleString()} / $${E.wageBudget(team).toLocaleString()} per season`)}{row('CLUB BALANCE',`$${(team.club?.balance||0).toLocaleString()}`)}<TextInput accessibilityLabel="Annual wage offer" placeholder="Annual wage offer (optional)" placeholderTextColor="#A5B4AE" value={recruitWage} onChangeText={setRecruitWage} keyboardType="number-pad" style={{color:'#F2F1E7',borderWidth:1,borderColor:'#486047',borderRadius:6,padding:10}}/><View style={styles.actions}>{['All','Shortlist','Free agents','Transfers'].map(v=>button(`${marketSource===v?'● ':''}${v}`,()=>setMarketSource(v),marketSource!==v))}</View><View style={styles.actions}>{['All','Batter','Keeper','All-rounder','Bowler'].map(v=>button(`${marketRole===v?'● ':''}${v}`,()=>setMarketRole(v),marketRole!==v))}</View></>)}{available.length?available.map(p=>{const demand=E.contractDemand(p,p.sellerId===null?null:career.teams[p.sellerId]),kind=E.contractTypeFor(p);return card(<>{row(p.name,p.role)}{txt(p.club,styles.eyebrow)}{recruitScouting(p)}{comparisonButton(p)}{button(career.recruitShortlist?.includes(p.id)?'Remove from shortlist':'Add to shortlist',()=>update(c=>E.shortlistRecruit(c,p.id)),true,!!m)}{E.recruitCover(p,team.players).map(cover=>txt(cover,styles.muted))}{txt(`${kind} contract · requests ${demand.term} season${demand.term>1?'s':''} (${demand.reason}) · $${demand.wage.toLocaleString()}/season`,styles.muted)}{p.sellerId!==null&&row('TRANSFER FEE',`$${E.transferFee(p).toLocaleString()}`)}{button(`Offer ${term}-season contract`,()=>{if(update(c=>E.signPlayer(c,p.id,term,recruitWage.trim()?Number(recruitWage):null)))setRecruitWage('');},false,!!m||team.players.length>=20||term<demand.term)}</>,p.id);}):txt('No players match these filters. Add targets from Recruitment or choose another filter.',styles.muted)}</>;}
 function contractPlanning(){
   const expiring=team.players.filter(p=>p.contract?.expires===career.season);
   const cover=Object.entries(expiring.reduce((roles,p)=>({...roles,[p.role]:(roles[p.role]||0)+1}),{}));
   return card(<>
     {txt('CONTRACTS ENDING THIS SEASON',styles.eyebrow)}
     {row('WAGE BUDGET',`$${E.playerPayroll(team).toLocaleString()} of $${E.wageBudget(team).toLocaleString()} per season`)}
     {cover.length?txt('Positions to cover if deals lapse · '+cover.map(([role,count])=>count+' '+role).join(' · '),styles.muted):txt('No contracts expire this season.',styles.muted)}
     {expiring.map(p=>{
       const demand=E.contractDemand(p,team);
       return row(p.name,`${p.role} · $${demand.wage.toLocaleString()}/season · ${demand.term}-season minimum`,p.id);
     })}
   </>,'contract-planning');
 }
 function contracts(){const availableTeams=career.teams.filter(t=>t.id!==career.team&&(career.competition!=="combined"||t.competition===team.competition)),destination=availableTeams.find(t=>t.id===buyer)?.id??availableTeams[0].id;return <>{contractPlanning()}{card(<>{txt('CONTRACTS & TRANSFERS',styles.eyebrow)}{txt('Keep the core. Make room.',styles.title)}{termPicker()}{txt('Cricket contracts distinguish pathway rookies from full players. Renewals and transfers must meet each player’s minimum requested term.',styles.muted)}{txt('TRANSFER DESTINATION',styles.eyebrow)}<View style={styles.actions}>{availableTeams.map(t=>button(`${destination===t.id?'● ':''}${t.short}`,()=>setBuyer(t.id),destination!==t.id))}</View>{txt('A player can move only when listed. Clubs protect at least 12 players, one wicketkeeper and five bowling options. Transfers are direct agreements. Player wages appear in your season accounts; transfer fees are outside this build.',styles.muted)}</>)}{[...team.players].sort((a,b)=>a.contract.expires-b.contract.expires).map(p=>{const demand=E.contractDemand(p,team),remaining=Math.max(0,p.contract.expires-career.season+1),inXI=team.xi.some(n=>team.players[n]?.id===p.id);return card(<>{row(p.name,p.role)}{txt(`${p.contract.type} contract · ${remaining} season${remaining===1?'':'s'} remaining · through season ${p.contract.expires}`,styles.eyebrow)}{row(`BAT ${p.bat} · BOWL ${p.bowl} · FIELD ${p.field}`,inXI?'PLAYING XI':'SQUAD PLAYER')}{txt(`Renewal request: ${demand.term} season${demand.term>1?'s':''} minimum · ${demand.reason} · $${demand.wage.toLocaleString()}/season`,styles.muted)}<View style={styles.actions}>{button(`Meet wage · $${demand.wage.toLocaleString()}/yr`,()=>update(c=>E.renewContract(c,p.id,term,demand.wage)),true,!!m||term<demand.term)}{button(`Offer 90% · $${Math.round(demand.wage*.9).toLocaleString()}/yr`,()=>update(c=>E.renewContract(c,p.id,term,Math.round(demand.wage*.9))),true,!!m||term<demand.term)}{button(p.listed?'Remove listing':'List for transfer',()=>update(c=>E.listPlayer(c,p.id,!p.listed)),true,!!m)}{button('Release player',()=>setPending({kind:'release',id:p.id,name:p.name}),true,!!m)}{p.listed&&button(`Transfer to ${career.teams[destination].short}`,()=>setPending({kind:'sell',id:p.id,to:destination,term,name:p.name}),true,!!m||term<demand.term)}</View></>,p.id);})}{card(<>{txt('RECENT MOVES',styles.eyebrow)}{career.transactions.slice(0,20).map((x,n)=>row(`S${x.season} · ${x.name} · ${x.type}${x.term?` · ${x.term}-season ${x.contractType||''} deal`:''}`,`${x.from===null?'Free agent':career.teams[x.from].short} → ${x.to===null?'Free agent':career.teams[x.to].short}`,n))}{!career.transactions.length&&txt('Your first signing starts here.',styles.muted)}</>)}</>;}
 function inningsPlayers(i,side,match=null){const id=i?.[side];if(!Number.isInteger(id))return [];const live=match?.players?.[id],stored=i.players?.[id];if(Array.isArray(live))return live;if(Array.isArray(stored))return stored;const lineup=i.lineups?.[id]||match?.lineups?.[id]||career.teams[id]?.xi||[];return lineup.map(n=>career.teams[id]?.players[n]);}
 function matchHighlights(innings) {
   const events=innings.flatMap((inning,index)=>{
     const items=(inning.highlights||[]).map(([balls,runs,wickets,event])=>{
       const type=typeof event==='number'?'Milestones':event==='target'?'Overs':'Wickets';
       const detail=type==='Milestones'?'Batter reaches '+event+' runs':event==='target'?'Target reached':'Wicket · '+event;
       return {balls,runs,wickets,type,detail,inning:index+1};
     });
     if(inning.highlightOver){
       const [balls,runs,wickets,overRuns,overWickets]=inning.highlightOver;
       items.push({balls,runs,wickets,type:'Overs',detail:`Standout over · ${overRuns} runs and ${overWickets} wickets`,inning:index+1});
     }
     return items.sort((a,b)=>a.balls-b.balls);
   });
   if(!events.length)return null;
   const filtered=highlightFilter==='All'?events:events.filter(event=>event.type===highlightFilter);
   return card(<>
     {txt('MATCH HIGHLIGHTS',styles.eyebrow)}
     <View style={styles.actions}>{['All','Wickets','Milestones','Overs'].map(type=>button(type,()=>setHighlightFilter(type),type!==highlightFilter))}</View>
     {filtered.map((event,index)=>row(`Innings ${event.inning} · ${E.overs(event.balls)} overs · ${event.runs}/${event.wickets}`,event.detail,index))}
     {!filtered.length&&txt('No highlights in this category.',styles.muted)}
   </>,'match-highlights');
 }
 function phaseTactics(format){
   if(!['T20','ODI'].includes(format)||m?.spectator||m?.result)return null;
   const plan=career.phaseTactics?.[format]?.[phaseChoice]||{};
   return card(<>
     {txt(E.FORMATS[format].name+' PHASE PLANS',styles.eyebrow)}
     <View style={styles.actions}>{E.TACTIC_PHASES.map(phase=>button(phase,()=>setPhaseChoice(phase),phaseChoice!==phase))}</View>
     {Object.entries(E.TACTICS).map(([kind,choices])=><View key={kind}>
       {row(kind.toUpperCase(),plan[kind]||'Team default')}
       <View style={styles.actions}>{[null,...choices].map(choice=>button(choice||'Team default',()=>update(c=>E.setPhaseTactic(c,format,phaseChoice,kind,choice)),(plan[kind]??null)!==choice,false,`${kind}: ${choice||'Team default'}`))}</View>
     </View>)}
   </>,'phase-plans');
 }
 function bowlingAnalysis(){
   const pos=inn.selectedBowler??inn.log[0]?.bowler,p=m.players[inn.bowl]?.[pos];
   if(!p)return null;
   const report=E.bowlerAnalysis(inn,pos,p);
   return <>
     {row('SPELL REVIEW',`${p.name} · ${report.fatigue}% fatigue`)}
     {report.common&&row('COMMON DELIVERY',`${report.common[0]} · ${report.common[1]} of ${report.sample}`)}
     {report.zone&&row('BOUNDARY SCORING AREA',report.zone[0]+' · '+report.zone[1]+' in this sample')}{report.costly?row('BOUNDARIES CONCEDED',`${report.costly[0]} · ${report.costly[1]} in this sample`):txt('No fours or sixes in this delivery sample.',styles.muted)}
   </>;
 }
 function declarationGuide(){
   const outlook=E.declarationOutlook(m);
   return <>
     {row('TIME LEFT',`Day ${outlook.time.day} · session ${outlook.time.session} · ${E.overs(outlook.time.remaining)} overs`)}
     {row('POSITION',`${outlook.lead>=0?'Lead':'Trail'} by ${Math.abs(outlook.lead)}${outlook.wicketTarget?' · up to '+outlook.wicketTarget+' wickets to take':''}`)}
     {row('CONDITIONS',`${m.conditions?.weather||'Unknown'} · ${m.conditions?.pitch||'Unknown'} pitch · ${outlook.ballAge} overs on the ball`)}
     {m.innings.length===3&&outlook.lead>=0&&row('TARGET IF YOU DECLARE',String(outlook.lead+1))}{row('ESTIMATED PITCH WEAR',outlook.pitchWear)}{txt(outlook.wear,styles.muted)}
   </>;
 }
 function batterApproaches(){
   if(m.spectator||inn.bat!==career.team)return null;
   return card(<>
     {txt('BATTING AGGRESSION',styles.eyebrow)}
     {[inn.striker,inn.non].map((position,index)=>{
       const p=m.players[inn.bat][position],current=m.batterAggression?.[p.id]??null;
       return <View key={p.id}>
         {row(p.name,`${E.cricketTraits(p).hand}-hand bat · ${index===0?'On strike':'Non-striker'}`)}
         <View style={styles.actions}>
           {[null,...E.BATTER_AGGRESSION].map(value=>button(value||'Team plan',()=>update(c=>E.setBatterAggression(c,p.id,value)),current!==value,false,`${p.name}: ${value||'Team plan'}`))}
         </View>
       </View>;
     })}
   </>,'individual-aggression');
 }
 function bowlingChange(){
   const midOver=inn.balls%6!==0||!!inn.overDeliveries;
   const batter=m.players[inn.bat][inn.striker];
   const options=E.bowlingOptionsNextOver(career),cap=E.bowlerLimit(career,inn);
   return <>
     {txt(midOver?'Queue a bowler for the next over.':'Choose a bowler for this over.',styles.muted)}
     {Number.isInteger(inn.queuedBowler)&&row('NEXT OVER',m.players[inn.bowl][inn.queuedBowler].name)}
     {options.map(({player,pos})=>{
       const matchup=E.bowlingMatchup(batter,player,m.conditions);
       const last=inn.lastBowledAt?.[pos],balls=inn.bowling[pos].balls;
       const rest=last===undefined?(balls?'Earlier spell':'Yet to bowl'):`${E.overs(inn.balls-last)} overs since last spell`;
       return <View key={player.id} style={styles.row}>
         <View style={{flex:1,minWidth:130}}>
           {txt(player.name,styles.heading)}
           {txt(`${matchup.arm}-arm ${matchup.style.toLowerCase()} · ${Math.round(player.fatigue||0)}% fatigue · ${rest}`,styles.muted)}
           {txt(Number.isFinite(cap)?`${E.overs(cap-balls)} overs left`:`${E.overs(balls)} overs bowled`,styles.muted)}
           {txt(`${matchup.turnsAway?'Turns away · ':matchup.surface?'Conditions suit · ':''}${matchup.line} · ${matchup.field==='Attacking'?'Attacking field':'Balanced field'}`,styles.muted)}
         </View>
         <View style={styles.actions}>{button(midOver?'Queue':'Bowl',()=>update(c=>E.queueBowler(c,pos)),true,false,(midOver?'Queue ':'Bowl with ')+player.name)}{button('Use matchup',()=>update(c=>{E.queueBowler(c,pos);E.setBatterBowlingPlan(c,batter.id,{...m.batterBowlingPlans?.[batter.id],line:matchup.line});const phase=E.matchPhase(c);if(c.phaseTactics?.[c.format]?.[phase]?.fielding)E.setPhaseTactic(c,c.format,phase,'fielding',matchup.field);else E.setFieldPreset(c,matchup.field);}),true,false,'Use matchup with '+player.name)}</View>
       </View>;
     })}
     {!options.length&&txt('No available change for the next over.',styles.muted)}
   </>;
 }
 function batterBowlingPlan(){
   return <>
     {txt('BOWLING TO THE PARTNERSHIP',styles.eyebrow)}
     {[inn.striker,inn.non].map((position,index)=>{
       const batter=m.players[inn.bat][position],figures=inn.batting[position];
       const plan=m.batterBowlingPlans?.[batter.id]||{};
       return <View key={batter.id}>
         {row(batter.name,`${figures.runs} off ${figures.balls} · ${index===0?'On strike':'Non-striker'}`)}
         {txt(`${E.cricketTraits(batter).hand}-hand · ${figures.fours} fours · ${figures.sixes} sixes`,styles.muted)}
         {[['line',E.DELIVERY_LINES],['length',E.DELIVERY_LENGTHS]].map(([key,choices])=><View key={key} style={styles.actions}>
           {[null,...choices].map(value=>button(value||'Auto '+key,()=>update(c=>E.setBatterBowlingPlan(c,batter.id,{...plan,[key]:value})),(plan[key]??null)!==value,false,`${batter.name}: ${value||'Auto '+key}`))}
         </View>)}
       </View>;
     })}
   </>;
 }
 function setMatchPanel(panel,value,setter){
   setter(value);
   if(career.arcade||!m)return;
   update(c=>{
     c.active.view??={};
     c.active.view[panel]=value;
   });
 }
 function resumeControls(){
   if(m.spectator||m.result||!inn)return null;
   const queued=m.players[inn.bowl]?.[inn.queuedBowler],batters=m.players[inn.bat]||[];
   return <>
     {queued&&row('QUEUED BOWLER',queued.name)}
     {inn.bat===career.team&&[inn.striker,inn.non].map(position=>{
       const p=batters[position],approach=m.batterAggression?.[p.id];
       return approach?row(p.name,approach,p.id):null;
     })}
     {inn.bowl===career.team&&[inn.striker,inn.non].map(position=>{
       const p=batters[position],plan=m.batterBowlingPlans?.[p.id];
       return plan?.line||plan?.length?row('Plan for '+p.name,[plan.line,plan.length].filter(Boolean).join(' · '),p.id):null;
     })}
   </>;
 }
 function chaseCard(){
   const forecast=E.chaseForecast(inn);
   if(!forecast)return null;
   const ballsLeft=fc?Math.min(forecast.ballsLeft,E.sessionOf(m).remaining):forecast.ballsLeft;
   const nextBalls=Math.min(18,ballsLeft);
   const runsForBlock=ballsLeft?Math.ceil(forecast.runsNeeded*nextBalls/ballsLeft):0;
   const neededRate=ballsLeft?forecast.runsNeeded*6/ballsLeft:0;
   const remaining=(m.players[inn.bat]||[]).slice(inn.next);
   const projected=inn.runs+Math.floor(forecast.currentRate*ballsLeft/6);
   return card(<>
     {txt(`CHASE · TARGET ${inn.target}`,styles.eyebrow)}
     {txt(`${forecast.runsNeeded} needed from ${ballsLeft} balls`,styles.heading)}
     {row('NEXT '+nextBalls+' BALLS',`Aim for ${runsForBlock} runs`)}
     {row('PACE',inn.balls?`${forecast.currentRate.toFixed(2)} per over · ${projected>=inn.target?'On pace':'Behind target pace'}`:'Waiting for the first delivery')}
     {row('REQUIRED RATE',neededRate.toFixed(2)+' per over')}
     {row('BATTERS STILL TO COME',remaining.map(p=>p.name).join(', ')||'None')}
   </>,'chase-progress');
 }
 function matchDecisions(match){
   const review=match.decisionReview||E.matchDecisionReview(career,match);
   if(!review.selection.length&&!review.decisions.length)return null;
   return card(<>
     {txt('YOUR MATCH DECISIONS',styles.eyebrow)}
     {review.selection.map(change=>row('Came into the XI: '+change.name,`${change.runs} runs · ${change.wickets} wickets`,change.name))}
     {review.decisions.map((decision,index)=><View key={index}>
       {row(decision.label,`Innings ${decision.inning} · ${E.overs(decision.at)} overs · ${decision.runs}/${decision.wickets} · ${decision.phase}${decision.target?' · Target '+decision.target:''}`)}
       {txt(decision.balls||decision.runsAfter||decision.wicketsAfter?`After the decision: ${decision.runsAfter} runs · ${decision.wicketsAfter} wickets · ${decision.balls} legal balls`:'No deliveries recorded for this decision.',styles.muted)}
     </View>)}
   </>,'match-decisions');
 }
 function scorecard(i,match=null,n=0){
   const batters=inningsPlayers(i,'bat',match),bowlers=inningsPlayers(i,'bowl',match);
   const totals=E.inningsScoreTotals(i);
   const batting=i.batting||[],bowling=i.bowling||[];
   const rate=(runs,balls,base)=>balls?(runs*base/balls).toFixed(base===100?1:2):'–';
   const line=(name,detail,values,key,header=false)=><View key={key} style={{flexDirection:'row',alignItems:'center',gap:3,paddingVertical:8,borderBottomWidth:1,borderColor:'#30433F'}}>
     <View style={{flex:1,minWidth:72}}>
       {txt(name,header?styles.eyebrow:{fontSize:14,fontWeight:'800'})}
       {detail&&txt(detail,styles.muted)}
     </View>
     {values.map((value,index)=><View key={index} style={{width:index===values.length-1?43:24,alignItems:'flex-end'}}>
       {txt(String(value),{fontSize:12,color:header?'#D9C279':'#F2F1E7',fontVariant:['tabular-nums']})}
     </View>)}
   </View>;
   const pending=batters.flatMap((player,pos)=>player&&pos>=(i.next??2)&&!batting[pos]?.balls&&!batting[pos]?.out?[player.name]:[]);
   return card(<>
     {row(career.teams[i.bat]?.name||'Batting side',`${i.runs}/${i.wickets}${i.declared?' dec':''} · ${E.overs(i.balls)} ov`)}
     {i.target&&row('Target',String(i.target))}
     {line('Batting',null,['R','B','4s','6s','SR'],'bat-header',true)}
     {batting.map((b,pos)=>{
       if(!b||!(pos<(i.next??2)||b.balls||b.out||b.runs))return null;
       const name=batters[pos]?.name||'Batter '+(pos+1);
       const atCrease=!i.done&&pos===i.striker;
       return line(name+(atCrease?' *':''),b.out?String(b.out).replace(/_/g,' '):'not out',
         [b.runs||0,b.balls||0,b.fours||0,b.sixes||0,rate(b.runs||0,b.balls,100)],'bat-'+pos);
     })}
     {row('Extras',`${totals.extraRuns} · b ${totals.extras.b} · lb ${totals.extras.lb} · wd ${totals.extras.wd} · nb ${totals.extras.nb}`)}
     {row('Total',`${i.runs}/${i.wickets} · ${E.overs(i.balls)} ov`)}
     {!!pending.length&&txt('Yet to bat: '+pending.join(', '),styles.muted)}
     {line('Bowling',null,['O','R','W','Econ'],'bowl-header',true)}
     {bowling.map((b,pos)=>b&&(b.balls||b.runs||b.wickets)?line(bowlers[pos]?.name||'Bowler '+(pos+1),null,
       [E.overs(b.balls||0),b.runs||0,b.wickets||0,rate(b.runs||0,b.balls,6)],'bowl-'+pos):null)}
     {bowling.some(b=>b&&(b.balls||b.runs||b.wickets))&&row('Bowling total',`${totals.bowlerRuns} runs · ${totals.bowlerWickets} wickets · ${E.overs(totals.bowlerBalls)} ov`)}
     {!!(totals.extras.b+totals.extras.lb||totals.runOuts)&&txt([
       totals.extras.b+totals.extras.lb?`${totals.extras.b+totals.extras.lb} byes and leg byes excluded from bowling runs`:null,
       totals.runOuts?`${totals.runOuts} run-out${totals.runOuts===1?'':'s'} excluded from bowling wickets`:null
     ].filter(Boolean).join(' · '),styles.muted)}
     {totals.bothFigures&&!totals.reconciled&&txt('Saved innings and player figures differ.',styles.muted)}
     {(i.fielding||[]).map((f,pos)=>f&&(f.catches||f.runouts||f.saved||f.drops)?row(bowlers[pos]?.name||'Fielder '+(pos+1),`${f.catches||0} catches · ${f.runouts||0} run-outs · ${f.saved||0} saved · ${f.drops||0} drops`,'field-'+pos):null)}
   </>,`scorecard-${n}-${i.bat}-${i.bowl}`);
 }
 function turningPoints(match){
   const overs=match.innings.flatMap(i=>i.highlightOver?[{team:career.teams[i.bat]?.short,values:i.highlightOver}]:[]);
   const best=overs.sort((a,b)=>(b.values[3]+8*b.values[4])-(a.values[3]+8*a.values[4]))[0];
   const managed=match.innings.filter(i=>i.bowl===career.team);
   const results={};
   for(const inning of managed){
     for(const [plan,[balls,wickets]] of Object.entries(inning.bowlingPlanResults||{})){
       const total=results[plan]??=[0,0];
       total[0]+=balls;
       total[1]+=wickets;
     }
   }
   const plans=Object.entries(results).sort((a,b)=>b[1][1]-a[1][1]||a[1][0]-b[1][0]);
   const chase=match.innings.find(i=>i.target&&i.runs>=i.target);
   return <>
     {best&&row('STANDOUT OVER',`${best.team} · ${E.overs(best.values[0])} · ${best.values[3]} runs, ${best.values[4]} wickets`)}
     {chase&&row('CHASE FINISH',`Target ${chase.target} reached at ${E.overs(chase.balls)} overs`)}
     {!!plans.length&&row('YOUR BOWLING PLANS',plans.map(([plan,[balls,wickets]])=>`${plan} · ${wickets} wkts in ${E.overs(balls)} overs`).join(' / '))}
   </>;
 }
 function matchTakeaways(match,formatKey=match?.format||activeFormat){if(!match?.innings?.length)return null;const batting=[],bowling=[],fielding=[];for(const inning of match.innings){const batters=inningsPlayers(inning,'bat',match),bowlers=inningsPlayers(inning,'bowl',match);batters.forEach((p,pos)=>{const line=inning.batting?.[pos];if(p&&line&&(line.runs||0)>0)batting.push({name:p.name,team:match.teams?.[inning.bat]?.name||career.teams[inning.bat]?.name||'',runs:line.runs||0,balls:line.balls||0});});bowlers.forEach((p,pos)=>{const line=inning.bowling?.[pos];if(p&&line&&(line.wickets||0)>0)bowling.push({name:p.name,team:match.teams?.[inning.bowl]?.name||career.teams[inning.bowl]?.name||'',wickets:line.wickets||0,runs:line.runs||0,balls:line.balls||0});const field=inning.fielding?.[pos];if(p&&field&&((field.catches||0)+(field.runouts||0)+(field.saved||0))>0)fielding.push({name:p.name,catches:field.catches||0,runouts:field.runouts||0,saved:field.saved||0});});}const topBat=batting.sort((a,b)=>b.runs-a.runs||a.balls-b.balls)[0],topBowl=bowling.sort((a,b)=>b.wickets-a.wickets||a.runs-b.runs)[0],topField=fielding.sort((a,b)=>(b.catches+b.runouts+b.saved)-(a.catches+a.runouts+a.saved))[0],c=match.conditions||{},surfaceNote=c.weather==='Overcast'?'Overcast skies made swing bowling more dangerous.':c.pitch==='Green'?'The green pitch gave pace bowlers extra help early.':c.pitch==='Dry'?'The dry pitch offered more grip for spin as the match wore on.':c.pitch==='Slow'?'The slow outfield made boundary scoring harder and rewarded good running.':c.outfield==='Fast'?'The fast outfield helped well-placed shots reach the rope.':c.weather==='Hot'||c.weather==='Humid'?'Heat and humidity increased the physical demands on both teams.':'The balanced conditions gave both teams a fair contest.';return card(<>{txt('MATCH REPORT',styles.eyebrow)}{txt(match.result||'Match complete',styles.heading)}{row('CONDITIONS',`${c.pitch||'Unknown'} · ${c.weather||'Unknown'} · ${c.outfield||'Unknown'}`)}{topBat&&row('TOP SCORE',`${topBat.name} · ${topBat.runs} (${topBat.balls})`,`report-bat-${topBat.name}`)}{topBowl&&row('BOWLING IMPACT',`${topBowl.name} · ${topBowl.wickets}/${topBowl.runs} · ${E.overs(topBowl.balls)} overs`,`report-bowl-${topBowl.name}`)}{topField&&row('FIELDING IMPACT',`${topField.name} · ${topField.catches} catches · ${topField.runouts} run-outs · ${topField.saved} saved`,`report-field-${topField.name}`)}{turningPoints(match)}{matchDecisions(match)}{txt(surfaceNote,styles.muted)}{txt('Use the scorecard below for every batting and bowling figure.',styles.muted)}</>,'match-takeaways');}
 function inningsSelector(innings,key,match=null){
   if(!innings.length)return null;
   const selected=inningChoice?.key===key&&inningChoice.index<innings.length?inningChoice.index:match&&!match.result?innings.length-1:0;
   return <>
     {innings.length>1&&<View style={styles.actions}>{innings.map((i,index)=>button(
       `${i.limit===6?'SO':'Inn'} ${index+1} · ${career.teams[i.bat]?.short||'XI'}`,
       ()=>setInningChoice({key,index}),index!==selected,false,
       `Innings ${index+1}: ${career.teams[i.bat]?.name||'Batting side'}, ${i.runs} for ${i.wickets}`,index===selected
     ))}</View>}
     {scorecard(innings[selected],match,selected)}
   </>;
 }
 function openLiveScorecard(){
   setInningChoice(null);
   setScoreFixture('live');
   setTab('Scorecard');
 }
 function scorecardView(){
   const active=scoreFixture==='live'?m:null;
   const fixture=active||(scoreFixture==='live'?career.fixtures.filter(f=>f.result).at(-1):career.fixtures.find(f=>String(f.id)===String(scoreFixture)&&f.result));
   if(!fixture)return card(<>{txt('No scorecard yet',styles.heading)}{button('Matchday',()=>setTab('Fixtures'),true)}</>);
   const names=[fixture.home,fixture.away].map(id=>career.teams[id]?.name||'XI').join(' v ');
   const innings=fixture.innings||[];
   return <>
     {card(<>
       {txt('SCORECARD',styles.eyebrow)}{txt(names,styles.heading)}
       {fixture.result&&txt(fixture.result,styles.muted)}
       {!innings.length&&txt('Play the first ball to open the scorecard.',styles.muted)}

     </>,'scorecard-header')}
     {inningsSelector(innings,`${career.season}:${active?'live':fixture.id}`,active)}
     {fixture.result&&matchHighlights(innings)}
     {fixture.result&&matchTakeaways(fixture,fixture.format||activeFormat)}
   </>;
 }
 function archivedScorecards(){
   const [,seasonText,idText]=tab.split(/[: ]/),seasonEntry=career.history.find(h=>h.season===Number(seasonText));
   const f=seasonEntry?.fixtures.find(item=>String(item.id)===String(idText))||seasonEntry?.fixtures[Number(idText)];
   return f?.innings?.length?<>{button('History',()=>setTab('History'),true)}{inningsSelector(f.innings,tab)}{matchHighlights(f.innings)}{f.decisionReview&&matchDecisions(f)}</>:card(txt('Archived scorecard unavailable',styles.heading));
 }
 function reportScorecards(){
   const id=Number(tab.split(' ')[1]),f=career.fixtures.find(item=>item.id===id)||career.fixtures[id];
   return f?.innings?.length?<>{inningsSelector(f.innings,tab)}{matchHighlights(f.innings)}{f.decisionReview&&matchDecisions(f)}</>:card(txt('Match report unavailable',styles.heading));
 }
 function auctionView(){const a=career.auction,current=a.current,player=current?career.freeAgents.find(p=>p.id===current.playerId):null,potential=player?(player.role==='Bowler'?player.potential.bowl:player.role==='All-rounder'?(player.potential.bat+player.potential.bowl)/2:player.potential.bat):0,maxBid=E.auctionBidLimit(career),eligible=player?E.auctionPlayerEligible(career,player.id):false;return <>{card(<>{txt('FRANCHISE PLAYER AUCTION',styles.eyebrow)}{txt(a.complete?'Auction complete':'Build your squad under the purse',styles.title)}{txt(`${team.players.length} / 15 players · ${a.budgets[career.team]} credits remaining · ${a.remaining.length} lots left. The purse is an auction budget only. Four credits are reserved for each starting XI place still needed, plus one per bench place; wages and wider club finances are outside this release.`,styles.muted)}{player&&<>{txt(`LOT ${a.sold.length+1} · ${player.role.toUpperCase()}`,styles.eyebrow)}{txt(player.name,styles.heading)}{txt(`${player.role} · BAT ${player.bat} · BOWL ${player.bowl} · FIELD ${player.field} · Potential ${Math.round(potential)}`,styles.muted)}{txt(`ROUND ${current.round} OF 3 · ${4-current.round} bid chance${current.round===3?'':'s'} remaining`,styles.eyebrow)}{txt(current.highestTeam===null?'Current highest bid: none · opening bid 1 credit':`Current highest bid: ${current.highestBid} credits · ${career.teams[current.highestTeam].name}`,styles.heading)}{txt('You and every rival team can bid once per round. Raise the current bid or pass this round; the lot is awarded after round three.',styles.muted)}{!eligible&&txt('This player would leave too few squad places to complete your XI. Keep room for a wicketkeeper, five bowling options and eleven players.',styles.muted)}<View style={styles.actions}>{[1,3,5].map(n=>button(current.highestBid?`Raise +${n}`:`Bid ${n}`,()=>update(c=>E.bidAtAuction(c,n)),false,!!m||current.highestBid+n>maxBid||!eligible))}{button('Pass this round',()=>update(c=>E.bidAtAuction(c,0)),true,!!m)}</View>{button('Simulate rest of auction',()=>update(E.simulateAuction),true,!!m)}</>}</>)}{a.last&&card(<>{txt('LATEST RESULT',styles.eyebrow)}{txt(`${a.last.player} → ${a.last.team}`,styles.heading)}{txt(`${a.last.price} credits${a.last.userWon?' · signed to your franchise':''}`,styles.muted)}</>)}{card(<>{txt('FRANCHISE SQUADS',styles.eyebrow)}{career.teams.map(t=>row(t.name,`${t.players.length}/15 · ${a.budgets[t.id]} credits`,t.id))}</>)}{a.complete&&card(<>{txt('YOUR AUCTION PICKS',styles.eyebrow)}{team.players.map(p=>row(p.name,p.role,p.id))}{button('Begin season',()=>update(E.beginSeason),false,!!E.squadIssue(team))}</>)}</>;} function history(){const h=career.history.find(h=>h.season===historySeason)||career.history.at(-1),multi=h?.formatMode==='ALL',fmt=multi?(career.viewFormat||'T20'):h?.format||'T20',comps=career.competition==='combined'?E.competitionKeys(career):[career.competition],histFixtures=h?(multi?h.fixtures.filter(f=>(f.format||'T20')===fmt):h.fixtures):[],stats=multi?(h.formatStats?.[fmt]||[]):h?.stats||[];return <>{card(<>{txt('SEASON HISTORY',styles.eyebrow)}{txt('Your club, year after year',styles.title)}<View style={styles.actions}>{career.history.map(h=>button(`Season ${h.season}`,()=>setHistorySeason(h.season),h.season!==(historySeason||career.history.at(-1)?.season)))}</View>{multi&&txt(`Showing ${E.FORMATS[fmt].name} results. Change Format View above to review another format.`,styles.muted)}{!h&&txt('Finish the current season and start the next to archive its results here.',styles.muted)}</>)}{h?.gradeMovement&&card(<>{txt('GRADE CRICKET',styles.eyebrow)}{row('DIVISION PLAYED',h.gradeMovement.division)}{row('PROMOTED',h.gradeMovement.promoted)}{row('RELEGATED',h.gradeMovement.relegated)}</>,'grade-history')}{h&&<>{card(<>{txt(`SEASON ${h.season} · ${E.FORMATS[fmt]?.name||'All formats'}`,styles.eyebrow)}{comps.map(key=>{const rows=multi?h.formatTables?.find(x=>x.competition===key&&x.format===fmt)?.rows||[]:career.competition==='combined'?h.table.find(x=>x.competition===key)?.rows||[]:h.table,champion=multi?h.champion?.[`${key}:${fmt}`]:career.competition==='combined'?h.champion[key]:h.champion;return <View key={key}>{career.competition==='combined'&&txt(E.COMPETITIONS[key].label,styles.heading)}{txt(`${career.teams[champion]?.name||'Champion'} — Champions`,styles.heading)}{rows.map((t,n)=>row(`${n+1}. ${t.name}`,`${t.pts} pts · ${t.w}W ${t.l}L`,`${key}:${t.id}`))}</View>})}{txt('RUN LEADERS',styles.eyebrow)}{[...stats].sort((a,b)=>b.runs-a.runs).slice(0,5).map(p=>row(`${p.name} · ${p.team}`,`${p.runs} runs`,p.id))}</>)}{h.retirements?.length>0&&card(<>{txt('RETIREMENTS & NEW PLAYERS',styles.eyebrow)}{h.retirements.map((r,n)=>row(`${r.name} retired at ${r.age}`,`${r.team} · replaced by ${r.replacement}`,n))}</>)}{h.boardReview&&card(<>{txt('BOARD REVIEW',styles.eyebrow)}{txt(`${h.boardReview.met}/${h.boardReview.total} objectives completed · ${career.competition==='world'?(h.boardReview.approved?'national targets met':'national targets missed'):(h.boardReview.approved?'board confidence improved':'board confidence fell')}`,styles.heading)}</>)}{histFixtures.map(f=>card(<>{txt(`${f.format?E.FORMATS[f.format].name+' · ':''}${f.stage} · ${career.teams[f.home].short} v ${career.teams[f.away].short}${career.competition==='combined'?` · ${E.COMPETITIONS[f.competition].label}`:''}`,styles.heading)}{txt(f.result,styles.muted)}{button('View archived scorecard',()=>setTab(`Archive ${h.season}:${f.id}`),true)}</>,f.id))}</>}</>;}function fixturesView(){
 const scope=career.competition==="combined"?(career.viewCompetition||E.careerCompetition(career)):career.competition,leagueFixtures=career.fixtures.filter(f=>(f.competition||career.competition)===scope&&(career.calendarMode||career.formatMode!=='ALL'||(f.format||'T20')===(career.viewFormat||'T20'))),roundNo=f=>career.calendarMode?f.calendarRound:f.round,currentRound=E.currentRound(career,scope,career.viewFormat||career.format),scopeNext=m?leagueFixtures.find(f=>f.id===m.fixture):leagueFixtures.find(f=>!f.result),rounds=[...new Set(leagueFixtures.map(roundNo))],selectedRound=fixtureRound==='All'?null:fixtureRound==='Current'?currentRound:Number(fixtureRound),shown=leagueFixtures.filter(f=>(selectedRound===null||roundNo(f)===selectedRound)&&(fixtureStatus==='All'||(fixtureStatus==='Unplayed'?!f.result:!!f.result))&&(!fixtureTeamFilter||[career.teams[f.home].name,career.teams[f.away].name].some(n=>n.toLowerCase().includes(fixtureTeamFilter.toLowerCase()))));
 const leagueRounds=[...new Set(leagueFixtures.filter(f=>f.stage==='League').map(roundNo))],completedRounds=leagueRounds.filter(r=>leagueFixtures.filter(f=>f.stage==='League'&&roundNo(f)===r).every(f=>f.result)),summaryRound=completedRounds.at(-1),summaryFixtures=summaryRound===undefined?[]:leagueFixtures.filter(f=>f.stage==='League'&&roundNo(f)===summaryRound&&f.result),throughRound={...career,fixtures:leagueFixtures.filter(f=>f.result&&f.stage==='League'&&roundNo(f)<=summaryRound)},beforeRound={...career,fixtures:leagueFixtures.filter(f=>f.result&&f.stage==='League'&&roundNo(f)<summaryRound)},summaryTable=summaryRound===undefined?[]:E.table(throughRound),beforeTable=summaryRound===undefined?[]:E.table(beforeRound),roundStats=summaryRound===undefined?[]:E.leaders({...career,fixtures:summaryFixtures}),bestRuns=[...roundStats].sort((a,b)=>b.runs-a.runs)[0],bestWickets=[...roundStats].sort((a,b)=>b.wickets-a.wickets||a.conceded-b.conceded)[0],roundGames=currentRound===null?[]:leagueFixtures.filter(f=>roundNo(f)===currentRound),roundDone=roundGames.filter(f=>f.result).length;
 const compactCard=(children,key)=><View key={key} style={[styles.card,{padding:14,marginBottom:9}]}>{children}</View>,roundLabel=currentRound===null?'Season complete':`${leagueFixtures.find(f=>roundNo(f)===currentRound)?.format?E.FORMATS[leagueFixtures.find(f=>roundNo(f)===currentRound).format].name+' · ':''}${leagueFixtures.find(f=>roundNo(f)===currentRound)?.stage||'Round'} ${currentRound}`;
 return <><Animated.View style={{transform:[{scale:roundPulse}]}}>{compactCard(<>{txt('MATCHDAY',styles.eyebrow)}{txt(roundLabel,{...styles.heading,fontSize:24})}{E.gradeDivision(career)&&row('YOUR GRADE DIVISION',E.gradeDivision(career))}{txt(currentRound===null?'All scheduled fixtures are complete.':`${roundDone}/${roundGames.length} matches complete · Prepare your match or simulate it when you are ready.`,styles.muted)}{scopeNext&&txt(`NEXT UP · ${career.teams[scopeNext.home].short} v ${career.teams[scopeNext.away].short}${scopeNext.home===career.team||scopeNext.away===career.team?' · YOUR MATCH':' · AI MATCH'}`,{...styles.heading,color:'#E8D15D',marginTop:6})}{scopeNext&&!m&&<View style={styles.actions}>{scopeNext.home===career.team||scopeNext.away===career.team?<>{button('Prepare my match',()=>setTab('Match preview'),false,!playableNext||busy)}{button('Simulate my match',simulate,true,!playableNext||busy)}</>:<>{button('Simulate next match',()=>simulateFixture(scopeNext.id,false),false,busy)}{button('Watch next match',()=>simulateFixture(scopeNext.id,true),true,busy)}</>}</View>}{m&&button(m.result?'Save result & return to matchday':'Resume current match',()=>{if(m.result){update(E.commit);setTab('Fixtures');}else setTab('Match centre');},true)}</>, 'matchday-top')}</Animated.View>
 {summaryRound!==undefined&&<>{button(showRoundRecap?`Hide Round ${summaryRound} recap`:`Show Round ${summaryRound} recap`,()=>setShowRoundRecap(!showRoundRecap),true)}{showRoundRecap&&compactCard(<>{txt(`ROUND ${summaryRound} RECAP`,styles.eyebrow)}{summaryFixtures.map(f=>row(`${career.teams[f.home].short} v ${career.teams[f.away].short}`,f.result,f.id))}{bestRuns?.runs>0&&row('Top scorer',`${bestRuns.name} · ${bestRuns.runs}`, 'runs')}{bestWickets?.wickets>0&&row('Top wicket taker',`${bestWickets.name} · ${bestWickets.wickets}`, 'wickets')}{summaryTable.slice(0,4).map((t,n)=>{const old=beforeTable.findIndex(x=>x.id===t.id)+1,change=old?old-(n+1):0;return row(`${n+1}. ${t.short}`,`${change>0?'↑ '+change:change<0?'↓ '+Math.abs(change):'—'} · ${t.pts} pts`,t.id);})}</>,'round-recap')}</>}
 <View style={[styles.actions,{marginVertical:6}]}>{button(showFixtureFilters?'Hide filters':'Filters',()=>setShowFixtureFilters(!showFixtureFilters),true)}{button(fixtureRound==='Current'?'Current round':'All rounds',()=>setFixtureRound(fixtureRound==='Current'?'All':'Current'),true)}{button(fixtureStatus,()=>setFixtureStatus(fixtureStatus==='All'?'Unplayed':fixtureStatus==='Unplayed'?'Completed':'All'),true)}</View>
 {showFixtureFilters&&compactCard(<>{txt('ROUND',styles.eyebrow)}<View style={styles.actions}>{button(`${fixtureRound==='Current'?'● ':''}Current`,()=>setFixtureRound('Current'),fixtureRound!=='Current')}{button(`${fixtureRound==='All'?'● ':''}All rounds`,()=>setFixtureRound('All'),fixtureRound!=='All')}{rounds.map(r=>button(`${fixtureRound===r?'● ':''}R${r}`,()=>setFixtureRound(r),fixtureRound!==r))}</View><TextInput accessibilityLabel="Search fixtures by team" placeholder="Search team" placeholderTextColor="#81958E" value={fixtureTeamFilter} onChangeText={setFixtureTeamFilter} style={{backgroundColor:'#0B1B1C',color:'#E6ECE8',borderWidth:1,borderColor:'#3B5650',padding:10,minHeight:40,marginVertical:5,borderRadius:6}}/><View style={styles.actions}>{['All','Unplayed','Completed'].map(v=>button(`${fixtureStatus===v?'● ':''}${v}`,()=>setFixtureStatus(v),fixtureStatus!==v))}</View></>) }
 {m&&txt('A match is in progress. Finish it or return to it before moving to the next fixture.',styles.muted)}
 {shown.length?shown.map(f=>{const own=f.home===career.team||f.away===career.team,active=m?.fixture===f.id,isNext=scopeNext?.id===f.id,locked=!f.result&&!active&&(!isNext||roundNo(f)!==currentRound),status=f.result?'FULL TIME':active?'IN PROGRESS':locked?(roundNo(f)!==currentRound?`ROUND ${currentRound} FIRST`:'PLAY THE MATCH ABOVE FIRST'):own?'YOUR NEXT MATCH':'NEXT AI MATCH';return <View key={f.id} style={{paddingVertical:6,borderBottomWidth:1,borderColor:'#304648'}}><View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:10,flexWrap:'wrap'}}>{txt(`${f.calendarMonth?f.calendarMonth+' · ':''}${f.format?E.FORMATS[f.format].name+' · ':''}${f.tournament?f.tournament+' · ':''}${f.stage.toUpperCase()} · R${roundNo(f)}`,{...styles.eyebrow,marginBottom:0})}{txt(status,{fontSize:11,color:'#E8D15D',fontWeight:'700'})}</View><View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:10,flexWrap:'wrap'}}>{txt(`${career.teams[f.home].short} v ${career.teams[f.away].short}`,{...styles.heading,fontSize:16,marginBottom:0})}{f.result&&button('Report & scorecard',()=>{setScoreFixture(String(f.id));setTab('Scorecard');},true)}</View></View>;}):txt('No fixtures match these filters.',styles.muted)}</>;
 }
 function moraleCard(){const score=E.teamMorale(career,career.team,activeFormat),label=score>=62?'Confident':score<=42?'Under pressure':'Steady',results=[...(career.history||[]).flatMap(h=>h.fixtures||[]),...(career.fixtures||[])].filter(f=>f.result&&(f.home===career.team||f.away===career.team)).slice(-5).map(f=>f.winner===career.team?'W':f.winner===null?'D':'L');return card(<>{txt('DRESSING ROOM',styles.eyebrow)}{txt('Team morale',styles.heading)}{row('CONFIDENCE',label+' · '+score+'/100')}{row('RECENT RESULTS',results.length?results.join(' · '):'First match ahead')}{txt('Recent results and your captain’s leadership shape the squad’s confidence in the next match.',styles.muted)}</>,'team-morale');}
 function careerRecordsView(){const fixtures=[...(career.history||[]).flatMap(h=>h.fixtures||[]),...(career.fixtures||[])].filter(f=>f.result),innings=fixtures.flatMap(f=>f.innings||[]),batRows=innings.filter(i=>i.bat===career.team).flatMap(i=>(i.batting||[]).map((b,pos)=>({b,p:(i.players?.[i.bat]||[])[pos],opponent:career.teams[i.bowl]?.short||'Opposition'}))).filter(x=>x.p),bowlRows=innings.filter(i=>i.bowl===career.team).flatMap(i=>(i.bowling||[]).map((b,pos)=>({b,p:(i.players?.[i.bowl]||[])[pos],opponent:career.teams[i.bat]?.short||'Opposition'}))).filter(x=>x.p),bestBat=[...batRows].sort((a,b)=>(b.b.runs||0)-(a.b.runs||0)||(a.b.balls||0)-(b.b.balls||0))[0],bestBowl=[...bowlRows].sort((a,b)=>(b.b.wickets||0)-(a.b.wickets||0)||(a.b.runs||0)-(b.b.runs||0))[0],highest=[...innings.filter(i=>i.bat===career.team)].sort((a,b)=>(b.runs||0)-(a.runs||0))[0];return card(<>{txt('CAREER RECORDS',styles.eyebrow)}{txt('Your best performances',styles.heading)}{bestBat?row('HIGHEST INDIVIDUAL SCORE',bestBat.p.name+' · '+bestBat.b.runs+' ('+bestBat.b.balls+') v '+bestBat.opponent):txt('Batting records will appear after your first match.',styles.muted)}{bestBowl?row('BEST BOWLING',bestBowl.p.name+' · '+bestBowl.b.wickets+'/'+bestBowl.b.runs+' v '+bestBowl.opponent):txt('Bowling records will appear after your first match.',styles.muted)}{highest?row('HIGHEST TEAM TOTAL',(career.teams[career.team]?.short||'Team')+' · '+highest.runs+'/'+highest.wickets):null}</>,'career-records');}
 function seasonReview(){
   const season=career.history.find(entry=>entry.season===historySeason)||career.history.at(-1);
   const review=season?.squadReview||(!season&&E.seasonComplete(career)?E.seasonSquadReview(career):null);
   if(!review)return null;
   const improved=review.players.filter(p=>p.improvement>0).sort((a,b)=>b.improvement-a.improvement).slice(0,5);
   const regulars=review.players.filter(p=>p.appearances>0&&p.appearances>=review.matches/2).sort((a,b)=>b.appearances-a.appearances);
   return card(<>
     {txt(`SEASON ${season?.season||career.season} SQUAD REVIEW`,styles.eyebrow)}
     {txt('IMPROVED',styles.eyebrow)}
     {improved.length?improved.map(p=>row(p.name,`+${p.improvement} rating points`,p.id)):txt('No recorded rating gains.',styles.muted)}
     {txt('REGULARS',styles.eyebrow)}
     {regulars.length?regulars.map(p=>row(p.name,`${p.appearances}/${review.matches} matches`,p.id)):txt('No regulars recorded this season.',styles.muted)}
     {season?.playerGoals?.length>0&&<>{txt('PLAYER GOALS',styles.eyebrow)}{season.playerGoals.map(goal=>row(goal.name,`${goal.complete?'Achieved':'Missed'} · ${goal.label} · ${goal.progress}/${goal.target}`,goal.id))}</>}{txt('COVER FOR NEXT SEASON',styles.eyebrow)}
     {review.gaps.length?review.gaps.map(([role,available,target])=>row(role,`${available} under contract · aim for ${target}`,role)):txt('All three roles meet the suggested squad depth.',styles.muted)}
   </>,'squad-season-review');
 }
 function xiComparison(fixtures){
   const comparison=E.compareFixtureXIs(career,fixtures);
   return card(<>
     {txt('COMPARE UPCOMING XIs',styles.eyebrow)}
     {comparison.selections.map(({fixture:f,planned,issue},index)=>{
       const opponent=career.teams[f.home===career.team?f.away:f.home];
       return <View key={f.id}>{row(`Match ${index+1} · ${opponent.short} · ${f.format||career.format}`,planned?'Saved XI':'Format XI')}{issue&&txt(issue,styles.muted)}</View>;
     })}
     {comparison.players.map(({player,selected,appearances,rest})=><View key={player.id}>
       {row(player.name,`${appearances}/${fixtures.length} selected · ${Math.round(player.fatigue||0)}% fatigue`)}
       {txt(selected.map((plays,index)=>`${index+1} ${plays?'XI':'Out'}`).join(' · '),styles.muted)}
       {rest.length>0&&appearances>=2&&txt('Rest option: '+rest.map(option=>`match ${fixtures.findIndex(f=>f.id===option.fixture)+1} for ${option.reserve}`).join(' · '),styles.muted)}
     </View>)}
   </>,'xi-comparison');
 }
 function injuriesView(){
   const injuries=E.injuryOutlook(career);
   if(!injuries.length)return null;
   const opponent=f=>career.teams[f.home===career.team?f.away:f.home].short;
   return card(<>
     {txt('INJURIES & COVER',styles.eyebrow)}
     {injuries.map(({player,missed,cover,returnFixture,matchesToReturn})=><View key={player.id}>
       {row(player.name,`${player.injury.type||'Injured'} · ${matchesToReturn} team fixtures to recover`)}
       {returnFixture&&txt(`Estimated return: Round ${returnFixture.round} v ${opponent(returnFixture)}`,styles.muted)}
       {!!missed.length&&txt('Likely to miss: '+missed.map(f=>`R${f.round} v ${opponent(f)}`).join(' · '),styles.muted)}
       {cover.map(({fixture,reserve})=><View key={fixture}>
         {txt(reserve?`Cover: ${reserve}`:'No fit same-role reserve keeps the XI balanced.',styles.muted)}
         {button('Review affected XI',()=>setTab('Plan fixture '+fixture),true,!!m,`Review ${player.name} cover for fixture ${fixture}`)}
       </View>)}
     </View>)}
   </>,'injury-outlook');
 }
 function successionView(){
   const needs=E.successionNeeds(career);
   return card(<>
     {txt('SUCCESSION PLAN',styles.eyebrow)}
     {!needs.length&&txt('No first-choice players aged 34+ or out of contract this season.',styles.muted)}
     {needs.map(({player,youth,reserve,recruit})=><View key={player.id} style={{marginBottom:12}}>
       {row(player.name,`${player.role} · age ${player.age}${player.contract?.expires<=career.season?' · deal expires':''}`)}
       {[[youth,'Academy'],[reserve,'Reserve'],[recruit,'Market']].map(([candidate,source])=>{
         if(!candidate)return row(source,'No same-role candidate',source);
         const ratings=source==='Market'?E.scoutingReport(career,candidate).ratings:[candidate.bat,candidate.bowl,candidate.field];
         return <View key={source} style={styles.row}>
           <View style={{flex:1,minWidth:125}}>
             {txt(`${source} · ${candidate.name} · age ${candidate.age}`,styles.heading)}
             {txt(`Bat ${ratings[0]} · Bowl ${ratings[1]} · Field ${ratings[2]}`,styles.muted)}
           </View>
           {comparisonButton(candidate)}
         </View>;
       })}
     </View>)}
     {playerComparison()}
   </>,'succession-plan');
 }
 function rotationCalendar(){
   const {upcoming,workload}=E.selectionCalendar(career);
   return card(<>
     {txt('FIXTURES & ROTATION',styles.eyebrow)}{upcoming.length>1&&button(showXIComparison?'Hide XI comparison':'Compare next four XIs',()=>setShowXIComparison(!showXIComparison),true)}{showXIComparison&&upcoming.length>1&&xiComparison(upcoming.slice(0,4))}
     {upcoming.slice(0,futureFixtureCount).map(f=>{
       const opponent=career.teams[f.home===career.team?f.away:f.home];
       const plan=E.fixtureSelection(career,f);
       return <View key={f.id}>
         {row(`${f.calendarMonth||'Round '+f.round} · ${f.format||career.format}`,`${f.home===career.team?'Home':'Away'} v ${opponent.name}`)}
         {plan.issue&&txt(plan.issue,styles.muted)}
         {button(plan.planned?'Edit XI v '+opponent.name:'Plan XI v '+opponent.name,()=>setTab('Plan fixture '+f.id),true,!!m)}
       </View>;
     })}
     {!upcoming.length&&txt('No scheduled fixtures left this season.',styles.muted)}{upcoming.length>futureFixtureCount&&button('Show more fixtures',()=>setFutureFixtureCount(count=>count+6),true)}
     {txt('WORKLOAD · LAST FIVE TEAM MATCHES',styles.eyebrow)}
     {workload.slice(0,8).map(({player,appearances})=>row(player.name,`${appearances} played · ${Math.round(player.fatigue||0)}% fatigue${player.injury?.matchesRemaining?' · injured':''}`,player.id))}
     {button('Review squad',()=>setTab('Squad'),true)}
   </>,'rotation-calendar');
 }
 function promotionRace(){
   const race=E.gradeRace(career);
   if(!race)return null;
   const status=race.clinched?`${race.target} secured`:race.possible?(race.target==='Promotion'?'Finish first across the formats to go up.':'Finish above at least one club across the formats to stay up.'):(race.target==='Promotion'?'Promotion is out of reach.':'Relegation is confirmed.');
   return card(<>
     {txt('GRADE CRICKET RACE',styles.eyebrow)}
     {txt(status,styles.heading)}
     {txt('League places from each format are added together. A lower total is better.',styles.muted)}
     {row(team.name,`Rank total ${race.own.rank+E.careerFormats(career).length} · ${race.own.games} league games left`)}
     {race.formatRaces.map(f=>row(E.FORMATS[f.format].name,`#${f.position} · ${f.games} left · ${f.gap>0?`${f.gap} pts behind ${f.target}`:`${f.points} pts`} · ${f.winPoints} pts per win`,f.format))}
     {race.rivals.map(r=>row(r.name,`Rank total ${r.rank+E.careerFormats(career).length} · ${r.games} left`,r.id))}
   </>,'promotion-race');
 }
 function matchConditionsReport(conditions) {
   if(!conditions)return null;
   const assessment=E.assessMatchConditions(conditions);
   return <>
     {row('PITCH',conditions.pitch)}
     {row('WEATHER',conditions.weather)}
     {row('OUTFIELD',conditions.outfield)}
     {txt(E.pitchPreview(conditions),styles.muted)}
     {row('SELECTION TIP',assessment.selection)}
     {row('TOSS GUIDE',assessment.toss)}
   </>;
 }
 function openingBowlers(format,fixtureId,xi) {
   const stored=career.openingPlan;
   const choices=stored?.fixture===fixtureId&&stored.season===career.season?stored.bowlers:[];
   const bowlers=xi.map(index=>team.players[index]).filter(p=>p&&E.isBowler(p));
   return card(<>
     {txt('OPENING BOWLERS',styles.eyebrow)}
     {txt('These players take the first two overs of your first innings in the field.',styles.muted)}
     <View style={styles.actions}>{[0,1].map(slot=>button(`Over ${slot+1} · ${bowlers.find(p=>p.id===choices[slot])?.name||'Auto'}`,()=>setOpeningSlot(openingSlot===slot?null:slot),true,!!m))}</View>
     {openingSlot!==null&&<View style={styles.actions}>{bowlers.map(p=>button(p.name,()=>{
       if(update(c=>E.setOpeningBowler(c,fixtureId,openingSlot,p.id)))setOpeningSlot(null);
     },true,!!m))}</View>}
   </>,'opening-bowlers');
 }
 function lineupSlots(format) {
   return <>
     {txt('SAVED LINEUPS',styles.eyebrow)}
     {E.LINEUP_SLOTS.map(slot=><View key={slot} style={styles.row}>
       {txt(slot,styles.heading)}
       <View style={styles.actions}>
         {button('Load '+slot,()=>update(c=>E.loadLineup(c,format,slot)),true,!!m||!career.savedLineups?.[format]?.[slot])}
         {button('Save '+slot,()=>update(c=>E.saveLineup(c,format,slot)),true,!!m)}
       </View>
     </View>)}
   </>;
 }
 function selectionKey(format,xi,fixtureId=null){
   return JSON.stringify([activeSaveId,career.season,career.team,format,fixtureId,team.players.map(p=>p.id),xi]);
 }
 function playerSelection(format,xi,conditions,fixture=null,planOnly=false){
   const key=selectionKey(format,xi,fixture?.id);
   const draft=selectionDraft?.key===key?selectionDraft:null;
   const picks=draft?.xi||xi;
   const chosen=picks.map(index=>team.players[index]).filter(Boolean);
   const keepers=chosen.filter(p=>p.role==='Keeper').length;
   const bowlers=chosen.filter(E.isBowler).length;
   const valid=E.validateXI({...team,xi:picks}),fixturePlan=fixture&&(planOnly||!!fixture.plannedXI);
   const leaders=leaderIds(team,format);
   const outgoing=replacement?.key===key&&picks.includes(replacement.index)?replacement.index:null;
   const options=outgoing===null?[]:E.reserveOptions(team,picks,outgoing);
   const reserves=team.players.map((_,index)=>index).filter(index=>!picks.includes(index));
   const recommendation=conditions?E.conditionalSelection(career,format,conditions):[];
   const reasons=new Map(recommendation.map(({player,reason})=>[player.id,reason]));
   const updateDraft=(next,recommended=draft?.recommended||false)=>setSelectionDraft({key,xi:next,recommended});
   function move(position,direction){
     const next=[...picks],destination=position+direction;
     [next[position],next[destination]]=[next[destination],next[position]];
     updateDraft(next);
   }
   function pickSuggested(){
     const suggested=E.suggestedXI(career,career.team,format);
     if(E.validateXI({...team,xi:suggested}))updateDraft(suggested,false);
     else setNotice('The squad needs a wicketkeeper and five bowling options.');
   }
   return card(<>
     {txt(E.FORMATS[format].name.toUpperCase()+' TEAM SELECTION',styles.eyebrow)}
     {row('PLAYING XI',`${picks.length}/11 · ${keepers} keeper · ${bowlers} bowling options`)}
     {draft&&!valid&&txt('Confirming requires 11 players, a keeper, and five bowling options.',styles.muted)}
     <View style={styles.actions}>
       {conditions&&button('Pick XI for conditions',()=>updateDraft(recommendation.map(choice=>choice.index),true),true,!!m||recommendation.length!==11)}
       {button('Auto-pick XI',pickSuggested,true,!!m)}
       {button(planOnly?'Save XI for fixture':'Confirm XI',()=>{
         if(update(c=>fixturePlan?E.setFixtureXI(c,fixture.id,picks):E.setFormatXI(c,format,picks))){
           setSelectionDraft(null);
           if(planOnly)setTab('Fixtures');
         }
       },false,!!m||(!draft&&!planOnly)||!valid)}
       {draft&&button('Discard changes',()=>setSelectionDraft(null),true)}
     </View>
     {!draft&&!fixturePlan&&lineupSlots(format)}
     {playerComparison()}
     {picks.length===0&&txt('Choose players from the reserves below.',styles.muted)}
     {[...picks,...reserves].map(index=>{
       const p=team.players[index];
       if(!p)return null;
       const position=picks.indexOf(index),selected=position!==-1;
       const unavailable=!!p.injury?.matchesRemaining;
       const leader=p.id===leaders.captain?' · C':p.id===leaders.vice?' · VC':'';
       const recent=E.recentForm(career,career.team,p.id,format,5);
       const runs=recent.reduce((sum,match)=>sum+match.runs,0),wickets=recent.reduce((sum,match)=>sum+match.wickets,0);
       return <View key={p.id}>
         {index===reserves[0]&&txt('RESERVES',styles.eyebrow)}
         <View style={styles.row}>
           <View style={{flex:1,minWidth:135}}>
             {txt((selected?`${position+1}. `:'')+p.name+leader,styles.heading)}
             {txt(`${p.role} · BAT ${p.bat} · BOWL ${p.bowl} · FLD ${p.field}`,styles.muted)}{txt(E.cricketTraits(p).hand+'-hand bat'+(E.cricketTraits(p).style?' · '+E.cricketTraits(p).style:''),styles.muted)}
             {txt(unavailable?`Injured · ${p.injury.matchesRemaining} matches`:`${p.fatigue||0}% fatigue`,styles.muted)}
             {txt(recent.length?`Last ${recent.length} · ${runs} runs · ${wickets} wickets`:'No recent appearances',styles.muted)}{comparisonButton(p)}
             {selected&&draft?.recommended&&reasons.has(p.id)&&txt(reasons.get(p.id),styles.muted)}
           </View>
           <View style={styles.actions}>
             {selected?<>
               {button('↑',()=>move(position,-1),true,!!m||position===0,'Move '+p.name+' up')}
               {button('↓',()=>move(position,1),true,!!m||position===picks.length-1,'Move '+p.name+' down')}
               {button('Replace',()=>setReplacement({key,index}),true,!!m,'Replace '+p.name)}{button('Remove',()=>updateDraft(picks.filter(it=>it!==index)),true,!!m,'Remove '+p.name)}
             </>:button('Add',()=>updateDraft([...picks,index]),true,!!m||unavailable||picks.length>=11,'Add '+p.name)}
           </View>
         </View>
         {index===outgoing&&card(<>
           {txt('REPLACE '+team.players[outgoing].name.toUpperCase(),styles.eyebrow)}
           {!options.length&&txt('No fit reserves available.',styles.muted)}
           {options.map(option=><View key={option.player.id} style={styles.row}>
             <View style={{flex:1,minWidth:125}}>
               {txt(option.player.name,styles.heading)}
               {txt(`${option.sameRole?'Same role':option.player.role} · ${option.player.fatigue||0}% fatigue`,styles.muted)}
               {txt(`${option.keepers} keeper · ${option.bowling} bowling options${option.valid?'':' · XI needs more cover'}`,styles.muted)}
             </View>
             {button('Select',()=>{updateDraft(option.replacement);setReplacement(null);},true,!!m,'Replace with '+option.player.name)}
           </View>)}
           {button('Close reserves',()=>setReplacement(null),true)}
         </>,'replacement-options')}
       </View>;
     })}
   </>,'team-selection');
 }
 function fixturePlanView(){
   const id=Number(tab.slice('Plan fixture '.length)),fixture=career.fixtures.find(f=>f.id===id);
   if(!fixture||fixture.result)return card(button('Back to matchday',()=>setTab('Fixtures'),true));
   const format=fixture.format||activeFormat,selection=E.fixtureSelection(career,fixture);
   const opponent=career.teams[fixture.home===career.team?fixture.away:fixture.home];
   return <>
     {card(<>
       {txt('PLAN A FUTURE XI',styles.eyebrow)}
       {txt(`v ${opponent.name} · ${E.FORMATS[format].name}`,styles.heading)}
       {selection.issue&&txt(selection.issue,styles.muted)}
       <View style={styles.actions}>
         {button('Back to matchday',()=>setTab('Fixtures'),true)}
         {selection.planned&&button('Use normal format XI',()=>{
           if(update(c=>E.setFixtureXI(c,id,null))){setSelectionDraft(null);setTab('Fixtures');}
         },true,!!m)}
       </View>
     </>,'fixture-plan-header')}
     {playerSelection(format,selection.xi,E.matchConditions(career,fixture,pitchPrep),fixture,true)}
   </>;
 }
 function tossPreference(format,conditions,editable=false){
   const plan=E.tossPlan(career,format,conditions);
   const label=choice=>choice==='bat'?'Bat first':'Bowl first';
   return <>
     {row('TOSS PREFERENCE',plan.preference?label(plan.preference):'Decide at the toss')}
     {plan.recommendation&&txt(`${plan.preference&&plan.preference!==plan.recommendation?'Consider changing to: ':''}${label(plan.recommendation)}. ${plan.reason}`,styles.muted)}
     {editable&&<View style={styles.actions}>{[null,'bat','bowl'].map(choice=>button(choice?label(choice):'Decide at toss',()=>update(c=>E.setTossPreference(c,format,choice)),plan.preference!==choice,!!m))}</View>}
   </>;
 }
 function matchPreview(){
   const fixture=playableNext||next;
   if(!fixture)return card(<>{txt('No upcoming fixture',styles.heading)}{button('Open matchday',()=>setTab('Fixtures'),true)}</>);
   const opponent=career.teams[fixture.home===career.team?fixture.away:fixture.home];
   const format=fixture.format||activeFormat,conditions=E.matchConditions(career,fixture,pitchPrep);
   const selection=E.fixtureSelection(career,fixture),xi=selection.xi;
   const pane=setupPanel?.id===fixture.id&&setupPanel.season===career.season?setupPanel.pane:'team';
   const draft=selectionDraft?.key===selectionKey(format,xi,fixture.id)?selectionDraft:null;
   const picks=draft?.xi||xi,valid=E.validateXI({...team,xi:picks});
   const unavailable=picks.filter(index=>team.players[index]?.injury?.matchesRemaining);
   const blocked=!!(selection.issue&&!draft||selection.planned&&unavailable.length);
   const show=name=>setSetupPanel(pane===name?null:{id:fixture.id,season:career.season,pane:name});
   const strengths=E.teamRatings(opponent);
   const scoutPlan=strengths.bat>strengths.bowl+4?{batting:'Balanced',bowling:'Attack',fielding:'Attacking'}:
     strengths.bowl>strengths.bat+4?{batting:'Defensive',bowling:'Attack',fielding:'Defensive'}:
     {batting:'Balanced',bowling:'Balanced',fielding:'Balanced'};
   const recent=career.fixtures.filter(f=>f.result&&f.format===format&&[f.home,f.away].includes(opponent.id)).slice(-5);
   const scope=`${opponent.name} · ${E.FORMATS[format].name} · ${fixture.home===career.team?'Home':'Away'}`;
   return <>
     {card(<>
       {txt('MATCH SETUP',styles.eyebrow)}
       {txt(scope,styles.title)}
       {row('CONDITIONS',`${conditions.pitch} · ${conditions.weather} · ${conditions.outfield} outfield`)}
       {row('PLAYING XI',`${picks.length}/11 · ${draft?'Changes ready to confirm':selection.planned?'Fixture plan':'Format XI'}`)}
       {(!valid||blocked||unavailable.length>0)&&txt(selection.issue||(!valid?'Select 11 players, a keeper and five bowling options.':`${unavailable.length} in this XI injured`),styles.muted)}

       <View style={styles.actions}>
         {button('Choose XI',()=>show('team'),pane!=='team')}
         {button('Conditions',()=>show('conditions'),pane!=='conditions')}
         {button('Tactics & preparation',()=>show('plan'),pane!=='plan')}
       </View>
     </>,'match-setup')}
     {pane==='team'&&<>{selection.planned&&button('Use normal format XI',()=>{if(update(c=>E.setFixtureXI(c,fixture.id,null)))setSelectionDraft(null);},true,!!m)}{playerSelection(format,xi,conditions,fixture)}</>}
     {pane==='conditions'&&card(<>
       {matchConditionsReport(conditions)}{tossPreference(format,conditions,true)}
       {fixture.home===career.team&&<>
         {txt('HOME PITCH PREPARATION',styles.eyebrow)}
         <View style={styles.actions}>{['Green','Balanced','Dry','Slow'].map(p=>button((pitchPrep===p?'● ':'')+p,()=>setPitchPrep(p),pitchPrep!==p,!!m))}</View>
       </>}
       {txt('OPPOSITION RATINGS',styles.eyebrow)}{row('RECENT FORM',recent.map(f=>f.winner===null?'D':f.winner===opponent.id?'W':'L').join(' · ')||'No results yet')}
       {Object.entries(E.teamRatings(opponent)).filter(([kind])=>['bat','bowl','field'].includes(kind)).map(([kind,value])=>row(kind.toUpperCase(),String(value),kind))}
       {opponent.players.slice().sort((a,b)=>b.bat-a.bat).slice(0,3).map(p=>row(p.name,`Batting ${p.bat}`,'bat-'+p.id))}{opponent.players.filter(E.isBowler).sort((a,b)=>b.bowl-a.bowl).slice(0,3).map(p=>row(p.name,`Bowling ${p.bowl}`,'bowl-'+p.id))}
     </>,'match-conditions')}
     {pane==='plan'&&<>
       {openingBowlers(format,fixture.id,xi)}
       {phaseTactics(format)}
       {card(<>
         {row('SCOUTING PLAN',Object.values(scoutPlan).join(' · '))}
         {button('Apply to team defaults',()=>update(c=>Object.entries(scoutPlan).forEach(([kind,value])=>E.setTactic(c,kind,value))),true,!!m)}
       </>,'scout-plan')}
       {card(<>
         {txt('PRE-MATCH TRAINING',styles.eyebrow)}
         <View style={styles.actions}>{[['balanced','Balanced'],['bat','Batting nets'],['bowl','Bowling practice'],['field','Fielding drills'],['recovery','Recovery']].map(([key,label])=>button((matchTraining===key?'● ':'')+label,()=>setMatchTraining(key),matchTraining!==key,!!m))}</View>
         <View style={styles.actions}>
           {button('Review individual training',()=>setTab('Training'),true,!!m)}
           {button('Team tactics',()=>setTab('Tactics'),true)}
         </View>
       </>,'match-training')}
     </>}
   </>;
 }
 function playerGoals(){
   const preseason=career.phase==='Pre-season'&&!m;
   const goals=E.playerGoalProgress(career);
   const player=team.players.find(p=>p.id===goalPlayerId);
   return card(<>
     {txt('PLAYER SEASON GOALS',styles.eyebrow)}
     {txt(preseason?'Select a player and set their goal for this season.':'Goals can be set during pre-season.',styles.muted)}
     {goals.map(goal=><View key={goal.id}>{row(goal.name,`${goal.progress}/${goal.target}${goal.complete?' · On target':''}${goal.available?'':' · Left squad'}`)}{txt(goal.label,styles.muted)}</View>)}
     {preseason&&<View style={styles.actions}>{team.players.map(p=>button(p.name,()=>setGoalPlayerId(p.id),p.id!==goalPlayerId))}</View>}
     {preseason&&player&&<>
       {txt(player.name,styles.heading)}
       <View style={styles.actions}>
         {Object.entries(E.PLAYER_GOALS).map(([kind,label])=>button(label,()=>update(c=>E.setPlayerGoal(c,player.id,kind)),career.playerGoals?.[player.id]?.kind!==kind,['bat','bowl','field'].includes(kind)&&player.potential[kind]-player[kind]<2))}
         {career.playerGoals?.[player.id]&&button('Clear goal',()=>update(c=>E.setPlayerGoal(c,player.id,null)),true)}
       </View>
     </>}
   </>,'player-season-goals');
 }
 function squadTraining(){
   const selected=team.players.find(p=>p.id===trainingPlayer);
   const plan=selected&&career.squadTraining?.[selected.id];
   const used=E.squadTrainingPlacesUsed(career),full=used>=E.SQUAD_TRAINING_LIMIT;
   const form=selected?E.recentForm(career,career.team,selected.id,activeFormat,5):[];
   return <>
     {card(<>
       {txt('SQUAD TRAINING',styles.eyebrow)}
       {txt('Plan the next session',styles.title)}
       {row('TRAINING PLACES',used+' of '+E.SQUAD_TRAINING_LIMIT+' used')}
       {txt('Technique coaching and match practice use a place. Rest is available to everyone.',styles.muted)}
       {full&&txt('All places are filled. Clear an assignment or switch a player to rest to free a place.',styles.muted)}
       {txt('Choose a player and assign technique, match practice, or rest. Plans repeat before each of your fixtures.',styles.muted)}
       {txt('Technique builds ratings over time. Match practice raises starting confidence and adds fatigue. Rest reduces fatigue, and players who are injured or very tired sit out drills.',styles.muted)}
       {button('Academy & youth development',()=>setTab('Academy'),true)}
     </>,'training-overview')}
     {card(team.players.map(p=>{
       const assignment=career.squadTraining?.[p.id]?.session;
       return <View key={p.id}><View style={styles.row}>
         <View style={{flex:1,minWidth:130}}>
           {txt(p.name,styles.heading)}
           {txt(`${p.role} · ${p.injury?.matchesRemaining?'Injured':(p.fatigue||0)+'% fatigue'} · ${E.SQUAD_SESSIONS[assignment]||'Unassigned'}`,styles.muted)}
         </View>
         {button(selected?.id===p.id?'Close '+p.name:'Train '+p.name,()=>setTrainingPlayer(selected?.id===p.id?null:p.id),true)}
       </View>{selected?.id===p.id&&<>
          {row('CONDITION',selected.injury?.matchesRemaining?'Injured':`${selected.fatigue||0}% fatigue`)}
          {row('RECENT '+activeFormat,`${form.length} matches · ${form.reduce((sum,match)=>sum+match.runs,0)} runs · ${form.reduce((sum,match)=>sum+match.wickets,0)} wickets`)}
          {plan?.last&&row('LAST SESSION',plan.last)}
          <View style={styles.actions}>
            {Object.entries(E.SQUAD_SESSIONS).map(([session,label])=>button((plan?.session===session?'✓ ':'')+label,()=>update(c=>E.setSquadSession(c,selected.id,session)),plan?.session!==session,!!m||(full&&E.usesSquadTrainingPlace(session)&&!E.usesSquadTrainingPlace(plan?.session))))}
            {button('Clear assignment',()=>update(c=>E.setSquadSession(c,selected.id,null)),true,!!m||!plan?.session)}
          </View>
          {E.DEVELOPMENT_FOCUSES.map(skill=>row(E.SQUAD_SESSIONS[skill],`Rating ${selected[skill]} / ${selected.potential[skill]} · ${plan?.progress?.[skill]||0}/6 progress`,skill))}
       </>}</View>;
     }),'training-roster')}
   </>;
 }
 function academyProspects() {
   if(career.competition==='world')return null;
   const {prospect,scoutedSeason,shortlist}=career.academy;
   const unlocked=!m&&career.phase==='Pre-season';
   return card(<>
     {txt('YOUTH SCOUTING',styles.eyebrow)}
     {shortlist?.length?shortlist.map(p=><View key={p.id} style={{marginBottom:12}}>{txt(p.name,styles.heading)}{txt(`Bat ${p.bat}/${p.potential.bat} · Bowl ${p.bowl}/${p.potential.bowl} · Field ${p.field}/${p.potential.field}`,styles.muted)}{button('Recruit '+p.name,()=>update(c=>E.recruitYouthProspect(c,p.id)),false,!unlocked)}</View>):prospect?<>
       {txt(prospect.name,styles.heading)}
       {txt(`${prospect.role} · Age ${prospect.age} · BAT ${prospect.bat} · BOWL ${prospect.bowl} · FLD ${prospect.field}`,styles.muted)}
       {txt(`Potential · BAT ${prospect.potential.bat} · BOWL ${prospect.potential.bowl} · FLD ${prospect.potential.field}`,styles.muted)}
       <View style={styles.actions}>
         {button('Promote to senior squad',()=>update(E.promoteYouth),false,!unlocked||team.players.length>=20)}
         {button('Release prospect',()=>update(c=>{delete c.academy.prospect;}),true,!unlocked)}
       </View>
     </>:<>
       {txt('Compare three prospects each pre-season and recruit one. Keep them in the academy to train for another season or promote them to the senior squad.',styles.muted)}
       <View style={styles.actions}>
         {['Batter','Keeper','All-rounder','Bowler'].map(role=>button(role,()=>update(c=>E.scoutYouthShortlist(c,role)),true,!unlocked||scoutedSeason===career.season))}
       </View>
     </>}
   </>,'youth-scouting');
 }
 function academy(){const a=career.academy, ownPlans=a.training||{},focusNames={bat:'Batting',bowl:'Bowling',field:'Fielding'};return <>{academyProspects()}{card(<>{txt('PLAYER DEVELOPMENT',styles.eyebrow)}{txt('Your cricket academy',styles.title)}{txt(`Level ${a.level} academy · ${a.level} training place${a.level===1?'':'s'} this season · ${a.tokens} upgrade token${a.tokens===1?'':'s'}. Every completed season awards a token. Upgrade costs the next level number and adds a training place, up to level 5. Academy upgrades do not use club finances.`,styles.muted)}<View style={styles.actions}>{button(`Upgrade academy · ${a.level} token${a.level===1?'':'s'}`,()=>update(E.upgradeAcademy),false,!!m||career.phase!=='Pre-season'||a.level>=5||a.tokens<a.level)}</View>{txt(`Choose a training focus, then assign up to ${a.level} players. Training takes effect at the end of the season and can raise the chosen rating toward that player's potential. Changes apply only to ${team.name}.`,styles.muted)}<View style={styles.actions}>{E.DEVELOPMENT_FOCUSES.map(f=>button(`${trainingFocus===f?'● ':''}${focusNames[f]}`,()=>setTrainingFocus(f),trainingFocus!==f))}</View>{row('TRAINING PLAN',`${Object.keys(ownPlans).length} / ${a.level}`)}</>)}{team.players.map(p=>{const planned=ownPlans[p.id];return card(<>{row(p.name,`${p.age} years · ${planned?`${focusNames[planned]} training`: 'No training assigned'}`)}{row(`BAT ${p.bat} / ${p.potential.bat}`,`BOWL ${p.bowl} / ${p.potential.bowl}`)}{row(`FIELD ${p.field} / ${p.potential.field}`,p.role)}<View style={styles.actions}>{button(planned===trainingFocus?`● ${focusNames[trainingFocus]} assigned`:`Train ${focusNames[trainingFocus]}`,()=>update(c=>E.setTraining(c,p.id,trainingFocus)),planned!==trainingFocus,!!m||(!planned&&Object.keys(ownPlans).length>=a.level))}{planned&&button('Remove plan',()=>update(c=>E.setTraining(c,p.id,null)),true,!!m)}{planned&&(()=>{const focus=planned,coach=team.club?.staff?.[focus==='bat'?'Batting coach':focus==='bowl'?'Bowling coach':'Fielding coach']?.rating||60,fitness=team.club?.staff?.['Fitness coach']?.rating||60,facility=team.club?.facilities?.training||1,gain=2+Math.floor(a.level/2)+(coach>=88?2:coach>=72?1:0)+(fitness>=85?1:0)+Math.floor((facility-1)/2),goal=Math.min(p.potential[focus],p[focus]+gain);return txt('SEASON GOAL · '+focusNames[focus]+' '+p[focus]+' → '+goal,{...styles.eyebrow,color:'#D9C279'});})()}</View></> ,p.id);})}</>;}
 const money=n=>`$${Math.round(n||0).toLocaleString('en-AU')}`;
 function staffView(){const club=team.club;const effects={'Assistant coach':'Improves the captain’s leadership growth.','Batting coach':'Adds batting development when you train a player.','Bowling coach':'Adds bowling development when you train a player.','Fielding coach':'Adds fielding development when you train a player.','Fitness coach':'Supports overall player development plans.','Physio':'Shortens injury recovery by up to two appearances.'};return <>{card(<>{txt('CLUB STAFF',styles.eyebrow)}{txt('Build your backroom team',styles.title)}{txt('Each role is filled. Replacing a staff member costs a one-off appointment fee and raises the role rating; the new wage is included in your season accounts.',styles.muted)}{row('ANNUAL STAFF WAGES',money(Object.values(club.staff).reduce((n,p)=>n+p.annualWage,0)))}</>)}{E.STAFF_ROLES_LIST.map(role=>{const p=club.staff[role],cost=Math.max(0,(p.rating-49)*9000);return card(<>{txt(role.toUpperCase(),styles.eyebrow)}{row(p.name,`RATING ${p.rating}`)}{txt(`${effects[role]} Annual wage: ${money(p.annualWage)}.`,styles.muted)}{button(`Appoint stronger ${role.toLowerCase()} · ${money(cost)}`,()=>update(c=>E.improveStaff(c,role)),true,!!m||p.rating>=95||club.balance<cost)}</>,role);})}</>;}
 function facilitiesView(){const club=team.club,descriptions={'Training centre':'Higher levels improve the quality of academy training.','Home ground':'Higher levels raise home matchday income.','Medical centre':'Higher levels improve the club’s injury care through specialist support.'};return <>{card(<>{txt('CLUB FACILITIES',styles.eyebrow)}{txt('Invest in your club',styles.title)}{row('AVAILABLE FUNDS',money(club.balance))}{txt('Upgrades are permanent and paid from the club balance. Season maintenance is included in the annual accounts.',styles.muted)}</>)}{E.FACILITIES.map((name,i)=>{const key=['training','ground','medical'][i],level=club.facilities[key],cost=E.facilityUpgradeCost(level);return card(<>{txt(name.toUpperCase(),styles.eyebrow)}{row(`LEVEL ${level} / 5`,level===5?'MAXIMUM':'UPGRADE AVAILABLE')}{txt(descriptions[name],styles.muted)}{button(level>=5?'Maximum level':`Upgrade · ${money(cost)}`,()=>update(c=>E.upgradeFacility(c,name)),true,!!m||level>=5||club.balance<cost)}</>,key);})}</>;}
 function financesView(){const c=team.club,latest=c.financeHistory[0]?.report;return <>{card(<>{txt('CLUB FINANCES',styles.eyebrow)}{txt('A sustainable cricket club',styles.title)}{row('BALANCE',money(c.balance))}{row('REPUTATION',`${c.reputation} / 100`)}{txt('At season end the club receives sponsorship, matchday income and performance prizes, then pays player and staff wages plus facility upkeep. Results build reputation and improve future sponsorship.',styles.muted)}</>)}{latest&&card(<>{txt(`SEASON ${latest.season} ACCOUNTS`,styles.eyebrow)}{row('Sponsorship',money(latest.sponsor))}{row('Matchday income',money(latest.gate))}{row('Prize money',money(latest.prize))}{row('Player wages',`−${money(latest.playerWages)}`)}{row('Staff wages',`−${money(latest.staffWages)}`)}{row('Facility upkeep',`−${money(latest.facilityUpkeep)}`)}{row('NET CHANGE',`${latest.net>=0?'+':'−'}${money(Math.abs(latest.net))}`)}</>)}{card(<>{txt('RECENT ACTIVITY',styles.eyebrow)}{c.financeHistory.slice(0,12).map((x,n)=>row(`S${x.season} · ${x.type} · ${x.detail}`,`${x.amount>=0?'+':'−'}${money(Math.abs(x.amount))} · ${money(x.balance)}`,n))}{!c.financeHistory.length&&txt('Your first annual accounts will appear after the season ends.',styles.muted)}</>)}</>;}
 if(!startupReady||!logosShown)return <StartupLogos opacity={startupOpacity}/>;
 return <SafeAreaView style={styles.safe}><ImageBackground source={require('./assets/cricket-oval-background.png')} resizeMode="cover" style={styles.backdrop} imageStyle={[styles.backdropImage,accessibility.reduceBackground&&{opacity:.35}]}/><View pointerEvents="none" style={[styles.backdropTint,{backgroundColor:accessibility.reduceBackground?'rgba(9,18,18,0.38)':accessibility.highContrast?'rgba(0,0,0,0.35)':'rgba(5,14,18,0.16)'}]}/><ScrollView key={page==='Career'?tab:page} contentContainerStyle={[styles.shell,{padding:width<600?12:24,paddingBottom:page==='Career'&&career?128:24}]}><View style={styles.header}><Pressable accessibilityRole="button" accessibilityLabel="Return to main menu" onPress={()=>goHome()} style={styles.brandLockup}><Image source={require('./assets/cricket-empire-logo.png')} accessibilityLabel="Cricket Empire logo" resizeMode="contain" style={styles.brandIcon}/><Text style={styles.brand}>CRICKET EMPIRE</Text></Pressable><Text style={styles.tag}>V0.15.0 · CRICKET EMPIRE</Text></View>{celebration&&<Animated.View style={{transform:[{scale:celebrationScale}]}}>{card(<View style={{flexDirection:'row',alignItems:'center',gap:12}}><Text style={{fontSize:38,color:'#E8D15D'}}>🏆</Text><View style={{flex:1}}>{txt(celebration.kind==='trophy'?'SEASON TROPHY':'ACHIEVEMENT UNLOCKED',styles.eyebrow)}{txt(celebration.title,styles.heading)}{txt(celebration.detail,styles.muted)}</View>{button('Dismiss',()=>setCelebration(null),true)}</View>)}</Animated.View>}
 {page!=='Menu'&&<View style={[styles.actions,{marginTop:-6,marginBottom:14}]}>{button('Back',goBack,true)}{button('Home',goHome,true)}</View>}
 {page==='Menu'&&<View style={{paddingVertical:width<600?12:38}}>
  <View style={{marginTop:width<600?6:22,marginBottom:10}}>
    {txt('MATCHDAY · THREE FORMATS',styles.menuKicker)}
    {txt('THE NEXT\nINNINGS.',styles.menuHero)}
    {txt('Build a club. Pick your XI. Own the oval.',styles.menuSubhead)}
  </View>
  <View style={styles.menuScoreboard}>
    <View style={styles.menuScoreTop}>
      {txt('CRICKET EMPIRE · MATCH READY',styles.menuMeta)}
      {txt('T20  /  ODI  /  FIRST-CLASS',styles.menuFormat)}
    </View>
    <View style={styles.menuScoreMain}>
      <View style={styles.menuScoreCell}>{txt('OVERS',styles.menuScoreLabel)}{txt('0.0',styles.menuScoreValue)}</View>
      <View style={styles.menuWicketMark}><View style={styles.menuWicketMarkBar}/><View style={styles.menuWicketMarkBar}/><View style={styles.menuWicketMarkBar}/></View>
      <View style={[styles.menuScoreCell,{alignItems:'flex-end'}]}>{txt('WICKETS',styles.menuScoreLabel)}{txt('0',styles.menuScoreValue)}</View>
    </View>
    <View style={styles.menuScoreBottom}>
      {txt('FIRST BALL AWAITS',styles.menuReady)}
      {txt('READ THE PITCH  ·  CALL THE TOSS',styles.menuMeta)}
    </View>
  </View>
  {txt('YOUR NEXT INNINGS',styles.menuKicker)}
  <Pressable accessibilityRole="button" onPress={()=>{setCareerStep('type');setCustomMode(false);navigatePage('Select');}} style={styles.menuStart}>
    <View><Text style={styles.menuStartTitle}>NEW CAREER</Text><Text style={styles.menuStartHint}>Choose your club and take charge</Text></View>
    <Text style={styles.menuArrow}>→</Text>
  </Pressable>
  <View style={styles.menuQuickRow}>
    <Pressable accessibilityRole="button" onPress={()=>navigatePage('Arcade')} style={styles.menuQuickTile}>
      <Text style={styles.menuQuickIcon}>⚡</Text><Text style={styles.menuQuickTitle}>EXHIBITION</Text><Text style={styles.menuQuickHint}>Play a match</Text>
    </Pressable>
    <Pressable accessibilityRole="button" onPress={()=>navigatePage('Saves')} style={styles.menuQuickTile}>
      <Text style={styles.menuQuickIcon}>▣</Text><Text style={styles.menuQuickTitle}>LOAD GAME</Text><Text style={styles.menuQuickHint}>Return to a season</Text>
    </Pressable>
  </View>
  <Pressable accessibilityRole="button" onPress={()=>navigatePage('Settings')} style={styles.menuSettings}>
    <Text style={styles.menuSettingsText}>SETTINGS & ABOUT</Text><Text style={styles.menuArrowSmall}>↗</Text>
  </Pressable>
</View>}{page==='Saves'&&<>{title('CAREER FILES','Manage saves')}{saveManager()}{button('Back',goBack,true)}</>}
 {page==='Arcade'&&<>{title('QUICK CRICKET','Arcade Mode')}{card(<>{txt('CHOOSE A LEVEL',styles.eyebrow)}<View style={styles.actions}>{[['grade','Grade Cricket'],['state','State Cricket'],['world','International']].map(([key,label])=>button((arcadeCompetition===key?'● ':'')+label,()=>{setArcadeCompetition(key);setArcadeTeam(0);setArcadeOpponent(1);},arcadeCompetition!==key))}</View>{txt('Pick any team in the competition, then choose the match format.',styles.muted)}</>)}{card(<>{txt('YOUR TEAM',styles.eyebrow)}{txt(E.COMPETITIONS[arcadeCompetition].teams[arcadeTeam],styles.title)}<View style={styles.actions}>{E.COMPETITIONS[arcadeCompetition].teams.map((name,n)=>button((arcadeTeam===n?'✓ ':'')+name,()=>{setArcadeTeam(n);if(n===arcadeOpponent)setArcadeOpponent((n+1)%E.COMPETITIONS[arcadeCompetition].teams.length);},arcadeTeam!==n))}</View></>)}{card(<>{txt('OPPOSITION',styles.eyebrow)}{row(E.COMPETITIONS[arcadeCompetition].teams[arcadeOpponent],(E.COMPETITIONS[arcadeCompetition].teams.length-1)+' teams available')}{button(showArcadeOpponents?'Hide teams':'Change opponent',()=>setShowArcadeOpponents(v=>!v),true)}{showArcadeOpponents&&<View style={styles.actions}>{E.COMPETITIONS[arcadeCompetition].teams.map((name,n)=>n===arcadeTeam?null:button((arcadeOpponent===n?'✓ ':'')+name,()=>{setArcadeOpponent(n);setShowArcadeOpponents(false);},arcadeOpponent!==n))}</View>}</>)}{card(<>{txt('MATCH FORMAT',styles.eyebrow)}{formatPicker(arcadeFormat,setArcadeFormat)}{txt('DIFFICULTY',styles.eyebrow)}<View style={styles.actions}>{['Easy','Standard','Hard'].map(v=>button((arcadeDifficulty===v?'✓ ':'')+v,()=>setArcadeDifficulty(v),arcadeDifficulty!==v))}</View>{txt(arcadeDifficulty==='Easy'?'A gentler opponent for learning the basics.':arcadeDifficulty==='Hard'?'A stronger opposing XI for a tougher challenge.':'Evenly matched teams.',styles.muted)}</>)}<View style={styles.actions}>{button('Start '+arcadeFormat+' match',startArcade)}{button('Back to menu',()=>goHome(),true)}</View></>}{page==='Select'&&careerWizard()}{page==='Career'&&career&&<>{title(career.arcade?`EXHIBITION · ${career.arcadeDifficulty.toUpperCase()}`:`${(career.customTournament?.name||E.competitionTitle(career)).toUpperCase()} / SEASON ${career.season}`,career.arcade?`${career.teams[m?.home??arcadeTeam].name} v ${career.teams[m?.away??arcadeOpponent].name}`:team.name)}{pending&&card(<>{txt(pending.kind==='season'?`Start season ${career.season+1}?`:`${pending.kind==='release'?'Release':'Transfer'} ${pending.name}?`,styles.heading)}{txt(pending.kind==='season'?'Results are archived. Expired contracts end and recruitment opens before the new fixtures begin.':pending.kind==='release'?'The player becomes a free agent.':'The listed player moves to the selected club on the chosen contract.',styles.muted)}<View style={styles.actions}>{button('Confirm',()=>{const action=pending;update(c=>{if(action.kind==='season')E.nextSeason(c);else if(action.kind==='release')E.releasePlayer(c,action.id);else E.sellPlayer(c,action.id,action.to,action.term);});if(action.kind==='season')setTab('Overview');})}{button('Cancel',()=>setPending(null),true)}</View></>)}{(()=>{const groups=career.arcade?{Matches:['Match centre','Scorecard']}:{Home:['Overview'],Team:['Squad','Training','Academy','Tactics','Staff'],Matches:['Match centre','Match preview','Fixtures','Scorecard'],Competition:['Standings','History',...(career.competition==='world'?['World rankings']:[]),'Statistics'],Progress:['Achievements'],Club:career.competition==='world'?[]:career.competition==='franchise'?['Auction','Finances','Facilities']:['Contracts','Recruitment','Finances','Facilities']};const activePage=tab.startsWith('Archive ')?'History':tab.startsWith('Report ')?'Scorecard':tab;const section=Object.keys(groups).find(k=>groups[k].includes(activePage))||'Home',defaults={Home:'Overview',Team:'Squad',Matches:'Match centre',Competition:'Standings',Progress:'Achievements',Club:career.competition==='franchise'?'Auction':'Contracts'},isPrimary=activePage===defaults[section],items=groups[section].filter(t=>t!==defaults[section]);return <><View style={styles.sectionTabs}>{Object.keys(groups).filter(k=>groups[k].length).map(k=><Pressable key={k} accessibilityRole="button" onPress={()=>{setTab(defaults[k]);setShowMore(false);}} style={[styles.sectionTab,section===k&&styles.activeTab]}>{txt(k,{color:section===k?'#10271F':'#A5B4AE',fontWeight:'800'})}</Pressable>)}{items.length>0&&<Pressable accessibilityRole="button" onPress={()=>setShowMore(!showMore)} style={[styles.sectionTab,showMore&&styles.activeTab]}>{txt(showMore?'Close':'More',{color:showMore?'#10271F':'#A5B4AE',fontWeight:'800'})}</Pressable>}</View>{section!=='Home'&&(showMore||!isPrimary)&&<View style={styles.subtabs}>{items.map(t=><Pressable key={t} onPress={()=>{setTab(t);setShowMore(true);}} style={[styles.subtab,activePage===t&&styles.activeSubtab]}>{txt(t,{color:activePage===t?'#E8D15D':'#A5B4AE',fontWeight:'700'})}</Pressable>)}</View>}</>;})()}
 {!career.arcade&&career.competition==='combined'&&card(<>{txt('COMPETITION VIEW',styles.eyebrow)}<View style={styles.actions}>{E.competitionKeys(career).map(key=>button(`${(career.viewCompetition||E.careerCompetition(career))===key?'● ':''}${E.COMPETITIONS[key].label}`,()=>update(c=>{c.viewCompetition=key;if(key==='franchise'){c.viewFormat='T20';c.format='T20';}}),(career.viewCompetition||E.careerCompetition(career))!==key))}</View>{txt('Other competitions are AI-run. Simulate or watch their fixtures one match at a time from Matchday.',styles.muted)}</>)}
 {!career.arcade&&career.formatMode==='ALL'&&!career.calendarMode&&card(<>{txt('FORMAT VIEW',styles.eyebrow)}<View style={styles.actions}>{Object.entries(E.FORMATS).map(([key,f])=>button(`${career.viewFormat===key?'● ':''}${f.name}`,()=>update(c=>{c.viewFormat=key;c.format=key;}),career.viewFormat!==key,!!m||career.competition==='franchise'||career.competition==='combined'&&(career.viewCompetition||E.careerCompetition(career))==='franchise'&&key!=='T20'))}</View>{txt(`${E.FORMATS[career.viewFormat||'T20'].description} Fixtures, standings, squads and finals are shown one format at a time.`,styles.muted)}</>)} {tab==='Match preview'&&!career.arcade&&matchPreview()} {!career.arcade&&tab==='Overview'&&<>{moraleCard()}{card(<>{txt('THE YEAR AHEAD',styles.eyebrow)}{txt('A varied cricket calendar',styles.heading)}{(career.competition==='world'?[['Aug','Rest and warm-ups'],['Sep–Oct','ODI tours and world tournaments'],['Nov–Dec','Home Test series'],['Jan','T20 and ODI series'],['Feb–Mar','Away Test tour'],['Apr–May','Away tour or ICC event'],['Jun–Jul','White-ball fixtures and player rest']]:[['Aug','Pre-season and squad selection'],['Sep–Oct','50-over cricket and early multi-day rounds'],['Nov–Dec','First-class cricket'],['Jan','T20 competitions and finals'],['Feb–Mar','First-class cricket and finals'],['Apr–May','Recovery and club off-season'],['Jun–Jul','Off-season and player rest']]).map(([month,event])=>row(month,event,'calendar-'+month))}{txt('Fixtures are grouped into these windows; each competition keeps its own table and matchday order.',styles.muted)}</>,'season-calendar')}{career.competition==='state'&&card(<>{txt('INTERNATIONAL COACH PATH',styles.eyebrow)}{career.coachingPath?.internationalRole?txt('International Coach appointment earned. Your state title has opened the national-team pathway.',styles.heading):<>{txt('Build your state record to earn an international appointment.',styles.heading)}{row('STATE SEASONS',String(career.coachingPath?.stateSeasons||0))}{row('STATE TITLES',String(career.coachingPath?.titles||0))}{txt('Win a state championship, then keep progressing through seasons to unlock the role.',styles.muted)}</>}</>,'coach-path')}{career.phase==='Pre-season'?card(<>{txt(`PRE-SEASON ${career.season}`,styles.eyebrow)}{txt(career.competition==='franchise'?'Build your franchise':'Build your next XI',styles.title)}{txt(career.competition==='franchise'?(career.auction.complete?(E.squadIssue(team)||'Your auction squad is ready.'):'Auction your first squad before season one.'):(E.squadIssue(team)||'Your squad is ready. Set training and academy plans, then begin the season.'),styles.muted)}{career.competition!=='world'&&txt(`${team.players.length} / 20 players · Minimum 12, one keeper and five bowling options.`,styles.muted)}<View style={styles.actions}>{career.competition!=='world'&&career.competition!=='franchise'&&button('Open recruitment',()=>setTab('Recruitment'))}{career.competition==='franchise'&&button(career.auction.complete?'Review auction squad':'Open player auction',()=>setTab(career.auction.complete?'Squad':'Auction'))}{button('Manage academy',()=>setTab('Academy'))}{button('Begin season',()=>update(E.beginSeason),true,!!E.squadIssue(team)||(career.competition==='franchise'&&!career.auction.complete))}</View></>):E.seasonComplete(career)||!next?card(<>{txt(E.seasonComplete(career)?'SEASON COMPLETE':career.calendarMode?'SCHEDULE COMPLETE':career.formatMode==='ALL'?'FORMAT COMPLETE':career.champion!==null?'CHAMPIONS':'YOUR LEAGUE COMPLETE',styles.eyebrow)}{txt(E.seasonComplete(career)?'All competitions complete':career.calendarMode?'Your scheduled fixtures are complete':career.formatMode==='ALL'?'Selected format complete':career.champion!==null?career.teams[career.champion].name:'Your league fixtures are complete',styles.title)}{txt((E.seasonComplete(career)?'Season complete. Starting the next season archives these results. Domestic clubs release players whose contracts have ended; national squads and world rankings carry forward.':career.calendarMode?'Your team has no remaining fixtures. Complete the calendar from Matchday before starting the next season.':career.formatMode==='ALL'?'These finals are complete. Choose another format above to continue this season.':'Your league is finished. Complete the AI-run competitions from Matchday before starting the next season.'),styles.muted)}<View style={styles.actions}>{career.competition!=='world'&&career.competition!=='franchise'&&button('Review contracts',()=>setTab('Contracts'))}{button('Start next season',()=>setPending({kind:'season',name:`Start season ${career.season+1}`} ),true,!E.seasonComplete(career))}{(career.competition==='combined'||career.calendarMode)&&!E.seasonComplete(career)&&button('Open matchday',()=>setTab('Fixtures'),true)}</View></>):card(<>{txt(`${E.FORMATS[next.format||activeFormat].name.toUpperCase()} · ${(career.calendarMode?next.calendarRound:next.round)===currentRound?'MATCHDAY':'YOUR NEXT FIXTURE'} · ROUND ${career.calendarMode?next.calendarRound:next.round}`,styles.eyebrow)}{txt(`${career.teams[next.home].name}\nvs ${career.teams[next.away].name}`,styles.title)}{txt(`${fc?'Four days · Two innings each':rules.overs+' overs per side'} · ${E.competitionOf(career).venue} · ${E.matchConditions(career,next,pitchPrep).weather} · ${E.matchConditions(career,next,pitchPrep).outfield} outfield`,styles.muted)}{(career.calendarMode?next.calendarRound:next.round)!==currentRound&&txt(`Complete the remaining Round ${currentRound} fixtures from Matchday before this game unlocks.`,styles.muted)}<View style={styles.actions}>{button(m?'Resume match':playableNext?'Preview match':'Open matchday',m?enterMatch:playableNext?()=>setTab('Match preview'):()=>setTab('Fixtures'))}{button('Simulate my match',simulate,true,busy||(!m&&!playableNext))}</View></>)}<View style={styles.grid}>{card(<>{txt(career.competition==='world'?'NATIONAL OBJECTIVES':'BOARD OBJECTIVES',styles.eyebrow)}{E.careerObjectives(career).length?E.careerObjectives(career).map(g=>row(`${g.complete?'✓':'○'} ${g.label}`,`${g.progress}/${g.target}`,g.id)):txt('Objectives appear when the season begins.',styles.muted)}{txt(career.competition==='world'?'Targets track national results and player development.':'Meeting targets improves board confidence and club reputation.',styles.muted)}</>)}{card(<>{txt('THE CAMPAIGN',styles.eyebrow)}{txt(`${career.fixtures.filter(f=>f.result).length} matches completed`,styles.heading)}{txt('Top four advance to the semi-finals. Winners meet in the final.',styles.muted)}</>)}{card(<>{txt('CLUB CONTROL',styles.eyebrow)}{txt('Pick your playing XI',styles.heading)}{txt('Select eleven players, including a keeper and five bowling options.',styles.muted)}{button('Manage squad',()=>setTab('Squad'),true)}</>)}</View></>}{tab==='Overview'&&E.seasonComplete(career)&&seasonRecap()}
 {tab==='Auction'&&auctionView()}{tab==='Training'&&<>{playerGoals()}{squadTraining()}</>}{tab==='Academy'&&academy()}{tab==='Staff'&&staffView()}{tab==='Facilities'&&facilitiesView()}{tab==='Finances'&&financesView()}{tab==='Scorecard'&&scorecardView()}{tab==='Contracts'&&successionView()}{tab==='Contracts'&&contracts()}{tab==='Recruitment'&&recruitment()}{tab==='History'&&seasonReview()}{tab==='History'&&history()}{tab.startsWith('Archive ')&&archivedScorecards()}
 {tab==='Tactics'&&<>{tacticsPanel()}{phaseTactics(activeFormat)}</>}
 {tab==='World rankings'&&card(<>{txt('WORLD RANKINGS',styles.eyebrow)}{txt('Every result counts',styles.title)}{txt('In-game Elo changes with results. Rankings reflect each nation’s performance and persist across seasons.',styles.muted)}<View style={styles.actions}>{Object.keys(E.FORMATS).map(f=>button(f==='FC'?'First-class':f,()=>setRankFormat(f),rankFormat!==f))}</View>{row('NATION','GAME ELO · P · W')}{E.worldRankings(career,rankFormat).map((r,n)=><View key={r.id}>{row(`${n+1}. ${r.name}`,`${r.rating.toFixed(1)} · ${r.played} · ${r.wins}`,r.id)}{txt(ratingsLine(career.teams[r.id]),{...styles.muted,fontSize:11})}</View>)}</>)}
 {tab==='Squad'&&<>{playerSelection(activeFormat,activeXI)}{card(<>{txt('SQUAD OVERVIEW',styles.eyebrow)}{row('PLAYERS',team.players.length+' players · '+activeXI.length+' in the XI')}{row('AVAILABILITY',team.players.filter(p=>!p.injury?.matchesRemaining).length+' fit · '+team.players.filter(p=>p.injury?.matchesRemaining).length+' unavailable')}{row('KEEPERS',team.players.filter(p=>/keeper/i.test(p.role)).length+' wicketkeepers')}{txt('Choose your captain and vice-captain below, or open a player profile for their full record.',styles.muted)}</>,'squad-overview')}{career.formatMode==='ALL'&&card(<>{txt(E.FORMATS[activeFormat].name.toUpperCase()+' SQUAD',styles.eyebrow)}{txt('This format has its own XI, batting order, captain and vice-captain.',styles.muted)}</>)}{playerProfileId&&playerProfileCard(playerProfileId)}{card(<>{txt('TEAM LEADERSHIP',styles.eyebrow)}{txt('Choose your captain and vice-captain',styles.heading)}{txt('Leadership stays with the selected players until you change it. Appointments affect your club only.',styles.muted)}{team.players.map(p=><View key={`lead-${p.id}`} style={{paddingVertical:8,borderBottomWidth:1,borderColor:'#304648'}}>{txt(p.name,{fontWeight:'700'})}{txt(`Leadership ${p.leadership} · Composure ${p.composure} · Tactical sense ${p.tacticalAwareness} · Captain rating ${E.captaincyScore(p)}`,styles.muted)}{E.captaincyScore(p)===Math.max(...team.players.map(E.captaincyScore))&&txt('TOP CAPTAIN PICK',styles.eyebrow)}<View style={styles.actions}>{button(p.id===leaderIds(team,activeFormat).captain?'Captain ✓':'Make captain',()=>appointLeader('captain',p.id),true,!!m||p.id===leaderIds(team,activeFormat).captain)}{button(p.id===leaderIds(team,activeFormat).vice?'Vice-captain ✓':'Make vice-captain',()=>appointLeader('vice',p.id),true,!!m||p.id===leaderIds(team,activeFormat).vice)}{button('View profile',()=>setPlayerProfileId(p.id),true)}</View></View>)}</>)}</>}

 {tab==='Fixtures'&&promotionRace()}{tab==='Fixtures'&&fixturesView()}{tab==='Fixtures'&&injuriesView()}{tab==='Fixtures'&&rotationCalendar()}{tab.startsWith('Plan fixture ')&&fixturePlanView()}
 {tab.startsWith('Report ')&&reportScorecards()}
 {tab==='Standings'&&card(<>{row('CLUB',fc?'P W L D T PTS RQ':'P W L T PTS NRR')}{txt('L = losses · D = draws · T = ties',styles.muted)}{E.table(career).map((t,i)=><View key={t.id}>{row(`${i+1}. ${t.short}${i<4?' •':''}`,fc?`${t.p} ${t.w} ${t.l} ${t.draws} ${t.ties} ${t.pts} ${t.quotient.toFixed(2)}`:`${t.p} ${t.w} ${t.l} ${t.ties} ${t.pts} ${t.nrr.toFixed(2)}`,t.id)}{txt(ratingsLine(t),{...styles.muted,fontSize:11})}</View>)}{txt('• Finals places · '+E.competitionRules(career),styles.muted)}</>)}
 {tab==='Match centre'&&(!m?card(<>{txt(career.arcade?'Ready to play?':'Ready for the next ball?',styles.heading)}{txt(career.arcade?'Start another quick match whenever you are ready.':'Use Matchday to play, simulate or watch a fixture when you are ready.',styles.muted)}{button(career.arcade?'New arcade match':'Open Matchday',()=>career.arcade?navigatePage('Arcade'):setTab('Fixtures'))}</>):m.toss===null?card(<>{txt('THE TOSS',styles.eyebrow)}{row('Conditions',`${m.conditions?.pitch||'Unknown'} · ${m.conditions?.weather||'Unknown'}`)}<Animated.View style={{alignSelf:'center',marginVertical:14,transform:[{rotateY:coinFlip.interpolate({inputRange:[0,1],outputRange:['0deg','2160deg']})}]}}><View style={{width:86,height:86,borderRadius:43,borderWidth:4,borderColor:'#E8D15D',backgroundColor:'#A83C31',justifyContent:'center',alignItems:'center'}}><Text style={{fontSize:20,color:'#F4E6B4'}}>{tossFace}</Text></View></Animated.View><View style={styles.actions}>{button('Heads',()=>callToss('heads'),false,tossAnimating)}{button('Tails',()=>callToss('tails'),true,tossAnimating)}</View></>):m.tossDecision===null?card(<>{txt('YOU WON THE TOSS',styles.eyebrow)}{txt(`${career.teams[m.toss].name} won the toss against ${career.teams[m.toss===m.home?m.away:m.home].name}.`,styles.title)}{row('Coin',m.coinResult)}{tossPreference(m.format||career.format,m.conditions)}<View style={styles.actions}>{button('Bat first',()=>update(c=>E.chooseTossDecision(c,'bat')),E.tossPlan(career,m.format||career.format,m.conditions).decision==='bowl')}{button('Bowl first',()=>update(c=>E.chooseTossDecision(c,'bowl')),E.tossPlan(career,m.format||career.format,m.conditions).decision!=='bowl')}</View></>):<>{card(<>{txt(`${m.spectator?'SPECTATING · ':''}${career.teams[m.home].short} v ${career.teams[m.away].short} · ${m.result?'FULL TIME':m.superOver?'SUPER OVER '+m.superOver:'LIVE MATCH'}`,styles.eyebrow)}{txt(`${career.teams[m.toss].name} won the toss and chose to ${m.tossDecision==='bowl'?'bowl':'bat'}.`,styles.muted)}{txt(`${m.conditions.pitch} pitch · ${m.conditions.weather} · ${m.conditions.outfield} outfield · ${inn.ball?.type==='red'?'red':'white'} ball ${Math.floor((inn.ball?.age||0)/6)} overs old`,styles.eyebrow)}{m.injuries?.length>0&&txt(`Injuries today: ${m.injuries.map(x=>x.name).join(', ')}`,{...styles.muted,color:'#E0A28E'})}{!fc&&txt(E.matchPhase(career,inn),styles.eyebrow)}{classicScoreboard(inn,m)}{liveFigures(inn,m)}{inn.target&&!m.result&&chaseCard()}{resumeControls()}{m.quickPlayPause&&txt(m.quickPlayPause,styles.heading)}{latestBall&&<Animated.View style={{transform:[{scale:scorePulse}]}}><View accessibilityLabel={`Last delivery: ${ballMoment?.kind||'result'}, ${latestBall.text}`} style={{padding:10,borderLeftWidth:3,borderLeftColor:ballMoment?.color||'#A5B4AE',backgroundColor:'rgba(9,18,24,0.52)',marginBottom:10}}>{txt(`${latestBall.ball} · ${ballMoment?.kind||'DELIVERY'} · ${latestBall.label}`,{...styles.eyebrow,color:ballMoment?.color||'#E8D15D'})}{E.deliveryDescription(latestBall.dl)&&txt(E.deliveryDescription(latestBall.dl).toUpperCase(),styles.eyebrow)}{txt(E.matchPhase(career,inn).toUpperCase()+' · '+[m.conditions?.weather,m.conditions?.pitch&&m.conditions.pitch+' pitch',latestBall.tactics?.bowling&&latestBall.tactics.bowling+' plan'].filter(Boolean).join(' · '),styles.muted)}{txt(latestBall.text,styles.muted)}{(()=>{const batter=m.players?.[inn.bat]?.[inn.striker];return txt('BATTER CONFIDENCE · '+Math.round(batter?.confidence||50)+'% · '+(m.conditions?.outfield||'Standard')+' outfield',styles.muted);})()}</View></Animated.View>}{latestBall&&['WICKET','FOUR','SIX!'].includes(ballMoment?.kind)&&<Animated.View style={{opacity:scorePulse,transform:[{scale:scorePulse}]}}><Text style={styles.crowdReaction}>{ballMoment.kind==='WICKET'?'THE CROWD ERUPTS · WICKET!':'THE CROWD ROARS · '+ballMoment.kind}</Text></Animated.View>}{matchPitchMap()}{fc&&<>{txt(`Day ${E.sessionOf(m).day} · Session ${E.sessionOf(m).session} · ${E.overs(E.sessionOf(m).remaining)} overs remaining in match`,styles.eyebrow)}{m.innings.length>1&&txt(`${career.teams[inn.bat].short} ${E.totalFor(m,inn.bat)>=E.totalFor(m,inn.bowl)?'lead by':'trail by'} ${Math.abs(E.totalFor(m,inn.bat)-E.totalFor(m,inn.bowl))} runs on aggregate`,styles.heading)}</>}{inn.free&&txt('FREE HIT',{color:'#E8D15D'})}{m.result&&button('Scorecard',openLiveScorecard,true)}{m.result&&matchTakeaways(m,m.format||activeFormat)}{m.result&&/tie|draw|by (?:[1-9]|10) runs|by [12] wickets/i.test(m.result)&&<Animated.View style={{opacity:scorePulse,transform:[{scale:scorePulse}]}}><Text style={styles.crowdReaction}>THE CROWD STAYS ON ITS FEET · CLOSE FINISH</Text></Animated.View>}{m.result? <>{txt(m.result,styles.heading)}{m.innings.map((i,n)=>txt(`${career.teams[i.bat].short} ${i.runs}/${i.wickets}${i.declared?' dec':''} (${E.overs(i.balls)})`,styles.muted))}{career.arcade?<View style={styles.actions}>{button('Play again',startArcade)}{button('Choose another match',()=>navigatePage('Arcade'),true)}</View>:button(m.spectator?'Return to matchday':'Save result & return to matchday',()=>{LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);const id=m.fixture;update(E.commit);setScoreFixture(String(id));setTab('Fixtures');})}</>:<View style={styles.actions}>{button('Next wicket',()=>update(c=>E.playUntil(c,'wicket')),true)}{button('Next drinks break',()=>update(c=>E.playUntil(c,'drinks')),true)}{fc&&button('End of session',()=>update(c=>E.playUntil(c,'session')),true)}{button('Finish match',simulate,true)}</View>}</>)}{inn&&!career.arcade&&!m.result&&batterApproaches()}{inn&&!career.arcade&&fc&&!m.result&&inn.bat===career.team&&card(<>{txt('DECLARATION',styles.eyebrow)}{declarationGuide()}{txt('Close your innings to give the bowlers time. A declaration is final for this innings.',styles.muted)}{button(`Auto declarations: ${career.autoDeclare!==false?'on':'off'}`,()=>update(c=>{c.autoDeclare=c.autoDeclare===false;}),true)}{txt('When enabled: declare at 450 runs or 120 overs in the first innings; in the second, a 250-run lead after 60 overs. Opponents use the same policy.',styles.muted)}{confirmDeclare?<View style={styles.actions}>{button('Confirm declaration',()=>{update(E.declareInnings);setConfirmDeclare(false);})}{button('Keep batting',()=>setConfirmDeclare(false),true)}</View>:button('Declare innings',()=>setConfirmDeclare(true),true)}</>)}{inn&&!career.arcade&&!m.result&&(inn.bat===career.team||inn.bowl===career.team)&&<>{tacticsPanel(true)}{showMatchTactics&&phaseTactics(activeFormat)}</>}{inn&&!career.arcade&&!m.result&&!m.spectator&&inn.bowl===career.team&&card(<>{batterBowlingPlan()}{txt('BOWLING CHANGE',styles.eyebrow)}{txt(inn.selectedBowler!==undefined?`Current bowler: ${m.players[inn.bowl][inn.selectedBowler].name}`:'Bowler selected automatically',styles.muted)}{button(showBowlerPicker?'Hide bowlers':'Change bowler',()=>setMatchPanel('bowlers',!showBowlerPicker,setShowBowlerPicker),true)}{fc&&inn.ball?.age>=480&&inn.balls%6===0&&!inn.overDeliveries&&button('Take new red ball',()=>update(E.takeNewBall),true)}{fc&&txt(`${Math.floor((inn.ball?.age||0)/6)} overs with this ball · New ball available after 80 overs.`,styles.muted)}{bowlingAnalysis()}{showBowlerPicker&&bowlingChange()}</>)}{!m.result&&card(<>{txt('PLAYING CONDITIONS',styles.eyebrow)}{row('Pitch',m.conditions?.pitch||'–')}{row('Weather',m.conditions?.weather||'–')}{row('Outfield',m.conditions?.outfield||'–')}</>,'live-conditions')}{card(<>{txt('COMMENTARY',styles.eyebrow)}{txt(`${inn.log.length} deliveries recorded · last 30 shown`,styles.muted)}{button(showCommentary?'Hide commentary':'Show commentary',()=>setMatchPanel('commentary',!showCommentary,setShowCommentary),true)}{showCommentary&&<>{inn.log.slice(0,30).map((l,n)=>row(`${l.ball}  ${l.text}`,l.label,n))}{!inn.log.length&&txt('The field is set. Play the opening delivery.',styles.muted)}</>}</>)}</>)}
 {tab==='Statistics'&&<><View style={styles.actions}>{['Season','Career'].map(v=>button(`${statsScope===v?'● ':''}${v} totals`,()=>setStatsScope(v),statsScope!==v))}</View>{txt(`${rules.name} ${statsScope.toLowerCase()} statistics · All regulation innings count; Super Overs excluded. Player club labels show current affiliation.`,styles.muted)}{card(<>{txt('FORM TREND · LAST 10',styles.eyebrow)}{txt('Batting runs in each completed appearance, oldest to newest.',styles.muted)}{career.teams[career.team].players.map(p=>{const form=E.recentForm(career,career.team,p.id,activeFormat,10).reverse();if(!form.length)return null;const max=Math.max(1,...form.map(x=>x.runs));return <View key={`form-${p.id}`} style={{paddingVertical:8,borderBottomWidth:1,borderColor:'#304648'}}>{row(p.name,`${form.length} innings`)}<View style={{height:34,flexDirection:'row',alignItems:'flex-end',gap:4}}>{form.map((x,n)=><View key={`${p.id}-${n}`} accessibilityLabel={`${x.runs} runs`} style={{height:Math.max(4,30*x.runs/max),flex:1,backgroundColor:x.result==='W'?'#D6E875':x.result==='L'?'#B96F62':'#E8D15D',borderRadius:3}}/>)}</View>{txt(form.map(x=>x.runs).join(' · '),styles.muted)}</View>;})}</>)}{statsScope==='Career'&&careerRecordsView()}{card(<>{txt('SEASON AWARDS & MILESTONES',styles.eyebrow)}{txt('Current season leaders',styles.heading)}{(()=>{const awards=E.seasonAwards(stats),entries=[['Player of season',awards.playerOfSeason],['Leading run scorer',awards.leadingRunScorer],['Leading wicket taker',awards.leadingWicketTaker],['Best all-rounder',awards.bestAllRounder]];return <>{entries.map(([label,p])=>p&&row(label,`${p.name} · ${p.runs} runs · ${p.wickets} wkts`,label))}{E.seasonMilestones(career,stats).map((x,n)=>row(`${x.name} · ${x.mark} ${x.kind}`,`S${career.season}`,`milestone-${n}`))}{career.history.slice().reverse().slice(0,3).map(h=>h.awards&&row(`Season ${h.season} Player of season`,h.awards.playerOfSeason?.name||'—',`award-${h.season}`))}{!stats.some(p=>p.runs||p.wickets)&&txt('Awards and milestones appear as results are recorded.',styles.muted)}</>;})()}</>)}{card(<>{txt('CAREER RECORD BOOK',styles.eyebrow)}{row('MOST CAREER RUNS',[...E.careerLeaders(career,career.formatMode==='ALL'?activeFormat:null)].sort((a,b)=>b.runs-a.runs)[0]?.name||'—',[...E.careerLeaders(career,career.formatMode==='ALL'?activeFormat:null)].sort((a,b)=>b.runs-a.runs)[0]?.runs||0)}{row('MOST CAREER WICKETS',[...E.careerLeaders(career,career.formatMode==='ALL'?activeFormat:null)].sort((a,b)=>b.wickets-a.wickets)[0]?.name||'—',[...E.careerLeaders(career,career.formatMode==='ALL'?activeFormat:null)].sort((a,b)=>b.wickets-a.wickets)[0]?.wickets||0)}{career.history.flatMap(h=>(h.milestones||[]).map((x,n)=>row(`S${h.season} · ${x.name} reaches ${x.mark} ${x.kind}`,'MILESTONE',`record-${h.season}-${n}`)))}</>)}{card(<>{txt('FIELDING CONTRIBUTIONS',styles.eyebrow)}{row('PLAYER','CT / RO / SAVED')}{[...stats].sort((a,b)=>(b.catches+b.runouts)-(a.catches+a.runouts)||b.saved-a.saved).slice(0,10).map(p=>row(`${p.name} · ${p.team}`,`${p.catches} / ${p.runouts} / ${p.saved}`,p.id))}{txt('Catches / run outs / runs saved. Fielding totals begin with v0.2 deliveries.',styles.muted)}</>)}{card(<>{txt('LEADING RUN SCORERS',styles.eyebrow)}{row('PLAYER','RUNS / SR')}{[...stats].sort((a,b)=>b.runs-a.runs).slice(0,10).map(p=>row(`${p.name} · ${p.team}`,`${p.runs} / ${p.balls?(100*p.runs/p.balls).toFixed(1):'—'}`,p.id))}</>)}{card(<>{txt('LEADING WICKET TAKERS',styles.eyebrow)}{row('PLAYER','WKTS / RUNS')}{[...stats].sort((a,b)=>b.wickets-a.wickets||a.conceded-b.conceded).slice(0,10).map(p=>row(`${p.name} · ${p.team}`,`${p.wickets} / ${p.conceded}`,p.id))}</>)}</>}
 {tab==='Achievements'&&(()=>{const achievements=E.careerAchievements(career),unlocked=achievements.filter(a=>a.unlocked),points=unlocked.reduce((n,a)=>n+a.points,0);return <>{card(<>{txt('CAREER MILESTONES',styles.eyebrow)}{txt('Achievements',styles.title)}{txt(`${unlocked.length} of ${achievements.length} unlocked · ${points} points`,styles.heading)}{txt('Earn achievements by playing matches, building your squad and winning silverware. Progress is based on your saved career results.',styles.muted)}</>)}{achievements.map(a=>card(<><View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'flex-start',gap:10}}><View style={{flex:1}}>{txt(a.category.toUpperCase(),styles.eyebrow)}{txt(a.name,styles.heading)}{txt(a.description,styles.muted)}</View><View style={{paddingVertical:5,paddingHorizontal:8,borderRadius:7,backgroundColor:a.unlocked?'rgba(135,181,154,0.22)':'rgba(9,18,24,0.68)',borderWidth:1,borderColor:a.unlocked?'#D6E875':'rgba(220,232,226,0.20)'}}>{txt(a.unlocked?'UNLOCKED':'LOCKED',{fontSize:10,fontWeight:'800',color:a.unlocked?'#A9E2BE':'#A5B4AE'})}</View></View><View style={{height:6,borderRadius:4,backgroundColor:'rgba(220,232,226,0.16)',overflow:'hidden',marginTop:10}}><View style={{height:6,width:`${Math.min(100,100*a.total/a.target)}%`,backgroundColor:a.unlocked?'#D6E875':'#E8D15D'}}/></View><View style={[styles.row,{borderBottomWidth:0,paddingBottom:0}]}>{txt(`PROGRESS · ${a.total}/${a.target}`,styles.muted)}{txt(`${a.points} pts`,{color:'#E8D15D',fontWeight:'800'})}</View></>,a.id))}</>;})()} {career.arcade?<View style={styles.actions}>{button('Main menu',()=>{setCareer(saved?JSON.parse(JSON.stringify(saved)):null);goHome();},true)}</View>:<View style={styles.actions}>{button('Save career',()=>persist(career),true)}{button('Main menu',()=>goHome(),true)}</View>}</>}
 {page==='Settings'&&<>{title('PREFERENCES & DATA','Settings')}{txt('Set up Cricket Empire to suit the way you play.',{...styles.muted,marginTop:-12,marginBottom:16})}<View style={{marginBottom:8}}>{txt('GAMEPLAY',styles.eyebrow)}{txt('Saving preferences',styles.heading)}{card(<><View style={[styles.row,{alignItems:'center',paddingVertical:6,borderBottomWidth:0}]}><View style={{flex:1,paddingRight:16}}>{txt('Autosave after each action',styles.heading)}{txt('Keep your current career up to date as you play.',styles.muted)}</View><Switch accessibilityLabel="Autosave after each action" value={auto} onValueChange={v=>{setAuto(v);saveSettings({auto:v});}}/></View>{txt('Up to five separate careers can be saved on this device. Browser and Expo Go saves are stored separately.',{...styles.muted,marginTop:8})}</>)}</View><View style={{marginBottom:8}}>{txt('CAREER SAVES',styles.eyebrow)}{txt('Manage your careers',styles.heading)}{card(<><View style={[styles.row,{alignItems:'center',paddingVertical:6,borderBottomWidth:0}]}><View style={{flex:1,paddingRight:12}}>{txt(`${saveSlots.length} of 5 save slots in use`,styles.heading)}{txt('Load, rename, or remove a career save.',styles.muted)}</View>{button(showSavedCareers?'Hide saves':'Manage saves',()=>setShowSavedCareers(value=>!value),true)}</View></>)}{showSavedCareers&&saveManager()}</View><View style={{marginBottom:8}}>{txt('ACCESSIBILITY',styles.eyebrow)}{txt('Display & readability',styles.heading)}{card(<>{txt('Adjust the text and contrast to make the game comfortable to read. These preferences apply across the app.',styles.muted)}{txt('Text size', {fontWeight:'800',marginTop:12})}<View accessibilityRole="radiogroup" accessibilityLabel="Text size" style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginTop:8}}>{[['Small','Compact'],['Standard','Default'],['Large','Larger text']].map(([size,hint])=>{const selected=accessibility.textSize===size;return <Pressable key={size} accessibilityRole="radio" accessibilityState={{selected}} onPress={()=>{const next={...accessibility,textSize:size};setAccessibility(next);saveSettings({accessibility:next});}} style={{flexGrow:1,flexBasis:110,minWidth:96,paddingVertical:12,paddingHorizontal:13,borderRadius:9,borderWidth:1.5,borderColor:selected?'#E8D15D':'rgba(220,232,226,0.22)',backgroundColor:selected?'rgba(212,185,111,0.18)':'rgba(9,18,24,0.65)'}}><Text style={accessibleText({fontSize:15,fontWeight:'800',color:selected?'#F2F1E7':'#E6ECE8'})}>{size}</Text><Text style={accessibleText({fontSize:11,color:'#A5B4AE',marginTop:3})}>{hint}</Text></Pressable>;})}</View>{txt('Large text enlarges menus, buttons and most game text.',styles.muted)}<View style={{height:1,backgroundColor:'rgba(220,232,226,0.15)',marginVertical:12}}/><View style={{flexDirection:'row',alignItems:'center',gap:12,padding:12,borderRadius:9,backgroundColor:'rgba(9,18,24,0.62)'}}><View style={{flex:1}}>{txt('High contrast',styles.heading)}{txt('Brighten text and strengthen card borders.',styles.muted)}</View><Switch accessibilityLabel="High contrast" value={accessibility.highContrast} onValueChange={value=>{const next={...accessibility,highContrast:value};setAccessibility(next);saveSettings({accessibility:next});}}/></View><View style={{flexDirection:'row',alignItems:'center',gap:12,padding:12,borderRadius:9,backgroundColor:'rgba(9,18,24,0.62)',marginTop:8}}><View style={{flex:1}}>{txt('Reduce background imagery',styles.heading)}{txt('Dim the oval background behind menus and match screens.',styles.muted)}</View><Switch accessibilityLabel="Reduce background imagery" value={accessibility.reduceBackground} onValueChange={value=>{const next={...accessibility,reduceBackground:value};setAccessibility(next);saveSettings({accessibility:next});}}/></View></>)}</View><View style={{marginBottom:8}}>{txt('BACKUP & RESTORE',styles.eyebrow)}{txt('Move a career safely',styles.heading)}{card(<>{txt('Create a text backup to keep a copy outside the app. Restoring a backup replaces the current device save.',styles.muted)}<View style={styles.actions}>{button('Create backup text',()=>setBackup(E.encode(career||saved)),true,!career&&!saved)}</View><TextInput accessibilityLabel="Career backup" multiline value={backup} onChangeText={setBackup} placeholder="Create a backup or paste backup text here" placeholderTextColor="#81958E" style={[styles.input,{minHeight:130,marginTop:4,fontFamily:'inherit'}]}/><View style={styles.actions}>{button('Restore backup',()=>{try{const c=E.decode(backup);setCareer(c);persist(c);navigatePage('Career');restoreCareerView(c);}catch(e){setNotice(e.message);}},true,!backup.trim())}</View></>)}</View><View style={{marginBottom:8}}>{txt('ABOUT',styles.eyebrow)}{card(<View style={{flexDirection:'row',alignItems:'center',gap:14,flexWrap:'wrap'}}><View style={{flex:1,minWidth:180}}>{txt('Cricket Empire',styles.heading)}{txt('Read about the game and its cricket world.',styles.muted)}</View>{button('How to play',()=>navigatePage('Guide'),true)}{button('About Cricket Empire',()=>navigatePage('About'),true)}</View>)}</View></>}
 {page==='Guide'&&<>{title('HOW TO PLAY','Cricket basics')}{card(<>{txt('THE MATCH',styles.eyebrow)}{txt('Runs, wickets and overs',styles.heading)}{txt('Batters score by running between the wickets or hitting boundaries. A wicket ends a batter’s innings. An over is six legal balls; wides and no-balls add runs without using a legal ball.',styles.muted)}{txt('T20 is a short limited-overs match, ODI is longer, and First-class cricket is played over multiple days with two innings per team.',styles.muted)}</>)}{card(<>{txt('YOUR TEAM',styles.eyebrow)}{txt('Read the player ratings',styles.heading)}{txt('Batting rates run-scoring ability, Bowling reflects wicket-taking and control, Fielding affects catches and stops. Form and fitness can change how those skills work in a match.',styles.muted)}{txt('Set your XI, captain and vice-captain from Team → Squad. Your decisions apply to your club only; the AI runs every other team.',styles.muted)}</>)}{card(<>{txt('TACTICS & FIELDING',styles.eyebrow)}{txt('Choose a plan for the situation',styles.heading)}{txt('Defensive batting protects wickets; Aggressive batting trades risk for boundaries. Attack bowling looks for wickets; Contain limits scoring. Field presets change where your eleven fielders wait and influence chances and boundary saves.',styles.muted)}{txt('Attacking crowds the bat, Powerplay protects the circle, Balanced covers the main scoring areas, Defensive spreads the ring, and Boundary pushes more players back.',styles.muted)}</>)}{card(<>{txt('FOLLOW THE CAREER',styles.eyebrow)}{txt('Fixtures, saves and season reviews',styles.heading)}{txt('Resolve matchdays in order from Fixtures. Use the fixed Next Action button at the bottom to jump to your next decision. Autosave keeps the current career updated; Manage saves lets you keep several careers.',styles.muted)}</>)}{button('Back',goBack,true)}</>}
 {page==='About'&&<>{title('ABOUT','Cricket Empire v0.15.0')}{card(<>{txt('Build your club and compete in T20, ODI and First-class cricket.',styles.heading)}{txt('Play Domestic or International careers, or play a quick Exhibition Match.',styles.text)}{txt('All teams and players are fictional.',styles.muted)}</>)}{button('Back',goBack,true)}</>}
 {!!notice&&<Pressable onPress={()=>setNotice('')} style={styles.notice}>{txt(notice+'  ×',{color:'#DDD0A2'})}</Pressable>}</ScrollView>{page==='Career'&&career&&dockAction&&<View style={styles.actionDock}>{liveMatchControls?<View style={{flexDirection:'row',justifyContent:'space-between',gap:5,flexWrap:'wrap'}}>{button('Next Ball',()=>update(E.step))}{button('Next Over',advanceOver,true)}{button('Scorecard',openLiveScorecard,true)}</View>:<Pressable accessibilityRole="button" accessibilityLabel={'Next action: '+dockAction.label} onPress={dockAction.onPress} disabled={dockAction.disabled} style={[styles.actionDockButton,dockAction.disabled&&{opacity:.45},accessibility.highContrast&&{backgroundColor:'#A9E2BE',borderWidth:2,borderColor:'#F2F1E7'}]}><Text style={accessibleText(styles.actionDockText)}>{dockAction.label}</Text></Pressable>}</View>}</SafeAreaView>;
}
class AppBoundary extends React.Component{
 state={error:null,attempt:0};
 static getDerivedStateFromError(error){return {error};}
 componentDidCatch(error,info){console.error('Cricket Empire screen render failed:',error,info?.componentStack);}
 render(){if(this.state.error)return <SafeAreaView style={{flex:1,backgroundColor:'#071211',justifyContent:'center',padding:24}}><Text style={{color:'#F2F1E7',fontSize:24,fontWeight:'800',marginBottom:10}}>This screen hit a problem</Text><Text style={{color:'#A5B4AE',fontSize:15,lineHeight:22,marginBottom:20}}>Your career is saved. Return to the main menu and try again. Error details are recorded for troubleshooting.</Text><Text style={{color:'#E8D15D',fontSize:13,marginBottom:20}}>{String(this.state.error?.message||'Unknown screen error')}</Text><Pressable accessibilityRole="button" onPress={()=>this.setState(state=>({error:null,attempt:state.attempt+1}))} style={{backgroundColor:'#E8D15D',padding:14,borderRadius:8,alignSelf:'flex-start'}}><Text style={{color:'#10271F',fontWeight:'800'}}>Return to main menu</Text></Pressable></SafeAreaView>;return <AppScreen key={this.state.attempt}/>;}
}
export default function App(){return <AppBoundary/>;}const styles=StyleSheet.create({safe:{flex:1,backgroundColor:'#0B1B1C'},actionDock:{paddingHorizontal:14,paddingTop:9,paddingBottom:7,borderTopWidth:1,borderColor:'rgba(212,185,111,0.42)',backgroundColor:'rgba(5,16,21,0.96)'},dockLabel:{color:'#E8D15D',fontSize:10,fontWeight:'900',letterSpacing:1.4,marginBottom:6},actionDockButton:{minHeight:46,borderRadius:9,backgroundColor:'#E8D15D',justifyContent:'center',alignItems:'center',paddingHorizontal:14},actionDockText:{color:'#10271F',fontSize:16,fontWeight:'900'},backdrop:{...StyleSheet.absoluteFillObject},backdropImage:{opacity:1},backdropTint:{...StyleSheet.absoluteFillObject,backgroundColor:'rgba(5,14,18,0.16)'},shell:{maxWidth:1120,width:'100%',alignSelf:'center',paddingBottom:36},header:{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',gap:14,paddingBottom:16,borderBottomWidth:1,borderColor:'#2B4143',marginBottom:18},brandLockup:{flexDirection:'row',alignItems:'center',gap:10},brandIcon:{width:34,height:34},brand:{fontSize:18,fontWeight:'900',letterSpacing:2,color:'#F2F1E7'},tag:{color:'#A5B4AE',fontSize:11,letterSpacing:2,paddingTop:6},eyebrow:{color:'#E8D15D',fontSize:11,fontWeight:'800',letterSpacing:1.6,marginBottom:8},title:{color:'#F2F1E7',fontSize:30,fontWeight:'800',lineHeight:36},text:{color:'#E6ECE8',fontSize:15,lineHeight:21},heading:{fontSize:18,fontWeight:'700',marginBottom:8},muted:{color:'#A5B4AE',fontSize:13,lineHeight:19,marginVertical:4},actions:{flexDirection:'row',flexWrap:'wrap',gap:8,marginVertical:12},button:{backgroundColor:'#D6E875',paddingVertical:9,paddingHorizontal:13,borderRadius:7,alignSelf:'flex-start'},secondary:{backgroundColor:'rgba(12,24,30,0.82)',borderWidth:1,borderColor:'rgba(220,232,226,0.22)'},buttonText:{color:'#10271F',fontSize:14,fontWeight:'800'},card:{backgroundColor:'rgba(5,20,25,0.86)',borderColor:'rgba(220,232,226,0.20)',borderWidth:1,borderRadius:12,padding:16,marginBottom:12,flexGrow:1,width:"100%",minWidth:0},grid:{flexDirection:'row',flexWrap:'wrap',gap:12,marginVertical:12},club:{padding:16,backgroundColor:'rgba(9,18,24,0.74)',borderColor:'rgba(220,232,226,0.24)',borderWidth:2,borderRadius:12,minWidth:220,flexGrow:1,flexBasis:'30%'},clubIcon:{fontSize:30,color:'#E8D15D',marginBottom:18},teamChoices:{flexDirection:'row',flexWrap:'wrap',gap:8,marginBottom:16},teamChoice:{flexDirection:'row',alignItems:'center',gap:10,padding:11,borderRadius:8,borderWidth:1,borderColor:'rgba(220,232,226,0.20)',backgroundColor:'rgba(9,18,24,0.72)',width:'100%'},selectedTeamChoice:{borderColor:'#E8D15D',backgroundColor:'rgba(40,68,56,0.82)'},formatChoices:{flexDirection:'row',flexWrap:'wrap',gap:8,marginVertical:8},formatOption:{flexBasis:'47%',flexGrow:1,minWidth:125,paddingVertical:10,paddingHorizontal:12,borderRadius:8,borderWidth:1,borderColor:'rgba(220,232,226,0.20)',backgroundColor:'rgba(9,18,24,0.72)'},formatOptionSelected:{borderColor:'#E8D15D',backgroundColor:'rgba(40,68,56,0.82)'},formatName:{fontSize:15,fontWeight:'800',color:'#F2F1E7'},formatHint:{fontSize:11,color:'#A5B4AE',marginTop:3},wizardProgress:{flexDirection:'row',flexWrap:'wrap',gap:7,marginBottom:14},wizardStep:{paddingVertical:8,paddingHorizontal:10,borderRadius:7,borderWidth:1,borderColor:'rgba(220,232,226,0.20)',backgroundColor:'rgba(9,18,24,0.72)'},wizardStepActive:{backgroundColor:'#E8D15D',borderColor:'#E8D15D'},wizardStepDone:{borderColor:'rgba(212,185,111,0.6)'},teamChoiceIcon:{fontSize:13,marginBottom:0,minWidth:38},tabs:{flexDirection:'row',flexWrap:'wrap',gap:6,marginBottom:25},sectionTabs:{flexDirection:'row',flexWrap:'wrap',gap:8,marginBottom:8},sectionTab:{paddingVertical:9,paddingHorizontal:13,borderRadius:7,backgroundColor:'rgba(11,22,28,0.76)'},subtabs:{flexDirection:'row',flexWrap:'wrap',gap:6,marginBottom:22,paddingBottom:10,borderBottomWidth:1,borderColor:'#2B4143'},subtab:{paddingVertical:7,paddingHorizontal:9,borderRadius:6,backgroundColor:'rgba(11,22,28,0.76)'},activeSubtab:{borderWidth:1,borderColor:'#E8D15D'},tab:{padding:12,borderRadius:6,backgroundColor:'rgba(11,22,28,0.76)'},activeTab:{backgroundColor:'#E8D15D'},row:{flexDirection:'row',justifyContent:'space-between',gap:14,paddingVertical:9,borderBottomWidth:1,borderColor:'#304648',flexWrap:'wrap'},fieldOval:{width:300,maxWidth:'100%',height:220,borderRadius:150,borderWidth:2,borderColor:'rgba(221,235,222,0.65)',backgroundColor:'rgba(57,119,77,0.40)',position:'relative',overflow:'hidden',alignSelf:'center',marginVertical:18},groundRing:{position:'absolute',left:'18%',top:'12%',width:'64%',height:'76%',borderWidth:1,borderColor:'rgba(242,241,231,0.24)',borderRadius:140},groundInnerRing:{position:'absolute',left:'34%',top:'28%',width:'32%',height:'44%',borderWidth:1,borderColor:'rgba(242,241,231,0.20)',borderRadius:100},matchSetupSteps:{flexDirection:'row',flexWrap:'wrap',gap:6,marginTop:8,marginBottom:4},matchSetupStep:{flexGrow:1,minWidth:65,paddingVertical:7,paddingHorizontal:6,alignItems:'center',borderRadius:7,borderWidth:1,borderColor:'rgba(220,232,226,0.24)',backgroundColor:'rgba(9,18,24,0.62)'},matchSetupNeedsFix:{borderColor:'#E0A28E',backgroundColor:'rgba(112,46,40,0.35)'},matchSetupNumber:{fontSize:16,fontWeight:'900',color:'#E8D15D'},crowdReaction:{alignSelf:'center',marginVertical:5,paddingVertical:7,paddingHorizontal:12,borderRadius:18,backgroundColor:'rgba(184,71,58,0.82)',borderWidth:1,borderColor:'#F2EBD7',color:'#FFF4D4',fontSize:11,fontWeight:'900',letterSpacing:1.1,textAlign:'center'},fieldPitch:{position:'absolute',width:34,height:76,left:'50%',top:'50%',marginLeft:-17,marginTop:-38,borderWidth:1,borderColor:'rgba(239,224,184,0.8)',backgroundColor:'rgba(190,157,104,0.35)',alignItems:'center',justifyContent:'center'},fieldCrease:{width:28,height:2,backgroundColor:'#F2EBD7'},fielder:{position:'absolute',width:24,height:24,borderRadius:12,marginLeft:-12,marginTop:-12,alignItems:'center',justifyContent:'center',backgroundColor:'#E8D15D',borderWidth:1,borderColor:'#F2F1E7'},fielderNumber:{fontSize:9,fontWeight:'900',color:'#23372E'},fieldBall:{position:'absolute',left:'50%',top:'50%',marginLeft:-5,marginTop:-5,width:10,height:10,borderRadius:5,alignItems:'center',justifyContent:'center',backgroundColor:'#B8473A'},matchBall:{position:'absolute',left:'50%',top:'50%',marginLeft:-7,marginTop:-7,width:14,height:14,borderRadius:7,alignItems:'center',justifyContent:'center',backgroundColor:'#B8473A',borderWidth:1,borderColor:'#F2F1E7',shadowColor:'#B8473A',shadowOpacity:.8,shadowRadius:5},shotTrail:{position:'absolute',width:5,height:5,marginLeft:-2.5,marginTop:-2.5,borderRadius:3,backgroundColor:'rgba(248,239,196,0.82)'},walkOnBadge:{width:42,height:42,borderRadius:21,textAlign:'center',textAlignVertical:'center',overflow:'hidden',backgroundColor:'rgba(212,185,111,0.18)',color:'#E8D15D',fontSize:16,fontWeight:'900',marginBottom:6},pitch:{height:112,maxWidth:550,borderRadius:80,borderWidth:1,borderColor:'rgba(220,232,226,0.24)',backgroundColor:'rgba(9,18,24,0.54)',alignItems:'center',justifyContent:'center',flexDirection:'row',gap:40,marginBottom:20},crease:{width:4,height:46,backgroundColor:'#C6BD9B',opacity:.6},input:{backgroundColor:'#0B1B1C',color:'#E6ECE8',borderWidth:1,borderColor:'#3B5650',padding:12,minHeight:110,marginVertical:15,borderRadius:6},notice:{padding:16,backgroundColor:'rgba(9,18,24,0.84)',borderWidth:1,borderColor:'rgba(220,232,226,0.20)',borderRadius:8,marginVertical:16},menuKicker:{color:'#E8D15D',fontSize:10,fontWeight:'900',letterSpacing:1.6,marginBottom:7},menuHero:{color:'#F5F3E6',fontSize:38,fontWeight:'900',lineHeight:40,letterSpacing:0.5},menuSubhead:{color:'#CFD8D0',fontSize:13,lineHeight:19,marginTop:4},menuScoreboard:{width:'86%',maxWidth:360,minHeight:205,alignSelf:'center',justifyContent:'center',backgroundColor:'rgba(20,74,48,0.52)',borderColor:'rgba(232,209,93,0.72)',borderWidth:2,borderRadius:180,paddingHorizontal:32,paddingVertical:24,marginTop:10,marginBottom:20,shadowColor:'#071211',shadowOpacity:0.28,shadowRadius:14,elevation:5},menuScoreTop:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:6},menuMeta:{color:'#B6C7C1',fontSize:9,fontWeight:'800',letterSpacing:1},menuFormat:{color:'#E8D15D',fontSize:9,fontWeight:'900',letterSpacing:0.7},menuScoreMain:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingVertical:13,borderBottomWidth:1,borderColor:'rgba(225,238,222,0.16)'},menuScoreCell:{flex:1},menuScoreLabel:{color:'#A8BCB4',fontSize:9,fontWeight:'800',letterSpacing:1.3},menuScoreValue:{color:'#F4F1E3',fontSize:30,fontWeight:'900',lineHeight:34,marginTop:2},menuWicketMark:{flexDirection:'row',alignItems:'flex-end',gap:3,height:25,paddingBottom:2},menuWicketMarkBar:{width:3,height:18,backgroundColor:'#E8D15D',borderRadius:2},menuScoreBottom:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:6,paddingTop:10},menuReady:{color:'#D8E4C5',fontSize:9,fontWeight:'900',letterSpacing:1},menuStart:{minHeight:60,borderRadius:13,backgroundColor:'#E8D15D',paddingHorizontal:16,paddingVertical:10,flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:9},menuStartTitle:{color:'#10271F',fontSize:20,fontWeight:'900',letterSpacing:0.6},menuStartHint:{color:'#2D4634',fontSize:10,marginTop:2},menuArrow:{fontSize:27,color:'#112A20',fontWeight:'700'},menuQuickRow:{flexDirection:'row',gap:9},menuQuickTile:{flex:1,minHeight:82,borderRadius:12,backgroundColor:'rgba(5,20,25,0.84)',borderWidth:1,borderColor:'rgba(235,242,217,0.22)',padding:11},menuQuickIcon:{fontSize:16,color:'#E8D15D',marginBottom:3},menuQuickTitle:{color:'#F2F2E6',fontSize:15,fontWeight:'900',letterSpacing:0.4},menuQuickHint:{color:'#B6C7C1',fontSize:9,marginTop:2},menuSettings:{marginTop:9,minHeight:39,borderBottomWidth:1,borderColor:'rgba(235,242,217,0.22)',flexDirection:'row',alignItems:'center',justifyContent:'space-between'},menuSettingsText:{color:'#DCE5D7',fontSize:11,fontWeight:'800',letterSpacing:1.1},menuArrowSmall:{color:'#E8D15D',fontSize:17,fontWeight:'700'},footer:{color:'#728780',fontSize:10,letterSpacing:1,marginTop:40}});







