(()=>{
 const q=s=>document.querySelector(s);
 const groups=[
  ['Клуб',['home','squad','development','stadium','settings']],
  ['Играть',['match','career','tournaments']],
  ['Сезон',['event','pass','newyear','quests','daily']],
  ['Рынок',['market','store','exchanges']]
 ];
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
 const menu=document.createElement('nav');
 menu.className='winterNav';
 menu.setAttribute('aria-label','Разделы');
 menu.innerHTML='<button data-back41>Назад</button><button data-wpage="home">Главная</button><button data-open41>Все разделы</button>';
 const drawer=document.createElement('dialog');
 drawer.id='routes41';
 drawer.innerHTML='<button data-close41>Закрыть</button>'+groups.map(([label,ids])=>'<h3>'+label+'</h3><div>'+ids.map(id=>'<button data-wpage="'+id+'">'+(q('.nav[data-page="'+id+'"] span')?.textContent||({career:'Карьера',newyear:'Новый год'})[id]||id)+'</button>').join('')+'</div>').join('');
 document.body.append(menu,drawer);
 let current='home',trail=[],returning=false;
 new MutationObserver(()=>{
  const next=q('.page.active')?.id?.replace('careerPage','career');
  if(!next||next===current)return;
  if(!returning)trail.push(current);
  returning=false;current=next;
  if(next==='home')trail=[];
  if(matchMedia('(max-width:1024px)').matches){close();window.scrollTo(0,0)}
 }).observe(q('main'),{subtree:true,attributes:true,attributeFilter:['class']});
 function close(){if(drawer.open)drawer.close()}
 drawer.onclick=menu.onclick=e=>{
  const button=e.target.closest('button');
  if(!button){if(e.target===drawer)close();return}
  if(button.hasAttribute('data-open41')){drawer.showModal();return}
  close();
  if(button.hasAttribute('data-close41'))return;
  let id=button.dataset.wpage;
  if(button.hasAttribute('data-back41')){
   if(q('#careerPage.active')&&q('.mr-career-tabs .active:not([data-career-tab=hub])')){q('[data-career-tab=hub]')?.click();window.scrollTo(0,0);return}
   id=trail.pop()||'home';returning=id!==current;
  }
  const link=q('.nav[data-page="'+id+'"]');
  if(link)link.click();else if(id==='newyear')q('#openNewYear')?.click();else navigate(id);
  window.scrollTo(0,0);
 };
})();
