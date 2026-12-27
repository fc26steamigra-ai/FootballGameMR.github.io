(()=>{
'use strict';
const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],esc=escapeHTML,config=window.MR_GAME_CONFIG,settings=config.frontOffice||{},credits=config.clubCredits||{};
const squad=()=>state.startingXI.map(playerById).filter(Boolean);
const ranks=['Любители','Регион','Профи','Мастера','Чемпионы'];
function chemistry(){
 const a=squad();return Math.round(a.reduce((n,p)=>n+Math.min(3,a.filter(x=>x!==p&&((x.club&&p.club===x.club)||(x.nation&&x.nation===p.nation)||(x.league&&x.league===p.league))).length),0)*100/33)
}
function init(){
 state.clubCredits??=0;state.proSeason??={games:0,points:0,wins:0,best:0};state.savedTeams??={};
}
init();
window.mrChemistry=chemistry;
q('#home').insertAdjacentHTML('afterbegin','<section id="proHome"></section>');
q('#squad .page-title').insertAdjacentHTML('afterend','<section id="proTeam" class="proBar"></section>');
q('#settings').insertAdjacentHTML('beforeend','<div class="proBar"><button id="liteMode"></button><button id="fxSound"></button><button id="goFull">На весь экран</button></div>');
function preferences(){
 document.body.classList.toggle('mrLite',!!state.liteMode);
 q('#liteMode').textContent='Лёгкая графика · '+(state.liteMode?'вкл':'выкл');
 q('#fxSound').textContent='Звук паков · '+(state.packAudio?'вкл':'выкл')
}
preferences();
q('#liteMode').onclick=()=>{state.liteMode=!state.liteMode;preferences();save()};
q('#fxSound').onclick=()=>{state.packAudio=!state.packAudio;preferences();save();tone(520)};
q('#goFull').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('Браузер не поддерживает полноэкранный режим')}};
function dashboard(){
 init();const best=state.players.reduce((top,p)=>!top||p.ovr>top.ovr?p:top,null),a=state.proSeason;
 const links=chemistry(),division=Math.min(4,Math.floor(a.points/6));
 const earned=[a.wins>=1,state.players.length>=25,links>=75,a.best>=18||a.points>=18].filter(Boolean).length;
 q('#proHome').innerHTML=`<div class="proIntro"><small>MR • CLUB &nbsp; / &nbsp; СЕЗОН ${Math.floor(a.games/10)+1}</small><h2>${esc(settings.title||'Моя команда')}</h2><p>${ranks[division]} · ${a.points} очк. · ${a.games%10}/10 матчей</p><progress value="${a.games%10}" max="10"></progress><p>Связи ${links}% &nbsp; / &nbsp; ${esc(credits.name||'Медали')} · ${state.clubCredits}</p><div class="proActions"><button data-hub="match">Играть →</button><button data-lab>Коллекция · ${state.players.length}</button><button data-badges>Достижения · ${earned}/4</button></div></div><button class="proStar" data-lab aria-label="Лидер команды">${best?MRCards.html(best):''}</button>`;
 q('#proTeam').innerHTML=`<b>Сыгранность ${links}% · +${Math.floor(links/45)} OVR</b><button data-hub="development">Развитие →</button><select aria-label="Номер состава" id="teamSlot">${[1,2,3].map(i=>'<option value="'+i+'" '+(state.teamSlot===i?'selected':'')+'>Состав '+i+(state.savedTeams[i]?' •':'')+'</option>').join('')}</select><button data-team="save">Запомнить</button><button data-team="load">Выбрать</button>`;
 q('#teamSlot').onchange=e=>state.teamSlot=+e.target.value;
 const ready=all('#quests .claim:not(:disabled)').length;q('.nav[data-page="quests"]')?.classList.toggle('hasGift',ready>0)
}
if(/^#[a-f0-9]{6}$/i.test(settings.tint))document.documentElement.style.setProperty('--pro',settings.tint);
const draw=drawSquad;
const pitch=q('#pitch');
let selectedSlot=null, move=null, blockClick=false;
pitch.insertAdjacentHTML('beforebegin','<div class="lineup-controls"><p id="lineupHint" aria-live="polite"></p><button id="lineupBench" type="button" disabled>Замена из запаса</button></div>');
function updateLineupSelection(){
 const player=selectedSlot===null?null:playerById(state.startingXI[selectedSlot]);
 q('#lineupHint').textContent=player?player.name+' выбран. Коснись второй карточки для обмена.':'Коснись двух карточек или перетащи игрока.';
 q('#lineupBench').disabled=!player||match.active;
 all('#pitch [data-slot]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.slot)===selectedSlot)));
}
function swapSlots(first,second){
 if(match.active||first===second||!state.startingXI[first]||!state.startingXI[second])return;
 const players=state.startingXI;
 [players[first],players[second]]=[players[second],players[first]];
 selectedSlot=null;
 save();
 drawSquad();
}
drawSquad=function(){
 draw();
 dashboard();
 all('#pitch .player').forEach((el,i)=>{
  const p=playerById(state.startingXI[i]);
  if(!p)return;
  el.dataset.slot=i;
  el.dataset.pos=p.pos;
  el.setAttribute('aria-label',p.name+' · '+p.pos+' · '+p.ovr);
  el.innerHTML=MRCards.html(p);
  el.classList.toggle('weary',!!p.hurt||p.tired>=70);
  el.draggable=false;
 });
 updateLineupSelection();
};
drawSquad();
q('#lineupBench').onclick=()=>{
 if(selectedSlot===null||match.active)return;
 const i=selectedSlot;
 selectedSlot=null;
 updateLineupSelection();
 selectSquadPlayer(i);
};
pitch.addEventListener('pointerdown',e=>{
 const el=e.target.closest('[data-slot]');
 if(!el||e.button!==0||match.active||move)return;
 el.setPointerCapture(e.pointerId);
 move={el,x:e.clientX,y:e.clientY,id:e.pointerId};
});
pitch.addEventListener('pointermove',e=>{
 if(!move||move.id!==e.pointerId)return;
 const {el,x,y}=move;
 if(Math.hypot(e.clientX-x,e.clientY-y)<8&&!move.drag)return;
 move.drag=true;
 el.style.translate=(e.clientX-x)+'px '+(e.clientY-y)+'px';
 el.style.zIndex=12;
});
function drop(e){
 if(!move||move.id!==e.pointerId)return;
 const {el,drag}=move;
 move=null;
 el.style.translate='';
 el.style.zIndex='';
 if(!drag||e.type!=='pointerup')return;
 blockClick=true;
 setTimeout(()=>blockClick=false,250);
 const dest=document.elementsFromPoint(e.clientX,e.clientY).map(x=>x.closest('#pitch [data-slot]')).find(x=>x&&x!==el);
 if(dest)swapSlots(+el.dataset.slot,+dest.dataset.slot);
}
for(const t of ['pointerup','pointercancel','lostpointercapture'])pitch.addEventListener(t,drop);
pitch.addEventListener('click',e=>{
 const el=e.target.closest('[data-slot]');
 if(!el)return;
 e.stopImmediatePropagation();
 if(blockClick||match.active)return;
 const slot=+el.dataset.slot;
 if(selectedSlot!==null&&selectedSlot!==slot){swapSlots(selectedSlot,slot);return;}
 selectedSlot=selectedSlot===slot?null:slot;
 updateLineupSelection();
},true);
const stats=p=>p.pos==='GK'?['DIV','HAN','KIC','REF','SPD','POS']:['PAC','SHO','PAS','DRI','DEF','PHY'];
function lab(first,second){
 let list=state.players.slice().sort((a,b)=>b.ovr-a.ovr);const a=playerById(first)||list[0],b=playerById(second)||list.find(x=>x!==a)||a;if(!a)return;
 const picker=(id,p)=>`<select aria-label="Футболист" id="${id}">${list.map(x=>'<option value="'+esc(x.id)+'" '+(p===x?'selected':'')+'>'+x.ovr+' · '+esc(x.name)+'</option>').join('')}</select>`;
 const keys=stats(a),val=(p,k)=>p.stats?.[k]??p.ovr;
 modal('КОЛЛЕКЦИЯ','Выбери двух игроков. Тренировка первого стоит 1 медаль.',`<div class="proCompare"><div>${picker('compareA',a)}${MRCards.html(a)}</div><div>${picker('compareB',b)}${MRCards.html(b)}</div></div><div class="proBar">${keys.map(k=>'<button data-drill="'+k+'" '+(val(a,k)>=99?'disabled':'')+'>'+k+' '+val(a,k)+(stats(b).includes(k)?' / '+val(b,k):'')+' ↑</button>').join('')}</div><p>Форма ${a.form||0} · Усталость ${a.tired||0}% · ${a.hurt?'Травма на '+a.hurt+' матч(а)':'Здоров'} · ${state.clubCredits} ♦</p><p>Специализация · ${keys.reduce((m,k)=>val(a,k)>val(a,m)?k:m)} · до +1 OVR ещё ${6-(a.drills||0)%6} тренировок</p>`);
 q('#compareA').onchange=q('#compareB').onchange=()=>lab(q('#compareA').value,q('#compareB').value)
}
document.addEventListener('click',e=>{
 let b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-lab')){navigate('development');lab()}
 if(b.dataset.hub)navigate(b.dataset.hub);
 if(b.hasAttribute('data-badges')){
 const a=state.proSeason;
 modal('ЗАЛ СЛАВЫ','10 обычных матчей за сезон · победа 3 очка, ничья 1. Лучший результат: '+Math.max(a.best,a.points),[[a.wins,1,'Первая победа'],[state.players.length,25,'Коллекционер'],[chemistry(),75,'Сыгранность'],[Math.max(a.best,a.points),18,'Мастер сезона']].map(([n,m,t])=>'<p>'+(n>=m?'★':'☆')+' '+t+' · '+Math.min(m,n)+'/'+m+'</p>').join(''))}
 if(b.dataset.drill){
 const a=playerById(q('#compareA').value),id=q('#compareB').value,k=b.dataset.drill;if(state.clubCredits<1)return toast('Сыграй матч, чтобы заработать медали');
 a.stats??={};if((a.stats[k]??a.ovr)>=99)return;state.clubCredits--;a.stats[k]=(a.stats[k]??a.ovr)+1;a.drills=(a.drills||0)+1;
 if(a.drills%6===0)a.ovr=Math.min(99,a.ovr+1);save();drawSquad();lab(a.id,id);q('.proCompare .proCard').classList.add('leveled')
 }
 if(b.dataset.team){
 if(match.active)return toast('Дождись завершения матча');let k=+q('#teamSlot').value;
 if(b.dataset.team==='save')state.savedTeams[k]={formation:state.formation,xi:[...state.startingXI],bench:[...state.bench]};
 else{const team=state.savedTeams[k];if(!team||!team.xi.every(id=>state.players.some(p=>p.id===id)))return toast('Состав пуст или игрок ушёл из клуба');
 state.formation=team.formation;state.startingXI=[...team.xi];state.bench=team.bench.filter(id=>state.players.some(p=>p.id===id));state.reserve=state.players.map(p=>p.id).filter(id=>!state.startingXI.includes(id)&&!state.bench.includes(id));q('#formation').value=state.formation}
 save();drawSquad();toast(b.dataset.team==='save'?'Состав сохранён':'Состав загружен')
 }
});
const finish=finishMatch;
finishMatch=function(){
 const active=match.active&&!match._finished,normal=match.mode!=='event'&&!match.tournament;finish();
 if(!active||!match._finished||!normal)return;init();let a=state.proSeason,w=match.home>match.away,tie=match.home===match.away;
 a.games++;a.wins+=+w;a.points+=w?3:tie?1:0;state.clubCredits+=Math.max(0,Number(credits.rate??3)||0);
 if(!(a.games%10)){a.best=Math.max(a.best,a.points);state.coins+=a.points*1000;a.points=0}
 for(let p of state.players){let on=state.startingXI.includes(p.id);p.tired=Math.max(0,Math.min(100,(p.tired||0)+(on?12:-32)));p.form=on?Math.max(-2,Math.min(2,(p.form||0)+(w?1:tie?0:-1))):0;p.hurt=p.hurt?Math.max(0,p.hurt-1):on&&p.tired>70&&Math.random()<.08?2:0}
 window.recordGame?.(w,tie);save();drawSquad();renderMarket()
};
let ctx;
function tone(freq){if(!state.packAudio||!window.AudioContext)return;try{ctx??=new AudioContext();ctx.resume();let o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=freq;g.gain.setValueAtTime(.055,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.38);o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+.4)}catch{}}
let timer;
const show=modal;
modal=function(title,txt,extra){
 clearInterval(timer);q('#modal').classList.remove('unpack');q('#revealStage')?.remove();show(title,txt,extra);
 const card=q('#modalExtra .proCard');if(!card||!/НАБОР|ПАК|ПОДАРОК/i.test(title)||state.liteMode||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const d=card.dataset,steps=['MR • 27',d.nation,d.position,d.club];let i=0;
 const stage=document.createElement('button');stage.id='revealStage';q('#modalExtra').before(stage);q('#modal').classList.add('unpack');
 function next(){if(!q('#modal').classList.contains('show')||i===steps.length){clearInterval(timer);stage.remove();q('#modal').classList.remove('unpack');card.classList.add('leveled');if(q('#modal').classList.contains('show'))tone(+d.rating>=85?990:660);return}stage.textContent=steps[i];tone(245*1.25**i++);}
 stage.onclick=()=>{i=steps.length;next()};next();timer=setInterval(next,620)
};

let swipe;
document.addEventListener('touchstart',e=>{swipe=e.touches.length===1&&!e.target.closest('button,input,select,nav,.modal-bg,.pitch,.mr-career-panel')&&e.target.closest('#home,#market,#store')?e.touches[0]:null},{passive:true});
document.addEventListener('touchend',e=>{if(!swipe)return;const p=e.changedTouches[0],dx=p.clientX-swipe.clientX,dy=p.clientY-swipe.clientY;swipe=null;if(Math.abs(dx)>95&&Math.abs(dy)<40){const pages=['home','market','store'],idx=pages.indexOf(q('.page.active')?.id);if(idx>=0)navigate(pages[(idx+(dx<0?1:2))%3])}},{passive:true});
if(location.protocol==='https:'&&'serviceWorker' in navigator&&window===top)navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
(function(){const y=new Date().getFullYear(),today=new Date(),start=new Date(y,11,21),end=new Date(y+1,0,9),active=today>=start&&today<end;const p=document.querySelector('#newyear');if(p){p.dataset.active=active?'true':'false';p.insertAdjacentHTML('afterbegin',`<div class="holidayIntro"><small>21 ДЕКАБРЯ — 10 ЯНВАРЯ</small><h2>НОВОГОДНИЙ ФУТБОЛЬНЫЙ ФЕСТИВАЛЬ</h2><p>Открывай праздничные паки, выполняй задания и собирай игроков.</p></div>`)}const pass=document.querySelector('#pass');if(pass)pass.insertAdjacentHTML('afterbegin','<div class="holidayIntro winter"><small>ЗИМНИЙ СЕЗОН</small><h2>ПУТЬ К ЛЕГЕНДЕ</h2><p>Играй матчи и забирай награды зимнего пути.</p></div>');})();
(function(){const p=document.querySelector('#settings');if(!p)return;const box=document.createElement('section');box.className='proBar';box.innerHTML='<label>Загрузить сохранение <input id="loadTestSave" type="file" accept=".json"></label>';p.append(box);box.querySelector('input').onchange=async e=>{try{const v=JSON.parse(await e.target.files[0].text());if(!Array.isArray(v.players)||!Array.isArray(v.startingXI))throw Error();localStorage.setItem('fcuc_winter_save_v2',JSON.stringify(v));location.reload()}catch{alert('Файл сохранения не подходит')}}})();
