(() => {
  const stadium = document.querySelector('#stadium .stands');
  if (!stadium) return;
  const panel = document.createElement('section');
  panel.className = 'venue3d';
  panel.innerHTML = '<div class="venue-controls"><label>Цвет кресел <input type="color" aria-label="Цвет кресел"></label><button type="button" data-rotate="-1" aria-label="Повернуть влево">←</button><button type="button" data-rotate="1" aria-label="Повернуть вправо">→</button></div><canvas aria-label="Трёхмерная модель стадиона. Перетаскивайте для вращения"></canvas>';
  stadium.before(panel);
  const canvas = panel.querySelector('canvas'), color = panel.querySelector('input');
  color.value = state.seatColor || '#21bfc6';
  let angle = .62, drag = null;

  function model(canvas, angle, faces, scale) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = Math.min(1.75, devicePixelRatio);
    const w = canvas.width = Math.round(rect.width * px);
    const h = canvas.height = Math.round(rect.height * px);
    const ctx = canvas.getContext('2d');
    const backdrop=ctx.createRadialGradient(w/2,h*.45,0,w/2,h*.5,w*.66);
    backdrop.addColorStop(0,'#1b4360');
    backdrop.addColorStop(1,'#081624');
    ctx.fillStyle=backdrop;
    ctx.fillRect(0,0,w,h);
    const a = Math.cos(angle), b = Math.sin(angle), size = Math.min(w * .85, h * 1.33) / scale;
    const project = ([x,y,z]) => {
      const depth = z*a-x*b;
      const k = 1 / (1 + depth / (scale*3));
      return [w/2 + (x*a+z*b)*k*size,h*.54+(depth*.56-y*.83)*k*size,depth+y*.69];
    };
    const queue = faces.map(([points,fill,stroke,layer=2]) => {
      const p=points.map(project);
      return {p,fill,stroke,layer,d:p.reduce((sum,v)=>sum+v[2],0)/p.length};
    }).sort((a,b)=>a.layer-b.layer||b.d-a.d);
    for(const {p,fill,stroke} of queue){
      ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
      if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
      if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.2*px;ctx.stroke()}
    }
  }

  function draw() {
    const faces = [], stages = [[0,-37,1],[0,37,-1],[-56,0,1],[56,0,-1],[0,-50,1],[0,50,-1]];
    const added = Number(state.ice?.stands)||0, level = state.stadiumLevel||1;
    const tint = color.value;
    const flat = (x,z,w,d,y,fill,layer=0) => faces.push([[[x,y,z],[x+w,y,z],[x+w,y,z+d],[x,y,z+d]],fill,null,layer]);
    flat(-81,-60,162,120,-1,'#112b42');
    for(let i=0;i<10;i++) flat(-50+i*10,-32,10,64,0,i%2?'#158450':'#18794a',1);
    const line=(points)=>faces.push([points.map(([x,z])=>[x,.12,z]),null,'#d7f0dc',1]);
    line([[-49,-31],[49,-31],[49,31],[-49,31],[-49,-31]]);
    line([[0,-31],[0,31]]);
    line(Array.from({length:41},(_,i)=>[9*Math.cos(i*Math.PI/20),9*Math.sin(i*Math.PI/20)]));
    for (const sign of [-1,1]) {
      line([[49*sign,-20],[34*sign,-20],[34*sign,20],[49*sign,20]]);
      line([[49*sign,-9],[43*sign,-9],[43*sign,9],[49*sign,9]]);
      faces.push([[[49*sign,0,-4],[49*sign,3,-4],[49*sign,3,4],[49*sign,0,4]],'#b2cdd14d','#eefcff']);
    }
    stages.forEach(([x,z,sign],i)=>{
      if(i>=4 && added<i+1)return;
      const side=i===2||i===3, rows=i>=4?4:3+level+(added>i?4:0);
      const point=(u,y,v)=>side?[x-v*sign,y,u]:[u,y,z-v*sign];
      const half=side?32:51;
      for(let row=rows-1;row>=0;row--){
        const v=row*1.48, y=(row+1)*1.02;
        faces.push([[point(-half,y-1,v),point(half,y-1,v),point(half,y,v),point(-half,y,v)],'#233f55']);
        faces.push([[point(-half,y,v),point(half,y,v),point(half,y,v+1.48),point(-half,y,v+1.48)],'#325168']);
        for(let u=-half+1;u<half-1;u+=2.2){
          if(Math.abs(u)%17<1.7)continue;
          faces.push([[point(u,y+.18,v+.44),point(u+1.6,y+.18,v+.44),point(u+1.6,y+.72,v+1.11),point(u,y+.72,v+1.11)],tint]);
        }
      }
    });
    model(canvas,angle,faces,167);
  }
  color.oninput = draw;
  color.onchange = () => {state.seatColor=color.value;save();draw()};
  canvas.onpointerdown = e => {drag=e.clientX;canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove = e => {if(drag!==null){angle+=(e.clientX-drag)*.011;drag=e.clientX;draw()}};
  canvas.onpointerup = canvas.onpointercancel = () => drag=null;
  panel.addEventListener('click',e=>{if(e.target.dataset.rotate){angle+=Number(e.target.dataset.rotate)*.45;draw()}});
  new ResizeObserver(draw).observe(canvas);
  new MutationObserver(draw).observe(stadium,{subtree:true,childList:true});
  window.renderKit27 = (target, primary, trim, pattern) => {
    const p = [[-3.4,4],[-1.2,5.1],[1.2,5.1],[3.4,4],[4.4,1.9],[2.65,1.1],[2.65,-4.6],[-2.65,-4.6],[-2.65,1.1],[-4.4,1.9]];
    const side = z => p.map(([x,y])=>[x,y,z]);
    const front = side(.82), back=side(-.82), f=[[back,primary],[front,primary]];
    for(let i=0;i<p.length;i++){
      const n=(i+1)%p.length;
      f.push([[front[i],front[n],back[n],back[i]],i===0||i===2?trim:'#19354c', '#060f1d55']);
    }
    for(const z of [-.84,.84]){
      const decal = (coords,fill) => f.push([coords.map(([x,y])=>[x,y,z]),fill]);
      decal([[-1.15,5.1],[1.15,5.1],[.73,4.32],[0,4],[-.73,4.32]],trim);
      if(pattern==='stripe')decal([[-.7,4.1],[.7,4.1],[.7,-4.6],[-.7,-4.6]],trim);
      if(pattern==='sash')decal([[-2.65,2.1],[-2.65,.85],[2.65,-3.3],[2.65,-2]],trim);
      if(pattern==='band')decal([[-2.65,.9],[2.65,.9],[2.65,0],[-2.65,0]],trim);
    }
    let turn = .37, previous;
    const render=()=>model(target,turn,f,12);
    target.onpointerdown=e=>{previous=e.clientX;target.setPointerCapture(e.pointerId)};
    target.onpointermove=e=>{if(previous!==undefined){turn+=(e.clientX-previous)*.017;previous=e.clientX;render()}};
    target.onpointercancel=target.onpointerup=()=>{previous=undefined};
    requestAnimationFrame(render);
  };
})();
