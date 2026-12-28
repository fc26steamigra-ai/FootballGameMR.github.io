(()=>{
const q=s=>document.querySelector(s)
const pages={
 squad:['Состав','kit','56ffd3','Поле:pitch','Запас:benchList','Резерв:reserveList'],
 match:['Матч-день','winter-stadium','00ffab','Старт:kickoff2d','План:livePlan','История:matchArchive'],
 careerPage:['Карьера','cup','ffcd62'],
 tournaments:['Кубки дня','cup','20e7ff','Турниры:tournamentCards','Сетка:tournamentBracket','Игра:tournamentMatchPanel'],
 newyear:['Полночь 27','holiday','ffd786','Подарки:newYearGiftTimeline','Задачи:newYearWeekly','Пропуск:nyTrack','Игроки:newYearCardsPreview'],
 quests:['Цели клуба','cup','49ee91','Задачи:clubObjectives','Неделя:weekTrack'],
 market:['Трансферы','kit','44cfff','Поиск:marketSearch','Продажа:sellTab','Игроки:marketGrid'],
 store:['Магазин','packs','ffc151','Наборы:icePacks'],
 pass:['Зимний пропуск','aurora','a2f5ff','Этапы:iceTrack','Призы:passRewards'],
 settings:['Мой профиль','kit','b6a2ff','Клуб:clubNameInput','Музыка:musicToggle','Прогресс:exportSave'],
 daily:['Награды дня','holiday','ffba75','Календарь:mrDailyGrid'],
 exchanges:['Обмены','packs','fa8bd8','Награда:rewards','Карты:swaps','Обмен:confirmTrade'],
 development:['Тренировки','kit','97ff63','Жетоны:mrBuyTrainingToken','Игрок:mrUpgradePlayer'],
 stadium:['Домашняя арена','winter-stadium','63daff','Трибуны:buildStand','Арена:mrStadiumUpgrade']
}
const archive=document.createElement('details')
archive.id='matchArchive';q('#match').append(archive)
function history(){
 archive.replaceChildren()
 const head=document.createElement('summary');head.textContent='Последние тренерские матчи';archive.append(head)
 for(const x of state.coachLog||[]){
 const p=document.createElement('p');p.textContent=x.name+'   '+x.score+'   ·   Удары '+x.shots+'   ·   Сейвы '+x.saves;archive.append(p)}
 if(!state.coachLog?.length)archive.append('Здесь появится статистика после финального свистка.')
}
history();document.addEventListener('coach:end',history)
for(const [id,[title,file,tint,...links]] of Object.entries(pages)){
 const page=q('#'+id);if(!page)continue
 page.style.setProperty('--tone','#'+tint)
 page.style.setProperty('--scene','url('+file+(file==='winter-stadium'?'.webp':'.png')+')')
 const banner=document.createElement('div');banner.className='seasonBanner'
 banner.innerHTML='<small>MR FOOTBALL　/　27</small><strong>'+title+'</strong><div></div>'
 for(const link of links){
 const [name,key]=link.split(':');if(!q('#'+key))continue
 const b=document.createElement('button');b.textContent=name
 b.onclick=()=>{const el=q('#'+key);if(!el)return;const d=el.closest('details');if(d)d.open=true;el.style.scrollMarginTop='96px';el.scrollIntoView({block:'start'});if(el.matches('input,select'))el.focus({preventScroll:true})}
 banner.lastChild.append(b)}
 page.prepend(banner)
}
const ny=q('#newyear'),play=q('[data-manual-mode=newyear]')
const bar=document.createElement('div');bar.className='holidayGame';play.before(bar);bar.append(play)
const count=document.createElement('strong');bar.append(count)
function refresh(){
 const used=state.newYearCoach?.day===new Date().toLocaleDateString('sv-SE')?state.newYearCoach.played:0
 const open=WinterCalendar.range('newyear').open
 play.disabled=!open||used>=3
 count.textContent=open?'Сегодня сыграно '+used+' / 3':'Событие недоступно'
}
refresh();setInterval(()=>{if(ny.classList.contains('active'))refresh()},1000)
document.addEventListener('coach:end',refresh)
const pass=q('#nyTrack').closest('.iceBox')
const jump=document.createElement('button');jump.className='primary';jump.textContent='Новогодний пропуск'
jump.onclick=()=>{pass.scrollIntoView({block:'center'})}
bar.append(jump)
ny.append(pass)
const entry=document.createElement('button');entry.className='holidayLink';entry.textContent='Полночь 27  /  Новогоднее событие'
entry.onclick=()=>q('#openNewYear').click()
const nav=document.createElement('button')
nav.className='nav';nav.dataset.page='newyear';nav.innerHTML='<span>'+pages.newyear[0]+'</span>'
nav.onclick=()=>entry.click()
q('.sidebar .nav[data-page=event]').after(nav)
new MutationObserver(()=>nav.classList.toggle('active',ny.classList.contains('active'))).observe(ny,{attributes:true,attributeFilter:['class']})
pass.dataset.season='holiday'
q('#iceLinks').after(entry)
const deals=q('#marketSearch')
const budget=document.createElement('button');budget.className='outline';budget.textContent='По бюджету';budget.setAttribute('aria-pressed','false')
deals.after(budget)
budget.onclick=()=>{window.onlyAffordable=!window.onlyAffordable;budget.setAttribute('aria-pressed',String(window.onlyAffordable));budget.textContent=window.onlyAffordable?'Показать все':'По бюджету';deals.dispatchEvent(new Event('input'))}
const shop=q('#icePacks')
shop.insertAdjacentHTML('beforebegin','<p>В каждом наборе одна карта. Нажми «Состав наборов», чтобы проверить шансы.</p><details id="odds"><summary>Состав наборов</summary></details>')
for(const [name,,list] of window.packCatalog){
 const p=document.createElement('p'),high=list.filter(x=>x.ovr>=80).length
 p.textContent=name+' · '+list.length+' карт · рейтинг 80+ — '+(100*high/Math.max(1,list.length)).toFixed(1)+'%';q('#odds').append(p)}
})();
