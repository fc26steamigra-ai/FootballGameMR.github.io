(()=>{
 const page=document.querySelector('#match');
 const box=document.createElement('section');
 box.className='broadcast';
 box.innerHTML=`<header><div><span>ТАКТИЧЕСКАЯ ТРАНСЛЯЦИЯ</span><strong id="broadcastScore">0 : 0</strong></div><b id="broadcastMinute">До матча</b></header>
 <canvas width="800" height="470" aria-label="Поле и движение игроков"></canvas>
 <p id="broadcastPlay">Начни матч, чтобы увидеть атаки и передачи.</p>
 <button id="quickFull" type="button">Быстро до финального свистка</button>`;
 page.querySelector('.page-title')?.after(box);
 if(!box.isConnected)page.prepend(box);
 const canvas=box.querySelector('canvas'),ctx=canvas.getContext('2d');
 const score=box.querySelector('#broadcastScore'),clock=box.querySelector('#broadcastMinute'),play=box.querySelector('#broadcastPlay'),quick=box.querySelector('#quickFull');
 let from,target,started=0,frame=0,wasActive=false;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const base=(home)=>positionsFor(home?state.formation:'4-3-3').map(([x,y])=>[home?100-y:y,x]);
 function field(){
  ctx.fillStyle='#153e38';ctx.fillRect(0,0,800,470);
  ctx.strokeStyle='#c9f8e988';ctx.lineWidth=2;ctx.strokeRect(22,20,756,430);
  ctx.beginPath();ctx.moveTo(400,20);ctx.lineTo(400,450);ctx.stroke();
  ctx.beginPath();ctx.arc(400,235,60,0,Math.PI*2);ctx.stroke();
  ctx.strokeRect(22,128,100,214);ctx.strokeRect(678,128,100,214);
 }
 function point(pos,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(22+pos[0]*7.56,20+pos[1]*4.3,r,0,Math.PI*2);ctx.fill()}
 function draw(now){
  frame=0;
  if(!page.classList.contains('active')||document.hidden)return;
  const t=reduce.matches?1:Math.min(1,(now-started)/600);
  field();
  const lerp=(a,b)=>a.map((v,i)=>v+(b[i]-v)*t);
  const a=from||target;
  target.home.forEach((v,i)=>point(lerp(a.home[i]||v,v),8,'#75e6ff'));
  target.away.forEach((v,i)=>point(lerp(a.away[i]||v,v),8,'#ffb668'));
  point(lerp(a.ball,target.ball),5,'white');
  if(t<1)frame=requestAnimationFrame(draw);
 }
 function setFrame(x,y){
  from=target;
  const push=(team,sign)=>team.map(([a,b],i)=>i===0?[a,b]:[Math.max(3,Math.min(97,a+(x-50)*.29+sign*3)), Math.max(4,Math.min(96,b+(y-50)*.17))]);
  target={home:push(base(true),1),away:push(base(false),-1),ball:[x,y]};
  started=performance.now();
  if(!frame)frame=requestAnimationFrame(draw);
 }
 window.matchBroadcast=({side,shot,goal,minute})=>{
  const home=side==='home',progress=(minute%4)*9;
  const x=goal?(home?99:1):shot?(home?93:7):(home?42+progress:58-progress);
  const y=goal?50:34+(minute*17)%33;
  play.textContent=(home?'Наш клуб':'Соперник')+' · '+(goal?'Гол!':shot?'Удар по воротам':'Розыгрыш мяча');
  setFrame(x,y);
 };
 function sync(){
  const active=!!match.active;
  score.textContent=(match.home||0)+' : '+(match.away||0);
  clock.textContent=active?(matchPlayback.halftime?'Перерыв':matchPlayback.paused?'Пауза':match.minute+'′'):match._finished?'Матч завершён':'До матча';
  quick.disabled=!active||match._manual;
  if(active!==wasActive)window.dispatchEvent(new CustomEvent('mr:match-audio',{detail:active}));
  if(active&&!wasActive){play.textContent='Матч начался';setFrame(50,50)}
  if(!active&&wasActive)play.textContent='Финальный свисток';
  wasActive=active;

 }
 quick.onclick=()=>{
  if(!match.active)return;
  matchPlayback.finish();
  sync();
 };
 document.addEventListener('click',e=>{if(e.target.closest('#matchStart,#matchPause'))queueMicrotask(sync)},true);
 setFrame(50,50);
 sync();
 const observer=new MutationObserver(()=>{if(page.classList.contains('active'))setFrame(50,50)});
 observer.observe(page,{attributes:true,attributeFilter:['class']});
 setInterval(()=>{if(page.classList.contains('active')||wasActive!==!!match.active)sync()},350);
})();
