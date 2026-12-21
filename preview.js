if(location.hash==='#studio'&&parent!==window){
 const store=new Map();
 Object.defineProperty(window,'localStorage',{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k),clear:()=>store.clear()}});
 window.addEventListener('message',e=>{
 if(e.source!==parent||e.data?.type!=='mrPreview'||!['null',location.origin].includes(e.origin))return;
 const config=e.data.config;Object.assign(window.MR_GAME_CONFIG,config);window.dispatchEvent(new Event('mr:config-refresh'));
 const title=document.querySelector('.proIntro h2');if(title&&config.frontOffice?.title)title.textContent=config.frontOffice.title;
 if(config.frontOffice?.tint)document.documentElement.style.setProperty('--pro',config.frontOffice.tint);
 });
}
