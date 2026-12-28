(()=>{
 const q=s=>document.querySelector(s);
 const fmt=n=>new Intl.NumberFormat('ru-RU').format(n);
 const make=(page,title,copy,buttons='')=>{
  const section=document.createElement('section');
  section.className='desk clubDesk';
  section.innerHTML='<header><div><h2>'+title+'</h2><p>'+copy+'</p></div><div class="deskActions">'+buttons+'</div></header>';
  q('#'+page).prepend(section);
  return section;
 };
 const go=(id,label)=>'<button data-hub="'+id+'" class="outline">'+label+'</button>';
 const wallet=make('store','Наборы клуба','Самоцветы идут на наборы. Игроков с нужной позицией можно купить на рынке.',go('market','На рынок')+go('quests','Заработать награды'));
 wallet.insertAdjacentHTML('beforeend','<dl class="deskWallet"></dl>');
 make('market','Трансферы','Выбирай игроков по позиции и серии. Здесь же можно продать любого резервиста.',go('squad','В состав'));
 make('daily','Календарь клуба','Забирай награду за вход и выполняй задания за матчи.',go('quests','Задания'));
 make('pass','Сезонный маршрут','Матчи клуба продвигают обычный сезон. Зимний маршрут действует до закрытия события.',go('match','На поле'));
 make('development','Тренировочная база','Медали за матчи можно потратить на характеристики в центре развития.',go('match','Заработать медали'));
 make('tournaments','Турнирный центр','Выбери кубок и проверь свою команду в серии матчей.',go('squad','Проверить состав'));
 make('stadium','Арена клуба','Уровень стадиона даёт бонус к призовым, а трибуны приносят доход за матчи.');
 const tasks=make('quests','План клуба','Задания учитывают обычные матчи, включая управляемый режим.');
 tasks.insertAdjacentHTML('beforeend','<div id="clubObjectives"></div>');
 const old=q('#quests .page-title');
 if(old){
  const archive=document.createElement('details');
  archive.className='desk objectiveArchive';
  archive.innerHTML='<summary>Задания предыдущего формата</summary>';
  for(const node of [...q('#quests').children])if(node!==tasks)archive.append(node);
  q('#quests').append(archive);
 }
 state.clubPlan??={};
 const stats=()=>({packs:Number(state.stats?.packs)||0,buys:Number(state.stats?.buys)||0,matches:Number(state.stats?.matches)||0,wins:Number(state.stats?.wins)||0,goals:Number(state.stats?.goals)||0});
 const resetKey=weekly=>{
  const d=new Date();if(weekly)d.setDate(d.getDate()-(d.getDay()+6)%7);
  return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');
 };
 const objectives=[
  {id:'weekly-sign',scope:'week',stat:'buys',goal:1,gems:20,title:'Подписать игрока на рынке'},
  {id:'weekly-pack',scope:'week',stat:'packs',goal:2,coins:12000,title:'Открыть два набора'},
  {id:'daily-game',scope:'day',stat:'matches',goal:1,coins:8000,title:'Выйти на поле'},
  {id:'daily-goals',scope:'day',stat:'goals',goal:2,gems:12,title:'Забить два гола'},
  {id:'weekly-games',scope:'week',stat:'matches',goal:5,coins:25000,gems:25,title:'Провести пять матчей'},
  {id:'weekly-wins',scope:'week',stat:'wins',goal:3,gems:45,title:'Одержать три победы'}
 ];
 function refreshCycles(){
  for(const scope of ['day','week']){
   const key=resetKey(scope==='week');
   if(state.clubPlan[scope]?.key!==key)state.clubPlan[scope]={key,base:stats(),claimed:[]};
   for(const [key,value] of Object.entries(stats()))state.clubPlan[scope].base[key]??=value;
  }
 }
 function progress(o){return Math.max(0,stats()[o.stat]-(state.clubPlan[o.scope].base[o.stat]||0))}
 function renderTasks(){
  refreshCycles();
  q('#clubObjectives').innerHTML=objectives.map(o=>{
   const n=Math.min(o.goal,progress(o)),got=state.clubPlan[o.scope].claimed.includes(o.id);
   const reward=[o.coins?fmt(o.coins)+' ●':'',o.gems?fmt(o.gems)+' ◆':''].filter(Boolean).join(' + ');
   return `<article><div><small>${o.scope==='day'?'Сегодня':'На этой неделе'}</small><b>${o.title}</b><progress value="${n}" max="${o.goal}" aria-label="${o.title}"></progress><span>${n} / ${o.goal} · ${reward}</span></div><button class="primary" data-club-claim="${o.id}" ${got||n<o.goal?'disabled':''}>${got?'Получено':n>=o.goal?'Забрать':'В процессе'}</button></article>`;
  }).join('');
 }
 tasks.onclick=e=>{
  const id=e.target.closest('button')?.dataset.clubClaim;
  const o=objectives.find(x=>x.id===id);
  if(!o)return;
  refreshCycles();const list=state.clubPlan[o.scope].claimed;
  if(list.includes(id)||progress(o)<o.goal)return;
  list.push(id);state.coins+=o.coins||0;state.gems+=o.gems||0;save();updateWallet();renderTasks();
 };
 const history=q('.deskWallet');
 function renderWallet(){
  history.innerHTML=[['Монеты',state.coins],['Самоцветы',state.gems],['Медали',state.clubCredits]].map(([label,n])=>'<div><dt>'+label+'</dt><dd>'+fmt(Number(n)||0)+'</dd></div>').join('');
 }
 const gameFinished=window.recordGame;
 window.recordGame=(...args)=>{gameFinished?.(...args);renderTasks();renderWallet()};
 for(const [id,render] of [['quests',renderTasks],['store',renderWallet]]){
  new MutationObserver(()=>{if(q('#'+id).classList.contains('active'))render()}).observe(q('#'+id),{attributes:true,attributeFilter:['class']});
 }
 document.addEventListener('coach:end',renderTasks);
 setInterval(()=>{if(state.clubPlan.day.key!==resetKey(false)||state.clubPlan.week.key!==resetKey(true)){renderTasks();save()}},1000);
 renderWallet();renderTasks();save();
})();
