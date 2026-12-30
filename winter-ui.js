(()=>{
 const q=s=>document.querySelector(s);
 const home=q('#home'),intro=q('#proHome');
 if(intro){
  const hero=document.createElement('header');
  hero.className='winterHero';
  hero.innerHTML='<div><small>MR FOOTBALL 27</small><h1>Зимний сезон</h1><p>Собери состав. Выведи клуб на поле.</p><button class="primary" data-hub="match">К матчу</button><button class="outline" data-hub="event">К событиям</button></div><i aria-hidden="true"></i>';
  home.prepend(hero);
 }
 const calendars=[];
 for(const page of ['home','event','newyear','pass']){
  const host=q('#'+page);
  if(!host)continue;
  const row=document.createElement('div');
  row.className='winterCalendar';
  row.innerHTML=['winter','newyear'].map((id,i)=>`<article data-calendar="${id}"><b>${i?'Новый год':'Зимнее событие'}</b><span></span></article>`).join('');
  (page==='home'&&q('.winterHero'))?q('.winterHero').after(row):host.prepend(row);
  calendars.push(...row.children);
 }
 function dates(){
  const now=new Date();
  for(const item of calendars){
   const {start,end,open}=WinterCalendar.range(item.dataset.calendar,now);
   const target=now<start?start:end;
   const secs=Math.max(0,Math.ceil((target-now)/1000));
   const left=[Math.floor(secs/86400)+' д',Math.floor(secs/3600)%24+' ч',Math.floor(secs/60)%60+' м',secs%60+' с'].join(' ');
   item.querySelector('span').textContent=location.search==='?test'?'Тестовый режим':now<start?'До открытия '+left:open?'До конца '+left:'Завершено';
   item.classList.toggle('ended',!open);
  }
 }
 dates();setInterval(()=>{if(!document.hidden)dates()},1000);
 const profile=document.createElement('section');
 profile.className='iceBox winterProfile';
 profile.innerHTML='<small>КЛУБ</small><h2>Профиль команды</h2><dl></dl>';
 q('#settings').prepend(profile);
 function profileStats(){
  const stats=state.stats||{},season=state.proSeason||{};
  const values=[['Состав',state.players.length],['Матчи',Number(stats.matches)||0],['Победы',Number(stats.wins)||0],['Голы',Number(stats.goals)||0],['Сезонные очки',Number(season.points)||0]];
  profile.querySelector('dl').innerHTML=values.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('');
 }
 profileStats();
 new MutationObserver(()=>{if(q('#settings.active'))profileStats()}).observe(q('#settings'),{attributes:true,attributeFilter:['class']});
 const side=q('.sidebar'), bar=document.createElement('div');
 const narrow=matchMedia('(max-width:639px)'),mobile=matchMedia('(max-width:1024px)');
 side.id='clubNavigation';
 bar.id='bar42';
 bar.innerHTML='<button aria-controls="clubNavigation" aria-expanded="false">Меню</button><button>Назад</button><button>Главная</button>';
 const shade=document.createElement('div');shade.id='shade42';
 document.body.prepend(bar,shade);
 const [toggle,back,homeButton]=bar.children;
 function open(show){
   document.body.classList.toggle('drawer42',show);
   toggle.setAttribute('aria-expanded',String(show));
   toggle.textContent=show?'Закрыть':'Меню';
   if(show)side.querySelector('.nav.active')?.scrollIntoView({block:'nearest'});
 }
 toggle.onclick=()=>open(!document.body.classList.contains('drawer42'));
 shade.onclick=()=>open(false);
 side.addEventListener('click',e=>{if(e.target.closest('.nav'))open(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')open(false)});
 narrow.addEventListener('change',()=>open(false));
 let current='home',trail=[],returning=false;
 const active=()=>q('.page.active')?.id.replace('careerPage','career');
 function update(){
   const next=active();
   if(!next||next===current)return;
   if(!returning)trail.push(current);
   returning=false;current=next;
   if(next==='home')trail=[];
   if(mobile.matches){open(false);window.scrollTo(0,0)}
 }
 const observer=new MutationObserver(update);
 document.querySelectorAll('main .page').forEach(page=>observer.observe(page,{attributes:true,attributeFilter:['class']}));
 observer.observe(q('main'),{childList:true});
 function go(id){
   open(false);
   const target=Array.from(side.querySelectorAll('.nav')).find(b=>b.dataset.page===id);
   (target||side.querySelector('[data-page=home]')).click();
   update();returning=false;window.scrollTo(0,0);
 }
 homeButton.onclick=()=>go('home');
 back.onclick=()=>{
   if(document.body.classList.contains('drawer42'))return open(false);
   if(q('#careerPage.active .mr-career-tabs .active:not([data-career-tab=hub])')){
    q('#careerPage .mr-career-tabs [data-career-tab=hub]')?.click();window.scrollTo(0,0);return;
   }
   returning=true;go(trail.pop()||'home');
 };
})();
