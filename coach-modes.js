(()=>{
 const q=s=>document.querySelector(s);
 const oldWinter=q('#eventMatchPlay');
 if(oldWinter){
  const button=document.createElement('button');
  button.className='primary';
  button.dataset.manualMode='winter';
  button.type='button';
  oldWinter.after(button);
  oldWinter.hidden=true;
  const counter=document.createElement('span');
  counter.id='winterCoachLimit';counter.className='winter-coach-limit';
  button.after(counter);
  function refreshWinterLimit(){
   const day=localDay();
   if(state.eventMatchDate!==day){state.eventMatchDate=day;state.eventMatchesToday=0;save();}
   const played=Math.min(3,Math.max(0,Number(state.eventMatchesToday)||0));
   const open=WinterCalendar.range('winter').open;
   button.disabled=!open||played>=3;
   button.textContent=!open?'Зимнее событие завершено':played>=3?'Дневной лимит исчерпан':'Начать зимний тренерский матч';
   counter.textContent=`Матчи сегодня: ${played} / 3 · осталось ${3-played}`;
  }
  window.refreshWinterCoachLimit=refreshWinterLimit;
  refreshWinterLimit();
  setInterval(refreshWinterLimit,1000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshWinterLimit()});
 }
 const newYearButton=document.createElement('button');
 newYearButton.className='primary';
 newYearButton.dataset.manualMode='newyear';
 newYearButton.textContent='Начать новогодний тренерский матч';
 q('#newyear .winterCalendar')?.after(newYearButton);
 newYearButton.disabled=!WinterCalendar.range('newyear').open;
 function localDay(){
  const d=new Date();
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 }
 function newYear(){
  if(!WinterCalendar.range('newyear').open)return null;
  const day=localDay();
  if(state.newYearCoach?.day===day&&state.newYearCoach.played>=3)return null;
  let resultRecorded=false;return {label:'New Year XI',rating:71,returnPage:'newyear',onFinish(result){
   if(state.newYearCoach?.day!==day)state.newYearCoach={day,played:0};
   const progress=state.newYearCoach;if(resultRecorded)return;resultRecorded=true;
   if(progress.played>=3)return;
   progress.played++;
   const won=result.home>result.away,tied=result.home===result.away;
   const coins=won?18000:tied?10000:6000,tokens=won?4:tied?2:1;
   state.coins+=coins;state.newYearTokens=(Number(state.newYearTokens)||0)+tokens;
   window.recordFestivalMatch?.('newyear');
   addStat('matches');if(won)addStat('wins');if(result.home)addStat('goals',result.home);
   window.payArenaTickets?.("Новый год");
   progress.last={home:result.home,away:result.away,coins,tokens};
   save();updateWallet();
   modal('НОВОГОДНИЙ МАТЧ',result.home+' : '+result.away+' · +'+coins+' монет, +'+tokens+' новогодних жетонов');
  }};
 }
 window.openCoachMode=mode=>{
  if(match.active){toast('Заверши текущий матч.');return;}
  if(mode==='winter')window.refreshWinterCoachLimit?.();
  const setup=mode==='career'?window.beginManagedCareer?.():mode==='newyear'?newYear():window.matchModes?.[mode]?.();
  if(setup){
   setup.draftEvent = mode==='newyear'||mode==='winter';
   if(mode==='winter'){
    const finish=setup.onFinish;
    setup.onFinish=result=>{finish(result);window.refreshWinterCoachLimit?.();};
   }
   startCoachMatch(setup);
  }
  else toast('Матч недоступен. Проверь календарь, состав и дневной лимит.');
 };
 document.addEventListener('click',e=>{
  const mode=e.target.closest('[data-manual-mode]')?.dataset.manualMode;
  if(mode)openCoachMode(mode);
 });
})();
