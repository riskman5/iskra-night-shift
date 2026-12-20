// The last gift. Loaded only when a player opens the globe after the shift.
(()=>{
'use strict';
window.iskraGlobe=function(T,state){
  const dialog=document.createElement('dialog');
  dialog.id='giftGlobe';dialog.setAttribute('aria-label','Снежный шар Искры');
  dialog.innerHTML=`<style>
#giftGlobe{position:fixed;inset:0;padding:0;border:0;width:100%;height:100%;max-width:none;max-height:none;overflow:hidden;background:radial-gradient(ellipse at 38% 30%,#273750,#080f1c 77%);color:#fffaf0;--x:max(4vw,16px,env(safe-area-inset-left));--y:max(3vh,12px,env(safe-area-inset-top));--b:max(4vh,12px,env(safe-area-inset-bottom))}
#giftGlobe canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab}
#giftGlobe canvas:active{cursor:grabbing}
#giftGlobe button{font:550 clamp(15px,1.23vw,22px) Onest,sans-serif;letter-spacing:0;border:none;border-radius:0;color:inherit;min-height:44px;background:none;padding:6px 0;box-shadow:none;text-shadow:0 2px 6px #000;white-space:normal;cursor:pointer;margin:0}
#giftGlobe button:hover{color:#ffdc81}
#giftGlobe button:focus-visible{outline:2px solid #ffdc81;outline-offset:3px}
#giftGlobe .gLeave{position:absolute;right:max(var(--x),env(safe-area-inset-right));top:var(--y);font-size:clamp(16px,1.3vw,24px)}
#giftGlobe .gLead{position:absolute;left:var(--x);top:var(--y);text-shadow:0 2px 14px #000a;pointer-events:none}
#giftGlobe h2{color:#fff4e0;font:500 clamp(20px,3vw,55px)/1.15 Onest,sans-serif;letter-spacing:-.03em;margin:4px 0}
#giftGlobe .gLead span{font-size:clamp(11px,.94vw,20px);color:#ffda8b;font-weight:650;letter-spacing:.13em}
#giftGlobe .gActions{position:absolute;left:var(--x);right:max(var(--x),env(safe-area-inset-right));bottom:var(--b);display:flex;align-items:end;justify-content:space-between;gap:6px;pointer-events:none}
#giftGlobe .gActions button{pointer-events:auto}
#giftGlobe .gTurn{display:flex;gap:8px;align-items:center}
#giftGlobe .gTurn button{font-size:24px;width:44px}
#giftGlobe .gTurn span{font:500 clamp(14px,1vw,18px) Onest,sans-serif;color:#f5e8d4;text-shadow:0 2px 6px #000}
#giftGlobe .gPull{color:#ffde8e;box-shadow:inset 0 -1px #ffdb89;min-height:46px}
#giftGlobe .gPull::after{content:'↓';margin-left:.65em}
#giftGlobe.revealed .gPull::after{content:'↑'}
#giftGlobe.revealed .gTurn{display:none}
#giftGlobe .gSave{display:none}
#giftGlobe.revealed .gSave{display:block}
#giftGlobe output{position:absolute;left:50%;bottom:var(--b);transform:translateX(-50%);pointer-events:none;font-size:15px;text-align:center;text-shadow:0 1px 5px #000}
@media(max-aspect-ratio:7/5){
 #giftGlobe.revealed canvas{mask-image:linear-gradient(180deg,transparent 0,#0002 8%,#000 19%,#000 81%,#0003 94%,transparent 100%)}
 #giftGlobe.revealed .gLead span{visibility:hidden}
 #giftGlobe.revealed .gLead h2{margin-top:-10px}
}
@media(min-aspect-ratio:1/1) and (max-aspect-ratio:7/5){
 #giftGlobe.revealed canvas{mask-image:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent)}
 #giftGlobe.revealed .gLead{max-width:20%}
 #giftGlobe.revealed .gActions button{max-width:22vw}
}
@media(max-width:720px),(max-height:430px){
 #giftGlobe .gTurn{gap:0}
 #giftGlobe .gTurn span{display:none}
 #giftGlobe h2{font-size:21px}
 #giftGlobe button{font-size:14px}
 #giftGlobe .gLead span{font-size:10px}
 #giftGlobe output{bottom:calc(var(--b) + 52px)}
}
@media(max-height:500px) and (orientation:landscape){
 #giftGlobe .gActions{bottom:6px}
 #giftGlobe .gLead{max-width:23vw}
 #giftGlobe h2{font-size:18px}
 #giftGlobe .gPull,#giftGlobe .gSave{max-width:22vw}
 #giftGlobe .gLeave{top:5px}
}
</style><canvas aria-label="Два города под стеклом. Вращай стрелками. Пробел открывает тайник."></canvas>
<div class="gLead"><span>МОСКВА　/　ПЕТЕРБУРГ</span><h2>Снежный шар</h2></div>
<button class="gLeave" type="button">Закрыть　×</button>
<div class="gActions">
 <div class="gTurn"><button type="button" aria-label="Повернуть влево">←</button><span>Вращать шар</span><button type="button" aria-label="Повернуть вправо">→</button></div>
 <button class="gSave" type="button">Скачать письмо</button>
 <button class="gPull" type="button">Открыть тайник</button>
</div><output role="status"></output>`;
  const el=sel=>dialog.querySelector(sel);
  const canvas=el('canvas'),pull=el('.gPull'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
  const scene=new T.Scene(),eye=new T.PerspectiveCamera(32,1,.05,110);
  const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const tau=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x)),mix=(a,b,t)=>a+(b-a)*t;
  let seed=171226;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const dispose=new Set(),keep=o=>(dispose.add(o),o);
  function paint(w,h,draw){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    draw(c.getContext('2d'),w,h);return c;
  }
  function map(c){
    const tex=keep(new T.CanvasTexture(c));
    tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return tex;
  }
  const mats=new Map();
  function mat(c,lit=true,extras){
    if(c?.isMaterial)return c;
    let id=c+'-'+lit;
    if(!extras&&mats.has(id))return mats.get(id);
    const m=keep(lit?new T.MeshStandardMaterial({color:c,roughness:.72,...extras}):new T.MeshBasicMaterial({color:c,...extras}));
    if(!extras)mats.set(id,m);
    return m;
  }
  const flat=c=>mat(c,false);
  function put(g,o,x=0,y=0,z=0){g.add(o);o.position.set(x,y,z);return o}
  const group=(g,x,y,z)=>put(g,new T.Group(),x,y,z);
  const mesh=(g,geo,m,x,y,z)=>put(g,new T.Mesh(keep(geo),mat(m)),x,y,z);
  const box=(g,m,x,y,z,w,h,d)=>mesh(g,new T.BoxGeometry(w,h,d),m,x,y,z);
  const disc=(g,m,x,y,z,r,h,rt=r,n=72)=>mesh(g,new T.CylinderGeometry(rt,r,h,n),m,x,y,z);
  const bead=(g,m,x,y,z,r,n=10)=>mesh(g,new T.SphereGeometry(r,n,Math.max(5,n*.6|0)),m,x,y,z);
  const ring=(g,m,y,r,t=.025)=>{const a=mesh(g,new T.TorusGeometry(r,t,10,112),m,0,y,0);a.rotation.x=-Math.PI*.5;return a};
  const plane=(g,m,x,y,z,w,h)=>mesh(g,new T.PlaneGeometry(w,h),m,x,y,z);
  function batch(root){
    root.updateWorldMatrix(true,true);
    const inverse=root.matrixWorld.clone().invert(),bins=new Map();
    root.traverse(o=>{
      if(!o.isMesh)return;
      const m=o.material;
      if(!bins.has(m))bins.set(m,[]);
      const geom=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
      geom.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld));
      bins.get(m).push(geom);
      o.geometry.dispose();dispose.delete(o.geometry);
    });
    root.clear();
    for(const [m,buf] of bins){
      const combined=T.mergeGeometries(buf,false);
      for(const b of buf)b.dispose();
      mesh(root,combined,m,0,0,0);
    }
  }
  put(scene,new T.HemisphereLight(0xfff0d7,0x798cce,1.12));
  put(scene,new T.DirectionalLight(0xffe6bc,2.4),-5,8,2);
  put(scene,new T.DirectionalLight(0x9ec4ff,2.25),4,4,-3.5);
  put(scene,new T.PointLight(0xffb348,2.2,4.6),-.46,1.6,1.05);
  const cream=0xffedd2,snow=0xf5f8ff,ice=0x94b0d1,ink=0x13203b,berry=0xa82623;
  const gold=0xb77429,bulb=flat(0xffda73),lamp=flat(0xffefb9);
  const main=group(scene),world=group(main),fixed=group(world),stand=group(main),tray=group(main);
  const desk=group(scene);
  // Backdrop and polished walnut. Environment streaks are sampled in view
  // space so the brass mouldings and the convex glass share their light.
  const background=paint(1600,1000,(g,w,h)=>{
    const fill=g.createRadialGradient(780,380,10,810,410,820);
    fill.addColorStop(0,'#2d4265');fill.addColorStop(.57,'#121f38');fill.addColorStop(1,'#060a13');
    g.fillStyle=fill;g.fillRect(0,0,w,h);
    for(let i=0;i<145;i++){
      const side=rnd()<.48;
      const x=side?rnd()*628:972+rnd()*628;
      const y=30+rnd()*840,r=4+Math.pow(rnd(),2)*38;
      const col=i%5===1?'149,192,255':i%4?'255,176,77':'255,239,178';
      let strength=(y<200||y>825?.05:.07+rnd()**3*.62)*Math.min(1,Math.abs(x-800)/640);
      let light=g.createRadialGradient(x,y,0,x,y,r*1.7);
      for(const [a,b] of [[0,.81],[.48,.75],[.56,1],[.66,.25],[1,0]])light.addColorStop(a,'rgba('+col+','+strength*b+')');
      g.fillStyle=light;g.fillRect(x-2*r,y-2*r,4*r,4*r);
    }
  });
  scene.background=map(background);
  const vert=`
    varying vec3 pos,N,V;
    void main(){
      pos=position;
      vec4 mv=modelViewMatrix*vec4(position,1.);
      V=-mv.xyz;N=normalMatrix*normal;
      gl_Position=projectionMatrix*mv;
    }`;
  const studio=`
    varying vec3 pos,N,V;
    float band(float a,float b,float x){return smoothstep(a-.018,a+.018,x)*(1.-smoothstep(b-.018,b+.018,x));}
    float spot(vec3 dir,vec3 p,float power){return pow(max(0.,dot(dir,normalize(p))),power);}
    vec3 highlights(vec3 r){
      vec3 a=vec3(1.,.75,.39)*spot(r,vec3(-.6,.6,.34),25.);
      a+=vec3(.39,.66,1.)*spot(r,vec3(.8,.3,-.17),28.);
      a+=vec3(.98,.85,.66)*spot(r,vec3(.35,.76,-.8),80.);
      a+=vec3(.8,.91,1.)*spot(r,vec3(-1.,.5,.1),12.)*
        (band(-.25,.25,r.z)+band(.29,.55,r.z))*(band(.15,.43,r.y)+band(.47,.67,r.y));
      return a;
    }
  `;
  function surface(shader,alpha=false){
    return keep(new T.ShaderMaterial({vertexShader:vert,fragmentShader:studio+shader,transparent:alpha,depthWrite:!alpha}));
  }
  const brass=surface(`
    void main(){
      vec3 n=normalize(N),e=normalize(V),r=reflect(-e,n);
      float a=atan(r.z,r.x);
      float line=.39+.08*sin(4.*a)+.15*cos(10.*a)+.1*cos(28.*a);
      float edge=pow(1.-max(0.,dot(n,e)),2.);
      float stripe=band(-.3,.22,r.y)+.4*band(-.8,-.4,r.y);
      vec3 c=mix(vec3(.48,.235,.06),vec3(1.,.73,.27),line+edge*.6+stripe*.45+r.y*.32);
      c*=.81+.08*sin(30.*r.y)+.09*sin(12.*r.y);
      c+=vec3(1.,.92,.68)*highlights(r)*.89;
      gl_FragColor=vec4(c,1.);
    }`);
  const walnut=surface(`
    void main(){
      vec3 n=normalize(N),e=normalize(V),r=reflect(-e,n);
      vec3 p=pos;
      float wave=sin(p.x*3.+p.z*2.)+.5*sin(p.z*7.-p.x*4.);
      float grain=sin(104.*p.y+wave*1.12+2.*p.x)+.31*sin(365.*p.y+wave*3.+5.*p.z);
      float sheen=pow(max(0.,dot(-n,vec3(.8,-.57,.3))),2.);
      vec3 c=mix(vec3(.13,.04,.026),vec3(.55,.212,.088),.37+.08*grain+.42*sheen+.09*wave);
      c*=.85+.15*sin(5.*atan(p.z,p.x));
      c+=vec3(1.,.80,.69)*highlights(r)*.43;
      gl_FragColor=vec4(c,1.);
    }`);
  const glass=surface(`
    void main(){
      vec3 e=normalize(V),n=normalize(N),r=reflect(-e,n);
      float fres=pow(1.-max(0.,dot(n,e)),2.9);
      float highlight=spot(r,vec3(-.9,.45,.28),24.)*(band(-.085,.067,r.z)+band(.102,.25,r.z))*(band(.3,.5,r.y)+band(.54,.65,r.y));
      float glint=spot(r,vec3(.18,.5,-.83),32.)*band(.466,.535,r.y);
      vec3 c=vec3(.55,.75,.98)*fres;
      c+=highlights(r)*(.32+.8*fres);
      c+=vec3(.91,.97,1.)*highlight*.39+vec3(1.,.89,.57)*glint;
      float edge=band(.82,.87,fres)*.48;
      vec3 light=vec3(.14,.28,.45)+c+edge;
      gl_FragColor=vec4(light,clamp(.05+.36*fres+max(c.x,c.z)*.42+edge,0.,.93));
    }`,true);
  const glassShell=bead(main,glass,0,1.97,0,2.45,112);
  glassShell.renderOrder=5;
  const table=surface(`
    void main(){
      vec3 p=pos;
      float r=length(p.xy),g=.4*cos(p.x*6.+1.2*sin(p.y))+.6*sin(55.*p.x+.5*sin(6.*p.y)+sin(9.*p.x));
      vec3 c=mix(vec3(.065,.065,.09),vec3(.37,.17,.079),.29+.08*g+.10*sin(p.x*4.)+.4*exp(-.05*r*r));
      c+=vec3(.5,.3,.16)*exp(-.18*pow(abs(p.x+2.6),2.))*.28;
      c*=.14+.86*smoothstep(2.2,3.8,r);
      gl_FragColor=vec4(c,1.-smoothstep(3.,11.,r));
    }`,true);
  plane(desk,table,0,-.572,0,24,24).rotation.x=-tau/4;
  // Turned base and drawer. The opening is cut out of the side wall.
  for(const [y,r,h,rt,m] of [[-.495,2.18,.15,2.25,walnut],[-.35,2.23,.14,2.09,walnut],
    [.32,2.11,.12,2.24,walnut],[.434,2.24,.13,2.22,walnut],[.52,2.15,.048,2.09,brass]])
    disc(stand,m,0,y,0,r,h,rt,112);
  for(const [y,r,d] of [[-.535,2.211,.022],[-.424,2.234,.035],[-.285,2.088,.025],[.257,2.091,.028],[.382,2.241,.026],[.50,2.18,.034],[.537,1.993,.055]])
    ring(stand,brass,y,r,d);
  const arc=(parent,color,angle,len,r,y,h)=>mesh(parent,new T.CylinderGeometry(r,r,h,86,1,true,angle,len),color,0,y,0);
  arc(stand,walnut,.685,tau-1.37,2.082,-.01,.555);
  arc(tray,walnut,-.681,1.362,2.09,-.01,.519);
  for(const y of [-.209,.181])arc(tray,brass,-.616,1.232,2.095,y,.012);
  box(tray,walnut,0,-.196,.042,2.52,.106,3.14);
  box(tray,0x542028,0,-.124,.016,2.382,.052,3.07);
  for(const sign of [-1,1]){
    box(tray,walnut,sign*1.24,-.05,0,.074,.34,3.14);
    box(tray,brass,sign*1.24,.122,0,.07,.012,3.14);
    box(tray,walnut,0,-.02,sign*1.532,2.47,.38,.07);
  }
  const knob=disc(tray,brass,0,.02,2.126,.196,.1,.163,64);knob.rotation.x=tau/4;
  bead(tray,brass,0,.045,2.229,.079,22);
  mesh(tray,new T.TorusGeometry(.164,.032,12,48),brass,0,-.085,2.254).rotation.x=-.24;
  for(let i=-1;i<=1;i+=2){
    const bolt=bead(tray,brass,i*.994,-.01,1.85,.042,16);
    bolt.scale.z=.75;
  }
  // Letterpress keepsake, also available at print resolution.
  const letter=paint(1200,1500,(g,w,h)=>{
    const ink='#21273b',red='#ae4129',blue='#244474',pressed=state.percent===100;
    const bg=g.createLinearGradient(0,0,w,h);
    bg.addColorStop(0,'#ffe9b6');bg.addColorStop(.3,'#fff6dc');bg.addColorStop(1,'#f3d9aa');
    g.fillStyle=bg;g.fillRect(0,0,w,h);
    for(let i=0;i<90000;i++){
      g.fillStyle=rnd()>.25?'#643d1b0e':'#fffcf64b';
      g.fillRect(rnd()*w,rnd()*h,rnd()*3,.8+rnd()*2);
    }
    function rule(x,y,r,b,colour=red,size=3){
      g.strokeStyle=colour;g.lineWidth=size;g.beginPath();g.moveTo(x,y);g.lineTo(r,b);g.stroke();
    }
    function text(t,x,y,size,color=ink,weight=550,family='Onest,Arial,sans-serif',limit=1000){
      g.font=weight+' '+size+'px '+family;g.fillStyle=color;g.fillText(t,x,y,limit);
    }
    for(let i=0;i<22;i++){
      for(const y of [15,h-43]){
        const x=i*54+5;
        g.fillStyle=i%2?red:blue;
        g.beginPath();g.moveTo(x+2,y+26);g.lineTo(x+25,y);g.lineTo(x+47,y);g.lineTo(x+24,y+26);g.fill();
      }
    }
    text('Т–27    /    МОСКВА   —   ПЕТЕРБУРГ',92,140,38,blue,700);
    text('01.01.2027',818,140,42,blue,650);
    rule(90,184,1110,184,ink,3);
    text('Искра,',86,348,118,ink,600,'Georgia,serif');
    const words=pressed?
      'Весь день мы прятали от тебя сюрпризы. Ты нашла все до одного. Последнюю звезду мы отлили из ключа от семнадцатого этажа. Теперь он твой.':
      state.origami==='star'?'В полночь мы выключили свет. А твоя бумажная звезда всё равно светилась. Оставим её на окне, чтобы ты видела наш офис с самолёта?':
      state.origami==='plane'?'Пока ты летела домой, мы запустили твой бумажный самолётик. Он долетел от ёлки до самого лифта. Первый рейс без пересадок!':
      state.drift?'Никита сказал, что ты добралась из Петербурга за час. Мы сначала решили, что ты опять взяла у него ключи от машины.':
      'Когда мы включили твою открытку, кто-то в Москве помахал в камеру. И весь Петербург тут же помахал в ответ. Даже те, кто был на дежурстве.';
    const lines=[];
    g.font='520 59px Onest,Arial,sans-serif';
    for(const word of words.split(' ')){
      const last=lines.length-1;
      if(last<0||g.measureText(lines[last]+' '+word).width>1005)lines.push(word);
      else lines[last]+=' '+word;
    }
    const leading=Math.min(78,526/lines.length);
    lines.forEach((s,i)=>text(s,92,462+i*leading,Math.min(59,leading*.85),ink,520));
    text('Спасибо за первый день.',92,1025,59,blue,600,'Georgia,serif',833);
    text('Завтра ждём к чаю!',92,1103,59,blue,600,'Georgia,serif',754);
    g.save();g.translate(986,1161);g.rotate(-.16);
    const stamp=pressed?'#b17820':red;
    for(const r of [131,119,79]){
      g.beginPath();g.arc(0,0,r,0,tau);g.strokeStyle=stamp;g.lineWidth=r===131?6:3;g.stroke();
    }
    g.textAlign='center';
    text('И С К Р А',0,-87,23,stamp,720);
    text(pressed?'100%':'Т–28',0,17,48,stamp,720);
    text('Д О М О Й',0,103,23,stamp,720);
    g.restore();
    rule(94,1210,778,1210,blue,2);
    text('Паша, Лена, Маша и Никита',92,1296,48,blue,690,'Onest,Arial,sans-serif',760);
    text('Москва и Петербург    ·    00:01',92,1368,39,blue,450);
  });
  const note=plane(tray,mat(0xffffff,false,{map:map(letter)}),0,-.067,0,2.273,2.84125);
  note.rotation.x=-tau/4;
  disc(stand,ink,0,-.011,0,1.56,.54);
  batch(stand);
  const tc=group(fixed);
  const patches=[];
  function shade(x,z,r,d,intensity){
    patches.push({x,z,r,d,intensity});
  }
  function finishSnow(){
    const ao=paint(864,864,(c,w,h)=>{
      c.fillStyle='#fffbef';c.fillRect(0,0,w,h);
      c.translate(w*.5,h*.5);c.scale(w/3.76,h/3.76);
      for(const {x,z,r,d,intensity} of patches){
        c.save();c.translate(x,z);c.scale(r,d);
        const q=c.createRadialGradient(0,0,0,0,0,1);
        q.addColorStop(0,'rgba(40,56,94,'+intensity+')');
        q.addColorStop(.55,'rgba(50,74,114,'+intensity*.36+')');
        q.addColorStop(1,'#24326100');c.fillStyle=q;c.fillRect(-1,-1,2,2);
        c.restore();
      }
      for(let i=0;i<20000;i++){
        c.fillStyle=i%3?'#d8dffe28':'#ffffff81';
        c.fillRect(rnd()*3.76-1.88,rnd()*3.76-1.88,.006,.003);
      }
    });
    // Keep an unbroken rim under the toy railway.
    const disk=new T.BufferGeometry(),pts=[],uv=[];
    for(let i=0;i<112;i++){
      pts.push(0,0,0);uv.push(.5,.5);
      for(let k=i;k<=i+1;k++){
        const a=tau*k/112,s=Math.sin(a),c=Math.cos(a);
        pts.push(1.87*c,1.87*s,0);uv.push(.5+.498*c,.5+.498*s);
      }
    }
    disk.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    disk.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    mesh(world,disk,mat(0xffffff,false,{map:map(ao)}),0,.673,0).rotation.x=-tau/4;
  }
  disc(tc,ice,0,.563,0,1.998,.08,1.93,112);
  disc(tc,snow,0,.627,0,1.946,.09,1.87,112);
  ring(tc,snow,.628,1.881,.05);
  // A pair of lit towers in Moscow, the river, and the spire across the Neva.
  function office(x,z,w,d,h,turn,levels){
    shade(x+.1,z,.66,.54,.75);
    const g=group(tc,x,.664,z);g.rotation.y=turn;
    box(g,0x354866,0,h*.5,0,w,h,d);
    for(let side=0;side<4;side++){
      const sideW=side%2?d:w,offset=(side%2?w:d)*.5;
      const front=group(g);front.rotation.y=side*tau/4;
      const num=Math.max(3,Math.floor(sideW/.082));
      for(let i=0;i<levels;i++){
        const dy=h/levels;
        for(let j=0;j<num;j++){
          const hit=rnd(),tint=hit>.73?lamp:hit>.58?flat(0xffab47):hit>.36?flat(0x7eacd8):flat(0x233d60);
          box(front,tint,sideW*((j+.5)/num-.5),dy*(i+.58),offset+.001,sideW*.76/num,.65*dy,.006);
        }
      }
      for(let j=0;j<=num;j+=num)box(front,brass,sideW*(j/num-.5),h*.5,offset,.02,h,.018);
    }
    box(g,brass,0,h-.006,0,w+.03,.044,d+.026);
    box(g,snow,0,h+.033,0,w+.048,.052,d+.05);
    box(g,0x664642,0,h+.07,0,w*.5,.1,d*.42);
    box(g,snow,0,h+.132,0,w*.5,.03,d*.42);
    const cap=group(g,0,h-.152,d*.5+.023);
    box(cap,ink,0,0,0,.28,.225,.02);
    box(cap,bulb,0,.04,.018,.16,.042,.016);
    box(cap,bulb,0,-.017,.018,.04,.111,.016);
  }
  office(-.961,-.547,.533,.479,1.66,.35,14);
  office(-1.387,-.165,.344,.373,1.02,.16,9);
  office(-.524,-1.035,.371,.4,1.18,.5,10);
  shade(1.16,-.1,.94,.78,.62);
  const palace=group(tc,1.052,.66,-.335);palace.scale.setScalar(.846);palace.rotation.y=-.42;
  function house(g,x,y,w,h,tint){
    const b=group(g,x,0,y);
    box(b,tint,0,h/2,0,w,h,.47);
    for(const side of [-1,1]){
      for(let row=0;row<3;row++)for(let j=0;j<4;j++){
        const wx=((j+.5)/4-.5)*w;
        box(b,cream,wx,h*(row+.48)/3,side*.239,w*.167,h*.211,.019);
        box(b,rnd()<.42?bulb:lamp,wx,h*(row+.48)/3,side*.251,w*.116,h*.16,.008);
      }
    }
    box(b,0x614448,0,h+.039,0,w+.02,.08,.51);
    box(b,snow,0,h+.087,0,w+.033,.042,.526);
    box(b,snow,.25*w,h+.17,0,.064,.13,.098);
  }
  house(palace,-.366,.05,.436,.43,0xc96a36);
  house(palace,.125,.05,.51,.549,0x698997);
  house(palace,.565,.05,.346,.34,0xd58455);
  const spire=group(palace,-.16,0,-.47);
  for(const [w,y,h,c] of [[.328,.32,.64,cream],[.238,.802,.31,0xc78c41],[.18,1.035,.172,cream]]){
    box(spire,c,0,y,0,w,h,w);box(spire,brass,0,y+h/2,0,w*1.1,.035,w*1.1);
    for(const j of [-1,1])box(spire,0x593929,0,y,w*.508,.08,h*.6,.008).position.z=j*w*.508;
  }
  bead(spire,brass,0,1.18,0,.118,20);
  disc(spire,brass,0,1.565,0,.078,.69,.006,24);
  bead(spire,bulb,0,1.94,0,.046);
  const canal=bead(tc,0x648eac,1.116,.67,.358,.437,24);canal.scale.set(1.11,.04,.59);
  for(let i=-1;i<=1;i++){
    const bridge=mesh(tc,new T.TorusGeometry(.144,.024,6,16,Math.PI),brass,1.095+i*.273,.68,.448);
    bridge.scale.y=.57;
  }
  box(tc,0x92432b,1.095,.776,.448,.876,.061,.118);
  for(let i=-3;i<=3;i++){
    disc(tc,brass,1.095+i*.129,.856,.505,.01,.139,.01,6);
    bead(tc,bulb,1.18+i*.143,.93,.505,.022,6);
  }
  // Snow-covered firs, micro lights and filigree. Their opaque parts share
  // one draw call per finish, including the hundreds of lit windows.
  function fir(g,x,z,size,fancy=false){
    const tr=group(g,x,.66,z);tr.scale.setScalar(size);
    shade(x+.03,z,.362*size,.331*size,.87);
    const green=fancy?0x153844:0x273b57;
    disc(tr,0x71412c,0,.12,0,.043,.24,.046,8);
    for(let i=0;i<5;i++){
      const r=.285-i*.04,y=.245+i*.145;
      const bough=(c,level,size,cap)=>{
        const geo=new T.CylinderGeometry(.008,size,cap?.316:.347,fancy?72:28,fancy?12:5),p=geo.attributes.position;
        for(let j=0;j<p.count;j++){
          const a=Math.atan2(p.getX(j),p.getZ(j)),v=clamp(.5-p.getY(j)/.34);
          const fold=Math.sin(a*9+i*2.7)*.053+Math.cos(a*17+i)*.037+.036*Math.cos(a*4-1.6*i);
          const lobe=fold+.045*Math.cos(13*a-6*v);
          const sway=(1+lobe*v)*(1-.18*Math.sin(v*Math.PI));
          p.setXYZ(j,p.getX(j)*sway,p.getY(j)+v**4*(fold*.19+(cap?.021*Math.sin(a*7+i*3):0)),p.getZ(j)*sway);
        }
        geo.computeVertexNormals();
        const body=mesh(tr,geo,c,0,level,0);
        body.rotation.y=i*.91;
      };
      bough(green,y+.105,r,false);
      bough(snow,y+.147,r*.858,true);
      if(fancy){
        for(let j=0;j<23-i*3;j++){
          const a=tau*j/(23-i*3)+i;
          const ball=j%4===0;
          const c=ball?(j%3===0?0xc22827:brass):(j%2?bulb:lamp);
          bead(tr,c,Math.sin(a)*r*.97,y-.022+Math.sin(4*a)*.012,Math.cos(a)*r*.97,ball?.021:.008,7);
        }
      }
    }
  }
  for(const [x,z,s] of [[-.35,-1.355,.72],[.38,-1.36,.96],[-1.128,.656,.54],[1.14,-.834,.53],[1.345,-.65,.42],[-.83,.41,.69],[.69,.2,.44],[.03,-1.436,.66],[-1.432,.35,.37],[-1.156,-.87,.55]])fir(tc,x,z,s);
  fir(tc,0,0,2.38,true);
  function star(g,x,y,z,r,m){
    const geo=new T.BufferGeometry(),verts=[];
    const p=(j,d)=>[Math.cos(tau*j/10+tau*.25)*d,Math.sin(tau*j/10+tau*.25)*d,0];
    for(let i=0;i<10;i++){
      const a=p(i,i%2?r*.446:r),b=p(i+1,i%2?r:r*.446);
      verts.push(...a,...b,0,0,r*.38,...b,...a,0,0,-r*.38);
    }
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.computeVertexNormals();
    return mesh(g,geo,m,x,y,z);
  }
  const crown=group(world,0,3.396,0);
  star(crown,0,0,0,.259,brass);
  star(crown,0,0,.056,.139,bulb);
  if(state.percent===100){
    for(let i=0;i<12;i++){
      const a=tau*i/12;
      const tiny=star(crown,Math.sin(a)*.56,Math.cos(a)*.41,0,.054,lamp);
      tiny.rotation.z=-a;
    }
  }
  for(const [x,z,size,m] of [[-.6,.865,.25,berry],[.41,.84,.19,0x375286],[.7,1.047,.25,0xaf2620],[-.39,1.21,.17,0x214569]]){
    shade(x,z,size*.91,size*.92,.93);
    const g=group(tc,x,.678,z);g.rotation.y=rnd();
    box(g,m,0,size*.47,0,size,size*.94,size);
    box(g,brass,0,size*.5,0,size*.195,size+.013,size+.006);
    box(g,brass,0,size*.49,0,size+.009,size+.009,size*.16);
  }
  // Two rails and three independent carriages following the same arc.
  for(const r of [1.681,1.783])ring(tc,brass,.698,r,.014);
  for(let i=0;i<68;i++){
    const a=tau*i/68;
    box(tc,0x694327,1.73*Math.sin(a),.681,1.73*Math.cos(a),.042,.021,.162).rotation.y=a;
  }
  finishSnow();
  const cars=[];
  for(let i=0;i<3;i++){
    const truck=group(world),car=group(truck,0,.766,1.734);
    cars.push(truck);
    const chassis=state.drift?0xc08d27:0xa7342d;
    box(car,chassis,0,.054,0,.398,.087,.176);
    for(const z of [-.091,.091]){
      for(const x of [-.123,.123]){
        const wheel=disc(car,ink,x,-.004,z,.052,.025,.052,12);wheel.rotation.x=tau*.25;
        const axle=disc(car,brass,x,-.004,z,.029,.03,.029,12);axle.rotation.x=tau*.25;
      }
    }
    if(i===0){
      const boiler=disc(car,0x213044,.042,.146,0,.078,.273,.078,16);boiler.rotation.z=tau*.25;
      disc(car,ink,.12,.258,0,.043,.105,.061,12);
      box(car,chassis,-.109,.147,0,.165,.161,.151);
      box(car,bulb,-.109,.19,0,.104,.091,.157);
      box(car,brass,-.109,.254,0,.206,.04,.19);
      bead(car,lamp,.19,.143,0,.042);
    }else{
      box(car,0x7d2221,0,.16,0,.36,.15,.157);
      for(let j=-1;j<2;j++)box(car,bulb,j*.111,.168,0,.078,.076,.163);
      box(car,snow,0,.25,0,.383,.035,.189);
    }
    batch(truck);
  }
  const flight=group(world),jet=group(flight,0,2.88,1.67);
  const fuselage=bead(jet,cream,0,0,0,.118,20);fuselage.scale.set(3.92,.81,.81);
  const dash=bead(jet,ink,.346,.035,0,.056);dash.scale.set(1.33,.5,1.1);
  box(jet,brass,-.347,.099,0,.136,.206,.031).rotation.z=.39;
  for(let side of [-1,1]){
    for(let j=-3;j<=3;j++)bead(jet,0x273953,j*.065,.028,side*(.092-j*j*.001),.016,6);
    box(jet,cream,-.052,.008,side*.238,.171,.035,.49).rotation.y=-side*.415;
    box(jet,brass,-.341,.062,side*.105,.086,.029,.165).rotation.y=-side*.52;
    disc(jet,brass,.013,-.064,side*.223,.05,.154,.055,12).rotation.z=tau/4;
    bead(jet,side>0?flat(0xff4537):lamp,-.158,.02,side*.465,.023);
  }
  jet.rotation.z=.09;jet.rotation.x=-.19;
  batch(flight);batch(fixed);
  const gleam=map(paint(128,128,g=>{
    const f=g.createRadialGradient(64,64,0,64,64,64);
    for(const [a,b] of [[0,1],[.08,.7],[.18,.34],[.54,.1],[1,0]])f.addColorStop(a,'rgba(255,176,46,'+b+')');
    g.fillStyle=f;g.fillRect(0,0,128,128);
  }));
  const glowMat=mat(0xffedb5,false,{map:gleam,transparent:true,opacity:.76,depthWrite:false,blending:2});
  const aura=plane(world,glowMat,0,3.38,.22,.96,.96);
  const wreath=group(world,0,0,0),twinkle=[];
  for(let i=0;i<5;i++){
    for(let j=0;j<7;j++){
      const a=i+tau*j/7;
      const r=(.288-i*.04)*2.38;
      const part=plane(wreath,glowMat,Math.sin(a)*r,.66+(.223+i*.145)*2.38,Math.cos(a)*r,.26,.26);
      twinkle.push(part);
    }
  }
  const flakesN=510,flakeGeometry=keep(new T.PlaneGeometry(1,1));
  const dots=keep(new T.ShaderMaterial({transparent:true,depthWrite:false,
    vertexShader:`
      varying vec2 U;void main(){U=uv-.5;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}
    `,
    fragmentShader:`
      varying vec2 U;
      void main(){gl_FragColor=vec4(.98,.97,1.,.86*(1.-smoothstep(.21,.5,length(U))));}
    `}));
  const snowflakes=keep(new T.InstancedMesh(flakeGeometry,dots,flakesN));
  snowflakes.frustumCulled=false;snowflakes.renderOrder=3;main.add(snowflakes);
  const particle=new T.Object3D();
  const snowData=Array.from({length:flakesN},()=>{
    const r=Math.sqrt(rnd())*2.35;
    return {r,angle:rnd()*tau,f:rnd(),speed:.055+.103*rnd(),size:.011+.031*rnd()};
  });
  function flurry(time,spin){
    particle.quaternion.copy(eye.quaternion);
    for(let i=0;i<flakesN;i++){
      const {r,angle,f,speed,size}=snowData[i],a=angle+spin*(1.4-r*.27)+.14*Math.sin(angle+time*1.41);
      const h=Math.sqrt(5.61-r*r),low=Math.max(-h,-1.265);
      const y=1.97+low+(h-low)*(1-((f+speed*time)%1));
      particle.position.set(Math.sin(a)*r,y,Math.cos(a)*r);
      particle.scale.setScalar(size);
      particle.updateMatrix();snowflakes.setMatrixAt(i,particle.matrix);
    }
    snowflakes.instanceMatrix.needsUpdate=true;
  }
  let closing=false,frame=0,last=0,playback=0,wind=.31,time=1,spin=.18,azimuth=0,velocity=0,drag=null,opening=false,amount=0;
  let portrait=false,wide=false,dist=10.72,read=6.9;

  function stop(){
    cancelAnimationFrame(frame);frame=0;last=0;
  }
  function queue(){
    if(!frame&&!closing&&!document.hidden)frame=requestAnimationFrame(draw);
  }
  function fit(){
    const w=dialog.clientWidth,h=dialog.clientHeight;
    if(!w||!h)return;
    const pixelRatio=Math.min(2,devicePixelRatio||1,Math.sqrt(2300000/(w*h)));
    renderer.setPixelRatio(pixelRatio);renderer.setSize(w,h,false);
    scene.background.repeat.set(Math.min(1,1.05*w/h),Math.min(1,1.38*h/w));
    scene.background.offset.set((1-scene.background.repeat.x)/2,(1-scene.background.repeat.y)/2);
    eye.aspect=w/h;eye.updateProjectionMatrix();portrait=w/h<.96;wide=w/h>1.45;
    dist=Math.max(wide?11.58:11.85,9.82/eye.aspect);
    read=Math.max(wide?6.36:portrait?8.21:7.9,4.61/eye.aspect);
    queue();
  }
  function draw(now){
    frame=0;if(!dialog.open||closing||document.hidden)return;
    const dt=last?Math.min(.08,(now-last)/1000):0;last=now;
    const d=opening?1:0;
    amount=reduce?d:Math.max(0,Math.min(1,amount+(opening?1:-1)*dt*.71));
    const a=ease((amount-.21)/.79),extend=ease(amount/.70);
    tray.position.z=3.83*extend;
    const cx=mix(wide?-.24:0,0,a);
    const cy=mix(1.706,-.068,a),cz=mix(0,3.83,a);
    const radius=mix(dist,read,a),incline=mix(.153,1.43,a);
    eye.position.set(cx,cy+Math.sin(incline)*radius,cz+Math.cos(incline)*radius);
    eye.lookAt(cx,cy,cz);
    if(!reduce&&a<1){
      time+=dt*(1+wind*3);
      if(!drag)azimuth+=velocity*dt;
      velocity*=Math.exp(-2.8*dt);
      wind*=Math.exp(-1.75*dt);
      spin+=dt*(.07+velocity*.39+wind);
      playback+=dt;
    }
    world.rotation.y=azimuth;

    flight.rotation.y=-1.24+.32*playback;
    crown.rotation.y=.5*playback;
    aura.position.x=Math.sin(-azimuth)*.22;aura.position.z=Math.cos(-azimuth)*.22;aura.rotation.y=-azimuth;
    twinkle.forEach((star,i)=>{
      star.rotation.y=-azimuth;
      star.scale.setScalar(.91+.25*Math.sin(i*25+playback*2.5));
    });
    cars.forEach((car,i)=>car.rotation.y=.34-i*.27+playback*.65);
    flurry(time,spin);
    renderer.render(scene,eye);
    if(!reduce&&(!opening||amount<1))queue();
  }
  function toggle(){
    opening=!opening;drag=null;velocity=0;
    dialog.classList.toggle('revealed',opening);
    pull.textContent=opening?'Задвинуть ящик':'Открыть тайник';
    el('h2').textContent=opening?'Письмо из офиса':'Снежный шар';

    if(!opening)wind=.77;
    state.chime(opening?'gold':'click');
    queue();
  }
  function turn(direction){
    if(opening||amount>0)return;
    azimuth+=direction*(reduce?.6:.15);
    if(!reduce){velocity=direction*2;wind=1.35}
    queue();
  }
  function release(){
    if(closing)return;
    closing=true;stop();drag=null;
    document.removeEventListener('visibilitychange',visibility);
    window.removeEventListener('resize',fit);
    for(const o of dispose)o.dispose?.();
    scene.clear();
    renderer.dispose();
    if(!renderer.getContext().isContextLost())renderer.forceContextLoss();
    dialog.remove();
    state.leave();
  }
  function visibility(){if(document.hidden){stop();drag=null;velocity=0}else queue()}
  function close(){if(dialog.open)dialog.close();release()}
  dialog.onclose=release;
  el('.gLeave').onclick=close;
  el('.gTurn button').onclick=()=>turn(-1);
  el('.gTurn button:last-of-type').onclick=()=>turn(1);
  pull.onclick=toggle;
  el('.gSave').onclick=()=>{
    const a=document.createElement('a');
    a.href=letter.toDataURL();a.download='Iskra-2027.png';a.click();
  };
  // A fast swipe can suppress the browser's next synthetic click even with
  // touch-action:none. Commit intentional taps once, inside the same button.
  let tap=null;
  dialog.addEventListener('touchstart',e=>{
    const button=e.target.closest('button');
    tap=button&&e.touches.length===1?{button,point:e.touches[0]}:null;
  },{passive:true});
  dialog.addEventListener('touchcancel',()=>{tap=null});
  dialog.addEventListener('touchend',e=>{
    if(!tap)return;
    const {button,point}=tap,contact=e.changedTouches[0];tap=null;
    if(!e.cancelable||!contact||point.identifier!==contact.identifier)return;
    e.preventDefault();
    if(Math.hypot(contact.clientX-point.clientX,contact.clientY-point.clientY)<24&&
       button.contains(document.elementFromPoint(contact.clientX,contact.clientY)))button.click();
  },{passive:false});
  canvas.onpointerdown=e=>{
    if(drag||!e.isPrimary||e.button>0)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,moved:false,t:e.timeStamp};
    canvas.setPointerCapture(e.pointerId);velocity=0;
  };
  canvas.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.last,dt=Math.max(9,e.timeStamp-drag.t);
    drag.last=e.clientX;drag.t=e.timeStamp;
    if(Math.abs(e.clientX-drag.x)<4&&!drag.moved)return;
    drag.moved=true;
    if(amount||opening)return;
    const change=dx*5/Math.min(canvas.clientWidth,canvas.clientHeight);
    azimuth+=change;
    if(!reduce){
      velocity=Math.max(-4,Math.min(4,change*800/dt));
      wind=Math.min(2,wind+Math.abs(change));
    }
    queue();
  };
  canvas.onpointerup=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dy=e.clientY-drag.y;
    const contact=drag;
    drag=null;
    if(e.timeStamp-contact.t>90)velocity=0;
    const x=e.clientX/canvas.clientWidth,y=e.clientY/canvas.clientHeight;
    const onKnob=y>.57&&Math.abs(x-.5)<.2;
    if(!contact.moved){
      if((opening&&dy< -28)||(!opening&&onKnob))toggle();
      else if(!opening)turn(x<.5?-1:1);
    }
  };
  canvas.onlostpointercapture=canvas.onpointercancel=()=>{drag=null};
  canvas.addEventListener('webglcontextlost',()=>{if(!closing)close()});
  dialog.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.key==='Tab')return;
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return}
    if(e.code==='Space'&&document.activeElement?.tagName==='BUTTON'&&document.activeElement!==pull)return;
    if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){
      e.preventDefault();turn((e.code==='ArrowLeft'||e.code==='KeyA')?-1:1);
    }else if(['Space','KeyE','ArrowUp','ArrowDown'].includes(e.code)){
      e.preventDefault();if(!e.repeat)toggle();
    }
  });
  document.body.append(dialog);
  dialog.showModal();pull.focus({preventScroll:true});
  window.addEventListener('resize',fit);
  document.addEventListener('visibilitychange',visibility);
  fit();
};
})();
