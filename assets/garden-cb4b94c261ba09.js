/* Winter garden · singles padel. Court coordinates are metres, measured
   from the near baseline. Keep the same scene on devices without WebGL. */
(()=>{
// The walk and the match share a single regulation-size court. In the
// scene +Z points towards the near baseline. The simulation measures
// depth from that line towards Pavel and uses Z for height.
function courtMap(T,w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  paint(c.getContext('2d'),w,h);
  const texture=new T.CanvasTexture(c);texture.colorSpace='srgb';texture.anisotropy=4;
  return texture;
}
// Paint once on the garden's turf map or directly in the 2D backdrop.
// P projects court metres, starting at the near baseline in either view.
function turf(g,P,stroke,grain){
  const top=P(0,20)[1],bottom=P(0,0)[1],width=P(1,0)[0]-P(0,0)[0];
  function band(x,y,right,far,color){
    g.beginPath();
    g.moveTo(...P(x,y));g.lineTo(...P(right,y));g.lineTo(...P(right,far));g.lineTo(...P(x,far));
    g.closePath();g.fillStyle=color;g.fill();
  }
  function wash(x,y,rx,ry,color){
    const [a,b]=P(x,y);
    g.save();g.translate(a,b);g.scale(P(x+rx,y)[0]-a,b-P(x,y+ry)[1]);
    const light=g.createRadialGradient(0,0,0,0,0,1);
    light.addColorStop(0,color);light.addColorStop(1,color.slice(0,7)+'00');
    g.fillStyle=light;g.fillRect(-1,-1,2,2);g.restore();
  }
  g.save();
  const sky=g.createLinearGradient(0,top,0,bottom);
  sky.addColorStop(0,'#13346a');sky.addColorStop(.44,'#147ab0');sky.addColorStop(1,'#14316c');
  band(-5,0,5,20,sky);g.clip();
  for(const y of [0,17])band(-5,y,5,y+3,'#141f5670');
  // Alternating passes of the brush, with finer streaks in each pass.
  for(let i=0;i<20;i+=2){
    band(-5,i,5,i+1,'#c8ebff14');
    band(-5,i+.96,5,i+1,'#bceaff11');
    band(-5,i+1,5,i+1.035,'#00183c26');
  }
  for(const side of [-1,1]){
    // Spill from the floodlights and the warm rail at the foot of the glass.
    for(const y of [3.5,16.5]){
      wash(4.47*side,y,3.4,4.5,'#7ce5fc9c');
      wash(3.7*side,y,2.3,2.9,'#7beaff55');
      wash(3.45*side,y,1.8,1.45,'#c6f8ff42');
    }
    // Sand gathers in the corners. The pile is flatter where players pivot.
    for(const y of [2.45,17.55])wash(1.9*side,y,2.4,1.2,'#8eb6ed35');
    for(const y of [.3,19.7])wash(4.65*side,y,.83,1.5,'#ddc89f47');
    // Shadows from the posts fan out from the nearest lamps.
    for(const y of [0,1.75,3.5,5.25,7,8.5,10,12,14,16,18,20]){
      const bend=(y-(y<10?3.5:16.5))*.23;
      const near=P(5*side,y),far=P(3.52*side,y+bend);
      const shade=g.createLinearGradient(...near,...far);
      shade.addColorStop(0,'#001335ac');shade.addColorStop(1,'#102c5900');
      g.fillStyle=shade;g.beginPath();
      for(const p of [P(5*side,y-.056),P(5*side,y+.056),P(3.52*side,y+bend+.19),P(3.52*side,y+bend-.19)])g.lineTo(...p);
      g.fill();
      wash(4.99*side,y,.37,.32,'#031337aa');
    }
    for(const y of [1,5,9,13,17,19])wash(5*side,y,.75,1.18,'#ffdf9c88');
    for(let j=0;j<8;j++)band((5-j*.042)*side,0,(4.958-j*.042)*side,20,'rgba(6,29,72,'+(.4-j*.05)+')');
    wash(side*4.93,10,.71,1.36,'#020f33ca');
  }
  // Short, paired light and dark sweeps where a shoe has slid on the pile.
  // Use court metres to keep the same scuffs in the perspective backdrop.
  for(const [x,y,d] of [[-2.7,2.5,1],[2,2.18,-1],[.78,4.7,1],[-3.7,5.1,-1],
      [2.9,6.6,-1],[1.8,7.25,1],[-1.7,12,-1],[3,14,1],[-2.6,17.6,1],[1,18.2,-1]]){
    for(let i=0;i<4;i++){
      const h=y+i*.039;
      g.beginPath();g.moveTo(...P(x,h));
      g.quadraticCurveTo(...P(x+d*.21,h-.18),...P(x+d*(.8-i*.12),h+i*.04));
      g.strokeStyle=i%2?'#c8eaff2b':'#01164533';g.lineWidth=stroke*.61;g.stroke();
    }
  }
  // Stencilled end marks, outside the service boxes.
  for(const y of [1,19]){
    const [x,z]=P(0,y),unit=P(1,y)[0]-x;
    g.save();g.translate(x,z);g.scale(unit/100,(z-P(0,y+1)[1])/100);
    if(y>10)g.rotate(Math.PI);
    g.fillStyle='#d0f1ffad';g.font='italic 900 77px Arial,sans-serif';
    g.textAlign='center';g.textBaseline='middle';g.fillText('ИСКРА',0,2,295);
    for(let i=0;i<2;i++){
      g.scale(-1,1);
      g.fillStyle='#afd9ff77';g.fillRect(213,-2,149,4);
      g.beginPath();
      for(const [dx,dz] of [[-33,0],[-8,-8],[0,-42],[8,-8],[33,0],[8,8],[0,42],[-8,8]])g.lineTo(179+dx,dz);
      g.fillStyle='#ffda70bd';g.fill();
    }
    g.restore();
  }
  // Leave the service lines legible even at the far end of a small display.
  g.beginPath();
  for(const y of [3,17]){g.moveTo(...P(-5,y));g.lineTo(...P(5,y))}
  g.moveTo(...P(0,2.8));g.lineTo(...P(0,17.2));
  g.lineWidth=stroke*1.95;g.strokeStyle='#042d645e';g.stroke();
  g.lineWidth=stroke*1.14;g.strokeStyle='#f0fbff';g.stroke();
  const shade=g.createLinearGradient(0,P(0,10)[1],0,P(0,9)[1]);
  shade.addColorStop(0,'#0318378b');shade.addColorStop(1,'#0b194b00');
  band(-5,9,5,10,shade);
  // Mesh and the tape cast a soft shadow towards each service box.
  for(const side of [-1,1]){
    const end=10+side*.58;
    band(-5,end-.032,5,end+.032,'#06163853');
    for(let j=0;j<8;j++)band(-5,10+side*j*.072,5,10+side*(j+.3)*.072,'#06163820');
  }
  // Repeat one patch of fibres instead of painting each tuft individually.
  const tile=document.createElement('canvas');tile.width=tile.height=128;
  const ink=tile.getContext('2d');
  let seed=381;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(const color of ['#02122b31','#c5eeff24']){
    ink.fillStyle=color;
    for(let i=0;i<1050;i++)ink.fillRect(rand()*128,rand()*128,1,1+rand()*2);
  }
  g.globalAlpha=grain;g.fillStyle=g.createPattern(tile,'repeat');
  g.fillRect(P(-5,0)[0],top,10*width,bottom-top);
  g.restore();
}
function court({T,scene}){
  const group=new T.Group(),rear=new T.Group();
  scene.add(group);group.name='Падел · Корт';group.add(rear);rear.name='Заднее стекло';
  const surface=courtMap(T,800,1600,(g,w,h)=>{
    turf(g,(x,y)=>[(5+x)*w/10,h-y*h/20],5,1);
    g.strokeStyle='#dff3ff';g.lineWidth=5;g.strokeRect(3,3,w-6,h-6);
  });
  const mat=(color,roughness=.54,metalness=.1)=>new T.MeshStandardMaterial({color,roughness,metalness});
  const mesh=(geometry,material,x,y,z,parent=group)=>{
    const o=new T.Mesh(geometry,material);o.position.set(x,y,z);parent.add(o);return o;
  };
  const court=mesh(new T.PlaneGeometry(10,20),new T.MeshLambertMaterial({map:surface}),0,.007,0);
  court.rotation.x=-Math.PI*.5;court.receiveShadow=true;court.name='Падел · Покрытие';
  const powder=mat(0x233663,.31,.36),steel=mat(0x637796,.29,.45),gold=mat(0xfab148,.33,.23);
  const led=new T.MeshBasicMaterial({color:0xffe6aa}),snow=mat(0xe4efff,.95,0);
  const pane=new T.MeshStandardMaterial({transparent:true,side:2,depthWrite:false,roughness:.18,
    opacity:.59,map:courtMap(T,256,384,(g,w,h)=>{
      const tint=g.createLinearGradient(0,0,0,h);
      tint.addColorStop(0,'#d6f6ffb0');tint.addColorStop(.23,'#417cb940');tint.addColorStop(.65,'#5596d235');
      tint.addColorStop(.92,'#70c2fd76');tint.addColorStop(1,'#e1faffbd');g.fillStyle=tint;g.fillRect(0,0,w,h);
      // Polished edges catch the court lights. Frost collects at the sill.
      g.fillStyle='#bce9ffaa';g.fillRect(0,0,5,h);g.fillRect(w-5,0,5,h);
      g.fillStyle='#fff1c8a1';g.fillRect(0,6,w,4);g.fillRect(0,h-8,w,2);
      g.fillStyle='#d5f1ff55';
      for(let i=0;i<w;i+=2)g.fillRect(i,h,2,-4-11*Math.sin(5*i)**4);
      g.transform(1,0,-.53,1,0,0);g.fillStyle='#e0f7ff37';g.fillRect(120,0,32,h);g.fillRect(164,0,7,h);
      g.fillStyle='#fff9d332';g.fillRect(296,0,16,h);
    })});
  const cube=new T.BoxGeometry(),batches=new Map(),tmp=new T.Object3D();
  function bar(x,y,z,w,h,d,m,parent=group){
    if(!batches.has(parent))batches.set(parent,new Map());
    const set=batches.get(parent);
    if(!set.has(m))set.set(m,[]);
    tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.updateMatrix();
    set.get(m).push(tmp.matrix.clone());
  }
  // Rim only. A solid plinth just 1 mm below the turf breaks through
  // its texture at the far baseline on shallow depth buffers.
  for(const side of [-1,1]){
    bar(5.0425*side,-.049,0,.085,.11,20.18,powder);
    bar(0,-.049,10.045*side,10,.11,.09,powder);
  }
  for(const d of [-1,1]){
    const end=d>0?rear:group,z=d*10.048;
    for(let j=0;j<5;j++)bar(-4+j*2,1.53,z,1.976,2.88,.02,pane,end);
    for(let i=-5;i<=5;i+=2){
      bar(i,1.53,z,.066,3.06,.077,powder,end);
      bar(i,.11,z,.13,.22,.13,steel,end);
    }
    bar(0,.065,z,10.12,.13,.081,powder,end);
    bar(0,3.03,z,10.12,.078,.084,powder,end);
    bar(0,3.03,z-d*.046,10.03,.024,.016,led,end);
    const x=5.046*d;
    // Leave the same gap in the plinth as in the two doors by the net.
    const posts=[-10,-8,-6,-4,-2,0,1.5,3,4.75,6.5,8.25,10];
    for(let i=1;i<posts.length;i++){
      const lo=posts[i-1],hi=posts[i],length=hi-lo,at=(hi+lo)/2;
      if(lo!==1.5){
        bar(x,1.53,at,.019,2.88,length-.035,pane);
        bar(x,.06,at,.095,.12,length,powder);
        bar(x-d*.047,.087,at,.012,.02,length-.09,led);
      }
      bar(x,1.53,hi,.072,3.06,.072,powder);
      bar(x,.093,hi,.144,.186,.142,steel);
      bar(x,3.09,hi,.085,.075,.09,led);
      if(hi===1.5||hi===3)bar(x,1.18,hi,.082,.55,.084,gold);
    }
    bar(x,3.03,0,.088,.08,20.12,steel);
    bar(x-d*.044,3.03,0,.013,.024,20.12,led);
    // Court lamps are emissive panels; no extra per-pixel point lights.
    for(const z of [-6.5,6.5]){
      bar(x,3.78,z,.087,1.66,.087,powder);
      bar(x-d*.23,4.51,z,.49,.079,.095,steel);
      bar(x-d*.51,4.5,z,.44,.126,1.09,powder);
      bar(x-d*.51,4.569,z,.427,.052,1.076,snow);
      bar(x-d*.51,4.425,z,.405,.036,1.01,led);
      bar(x-d*.73,4.467,z,.018,.034,.98,led);
    }
    bar(d*4.97,.515,0,.116,1.03,.116,powder);
    bar(d*4.97,.936,0,.12,.143,.12,gold);
    bar(d*4.97,.056,0,.23,.112,.235,steel);
  }
  for(const [parent,set] of batches)for(const [material,items] of set){
    const batch=new T.InstancedMesh(cube,material,items.length);
    items.forEach((m,i)=>batch.setMatrixAt(i,m));parent.add(batch);
  }
  // The centre of the net sags six centimetres relative to the uprights.
  // One metre of knotted net, repeated between the two posts.
  const fabric=courtMap(T,192,192,(g,w,h)=>{
    g.fillStyle='#06102a';
    for(let i=0;i<w;i+=12){
      g.fillRect(i,0,2.7,h);g.fillRect(0,i,w,2.7);
      for(let j=0;j<h;j+=12)g.fillRect(i-.7,j-.7,4,4);
    }
    g.fillStyle='#132346';g.fillRect(0,0,w,19);g.fillRect(0,h-6,w,6);
    g.fillStyle='#fffdf8';g.fillRect(0,0,w,14);
    g.fillStyle='#8db3ce';g.fillRect(0,11,w,1);
  });
  fabric.wrapS=1000;fabric.repeat.x=10; // RepeatWrapping
  const sheet=new T.PlaneGeometry(9.92,.94,30,1);
  const positions=sheet.attributes.position;
  for(let i=0;i<positions.count;i++){
    if(positions.getY(i)>0)positions.setY(i,.41+.06*(positions.getX(i)/4.96)**2);
  }
  const net=mesh(sheet,new T.MeshBasicMaterial({map:fabric,transparent:true,side:2,depthWrite:false}),0,.482,0);
  net.name='Падел · Сетка';net.renderOrder=2;
  return {group,rear};
}

// The walk and the match share the canvas. Respect the office preset
// when the phone rotates and when returning from the court.
function gardenScale(w,h,limit,pixels){
  try{
    if(localStorage.getItem('iskra.visual.1')==='0'){
      limit=.88;pixels=Math.min(pixels,navigator.maxTouchPoints?650000:1380000);
    }
  }catch{}
  return Math.min(devicePixelRatio,limit,Math.sqrt(pixels/(w*h)));
}
window.iskraGarden={court,scale:gardenScale,open(opts={}){
  if(document.querySelector('#garden'))return;
  const root=document.createElement('dialog');
  root.id='garden';root.setAttribute('aria-label','Падел в зимнем саду');
  root.innerHTML=`<style>
#garden[open]{
  --side:max(2.8vw,16px,env(safe-area-inset-left));--gold:#ffe16a;
  --shade:0 1px 3px #050917,0 1px 9px #060e22be;
  position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;overflow:hidden;
  padding:0;margin:0;border:0;background:#101630;color:white;
  font:500 clamp(15px,2.1vh,21px)/1.28 Onest,Arial,sans-serif;text-shadow:var(--shade);
  touch-action:none;user-select:none
}
#garden [hidden]{display:none!important}
#garden [inert]{visibility:hidden}
#garden canvas{display:block;position:static;width:100%;height:100%;touch-action:none}
#garden[data-render=webgl]::before{
  content:"";position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(#050c2096,transparent 17%,transparent 80%,#050c2096)
}
#garden .cue{
  position:absolute;top:calc(max(14px,2.4vh,env(safe-area-inset-top)) + 46px);left:var(--side);pointer-events:none;
  color:var(--gold);font:580 clamp(15px,min(4.5vw,2.8vh),24px)/1.1 Onest,Arial,sans-serif;
  text-shadow:var(--shade),0 0 3px #010817
}
#garden :is(header,footer){
  position:absolute;left:var(--side);right:max(var(--side),env(safe-area-inset-right));
  display:flex;align-items:center;gap:12px;pointer-events:none
}
#garden header{top:max(14px,2.4vh,env(safe-area-inset-top));gap:4px}
#garden footer{bottom:max(18px,3.8vh,env(safe-area-inset-bottom))}
#garden :is(button,b,strong){font:inherit}
#garden button{
  position:relative;cursor:pointer;pointer-events:auto;color:#fff;text-shadow:inherit;
  border:none;background:none;border-radius:0;min-width:44px;min-height:44px;padding:0 .65em;
  touch-action:none;box-shadow:none;transition:color .16s
}
#garden header button{display:grid;place-items:center;padding:0;font-size:23px;font-weight:420}
#garden button svg{width:24px;height:24px;fill:currentColor;filter:drop-shadow(0 1px 4px #030816)}
#garden button.primary{color:var(--gold);font-weight:620}
#garden button:is(:hover,:focus-visible){color:var(--gold);filter:none}
#garden button:active{color:white}
#garden button:focus-visible{outline:1px solid currentColor;outline-offset:3px}
#garden output{
  display:flex;align-items:center;gap:.56em;margin-right:auto;font-size:1.04em;
  letter-spacing:.016em;line-height:1;font-variant-numeric:tabular-nums
}
#garden output b{font-size:1.75em;font-weight:530;letter-spacing:-.04em}
#garden output :first-child,#garden output :nth-child(2){color:var(--gold)}
#garden output i{width:1px;height:1.35em;background:#ffffffe3;box-shadow:0 1px 3px #11192d;transform:skewX(-11deg)}
#garden footer b{margin-right:auto;max-width:60%;text-wrap:balance;font-size:.95em;line-height:1.4}
#garden footer button{font-size:1.09em;min-width:6em;min-height:clamp(48px,7vh,65px)}
#garden :is(section,footer) button:after{
  position:absolute;content:"";inset:auto 0 0;height:1px;background:currentColor;opacity:.65;
  box-shadow:0 1px 4px #07122199
}
#garden :is(section,footer) .primary:after{opacity:1}
#garden :is(section,footer) button:focus-visible{outline:0}
#garden :is(section,footer) button:focus-visible:after{height:2px;opacity:1}
#garden:not([data-practice=yes]) .practice,#garden[data-mode=drill] header output,
#garden:not([data-mode=drill]) :is(.marks,.target,.cursor,.gauge),#garden:not([data-phase=serve]) .gauge,
#garden[data-phase=play] .cursor,
#garden[data-mode=drill][data-phase=serve] footer b{display:none}
#garden .practice{white-space:nowrap}
#garden[data-phase=play] .target{opacity:.62}
#garden:is([data-phase=point],[data-phase=over]) .cursor{width:8px;height:8px;background:#102b47;border-width:1px}
#garden .marks{margin-right:auto;white-space:nowrap;font-variant-numeric:tabular-nums}
#garden .marks strong{color:var(--gold);margin-left:.55em}
#garden .target,#garden .cursor{pointer-events:none;position:absolute;left:0;top:0;border-radius:50%}
#garden .target{
  background:radial-gradient(ellipse closest-side,#ffdf5b 0 38%,#fffbdc 39% 42%,#1b98959c 45% 84%,#6bfff0 89% 99%,transparent 100%);
  filter:drop-shadow(0 1px 2px #031b3c)
}
#garden .cursor{width:13px;height:13px;border:2px solid white;box-shadow:0 0 0 2px #11335a;background:#11335a63}
#garden .cursor:after{content:"";position:absolute;inset:36%;background:white}
#garden .gauge{width:min(23em,65%);margin-right:auto;font-size:clamp(13px,2.1vh,19px);font-weight:530}
#garden .gauge div{height:6px;margin:10px 0 6px;background:#dae6ff8f;position:relative;border-radius:6px}
#garden .gauge i,#garden .gauge em{position:absolute;top:0;bottom:0;background:#4cebd6;border-radius:4px}
#garden .gauge i:after{content:"";position:absolute;inset:-1px var(--edge,30%);background:var(--gold);border-radius:2px}
#garden .gauge em{width:4px;top:-6px;bottom:-6px;margin-left:-2px;background:white;box-shadow:0 0 4px #00102e}
#garden aside{
  position:absolute;inset:0;display:grid;align-items:center;padding:max(20px,4vh) max(6vw,var(--side));
  background:linear-gradient(90deg,#050c20ca,#050c2087 41%,#050c2021 81%);
  overflow:auto;touch-action:pan-y
}
#garden aside *{touch-action:pan-y}
#garden section{width:min(28em,100%);line-height:1.45}
#garden h2{
  color:white;margin:0 0 .45em;font:520 clamp(28px,min(4.5vw,6.3vh),58px)/1.1 Onest,Arial,sans-serif;
  letter-spacing:-.035em
}
#garden h2:before{content:"";display:block;width:1.12em;height:2px;background:var(--gold);margin-bottom:.49em}
#garden p{font-weight:450;line-height:1.37;margin:.86em 0;white-space:pre-line;text-wrap:pretty}
#garden section button{display:inline-flex;padding:0 .27em;margin:.55em 1.15em 0 0}
@media(max-width:580px){
  #garden header{gap:0}
  #garden output{gap:.44em;font-size:14px}
  #garden footer{gap:9px}
  #garden footer button{min-width:5.25em;padding:0 .22em;font-size:15px}
  #garden footer b{font-size:13px}
  #garden aside{background:linear-gradient(90deg,#050c20b8,#050c208f)}
  #garden section button{margin-right:.67em}
}
@media(max-height:490px){
  #garden footer{bottom:max(10px,env(safe-area-inset-bottom))}
  #garden header{top:max(5px,env(safe-area-inset-top))}
  #garden h2{font-size:1.62em}
  #garden aside{padding:18px var(--side)}
  #garden section{width:min(37em,100%)}
  #garden p{font-size:14px;line-height:1.27}
  #garden .cue{top:calc(max(5px,env(safe-area-inset-top)) + 44px)}
}
</style>`+'<canvas aria-label="Искра внизу, Павел на дальней половине корта"></canvas>'+
    '<header><div class="marks" aria-live="polite"><span></span><strong></strong></div><output aria-label="Счёт"><span>Искра</span><b>0</b><i aria-hidden="true"></i><b>0</b><span>Павел</span></output>'+
    '<button aria-label="Как играть">?</button><button aria-label="Пауза"><svg viewBox="0 0 24 24"><path d="M7 4h2v16H7zM15 4h2v16h-2z"/></svg></button>'+
    '<button aria-label="Выйти из сада"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M6 18 18 6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></button></header>'+
    '<div class="target"></div><div class="cursor"></div><footer><b></b><div class="gauge"><span></span><div><i></i><em></em></div></div><button class="practice">На точность</button><button hidden>Свеча</button><button class="primary">Подать</button></footer>'+
    '<aside hidden><section><h2></h2><p></p><button class="primary"></button><button hidden>Сыграть с профи</button><button>Выйти</button></section></aside>';
  document.body.append(root);root.showModal();
  const el=q=>root.querySelector(q);
  const [help,pause,exit,practice,lob,hit,again,expert,leave]=root.querySelectorAll('button');
  const [own,away]=root.querySelectorAll('output b');
  const shade=el('aside'),hint=el('footer b'),flat=el('canvas');
  let canvas=opts.world?.renderer.domElement||flat;
  const previous=canvas.parentElement,call=document.createElement('span');
  root.dataset.render=opts.world?'webgl':'flat';
  if(opts.world){
    flat.replaceWith(canvas);
    if(!opts.direct){
      exit.setAttribute('aria-label','Вернуться в сад');leave.textContent='Вернуться в сад';
    }
    call.className='cue';call.setAttribute('aria-live','polite');canvas.after(call);
  }
  const backdrop=document.createElement('canvas');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch=matchMedia('(pointer:coarse)').matches;
  const {sin,cos,abs,min,max,PI,hypot,sqrt}=Math;
  const tau=2*PI,clamp=(n,a,b)=>max(a,min(b,n)),mix=(a,b,t)=>a+(b-a)*t;
  let c,W,H,mid,top,bottom,unit,vert,scale,pixel,raf=null,last=0,clock=0,closed=false;
  const depth=y=>1/(1+.036*y);
  const X=(x,y)=>mid+unit*x*depth(y), Y=(y,z=0)=>bottom-((bottom-top)*.086*y+z*vert)*depth(y);
  const P=(x,y,z=0)=>[X(x,y),Y(y,z)];
  const grad=(x,y,w,h,...colors)=>{
    const g=c.createLinearGradient(x,y,w,h);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  };
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function oval(x,y,w,h,color,a=0){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill();
  }
  function poly(points,fill,stroke,width=1){
    c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
  }
  const line=(a,b,color,width)=>poly([a,b],null,color,width);
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    rect(x-r,y-r,2*r,2*r,g);
  }
  function text(s,x,y,size,color='#fff',weight=750){
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;
    c.font=weight+' '+size+'px Onest,Arial,sans-serif';c.fillText(s,x,y);
  }
  function spot(x,y,r){
    glow(x,y,r*6,'#ffb32da8');oval(x,y,r,r*1.14,'#ffef9f');oval(x,y,r*.54,r*.6,'#fffef2');
  }
  function scenery(){
    let seed=127;
    const random=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
    const night=grad(0,0,0,bottom,'#0e1737','#5c609f','#e1989f','#829dd7');
    rect(0,0,W,H,night);
    glow(mid,H*.31,H*.34,'#fcc7aa89');
    for(let i=0;i<200;i++)oval(W*random(),H*.26*random(),.7,.7,'#e3f6ffd4');
    // Warm office windows, cold edges and staggered rooflines beyond the garden.
    for(let layer=0;layer<2;layer++){
      const size=H*(.006+.0025*layer);
      for(let x=-size*2;x<W;){
        const cols=3+Math.floor(random()*6),w=cols*size;
        const y=top-H*(.05+random()*.094-.02*layer+.034*abs(x-mid)/mid);
        rect(x,y,w,H*.42,layer?'#213569':'#3e5283');
        rect(x,y,w,2,'#acccf6');
        rect(x+w*.14,y-size*.41,w*.3,size*.4,'#293969');
        if(random()>.64){line([x+w*.21,y],[x+w*.21,y-2*size],'#33406c',1);spot(x+w*.21,y-2*size,1)}
        for(let j=0;j<cols;j++){
          rect(x+j*size,y+1,1,H*.4,'#181f41');
          for(let row=0;row<20;row++)rect(x+(j+.1)*size,y+(row+.35)*size,size*.76,size*.6,
            random()>.73?(random()>.56?'#ffdda0':'#eea771'):(random()>.55?'#345482':'#223a6c'));
        }
        x+=w+size*random();
      }
    }
    const base=top+H*.026,roof=min(top-H*.198,Y(20,2.7)-H*.078),r=min(W*.35,H*.415);
    // Glazed orangery. Its curved ribs carry a snow cap and lamps, with
    // silhouettes of banana leaves inside rather than a second skyline.
    function arch(){
      c.beginPath();c.moveTo(mid-r,base);c.lineTo(mid-r,roof+H*.065);
      c.bezierCurveTo(mid-r*.93,roof-H*.024,mid+r*.93,roof-H*.024,mid+r,roof+H*.065);
      c.lineTo(mid+r,base);
    }
    arch();c.fillStyle=grad(0,roof,0,base,'#39567c','#f0b06c','#865573');c.fill();
    c.save();c.clip();
    for(let j=0;j<18;j++){
      const x=mid+r*(random()*2-1),y=base-H*(.03+.048*random());
      line([x,base],[x,y],'#3e3750',2);
      for(let i=0;i<8;i++){
        const a=tau*i/8,h=(.016+random()*.014)*H;
        oval(x+h*.72*cos(a),y+h*.61*sin(a),h,.21*h,j%2?'#303b52':'#41445c',a);
      }
    }
    for(let i=-7;i<=7;i++){
      const x=mid+i*r/7;
      line([x,base],[x,roof],i%2?'#425677':'#1f3554',max(1.3,H*.003));
      if(i%2){line([x,roof],[x,roof+.073*H],'#5d4854',1);spot(x,roof+.074*H,H*.004)}
    }
    for(const y of [roof+.033*H,roof+.058*H,base-H*.04])rect(mid-r,y,2*r,H*.004,'#394460');
    c.restore();arch();c.strokeStyle='#cce3ff';c.lineWidth=H*.009;c.stroke();
    glow(mid,roof+.052*H,.09*H,'#ffbb6c69');
    function pine(x,y,h){
      const size=h*.23;
      rect(x-h*.02,y-h*.33,h*.04,h*.33,'#493e54');
      for(let j=7;j>=0;j--){
        const v=(j+1)/8,a=y-h+h*j*.101,b=a+h*(.12+.107*v),w=size*v;
        for(const d of [-1,1]){
          const edge=x+d*w;
          poly([[x,a],[edge,b],[edge-d*w*.41,b-h*.027],[edge-d*w*.14,b+h*.022],[x,b-h*.01]],
            d===1?'#182e54':'#244570');
          poly([[x,a-h*.013],[x+d*w*.58,b-h*.073],[edge,b-h*.01],[x+d*w*.67,b-h*.028],
             [x+d*w*.76,b-h*.004],[x+d*w*.28,b-h*.041],[x,b-h*.033]],
             d===1?'#8aaad7':'#cadeff');
          if(j%2&&h>H*.16)spot(x+d*w*(.26+.54*random()),b-.017*h,max(1,h*.0058));
        }
      }
    }
    rect(0,top-H*.008,W,H,grad(0,top,0,H,'#c7ddff','#638ac4','#cedef7','#7388bb'));
    for(const d of [-1,1]){
      for(let i=0;i<9;i++){
        const x=mid+d*(r*.64+random()*mid*.94);
        pine(x,base,H*(.06+random()*.22));
      }
      // Snow banks banked against the outer wall and the path lights.
      for(let i=0;i<140;i++){
        const y=random()*20;
        oval(X(d*(5.2+random()*2.2),y),Y(y),H*(.03+random()*.08),H*.011,
          random()>.4?'#b3c9f3':'#d9e8ff');
      }
      for(const y of [19,13,7,1]){
        const x=X(d*6.2,y),k=depth(y)*H*.002;
        rect(x-2*k,Y(y)-71*k,4*k,71*k,'#1c3555');
        rect(x-6*k,Y(y)-83*k,12*k,15*k,'#ffdb8d');
        glow(x,Y(y)-77*k,32*k,'#ffad45b0');
        poly([[x-10*k,Y(y)-83*k],[x,Y(y)-93*k],[x+10*k,Y(y)-83*k]],'#152441');
        line([x-9*k,Y(y)-85*k],[x,Y(y)-94*k],'#edfaff',2*k);
      }
      pine(X(d*7.7,10),Y(10)+.026*H,H*.4);
      pine(X(d*7.2,2),Y(2)+.052*H,H*.52);
    }
    // The snow stops at the glass. The playing area is brushed blue turf.
    turf(c,P,2.2*scale,.42);
    poly([P(-5,0),P(-5,20),P(5,20),P(5,0),P(-5,0)],null,'#daeaff',2*scale);
    // Glass panels and the snow-covered top rail, with narrow specular seams.
    function glass(a,b){
      const l=P(...a),r=P(...b),u=P(...a,2.7),v=P(...b,2.7);
      poly([l,u,v,r],grad(u[0],u[1],l[0],l[1],'#a0dcff42','#1040724f','#bcecff55'),'#346190',1.2*scale);
      for(const f of [.15,.28]){
        const along=(x,y,t)=>x.map((s,i)=>mix(s,y[i],t));
        poly([along(u,v,f),along(u,v,f+.061),along(l,r,f+.295),along(l,r,f+.25)],'#e4faff24');
      }
      line(l,u,'#173867',3*scale);line(u,v,'#f3fcff',2*scale);line(l,r,'#adefff',2*scale);
    }
    for(let x=-5;x<5;x+=2)glass([x,20],[x+2,20]);
    for(const d of [-1,1]){
      for(let y=20;y>0;y-=2)glass([d*5,y],[d*5,y-2]);
      line(P(d*5,0),P(d*5,0,2.7),'#234c7c',5*scale);
      for(let y=0;y<=20;y+=2)spot(...P(d*5,y,2.72),2.6*scale);
    }
    rect(0,0,W,top*.55,grad(0,0,0,top*.55,'#071024dc','#07102400'));
    rect(0,bottom-14*scale,W,H-bottom+14*scale,grad(0,bottom-14*scale,0,H,'#0d194000','#08162de0','#070d21'));
  }
  function resize(){
    W=root.clientWidth;H=root.clientHeight;mid=W*.5;scale=clamp(H/720,.62,1.65);
    bottom=H-max(H*.121,69);top=H*(W<H?.32:.343);
    unit=min(W*.092,H*.12);vert=min(H*.086,unit*1.31);
    pixel=model?gardenScale(W,H,2,2400000):min(devicePixelRatio,2,sqrt(2400000/(W*H)));
    if(model){model.fit();return}
    for(const target of [canvas,backdrop]){
      target.width=W*pixel;target.height=H*pixel;
      c=target.getContext('2d',{alpha:false});
      c.setTransform(pixel,0,0,pixel,0,0);c.lineCap='round';c.lineJoin='round';
    }
    scenery();c=canvas.getContext('2d');
  }
  function path(d,fill,edge,width=1.5){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(p)}
  }
  function paddle(x,y,a,player){
    c.save();c.translate(x,y);c.rotate(a);
    line([0,5],[0,-24],'#101832',8);
    for(let i=0;i<5;i++)line([-3,4-4*i],[3,2-4*i],'#ecf2ff',2.4);
    path('M0 -16 Q-22 -35 -16 -51 C-11 -68 14 -65 17 -49 Q19 -33 0 -16Z',
      grad(-18,-45,18,-34,'#0a1a31','#425580','#172342'),player?'#ffdc50':'#ff9670',4);
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(abs(i)+abs(j)<4)oval(i*5,-43+j*5,1.52,1.52,'#a8c9fc');
    path('M-8 -31L0 -25L8 -31',null,player?'#ffdc50':'#ff9670',2.8);
    c.restore();
  }
  const scarf=['#cc1521','#73b8dd','#a75ed9','#f1a623','#2db7c9','#fff5dc','#2b3152','#473181'][opts.skin]||'#cc1521';
  function player(body,me){
    const x=X(body.x,body.y),y=Y(body.y);
    const k=depth(body.y)*min(unit/76,vert/61);
    const stride=clamp(body.dx/6,-1,1);
    const foot=sin(clock*18)*stride;
    const strike=sin(PI*clamp(body.swing/.31,0,1));
    const breathe=reduced?0:sin(clock*3.1)*1.3;
    c.save();c.translate(x,y);c.scale(k,k);
    oval(-7,1,39,9,'#06143950');oval(0,0,30,6,'#03163588');
    const ink='#1c1c37',wool=grad(-36,-90,26,-32,'#fff2c6','#fff9ec','#cab2a8','#8e7070');
    for(const d of [-1,1]){
      const a=d*17+10*foot*d,b=-4-abs(foot)*7*(foot*d>0?1:0);
      line([d*12,-34],[a,b-5],ink,14);line([d*12,-34],[a,b-5],me?wool:'#243059',10);
      oval(a,b,me?8:11,6,ink);oval(a,b-1,me?7:10,4,me?'#52394a':'#dceaff');
    }
    c.translate(0,breathe-3*abs(foot));c.rotate(stride*.088+strike*.05*body.side);
    const side=body.side;
    line([-side*18,-61],[-side*(33+9*strike),-38-16*strike],me?wool:'#222c50',12);
    oval(-side*(33+9*strike),-38-16*strike,7,7,me?ink:'#e69b71');
    if(me){
      path('M-21 -69 Q-32 -54 -29 -31L-33 -33Q-28 -13 0 -16Q28 -13 30 -40L26 -36Q26 -67 17 -72Z',wool,ink,2);
      path('M-6 -38Q-17 -41 -10 -54L-6 -50Q6 -50 9 -34Q6 -29 -3 -28Z','#ffffea','#cbac9a');
      // Curved ridged horns, ears and a loose scarf end follow the lunge.
      c.save();c.translate(0,-81);c.rotate(-.08*side+strike*.15*side);
      for(const d of [-1,1]){
        c.save();c.scale(d,1);
        path('M9 -16Q15 -46 34 -47Q25 -35 24 -13Z',grad(13,-36,25,-31,'#412637','#996447','#492f32'),ink,2);
        for(let i=0;i<4;i++)line([13+i*3,-23-6*i],[22+i*1.6,-21-6*i],'#e8aa736b',1.8);
        path('M21 -8Q37 -21 51 -17Q42 3 19 1Z',wool,ink,2);
        path('M23 -5Q37 -16 45 -14Q34 -2 23 -4','#da937b');
        c.restore();
      }
      path('M-24 -16Q-15 -32 0 -25L-4 -31Q8 -29 12 -23Q32 -20 27 3L30 1L22 15Q-2 26 -20 16L-29 1L-26 4Z',
        grad(-17,-22,5,21,'#fffaf0','#f7e7c9','#ceb2a6'),ink,2);
      c.restore();
      c.save();c.translate(-18,-66);c.rotate(.51+stride*.61+foot*.12);
      path('M-6 0H7L5 38L0 35L-2 40L-7 37Z',scarf,ink,2);
      rect(-6,27,11,3,'#ffcb71');c.restore();
      path('M-26 -75Q0 -64 25 -75Q31 -67 24 -60Q-4 -52 -27 -63Z',scarf,ink,2);
      path('M-24 -70Q-3 -61 24 -70',null,'#ffffff6b',2);
    }else{
      const cloth=grad(-20,-79,19,-28,'#7185a4','#2e4371','#172543');
      path('M-31 -66Q-28 -87 0 -85Q28 -87 31 -66L23 -59L20 -30L0 -27L-20 -30L-23 -59Z',cloth,ink,2);
      path('M-7 -67H7V-57L0 -53L-7 -57Z','#ffe17a');rect(-4,-64,8,2,ink);rect(-1,-62,2,5,ink);
      line([-25,-74],[-15,-79],'#fae197',3);line([25,-74],[15,-79],'#fae197',3);
      c.save();c.translate(0,-99);
      oval(0,0,20,23,grad(-13,-8,14,9,'#ffdaa0','#e79c6f','#aa6656'));
      path('M-20 1Q-28 -28 0 -26Q20 -25 19 -15L23 -17L19 0L13 -12Q-8 -7 -16 -13Z','#362032');
      path('M-20 1Q-11 13 0 11Q12 10 20 1Q14 23 0 23Q-17 22 -20 1','#422737');
      path('M-6 12Q1 14 7 11Q2 19 -6 12','#fff0e7');
      for(const d of [-1,1]){
        oval(d*8,0,3.8,3.6,'#fff3d8');oval(d*8+stride,1,2.4,3,ink);
        line([d*4,-5],[d*13,-7],'#4c2832',2.8);
      }
      c.restore();
    }
    // Move the hand towards the ball, then rotate the forearm through contact.
    const ready=ball.to===body&&phase==='play'?clamp((.24-ball.time)/.19,0,1):0;
    const contact=ready||clamp((body.swing-.16)/.15,0,1);
    const angle=side*mix(.83-strike*1.05,1.31,contact);
    const dx=ready?ball.where-body.x:body.reach;
    const hand=[mix(side*(35+11*strike),side*clamp(abs(dx)*unit*depth(body.y)/k-41,9,55),contact),
      mix(-47-strike*13,10-clamp(vert*depth(body.y)/k*(ready?.75:body.height),42,80),contact)];
    line([side*20,-64],hand,me?wool:'#54698e',13);
    paddle(hand[0],hand[1],angle,me);
    oval(...hand,7,7,me?ink:'#eba574');
    c.restore();
  }
  function net(){
    const a=P(-5,10),b=P(5,10),n=Y(10,.94);
    poly([a,[a[0],n],[b[0],n],b],'#0a14376e');
    const gap=max(4,unit*.093);
    for(let x=a[0];x<b[0];x+=gap)line([x,n],[x,a[1]],'#050f2da1',1);
    for(let y=n;y<a[1];y+=gap*.68)line([a[0],y],[b[0],y],'#081334a6',1);
    line([a[0],n],[b[0],n],'#fcf9e9',4*scale);
    for(const x of [a[0],b[0]]){
      line([x,a[1]],[x,n-4],'#122345',8*scale);
      line([x,n-3],[x,n+3],'#ffd367',8*scale);
    }
  }
  const targetRing=el('.target'),cursor=el('.cursor'),gauge=el('.gauge'),needle=el('.gauge em');
  const hero={y:2.4,x:-1.6},pavel={y:17.6,x:.8};
  const keys=new Set();
  const ball={},trail=[],ripples=[];
  let model=opts.world?match3D(opts.world):null;
  let a=0,b=0,rally=0,phase,hold=0,finger,aim,buffer=0,high=false,status='',message='',until=0;
  let startY,depthStart,depthAim;
  let pro=false,unlocked=!!window.iskraLife?.found('padel');
  let audio,drill=null;
  // Five diagonal serves. Distances and scoring radii are in court metres.
  const targets=[[2.4,14.3],[3.6,15.5],[1.24,13],[3.32,13.38],[2.04,15.7]];
  const seriesKey='iskra.padel.precision.1';
  function seriesBest(){
    try{
      const n=Number(localStorage.getItem(seriesKey));
      if(Number.isInteger(n)&&n>=0&&n<=15)return n;
    }catch{}
    return 0;
  }
  function beginSeries(start){
    stop();sleep();pro=false;a=b=0;
    drill=start?{turn:0,total:0,perfect:0,best:seriesBest()}:null;
    ready();resume();
  }
  function setupServe(){
    const d=drill,[x,y]=targets[d.turn];
    d.tx=d.turn%2?-x:x;d.ty=y;d.x=d.tx;d.y=y;d.depth=false;
    setGauge();
  }
  function setGauge(){
    const d=drill;
    d.elapsed=0;d.span=d.depth?5.2:4.9;
    // A horizontal sweep only traverses the opposite service box.
    d.start=d.depth?11.7:d.tx<0?-4.95:.05;
    const at=((d.depth?d.ty:d.tx)-d.start)/d.span;
    // After the first lock, show the playable slice of each ring.
    const off=d.depth?(d.x-d.tx)**2:0;
    const rim=sqrt(max(0,1.15**2-off)),gold=sqrt(max(0,.46**2-off));
    const band=gauge.querySelector('i');
    band.style.left=(at-rim/d.span)*100+'%';
    band.style.width=200*rim/d.span+'%';
    band.style.setProperty('--edge',(rim?50*(1-gold/rim):50)+'%');
    gauge.querySelector('span').textContent=(d.depth?'Глубина':'Направление')+(touch?'':'   ·   Пробел');
    hit.textContent=d.depth?'Подать':'Выбрать';
    aimServe(0);
  }
  function project(x,y){return model?model.project(x,y):P(x,y)}
  function aimServe(dt){
    const d=drill;
    d.elapsed+=dt;
    const f=1-abs(1-(d.elapsed*(.68+d.turn*.065)%2));
    if(d.depth)d.y=d.start+f*d.span;else d.x=d.start+f*d.span;
    const [x,y]=project(d.x,d.y);
    cursor.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)';
    needle.style.left=100*f+'%';
  }
  function positionTarget(){
    const {tx,ty}=drill,[x,y]=project(tx,ty);
    const w=project(tx+1.15,ty)[0]-x,h=project(tx,ty-1.15)[1]-project(tx,ty+1.15)[1];
    Object.assign(targetRing.style,{left:x-w+'px',top:y-h/2+'px',width:2*w+'px',height:h+'px'});
    if(phase==='serve')aimServe(0);
    else if(phase!=='play'){
      const [a,b]=project(ball.x,ball.y);
      cursor.style.transform='translate('+a+'px,'+b+'px) translate(-50%,-50%)';
    }
  }
  function gradeServe(x,y){
    const d=drill,distance=hypot(x-d.tx,y-d.ty);
    const points=distance<=.46?3:distance<=1.15?1:0;
    d.total+=points;if(points===3)d.perfect++;
    if(d.turn===4&&d.total>d.best){
      try{localStorage.setItem(seriesKey,String(max(d.total,seriesBest())))}catch{}
    }
    stop();phase='point';hold=1.4;
    status=points===3?'Точно в центр!  +3':points?'В круге!  +1':'Мимо круга';
    note('До центра '+distance.toFixed(2).replace('.',',')+' м',hold);
    tone(points?587:262,.3,.058,points===3?1174:points?754:174);
    update();
  }
  function tone(f,length,volume,to=f){
    if(!audio||audio.state!=='running'||document.hidden)return;
    const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
    osc.frequency.value=f;osc.frequency.exponentialRampToValueAtTime(to,t+length);
    gain.gain.setValueAtTime(volume,t);gain.gain.exponentialRampToValueAtTime(.0001,t+length);
    osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(t+length+.01);
  }
  function note(label,life=.9){message=label;until=clock+life}
  function update(){
    root.dataset.phase=phase;root.dataset.mode=drill?'drill':pro?'pro':'normal';
    root.dataset.practice=!drill&&!pro&&!a&&!b&&phase==='serve'?'yes':'no';
    if(drill){
      el('.marks span').textContent='Подача '+(drill.turn+1)+'/5';
      el('.marks strong').textContent=drill.total+' / 15';
    }
    own.textContent=a;away.textContent=b;
    hit.textContent=phase==='serve'?'Подать':'Удар';
    lob.hidden=!!drill||phase!=='play';
    hit.hidden=phase==='point'||phase==='over'||!!drill&&phase==='play';
  }
  function ready(){
    phase='serve';rally=0;buffer=0;until=0;hold=0;
    trail.length=ripples.length=0;
    const d=(drill?drill.turn:a+b)%2===0?1:-1;
    Object.assign(hero,{x:-1.6*d,y:2.4,dx:0,dy:0,swing:0,side:d,reach:0,height:0,contact:7.6});
    Object.assign(pavel,{x:.86*d,dx:0,swing:0,side:-d,reach:0,height:0});
    Object.assign(ball,{x:hero.x+.84*d,y:hero.y,z:.9,to:null});
    update();if(drill)setupServe();
  }
  const gravity=9.81;
  // Solve the arc for a first bounce inside the service lines. A wide drive
  // can then hit the side glass on the way to the receiver. Predict that
  // rebound with the same energy loss used by the collision step below.
  const restitution=.78;
  // The marker, queued shot and swing use the same reach and timing.
  const reach=1.27,lead=.045,late=.109,prepare=reduced?.83:.63;
  function strike(){
    const dx=(ball.time>0?ball.where:ball.x)-hero.x;
    const near=abs(dx)<=reach;
    // After the rear glass, the ball can bounce twice before getting
    // back to a player standing at the net. Prompt a retreat in time.
    const retreat=ball.vy>0&&ball.to===hero&&ball.bounces>0&&
      ball.time-lead>(ball.vz+sqrt(max(0,ball.vz**2+2*gravity*(ball.z-.1))))/gravity;
    const timed=!retreat&&ball.time<prepare+lead&&ball.time>-late;
    const armed=timed&&(finger!=null||buffer>0&&ball.time<buffer+lead);
    return {dx,near,timed,armed,retreat};
  }
  function markerScale(shot){
    return !reduced&&shot.near&&shot.timed?1+.24*clamp((ball.time-lead)/prepare,0,1):1;
  }
  function intercept(){
    ball.time=(ball.to.y-ball.y)/ball.vy;
    const end=ball.x+ball.vx*ball.time;
    ball.where=abs(end)>5?Math.sign(end)*(5-(abs(end)-5)*restitution):end;
  }
  function send(from,loft=false){
    const serve=phase==='serve',me=from===hero,receiver=me?pavel:hero;
    const volley=me&&!serve&&!ball.bounces;
    const left=keys.has('ArrowLeft')||keys.has('KeyA'),right=keys.has('ArrowRight')||keys.has('KeyD');
    const steer=Number(right)-Number(left)||(finger!=null?Math.sign(ball.x-hero.x):0);
    const direction=(me&&steer)||(receiver.x>=0?-1:1);
    const cross=me&&!serve&&!loft&&abs(ball.x)>1&&Math.sign(ball.x)!==direction;
    const target=drill?drill.x:serve?-Math.sign(hero.x)*1.95:
      me?direction*(loft?3.16:4.7):
      pro?direction*[4.5,2.4,4.76,3.55][((a+b)*3+(rally-1)/2)%4]:
      rally===1?direction*[4.82,2.4,3.88,-3.3,4.82][(a+b)%5]:direction*[2.1,4.76,3.54,1.4][(a+b+rally)%4];
    const landing=drill?drill.y:me?(serve?14.6:loft?16.1:15.1):4.9;
    const t=serve?1.12:me?(loft?1.55:1.01)-.032*(hero.y-2.4):pro?1.1-min(.13,rally*.022):1.19-min(.21,rally*.022);
    const vx=(target-ball.x)/t,vy=(landing-ball.y)/t;
    Object.assign(ball,{vx,vy,vz:gravity*t/2-ball.z/t,age:0,bounces:0,to:receiver});
    intercept();
    from.swing=.31;from.reach=ball.x-from.x;from.height=ball.z;from.contact=10-ball.y;
    if(!model)from.side=from.reach<0?-1:1;
    phase='play';rally++;buffer=0;until=0;
    if(volley)note('С лёта!',.46);
    else if(cross)note('По диагонали!',.45);
    if(!serve)flash(me?(cross?'#ffe16a':'#fffad9'):'#bce7ff',true);
    tone(loft?485:cross?415:329,.126,.112,102);tone(137,.138,.07,64);
    trail.length=0;update();
  }
  function finish(win,reason){
    if(win)a++;else b++;
    stop();phase=a===5||b===5?'over':'point';hold=1.65;
    status=win?'Очко Искры':'Очко Павла';
    note(reason,hold);
    tone(win?587:262,.33,.06,win?880:174);
    update();
    if(a===5&&!unlocked){unlocked=true;window.iskraMilestone?.('padel')}
    if(phase==='over')show('result');
  }
  function action(loft){
    if(!shade.hidden)return;
    const sound=typeof opts.sound==='function'?opts.sound():opts.sound;
    if(sound!==false)try{
      audio??=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    }catch{}
    if(drill){
      if(phase!=='serve'||drill.elapsed<.12)return;
      if(!drill.depth){drill.depth=true;setGauge();return}
    }
    if(phase==='serve'){send(hero);return}
    if(phase!=='play'||ball.to!==hero)return;
    high=loft;buffer=prepare;
    if(ball.time>=buffer+lead)note('Ещё рано',min(.34,ball.time-buffer-lead));
  }
  function move(body,target,speed,dt){
    const d=clamp(target-body.x,-speed*dt,speed*dt);
    const x=clamp(body.x+d,-4.15,4.15);
    body.dx=(x-body.x)/dt;body.x=x;
    body.swing=max(0,body.swing-dt);
  }
  function flash(color,impact=false){
    if(reduced)return;
    if(model)ripples[0]={x:ball.x,y:ball.z,z:10-ball.y,t:clock,color,impact};
    else ripples.push({x:X(ball.x,ball.y),y:Y(ball.y,ball.z),t:clock,color});
  }
  function step(dt){
    clock+=dt;
    if(phase==='point'){
      hold-=dt;
      if(hold<=0){
        if(drill&&drill.turn===4){phase='over';update();show('result')}
        else{if(drill)drill.turn++;ready()}
      }
      return;
    }
    if(phase!=='play')return;
    const me=ball.to===hero;
    const steer=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'));
    move(hero,drill?hero.x:finger!=null?aim:hero.x+steer*.5,7.8,dt);
    if(opts.world&&!drill){
      // Re-solve the intercept as the player comes to the net. Waiting
      // for a floor bounce is mandatory on the serve only.
      const advance=finger!=null?depthAim-hero.y:Number(keys.has('KeyW'))-Number(keys.has('KeyS'));
      const y=clamp(hero.y+clamp(advance,-4.1*dt,4.7*dt),1.65,7.8);
      hero.dy=(y-hero.y)/dt;hero.y=y;
      if(me&&hero.dy)intercept();
    }
    // Pavel guards the line, then anticipates a cross on the next exchange.
    // He shifts before contact, so his open corner is visible to the player.
    const delay=rally===1?.06:pro?.14:.22;
    const guard=pro?clamp(ball.where*(rally%4===2?.46:-.46),-1.75,1.75):0;
    const goal=drill?pavel.x:me?guard:ball.age<delay?pavel.x:ball.where;
    const chase=pro?max(2.6,4.1-.24*max(0,rally-3)):max(2,3.34-.18*max(0,rally-3));
    move(pavel,goal,me?2.45:chase,dt);
    // A queued swing can reach contact part-way through this substep.
    // Check the window before consuming the final fraction of the buffer.
    const queued=buffer>0&&ball.time<buffer+lead;
    buffer=max(0,buffer-dt);
    ball.age+=dt;ball.time-=dt;
    const prev=ball.y;
    ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
    ball.z+=ball.vz*dt-gravity*dt*dt/2;ball.vz-=gravity*dt;
    if((prev-10)*(ball.y-10)<=0&&ball.z<.925+.06*(ball.x/5)**2)return finish(me,'Мяч попал в сетку');
    if(drill&&ball.z<=0){
      // Rewind the fractional step to the instant of first contact.
      const over=2*ball.z/(ball.vz-sqrt(max(0,ball.vz**2+2*gravity*ball.z)));
      ball.x-=over*ball.vx;ball.y-=over*ball.vy;ball.z=0;
      return gradeServe(ball.x,ball.y);
    }
    if(ball.z<=0){
      if(++ball.bounces===2)return finish(!me,'Второй отскок');
      ball.z=0;ball.vz*=-.71;
      tone(216,.11,.08,94);flash('#abebff');
    }
    if(drill)return;
    if(abs(ball.x)>5||ball.y<0||ball.y>20){
      if(!ball.bounces)return finish(me,'Сначала мяч должен коснуться корта');
      const rear=ball.y<0||ball.y>20;
      if(abs(ball.x)>5){ball.x=5*Math.sign(ball.x);ball.vx*=-restitution}
      if(rear){
        ball.y=clamp(ball.y,0,20);ball.vy*=-restitution;
        // Iskra can rescue a late ball on its way back from the rear glass.
        // Pavel commits to his first attempt and cannot cover both angles.
        if(me)intercept();
      }
      flash('#ffe27f');tone(935,.25,.06,791);
      note(rear&&me?'Ещё шанс!':'От стекла!',.45);
    }
    const body=ball.to;
    if(ball.time>.23)body.side=ball.where>=body.x?1:-1;
    const gap=abs(body.x-ball.x);
    const volley=opts.world&&me&&ball.y>5.04&&ball.z<1.66;
    if((ball.bounces||volley)&&ball.time<lead&&ball.time>(me?-late:-.025)&&ball.z>.1){
      if(me){
        if(gap<=reach&&(queued||finger!=null))send(hero,queued&&high);
      }else if(gap<1.09)send(pavel);
    }
  }
  function match3D(world){
    const {T,scene,renderer,camera,hero:goat,pavel:actor,court}=world;
    const kit=window.iskraInteriorKit,parts=new T.Group();
    parts.name='Падел · Матч';scene.add(parts);
    const rear=court.rear,wallVisible=rear.visible;
    const fibres=goat.userData.beard?.material;
    rear.visible=false;
    const oldShadow=actor.shadow.visible,oldVisible=actor.body.visible;
    actor.body.visible=goat.visible=true;
    const flat=params=>new T.MeshBasicMaterial(params);
    const metal=(color,roughness=.4)=>new T.MeshStandardMaterial({color,roughness,metalness:.26});
    function add(geo,mat,parent=parts){
      const o=new T.Mesh(geo,mat);parent.add(o);return o;
    }
    function stamp(color){
      return courtMap(T,128,128,g=>{
        const v=g.createRadialGradient(64,64,0,64,64,64);
        v.addColorStop(0,color);v.addColorStop(.42,color+'9b');v.addColorStop(1,color+'00');
        g.fillStyle=v;g.fillRect(0,0,128,128);
      });
    }
    const plane=new T.PlaneGeometry(1,1),shade=stamp('#010824');
    function shadow(w,h,opacity){
      const o=add(plane,flat({map:shade,transparent:true,opacity,depthWrite:false}));
      o.rotation.x=-PI/2;o.scale.set(w,h,1);o.renderOrder=1;return o;
    }
    const goatShadow=shadow(1.47,2,.66),pavelShadow=shadow(1.63,1.05,.72);
    const feet=Array.from({length:6},()=>shadow(.31,.43,.85));
    const grip=metal(0x171d36),tape=metal(0xefe8d9);
    // Each face has perforations through both skins. The open rim is solid
    // and catches the floodlights even when the head turns edge-on.
    function racket(name,color){
      const r=new T.Group();parts.add(r);r.name=name;
      const stripe=flat({color});
      // Fixed parts sharing a finish move as one with the bat.
      const tube=(rad,length)=>new T.CylinderGeometry(rad,rad,length,12);
      add(tube(.028,.282).translate(0,.068,0),grip,r);
      const braces=[-1,1].map(side=>tube(.024,.193).rotateZ(-side*.56).translate(side*.049,.249,0));
      add(T.mergeGeometries(braces),tape,r);
      const pattern=courtMap(T,256,256,(g,w,h)=>{
        g.save();g.translate(128,128);
        g.beginPath();g.arc(0,0,124,0,tau);g.clip();
        g.fillStyle='#192339';g.fillRect(-128,-128,w,h);
        for(let i=-16;i<17;i++){
          g.strokeStyle=i%2?'#ffffff10':'#06122f40';g.lineWidth=7;
          g.beginPath();g.moveTo(-128,i*14-128);g.lineTo(128,i*14+128);g.stroke();
        }
        g.fillStyle=color;
        g.beginPath();g.moveTo(-125,18);g.lineTo(0,86);g.lineTo(125,18);g.lineTo(128,44);
        g.lineTo(0,112);g.lineTo(-128,44);g.fill();
        g.globalCompositeOperation='destination-out';
        for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)if(hypot(i,j)<4.4){
          g.beginPath();g.arc(i*23,j*23,6.6,0,tau);g.fill();
        }
        g.restore();
      });
      const face=new T.MeshStandardMaterial({map:pattern,alphaTest:.55,roughness:.43,side:2});
      const skins=[-1,1].map(s=>new T.PlaneGeometry(.387,.449).translate(0,.485,s*.024));
      add(T.mergeGeometries(skins),face,r);
      const rim=new T.CylinderGeometry(.189,.189,.051,40,1,true)
        .scale(1,1,1.154).rotateX(PI/2).translate(0,.485,0);
      const lip=new T.TorusGeometry(.185,.012,6,40).scale(1,1.16,1).translate(0,.485,.023);
      const bands=[-.055,.141].map(y=>tube(.031,.023).translate(0,y,0));
      add(T.mergeGeometries([rim,lip,...bands]),stripe,r);
      return r;
    }
    const ownBat=racket('Ракетка Искры','#ffda32'),otherBat=racket('Ракетка Павла','#ff8360');
    // White double seam on the rotating felt, a small luminous fringe and
    // a separate ground shadow keep a rising lob legible from either side.
    const felt=courtMap(T,256,128,g=>{
      g.fillStyle='#fff01b';g.fillRect(0,0,256,128);
      g.strokeStyle='#fffad6';g.lineWidth=6;
      for(const sign of [-1,1]){
        g.beginPath();
        for(let i=0;i<=256;i++)g.lineTo(i,64+sign*(31+21*cos(tau*i/128)));
        g.stroke();
      }
    });
    const orb=add(new T.SphereGeometry(1,24,16),new T.MeshStandardMaterial({map:felt,roughness:.91,emissive:0xa57a00}));
    orb.name='Падел · Мяч';orb.renderOrder=4;
    const aura=add(plane,flat({map:stamp('#ffda30'),transparent:true,depthWrite:false,opacity:.57}));
    const spot=shadow(.33,.31,.85);
    const ghost=new T.InstancedMesh(new T.SphereGeometry(1,8,6),flat({color:0xffe552,transparent:true,opacity:.34,depthWrite:false}),10);
    parts.add(ghost);
    const instance=new T.Object3D();
    const circle=new T.TorusGeometry(.57,.043,7,44);
    const cue=add(circle,flat({color:0xffde55}));cue.rotation.x=PI/2;
    // On-court chevron points the way. When in reach it becomes a check
    // only if the input will last until contact, including touch auto-hit.
    const mark=new T.Group();parts.add(mark);
    const stroke=new T.PlaneGeometry(1,.078);
    const short=add(stroke,cue.material,mark),long=add(stroke,cue.material,mark);
    function guide(shot){
      cue.position.set(clamp(ball.where-clamp(ball.where,-.66,.66),-4.15,4.15),.067,10-hero.y+.27);
      cue.material.color.setHex(shot.near&&shot.timed?0xfffbe0:0xffba24);
      cue.scale.setScalar(markerScale(shot));
      mark.visible=!shot.near||shot.armed;
      if(!mark.visible)return;
      const side=Math.sign(shot.dx),check=shot.near;
      mark.position.copy(cue.position);
      if(check)mark.position.z+=.95;
      else mark.position.x-=side*.96;
      mark.position.y=.085;
      mark.rotation.y=check?0:side<0?PI:0;
      short.scale.x=check?.34:.48;long.scale.x=check?.61:.48;
      short.position.set(check?-.2:0,0,check?.104:-.18);
      long.position.set(check?.119:0,0,check?0:.18);
      short.rotation.set(-PI/2,0,check?-.81:-.84);
      long.rotation.set(-PI/2,0,.84);
    }
    const glint=add(circle,flat({transparent:true,depthWrite:false}));
    const point=new T.Vector3(),normal=new T.Vector3(),direction=new T.Vector3(),side=new T.Vector3();
    const front=new T.Vector3(0,0,1),basis=new T.Matrix4(),grasp=new T.Vector3();
    const hand=new T.Vector3(),arm=new T.Vector3(),shift=new T.Vector3();
    let pointerScale=1,axis=0,portrait=0;
    function fit(){
      portrait=clamp((1.24-W/H)/.72,0,1);
      // Frame both ends of the near baseline (z=10), not just the
      // service area. The pitch needed to put it above the controls
      // foreshortens its distance by cos(atan(offset * tan(fov/2))).
      const h=max(7,8.6*H/W),z=mix(17,16.3,portrait);
      const slope=Math.atan2(h,z-10),offset=bottom/H*2-1;
      const span=5.35+.8*(1-portrait);
      const width=span*H/(hypot(h,z-10)*W);
      const half=max(Math.tan(mix(.427,.55,portrait)),width/sqrt(max(.01,1-(offset*width)**2)));
      camera.clearViewOffset();camera.aspect=W/H;camera.zoom=1;
      camera.fov=Math.atan(half)*360/PI;camera.near=3;camera.far=170;
      axis=0;
      camera.position.set(0,h,z);
      camera.rotation.set(Math.atan(offset*half)-slope,0,0,'YXZ');
      camera.updateProjectionMatrix();camera.updateMatrixWorld();
      pointerScale=point.set(1,0,7.6).project(camera).x*mid;
      if(renderer.getPixelRatio()!==pixel||canvas.width!==Math.floor(W*pixel)||canvas.height!==Math.floor(H*pixel))
        renderer.setDrawingBufferSize(W,H,pixel);
    }
    // Local Y runs from the grip through the head. X follows the strings,
    // leaving the striking surface facing the ball through the swing.
    function align(r,origin,x,y,z,twist){
      direction.set(x,y,z).sub(origin).normalize();
      side.crossVectors(direction,front).normalize();
      normal.crossVectors(side,direction);
      r.position.copy(origin);
      r.quaternion.setFromRotationMatrix(basis.makeBasis(side,direction,normal));
      r.rotateY(twist);
    }
    // Both players can take a short step into the shot. Use the actual
    // centre of the bat, including head/arm rotation, to meet the arc.
    function lunge(body,bat,x,z,effort){
      bat.localToWorld(point.set(0,.485,0));
      const dx=clamp(x-point.x,-.52,.52)*effort,dz=clamp(z-point.z,-.61,.61)*effort;
      body.position.x+=dx;body.position.z+=dz;
      bat.position.x+=dx;bat.position.z+=dz;
    }
    function poseIskra(t,s,effort,follow,reach,height,contact){
      const run=clamp(hero.dx/7.8,-1,1),jog=min(1,hypot(run,hero.dy/4.7));
      const lean=clamp(reach-s*.71,-.4,.4)*effort;
      const line=10-hero.y;
      goat.position.set(hero.x+lean,.019+max(0,height-1.09)*effort*.83,line+.55);
      goat.rotation.set(0,PI-run*.82*(1-effort)-s*.19*effort,0,'YXZ');
      kit.poseWalker(goat,t*1.14,jog,opts.skin||0);
      const rig=goat.userData;
      rig.torso.rotation.z+=.08*run+.105*s*effort;
      rig.head.rotation.y+=-s*(.46+.33*effort-.6*follow)+run*.24;
      rig.head.rotation.x+=.1+(.75-min(1.13,height))*effort-.46*follow;
      rig.head.rotation.z+=s*(.16+.15*effort);
      // Iskra carries the taped handle in her mouth, leaving four hooves
      // free to run. The grip follows the head bone throughout the lunge.
      rig.head.localToWorld(grasp.set(0,-.262,.455));
      align(ownBat,grasp,hero.x+s*(.82-.23*follow)+lean,
        mix(1.06,height,effort)+.36*follow,line+.05-.36*effort-.58*follow,s*(.18+.64*follow));
      lunge(goat,ownBat,hero.x+reach,contact,effort*(1-follow));
      goatShadow.position.set(goat.position.x-.06,.017,goat.position.z+.15);goatShadow.rotation.z=goat.rotation.y;
      for(let i=0;i<4;i++){
        rig.legs[i].joints[3].localToWorld(point.set(0,-.172,.052));
        feet[i].position.set(point.x,.021,point.z);
        feet[i].material.opacity=clamp(1.02-4*point.y,.16,.9);
      }
    }
    function posePavel(t,s,effort,follow,reach,height,contact){
      const rig=actor.b,bones=actor.body.skeleton.bones;
      const run=clamp(pavel.dx/3.34,-1,1),stride=sin(t*14)*run;
      actor.x=pavel.x+clamp(reach-s*.8,-.25,.25)*effort;
      actor.z=-8.05;actor.yaw=run*.16+s*.46*effort-s*.49*follow;
      // Use the same distance-based detail as on the garden walk.
      actor.pose(t,false,goat.position,hypot(camera.position.x-actor.x,camera.position.z-actor.z),actor);
      actor.elapsed=t;actor.body.castShadow=false;actor.shadow.visible=false;
      actor.body.position.set(actor.x,.015,actor.z);actor.body.rotation.set(0,actor.yaw,0);
      kit.posePavel(actor,.16+.079*abs(stride)+.13*effort);
      const stroke=mix(-1,s,effort);
      const torso=bones[rig.torso],hip=bones[rig.hip];
      for(const a of rig.arms){
        const d=a.sign,foot=bones[a.foot],wrist=bones[a.hand];
        foot.position.x+=d*stride*.15;foot.position.y+=max(0,d*stride)*.152;
        arm.set(d*.094,0,0).applyQuaternion(hip.quaternion).add(hip.position);
        point.set(0,.097,0).applyQuaternion(foot.quaternion).add(foot.position);
        kit.solve(bones,a.thigh,a.calf,arm,point,.34*d,.11,1,.434,.434);
        point.copy(foot.position).applyQuaternion(actor.body.quaternion).add(actor.body.position);
        const mark=feet[d<0?4:5];mark.position.set(point.x,.021,point.z);
        mark.material.opacity=clamp(1.14-5*point.y,.2,.91);
        // Keep the grip closed. Move all finger bones by the same wrist
        // delta, then solve the shoulder and elbow to this handle.
        arm.set(d*.19,.441,0).applyQuaternion(torso.quaternion).add(torso.position);
        // The right hand keeps the racket for both forehand and backhand.
        hand.set(d<0?mix(-.32,s<0?-.47:.159,effort)-s*.184*follow:.396,
          d<0?1.06+effort*(height-1.08)+follow*.37:1.04-.061*stride,
          d<0?.35+.084*effort:.04);
        shift.subVectors(hand,arm).clampLength(0,.574);hand.copy(arm).add(shift);
        shift.subVectors(hand,wrist.position);wrist.position.copy(hand);
        for(const i of a.digits)bones[i].position.add(shift);
        kit.solve(bones,a.arm,a.fore,arm,hand,d*.67,-.68,-.25,.313,.269);
        const upper=bones[a.arm],fore=bones[a.fore],elbow=bones[a.elbow],shirt=bones[a.sleeve];
        elbow.position.copy(fore.position);elbow.quaternion.slerpQuaternions(upper.quaternion,fore.quaternion,.5);
        shirt.quaternion.copy(upper.quaternion).multiply(a.relax);
        shirt.position.set(-d*.19,-.441,0).applyQuaternion(shirt.quaternion).add(upper.position);
        if(d<0){
          grasp.set(0,.073,.041).applyQuaternion(wrist.quaternion).add(hand)
            .applyQuaternion(actor.body.quaternion).add(actor.body.position);
          align(otherBat,grasp,actor.x+stroke*(.79-.58*follow),mix(1.43,height,effort)+.22*follow,
            -7.78+.38*effort+.43*follow,stroke*(.29+follow*.49));
        }
      }
      lunge(actor.body,otherBat,pavel.x+reach,contact,effort*(1-follow));
      pavelShadow.position.set(actor.body.position.x-.12,.017,actor.body.position.z+.13);
      for(const i of [4,5]){
        feet[i].position.x+=actor.body.position.x-actor.x;
        feet[i].position.z+=actor.body.position.z-actor.z;
      }
    }
    function pose(body,player,serve){
      const incoming=phase==='play'&&ball.to===body&&ball.time>-.109;
      const prepare=incoming?clamp((.29-ball.time)/.25,0,1):0;
      const effort=serve?.36:prepare||clamp((body.swing-.16)/.15,0,1);
      const reach=serve?ball.x-body.x:incoming?mix(ball.where,ball.x,prepare)-body.x:body.reach;
      const height=serve?.9:incoming?mix(.8,ball.z,prepare):body.height;
      const contact=incoming?10-ball.y-ball.vy*max(0,ball.time-.045):body.contact??(10-body.y);
      player(clock,body.side,effort,sin(PI*clamp(body.swing/.31,0,1)),reach,height,contact);
    }
    function render(live,coming,dt,shot){
      const serve=phase==='serve';
      world.tick(reduced?0:clock);
      pose(hero,poseIskra,serve);pose(pavel,posePavel,false);
      // The camera is fixed at the baseline in reduced motion. Otherwise
      // follow the rally a little without moving either sideline off-screen.
      const wanted=reduced||drill?0:(1-portrait)*(hero.x*.18+(live?ball.x*.053:0));
      axis+=(wanted-axis)*(1-Math.exp(-4.2*dt));camera.position.x=axis;
      camera.updateMatrixWorld();
      pointerScale=point.set(axis+1,0,10-hero.y).project(camera).x*mid;
      cue.visible=coming&&!shot.retreat&&ball.time>-late;
      if(cue.visible)guide(shot);else mark.visible=false;
      spot.visible=aura.visible=orb.visible=live||serve;
      ghost.visible=live&&!reduced;
      if(orb.visible){
        orb.position.set(ball.x,max(.072,ball.z),10-ball.y);
        const distance=camera.position.distanceTo(orb.position);
        const radius=max(.089,distance*Math.tan(camera.fov*PI/360)*max(8,10*scale)/H);
        orb.scale.setScalar(radius);orb.rotation.set(clock*6,clock*10,clock*2);
        aura.position.copy(orb.position);aura.scale.setScalar(radius*5);
        aura.quaternion.copy(camera.quaternion);
        spot.position.set(ball.x,.023,10-ball.y);
        spot.material.opacity=clamp(1-ball.z*.21,.4,.92);
        spot.scale.set(.34+.13*ball.z,.39+.14*ball.z,1);
        if(ghost.visible){
          trail.push({x:ball.x,y:ball.z,z:10-ball.y,t:clock});
          while(trail.length&&clock-trail[0].t>.116)trail.shift();
          ghost.count=min(trail.length,10);
          for(let i=0;i<ghost.count;i++){
            const item=trail[Math.floor(i*trail.length/ghost.count)];
            instance.position.set(item.x,item.y,item.z);instance.scale.setScalar(radius*(i+1)/13);
            instance.updateMatrix();ghost.setMatrixAt(i,instance.matrix);
          }
          ghost.instanceMatrix.needsUpdate=true;
        }
      }
      const f=ripples.at(-1);
      glint.visible=!!f&&clock-f.t<.32;
      if(glint.visible){
        const age=(clock-f.t)/.32;
        glint.position.set(f.x,f.y+.054,f.z);
        if(f.impact)glint.quaternion.copy(camera.quaternion);
        else glint.rotation.set(f.y<.09?PI/2:0,abs(f.x)>4.99&&f.y>=.09?PI/2:0,0);
        glint.scale.setScalar(f.impact?.19+.48*age:.23+.91*age);
        glint.material.color.set(f.color);glint.material.opacity=1-age;
      }
      // From the baseline the individual strands are subpixel. The coat,
      // facial features and rig remain visible. Restore the walking model.
      const strands=fibres?.visible;
      if(fibres)fibres.visible=false;
      try{renderer.render(scene,camera)}
      finally{if(fibres)fibres.visible=strands}
    }
    function dispose(){
      scene.remove(parts);rear.visible=wallVisible;
      actor.shadow.visible=oldShadow;actor.body.visible=oldVisible;
      const release=new Set();
      parts.traverse(o=>{
        if(!o.isMesh)return;
        if(o.isInstancedMesh)o.dispose();
        release.add(o.geometry);release.add(o.material);if(o.material.map)release.add(o.material.map);
      });
      release.forEach(o=>o.dispose());
    }
    function project(x,y){
      point.set(x,.025,10-y).project(camera);return [(1+point.x)*mid,(1-point.y)*H*.5];
    }
    return {fit,render,dispose,project,aim:x=>(x-mid)/pointerScale+axis};
  }
  function scoreLine(label,y,size,color='#ffdf6e'){
    c.save();c.shadowColor='#081831';c.shadowBlur=6;c.shadowOffsetY=2;
    c.textAlign='left';c.textBaseline='top';c.fillStyle=color;
    c.font='600 '+size+'px Onest,Arial,sans-serif';c.fillText(label,max(16,W*.028),y);c.restore();
  }
  function draw(dt=0){
    const live=phase==='play',coming=live&&ball.to===hero;
    const shot=coming&&strike();
    const moveTip=opts.world?'WASD — движение':'← → — движение';
    const label=drill?(phase==='point'?message:phase==='play'?'Следи за отскоком':''):phase==='serve'? (touch?(W<390?'После подачи — к метке':'После подачи веди Искру к метке'):W<620?'Пробел — подать':'Пробел — подать   ·   '+moveTip+'   ·   ↑ — свеча'):
      phase==='point'?message:coming&&ball.time>-late?
        (shot.retreat?'Назад к задней линии':!shot.near?(touch?'Веди к метке':shot.dx>0?'К метке →':'← К метке'):
         shot.armed?'Удар готов':touch?'Удерживай палец':shot.timed?'Пробел — удар':'Дождись белой метки'):
        (touch?'Веди Искру пальцем':moveTip+'   ·   ↑ — свеча');
    if(hint.textContent!==label)hint.textContent=label;
    const canHit=shot&&shot.near&&shot.timed&&!shot.armed;
    const subtitle=drill&&phase==='serve'?(drill.depth?'Выбери глубину подачи':drill.turn===0?'Золото +3   ·   Бирюза +1':'Лучший результат  '+drill.best+' / 15'):phase==='serve'?(pro?'Профи · до 5 очков':'Падел до 5 очков'):phase==='point'||phase==='over'?status:
      until>clock&&!(canHit&&message==='Ещё шанс!')?message:canHit?'Бей!':'';
    if(model){
      if(call.textContent!==subtitle)call.textContent=subtitle;
      model.render(live,coming,dt,shot);if(drill)positionTarget();
      return;
    }
    if(drill)positionTarget();
    c.drawImage(backdrop,0,0,W,H);
    if(!reduced){
      for(let i=0;i<158;i++){
        const x=(i*173.62+sin(i+clock*.61)*11+W)%W;
        const y=(i*47.63+clock*(11+i%20)*scale)%H;
        if(y<top||y<bottom&&abs(x-mid)>unit*5*mix(depth(20),1,(y-top)/(bottom-top))+7)
          oval(x,y,(i%3+1)*.52*scale,(i%3+1)*.62*scale,'#f8fbffb0');
      }
    }
    if(coming&&!shot.retreat&&ball.time>-late){
      const x=X(clamp(ball.where-Math.sign(ball.where)*.66,-4.15,4.15),hero.y),y=Y(hero.y)+5*scale;
      const r=unit*.60*markerScale(shot),ready=shot.near&&shot.timed;
      c.beginPath();c.ellipse(x,y,r,.24*r,0,0,tau);
      c.fillStyle=ready?'#ffdc5277':'#10144973';c.fill();
      c.strokeStyle=ready?'#fffbd8':'#ffce44';c.lineWidth=3*scale;c.stroke();
      if(!shot.near){
        const d=Math.sign(ball.where-hero.x);
        poly([[x-d*.21*r,y-.16*r],[x+d*.16*r,y],[x-d*.21*r,y+.16*r]],null,'#ffec86',3*scale);
      }
    }
    player(pavel,false);
    net();player(hero,true);
    if(phase==='serve'||live){
      const x=X(ball.x,ball.y),foot=Y(ball.y),y=Y(ball.y,ball.z);
      const r=max(6,unit*.127)*depth(ball.y);
      oval(x,foot,r*1.12,r*.45,'#0a1a486c');
      if(live&&!reduced){
        trail.push({x,y,t:clock});
        while(trail.length&&clock-trail[0].t>.116)trail.shift();
        for(let i=1;i<trail.length;i++)line([trail[i-1].x,trail[i-1].y],[trail[i].x,trail[i].y],'#fff88e80',r*i/trail.length);
      }
      glow(x,y,r*2.7,'#ffd64b87');
      oval(x,y,r+1.5,r+1.5,'#4e370d');
      oval(x,y,r,r,grad(x,y-r,x,y+r,'#ffffe2','#fff22f','#ffa41e'));
      oval(x-.3*r,y-.35*r,r*.32,r*.22,'#fff');
    }
    while(ripples.length&&clock-ripples[0].t>.4)ripples.shift();
    for(const f of ripples){
      const t=(clock-f.t)/.4;
      c.globalAlpha=1-t;c.beginPath();c.arc(f.x,f.y,(7+t*36)*scale,0,tau);
      c.strokeStyle=f.color;c.lineWidth=3*scale;c.stroke();c.globalAlpha=1;
    }
    const size=clamp(min(W*.048,H*.031),14,30);
    if(subtitle)scoreLine(subtitle,H<490?49:max(14,H*.024)+46,min(size,24),phase==='serve'?'#fff':undefined);
  }
  function active(){
    return shade.hidden&&!closed&&!document.hidden&&(!reduced||drill&&phase==='serve'||phase==='play'||phase==='point');
  }
  function schedule(){
    if(raf===null&&active())raf=requestAnimationFrame(frame);
  }
  function sleep(){
    cancelAnimationFrame(raf);raf=null;last=0;
  }
  function frame(now){
    raf=null;
    if(!active())return;
    const dt=last?clamp((now-last)/1000,0,.16):0;last=now;
    const was=phase;
    let left=dt*(reduced?.75:1);
    while(left>1e-9&&shade.hidden){const t=min(left,1/120);step(t);left-=t}
    // Only the two aim indicators move. Leave the court in the framebuffer.
    if(drill&&was==='serve'&&phase==='serve')aimServe(dt*(reduced?.75:1));
    else if(!reduced||was!=='point'||phase!==was)draw(dt);
    if(was==='point'&&phase==='serve')hit.focus({preventScroll:true});
    if(!active())last=0;
    schedule();
  }
  function playShot(loft){
    action(loft);
    schedule();
  }
  function stop(){
    keys.clear();buffer=0;
    if(finger!=null&&canvas.hasPointerCapture(finger))canvas.releasePointerCapture(finger);
    finger=null;
  }
  function show(kind){
    stop();sleep();
    const result=kind==='result',teach=kind==='help';
    shade.hidden=false;call.hidden=el('header').inert=el('footer').inert=true;
    if(drill){
      const {total,perfect,best}=drill;
      el('h2').textContent=result?(total===15?'Пять из пяти!':total>best?'Новый рекорд!':'Серия завершена'):teach?'Пять подач':'Пауза';
      el('p').textContent=result?total+' из 15 очков. В центр — '+perfect+' из 5.\nРекорд — '+max(best,total)+' из 15.':
        'Сначала выбери направление, потом глубину. '+(touch?'Нажимай кнопку справа':'Нажимай пробел')+', когда белая метка в золотой зоне.\n\nПервый отскок в центре даёт 3 очка, в бирюзовом круге — 1. Всего пять подач.\nРекорд — '+best+' из 15.';
      again.textContent=result?'Ещё серия':'Продолжить';
      expert.hidden=false;expert.textContent='К матчу';
      again.focus({preventScroll:true});return;
    }
    el('h2').textContent=result?(a>b?'Искра победила!':'Павел победил'):teach?'Падел в зимнем саду':'Пауза';
    el('p').textContent=result?a+' : '+b+'   ·   '+(pro?(a>b?'Победа над профи!':'Попробуй сменить угол удара.'):a>b?'В режиме «Профи» Павел прикрывает линию. Попробуй ударить по диагонали.':'Попробуй направлять мяч в свободный угол.'):
      (touch?'Веди Искру к золотой метке. Удерживай палец до удара. Мяч слева от Искры полетит в левый угол, справа — в правый.':
       'Веди Искру к метке стрелками ← → или A и D. Когда метка побелеет, нажми пробел. Держи направление для удара в нужный угол или отпусти, чтобы Искра выбрала свободный.')+
      (opts.world?'\n\n'+(touch?'Веди пальцем вверх к сетке или вниз к задней линии.':'W — к сетке, S — назад.')+' У сетки можно бить с лёта.':'')+
      '\n\n'+(touch?'Кнопка «Свеча»':'Стрелка ↑')+' отправит мяч по высокой дуге. Играй от стекла после отскока от пола. Успей до второго отскока!'+
      '\n\nДля победы набери 5 очков.';
    expert.hidden=!unlocked||!(result||teach&&!pro&&phase==='serve'&&!a&&!b);
    expert.textContent=pro?'Реванш с профи':'Сыграть с профи';
    again.textContent=result?(pro?'Обычная партия':'Реванш'):phase==='serve'?'К подаче':'Продолжить';
    again.focus({preventScroll:true});
  }
  function resume(){
    if(phase==='over')ready();
    shade.hidden=true;call.hidden=el('header').inert=el('footer').inert=false;
    hit.focus({preventScroll:true});last=0;
    if((reduced||drill)&&phase==='serve')draw();
    schedule();
  }
  function toggle(){if(shade.hidden)show('pause');else if(phase!=='over')resume()}
  function down(e){
    if(e.ctrlKey||e.altKey||e.metaKey||e.key==='Tab')return;
    const enter=e.code==='Enter'||e.code==='NumpadEnter';
    if(!enter&&!['KeyP','KeyA','KeyD','KeyW','KeyS','ArrowLeft','ArrowRight','ArrowUp','Space','Escape'].includes(e.code))return;
    e.stopImmediatePropagation();
    if((enter||e.code==='Space')&&e.target.closest('button')&&e.target!==hit){
      if(e.repeat)e.preventDefault();
      return;
    }
    e.preventDefault();
    if(!shade.hidden&&e.code!=='Escape'&&e.code!=='KeyP')return;
    if(e.repeat)return;
    keys.add(e.code);
    if(e.code==='Escape'||e.code==='KeyP'){
      if(phase==='over')close();else toggle();
    }else if(e.code==='ArrowUp')playShot(true);
    else if(e.code==='Space'||enter)playShot(false);
  }
  function up(e){keys.delete(e.code)}
  function track(e){
    if(finger!==e.pointerId)return;
    aim=model?model.aim(e.clientX):(e.clientX-mid)/(unit*depth(hero.y));
    depthAim=depthStart+(startY-e.clientY)*23/H;
  }
  function press(e){
    if(drill||!shade.hidden||finger!=null||phase!=='play'||e.button!==0)return;
    depthStart=hero.y;startY=e.clientY;
    canvas.setPointerCapture(e.pointerId);finger=e.pointerId;track(e);
  }
  function release(e){if(finger===e.pointerId)finger=null}
  const gestures={pointerdown:press,pointermove:track,lostpointercapture:release,pointerup:release,pointercancel:release};
  function bind(surface){
    for(const [name,fn] of Object.entries(gestures))surface.addEventListener(name,fn);
  }
  function unbind(surface){
    for(const [name,fn] of Object.entries(gestures))surface.removeEventListener(name,fn);
    surface.removeEventListener('webglcontextlost',lost);
  }
  function lost(event){
    event.preventDefault();
    if(closed||!model)return;
    if(phase!=='over'){
      show('pause');
      el('p').textContent=(drill?'Подача '+(drill.turn+1)+' из 5':'Искра  '+a+' : '+b+'  Павел')+'\n\n3D недоступно. Игра продолжится в 2D с того же места.';
    }
    // Keep the rally and score, switching only the projection and input surface.
    unbind(canvas);model.dispose();model=null;
    canvas.replaceWith(flat);previous.prepend(canvas);canvas=flat;bind(canvas);
    call.remove();root.dataset.render='flat';
    exit.setAttribute('aria-label','Выйти из сада');leave.textContent='Выйти';
    resizeGame();
  }
  bind(canvas);
  if(model)canvas.addEventListener('webglcontextlost',lost);
  function suspend(){
    if(shade.hidden&&(phase==='play'||drill&&phase==='serve'))show('pause');
    else stop();
  }
  function hidden(){
    if(document.hidden){suspend();sleep()}
    else schedule();
  }
  function resizeGame(){
    if(!root.clientWidth||!root.clientHeight)return;
    stop();trail.length=ripples.length=0;
    resize();draw();
  }
  function close(){
    if(closed)return;
    closed=true;sleep();stop();
    window.removeEventListener('keydown',down,true);
    window.removeEventListener('keyup',up,true);
    window.removeEventListener('resize',resizeGame);
    window.removeEventListener('blur',suspend);
    document.removeEventListener('visibilitychange',hidden);
    unbind(canvas);
    if(model){
      model.dispose();previous.insertBefore(canvas,previous.firstChild);
    }
    audio?.close().catch(()=>{});
    root.close();root.remove();opts.close?.(!!opts.world&&!model);
  }
  exit.onclick=leave.onclick=close;
  pause.onclick=toggle;help.onclick=()=>show('help');
  root.oncancel=e=>{e.preventDefault();toggle()};
  hit.onclick=()=>playShot(false);lob.onclick=()=>playShot(true);
  // Browsers omit click on the second finger while the first steers.
  for(const button of [pause,lob,hit]){
    const trigger=button.onclick;
    let handled=null;
    button.onpointerdown=e=>{
      handled=null;
      if(finger!=null&&!e.isPrimary&&e.button===0&&shade.hidden&&phase==='play'){
        e.preventDefault();handled=e.pointerId;trigger();
      }
    };
    button.onclick=e=>{if(e.pointerId!==handled)trigger()};
  }
  practice.onclick=()=>{if(root.dataset.practice==='yes')beginSeries(true)};
  again.onclick=()=>{if(drill&&phase==='over')return beginSeries(true);if(phase==='over'){pro=false;a=b=0}resume()};
  expert.onclick=()=>{if(drill)return beginSeries(false);pro=true;a=b=0;if(phase==='serve')ready();resume()};
  window.addEventListener('keydown',down,true);window.addEventListener('keyup',up,true);
  window.addEventListener('resize',resizeGame);document.addEventListener('visibilitychange',hidden);
  window.addEventListener('blur',suspend);
  ready();resizeGame();hit.focus({preventScroll:true});schedule();
}};
})();
