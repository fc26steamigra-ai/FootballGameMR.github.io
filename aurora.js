(()=>{
 const q=s=>document.querySelector(s),home=q('#home'),event=q('#event');
 const hub=document.createElement('div');
 hub.id='aurora';
 hub.innerHTML=`<div class="campaign"><strong>MR FOOTBALL 27</strong><h2>ЗИМНИЙ<br>СЕЗОН</h2><button data-route="event">ЗИМНИЕ НАГРАДЫ</button></div>
 <div class="modes"><button data-route="career"><small>РПЛ + ФНЛ · 26/27</small>КАРЬЕРА</button><button data-route="squad">МОЙ КЛУБ<small id="teamPowerLabel"></small></button><button data-route="match">ИГРАТЬ<svg viewBox="0 0 40 40"><path fill="currentColor" d="M10 5L35 20 10 35Z"/></svg></button></div>
 <div class="shortcuts">${[['quests','Задания'],['tournaments','Турниры'],['market','Трансферы'],['exchanges','Обмен'],['settings','Настройки'],['store','Магазин']].map(([id,t])=>'<button data-route="'+id+'">'+t+'</button>').join('')}</div>`;
 home.prepend(hub);
 hub.onclick=e=>{const id=e.target.closest('button')?.dataset.route;if(id){q('.nav[data-page="'+id+'"]')?.click();window.scrollTo(0,0)}};
 const sync=()=>q('#teamPowerLabel').textContent='ОБЩ '+q('#homeOVR').textContent;
 sync();new MutationObserver(sync).observe(q('#homeOVR'),{childList:true,subtree:true,characterData:true});
 for(const b of document.querySelectorAll('.sidebar .nav'))if(b.querySelector('span'))for(const n of [...b.childNodes])if(n.nodeType===3)n.remove();
 const panel=q('.event-match-panel');
 panel.querySelector('p').textContent='За победу — 15 000 монет, 3 жетона и 3 зимних самоцвета.';
 const tabs=document.createElement('div');tabs.id='iceLinks';
 for(const [name,selector] of [['Матч','.event-match-panel'],['Награды','#eventPathRewards'],['Задания','#dailyQuests'],['Рынок','#eventPlayerMarket']]){
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>q(selector).scrollIntoView({block:'start'});tabs.append(b)}
 event.prepend(q('#event .winterCalendar'),tabs,panel);
})();
