/* Save changes that happen between explicit game actions every second. */
(()=>{
 if(typeof state==='undefined'||typeof save!=='function')return;
 let last='';
 function snapshot(){
  try{
   const copy={...state};delete copy.lastSavedAt;
   return JSON.stringify(copy);
  }catch(error){console.warn('Autosave snapshot failed:',error);return null;}
 }
 function flush(force=false){
  const next=snapshot();if(next===null||(!force&&next===last))return;
  if(save())last=next;
 }
 last=snapshot();
 setInterval(()=>flush(),1000);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush(true)});
 window.addEventListener('pagehide',()=>flush(true));
 window.addEventListener('beforeunload',()=>flush(true));
})();
