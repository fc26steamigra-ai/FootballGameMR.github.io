(()=>{
'use strict'
const q=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';'),day=()=>new Date().toLocaleDateString('sv-SE')
const U=()=>state.ultimate??={claims:{},wins:0,played:0,items:[0,0,0],cup:0}
const panel=(where,id)=>{let el=document.createElement('section');el.id=id;el.className='u27';where.after(el);return el}
const btn=(a,t,off=false)=>'<button data-u="'+a+'" '+(off?'disabled':'')+'>'+t+'</button>'
const sound=()=>!q('input[name=muted]')?.checked&&U().sound
let ac
function cue(crowd=false){
 if(!sound()||!window.AudioContext)return
 ac??=new AudioContext()
 const v=ac.createGain(),now=ac.currentTime
 v.connect(ac.destination);v.gain.setValueAtTime(.055,now);v.gain.exponentialRampToValueAtTime(.0001,now+(crowd?2:.12))
 if(crowd){const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);let r=0;for(let i=0;i<d.length;i++)d[i]=r=.86*r+.14*(Math.random()*2-1);let n=ac.createBufferSource();n.buffer=b;n.connect(v);n.start()}
 else{let o=ac.createOscillator();o.frequency.value=740;o.connect(v);o.start();o.stop(now+.12)}
}
const live=panel(q('#playableField'),'liveReport')
let scorers=[],tape=[],clips=[],heat=[],xg=[],next=0,timer
function snap(g){return [...g.players,g.ball].map(p=>[Math.round(p.x),Math.round(p.y)])}
const chemistry=()=>window.mrChemistry()
function report(){
 const m=U().report;if(!m)return
 live.innerHTML='<small>АНАЛИТИКА  /  ПОСЛЕДНИЙ МАТЧ</small><h3>'+esc(m.label)+'　'+esc(m.score)+'</h3><b>xG　'+m.xg.join('　/　')+'</b><p>Оценка по углу и дистанции удара · карта движения нашей команды</p><canvas width="840" height="500"></canvas><div>'+btn('heat','Карта')+m.clips.map((c,i)=>btn('clip'+i,c.minute+'′ · '+esc(c.name))).join('')+'</div>'
 draw(m)
}
function draw(m,frame){
 const c=live.querySelector('canvas').getContext('2d')
 c.fillStyle='#094b4b';c.fillRect(0,0,840,500)
 if(!frame){let top=Math.max(1,...m.heat);m.heat.forEach((v,i)=>{if(!v)return;const x=i%14*60+30,y=Math.floor(i/14)*50+25,g=c.createRadialGradient(x,y,0,x,y,76);g.addColorStop(0,'rgba(255,182,32,'+Math.sqrt(v/top)+')');g.addColorStop(1,'#ff401000');c.fillStyle=g;c.fillRect(x-76,y-76,152,152)})}
 c.strokeStyle='#c2ffdf';c.lineWidth=2;c.strokeRect(2,2,836,496);c.strokeRect(0,125,124,250);c.strokeRect(716,125,124,250);c.strokeRect(420,0,1,500);c.beginPath();c.arc(420,250,65,0,7);c.stroke()
 frame?.forEach(([x,y],i)=>{c.fillStyle=i===22?'white':i<11?'#32cfff':'#ff603e';c.beginPath();c.arc(x,y,i===22?6:11,0,7);c.fill();c.stroke()})
}
window.live27={
 start(g){clearInterval(timer);next=0;scorers=[];tape=[];clips=[];heat=Array(140).fill(0);xg=[0,0];live.innerHTML='<b>xG　0 / 0</b>';if(!g.setup.onFinish)g.home.forEach(p=>p.ovr+=Math.floor(chemistry()/45))},
 shot(p,h){let dx=h?840-p.x:p.x,dy=p.y-250;xg[h?0:1]+=Math.min(.88,.9*Math.exp(-Math.hypot(dx,dy)/128)*dx/Math.max(1,Math.hypot(dx,dy)));live.firstChild.textContent='xG　'+xg.map(x=>x.toFixed(2)).join(' / ')},
 tick(g){if(g.elapsed<next)return;next=g.elapsed+.1;tape.push(snap(g));if(tape.length>36)tape.shift();g.home.forEach(p=>heat[Math.max(0,Math.min(139,Math.floor(p.x/60)+14*Math.floor(p.y/50)))]++)},
 goal(g,h){if(h)scorers.push(g.ball.scorer);clips.push({name:h?g.ball.scorer||'Клуб':'Соперник',minute:Math.ceil(.9*g.elapsed),frames:[...tape,snap(g)]});tape=[];cue(true)
 if(sound()&&window.speechSynthesis){const a=new SpeechSynthesisUtterance(h?'Гол! Отличный удар!':'Соперник забивает.');a.lang='ru-RU';speechSynthesis.speak(a)}},
 end(g,r){let u=U();u.played++;if(r.home>r.away)u.wins++;u.report={careerClub:g.setup.careerClub,careerSlot:g.setup.careerSlot,label:g.setup.label||'Клуб',score:r.home+' : '+r.away,xg:xg.map(n=>n.toFixed(2)),heat,clips:clips.slice(-5)};report();refresh()}
}
report()
live.onclick=e=>{const a=e.target.dataset.u;if(!a)return;clearInterval(timer);const m=U().report;if(a==='heat')return draw(m);const f=m.clips[+a.slice(4)].frames;let i=0;timer=setInterval(()=>{draw(m,f[i++]);if(i===f.length)clearInterval(timer)},120)}

