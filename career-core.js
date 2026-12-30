/* MR FOOTBALL 27 · Quick Career core */
(function(){
 'use strict';
 const DATA=window.MR_CAREER_DATA;
 const COMPLETED='career_completed_v1';
 const slotKey='mr27_career_slot';
 const activeSlot=()=>Math.min(3,Math.max(1,Number(localStorage.getItem(slotKey))||1));
 const careerKey=(slot=activeSlot())=>'career_active_v1'+(slot===1?'':'_slot'+slot);
 const careerSlots=()=>[1,2,3].map(slot=>read(careerKey(slot),null)??read(careerKey(slot)+'_mirror',null));
 const switchSlot=slot=>{
  if(![1,2,3].includes(slot)||(typeof match!=='undefined'&&match.active)||loadCareer()?.liveMatch)return false;
  try{
   localStorage.setItem(slotKey,String(slot));
   const c=careerSlots()[slot-1];
   chooseLeague(c?.clubId,!c||c.rosterEdition==='2026/27',c);
   return true;
  }catch{return false;}
 };
 const clone=x=>JSON.parse(JSON.stringify(x));
 const rand=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const money=n=>Math.round(Number(n)||0);
 const original=DATA.clubs;
 const groups=window.MRLeagues, previous=window.MRLeaguesLegacy||groups;
 const initialClubs=new Map([...Object.values(groups).flatMap(g=>g.clubs),...Object.values(previous).flatMap(g=>g.clubs),...original].map(c=>[c,clone(c)]));
 const historicalIds={barcelona:'club131',real_madrid:'club418',atletico:'club13',villarreal:'club1050',alaves:'club1108',sociedad:'club681',levante:'club3368',valencia:'club1049'};
 const leagueFor=(id,list)=>Object.keys(list).find(k=>list[k].clubs.some(c=>c.id===id))||'legacy';
 const spanishKeys=['ES1','ES2','ES3A','ES3B'];
 function spanishClubs(){return spanishKeys.flatMap(key=>groups[key].clubs)}
 function russianClubs(){return [...groups.RU1.clubs,...groups.RU2.clubs]}
 function chooseLeague(id,isCurrent=true,career=null){
   const list=isCurrent?groups:previous;
   DATA.rosterEdition=isCurrent?'2026/27':'2025/26';
   DATA.league=leagueFor(id,list);DATA.clubs=list[DATA.league]?.clubs||original;
   if(isCurrent && career?.divisions && ['RU1','RU2'].includes(DATA.league)){
    const all=russianClubs(), d=career.divisions;
    if(d.RU1?.length===16 && d.RU2?.length===18 && all.every(t=>d.RU1.includes(t.id)||d.RU2.includes(t.id))){
     DATA.league=d.RU1.includes(id)?'RU1':'RU2';
     DATA.clubs=all.filter(t=>d[DATA.league].includes(t.id));
    }
   }
   if(isCurrent&&career?.spanishDivisions&&spanishKeys.includes(DATA.league)){
    const all=spanishClubs(),d=career.spanishDivisions;
    const target=spanishKeys.find(key=>d[key]?.includes(id));
    if(target&&[20,22,20,20].every((n,i)=>d[spanishKeys[i]]?.length===n)){
     DATA.league=target;
     DATA.clubs=all.filter(t=>d[target].includes(t.id));
    }
   }
   DATA.leagueName=list[DATA.league]?.name||'Ла Лига';
   for(const club of DATA.clubs){
    const base=initialClubs.get(club);
    if(base){club.players=clone(base.players);club.strength=base.strength;delete club.manager;delete club.recentForm;}
   }
   window.MR27CareerV30?.restoreWorld();
 }
 const clubById=id=>DATA.clubs.find(c=>c.id===id)||original.find(c=>c.id===id)||groups[leagueFor(id,groups)]?.clubs.find(c=>c.id===id)||previous[leagueFor(id,previous)]?.clubs.find(c=>c.id===id);
 const fmt=n=>money(n).toLocaleString('ru-RU');
 const read=(k,f)=>{
  try{
   const v=JSON.parse(localStorage.getItem(k));
   const packed=v?.marketStorage;
   if(packed&&Array.isArray(packed.columns)&&Array.isArray(packed.rows)){
    v.market=packed.rows.map(row=>Object.fromEntries(packed.columns.flatMap((key,i)=>row[i]==null?[]:[[key,row[i]]])));
    delete v.marketStorage;
   }
   return v??f;
  }catch{return f;}
 };
 function packCareer(c){
  if(!Array.isArray(c.market))return c;
  const columns=[...new Set(c.market.flatMap(p=>Object.keys(p)))];
  return {...c,market:undefined,marketStorage:{columns,rows:c.market.map(p=>columns.map(key=>p[key]))}};
 }
 const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}};
 const playerName=p=>p?.name||'Игрок';
 function poisson(lambda){let L=Math.exp(-lambda),k=0,p=1;do{k++;p*=Math.random();}while(p>L&&k<12);return k-1;}
 const loadedCareer=read(careerKey(),null)??read(careerKey()+'_mirror',null);
 chooseLeague(loadedCareer?.clubId,!loadedCareer||loadedCareer.rosterEdition==="2026/27",loadedCareer);
 function buildSchedule(ids){
  let rot=ids.slice(),n=rot.length,rounds=[];
  for(let r=0;r<n-1;r++){
   const games=[];
   for(let i=0;i<n/2;i++){
    let a=rot[i],b=rot[n-1-i];if((r+i)%2)[a,b]=[b,a];games.push({home:a,away:b});
   }
   rounds.push(games);rot=[rot[0],rot[n-1],...rot.slice(1,n-1)];
  }
  const second=rounds.map(g=>g.map(x=>({home:x.away,away:x.home})));
  return rounds.concat(second);
 }
 function freshTable(clubs){return clubs.map(c=>({clubId:c.id,name:c.name,pts:0,p:0,w:0,d:0,l:0,gf:0,ga:0,gd:0}));}
 function selectStartingXI(players,formation='4-3-3'){
  const pool=players.filter(p=>!(Number(p.injury)>0)&&!(Number(p.suspended)>0)),take=pos=>{const i=pool.findIndex(p=>p.pos===pos);return i>=0?pool.splice(i,1)[0]:null;};
  const parts=String(formation||'4-3-3').split('-').map(Number),defCount=clamp(parts[0]||4,3,5),forwardCount=clamp(parts[parts.length-1]||3,1,3),midCount=Math.max(2,10-defCount-forwardCount);
  const gk=take('GK'),best=arr=>arr.sort((a,b)=>b.ovr-a.ovr);
  const defenders=best(pool.filter(p=>['CB','LB','RB'].includes(p.pos))).slice(0,defCount);defenders.forEach(p=>pool.splice(pool.indexOf(p),1));
  const mids=best(pool.filter(p=>['CDM','CM','CAM','LM','RM'].includes(p.pos))).slice(0,midCount);mids.forEach(p=>pool.splice(pool.indexOf(p),1));
  const forwards=best(pool.filter(p=>['ST','LW','RW'].includes(p.pos))).slice(0,forwardCount);forwards.forEach(p=>pool.splice(pool.indexOf(p),1));
  return [gk,...defenders,...mids,...forwards,...best(pool)].filter(Boolean).slice(0,11).map(p=>p.id);
 }
 function academyIdentity(league){
  const local={
   RU:['Россия',['Илья','Егор','Матвей','Артём','Никита','Кирилл'],['Белов','Орлов','Фомин','Кузнецов','Волков','Соколов']],
   ES:['Испания',['Hugo','Pablo','Iker','Mario','Álvaro','Diego'],['Martínez','Navarro','Ruiz','Torres','Molina','Serrano']],
   GB:['Англия',['Harry','Jack','Leo','Ben','Owen','James'],['Reed','Scott','Price','Dixon','Brown','Jones']],
   FR:['Франция',['Jules','Lucas','Enzo','Noah','Louis','Théo'],['Martin','Bernard','Dubois','Giraud','Robert','Petit']],
   IT:['Италия',['Luca','Marco','Matteo','Diego','Gabriele','Nicola'],['Rossi','Bianchi','Galli','Moretti','Costa','Sala']],
   L1:['Германия',['Lukas','Leon','Finn','Paul','Emil','Max'],['Müller','Schmidt','Koch','Wolf','Weber','Lang']]
  };
  const [nation,first,last]=local[String(league).slice(0,2)]||local.ES;
  return {nation,first,last};
 }
 function makeAcademy(){
  const local=academyIdentity(DATA.league);
  return ['GK','CB','ST'].map((pos,i)=>({
   id:'academy_youth_'+(i+1),name:pick(local.first)+' '+pick(local.last),nation:local.nation,
   pos,age:16,ovr:rand(43,51),potential:rand(68,81),value:0,academy:true,appearances:0,generated:true
  }));
 }
 function sortTable(table){return table.sort((a,b)=>b.pts-a.pts||b.gd-a.gd||b.gf-a.gf||a.name.localeCompare(b.name,'ru'));}
 const cupRoundName=n=>n===2?'Финал':n===4?'Полуфинал':n===8?'Четвертьфинал':'1/'+(n/2)+' финала';
 function makeCup(clubIds,userId){
  if(DATA.rosterEdition==='2026/27' && ['RU1','RU2'].includes(DATA.league))clubIds=russianClubs().map(t=>t.id);
  if(DATA.rosterEdition==='2026/27'&&spanishKeys.includes(DATA.league))clubIds=spanishClubs().map(t=>t.id);
  const pool=clubIds.slice().sort(()=>Math.random()-.5);
  // Игрок не получает технический проход в первом раунде: его клуб всегда среди участников предварительного раунда.
  const base=2**Math.floor(Math.log2(pool.length));
  const prelim=pool.length===base?base:(pool.length-base)*2,userAt=pool.indexOf(userId);if(userAt>=prelim)[pool[0],pool[userAt]]=[pool[userAt],pool[0]];
  const first=[];const byes=pool.slice(prelim);
  for(let i=0;i<prelim;i+=2)first.push({home:pool[i],away:pool[i+1],done:false,winner:null,score:null});
  const idx=first.findIndex(m=>[m.home,m.away].includes(userId));
  if(idx>0)first.unshift(...first.splice(idx,1));
  return {size:pool.length,round:1,roundName:pool.length===base?cupRoundName(base):'Предварительный раунд',teams:byes.concat(first.flatMap(x=>[x.home,x.away])),matches:first,champion:null,history:[],userId};
 }
 function teamPower(career,clubId){
  if(clubId===career.clubId){
   const byId=new Map(career.players.map(p=>[p.id,p]));
   const ids=career.lineup.slice(0,11);let arr=ids.map(id=>byId.get(id)).filter(Boolean);
   if(arr.length<11)arr=career.players.slice(0,11);
   const available=arr.filter(p=>!(p.injury>0)&&!(p.suspended>0));const active=available.length?available:arr;
   const roleMap={"3-4-3": ["GK", "CB", "CB", "CB", "LM", "CM", "CM", "RM", "LW", "ST", "RW"], "5-3-2": ["GK", "LWB", "CB", "CB", "CB", "RWB", "CM", "CDM", "CM", "ST", "ST"], "4-1-4-1": ["GK", "LB", "CB", "CB", "RB", "CDM", "LM", "CM", "CM", "RM", "ST"], "4-3-2-1": ["GK", "LB", "CB", "CB", "RB", "CM", "CDM", "CM", "CAM", "CAM", "ST"], "4-2-2-2": ["GK", "LB", "CB", "CB", "RB", "CDM", "CDM", "CAM", "CAM", "ST", "ST"], "3-4-1-2": ["GK", "CB", "CB", "CB", "LM", "CM", "CM", "RM", "CAM", "ST", "ST"], "5-2-1-2": ["GK", "LWB", "CB", "CB", "CB", "RWB", "CM", "CM", "CAM", "ST", "ST"], "4-1-2-1-2": ["GK", "LB", "CB", "CB", "RB", "CDM", "CM", "CM", "CAM", "ST", "ST"], "3-2-4-1": ["GK", "CB", "CB", "CB", "CDM", "CDM", "LM", "CAM", "CAM", "RM", "ST"], "4-2-4": ["GK", "LB", "CB", "CB", "RB", "CM", "CM", "LW", "ST", "ST", "RW"],'4-3-3':['GK','LB','CB','CB','RB','CM','CDM','CM','LW','ST','RW'],'4-2-3-1':['GK','LB','CB','CB','RB','CDM','CDM','CAM','LW','ST','RW'],'4-4-2':['GK','LB','CB','CB','RB','LM','CM','CM','RM','ST','ST'],'3-5-2':['GK','CB','CB','CB','LWB','CM','CDM','CM','RWB','ST','ST'],'3-4-3':['GK','CB','CB','CB','LM','CM','CM','RM','LW','ST','RW'],'5-3-2':['GK','LB','CB','CB','CB','RB','CM','CDM','CM','ST','ST'],'4-1-4-1':['GK','LB','CB','CB','RB','CDM','LM','CM','CM','RM','ST'],'4-3-2-1':['GK','LB','CB','CB','RB','CM','CDM','CM','CAM','CAM','ST']};
   const roles=roleMap[career.formation]||roleMap['4-3-3'];
   const average=active.reduce((sum,p)=>{const slot=ids.indexOf(p.id),fit=window.MR27CareerV30?.positionFit(p,roles[slot])||0;return sum+Math.max(35,(p.ovr||60)+fit-(p.injury>0?12:0)-(p.suspended>0?22:0))*(1-(p.fatigue||0)/250);},0)/Math.max(1,active.length);
   const missing=Math.max(0,11-active.length);const penalty=missing*2.2;
   const clubStrength=clubById(clubId)?.strength||average;return average*.72+clubStrength*.28-penalty;
  }
  return career.opponentRatings[clubId]||clubById(clubId)?.strength||74;
 }
 function tacticBonus(t){
  const ag=(Number(t.aggression)||50)-50,pr=(Number(t.pressing)||50)-50,te=(Number(t.tempo)||50)-50;
  let bonus=ag*.025+pr*.03+te*.025;
  if(t.mentality==='Атака')bonus+=1.2;if(t.mentality==='Все в атаку')bonus+=2;if(t.mentality==='Оборона')bonus-=1.1;if(t.mentality==='Осторожный')bonus-=.5;
  if(t.pressingStyle==='Высокий прессинг')bonus+=.8;if(t.pressingStyle==='Контрпрессинг')bonus+=1.1;if(t.pressingStyle==='Низкий блок')bonus-=.6;
  if(t.width==='Широкая')bonus+=.35;if(t.width==='Узкая')bonus+=.15;if(t.defenceLine==='Высокая')bonus+=.45;if(t.defenceLine==='Глубокая')bonus-=.35;
  if(t.buildUp==='Быстрые атаки'||t.buildUp==='Длинные передачи')bonus+=.55;if(t.chanceCreation==='Через фланги')bonus+=.35;if(t.chanceCreation==='Быстрые атаки')bonus+=.55;
  if(t.mentality==='Контроль мяча'&&t.buildUp==='Короткий пас')bonus+=1.1;
  if(t.mentality==='Контратака'&&t.buildUp==='Быстрые атаки')bonus+=1.4;
  if(t.pressingStyle==='Высокий прессинг'&&t.defenceLine==='Высокая')bonus+=.8;
  if(t.pressingStyle==='Низкий блок'&&t.defenceLine==='Глубокая')bonus+=.9;
  const form=t.formation||'4-3-3';if(form==='4-3-3'&&t.width==='Широкая'&&t.pressingStyle==='Высокий прессинг')bonus+=1.2;if(form==='4-2-3-1'&&t.mentality==='Контроль мяча'&&t.buildUp==='Короткий пас')bonus+=1.4;if(form==='4-4-2'&&t.buildUp==='Длинные передачи')bonus+=1.1;if(form==='3-5-2'&&t.mentality==='Контратака')bonus+=1.2;if(form==='5-3-2'&&t.mentality==='Оборона'&&t.defenceLine==='Глубокая')bonus+=1.4;if(form==='3-4-3'&&t.width==='Широкая'&&t.mentality==='Атака')bonus+=1.1;
  return clamp(bonus,-8,8);
 }
 function scoreMatch(homePower,awayPower,homeAdv=3,homeTactics=0,awayTactics=0){
  const h=homePower+homeAdv+homeTactics,a=awayPower+awayTactics;
  const lh=clamp(1.12+(h-a)*.036,.48,1.98),la=clamp(1.02+(a-h)*.034,.42,1.90);
  return {home:poisson(lh),away:poisson(la)};
 }
 function addTableResult(table,home,away,score){
  const h=table.find(x=>x.clubId===home),a=table.find(x=>x.clubId===away);if(!h||!a)return;
  h.p++;a.p++;h.gf+=score.home;h.ga+=score.away;a.gf+=score.away;a.ga+=score.home;
  h.gd=h.gf-h.ga;a.gd=a.gf-a.ga;
  if(score.home>score.away){h.w++;h.pts+=3;a.l++;}
  else if(score.home<score.away){a.w++;a.pts+=3;h.l++;}
  else{h.d++;a.d++;h.pts++;a.pts++;}
 }
 function makeCareer(scenarioId){
  const scenario=DATA.scenarios.find(s=>s.id===scenarioId);if(!scenario)return null;
  const clubId=historicalIds[scenario.clubId]||scenario.clubId;chooseLeague(clubId);const club=clubById(clubId),clubs=DATA.clubs;
  const roster=clone(club.players).map(p=>({...p,fatigue:0,injury:0,appearances:0,goals:0,assists:0}));
  const formation=club.formation||'4-3-3';const lineup=selectStartingXI(roster,formation);
  const benchPool=roster.filter(p=>!lineup.includes(p.id));
  const bench=[...benchPool.filter(p=>p.pos==='GK').slice(0,1),...benchPool.filter(p=>p.pos!=='GK')].slice(0,7).map(p=>p.id);
  const opponentRatings={};clubs.forEach(c=>opponentRatings[c.id]=c.strength+rand(-1,1));
  const ids=clubs.map(c=>c.id),schedule=buildSchedule(ids),startYear=2026,roundDates=seasonDates(startYear,schedule.length);
  const career={league:DATA.league,rosterEdition:DATA.rosterEdition,version:5,mode:scenario.mode||'challenge',scenarioId,scenarioTitle:scenario.title,scenarioData:clone(scenario),season:1,clubId:club.id,clubName:club.name,clubPrimary:club.primary,clubSecondary:club.secondary,stadium:club.stadium,budget:scenario.startBudget,players:roster,lineup,bench,formation,tactics:{aggression:50,pressing:50,tempo:50,mentality:'Баланс',width:'Стандартная',pressingStyle:'Средний блок',defenceLine:'Средняя',buildUp:'Сбалансированный',chanceCreation:'Владение'},staff:{coach:0,scout:0,physio:0},table:freshTable(clubs),schedule,roundDates,calendarDate:`${startYear}-07-01`,transferWindow:transferWindow(`${startYear}-07-01`),cupDate:cupDate(1,startYear),calendarHistory:[],round:0,leagueHistory:[],lastMatch:null,matchLog:[],cup:makeCup(ids,club.id),opponentRatings,market:[],news:[{date:new Date().toISOString(),title:'Новая глава клуба',text:`Ты возглавил ${club.name}. Цель: ${scenario.description}`}],goalStatuses:(scenario.goals||[]).map(g=>({...g,status:'pending'})),academy:makeAcademy(),transferOffers:[],transferListings:[],seasonStats:{wins:0,draws:0,losses:0,goals:0,conceded:0},playerStats:[],seasonRewards:[],status:'active',rewardClaimed:false,createdAt:new Date().toISOString()};
  career.market=makeMarket(career);
  return career;
 }
 function makeMarket(career){
  // В рынок попадают реальные профили из общей базы карьеры, а не случайные заглушки.
  const owned=new Set((career.players||[]).map(p=>String(p.name||'').trim().toLowerCase()));
  const clubPool=DATA.clubs.flatMap(club=>(club.players||[]).map(p=>({...clone(p),sourceClub:club.name,sourceClubId:club.id})));
  const dbPool=(typeof FCUC_PLAYER_DB!=='undefined'?FCUC_PLAYER_DB:[]).filter(p=>p&&p.id&&(!p.type||p.type==='base')&&!p.event&&!p.eventGroup).map(p=>({...clone(p),sourceClub:p.club||'Свободный агент',sourceClubId:'database',value:Number(p.value)<1000?Number(p.value)*1000000:Number(p.value)}));
  const abroad=Object.values(groups).filter(g=>g.clubs!==DATA.clubs).flatMap(g=>g.clubs.flatMap(cl=>[...cl.players].sort((a,b)=>b.ovr-a.ovr).slice(0,6).map(p=>({...p,sourceClub:cl.name,sourceClubId:cl.id}))));
  const merged=[...clubPool,...abroad,...dbPool],seen=new Set();
  return merged.filter(p=>{const key=String(p.name||'').trim().toLowerCase();if(!key||p.sourceClubId===career.clubId||owned.has(key)||seen.has(key))return false;seen.add(key);return true;})
   .map(p=>({...p,id:`db_${p.id}`,value:Math.max(100000,Number(p.value)||Math.round((Number(p.ovr||60)-45)**2*18000)),potential:Number(p.potential)||Number(p.ovr)||60,fatigue:0,injury:0}));
 }
 function dateISO(d){return d.toISOString().slice(0,10);}
 function seasonDates(year,count=38){
  const first=new Date(Date.UTC(year,7,15));
  return Array.from({length:count},(_,i)=>{const d=new Date(first);d.setUTCDate(d.getUTCDate()+i*7+(['RU1','RU2'].includes(DATA.league)&&i>=16?63:0));return dateISO(d);});
 }
 function transferWindow(date){const m=Number(String(date).slice(5,7));return (m===7||m===8||m===1)?(m===1?'Зимнее окно открыто':'Летнее окно открыто'):'Трансферное окно закрыто';}
 function cupDate(round,year=2026){const md=['10-29','12-03','01-14','02-04','03-04','04-15','05-01','05-22'][Math.min(7,Math.max(0,round-1))];return `${year+(Number(md.slice(0,2))<7?1:0)}-${md}`;}
 function getScenario(c){return DATA.scenarios.find(s=>s.id===c.scenarioId)||c.scenarioData||{title:c.scenarioTitle||'Карьера',description:'Свободная карьера'};}
 function getUserFixture(c){const games=c.schedule[c.round]||[];return games.find(g=>g.home===c.clubId||g.away===c.clubId)||null;}
 function clubName(id){return clubById(id)?.name||id;}
 function logEvent(c,text){c.matchLog.push(text);}
 function ensurePlayerStats(c){if(!Array.isArray(c.playerStats))c.playerStats=[];return c.playerStats;}
 function pickCareerScorer(roster,starters,playerStats=[],clubId=null){
  const active=(starters||[]).map(id=>roster.find(p=>p.id===id)).filter(p=>p&&!(p.injury>0)&&!(p.suspended>0));
  const pool=active.filter(p=>['ST','LW','RW','CAM','CM','LM','RM'].includes(p.pos));
  const candidates=pool.length?pool:active.length?active:roster;if(!candidates.length)return null;
  const weighted=[];candidates.forEach(p=>{const role=({ST:4.5,LW:3.8,RW:3.8,CAM:3.0,CM:1.8,LM:1.6,RM:1.6,CDM:.65,CB:.24,LB:.28,RB:.28,GK:.02})[p.pos]||.3;const rating=Math.max(40,Math.min(99,Number(p.ovr)||60));const quality=.82+(rating-60)*.009;const seasonGoals=(playerStats||[]).find(x=>x.clubId===clubId&&x.playerId===p.id)?.goals||0;const repeatDampener=1/(1+Math.min(1.15,seasonGoals*.075));const jitter=.86+Math.random()*.28;for(let i=0;i<Math.max(1,Math.round(role*quality*repeatDampener*jitter*10));i++)weighted.push(p);});
  return weighted[Math.floor(Math.random()*weighted.length)];
 }
 function recordClubStats(c,clubId,goalCount,goalEvents=[]){
  const isUser=clubId===c.clubId;const roster=isUser?c.players:(clubById(clubId)?.players||[]);const club=clubById(clubId);if(!roster.length)return;
  const stats=ensurePlayerStats(c);const key=p=>`${clubId}:${p.id}`;
  const starters=isUser?c.lineup.slice(0,11):selectStartingXI(roster,club?.formation||'4-3-3');
  starters.forEach(id=>{const p=roster.find(x=>x.id===id);if(!p)return;let st=stats.find(x=>x.key===key(p));if(!st){st={key:key(p),clubId,clubName:club?.name||c.clubName,playerId:p.id,name:p.name,pos:p.pos,goals:0,assists:0,apps:0};stats.push(st);}st.apps++;if(isUser)p.appearances=(p.appearances||0)+1;});
  const scorers=roster.filter(p=>['ST','LW','RW','CAM','CM','LM','RM'].includes(p.pos)&&!(p.injury>0)&&!(p.suspended>0));
  for(let i=0;i<Math.max(0,goalCount);i++){
   let scorer=null,assist=null;const parsed=isUser?String(goalEvents[i]||'').match(/ГОЛ!\s+(.+?)(?:\s+\(ассист:\s*(.+?)\))?$/):null;
   if(parsed){scorer=roster.find(p=>p.name===parsed[1])||null;assist=parsed[2]?roster.find(p=>p.name===parsed[2])||null:null;}
   if(!scorer)scorer=pickCareerScorer(roster,starters,stats,clubId)||pick(scorers.length?scorers:roster);if(!scorer)continue;let st=stats.find(x=>x.key===key(scorer));if(!st){st={key:key(scorer),clubId,clubName:club?.name||c.clubName,playerId:scorer.id,name:scorer.name,pos:scorer.pos,goals:0,assists:0,apps:0};stats.push(st);}st.goals++;if(isUser)scorer.goals=(scorer.goals||0)+1;
   if(!assist){const helpers=roster.filter(p=>p.id!==scorer.id&&['CM','CAM','CDM','LM','RM','LW','RW'].includes(p.pos));if(helpers.length&&Math.random()<.78)assist=pick(helpers);}if(assist){let ast=stats.find(x=>x.key===key(assist));if(!ast){ast={key:key(assist),clubId,clubName:club?.name||c.clubName,playerId:assist.id,name:assist.name,pos:assist.pos,goals:0,assists:0,apps:0};stats.push(ast);}ast.assists++;if(isUser)assist.assists=(assist.assists||0)+1;}
  }
 }
 function simulateLeagueRound(c,userScore,liveEvents=null){
  if(c.status!=='active'||c.round>=c.schedule.length)return null;
  const fixtures=c.schedule[c.round],userFixture=getUserFixture(c);if(!userFixture)return null;
  const isHome=userFixture.home===c.clubId,oppId=isHome?userFixture.away:userFixture.home;
  const ownPower=teamPower(c,c.clubId)+tacticBonus({...c.tactics,formation:c.formation})+(c.staff.coach?c.staff.coach*0.7:0);
  const oppPower=teamPower(c,oppId);
  const score=userScore?(isHome?{home:Number(userScore.home)||0,away:Number(userScore.away)||0}:{home:Number(userScore.away)||0,away:Number(userScore.home)||0}):(isHome?scoreMatch(ownPower,oppPower,3,tacticBonus({...c.tactics,formation:c.formation})):scoreMatch(oppPower,ownPower,3,0,tacticBonus({...c.tactics,formation:c.formation})));
  // Остальные матчи тура симулируются автоматически, включая таблицу бомбардиров и ассистентов.
  for(const g of fixtures){
   if(g===userFixture)continue;
   const h=teamPower(c,g.home),a=teamPower(c,g.away),otherScore=scoreMatch(h,a,3,0);addTableResult(c.table,g.home,g.away,otherScore);recordClubStats(c,g.home,otherScore.home);recordClubStats(c,g.away,otherScore.away);
   const homeClub=clubById(g.home),awayClub=clubById(g.away);
   if(homeClub)homeClub.recentForm=(Number(homeClub.recentForm)||0)+(otherScore.home>otherScore.away?1:otherScore.home===otherScore.away?0:-1);
   if(awayClub)awayClub.recentForm=(Number(awayClub.recentForm)||0)+(otherScore.away>otherScore.home?1:otherScore.away===otherScore.home?0:-1);
  }
  addTableResult(c.table,userFixture.home,userFixture.away,score);
  const userOpponentClub=clubById(oppId);if(userOpponentClub)userOpponentClub.recentForm=(Number(userOpponentClub.recentForm)||0)+(isHome?(score.away>score.home?1:score.away===score.home?0:-1):(score.home>score.away?1:score.home===score.away?0:-1));
  const gf=isHome?score.home:score.away,ga=isHome?score.away:score.home;
  c.seasonStats.goals+=gf;c.seasonStats.conceded+=ga;
  const matchRewardScale=Number(getScenario(c).rewardScale)||1;if(gf>ga){c.seasonStats.wins++;c.budget+=Math.round(1000000*matchRewardScale);}else if(gf===ga){c.seasonStats.draws++;c.budget+=Math.round(300000*matchRewardScale);}else c.seasonStats.losses++;
  const events=Array.isArray(liveEvents)?liveEvents.slice():[];
  const goals=[];if(Array.isArray(liveEvents)){goals.push(...liveEvents.filter(x=>String(x).includes('⚽ ГОЛ!')));}else{for(let i=0;i<gf;i++){const p=pickCareerScorer(c.players,c.lineup.slice(0,11),c.playerStats,c.clubId)||pick(c.players);if(p)goals.push(`${rand(4,88)}' ГОЛ! ${p.name}`);}}recordClubStats(c,c.clubId,gf,goals);if(!Array.isArray(liveEvents))goals.forEach(x=>events.push('⚽ '+x));
  if(!Array.isArray(liveEvents)){c.players.forEach(p=>{if(p.injury>0)p.injury=Math.max(0,p.injury-1);if(p.suspended>0)p.suspended=Math.max(0,p.suspended-1);});const activePlayers=c.players.filter(p=>c.lineup.slice(0,11).includes(p.id)&&!p.injury&&!p.suspended);if(activePlayers.length&&Math.random()<.55){const p=pick(activePlayers);p.yellowCards=(p.yellowCards||0)+1;events.push(`🟨 ${p.name} получил жёлтую карточку`);if(p.yellowCards>=5){p.suspended=1;p.yellowCards=0;events.push(`⛔ ${p.name} пропустит следующий матч из-за перебора карточек`);}}if(activePlayers.length&&Math.random()<.02){const p=pick(activePlayers);p.redCards=(p.redCards||0)+1;p.suspended=Math.max(p.suspended||0,1);events.push(`🟥 ${p.name} удалён и пропустит следующий матч`);}if(activePlayers.length&&Math.random()<.04){const p=pick(activePlayers);p.injury=rand(1,3);events.push(`🏥 ${p.name} получил травму: пропустит ${p.injury} матч(а)`);}}
  c.players.forEach(p=>{const starter=c.lineup.slice(0,11).includes(p.id),onBench=c.bench.includes(p.id);p.fatigue=clamp((Number(p.fatigue)||0)+(starter?12:onBench?-18:-12),0,100);});
  if((c.round+1)%8===0){
   for(const p of c.players){
    const age=Number(p.age)||24, potential=Math.max(p.ovr,Number(p.potential)||p.ovr);
    const played=(c.office?.record?.[p.id]||[]).filter(entry=>entry.s===c.season&&entry.r>=c.round-7).length;
    if(age<=25&&played>=5&&p.ovr<potential&&!p.injury){
     p.ovr++;p.value=Math.round((Number(p.value)||50000)*1.08);
    }else if(age>=30&&played<=2){
     p.value=Math.max(50000,Math.round((Number(p.value)||50000)*.92));
    }
   }
  }
  c.round++;c.calendarDate=c.roundDates?.[c.round-1]||c.calendarDate;c.transferWindow=transferWindow(c.calendarDate);maybeCreateTransferOffer(c);c.calendarHistory=c.calendarHistory||[];c.calendarHistory.push({date:c.calendarDate,type:'league',label:`Тур ${c.round}`});sortTable(c.table);
  const row={season:c.season,round:c.round,opponent:clubName(oppId),home:isHome,score:`${gf}:${ga}`,result:gf>ga?'Победа':gf===ga?'Ничья':'Поражение',events};
  c.lastMatch=row;c.leagueHistory.push(row);c.matchLog=events.length?events:[`Матч завершён: ${row.score}`];
  if(!events.length)c.matchLog.push(`Итог: ${row.result} против ${row.opponent}`);
  if(c.calendarDate>=c.cupDate&&!c.cup.champion)advanceCupToUser(c);
  if(c.round%5===0)c.news.unshift({date:new Date().toISOString(),title:'Новости клуба',text:`После ${c.round} туров: ${c.table.find(x=>x.clubId===c.clubId)?.pts||0} очков в таблице.`});
  saveCareer(c);
  if(c.round>=c.schedule.length)finishSeason(c);
  return row;
 }
 function advanceCupToUser(c){
  let pending;
  for(let guard=0;guard<120&&!c.cup.champion;guard++){
   c.cupDate=cupDate(c.cup.round,2026+c.season-1);
   if(c.calendarDate<c.cupDate)break;
   pending=c.cup.matches.find(m=>!m.done);
   if(!pending){advanceCupRound(c);continue}
   if([pending.home,pending.away].includes(c.clubId))break;
   simulateCupMatch(c,null,true);
  }
  c.cupDate=cupDate(c.cup.round,2026+c.season-1);
 }
 function simulateCupMatch(c,userScore,silent=false){
  const cup=c.cup;if(cup.champion)return {done:true,champion:cup.champion};
  const pending=cup.matches.find(m=>!m.done);
  if(!pending){advanceCupRound(c);return simulateCupMatch(c);}
  const hp=teamPower(c,pending.home),ap=teamPower(c,pending.away);
  let s=(userScore&&(pending.home===c.clubId||pending.away===c.clubId))?(pending.home===c.clubId?{home:Number(userScore.home)||0,away:Number(userScore.away)||0}:{home:Number(userScore.away)||0,away:Number(userScore.home)||0}):scoreMatch(hp,ap,3,0);if(s.home===s.away){s[Math.random()<.5?'home':'away']+=1;}
  pending.done=true;pending.score=`${s.home}:${s.away}`;pending.winner=s.home>s.away?pending.home:pending.away;
  if(pending.home===c.clubId||pending.away===c.clubId){
   const userWon=pending.winner===c.clubId;
   c.budget+=userWon?500000:100000;
   c.cup.history.push({round:cup.roundName,opponent:clubName(pending.home===c.clubId?pending.away:pending.home),score:pending.score,winner:pending.winner,userWon});
   c.news.unshift({date:new Date().toISOString(),title:userWon?'Кубковая победа':'Вылет из кубка страны',text:`${clubName(pending.home)} ${pending.score} ${clubName(pending.away)}`});
  }
  if(cup.matches.every(m=>m.done))advanceCupRound(c);
  if(!silent)saveCareer(c);return pending;
 }
 function advanceCupRound(c){
  const cup=c.cup,winners=cup.matches.map(m=>m.winner).filter(Boolean);
  if(!winners.length)return;
  const participants=cup.teams.filter(id=>!cup.matches.some(m=>m.home===id||m.away===id));
  const next=participants.concat(winners);
  if(next.length===1){cup.champion=next[0];c.news.unshift({date:new Date().toISOString(),title:'Финал кубка страны',text:`Победитель: ${clubName(cup.champion)}`});if(cup.champion===c.clubId)c.budget+=2500000;return;}
  cup.teams=next;cup.round++;cup.roundName=cupRoundName(next.length);cup.matches=[];
  const shuffled=next.slice().sort(()=>Math.random()-.5);if(shuffled.length%2&&shuffled[shuffled.length-1]===cup.userId){const swap=shuffled.findIndex((id,i)=>i<shuffled.length-1&&id!==cup.userId);if(swap>=0)[shuffled[swap],shuffled[shuffled.length-1]]=[shuffled[shuffled.length-1],shuffled[swap]];}const bye=shuffled.length%2?shuffled.pop():null;
  for(let i=0;i<shuffled.length;i+=2)cup.matches.push({home:shuffled[i],away:shuffled[i+1],done:false,winner:null,score:null});
  if(bye)cup.matches.push({home:bye,away:null,done:true,winner:bye,score:'ТЕХНИЧЕСКИЙ ПРОХОД'});
  const idx=cup.matches.findIndex(m=>[m.home,m.away].includes(cup.userId));
  if(idx>0)cup.matches.unshift(...cup.matches.splice(idx,1));
  // Если пользовательский клуб получил технический проход, раунд всё равно останется доступен.
 }
 function autoResolveCup(c){
  let guard=0;while(!c.cup.champion&&guard++<120){
   const m=c.cup.matches.find(x=>!x.done);
   if(!m){advanceCupRound(c);continue;}
   const s=scoreMatch(teamPower(c,m.home),teamPower(c,m.away),3,0);m.done=true;m.score=`${s.home}:${s.away}`;m.winner=s.home===s.away?(Math.random()<.5?m.home:m.away):(s.home>s.away?m.home:m.away);
   if(m.home===c.clubId||m.away===c.clubId){c.cup.history.push({round:c.cup.roundName,opponent:clubName(m.home===c.clubId?m.away:m.home),score:m.score,winner:m.winner,userWon:m.winner===c.clubId});}
   if(c.cup.matches.every(x=>x.done))advanceCupRound(c);
  }
 }
 function goalResult(c,g){
  const rank=c.table.findIndex(x=>x.clubId===c.clubId)+1;
  switch(g.type){
   case 'win_competition': return g.competition==='league'?rank===1:g.competition==='copa_del_rey'?c.cup.champion===c.clubId:false;
   case 'top_n_league': return rank<=Number(g.n||4);
   case 'promote': return rank<=2;
   case 'reach_round': return c.cup.history.some(x=>x.round===g.round&&x.userWon)||c.cup.champion===c.clubId;
   case 'win_trophy': return g.competition==='copa_del_rey'&&c.cup.champion===c.clubId;
   case 'survive': return rank<=18;
   case 'score_goals_more_than': return c.seasonStats.goals>Number(g.value||30);
   default:return false;
  }
 }
 function moveSpain(c){
  if(c.rosterEdition!=='2026/27'||!spanishKeys.includes(c.league))return;
  const divisions=c.spanishDivisions||Object.fromEntries(spanishKeys.map(k=>[k,groups[k].clubs.map(x=>x.id)]));
  const order=key=>{
   if(c.league===key)return sortTable(c.table).map(x=>x.clubId);
   const ids=divisions[key],table=freshTable(ids.map(clubById));
   for(const round of buildSchedule(ids))for(const m of round){
    addTableResult(table,m.home,m.away,scoreMatch(clubById(m.home).strength,clubById(m.away).strength));
   }
   return sortTable(table).map(t=>t.clubId);
  };
  const playable=id=>!clubById(id).reserve;
  const playoff=ids=>{
   if(ids.length<4)return ids[0];
   const duel=(a,b)=>{const s=scoreMatch(clubById(a).strength,clubById(b).strength);return s.home>=s.away?a:b;};
   return duel(duel(ids[0],ids[3]),duel(ids[1],ids[2]));
  };
  const [first,second,groupA,groupB]=spanishKeys.map(order);
  const eligible=second.filter(playable), promoted=[...eligible.slice(0,2),playoff(eligible.slice(2,6))];
  const relegated=first.slice(-3), demoted=second.slice(-4);
  const rise=group=>{const pool=group.filter(playable);return [pool[0],playoff(pool.slice(1,5))];};
  const fromA=rise(groupA),fromB=rise(groupB);
  c.spanishDivisions={
   ES1:first.slice(0,-3).concat(promoted),
   ES2:second.filter(id=>!promoted.includes(id)&&!demoted.includes(id)).concat(relegated,fromA,fromB),
   ES3A:groupA.filter(id=>!fromA.includes(id)).concat(demoted.slice(0,2)),
   ES3B:groupB.filter(id=>!fromB.includes(id)).concat(demoted.slice(2))
  };
  const old=c.league;
  chooseLeague(c.clubId,true,c);c.league=DATA.league;
  c.opponentRatings=Object.fromEntries(spanishClubs().map(t=>[t.id,t.strength]));
  const names=ids=>ids.map(clubName).join(', ');
  c.movement='В Ла Лигу: '+names(promoted)+'. В Сегунду из Primera Federación: '+names([...fromA,...fromB])+'.';
  c.archive.at(-1).movement={from:old,to:c.league,promoted,relegated,demoted,fromA,fromB};
  c.news.unshift({date:new Date().toISOString(),title:'Итоги сезона · Испания',text:c.movement});
 }
 function moveDivisions(c){
  if(c.rosterEdition!=='2026/27'||!['RU1','RU2'].includes(c.league))return;
  const all=russianClubs(), other=all.filter(t=>!c.table.some(row=>row.clubId===t.id));
  const table=freshTable(other);
  for(const round of buildSchedule(other.map(t=>t.id)))for(const m of round){
   addTableResult(table,m.home,m.away,scoreMatch(clubById(m.home).strength,clubById(m.away).strength));
  }
  const ours=sortTable(c.table).map(x=>x.clubId),theirs=sortTable(table).map(x=>x.clubId);
  const [top,lower]=c.league==='RU1'?[ours,theirs]:[theirs,ours];
  if(top.length!==16||lower.length!==18||new Set([...top,...lower]).size!==34)return;
  const up=lower.slice(0,2),down=top.slice(-2);
  c.divisions={RU1:top.slice(0,-2).concat(up),RU2:lower.slice(2).concat(down)};
  const names=ids=>ids.map(clubName).join(', ');
  c.movement='В РПЛ вышли '+names(up)+'. В ФНЛ перешли '+names(down)+'.';
  c.archive.at(-1).movement={up,down,league:c.league};
  c.news.unshift({date:new Date().toISOString(),title:'Итоги сезона · Россия',text:c.movement});
  chooseLeague(c.clubId,true,c);c.league=DATA.league;
  c.opponentRatings=Object.fromEntries(all.map(t=>[t.id,t.strength+rand(-1,1)]));
 }
 function entries(c,final){
  return ['GB1','ES1','IT1','FR1','L1','RU1'].flatMap(league=>{
   const ids=c.spanishDivisions?.[league]||c.divisions?.[league];
   const clubs=ids?ids.map(clubById).filter(Boolean):groups[league].clubs;
   let table=freshTable(clubs);
   const power=id=>Number(clubById(id)?.strength)||70;
   if(!final)table.sort((a,b)=>power(b.clubId)-power(a.clubId));
   else if(c.league===league)table=sortTable(c.table.slice());
   else{
    for(const {home,away} of buildSchedule(clubs.map(x=>x.id)).flat())
     addTableResult(table,home,away,scoreMatch(power(home),power(away)));
    sortTable(table);
   }
   return table.slice(0,3).map((x,i)=>({league,rank:i+1,name:x.name,id:x.clubId,power:power(x.clubId)}));
  });
 }
 function continental(c){return c.europe??={entries:entries(c,false),season:c.season,rounds:[]}}
 function advanceEurope(c){
  const t=continental(c);if(t.winner)return;
  const pool=t.remaining||t.entries.slice().sort((a,b)=>a.rank-b.rank||b.power-a.power).map(x=>x.id);
  const next=pool.length===18?pool.splice(0,14):[],games=[];
  const title=next.length?'Предварительный раунд':cupRoundName(pool.length);
  const power=id=>id===c.clubId?teamPower(c,id):t.entries.find(x=>x.id===id).power;
  for(let i=pool.length-1;i>0;i--){const j=rand(0,i);[pool[i],pool[j]]=[pool[j],pool[i]]}
  while(pool.length>1){
   const a=pool.pop(),b=pool.pop(),s=scoreMatch(power(a),power(b),0);
   const draw=s.home===s.away,winner=draw?pick([a,b]):s.home>s.away?a:b;
   games.push({a,b,winner,score:s.home+' : '+s.away+(draw?(winner===a?' (пен. 5:4)':' (пен. 4:5)'):'')});next.push(winner);
  }
  t.rounds.push({title,games});t.remaining=next;
  if(next.length===1)t.winner=next[0];
 }
 function playEurope(){const c=loadCareer();if(!c||c.status!=='active'||c.liveMatch)return;advanceEurope(c);saveCareer(c)}


 function finishSeason(c){
  if(c._seasonFinished)return;c._seasonFinished=true;
  autoResolveCup(c);
  const competition=continental(c);
  while(!competition.winner)advanceEurope(c);
  const qualified=entries(c,true);
  if(window.MR_GAME_CONFIG?.career?.worldSimulation!==false&&window.MR27CareerV30?.runWorldSeason)window.MR27CareerV30.runWorldSeason(c.season);
  const rank=c.table.findIndex(x=>x.clubId===c.clubId)+1;
  const free=!!(c.freeChoice||c.mode==='free'),rewardScale=Number(getScenario(c).rewardScale)||1;
  const coefficient=({RU2:.35,ES2:.45,ES3A:.16,ES3B:.16,RU1:.65})[c.league]||1;
  const wins=competition.rounds.flatMap(r=>r.games).filter(g=>g.winner===c.clubId).length;
  const grant=Math.round(coefficient*(1200000+9800000*(c.table.length-rank)/Math.max(1,c.table.length-1)+(c.cup?.champion===c.clubId?2000000:0)))+wins*750000+(competition.winner===c.clubId?3000000:0);
  const placeBonus=free?0:Math.round(Math.max(0,(21-rank))*150000*rewardScale);c.budget+=placeBonus;
  let failed=null;
  c.goalStatuses=(c.goalStatuses||[]).map(g=>{
   if(g.status==='done'||g.status==='failed'||g.season>c.season)return g;
   if(g.season===c.season){const ok=goalResult(c,g);const out={...g,status:ok?'done':'failed'};if(!ok)failed=out;return out;}
   return g;
  });
  const goalBonus=free?0:Math.round(c.goalStatuses.filter(g=>g.season===c.season&&g.status==='done').length*500000*rewardScale);
  c.seasonRewards.push({season:c.season,rank,budgetBonus:placeBonus+goalBonus,goals:c.goalStatuses.filter(g=>g.season===c.season).map(g=>({label:g.label,status:g.status}))});
  if(failed)c.news.unshift({date:new Date().toISOString(),title:'Цель сезона не выполнена',text:`Не выполнена цель: «${failed.label}». Карьера продолжается, но эта цель останется проваленной.`});
  /* v3.0: archive this season before advancing */
  c.archive=Array.isArray(c.archive)?c.archive:[];
  const seasonScorers=(c.playerStats||[]).slice().sort((a,b)=>(b.goals||0)-(a.goals||0)).slice(0,10);
  const seasonAssists=(c.playerStats||[]).slice().sort((a,b)=>(b.assists||0)-(a.assists||0)).slice(0,10);
  const champion=c.table?.[0]||null,finalCupMatch=(c.cup?.matches||[]).find(m=>m.done&&m.away&&m.score!=='ТЕХНИЧЕСКИЙ ПРОХОД')||null,worldState=window.MR_GAME_CONFIG?.career?.worldSimulation!==false?(window.MR27CareerV30?.getState?.()||{}):{};
  c.archive.push({europe:competition,season:c.season,year:2026+c.season-1,leagueChampion:champion?{clubId:champion.clubId,name:champion.name}:null,
    cupChampion:c.cup?.champion?{clubId:c.cup.champion,name:clubName(c.cup.champion)}:null,
    cupFinal:c.cup?.history?.slice(-1)[0]||null,cupFinalists:finalCupMatch?[clubName(finalCupMatch.home),clubName(finalCupMatch.away)]:[],
    cupFinalScore:finalCupMatch?.score||null,rank,clubName:c.clubName,
    record:{wins:c.seasonStats?.wins||0,draws:c.seasonStats?.draws||0,losses:c.seasonStats?.losses||0,goals:c.seasonStats?.goals||0,conceded:c.seasonStats?.conceded||0},
    scorers:seasonScorers,assists:seasonAssists,transfers:(c.transferHistory||[]).filter(x=>x.season===c.season),
    worldTransfers:(worldState.lastChanges||[]).filter(x=>x.type==='transfer'||x.type==='sale'||x.type==='retirement'),
    managerChanges:(worldState.lastChanges||[]).filter(x=>x.type==='manager'||x.type==='manager-fired'),
    awards:{topScorer:seasonScorers[0]||null,topAssist:seasonAssists[0]||null}});
  if(c.archive.length>5)c.archive=c.archive.slice(-5);
  const maxSeasons=Math.max(1,Math.min(5,Number(window.MR_GAME_CONFIG?.career?.maxSeasons)||5));
  if(c.season>=maxSeasons){
   const all=free||(c.goalStatuses||[]).filter(g=>Number(g.season||1)<=maxSeasons).every(g=>g.status==='done');c.status=all?'completed':'failed';c.finalReward=free?0:(all?Number(getScenario(c).reward)||0:Math.round((Number(getScenario(c).reward)||0)*.15));
   c.failureReason=free?`Свободная карьера завершена после ${maxSeasons} сезонов.`:(all?'':'Не все цели карьеры выполнены.');saveCareer(c);return;
  }
  c.budget+=grant;
  c.lastGrant={rank,grant,wins};
  c.seasonRewards.at(-1).budgetBonus+=grant;
  c.news.unshift({date:new Date().toISOString(),title:'Финансирование на новый сезон',text:rank+' место · Побед в ЛЧ: '+wins+' · Выделено '+fmt(grant)+' €'});
  c.europe={entries:qualified,rounds:[],season:c.season+1};
  moveDivisions(c);
  moveSpain(c);
  c.season++;
  for(const youth of c.academy||[]){
   youth.age=(youth.age||16)+1;
   youth.ovr=Math.min(youth.potential||76,youth.ovr+rand(2,4)+(c.staff.coach||0));
  }
  c.players.forEach(p=>{p.age=(p.age||24)+1;p.fatigue=0;p.injury=0;p.suspended=0;const apps=Number(p.appearances)||0;if(p.academy){p.ovr=Math.min(p.potential||80,p.ovr+rand(1,2));p.value=Math.max(50000,Math.round((p.ovr-35)**2*12000));}else if(p.age<=23&&p.ovr<p.potential){const gain=apps>=25?rand(2,3):apps>=10?rand(1,2):rand(0,1);p.ovr=Math.min(p.potential,p.ovr+gain);}else if(p.age<=26&&p.ovr<p.potential&&apps>=15&&Math.random()<.55)p.ovr=Math.min(p.potential,p.ovr+1);else if(p.age>=32&&Math.random()<.45)p.ovr=Math.max(55,p.ovr-1);p.appearances=0;p.value=Math.max(50000,Math.round((Math.max(3,p.ovr-45))**2*18000*clamp(1.28-(p.age-23)*.055,.23,1.55)*(apps<4?.76:1)));});
  const retiring=c.players.filter(p=>p.age>=37&&Math.random()<(p.age>=40?.72:p.age>=39?.48:p.age>=38?.28:.12));
  for(const p of retiring){if(c.players.length<=16)break;c.players=c.players.filter(x=>x.id!==p.id);c.lineup=c.lineup.filter(x=>x!==p.id);c.bench=c.bench.filter(x=>x!==p.id);c.transferListings=(c.transferListings||[]).filter(x=>x.playerId!==p.id);c.news.unshift({date:new Date().toISOString(),title:'Завершение карьеры',text:`${p.name}, ${p.age} лет, объявил о завершении профессиональной карьеры.`});}

  c.table=freshTable(DATA.clubs);c.schedule=buildSchedule(DATA.clubs.map(x=>x.id));c.roundDates=seasonDates(2026+c.season-1,c.schedule.length);c.calendarDate=`${2026+c.season-1}-07-01`;c.transferWindow=transferWindow(c.calendarDate);c.cupDate=cupDate(1,2026+c.season-1);c.calendarHistory=c.calendarHistory||[];c.round=0;c.seasonStats={wins:0,draws:0,losses:0,goals:0,conceded:0};c.playerStats=[];c.players.forEach(p=>{p.goals=0;p.assists=0;p.appearances=0;p.yellowCards=0;});c.cup=makeCup(DATA.clubs.map(x=>x.id),c.clubId);c._seasonFinished=false;delete c.liveMatch;c.pendingCupMatch=false;repairLineup(c);c.market=makeMarket(c);c.transferOffers=[];c.transferListings=[];
  if(!free)c.budget+=goalBonus;
  c.news.unshift({date:new Date().toISOString(),title:`Сезон ${c.season} начинается`,text:`Состав и развитие игроков сохранены. Бонус за прошлый сезон: ${fmt(placeBonus+goalBonus+grant)} €.`});saveCareer(c);
 }
 function maybeCreateTransferOffer(c){
  if(transferWindow(c.calendarDate)==='Трансферное окно закрыто')return;
  const listed=(c.transferListings||[]).filter(x=>x.status==='listed'&&!c.lineup.slice(0,11).includes(x.playerId));if(!listed.length)return;
  const eligible=listed.filter(x=>c.round>=Number(x.listedAtRound||0)+1&&!c.transferOffers.some(o=>o.playerId===x.playerId&&o.status==='pending'));if(!eligible.length)return;const listing=pick(eligible),p=c.players.find(x=>x.id===listing.playerId);if(!p||c.players.length<=16)return;
  const clubs=DATA.clubs.filter(x=>x.id!==c.clubId&&x.strength>=Math.max(60,(p.ovr||50)-8));const buyer=pick(clubs);if(!buyer)return;
  const fair=Math.max(100000,Number(listing.askingPrice)||Number(p.value)||100000),waited=Math.max(1,c.round-Number(listing.listedAtRound||0)),chance=waited>=2?1:.72;if(Math.random()>chance)return;const offer=Math.round(fair*(.72+Math.random()*.34)/50000)*50000;
  c.transferOffers.push({id:`offer_${Date.now()}_${rand(1,9999)}`,playerId:p.id,playerName:p.name,buyer:buyer.name,amount:offer,status:'pending',createdAt:c.calendarDate});
  c.news.unshift({date:new Date().toISOString(),title:'Трансферный интерес',text:`${buyer.name} отправил предложение по ${p.name}: ${fmt(offer)} €.`});
 }
 function applyDiscipline(d){const c=loadCareer();if(!c||!d)return false;for(const id of d.injuries||[]){const p=c.players.find(x=>x.id===id);if(p)p.injury=Math.max(Number(p.injury)||0,Math.min(3,Number(d.injuryMatches?.[id])||1));}for(const id of d.red||[]){const p=c.players.find(x=>x.id===id);if(p)p.suspended=Math.max(Number(p.suspended)||0,2);}for(const id of d.yellow||[]){const p=c.players.find(x=>x.id===id);if(p)p.yellowCards=(Number(p.yellowCards)||0)+1;}c.news.unshift({date:new Date().toISOString(),title:'Дисциплинарный отчёт',text:`Жёлтые: ${(d.yellow||[]).length} · красные: ${(d.red||[]).length} · травмы: ${(d.injuries||[]).length}.`});saveCareer(c);return true;}
 function saveCareer(c){
 const packed=packCareer(c);
 const ok=write(careerKey(),packed);
 if(ok)write(careerKey()+'_mirror',packed);
 else if(typeof toast==='function')toast('Не удалось сохранить карьеру. Проверь место в браузере.');
 return ok;
}
 function exportCareer(){const c=loadCareer();if(!c)return null;return JSON.stringify({format:'MRFC_CAREER_V2',career:c,world:window.MR27CareerV30?.getState?.()||null},null,2);}
 function importCareer(raw){try{const data=typeof raw==='string'?JSON.parse(raw):raw;const c=data?.career||data;if(!c||!c.clubId||!Array.isArray(c.players)||!Array.isArray(c.schedule))return {error:'Файл не похож на сохранение карьеры MR FOOTBALL 27'};if(!clubById(c.clubId))return {error:'Клуб из сохранения отсутствует в этой версии'};chooseLeague(c.clubId,c.rosterEdition==="2026/27",c);c.league=DATA.league;c.version=5;c.playerStats=Array.isArray(c.playerStats)?c.playerStats:[];if(!Array.isArray(c.market))c.market=makeMarket(c);c.freeChoice=!!(c.freeChoice||c.mode==='free'||c.scenarioId?.startsWith('club_choice_'));c.mode=c.freeChoice?'free':'challenge';c.calendarDate=c.calendarDate||'2026-07-01';c.roundDates=c.roundDates||seasonDates(2026+(c.season||1)-1,c.schedule.length);c.transferWindow=transferWindow(c.calendarDate);if(!saveCareer(c))return {error:'Не удалось записать сохранение'};if(data?.world&&window.MR27CareerV30?.importState)window.MR27CareerV30.importState(data.world);return {ok:true};}catch(e){return {error:'Не удалось прочитать файл сохранения'};}}
 function getCalendar(){const c=loadCareer();if(!c)return null;const rows=[];for(let i=0;i<(c.schedule||[]).length;i++)rows.push({date:c.roundDates?.[i]||'',type:'league',label:`${i+1}-й тур`,done:i<c.round});const size=c.cup.size||c.table.length,base=2**Math.floor(Math.log2(size)),names=[];if(size!==base)names.push('Предварительный раунд');for(let n=base;n>=2;n/=2)names.push(cupRoundName(n));names.forEach((label,i)=>rows.push({date:cupDate(i+1,2026+c.season-1),type:'cup',label,done:!!c.cup.champion||i+1<c.cup.round}));return {date:c.calendarDate,window:transferWindow(c.calendarDate),events:rows.sort((a,b)=>a.date.localeCompare(b.date))};}
 function searchPlayers(q,sort='rating-desc',pos='all'){const c=loadCareer();if(!c)return [];const query=String(q||'').trim().toLocaleLowerCase();const rules={GK:['GK'],DEF:['CB','LB','RB'],MID:['CDM','CM','CAM','LM','RM'],ATT:['ST','LW','RW']};let list=c.market.filter(p=>(!query||`${p.name} ${p.pos} ${p.sourceClub||''}`.toLocaleLowerCase().includes(query))&&(pos==='all'||(rules[pos]||[]).includes(p.pos)));list.sort((a,b)=>sort==='rating-asc'?a.ovr-b.ovr:sort==='price-asc'?a.value-b.value:sort==='price-desc'?b.value-a.value:b.ovr-a.ovr);return list;}
 function setFormation(formation){const c=loadCareer();if(!c)return false;const allowed=['4-3-3','4-2-3-1','4-4-2','3-5-2','3-4-3','5-3-2','4-1-4-1','4-3-2-1','4-2-2-2','3-4-1-2','5-2-1-2','4-1-2-1-2','3-2-4-1','4-2-4'];if(!allowed.includes(formation))return false;c.formation=formation;c.benchManual=false;c.lineup=selectStartingXI(c.players,formation);c.bench=c.players.filter(p=>!c.lineup.includes(p.id)&&!(p.injury>0)&&!(p.suspended>0)).sort((a,b)=>b.ovr-a.ovr).slice(0,7).map(p=>p.id);saveCareer(c);return true;}
 function reorderLineup(fromId,toId){const c=loadCareer();if(!c)return false;const a=c.lineup.indexOf(fromId),b=c.lineup.indexOf(toId);if(a<0||b<0)return false;const pa=c.players.find(p=>p.id===fromId),pb=c.players.find(p=>p.id===toId);if(pa?.injury>0||pa?.suspended>0||pb?.injury>0||pb?.suspended>0)return false;[c.lineup[a],c.lineup[b]]=[c.lineup[b],c.lineup[a]];saveCareer(c);return true;}
 function repairLineup(c){
  if(!Array.isArray(c.lineup))c.lineup=[];
  const players=c.players||[];const byId=new Map(players.map(p=>[p.id,p]));const inLiveMatch=!!c.liveMatch;
  c.lineup=c.lineup.filter(id=>byId.has(id)&&(inLiveMatch||(!(byId.get(id).injury>0)&&!(byId.get(id).suspended>0)))).slice(0,11);
  const gks=players.filter(p=>p.pos==='GK'&&!(p.injury>0)&&!(p.suspended>0)).sort((a,b)=>b.ovr-a.ovr);
  const currentGK=c.lineup.findIndex(id=>byId.get(id)?.pos==='GK');
  if(!inLiveMatch&&gks.length&&(currentGK<0||c.lineup.length<11)){c.lineup=selectStartingXI(players,c.formation||'4-3-3');}else if(currentGK>0){const id=c.lineup.splice(currentGK,1)[0];c.lineup.unshift(id);}
  if(!inLiveMatch&&c.lineup.length<11){for(const p of players.slice().sort((a,b)=>b.ovr-a.ovr)){if(!c.lineup.includes(p.id)&&!(p.injury>0)&&!(p.suspended>0)){c.lineup.push(p.id);if(c.lineup.length===11)break;}}}
  c.bench=Array.isArray(c.bench)?c.bench.filter(id=>byId.has(id)&&!c.lineup.includes(id)&&!(byId.get(id).injury>0)&&!(byId.get(id).suspended>0)).slice(0,7):[];
  if(!c.benchManual&&gks.length&&!c.bench.some(id=>byId.get(id)?.pos==='GK')){const backup=gks.find(p=>!c.lineup.includes(p.id));if(backup){if(c.bench.length>=7)c.bench[6]=backup.id;else c.bench.push(backup.id);}}if(!inLiveMatch&&!c.benchManual&&c.bench.length<7){for(const p of players.slice().sort((a,b)=>b.ovr-a.ovr)){if(!c.lineup.includes(p.id)&&!c.bench.includes(p.id)&&!(p.injury>0)&&!(p.suspended>0)){c.bench.push(p.id);if(c.bench.length===7)break;}}}
 }
 function loadCareer(){const c=read(careerKey(),null)??read(careerKey()+'_mirror',null);if(!c)return null;let changed=false;if((Number(c.version)||0)<5){c.market=makeMarket(c);c.version=5;changed=true;}if(!Number.isFinite(Number(c.season))||Number(c.season)<1){c.season=1;changed=true;}if(c.season<(Number(window.MR_GAME_CONFIG?.career?.maxSeasons)||5)&&['failed','completed'].includes(c.status)){c.status='active';c._seasonFinished=false;changed=true;}const year=2026+(Number(c.season)||1)-1;if(!Array.isArray(c.roundDates)||!c.calendarDate){c.roundDates=seasonDates(year,(c.schedule||[]).length||38);c.calendarDate=c.round>0?(c.roundDates[Math.min(c.round-1,c.roundDates.length-1)]||`${year}-07-01`):`${year}-07-01`;changed=true;}if(!c.transferWindow){c.transferWindow=transferWindow(c.calendarDate);changed=true;}if(!c.cupDate){c.cupDate=cupDate(c.cup?.round||1,year);changed=true;}if(!Array.isArray(c.calendarHistory)){c.calendarHistory=[];changed=true;}
  if(!Array.isArray(c.archive)){c.archive=[];changed=true;}
  if(!Array.isArray(c.transferHistory)){c.transferHistory=[];changed=true;}if(!c.scenarioData){const sc=DATA.scenarios.find(x=>x.id===c.scenarioId);if(sc){c.scenarioData=clone(sc);changed=true;}}if(!c.tactics){c.tactics={};changed=true;}c.tactics={aggression:50,pressing:50,tempo:50,mentality:'Баланс',width:'Стандартная',pressingStyle:'Средний блок',defenceLine:'Средняя',buildUp:'Сбалансированный',chanceCreation:'Владение',...c.tactics};if(!Array.isArray(c.market)||c.market.length<100){c.market=makeMarket(c);changed=true;}if(!Array.isArray(c.goalStatuses)){c.goalStatuses=(c.mode==='free'?[]:(c.scenarioData?.goals||[]).map(g=>({...g,status:'pending'})));changed=true;}if(!Array.isArray(c.academy)){c.academy=makeAcademy();changed=true;}if(!Array.isArray(c.transferListings)){c.transferListings=[];changed=true;}if(!Array.isArray(c.transferOffers)){c.transferOffers=[];changed=true;}c.transferListings=(c.transferListings||[]).map(x=>({...x,status:x.status||'listed',listedAtRound:Number.isFinite(Number(x.listedAtRound))?Number(x.listedAtRound):Math.max(0,(c.round||0)-1),playerName:x.playerName||c.players.find(p=>p.id===x.playerId)?.name||'Игрок'}));if(!c.mode)c.mode=(c.freeChoice||c.scenarioId?.startsWith('club_choice_'))?'free':'challenge';if(c.scenarioId?.startsWith('club_choice_'))c.freeChoice=true;if(c.mode==='free')c.freeChoice=true;if(c.mode==='free'){c.goalStatuses=[];c.scenarioData={...(c.scenarioData||{}),title:'Свободная карьера',reward:0,goals:[]};}if(!c.formation){c.formation=clubById(c.clubId)?.formation||'4-3-3';changed=true;}if(!c.players.some(p=>p.pos==='GK')){const keeper=clubById(c.clubId)?.players.find(p=>p.pos==='GK');if(keeper){c.players.push({...clone(keeper),id:`recovered_${c.clubId}_gk`,fatigue:0,injury:0,suspended:0,appearances:0});changed=true;}}c.players.forEach(p=>{const f=Number(p.fatigue)||0;if(f>0&&f<=8){p.fatigue=Math.round(f*12.5);changed=true;}else if(f>100){p.fatigue=100;changed=true;}if(!Number.isFinite(Number(p.assists))){p.assists=0;changed=true;}if(!Number.isFinite(Number(p.goals))){p.goals=0;changed=true;}});if(!Array.isArray(c.playerStats)){c.playerStats=[];changed=true;}repairLineup(c);if(c._seasonFinished&&c.round<(c.schedule||[]).length){c._seasonFinished=false;changed=true;}if(changed){c.version=5;saveCareer(c);}if(c.status==='active'&&Array.isArray(c.schedule)&&c.round>=c.schedule.length&&c.season<=3){c._seasonFinished=false;finishSeason(c);return read(careerKey(),c);}return c;}
 function start(scenarioId){const c=makeCareer(scenarioId);if(!c)return false;if(!saveCareer(c))return false;return c;}
 function startClub(clubId){const club=clubById(clubId);if(!club)return false;let id=`club_choice_${clubId}`;if(!DATA.scenarios.some(x=>x.id===id)){DATA.scenarios.push({id,clubId,title:`Свободная карьера · ${club.name}`,difficulty:Math.max(1,Math.min(5,Math.round(club.strength/20))),startBudget:Math.max(5000000,Math.round(club.strength*500000)),reward:0,durationSeasons:5,mode:'free',freeChoice:true,description:`Свободная карьера за ${club.name}: играй пять сезонов в своём темпе, без обязательных задач и финальной награды.`,goals:[]});}const c=start(id);if(c){c.mode='free';c.freeChoice=true;c.goalStatuses=[];c.scenarioData={...c.scenarioData,title:'Свободная карьера',reward:0,goals:[]};c.scenarioTitle=`Свободная карьера · ${club.name}`;saveCareer(c);}return c;}
 function listPlayer(id){const c=loadCareer();if(c?.office?.contracts?.[id]?.loan)return {error:'Нельзя продать арендованного игрока'};if(!c)return {error:'Карьера не найдена'};if(transferWindow(c.calendarDate)==='Трансферное окно закрыто')return {error:'Выставлять игроков можно только во время трансферного окна'};if(c.lineup.slice(0,11).includes(id))return {error:'Сначала убери игрока из стартового состава'};if(c.players.length<=15)return {error:'В клубе должно остаться минимум 15 игроков'};const p=c.players.find(x=>x.id===id);if(!p)return {error:'Игрок не найден'};if((c.transferListings||[]).some(x=>x.playerId===id&&x.status==='listed'))return {error:'Игрок уже выставлен на трансфер'};const asking=Math.round(Math.max(100000,(p.value||100000)*1.12)/50000)*50000;c.transferListings.push({playerId:id,playerName:p.name,askingPrice:asking,status:'listed',listedAtRound:c.round||0});c.news.unshift({date:new Date().toISOString(),title:'Игрок выставлен на трансфер',text:`${p.name} выставлен за ${fmt(asking)} €. Предложения клубов появятся после продвижения календаря.`});saveCareer(c);return {player:p,askingPrice:asking};}
 function unlistPlayer(id){const c=loadCareer();if(!c)return {error:'Карьера не найдена'};const listing=(c.transferListings||[]).find(x=>x.playerId===id&&x.status==='listed');if(!listing)return {error:'Игрок не выставлен на трансфер'};listing.status='withdrawn';(c.transferOffers||[]).filter(o=>o.playerId===id&&o.status==='pending').forEach(o=>o.status='withdrawn');const p=c.players.find(x=>x.id===id);c.news.unshift({date:new Date().toISOString(),title:'Игрок снят с трансфера',text:`${p?.name||listing.playerName} больше не выставлен на трансфер.`});saveCareer(c);return {ok:true,playerName:p?.name||listing.playerName};}
 function quickSellPlayer(id){const c=loadCareer();if(c?.office?.contracts?.[id]?.loan)return {error:'Нельзя продать арендованного игрока'};if(!c)return {error:'Карьера не найдена'};if(transferWindow(c.calendarDate)==='Трансферное окно закрыто')return {error:'Гарантированная продажа доступна только во время трансферного окна'};if(c.lineup.slice(0,11).includes(id))return {error:'Сначала убери игрока из стартового состава'};if(c.players.length<=15)return {error:'В клубе должно остаться минимум 15 игроков'};const i=c.players.findIndex(p=>p.id===id);if(i<0)return {error:'Игрок не найден'};const p=c.players.splice(i,1)[0],price=Math.max(1000,Math.round((Number(p.value)||100000)*.6));c.budget+=price;c.transferHistory=c.transferHistory||[];c.transferHistory.push({season:c.season,type:'out',player:p.name,fee:price});c.lineup=c.lineup.filter(x=>x!==id);c.bench=c.bench.filter(x=>x!==id);c.transferListings=(c.transferListings||[]).filter(x=>x.playerId!==id);(c.transferOffers||[]).filter(o=>o.playerId===id&&o.status==='pending').forEach(o=>o.status='withdrawn');c.news.unshift({date:new Date().toISOString(),title:'Игрок продан напрямую',text:`${p.name} гарантированно продан за 60% стоимости: ${fmt(price)} €.`});saveCareer(c);return {player:p,price};}
 function resolveOffer(id,action,price){const c=loadCareer();if(!c)return {error:'Карьера не найдена'};const o=(c.transferOffers||[]).find(x=>x.id===id&&x.status==='pending');if(!o)return {error:'Предложение уже недоступно'};const p=c.players.find(x=>x.id===o.playerId);if(!p)return {error:'Игрок больше не в составе'};if(action==='reject'){o.status='rejected';saveCareer(c);return {ok:true};}if(c.lineup.slice(0,11).includes(p.id))return {error:'Игрок снова в стартовом составе. Сначала убери его на скамейку.'};if(action==='accept'){if(c.players.length<=15)return {error:'Нельзя опустить состав ниже 15 игроков'};o.status='accepted';c.budget+=o.amount;c.players=c.players.filter(x=>x.id!==p.id);c.lineup=c.lineup.filter(x=>x!==p.id);c.bench=c.bench.filter(x=>x!==p.id);c.transferListings=(c.transferListings||[]).filter(x=>x.playerId!==p.id);c.news.unshift({date:new Date().toISOString(),title:'Трансфер завершён',text:`${p.name} перешёл в ${o.buyer} за ${fmt(o.amount)} €.`});saveCareer(c);return {ok:true,amount:o.amount};}if(action==='counter'){const ask=money(price);if(ask<=o.amount)return {error:'Встречное предложение должно быть выше текущего'};const fair=Math.max(100000,Number(p.value)||100000),ratio=ask/fair;const accepted=Math.random()<(ratio<=1.12?.72:ratio<=1.3?.42:ratio<=1.55?.18:.05);if(accepted){o.amount=ask;o.status='accepted';c.budget+=ask;c.players=c.players.filter(x=>x.id!==p.id);c.lineup=c.lineup.filter(x=>x!==p.id);c.bench=c.bench.filter(x=>x!==p.id);c.transferListings=(c.transferListings||[]).filter(x=>x.playerId!==p.id);c.news.unshift({date:new Date().toISOString(),title:'Клуб принял встречное предложение',text:`${p.name} продан за ${fmt(ask)} €.`});saveCareer(c);return {ok:true,accepted:true,amount:ask};}o.status='rejected';c.news.unshift({date:new Date().toISOString(),title:'Переговоры сорвались',text:`${o.buyer} отклонил встречное предложение по ${p.name}.`});saveCareer(c);return {ok:true,accepted:false};}return {error:'Неизвестное действие'};}
 function scoutAcademy(){const c=loadCareer();if(!c)return {error:'Карьера не найдена'};const cost=1500000;if(c.budget<cost)return {error:'Для поиска таланта нужно 1 500 000 €'};if((c.academy||[]).length>=8)return {error:'В академии уже 8 игроков'};c.budget-=cost;const positions=['GK','CB','LB','RB','CDM','CM','CAM','LW','RW','ST'];const pos=pick(positions),potential=rand(66,88),id=`academy_scout_${Date.now()}`;
  const pools=[
   {nation:'Испания',first:['Álvaro','Hugo','Mateo','Iker','Pablo','Diego','Adrián','Sergio'],last:['García','Martínez','López','Sánchez','Pérez','Romero','Torres','Navarro']},
   {nation:'Англия',first:['Jack','Harry','Oliver','Charlie','Thomas','George','Leo','Ethan'],last:['Smith','Jones','Taylor','Brown','Wilson','Davies','Evans','Walker']},
   {nation:'Франция',first:['Lucas','Hugo','Jules','Mathis','Enzo','Noah','Theo','Louis'],last:['Martin','Bernard','Dubois','Thomas','Robert','Richard','Petit','Durand']},
   {nation:'Германия',first:['Lukas','Leon','Paul','Finn','Jonas','Noah','Felix','Max'],last:['Müller','Schmidt','Schneider','Fischer','Weber','Wagner','Becker','Hoffmann']},
   {nation:'Бразилия',first:['Lucas','Gabriel','Pedro','João','Rafael','Matheus','Vitor','Caio'],last:['Silva','Santos','Oliveira','Souza','Costa','Pereira','Rodrigues','Almeida']},
   {nation:'Аргентина',first:['Mateo','Thiago','Julián','Franco','Lautaro','Nicolás','Tomás','Benjamín'],last:['González','Rodríguez','Fernández','López','Gómez','Díaz','Pérez','Romero']},
   {nation:'Нидерланды',first:['Daan','Sem','Lars','Milan','Thijs','Luuk','Jesse','Finn'],last:['de Jong','Jansen','de Vries','Bakker','Visser','Smit','Meijer','Mulder']},
   {nation:'Португалия',first:['João','Tiago','Diogo','Rafael','Gonçalo','Afonso','Martim','Duarte'],last:['Silva','Santos','Ferreira','Pereira','Costa','Oliveira','Rodrigues','Martins']}
  ];
  const local=academyIdentity(c.league);
  const russian=academyIdentity('RU');
  const identity=Math.random()<.84?local:pick([...pools,russian]),p={id,name:`${pick(identity.first)} ${pick(identity.last)}`,nation:identity.nation,pos,age:16,ovr:rand(43,54)+(c.staff.scout||0)*2,potential:Math.min(92,potential+(c.staff.scout||0)),value:0,academy:true,appearances:0};c.academy.push(p);c.news.unshift({date:new Date().toISOString(),title:'Скаутинг академии',text:`Найден талант: ${p.name}, ${p.pos}, потенциал ${p.potential}.`});saveCareer(c);return {player:p,cost};}
 function signAcademy(id){const c=loadCareer();if(!c)return {error:'Карьера не найдена'};const p=(c.academy||[]).find(x=>x.id===id);if(!p)return {error:'Игрок академии не найден'};const cost=500000;if(c.budget<cost)return {error:'Для подписания нужно 500 000 €'};if(c.players.length>=28)return {error:'В основном составе максимум 28 игроков'};c.budget-=cost;c.players.push({...p,academy:false,id:`pro_${p.id}`,fatigue:0,injury:0,suspended:0,goals:0,assists:0});c.academy=c.academy.filter(x=>x.id!==id);c.news.unshift({date:new Date().toISOString(),title:'Контракт с воспитанником',text:`${p.name} подписал профессиональный контракт.`});saveCareer(c);return {player:p,cost};}
 function remove(){localStorage.removeItem(careerKey()+'_mirror');localStorage.removeItem(careerKey());}
 function completeList(){return read(COMPLETED,[]);}
 function claimReward(){const c=loadCareer();if(!c||!['completed','failed'].includes(c.status)||c.rewardClaimed)return false;const amount=money(c.finalReward||0);try{const key='fcuc_winter_save_v2';const raw=localStorage.getItem(key);if(!raw)return {error:'Не найдено основное сохранение игры'};const main=JSON.parse(raw);const target=main.state||main;if(!target||!Number.isFinite(Number(target.coins)))return {error:'В основном сохранении не найдена валюта coins'};target.coins=Number(target.coins)+amount;localStorage.setItem(key,JSON.stringify(main));if(typeof state!=='undefined'){state.coins=target.coins;if(typeof save==='function')save();if(typeof updateWallet==='function')updateWallet();}c.rewardClaimed=true;saveCareer(c);if(c.status==='completed'){const done=completeList();if(!done.some(x=>x.id===c.scenarioId)){done.push({id:c.scenarioId,date:new Date().toISOString()});write(COMPLETED,done);}}return {amount};}catch(e){return {error:'Не удалось начислить награду: '+e.message};}}
 function buyPlayer(id){const c=loadCareer();if(!c||c.status!=='active')return {error:'Активная карьера не найдена'};if(transferWindow(c.calendarDate)==='Трансферное окно закрыто')return {error:'Трансферное окно закрыто. Покупки доступны в июле–августе и январе.'};const p=c.market.find(x=>x.id===id);if(!p)return {error:'Игрок уже недоступен'};if(c.budget<p.value)return {error:'Недостаточно бюджета'};if(c.players.length>=28)return {error:'В составе уже 28 игроков'};c.budget-=p.value;c.players.push({...p,id:`signed_${Date.now()}_${p.id}`,fatigue:0,injury:0,appearances:0,goals:0});c.transferHistory=c.transferHistory||[];c.transferHistory.push({season:c.season,type:'in',player:p.name,club:p.club||'Свободный агент',fee:p.value||0});c.market=c.market.filter(x=>x.id!==id);c.news.unshift({date:new Date().toISOString(),title:'Новый трансфер',text:`${p.name} подписан за ${fmt(p.value)} €.`});saveCareer(c);return {player:p};}
 function sellPlayer(id){const c=loadCareer();if(c?.office?.contracts?.[id]?.loan)return {error:'Нельзя продать арендованного игрока'};if(!c)return {error:'Карьера не найдена'};if(c.lineup.slice(0,11).includes(id))return {error:'Нельзя продать игрока из стартового состава'};const i=c.players.findIndex(p=>p.id===id);if(i<0)return {error:'Игрок не найден'};if(c.players.length<=15)return {error:'В клубе должно остаться минимум 15 игроков'};const p=c.players.splice(i,1)[0],price=Math.round((p.value||100000)*.7);c.budget+=price;c.transferHistory=c.transferHistory||[];c.transferHistory.push({season:c.season,type:'out',player:p.name,fee:price});c.lineup=c.lineup.filter(x=>x!==id);c.bench=c.bench.filter(x=>x!==id);c.news.unshift({date:new Date().toISOString(),title:'Продажа игрока',text:`${p.name} продан за ${fmt(price)} €.`});saveCareer(c);return {player:p,price};}
 function hire(role){const c=loadCareer();if(!c)return {error:'Карьера не найдена'};const levels={coach:{cost:4000000,max:3},scout:{cost:2500000,max:3},physio:{cost:2000000,max:3}};const x=levels[role];if(!x)return {error:'Неизвестная должность'};if(c.staff[role]>=x.max)return {error:'Максимальный уровень уже куплен'};const cost=x.cost*(c.staff[role]+1);if(c.budget<cost)return {error:'Недостаточно бюджета'};c.budget-=cost;c.staff[role]++;if(role==='scout')c.market=makeMarket(c);c.news.unshift({date:new Date().toISOString(),title:'Усиление штаба',text:`Уровень ${role}: ${c.staff[role]}.`});saveCareer(c);return {level:c.staff[role],cost};}
 function setLineup(slotId,playerId){const c=loadCareer();if(!c)return false;const target=c.players.find(p=>p.id===playerId);if(!target||target.injury>0||target.suspended>0)return false;const i=c.lineup.indexOf(slotId);if(i<0)return false;const j=c.lineup.indexOf(playerId);if(j>=0){const outgoing=c.players.find(p=>p.id===slotId);if(outgoing&&(outgoing.injury>0||outgoing.suspended>0))return false;[c.lineup[i],c.lineup[j]]=[c.lineup[j],c.lineup[i]];}else{const b=c.bench.indexOf(playerId);if(b<0)return false;c.lineup[i]=playerId;c.bench[b]=slotId;}saveCareer(c);return true;}
 function promoteReserve(id){const c=loadCareer();if(!c)return {error:'Карьера не найдена'};if(c.lineup.includes(id)||c.bench.includes(id))return {error:'Игрок уже в заявке'};const p=c.players.find(x=>x.id===id);if(!p)return {error:'Игрок не найден'};if(p.injury>0||p.suspended>0)return {error:'Травмированного или дисквалифицированного игрока нельзя включить в заявку'};if(c.bench.length>=7){const replaced=c.bench.pop();if(replaced)c.news.unshift({date:new Date().toISOString(),title:'Изменение заявки',text:`${c.players.find(x=>x.id===replaced)?.name||'Игрок'} переведён в резерв.`});}c.bench.push(id);c.benchManual=true;saveCareer(c);return {ok:true};}
 function demoteBench(id){const c=loadCareer();if(!c)return {error:'Карьера не найдена'};const i=c.bench.indexOf(id);if(i<0)return {error:'Игрок не найден в запасе'};c.bench.splice(i,1);c.benchManual=true;saveCareer(c);return {ok:true};}
 function setTactics(t,formation){const c=loadCareer();if(!c)return false;c.tactics={...c.tactics,...(t||{})};if(formation){const allowed=['4-3-3','4-2-3-1','4-4-2','3-5-2','3-4-3','5-3-2','4-1-4-1','4-3-2-1','4-2-2-2','3-4-1-2','5-2-1-2','4-1-2-1-2','3-2-4-1','4-2-4'];if(allowed.includes(formation))c.formation=formation;}return saveCareer(c);}
 function nextRound(score,events=null){const c=loadCareer();if(!c)return {error:'Карьера не найдена'};if(c.round>=c.schedule.length)return {error:'Сезон уже завершён'};return simulateLeagueRound(c,score,events);}
 function nextCup(score){const c=loadCareer();if(!c)return {error:'Карьера не найдена'};if(c.cup.champion)return {error:'Кубок уже завершён'};let guard=0;while(!c.cup.champion&&guard++<120){let pending=c.cup.matches.find(x=>!x.done);if(!pending){advanceCupRound(c);c.cupDate=cupDate(c.cup.round,2026+c.season-1);saveCareer(c);pending=c.cup.matches.find(x=>!x.done);if(!pending)continue;}const scheduled=cupDate(c.cup.round,2026+c.season-1);if(c.calendarDate<scheduled){c.cupDate=scheduled;saveCareer(c);return {error:`Следующий раунд Кубка начнётся ${new Date(scheduled+'T12:00:00').toLocaleDateString('ru-RU')}`};}if(c.calendarDate<scheduled)c.calendarDate=scheduled;c.transferWindow=transferWindow(c.calendarDate);if(pending.home===c.clubId||pending.away===c.clubId){const stage=c.cup.roundName,result=simulateCupMatch(c,score,true);advanceCupToUser(c);c.calendarHistory=c.calendarHistory||[];c.calendarHistory.push({date:c.calendarDate,type:'cup',label:stage});c.cupDate=cupDate(c.cup.round,2026+c.season-1);saveCareer(c);return result;}simulateCupMatch(c);}if(c.cup.champion)return {done:true,champion:c.cup.champion};return {error:'Не удалось определить следующий кубковый матч'};}
 window.MRCareer={continental,playEurope,DATA,activeSlot,careerSlots,switchSlot,selectStartingXI,advanceCupToUser,fmt,load:loadCareer,start,remove,save:saveCareer,exportCareer,importCareer,getCalendar,searchPlayers,setFormation,reorderLineup,startClub,claimReward,completeList,clubById,getScenario,teamPower,getUserFixture,nextRound,nextCup,buyPlayer,sellPlayer,listPlayer,unlistPlayer,quickSellPlayer,resolveOffer,scoutAcademy,signAcademy,hire,setLineup,promoteReserve,demoteBench,setTactics,goalResult,applyDiscipline};
})();


