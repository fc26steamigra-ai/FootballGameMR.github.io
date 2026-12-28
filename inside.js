(()=>{
function fallback(img){if(img.matches?.('.face27 img'))img.remove()}
document.addEventListener('error',e=>fallback(e.target),true)
document.querySelectorAll('.face27 img').forEach(i=>{if(i.complete&&!i.naturalWidth)fallback(i)})
function setup(){
for(const page of document.querySelectorAll('.main .page')){
const heads=[...page.querySelectorAll(':scope > .section-head')].filter(h=>h.querySelector('h2'))
if(page.id==="newyear"||heads.length<2||page.querySelector('.jump27'))continue
const nav=document.createElement('nav')
nav.className='jump27'
nav.setAttribute('aria-label','Разделы вкладки')
heads.forEach((h,i)=>{
const b=document.createElement('button')
b.textContent=h.querySelector('h2').textContent.trim()
b.onclick=()=>{h.scrollIntoView({block:'start',behavior:'smooth'});nav.querySelector('.chosen')?.classList.remove('chosen');b.classList.add('chosen')}
nav.append(b)
})
heads[0].before(nav)
}
}
setup()
document.addEventListener('click',e=>{if(e.target.closest('.nav'))queueMicrotask(setup)})
const watch=new MutationObserver(()=>{
const root=document.querySelector('#mrCareerTabContent')
const row=root?.querySelector('.mr-player-row .face27')
if(!row||root.querySelector('.search27'))return
const search=document.createElement('input')
search.type='search';search.placeholder='Поиск по составу и позиции';search.className='search27'
search.oninput=()=>root.querySelectorAll('.mr-player-row:has(.face27)').forEach(r=>r.classList.toggle('filtered27',!r.textContent.toLowerCase().includes(search.value.trim().toLowerCase())))
row.closest('.mr-player-list')?.before(search)
})
watch.observe(document.body,{childList:true,subtree:true})
})()

;(function(){
const page=document.querySelector('#newyear')
const hero=page.querySelector('.newyear-hero'), banner=page.querySelector('.seasonBanner')
if(!hero||!banner)return
const buttons=banner.querySelector('div')
const icons=['🎁','🎯','🎟️','⚽']
buttons.querySelectorAll('button').forEach((b,i)=>b.prepend(icons[i]+' '))
hero.querySelector('small').textContent='НОВЫЙ ГОД   /   21.12.26 — 10.01.27'
hero.querySelector('.newyear-wallet').prepend('🎟️ ')
hero.querySelector('p').hidden=true
hero.querySelector('#backToWinter').textContent='← Зимнее событие'
hero.append(buttons)
buttons.classList.add('winterTabs27')
banner.replaceWith(hero)
page.querySelector('.jump27')?.remove()
page.querySelectorAll('.gift-icon').forEach((el,i)=>el.textContent=i?'🎟️':'🎁')
page.querySelectorAll('.section-head h2').forEach((el,i)=>el.prepend(['🎁 ','🎯 ','🛍️ ','⚽ '][i]||''))
const grid=page.querySelector('#newYearGiftTimeline')
function decorate(){grid.querySelectorAll('.newyear-gift-box:empty').forEach(e=>e.textContent='🎁')}
if(grid){decorate();new MutationObserver(decorate).observe(grid,{childList:true,subtree:true})}
})()