const hub=panel(q('#squad .seasonBanner')||q('#squad').firstElementChild,'club27'),ny=panel(q('.holidayGame'),'night27'),prefs=panel(q('#settings').firstElementChild,'prefs27')
const pool=()=>window.packCatalog.flatMap(p=>p[2])
const values=()=>[22,33,65].map((x,i)=>x+Math.round(Math.sin(Date.parse(day())/86400000+i*4)*x*.4))
const open=()=>WinterCalendar.range('newyear').open
function refresh(){
 const u=U(),d=day(),v=values(),chem=chemistry(),unique=new Set(state.players.map(p=>p.name)).size
 const set=new Set(state.players.map(p=>p.eventKey||p.id));const found=new Set(pool().filter(p=>set.has(p.id)).map(p=>p.id)).size;let goals=[['Дебют',u.played,1],['Пять побед',u.wins,5],['Коллекционер',unique,25],['Один клуб',chem,80],['Зимняя коллекция',found,3]]
 hub.innerHTML='<small>КЛУБ / СЫГРАННОСТЬ</small><h3>'+esc(state.club?.name||u.name||'Мой клуб')+'　'+chem+'%</h3><p>Общий клуб, лига или страна в основе · +'+Math.floor(chem/45)+' к рейтингу в тренерском матче клуба</p><div>'+goals.map(([n,x,t],i)=>btn('ach'+i,n+' '+x+'/'+t+(u.claims[i]?' • получено':' · 100 кристаллов'),x<t||u.claims[i])).join('')+'</div><h3>Драфт дня</h3>'+(u.drafted===d?'Карточка выдана на 5 матчей событий':u.draft?.date===d?'<div class="picks27">'+u.draft.list.map((p,i)=>'<article>'+MRCards.html(p)+btn('pick'+i,'Выбрать '+esc(p.name))+'</article>').join('')+'</div>':btn('draft','Открыть три карты'))
 ny.innerHTML='<small>ЛЕДЯНАЯ АРЕНА　 /　 30.12 — 10.01</small><h3>Кубок полуночи</h3><div class="path27">'+['🎄 Старт','🔔 Полуфинал','🏆 Финал'].map((n,i)=>'<b class="'+(u.cup>=i?'lit':'')+'">'+n+'</b>').join('')+'</div>'+btn('cup',u.cup===3?'Кубок завоёван':'Играть · '+[68,74,80][u.cup]+' OVR',!open()||d<'2026-12-30'||u.cup>=3)+'<p>Победи в трёх матчах. За этап — товар для рынка, за финал ещё 5 жетонов. При ничьей или поражении сыграй снова.</p><div>'+btn('spin',u.spin===d?'Приз получен':'🎡 Колесо дня',!open()||u.spin===d)+btn('eve',u.eve?'Подарок открыт':'🎁 30 декабря · 2 жетона',!open()||u.eve||d<'2026-12-30')+'</div><h3>Зимний рынок</h3><p>Курс в самоцветах обновляется ежедневно</p><div>'+['🔔 Колокольчик','🍬 Леденец','🧸 Мишка'].map((n,i)=>btn('sell'+i,n+' × '+u.items[i]+' · Продать за '+v[i],!open()||!u.items[i])).join('')+'</div>'
 prefs.innerHTML='<small>ПРОФИЛЬ / ФОРМА</small><h3>Мой клуб</h3><div><input id="alias27" maxlength="24" placeholder="Название клуба" value="'+esc(state.club?.name||u.name)+'"><label>Форма <input type="color" id="kit27" value="'+esc(u.color||'#86e7ff')+'"></label><label>Эмблема <input id="logo27" type="file" accept="image/png,image/jpeg,image/webp"></label>'+btn('style','Применить')+btn('fx',u.sound?'Эффекты и голос • вкл':'Эффекты и голос • выкл')+'</div><p>Профиль и карьера · выбери папку OneDrive для синхронизации копии между устройствами.</p>'+btn('cloud','Сохранить профиль в файл')+' '+btn('restore','Открыть профиль')+'<h3>Локальные профили</h3><select id="slot27">'+[1,2,3].map(n=>'<option value="'+n+'">'+n+' · '+esc(localStorage.getItem('mr27_name'+n)||'Свободно')+'</option>').join('')+'</select>'+btn('slot','Записать')+btn('resume','Загрузить')+btn('undo','До импорта',!localStorage.getItem('mr27_before_profile'))+btn('previous','Предыдущий клуб',!localStorage.getItem('mr27_previous_job'))
 if(/^data:image\/png;base64,/.test(u.logo||'')){const badge=q('#clubCrest');if(badge){badge.style.backgroundImage='url('+u.logo+')';badge.style.backgroundSize='cover';badge.style.fontSize='0px';badge.title=state.club?.name||'Клуб'}for(let el of [prefs,hub]){let img=new Image(58,58);img.src=u.logo;img.style.float='right';el.prepend(img)}}
}
const claim=(u,a)=>[u.played>=1,u.wins>=5,new Set(state.players.map(p=>p.name)).size>=25,chemistry()>=80,new Set(pool().filter(p=>state.players.some(x=>(x.eventKey||x.id)===p.id)).map(p=>p.id)).size>=3][a]
function commit(){save();renderAll();refresh()}
async function action(e){
 const b=e.target.closest('[data-u]');if(!b||b.disabled||match.active)return
 const a=b.dataset.u,i=+a.slice(-1),u=U(),d=day()
 if(a==='style'){
 const file=q('#logo27').files[0];if(file){if(file.size>5000000)return toast('Выбери изображение до 5 МБ');let img=await createImageBitmap(file),c=document.createElement('canvas');c.width=c.height=84;c.getContext('2d').drawImage(img,0,0,84,84);u.logo=c.toDataURL();img.close()}
 u.color=q('#kit27').value;u.name=q('#alias27').value.trim()
 if(u.name){state.club={...state.club,name:u.name};q('#clubNameInput').value=u.name;applyClub()}
 }else if(['cloud','restore','slot','resume','undo','previous'].includes(a))return profile(a)
 else if(a==='fx')u.sound=!u.sound
 else if(a.startsWith('ach')&&claim(u,i)&&!u.claims[i]){u.claims[i]=true;state.gems+=100}
 else if(a==='draft'&&u.drafted!==d&&u.draft?.date!==d){
 let list=[],cards=pool().slice();while(cards.length&&list.length<3){const p=cards.splice(Math.floor(Math.random()*cards.length),1)[0];if(!list.some(x=>x.name===p.name))list.push(p)}
 u.draft={list,date:d}
 }else if(a.startsWith('pick')&&u.drafted!==d&&u.draft?.date===d){
 if(state.players.length>=500)return toast('Освободи место в клубе')
 const p={...u.draft.list[i],eventKey:u.draft.list[i].id,id:'draft_'+Date.now(),price:0,draftMatches:5};state.players.push(p);state.reserve.push(p.id);u.drafted=d;delete u.draft;modal('ДРАФТ',p.name,MRCards.html(p))
 }else if(!open())return
 else if(a==='eve'&&!u.eve&&d>='2026-12-30'){u.eve=true;state.newYearTokens=(state.newYearTokens||0)+2}
 else if(a==='spin'&&u.spin!==d){u.spin=d;let k=Math.floor(Math.random()*3);u.items[k]++;modal('КОЛЕСО ДНЯ',['Колокольчик','Леденец','Мишка'][k],'<div class="wheel27" style="--spin:'+(1440-k*120)+'deg"><span>🔔</span><span>🍬</span><span>🧸</span></div>')}
 else if(a.startsWith('sell')&&u.items[i]>0){u.items[i]--;state.gems+=values()[i]}
 else if(a==='cup'&&u.cup<3&&d>='2026-12-30'){
 const n=u.cup;return startCoachMatch({draftEvent:true,label:['Полярный клуб','Северное сияние','Ледяные звёзды'][n],rating:[68,74,80][n],returnPage:'newyear',onFinish(r){
 if(r.home>r.away&&u.cup===n){u.items[n]++;u.cup++;if(u.cup===3)state.newYearTokens=(state.newYearTokens||0)+5}
 modal('КУБОК ПОЛУНОЧИ',r.home+' : '+r.away+' · '+(r.home>r.away?'Победа! Приз на рынке':'Попробуй ещё раз'));commit()}})
 }else return
 commit()
}
for(const el of [ny,hub,prefs])el.onclick=e=>action(e).catch(err=>{if(err.name!=='AbortError')toast('Не удалось выполнить действие · '+err.message)})
document.addEventListener('click',e=>{
 if(e.target.closest('button'))cue()
 if(e.target.closest('.nav,.holidayLink,[data-page],#proTeam button,#saveClubSettings'))queueMicrotask(refresh)
 if(e.target.closest('[data-icepack],.pack button,[data-u^=pick]'))queueMicrotask(()=>{let card=q('#modal .proCard');if(card){card.classList.remove('walk27');void card.offsetWidth;card.classList.add('walk27')}})
},true)
refresh()

