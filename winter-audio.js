(()=>{
 const settings=document.querySelector('#settings');
 const host=document.createElement('section');
 host.className='winterAudio';
 host.innerHTML=`<h2>Саундтрек</h2><output aria-live="polite"></output><div>
 <button data-audio="play">Воспроизвести</button><button data-audio="prev">Предыдущий</button><button data-audio="next">Следующий</button>
 <label>Громкость <input type="range" min="0" max="1" step=".01"></label>
 <label><input type="checkbox" name="shuffle"> Случайно</label><label><input type="checkbox" name="muted"> Без звука</label>
 </div><p><label>Добавить свою музыку <input type="file" accept="audio/*,.mp3,.ogg,.wav,.m4a" multiple></label></p>`;
 settings.prepend(host);
 const output=host.querySelector('output'),media=new Audio();
 media.preload='none';
 const tracks=window.MRMusic?.slice()||[];
 tracks.push({title:'Полночь • MR 27',artist:'MR Football',name:'Полночь',src:'midnight.wav'});
 const key='mr27_music_preferences';
 const prefs={volume:.35,shuffle:false,muted:false,playing:true,index:0};
 try{Object.assign(prefs,JSON.parse(localStorage.getItem(key))||{})}catch{}
 const remember=()=>{try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}};
 let index=Math.min(Math.max(0,Number(prefs.index)||0),Math.max(0,tracks.length-1)),current=null,duck=1,ramp=0;
 function volume(){
  cancelAnimationFrame(ramp);
  const from=media.volume,to=Math.min(1,Math.max(0,Number(prefs.volume)||0))*duck;
  const start=performance.now();
  function frame(now){const t=Math.max(0,Math.min(1,(now-start)/650));media.volume=from+(to-from)*t;if(t<1)ramp=requestAnimationFrame(frame)}
  ramp=requestAnimationFrame(frame);
  media.muted=prefs.muted;
 }
 function status(){
  const track=tracks[index];
  output.textContent=track?track.title+' · '+track.artist:'Добавь поддерживаемый аудиофайл';
  host.querySelector('[data-audio="play"]').textContent=media.paused?'Воспроизвести':'Пауза';
  for(const name of ['play','prev','next'])host.querySelector('[data-audio="'+name+'"]').disabled=!tracks.length;
 }
 function play(){
  const track=tracks[index];
  if(!track)return;
  if(current!==track){media.src=track.src;current=track}
  prefs.playing=true;prefs.index=index;remember();
  media.play().catch(()=>status());
 }
 function next(direction){
  if(!tracks.length)return;
  const step=prefs.shuffle&&tracks.length>1?1+Math.floor(Math.random()*(tracks.length-1)):direction;
  index=(index+step+tracks.length)%tracks.length;
  play();status();
 }
 host.onclick=e=>{
  const action=e.target.dataset.audio;
  if(action==='play'){if(media.paused)play();else{media.pause();prefs.playing=false;remember()}}
  else if(action==='prev'||action==='next')next(action==='prev'?-1:1);
 };
 host.querySelector('[type=range]').value=prefs.volume;
 host.querySelector('[name=shuffle]').checked=prefs.shuffle;
 host.querySelector('[name=muted]').checked=prefs.muted;
 host.oninput=e=>{
  if(e.target.type==='range')prefs.volume=Number(e.target.value);
  else if(e.target.type==='checkbox')prefs[e.target.name]=e.target.checked;
  else return;
  remember();volume();
 };
 host.querySelector('[type=file]').onchange=e=>{
  const first=tracks.length;
  for(const file of e.target.files){
   const name=file.name.replace(/\.[^.]+$/,'');
   const [artist,title]=name.includes(' - ')?name.split(/ - (.+)/):['Локальный файл',name];
   tracks.push({title,artist,src:URL.createObjectURL(file)});
  }
  if(tracks.length>first){index=first;play();status()}
 };
 media.onplay=media.onpause=status;
 media.onended=()=>next(1);
 media.onerror=()=>{status();output.textContent+=' · ошибка воспроизведения';};
 document.addEventListener('pointerup',e=>{if(prefs.playing&&!e.target.closest('.winterAudio'))play()},{once:true});
 window.addEventListener('mr:match-audio',e=>{duck=e.detail ? .28 : 1;volume()});
 volume();status();
})();

