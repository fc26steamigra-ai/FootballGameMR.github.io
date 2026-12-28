(()=>{
const q=s=>document.querySelector(s),cfg=MR_GAME_CONFIG.festival||{},test=location.search==='?test',pool=frostPool;
const date=new Date(),today=[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
const isOpen=id=>WinterCalendar.range(id).open;
date.setDate(date.getDate()-(date.getDay()+6)%7);const week=date.toDateString();
state.ice??={games:0,holiday:0,stands:0,got:[]};
const s=state.ice;if(s.week!==week){s.week=week;s.weekGames=0;s.got=s.got.filter(x=>!x.startsWith('W'))}
if(test){Object.assign(state,{coins:999999999,gems:999999,winterGems:99999,eventTokens:99999,newYearTokens:99999,eventPoints:99999,clubCredits:9999,newYearTestMode:true});s.games=50;s.holiday=50;s.weekGames=20;document.title='Тест • MR 27'}
const add=(id,html)=>q('#'+id)?.insertAdjacentHTML('afterbegin',html);
const panel=(id,title,sub,body)=>add(id,`<section class="iceBox"><small>MR 27　 /　 ${sub}</small><h2>${title}</h2>${body}</section>`);
window.seriesFilter='';
panel('market','Трансферный рынок','СОБЫТИЯ • +30%',`<select id="series" aria-label="Серия"><option value="">Все серии</option><option value="base">Базовые</option><option value="event">Все события</option><option value="winter">Зимние</option><option value="newyear">Новогодние</option></select><button id="sellTab">Продать из резерва</button><div hidden id="sale"></div>`);
q('#series').onchange=e=>{window.seriesFilter=e.target.value;renderMarket()};
q('#sellTab').onclick=()=>{q('#sale').hidden=!q('#sale').hidden;refreshDesk()};
const selected=new Set(),reserve=()=>state.players.filter(p=>state.reserve.includes(p.id)&&!state.startingXI.includes(p.id)&&!state.bench.includes(p.id));
const offers=pool.slice().sort((a,b)=>a.ovr-b.ovr);
let reward=offers[0],saleId=null;

panel('exchanges','Обмен карточек','СОБЕРИ КОМПЛЕКТ',`<select id="dealSeries"><option value="winter">Ледник</option><option value="newyear">Полночь</option><option value="base">Базовые</option></select><div class="iceRow" id="rewards"></div><div id="rules"></div><div class="iceRow" id="swaps"></div><button id="confirmTrade"></button>`);
function choices(){
 const k=q('#dealSeries').value;
 const list=k==='base'?[65,70,75,80,85,90].map(n=>FCUC_PLAYER_DB.find(p=>p.ovr===n)).filter(Boolean):offers.filter(p=>p.event===k);
 reward=list[0];selected.clear();
 q('#rewards').innerHTML=list.map((p,i)=>`<button data-reward="${i}">${MRCards.html(p)}</button>`).join('');
 q('#rewards').onclick=e=>{const b=e.target.closest('[data-reward]');if(!b)return;reward=list[+b.dataset.reward];selected.clear();refreshDesk()};
 q('#rewards').scrollLeft=0;refreshDesk()
}
function terms(){
 const event=q('#dealSeries').value!=='base',n=reward.ovr>=80?4:reward.ovr>=72?3:2,min=reward.ovr-(event?4:3),fee=(reward.ovr-55)*1000*(event?2:1);
 return {n,min,fee,event}
}
function valid(){const {n,min,fee}=terms();return !match.active&&state.coins>=fee&&selected.size===n&&reserve().filter(p=>selected.has(p.id)&&p.ovr>=min&&p.ovr<=reward.ovr&&p.name!==reward.name).length===n}
function price(p){
 const item=state.market.find(x=>p.eventKey?x.id===p.eventKey:x.name===p.name&&x.ovr===p.ovr);
 return Math.max(1,Math.floor(.65*(item?mrPrice(item):fcucValue(p.ovr))))
}
function refreshDesk(){
 const {n,min,fee}=terms(),list=reserve();
 for(const id of selected)if(!list.some(p=>p.id===id))selected.delete(id);
 q('#rules').textContent=reward.name+' · '+reward.ovr+' OVR  /  '+n+' резервиста '+min+'–'+reward.ovr+' OVR + '+fee.toLocaleString('ru')+' ●';
 q('#swaps').innerHTML=list.filter(p=>p.ovr>=min&&p.ovr<=reward.ovr&&p.name!==reward.name).map(p=>`<button class="${selected.has(p.id)?'picked':''}" data-piece="${escapeHTML(p.id)}">${MRCards.html(p)}</button>`).join('')||'<p>Подходящих карт в резерве нет. Переведи игрока из запаса или выбери другую награду.</p>';
 q('#confirmTrade').textContent='Обменять · '+selected.size+'/'+n;q('#confirmTrade').disabled=!valid();
 q('#sale').innerHTML='<p>Мгновенный выкуп клубом • 65% оценочной цены</p><div class="iceRow">'+(list.map(p=>`<button data-offer="${escapeHTML(p.id)}">${MRCards.html(p)}${price(p).toLocaleString('ru')} ●</button>`).join('')||'В резерве нет игроков')+'</div>';
 q('#rewards').querySelectorAll('button').forEach(b=>b.classList.toggle('picked',b.dataset.reward===String([...q('#rewards').children].findIndex(x=>x.querySelector('.prText b')?.textContent===reward.name&&x.querySelector('.proCard').dataset.rating==reward.ovr))))
}
q('#sale').onclick=e=>{const b=e.target.closest('[data-offer]');if(!b||match.active)return;const p=reserve().find(x=>x.id===b.dataset.offer);if(!p)return;const amount=price(p);if(!confirm('Продать '+p.name+' за '+amount+' монет?'))return;
 state.players=state.players.filter(x=>x.id!==p.id);state.reserve=state.reserve.filter(id=>id!==p.id);state.coins+=amount;commit();renderMarket();toast('Продажа завершена · +'+amount+' ●')};
q('#dealSeries').onchange=choices;
q('#swaps').onclick=e=>{const b=e.target.closest('[data-piece]');if(!b)return;const id=b.dataset.piece;if(selected.has(id))selected.delete(id);else if(selected.size<terms().n)selected.add(id);refreshDesk()};
q('#confirmTrade').onclick=()=>{if(!valid()||!confirm('Отдать выбранные карты и '+terms().fee+' монет за '+reward.name+'?'))return;
 state.coins-=terms().fee;state.players=state.players.filter(p=>!selected.has(p.id));state.reserve=state.reserve.filter(id=>!selected.has(id));selected.clear();const p=give(reward);if(!terms().event)delete p.eventKey;commit();modal('ОБМЕН ЗАВЕРШЁН',p.name,MRCards.html(p))};
const standRate=Math.max(1,Math.min(50000,Number(cfg.standRate)||4000));
function arenaIncome(){
 return (state.stadiumLevel-1)*1500+Math.max(0,Number(s.stands)||0)*standRate;
}
window.payArenaTickets=(mode)=>{
 const income=arenaIncome();
 if(!income)return 0;
 state.coins=(Number(state.coins)||0)+income;
 s.lastTickets={mode,income};
 return income;
};
window.paintArena=()=>{
 const el=q('#stadium .stands');
 if(!el)return;
 const lv=state.stadiumLevel||1,stands=Number(s.stands)||0;
 el.dataset.level=lv;
 el.style.setProperty('--stands',stands);
 el.querySelector('.arenaTiers').innerHTML=Array.from({length:6},(_,i)=>`<i class="${i<stands?'built':''}"></i>`).join('');
 const last=s.lastTickets?' · Последний доход +'+s.lastTickets.income.toLocaleString('ru')+' ●':'';
 q('#standText').textContent='Арена '+lv+'/5 · Трибуны '+stands+'/6 · '+(12000+(lv-1)*3000+stands*6000).toLocaleString('ru')+' мест · +'+arenaIncome().toLocaleString('ru')+' ● за матч'+last;
};

choices();

panel('development','Центр развития','ИНДИВИДУАЛЬНЫЕ ТРЕНИРОВКИ','<button data-lab>Выбрать футболиста</button>');
panel('match','План на матч','УПРАВЛЕНИЕ ТЕМПОМ','<div class="radar"><i></i></div><p id="livePlan"></p>'+['Глубже','Баланс','Прессинг'].map((v,i)=>`<button data-plan="${i-1}">${v}</button>`).join(''));
window.icePlan=0;
setInterval(()=>{if(!q('#match.active'))return;const m=match.minute||0;q('#livePlan').textContent=m+'′　 '+(match.home||0)+' — '+(match.away||0)+'　 '+['Меньше риска','Баланс','Больше атак и риска'][icePlan+1];const ball=q('.radar i');ball.style.left=(50+icePlan*19+Math.sin(m*1.7)*26)+'%';ball.style.top=(50+Math.cos(m*.75)*34)+'%'},500);
panel('stadium','Домашняя арена','ТРИБУНЫ И БИЛЕТЫ','<div class="stands"><div class="arenaTiers" aria-hidden="true"></div><div class="radar"></div></div><p id="standText"></p><button id="buildStand"></button>');
panel('store','Ночная серия','КАРТОЧКИ СОБЫТИЙ','<div class="iceRow" id="icePacks"></div>');

panel('quests','Неделя клуба','ОБНОВЛЕНИЕ В ПОНЕДЕЛЬНИК','<div id="weekTrack"></div>');
panel('pass','Полярная серия','ЗИМНИЙ ПРОПУСК','<div id="iceTrack"></div>');
panel('event','Полночь • 27','НОВОГОДНИЙ ПРОПУСК','<div id="nyTrack"></div>');
panel('home',test?'Тестовый клуб':'Сезон льда','WINTER • 05','<button data-hub="pass">Зимний пропуск</button><button data-hub="event">Новый год</button><button data-hub="store">Наборы</button>');

function give(p){const a={...p,id:'ice_'+Date.now()+'_'+Math.random(),eventKey:p.id,price:0};state.players.push(a);state.reserve.push(a.id);return a}
function commit(){save();updateWallet();drawSquad();render()}
const fmt=n=>n.toLocaleString('ru');
const packs=[['Ледник',Number(cfg.cost)||75,pool.filter(p=>p.event!=='newyear')],['Полночь',Math.max(1,Number(cfg.midnightCost)||125),pool.filter(p=>p.event==='newyear')],['Звёзды',Math.max(1,Number(cfg.starCost)||225),pool.filter(p=>p.ovr>=80)]];
window.packCatalog=packs;
function track(id,key,n,goals){
 q(id).innerHTML='<p>'+n+' матчей • прогресс за завершённые игры</p><div class="iceRow">'+goals.map((v,i)=>{const done=s.got.includes(key+i);return `<button data-prize="${key+i}" data-goal="${v}" ${done||n<v?'disabled':''}>${v} игр<br>${done?'Получено':i===3?'Карточка':(i+1)*50+' ◆'}</button>`}).join('')+'</div>'
}
function render(){
 if(isOpen('winter'))track('#iceTrack','I',s.games,[1,3,6,10]);else q('#iceTrack').textContent='Зимнее событие недоступно.';track('#weekTrack','W',s.weekGames,[1,2,4,7]);if(isOpen("newyear"))track('#nyTrack','N',s.holiday,[1,2,3,5]);else q('#nyTrack').textContent='Доступно с '+(cfg.start||'2026-12-21')+' по '+(cfg.end||'2027-01-10');
 q('#icePacks').innerHTML=packs.map(([name,cost,list],i)=>`<button data-icepack="${i}" ${!isOpen(i===1?"newyear":"winter")?'disabled':''}><div class="foilPack">27</div>${name} · ${cost} ◆<br>от ${Math.min(...list.map(p=>p.ovr))} OVR</button>`).join('');
 q('#standText').textContent=(12000+s.stands*6000)+' мест • доход за матч '+s.stands*2500+' ●';q('#buildStand').disabled=s.stands>=6;q('#buildStand').textContent=s.stands>=6?'Арена завершена':'Расширить • '+(s.stands+1)*25000+' ● · +6 000 мест · +'+fmt(standRate)+' за матч · окупится за '+Math.ceil((s.stands+1)*25000/standRate)+' игр';
 refreshDesk();paintArena();
}
window.recordFestivalMatch=id=>{if(id==='winter')s.games++;else if(id==='newyear')s.holiday++;s.weekGames++;render()};
window.recordGame=()=>{if(isOpen('winter'))s.games++;s.weekGames++;if(isOpen("newyear"))s.holiday++;window.payArenaTickets("Клуб");render()};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.plan!=null)window.icePlan=Number(d.plan);
 if(b.id==='buildStand'){const cost=(s.stands+1)*25000;if(state.coins<cost||s.stands>=6)return toast('Недостаточно монет');state.coins-=cost;s.stands++;commit();toast("Трибуны улучшены · +"+fmt(standRate)+" монет за матч")}
 if(d.icepack!=null){const [,cost,list]=packs[d.icepack];if(state.players.length>=500)return toast('В клубе уже 500 игроков');if(!list.length||state.gems<cost)return toast('Недостаточно самоцветов или нет игроков');state.gems-=cost;const p=give(list[Math.floor(Math.random()*list.length)]);state.stats.packs=(state.stats.packs||0)+1;document.dispatchEvent(new CustomEvent('mr:game-stat',{detail:{stat:'packs',amount:1}}));commit();modal('НАБОР ОТКРЫТ',p.name,MRCards.html(p))}
 if(d.prize&&!s.got.includes(d.prize)){const [k,i]=d.prize;if(({W:s.weekGames,I:s.games,N:isOpen("newyear")?s.holiday:0})[k]<+d.goal)return;s.got.push(d.prize);if(i==='3'){const p=give(k==='N'?packs[1][2][0]:pool[k==='W'?1:0]);modal('КАРТА СОБЫТИЯ',p.name,MRCards.html(p))}else state.gems+=(1+Number(i))*50;commit()}
 if(b.dataset.page||b.dataset.go||b.dataset.hub)refreshDesk()
});
if(test){for(const p of pool.slice(0,6))give(p);state.stadiumLevel=5;state.newYearPass={xp:9999,claimed:[]};drawSquad();updateWallet()}
render();save();
})();

