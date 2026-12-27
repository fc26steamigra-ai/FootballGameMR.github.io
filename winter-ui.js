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
 menu.innerHTML=groups.map(([label,ids],i)=>`<button type="button" aria-expanded="false" aria-controls="winterMenu${i}" data-navgroup="${i}">${label}</button><div hidden id="winterMenu${i}">${ids.map(id=>`<button data-wpage="${id}">${({career:'Карьера',newyear:'Новый год'})[id]||q('.nav[data-page="'+id+'"] span')?.textContent||id}</button>`).join('')}</div>`).join('');
 document.body.append(menu);
 function close(){for(const b of menu.querySelectorAll('[data-navgroup]')){b.setAttribute('aria-expanded','false');q('#'+b.getAttribute('aria-controls')).hidden=true}}
 menu.onclick=e=>{
  const button=e.target.closest('button');
  if(!button)return;
  if(button.dataset.wpage){
   const id=button.dataset.wpage,nav=q('.nav[data-page="'+id+'"]');
   if(nav)nav.click();else if(id==='newyear')q('#openNewYear')?.click();else navigate(id);
   close();window.scrollTo(0,0);return;
  }
  const expanded=button.getAttribute('aria-expanded')==='true';
  close();if(!expanded){button.setAttribute('aria-expanded','true');q('#'+button.getAttribute('aria-controls')).hidden=false;}
 };
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
 document.addEventListener('click',e=>{if(!menu.contains(e.target))close()});
})();
