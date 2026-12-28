(()=>{
 const page=document.querySelector('#match');
 const root=document.createElement('section');
 root.className='playable desk';
 root.innerHTML=`<header><div><h2>Тренерский матч</h2><p>Выбирай стиль игры и управляй заменами. Команда играет сама.</p></div><button id="kickoff2d" class="primary">Начать тренерский матч</button></header>
 <div id="playableField" hidden>
 <div class="matchHud"><strong id="pitchScore"></strong><span id="pitchClock"></span><button id="coachSpeed">1×</button><button id="pitchPause">Пауза</button></div>
 <canvas width="840" height="500" aria-label="Игровое поле"></canvas>
 <p id="pitchMessage" aria-live="polite"></p>
 <div class="coachControls">
 <div role="group" aria-label="Стиль команды"><button data-coach-plan="defend">Оборона</button><button data-coach-plan="balance" aria-pressed="true">Баланс</button><button data-coach-plan="attack">Атака</button></div>
 <label>Прессинг <select id="coachPress"><option value="0">Средний</option><option value="1">Высокий</option><option value="-1">Низкий</option></select></label>
 <label>Схема <select id="coachFormation"></select></label>
 <label>Кого заменить <select id="coachOff"></select></label><label>Кто выходит <select id="coachBench"></select></label><button id="coachSub">Замена</button>
 </div>
 </div>`;
 page.prepend(root);
 const q=s=>root.querySelector(s),ctx=q('canvas').getContext('2d');
 const W=840,H=500,goal=69;
 let game=null,frame=0,last=0;
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const nearest=(team,target)=>team.reduce((a,b)=>dist(a,target)<dist(b,target)?a:b);
 const running=()=>!!game&&match.active&&match._manual;
 const note=s=>{q('#pitchMessage').textContent=s};
 const field=q('#playableField');
 const clubLineup=()=>state.startingXI.map(playerById);
 const makeTeam=(side,setup)=>positionsFor(side==='home'?(setup.formation||state.formation):'4-3-3').map(([x,y],i)=>{
  const ox=(side==='home'?100-y:y)*W/100,oy=x*H/100;
  const player=side==='home'?(setup.lineup||clubLineup())[i]:null;
  return {x:ox,y:oy,ox,oy,side,i,ovr:player?.ovr||setup.rating||67,name:player?.name||'Игрок '+(i+1),id:player?.id};
 });
 function kickoff(side,time=0){
  for(const p of game.players){p.x=p.ox;p.y=p.oy}
  const owner=nearest(side==='home'?game.home:game.away,{x:W/2,y:H/2});
  owner.x=W/2;owner.y=H/2;
  game.buildSide=side;game.buildSince=game.elapsed;
  game.ball={x:owner.x,y:owner.y,vx:0,vy:0,owner,wait:Math.max(time,1.3),receiver:null};
  
 }
 function move(p,x,y,s,dt){
  const dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy);
  if(d<1)return;
  const f=Math.min(1,s*dt/d);
  p.x=clamp(p.x+dx*f,10,W-10);
  p.y=clamp(p.y+dy*f,10,H-10);
 }
 function fieldDraw(){
  for(let i=0;i<12;i++){ctx.fillStyle=i%2?'#16504a':'#194b45';ctx.fillRect(i*70,0,70,H)}
  ctx.strokeStyle='#c2eee1aa';ctx.lineWidth=2;
  ctx.strokeRect(10,10,W-20,H-20);ctx.strokeRect(10,H/2-105,115,210);ctx.strokeRect(W-125,H/2-105,115,210);
  ctx.strokeRect(1,H/2-goal,9,goal*2);ctx.strokeRect(W-10,H/2-goal,9,goal*2);
  ctx.beginPath();ctx.moveTo(W/2,10);ctx.lineTo(W/2,H-10);ctx.stroke();ctx.beginPath();ctx.arc(W/2,H/2,62,0,Math.PI*2);ctx.stroke();
  for(const p of game.players){
   ctx.fillStyle=p.side==='home'?'#86e7ff':'#ffb478';ctx.beginPath();ctx.arc(p.x,p.y,11,0,Math.PI*2);ctx.fill();
   if(p===game.ball.owner){ctx.strokeStyle='white';ctx.lineWidth=3;ctx.stroke()}
   ctx.font='bold 11px sans-serif';ctx.textAlign='center';ctx.fillStyle='#102438';ctx.fillText(String(p.i+1),p.x,p.y+4);
  }
  ctx.fillStyle='white';ctx.beginPath();ctx.arc(game.ball.x,game.ball.y,5,0,Math.PI*2);ctx.fill();
 }
 function release(owner,x,y,speed,receiver=null){
  const b=game.ball,dx=x-owner.x,dy=y-owner.y,d=Math.hypot(dx,dy)||1;
  b.owner=null;b.receiver=receiver;b.shot=false;b.x=owner.x;b.y=owner.y;b.vx=dx*speed/d;b.vy=dy*speed/d;b.wait=.13;b.last=owner.side;
 }
 function pass(owner,team,rivals){
  const sign=owner.side==='home'?1:-1;
  const value=p=>dist(p,owner)*.72-sign*(p.x-owner.x)*.77-Math.min(125,dist(nearest(rivals,p),p))*.65;
  const target=team.filter(p=>p!==owner).sort((a,b)=>value(a)-value(b))[0];
  const suffix=owner.side==='home'?'Home':'Away';
  match.stats['passes'+suffix]++;
  release(owner,target.x,target.y,430,target);
  note(owner.name+' · пас');
 }
 function shoot(owner){
  const home=owner.side==='home',suffix=home?'Home':'Away';
  const spread=clamp(109-owner.ovr,17,60)+Math.abs(owner.y-H/2)*.14;
  const keeper=(home?game.away:game.home)[0];
  const far=keeper.y<=H/2?1:-1;
  const target=H/2+far*30+(Math.random()-.5)*spread*2;
  match.stats['shots'+suffix]++;
  if(Math.abs(target-H/2)<goal)match.stats['onTarget'+suffix]++;
  release(owner,home?W+12:-12,target,465+owner.ovr*3);
  game.ball.shot=true;
  game.nextShot=game.elapsed+2.6;
  game.ball.scorer=owner.name;
  game.ball.shotPower=owner.ovr;
  note(owner.name+' · удар');
 }
 function update(dt){
  let b=game.ball;
  if(b.owner){
   if(game.buildSide!==b.owner.side){game.buildSide=b.owner.side;game.buildSince=game.elapsed;}
   else if(game.elapsed-game.buildSince>8){
    const losing=b.owner.side,other=losing==='home'?game.away:game.home;
    const intercept=nearest(other.slice(1),b);
    intercept.x=clamp(b.x,26,W-26);intercept.y=clamp(b.y,15,H-15);
    b.owner=intercept;b.wait=1.1;
    game.buildSide=intercept.side;game.buildSince=game.elapsed;
    note(intercept.name+' · перехват после затяжной атаки');
   }
  }
  b.wait=Math.max(0,b.wait-dt);
  const own=b.owner?.side,plan=game.plan==='attack'?1:game.plan==='defend'?-1:0;
  const homePress=Number(q('#coachPress').value);
  const homeChaser=nearest(game.home.slice(1),b);
  const awayChaser=nearest(game.away.slice(1),b);
  for(const player of game.players){
   const home=player.side==='home',sign=home?1:-1;
   const team=home?game.home:game.away,rivals=home?game.away:game.home;
   const chase=home?homeChaser:awayChaser;
   if(player===b.owner){
    const pressure=dist(nearest(rivals,player),player);
    const goalDistance=home?W-player.x:player.x;
    const flank=player.y<H/2?H*.28:H*.72;
    const targetY=pressure<65&&goalDistance>180?flank:H/2+(player.oy-H/2)*.28;
    move(player,home?W-16:16,targetY,88+player.ovr*.49+(home?plan*9:10),dt);
    if(!b.wait&&game.elapsed>=game.nextShot&&goalDistance<(home?155:205)&&Math.abs(player.y-H/2)<135){shoot(player);break;}
    if(!b.wait&&(pressure<34||player.i===0)){pass(player,team,rivals);break;}
   }else if(player.i===0){
    const x=home?35:W-35;
    move(player,x,H/2+clamp((b.y-H/2)*.58,-goal,goal),94+player.ovr*.34,dt);
   }else if(player===chase&&own!==player.side){
    move(player,b.x,b.y,87+player.ovr*.41+(home?homePress*12:7),dt);
    if(b.owner&&!b.wait&&dist(player,b.owner)<16){b.owner=player;b.wait=.9;note(player.name+' · отбор')}
   }else if(player===b.receiver&&!b.owner){
    move(player,b.x,b.y,98+player.ovr*.42,dt);
   }else{
    move(player,player.ox+(b.x-W/2)*.22+(home?plan*45:sign*12),player.oy+(b.y-H/2)*.17,73,dt);
   }
  }
  if(b.owner){b.x=b.owner.x;b.y=b.owner.y}
  else{
   b.x+=b.vx*dt;b.y+=b.vy*dt;
   const friction=Math.pow(b.shot ? .90 : .68,dt);
   b.vx*=friction;b.vy*=friction;
   if(b.x<0||b.x>W||b.y<0||b.y>H){
    const goalScored=(b.x<0||b.x>W)&&Math.abs(b.y-H/2)<goal;
    const home=b.x>W;
    const keeper=(home?game.away:game.home)[0];
    const distance=Math.abs(keeper.y-b.y);
    const saveChance=clamp(.69+(keeper.ovr-(b.shotPower||67))*.007-distance*.008,.14,.83);
    if(goalScored&&b.shot&&keeper.side!==b.last&&Math.random()<saveChance){
     keeper.y=clamp(b.y,H/2-goal,H/2+goal);
     game.ball={x:keeper.x,y:keeper.y,owner:keeper,wait:1.2,vx:0,vy:0,receiver:null};
     match.stats[home?'savesAway':'savesHome']=(match.stats[home?'savesAway':'savesHome']||0)+1;
     matchLog('Сейв · '+keeper.name);note(keeper.name+' отражает удар');
    }else if(goalScored){
     if(home){match.home++;if(!game.setup.onFinish)addStat('goals')}else match.away++;
     matchLog(home?'⚽ ГОЛ! '+(b.scorer||'Наш клуб'):'⚽ Гол соперника');
     note(home?'ГОЛ!':'Гол соперника');
     kickoff(home?'away':'home',.7);
    }else{
     const team=b.last==='home'?game.away:game.home;
     const owner=nearest(team,b);
     owner.x=clamp(b.x,20,W-20);owner.y=clamp(b.y,20,H-20);
     b.owner=owner;b.wait=.6;b.receiver=null;

     note('Мяч вышел из игры');
    }
   }else if(!b.wait){
    const winner=nearest(game.players,b);
    const keeper=winner.i===0&&winner.side!==b.last;
    const reach=keeper&&b.shot?17+winner.ovr*.14:winner===b.receiver?21:b.shot?7:13;
    if(dist(winner,b)<reach){
     b.owner=winner;b.wait=keeper?1.1:.7;
     if(b.receiver===winner)match.stats[winner.side==='home'?'accurateHome':'accurateAway']++;
     b.receiver=null;
     if(keeper&&b.shot){const stat=winner.side==='home'?'savesHome':'savesAway';match.stats[stat]=(match.stats[stat]||0)+1;note('Вратарь отражает удар');}
     b.shot=false;
    }
   }
  }
  game.elapsed+=dt;
  const minute=Math.min(90,Math.floor(game.elapsed*90/100));
  if(minute!==match.minute){match.minute=minute;q('#pitchClock').textContent=minute+'′';if(own)match.stats[own==='home'?'possessionHome':'possessionAway']++}
  const score=match.home+' : '+match.away;
  if(q('#pitchScore').textContent!==score)q('#pitchScore').textContent=score;
  if(game.elapsed>=100){
   cancelAnimationFrame(frame);frame=0;
   match._manual=false;
   root.classList.remove('in-play');
   q('#pitchPause').disabled=true;
   const result={home:match.home,away:match.away,stats:match.stats,log:[...match.log].reverse()};
   if(game.setup.onFinish){
    match=game.previous;
    navigate(game.setup.returnPage||'home');
    game.setup.onFinish(result);
   }else finishMatch();
   const st=result.stats;
   state.coachLog=[{name:game.setup.label||'Клуб',score:result.home+' : '+result.away,shots:st.shotsHome+' : '+st.shotsAway,saves:(st.savesHome||0)+' : '+(st.savesAway||0)},...(state.coachLog||[])].slice(0,12);
   save();document.dispatchEvent(new Event('coach:end'));
   q('#kickoff2d').disabled=false;
   note('Матч окончен. Удары '+result.stats.shotsHome+' : '+result.stats.shotsAway+' · Пасы '+result.stats.passesHome+' : '+result.stats.passesAway+' · Сейвы '+(result.stats.savesHome||0)+' : '+(result.stats.savesAway||0)+'.');
  }
 }
 function loop(now){
  frame=0;
  if(!running())return;
  const dt=Math.min(.04,(now-last)/1000);
  last=now;
  if(!game.paused&&page.classList.contains('active')&&!document.hidden){for(let i=0;i<game.speed&&running();i++)update(dt);}
  fieldDraw();
  if(running()&&!game.paused&&!document.hidden&&page.classList.contains('active'))frame=requestAnimationFrame(loop);
 }
 function wake(){if(running()&&!frame&&page.classList.contains('active')&&!document.hidden){last=performance.now();frame=requestAnimationFrame(loop)}}
 function start(setup={}){
  if(match.active){toast('Заверши текущий матч.');return;}
  const previous=match;
  if(setup.onFinish){
   match={active:true,_manual:true,minute:0,home:0,away:0,log:[],stats:{passesHome:0,passesAway:0,accurateHome:0,accurateAway:0,shotsHome:0,shotsAway:0,onTargetHome:0,onTargetAway:0,possessionHome:0,possessionAway:0}};
   navigate('match');
  }else if(!matchPlayback.beginManual())return;
  const home=makeTeam('home',setup),away=makeTeam('away',setup);
  q("#coachSpeed").textContent="1×";game={speed:1,previous,setup,home,away,players:[...home,...away],elapsed:0,nextShot:2,paused:false,plan:'balance',subs:0,used:new Set()};
  kickoff(Math.random()<.5?'home':'away');
  for(const b of root.querySelectorAll('[data-coach-plan]'))b.setAttribute('aria-pressed',String(b.dataset.coachPlan==='balance'));
  q('#coachPress').value='0';
  q('#coachFormation').replaceChildren(...Array.from(document.querySelector('#formation').options,o=>new Option(o.text,o.value)));
  q('#coachFormation').value=setup.formation||state.formation;
  refreshSubs();
  field.hidden=false;root.classList.add('in-play');
  q('#kickoff2d').disabled=true;
  q('#pitchPause').disabled=false;q('#pitchPause').textContent='Пауза';q('#pitchClock').textContent='0′';
  q('#pitchScore').textContent='0 : 0';note(setup.label?'Соперник · '+setup.label:'Матч начался');
  wake();
 }
 q('#coachSpeed').onclick=e=>{if(!running())return;game.speed=game.speed===4?1:game.speed*2;e.target.textContent=game.speed+'×'};
 window.startCoachMatch=start;
 q('#kickoff2d').onclick=()=>start();
 q('#pitchPause').onclick=()=>{if(!running())return;game.paused=!game.paused;q('#pitchPause').textContent=game.paused?'Продолжить':'Пауза';wake()};
 for(const b of root.querySelectorAll('[data-coach-plan]'))b.onclick=()=>{
  if(!running())return;
  game.plan=b.dataset.coachPlan;
  for(const other of root.querySelectorAll('[data-coach-plan]'))other.setAttribute('aria-pressed',String(other===b));
  note('Тактика · '+b.textContent);
 };
 q('#coachFormation').onchange=e=>{
  if(!running())return;
  positionsFor(e.target.value).forEach(([x,y],i)=>{game.home[i].ox=(100-y)*W/100;game.home[i].oy=x*H/100});
  note('Схема · '+e.target.value);
 };
 function bench(){return (game.setup.bench||state.bench.map(playerById)).filter(p=>p&&!game.used.has(p.id)&&!game.home.some(x=>x.id===p.id))}
 function refreshSubs(){
  q('#coachOff').replaceChildren(...game.home.map(p=>new Option(p.name,p.i)));
  q('#coachBench').replaceChildren(...bench().map(p=>new Option(p.name,p.id)));
  q('#coachSub').disabled=game.subs>=5||!bench().length;
 }
 q('#coachSub').onclick=()=>{
  if(!running()||game.subs>=5)return;
  const incoming=bench().find(p=>p.id===q('#coachBench').value),slot=game.home[Number(q('#coachOff').value)];
  if(!incoming||!slot)return;
  const out=slot.name;
  game.used.add(incoming.id);game.subs++;
  Object.assign(slot,{name:incoming.name,ovr:incoming.ovr,id:incoming.id});
  if(!game.setup.onFinish)match.subs=game.subs;
  matchLog('Замена: '+incoming.name+' вместо '+out);note(incoming.name+' вместо '+out);refreshSubs();
 };
 document.addEventListener('visibilitychange',wake);
 new MutationObserver(wake).observe(page,{attributes:true,attributeFilter:['class']});
})();
