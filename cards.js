(()=>{
const themes={
 bronze:['Бронза','#b47453','#311d22','#ffc99c'],silver:['Серебро','#94aabc','#1a2636','#effcff'],gold:['Золото','#cf942c','#442311','#fff0a5'],elite:['Элита','#e22955','#340820','#ffb3af'],legend:['Легенда','#4f4230','#0b0c13','#ffcf69'],icon:['Икона','#c8bcaa','#524942','#fff9da'],event:['Событие','#078bba','#071b46','#71ffed']};
const escape=x=>String(x??'').replace(/[<>"'&]/g,k=>'&#'+k.charCodeAt(0)+';'),color=(x,y)=>/^#[0-9a-f]{6}$/i.test(x)?x:y;
const index=new Map(),key=n=>String(n).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function find(p){return window.MRProfiles?.[p.tm]||index.get(key(p.name))||{}}
const img=x=>typeof x==='string'&&/^(data:image\/(png|jpeg|webp);base64,|https:\/\/img\.a\.transfermarkt\.technology\/portrait\/)/.test(x)?escape(x):'';
function html(p,custom){
 const edition=window.frostPool?.find(x=>x.id===p.eventKey||x.id===p.id||(x.name===p.name&&+x.ovr===+p.ovr));
 if(edition)p={...p,event:edition.event};
 const meta=find(p),studio=window.MR_GAME_CONFIG?.cardStudio,d=custom||p.cardDesign||(studio?.applyGlobally&&studio.defaultDesign)||{},r=Number(p.ovr)||60;
 const tier=edition&&!custom?'event':Object.hasOwn(themes,d.tier)?d.tier:(p.event||p.cardTheme||p.type==='event'?'event':r>=95?'icon':r>=90?'legend':r>=85?'elite':r>=75?'gold':r>=65?'silver':'bronze');
 const [label,a,b,c]=tier!=='event'?themes[tier]:p.event==='newyear'?['Midnight 27','#be254c','#210e30','#ffdf85']:['Glacier','#1668df','#081339','#8efbf3'],accent=color(d.accent,c),border=color(d.borderColor,c),club=p.club||p.sourceClub||meta.club||'MR Academy',nation=p.nation||meta.country||'MR',initials=club.split(/\s+/).slice(0,3).map(w=>w[0]).join('').toUpperCase();
 const stats=p.pos==='GK'?['DIV','HAN','KIC','REF','SPD','POS']:['PAC','SHO','PAS','DRI','DEF','PHY'],photo=img(d.photo||p.photo||meta.photo||window.morePics?.[key(p.name).replace(/[^a-zа-я]/g,"")]),bg=img(d.cardImage||p.cardImage),frame=img(d.frameImage);
 const pos=(k,v)=>Math.max(0,Math.min(100,Number(d[k]??v)));
 return `<div class="proCard ${p.event==='newyear'?'midnight':''} tier-${tier} pattern-${escape(d.pattern)} fx-${escape(d.style)}" data-nation="${escape(nation)}" data-position="${escape(p.pos)}" data-club="${escape(club)}" data-rating="${r}" style="--a:${color(d.gradientStart,a)};--b:${color(d.gradientEnd,b)};--c:${accent};--rim:${border};--edge:${Number(d.borderWidth??2)}px;--shine:${Number(d.glow??12)}px;--rad:${Number(d.radius??18)}px">
 ${p.draftMatches > 0 ? '<span class="draft-count">События · '+p.draftMatches+'/5</span>' : ''}<div class="prFace">${bg?'<img class="prArt" src="'+bg+'" style="opacity:'+((100-pos('overlay',30))/100)+';object-position:center '+pos('imageY',50)+'%;transform:scale('+(Number(d.imageScale)||100)/100+')">':''}
 <div class="prLines"></div><div class="prLight"></div>
 <div class="prPortrait" data-layer="photo" style="left:${pos('photoX',58)}%;top:${pos('photoY',34)}%;width:${Number(d.zoom)||73}%">
 <svg viewBox="0 0 160 148" aria-hidden="true"><path fill="var(--a)" stroke="var(--c)" stroke-width="2" d="M56 12Q80 41 104 12L138 25L158 58L131 76L120 61V143H40V61L29 76L2 58L22 25Z"/><path fill="none" stroke="var(--c)" stroke-width="5" d="M55 12Q80 51 105 12M9 49L34 65M151 49L126 65"/><text x="80" y="106" fill="white" text-anchor="middle" font-size="54" font-weight="900">${r}</text></svg>
 ${photo?'<img loading="lazy" referrerpolicy="no-referrer" src="'+photo+'" alt="">':''}</div>
 <div class="prRating" data-layer="rating" style="left:${pos('ratingX',19)}%;top:${pos('ratingY',27)}%"><strong>${r}</strong><span>${escape(p.pos)}</span><i>${escape(meta.flag||initials.slice(0,3))}</i></div>
 <div class="prText" data-layer="name" style="left:${pos('nameX',50)}%;top:${pos('nameY',65)}%"><small>${escape(label)} · ${escape(initials)}</small><b style="font-size:${Math.min(10,149/(p.name?.length||10))}cqw">${escape(p.name)}</b><span>${escape(club)}</span></div>
 <div class="prStats">${stats.map(k=>'<div><b>'+Number(p.stats?.[k]??r)+'</b><small>'+k+'</small></div>').join('')}</div>
 ${frame?'<img class="prFrame" src="'+frame+'">':''}</div></div>`;
}
window.MRCards={html,themes,find,register:profiles=>{window.MRProfiles=profiles;for(const m of Object.values(profiles))index.set(key(m.name),m)}};
document.addEventListener('error',e=>{if(e.target.matches?.('.prPortrait img'))e.target.remove()},true);
})();