/* MR FOOTBALL 27 v3.0 — five-season career, world simulation and position fit */
(function(){
 'use strict';
 const C=window.MRCareer;if(!C||!C.DATA)return;
 const KEY=()=> 'mr27_career_world_v30'+(C.activeSlot()===1?'':'_slot'+C.activeSlot())+(C.DATA.league==='legacy'?'':'_'+C.DATA.league)+(C.DATA.rosterEdition==='2026/27'?'_26_27':'');
 const read=()=>{try{return JSON.parse(localStorage.getItem(KEY())||'{}')}catch(e){return {};}};
 const save=x=>{try{localStorage.setItem(KEY(),JSON.stringify(x));}catch(e){}};
 function restoreWorld(){const state=read();if(!Array.isArray(state.clubs))return;const byId=new Map(state.clubs.map(x=>[x.id,x]));(C.DATA.clubs||[]).forEach(club=>{const saved=byId.get(club.id);if(!saved)return;if(Array.isArray(saved.players))club.players=saved.players; if(Number.isFinite(Number(saved.strength)))club.strength=Number(saved.strength);if(saved.manager)club.manager=saved.manager;if(Number.isFinite(Number(saved.recentForm)))club.recentForm=Number(saved.recentForm);});}
 function importState(value){if(!value||typeof value!=='object')return false;save(value);restoreWorld();return true;}
 const rnd=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 const first={
 'Испания':['Hugo','Mateo','Pablo','Daniel','Álvaro','Sergio','Iker','Adrián'],
 'Англия':['Jack','Harry','Oliver','Charlie','Thomas','George','Leo','Ethan'],
 'Франция':['Lucas','Jules','Mathis','Enzo','Noah','Theo','Louis','Hugo'],
 'Германия':['Leon','Lukas','Jonas','Finn','Paul','Felix','Max','Ben'],
 'Италия':['Luca','Matteo','Alessandro','Lorenzo','Andrea','Marco'],
 'Бразилия':['João','Lucas','Gabriel','Pedro','Rafael','Matheus'],
 'Аргентина':['Thiago','Mateo','Benjamín','Santiago','Joaquín','Lautaro'],
 'Нидерланды':['Daan','Sem','Milan','Luuk','Finn','Jesse'],
 'Португалия':['João','Tiago','Diogo','Francisco','Afonso','Rafael'],
 'Россия':['Артём','Максим','Александр','Даниил','Илья','Егор'],
 'Беларусь':['Максим','Даниил','Артём','Егор','Илья','Кирилл']};
 const last={
 'Испания':['García','Fernández','Martínez','López','Sánchez','Romero'],
 'Англия':['Smith','Jones','Taylor','Brown','Wilson','Davies'],
 'Франция':['Martin','Bernard','Dubois','Thomas','Robert','Richard'],
 'Германия':['Müller','Schmidt','Schneider','Fischer','Weber','Wagner'],
 'Италия':['Rossi','Russo','Ferrari','Esposito','Bianchi','Romano'],
 'Бразилия':['Silva','Santos','Oliveira','Souza','Lima','Costa'],
 'Аргентина':['González','Rodríguez','Gómez','Fernández','López','Díaz'],
 'Нидерланды':['de Jong','Jansen','de Vries','van Dijk','Bakker','Visser'],
 'Португалия':['Silva','Santos','Ferreira','Pereira','Costa','Oliveira'],
 'Россия':['Иванов','Смирнов','Кузнецов','Попов','Соколов','Морозов'],
 'Беларусь':['Ковалёв','Савицкий','Мельников','Козлов','Новик','Гончар']};
 function academyName(nation){const n=nation||'Англия',a=first[n]||first.Англия,b=last[n]||last.Англия;return pick(a)+' '+pick(b);}
 function positionFit(player,position){
  const pos=String(position||'').toUpperCase(),natural=String(player?.pos||player?.position||'').toUpperCase();
  if(!pos||!natural)return -8;if(pos===natural)return 0;
  const close=[['ST','CF'],['LW','LM'],['RW','RM'],['CAM','CM'],['CM','CDM'],['LB','LWB'],['RB','RWB']];
  if(close.some(g=>g.includes(pos)&&g.includes(natural)))return -2;
  const wide=['LB','RB','LWB','RWB'],mid=['CDM','CM','CAM','LM','RM'],att=['ST','CF','LW','RW'];
  if(pos==='GK'||natural==='GK')return -55;
  if((wide.includes(pos)&&wide.includes(natural))||(mid.includes(pos)&&mid.includes(natural))||(att.includes(pos)&&att.includes(natural)))return -6;
  if(wide.includes(pos)&&mid.includes(natural)||mid.includes(pos)&&wide.includes(natural))return -13;
  if(att.includes(pos)&&mid.includes(natural)||mid.includes(pos)&&att.includes(natural))return -17;
  if((['CB'].includes(pos)&&att.includes(natural))||(att.includes(pos)&&['CB','LB','RB'].includes(natural)))return -35;
  if(['CB','LB','RB'].includes(pos)&&['CDM','CM'].includes(natural))return -12;
  return -22;
 }
 function agePlayer(p){
  p.age=Math.max(16,(Number(p.age)||20)+1);const age=p.age,pot=Number(p.potential)||Number(p.ovr)||60,ovr=Number(p.ovr)||50;
  let delta=0;if(age<=22)delta=Math.random()<.58?rnd(0,2):Math.random()<.18?-1:0;
  else if(age<=27)delta=Math.random()<.24?1:0;else if(age<=31)delta=Math.random()<.30?-1:0;else delta=Math.random()<.62?rnd(-2,0):0;
  p.ovr=Math.max(35,Math.min(pot,ovr+delta));if(age>=35&&Math.random()<.18)p.retiring=true;
  if(p.generated&&(!p.name||/Академия|Вратарь|Защитник|Полузащитник|Нападающий/.test(p.name)))p.name=academyName(p.nation);
 }
 function runWorldSeason(userSeason){
  const state=read(),season=Math.max(Number(state.season)||0,Number(userSeason)||0),changes=[];
  const clubs=C.DATA.clubs||[],allPlayers=new Set();
  clubs.forEach(club=>{
   club.players=club.players||[];
   club.players.forEach(p=>{if(!allPlayers.has(p.id)){allPlayers.add(p.id);if(window.MR_GAME_CONFIG?.career?.playerAgingAllClubs!==false)agePlayer(p);}});
   const retirees=club.players.filter(p=>p.retiring||(Number(p.age)>=40&&Math.random()<.5));
   retirees.forEach(p=>{club.players=club.players.filter(x=>x.id!==p.id);changes.push({type:'retirement',club:club.name,player:p.name});});
   if(club.players.length>17&&Math.random()<.35){
    const candidates=club.players.filter(p=>(Number(p.age)>=29)||(Number(p.ovr)<(club.strength||70)-8));
    const sold=candidates.sort((a,b)=>(a.ovr||0)-(b.ovr||0))[0];
    if(sold){club.players=club.players.filter(p=>p.id!==sold.id);sold._worldTransfer=true;changes.push({type:'sale',club:club.name,player:sold.name});}
   }
   if(Math.random()<.12){club.manager=pick(['Александр Новак','Марко Силва','Даниэль Рихтер','Лукас Моретти','Томас Берг','Рауль Мендес']);changes.push({type:'manager',club:club.name,manager:club.manager});}
   const form=club.recentForm||0;if(form<=-4&&Math.random()<.35){club.manager=pick(['Эрик ван дер Меер','Карлос Наварро','Джеймс Уокер','Микеле Росси']);club.recentForm=0;changes.push({type:'manager-fired',club:club.name,manager:club.manager});}
  });
  // Replenish depleted squads and move players between AI clubs, keeping every club playable.
  clubs.forEach(club=>{
   while(club.players.length<18){
    const nation=club.nation||'Англия',pos=pick(['GK','CB','CB','LB','RB','CDM','CM','CAM','LW','RW','ST']);
    const ovr=Math.max(48,Math.min(83,Math.round((club.strength||68)-rnd(4,17))));
    club.players.push({id:`world_${season}_${club.id}_${club.players.length}_${Math.random().toString(36).slice(2,7)}`,name:academyName(nation),nation,pos,age:rnd(18,25),ovr,potential:Math.min(92,ovr+rnd(2,12)),generated:true});
    changes.push({type:'academy',club:club.name,player:club.players[club.players.length-1].name});
   }
  });
  if(clubs.length>1&&Math.random()<.85){
   const from=pick(clubs),to=pick(clubs.filter(x=>x!==from));
   const candidates=(from.players||[]).filter(p=>from.players.length>18&&Number(p.age)<34);
   if(candidates.length&&to.players.length<26){
    const p=pick(candidates);from.players=from.players.filter(x=>x.id!==p.id);to.players.push(p);
    changes.push({type:'transfer',player:p.name,from:from.name,to:to.name,fee:Math.max(100000,Math.round((p.ovr||60)**2*1800))});
   }
  }
  clubs.forEach(club=>{const ratings=(club.players||[]).map(p=>Number(p.ovr)||50).sort((a,b)=>b-a).slice(0,16);if(ratings.length)club.strength=Math.round(ratings.reduce((a,b)=>a+b,0)/ratings.length);});
  state.clubs=clubs.map(club=>({id:club.id,players:club.players||[],strength:club.strength,manager:club.manager||'',recentForm:Number(club.recentForm)||0}));
  state.season=season;state.lastChanges=changes.slice(-100);state.history=state.history||[];
  state.history.push({season,changes:state.lastChanges});state.history=state.history.slice(-5);save(state);return state;
 }
 restoreWorld();window.MR27CareerV30={restoreWorld,academyName,runWorldSeason,positionFit,getState:read,importState};
})();