const C=MRCareer
async function profile(a){
 const key=q('#slot27').value
 if(a==='previous'){
 const old=C.load(),prior=JSON.parse(localStorage.getItem('mr27_previous_job'))
 if(prior&&confirm('Вернуться в предыдущий клуб? Текущая карьера останется в архиве.')){
 if(old)localStorage.setItem('mr27_previous_job',JSON.stringify(old))
 if(C.save(prior))location.reload()
 }return}
 if(a==='slot'){
 if(localStorage.getItem('mr27_slot'+key)&&!confirm('Заменить копию в выбранном слоте?'))return
 localStorage.setItem('mr27_slot'+key,JSON.stringify({game:'MR27 Ultimate',state,career:C.load(),date:new Date().toISOString()}))
 localStorage.setItem('mr27_name'+key,U().name||'Мой клуб');refresh();q('#slot27').value=key;return toast('Профиль записан')}
 if(a==='cloud'){
 const data=JSON.stringify({game:'MR27 Ultimate',state,career:C.load(),date:new Date().toISOString()})
 const name='MR27-'+day()+'-'+Date.now()+'.json'
 if(window.showSaveFilePicker){const h=await showSaveFilePicker({suggestedName:name});const w=await h.createWritable();await w.write(data);await w.close()}
 else{const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000)}
 return toast('Копия профиля создана')
 }
 const f=document.createElement('input');f.type='file';f.accept='.json'
 f.onchange=async()=>{try{
 const raw=JSON.parse(a==='resume'?localStorage.getItem('mr27_slot'+key):a==='undo'?localStorage.getItem('mr27_before_profile'):await f.files[0].text()),s=raw.state,c=raw.career
 if(raw.game!=='MR27 Ultimate'||!Array.isArray(s.players)||s.startingXI.length!==11||c&&(!Array.isArray(c.schedule)||!Array.isArray(c.players)||!C.clubById(c.clubId)))throw Error('Файл профиля не подходит')
 if(match.active||!confirm('Открыть свой профиль от '+raw.date+'? Текущий прогресс будет заменён. Импортируй только собственные файлы.'))return
 const old=state,career=C.load();localStorage.setItem('mr27_before_profile',JSON.stringify({game:raw.game,state,career,date:new Date().toISOString()}))
 state=s;if(!save()||c&&!C.save(c)){state=old;save();throw Error('Недостаточно места')}
 if(!c)C.remove();location.reload()
 }catch(err){toast(err.message)}}
 if(a==='restore')f.click();else await f.onchange()
}
const board=c=>c.office??={trust:62,contracts:{},record:{},press:'',archive:[]}
const wage=p=>Math.max(500,Math.round((p.value||100000)/500))
window.board27=(c,r)=>{
 const o=board(c),win=r.home>r.away
 o.trust=Math.max(0,Math.min(100,o.trust+(win?6:r.home===r.away?0:-7)))
 if(o.promise&&!win)o.trust=Math.max(0,o.trust-5);o.promise=false;const goals=r.legacy?[]:scorers
 for(const p of c.players){
 const k=o.contracts[p.id]??=(c.season===1&&c.round===0?{left:Math.max(14,c.schedule.length)+(p.age%3)*15,salary:wage(p)}:{left:Math.max(12,c.schedule.length-c.round)+(p.age%3)*15,salary:wage(p)})
 if(k?.left>0){c.budget=Math.max(0,c.budget-k.salary);k.left--;if(!k.left&&!k.loan)o.trust=Math.max(0,o.trust-2)}
 if(c.lineup.includes(p.id)){
 const list=o.record[p.id]??=[];list.unshift({s:c.season,r:c.round,score:r.home+'–'+r.away,g:goals.filter(x=>x===p.name).length});list.length=Math.min(80,list.length)
 }}
 for(const p of [...c.players]){const k=o.contracts[p.id];if(!k||k.left||(!k.loan&&c.players.length<=16))continue
 if(c.lineup.includes(p.id)){const sub=c.players.find(x=>!c.lineup.includes(x.id)&&!x.injury&&!x.suspended&&!o.contracts[x.id]?.loan);if(!sub)continue;c.lineup[c.lineup.indexOf(p.id)]=sub.id;c.bench=c.bench.filter(id=>id!==sub.id)}
 c.bench=c.bench.filter(id=>id!==p.id);c.players=c.players.filter(x=>x.id!==p.id);if(k.loan)c.market.push(k.source);else{(c.expiredAgents??=[]).push({...p,id:`expired_${c.season}_${c.round}_${p.id}`,injury:0,suspended:0});c.news.unshift({date:new Date().toISOString(),title:'Истёк контракт',text:p.name+' покинул клуб.'})}delete o.contracts[p.id]}
 const best=c.players.map(p=>({name:p.name,points:(o.record[p.id]||[]).filter(m=>m.s===c.season).reduce((a,m)=>a+1+m.g*4+(m.score.split('–')[1]==='0'?1:0),0)})).sort((a,b)=>b.points-a.points)[0]
 if(!c.pendingCupMatch&&c.round+1>=c.schedule.length&&best&&!o.archive.some(a=>a.s===c.season))o.archive.push({s:c.season,name:best.name})
 o.star=best?.name
 c.news.unshift({date:new Date().toISOString(),title:'Совет директоров',text:'Доверие '+o.trust+'% · Игрок сезона по очкам — '+o.star})
 C.save(c)
}
function office(){
 const root=q('#mrCareerTabContent'),c=C.load()
 if(!root||!c||root.querySelector('#office27')||!q('.mr-career-tabs .active[data-career-tab=hub]'))return
 const o=board(c),box=document.createElement('details');box.id='office27';box.className='u27'
 const opts=list=>list.map((p,i)=>'<option value="'+i+'">'+esc(p.name)+' · '+p.ovr+'</option>').join('')
 const offers=C.DATA.clubs
 const clubs=(Array.isArray(offers)?offers:Object.values(offers)).filter(x=>x.id!==c.clubId&&C.clubById(x.id)).slice(0,3)
 box.innerHTML='<summary>Кабинет тренера　 /　 Доверие '+o.trust+'%</summary><p>Невыполненное обещание победы −5. Зарплата списывается за тренерский матч. Победа +6, поражение −7. При нуле совет отправляет тренера в отставку.</p><h3>Пресс-конференция</h3>'+ (o.press===c.season+'-'+c.round?'Интервью опубликовано':btn('calm','Поддержать команду')+btn('bold','Обещать победу'))+'<h3>Контракты и история</h3><select id="own27">'+opts(c.players)+'</select><p id="bio27"></p><div><select id="duration27"><option value="5">5 матчей</option><option value="12">12 матчей</option></select><input id="salary27" type="number" min="1" aria-label="Зарплата за матч">'+btn('deal','Предложить контракт')+'</div><h3>Аренда и обмен</h3><select id="target27">'+opts(c.market)+'</select><p id="cost27"></p>'+btn('loan','Аренда на 3 матча')+btn('swap','Обменять выбранных')+'<h3>Золотой мяч клуба</h3><p>Лидер · '+esc(o.star||'Ожидается первый матч')+'</p>'+o.archive.map(a=>'<p>Сезон '+a.s+' · '+esc(a.name)+'</p>').join('')+'<h3>Предложения клубов</h3>'+(o.trust>=65||!o.trust?clubs.map((x,i)=>btn('job'+i,esc(x.name))).join(''):'Достигни 65% доверия')
 root.prepend(box)
 const own=()=>c.players[+q('#own27').value],target=()=>c.market[+q('#target27').value]
 function details(){
 let p=own(),t=target(),k=o.contracts[p.id]
 q('#salary27').value=wage(p);q('#bio27').textContent=(k?'Осталось '+k.left+' · '+k.salary+' €':'Запрос '+wage(p)+' €')+' · '+(o.record[p.id]||[]).map(x=>'С'+x.s+' '+x.score+' ('+x.g+' гол.)').join(' / ')
 q('#cost27').textContent=t?'Аренда '+Math.ceil(t.value*.08)+' € · Доплата за обмен '+Math.max(0,t.value-p.value)+' €':'Нет предложений'
 }
 box.onchange=e=>{if(['own27','target27'].includes(e.target.id))details()};details()
 box.onclick=e=>{
 const a=e.target.dataset.u;if(!a||match.active||c.liveMatch)return
 const now=C.load();if(!now||now.clubId!==c.clubId||now.round!==c.round||now.budget!==c.budget)return toast('Обнови вкладку карьеры')
 const p=own(),t=target(),key=c.season+'-'+c.round
 let news=''
 if(a.startsWith('job')){
 const cl=clubs[+a.slice(3)];if(!confirm('Перейти в '+cl.name+' и начать сезон заново? Старая карьера останется в архиве.'))return
 localStorage.setItem('mr27_previous_job',JSON.stringify(c));C.startClub(cl.id);q('.nav[data-page=career]').click();return}
 if(!o.trust)return toast('Совет уволил тренера. Выбери новый клуб.')
 if(a==='bold'||a==='calm'){if(o.press===key)return;o.press=key;o.trust=Math.min(100,o.trust+(a==='bold'?3:1));o.promise=a==='bold';news=a==='bold'?'Тренер обещал победу':'Тренер поддержал состав'}
 if(a==='deal'){const salary=Math.floor(+q('#salary27').value),left=+q('#duration27').value;if(o.contracts[p.id]?.loan||salary<wage(p)||salary*left>c.budget)return toast('Отказ. Проверь зарплату, бюджет и аренду.');o.contracts[p.id]={salary,left};news=p.name+' · новый контракт на '+left+' матчей'}
 if(a==='loan'||a==='swap'){
 if(![1,7,8].includes(new Date(c.calendarDate+'T12:00:00').getMonth()+1))return toast('Трансферное окно откроется в январе или июле')
 if(!t||!Number.isFinite(t.value)||c.players.some(x=>x.tm&&x.tm===t.tm))return toast('Выбери другого футболиста')
 const loan=a==='loan',fee=loan?Math.ceil(t.value*.08):Math.max(0,t.value-(p.value||0))
 if(c.budget<fee||loan&&c.players.length>=100||!loan&&(o.contracts[p.id]?.left||c.lineup.includes(p.id)||c.bench.includes(p.id)))return toast('Проверь бюджет. Для обмена нужен свободный игрок резерва.')
 c.budget-=fee;c.market.splice(+q('#target27').value,1)
 const id='u27_'+Date.now();if(loan)o.contracts[id]={loan:true,source:t,left:3,salary:wage(t)}
 else{c.players.splice(+q('#own27').value,1);c.market.push(p)}
 c.players.push({...t,id,injury:0,fatigue:0,goals:0,appearances:0});news=(loan?'Аренда · ':'Обмен · ')+t.name}
 c.news.unshift({title:'Кабинет тренера',date:new Date().toISOString(),text:news})
 if(C.save(c)){toast(news);q('.mr-career-tabs [data-career-tab=hub]').click();office();if(q('#office27'))q('#office27').open=true}
 }
}
new MutationObserver(()=>{if(q('#mrCareerTabContent')&&!q('#office27')&&q('.mr-career-tabs .active[data-career-tab=hub]'))office()}).observe(q('#careerPage')||document.body,{childList:true,subtree:true})
office()
})()
