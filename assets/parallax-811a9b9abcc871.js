/* Пересменка. Coordinates in metres, moving toward the sign means decreasing Z. */
window.iskraParallax=(()=>{
'use strict';
const {sin,cos,hypot,PI,min,max,abs,atan2,exp}=Math, clamp=(n,a,b)=>min(max(a,n),b);
const save='iskra.parallax.1',art='iskra.parallax.art';
const start=()=>({x:0,z:8.7,past:false,plane:false,wire:false,side:0,ink:0});
const safe=fn=>{try{return fn()}catch{return null}};
// Keep the same clearance for phase changes and for normal movement.
function obstacle(x,z,past){
  if(abs(x)>4.61||z>9.15||z< -9.08)return 'Стена';
  if(past){
    if(abs(z-.15)<1.07)return 'Строительные леса';
    if(abs(x)<1.47&&abs(z+5.25)<.98)return 'Катушка';
    if(abs(x)>3.27&&abs(z-7.35)<1.25&&x<0)return 'Палеты';
  }else{
    if(abs(z-5.2)<.71)return 'Стеклянная дверь';
    if(abs(x)<2.78&&abs(z-.34)<3.05)return 'Стол';
    if(hypot(x+4,z-7.36)<1.53)return 'Ёлка';
    if(abs(x)>3.79&&abs(z+5.32)<1.63)return 'Кресло';
  }
  return '';
}
function resume(){
  const p=safe(()=>JSON.parse(localStorage.getItem(save)));
  if(!p||![p.x,p.z,p.ink].every(Number.isFinite)||![p.plane,p.wire,p.past].every(v=>typeof v==='boolean')||
    ![-1,0,1].includes(p.side)||p.ink<0||p.ink>1||(p.side&&!p.wire)||(p.ink&&!p.side)||
    obstacle(p.x,p.z,p.past))return start();
  return p;
}
const markup=`<style>
#parallax23{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;padding:0;margin:0;border:0;outline:0;background:#111426;color:white;overflow:hidden;font:500 clamp(15px,1.3vw,19px)/1.26 system-ui,sans-serif;touch-action:none;user-select:none;--lit:#ffda8b;--shadow:0 2px 6px #0e1229,0 1px 13px #090c24d9}
#parallax23 *{box-sizing:border-box}
#parallax23 [hidden]{display:none!important}
#parallax23 canvas{display:block;width:100%;height:100%;outline:none}
#parallax23 .pxHUD,#parallax23 aside{position:absolute;inset:0;text-shadow:var(--shadow);padding:max(15px,env(safe-area-inset-top)) max(3.2vw,14px,env(safe-area-inset-right)) max(19px,env(safe-area-inset-bottom)) max(3.2vw,14px,env(safe-area-inset-left))}
#parallax23 .pxHUD{display:flex;flex-direction:column;justify-content:space-between;background:linear-gradient(180deg,#050922c4,transparent 23%,transparent 68%,#040c20de);pointer-events:none}
#parallax23 button{appearance:none;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;min-height:44px;min-width:42px;font:inherit;font-weight:650;letter-spacing:-.02em;color:inherit;pointer-events:auto;background:none;border:0;border-radius:0;text-shadow:var(--shadow);box-shadow:none;padding:0 6px;gap:12px}
#parallax23 button:is(:hover,:focus-visible){color:var(--lit)}
#parallax23 button:focus-visible{outline:2px solid currentColor;outline-offset:3px}
#parallax23 svg{display:block;width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 1px 4px #010619)}
#parallax23 header{display:flex;align-items:flex-start}
#parallax23 header>div{flex:1}
#parallax23 small{display:block;font:700 .68em/1.3 system-ui;letter-spacing:.13em;text-transform:uppercase;color:var(--lit);margin-bottom:5px}
#parallax23 h2{color:white;font:650 clamp(20px,2.2vw,34px)/1.08 system-ui;letter-spacing:-.038em;margin:0}
#parallax23 footer{text-align:center}
#parallax23 p{margin:0 auto 9px;max-width:37em;text-wrap:balance;font-weight:540}
#parallax23 kbd{font:500 .78em/1 system-ui;color:white;background:none;border:0;border-radius:0;box-shadow:none;padding:0}
#parallax23 [data-pass],#parallax23 [data-do],#parallax23 aside button:first-of-type{border-bottom:2px solid;color:var(--lit)}
#parallax23 [data-do]{margin-left:2em}
#parallax23 .pxPad{position:absolute;bottom:max(28px,env(safe-area-inset-bottom));left:max(5vw,env(safe-area-inset-left));width:100px;height:100px;border:1px solid #fff9;border-radius:50%;background:#15172a26;pointer-events:auto}
#parallax23 .pxPad i{display:block;position:absolute;left:32px;top:32px;width:34px;height:34px;border-radius:50%;background:#ffe5aabb}
#parallax23 aside{background:linear-gradient(90deg,#06112be3,transparent 88%);display:flex;flex-direction:column;align-items:flex-start;justify-content:center;padding-left:7vw}
#parallax23 aside h2{max-width:10em;font-size:clamp(35px,4vw,64px)}
#parallax23 aside p{max-width:24em;margin:18px 0}
#parallax23 aside button{margin-right:1em;padding:0}
#parallax23[data-touch] footer{margin-left:112px}
#parallax23[data-touch] kbd{display:none}
#parallax23[data-stage=done] .pxHUD{background:none}
#parallax23[data-stage=done] :is(header>div,footer,.pxPad,[data-pause],[data-sound]){display:none}
#parallax23[data-stage=done] [data-exit]{margin-left:auto}
#parallax23[data-stage=done] aside{background:linear-gradient(180deg,#06112ba6,transparent 21%,transparent 68%,#06112be3);align-items:center;justify-content:flex-end;text-align:center;padding-left:max(3.2vw,14px,env(safe-area-inset-left))}
#parallax23[data-stage=done] aside small{display:none}
#parallax23[data-stage=done] aside h2{position:absolute;top:max(22px,env(safe-area-inset-top));left:max(3.2vw,16px,env(safe-area-inset-left));font-size:clamp(23px,2.4vw,36px);max-width:85%}
#parallax23[data-stage=done] aside p{max-width:43em;margin:0 auto 6px}
@media(max-width:670px){#parallax23 h2{font-size:20px}#parallax23 header button{min-width:37px}#parallax23 footer p{font-size:14px}#parallax23 [data-do]{margin-left:0}#parallax23 footer button{font-size:14px}#parallax23 aside{background:linear-gradient(90deg,#06112be3,#06112c65)}}
@media(max-height:500px){#parallax23 .pxHUD{padding-block:max(8px,env(safe-area-inset-top)) max(9px,env(safe-area-inset-bottom))}#parallax23 .pxPad{bottom:12px}#parallax23 p{margin-bottom:1px;font-size:13px}}
</style>
<canvas aria-label="Переговорная в день монтажа и в канун Нового года"></canvas>
<div class="pxHUD">
<header><div><small>Пересменка</small><h2></h2></div>
<button data-sound aria-label="Звук"><svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path class="pxAudio"/></svg></button>
<button data-pause aria-label="Пауза"><svg viewBox="0 0 24 24"><path d="M8 5v14m8-14v14" stroke-width="3"/></svg></button>
<button data-exit aria-label="Выйти"><svg viewBox="0 0 24 24"><path d="M5 5l14 14m0-14L5 19"/></svg></button></header>
<footer>
<p role="status"></p>
<button data-pass><svg viewBox="0 0 28 24"><path d="M10 5H3v16h22V5h-7M12 2h4v5h-4zM7 16q3-4 6 0m3-5h5m-5 4h4"/><circle cx="10" cy="11" r="1.2"/></svg><span></span><kbd>Пробел</kbd></button>
<button data-do hidden><span></span><kbd>E</kbd></button>
</footer><div class="pxPad" hidden><i></i></div></div>
<aside hidden><small>Пересменка</small><h2></h2><p></p><div><button></button><button data-reset>Сначала</button><button>Выйти</button></div></aside>`;

function audioKit(sound){
  let active=!!(typeof sound==='function'?sound():sound),ac;
  const off=()=>{ac?.close().catch(()=>{});ac=null};
  function note(f,vol=.09,d=.48,delay=0,ratio=1){
    if(!active||navigator.userActivation?.hasBeenActive===false)return;
    safe(()=>{
      ac??=new AudioContext();
      if(ac.state==='suspended')ac.resume().catch(()=>{});
      const a=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;
      a.frequency.value=f;a.frequency.exponentialRampToValueAtTime(f*ratio,t+d);
      g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);
      g.gain.exponentialRampToValueAtTime(.0001,t+d);a.connect(g).connect(ac.destination);
      a.start(t);a.stop(t+d+.03);
    });
  }
  return {note,off,active:()=>active,toggle(){active=!active;if(active)note(440);else off()},
    swipe(old){note(old?210:710,.18,.61,0,old?3.5:.26);note(old?932:659,.055,1,.28)},
    finish(){[440,554.36,659.26,880,1318.51].forEach((f,i)=>{note(f,.12,2.2,i*.19);note(f/2,.095,2,i*.18)})}};
}

// Copper in afternoon sun vs. cobalt and champagne at the company party.
function build(T,scene){
  let seed=812;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function tex(w,h,draw){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    draw(c.getContext('2d'),w,h);
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
  }
  const lamp=(color,opacity=1,map=null)=>new T.MeshBasicMaterial({color,map,transparent:opacity<1,opacity,depthWrite:opacity===1});
  const solid=(color,roughness=.68,metalness=.1,map=null)=>new T.MeshStandardMaterial({color,roughness,metalness,map});
  const cube=new T.BoxGeometry(1,1,1),ball=new T.SphereGeometry(1,18,14),bead=new T.SphereGeometry(1,8,6),
    tube=new T.CylinderGeometry(1,1,1,20),sheet=new T.PlaneGeometry(1,1),round=new T.RoundedBoxGeometry(1,1,1,3,.12);
  function group(p=scene,x=0,y=0,z=0){
    const g=new T.Group();p.add(g);g.position.set(x,y,z);return g;
  }
  function put(p,g,m,x,y,z,w=1,h=1,d=1){
    const o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);o.scale.set(w,h,d);return o;
  }
  const halo=tex(128,128,c=>{
    const v=c.createRadialGradient(64,64,0,64,64,64);
    v.addColorStop(0,'#fff');v.addColorStop(.21,'#ffffff8e');v.addColorStop(.62,'#ffffff24');v.addColorStop(1,'#ffffff00');
    c.fillStyle=v;c.fillRect(0,0,128,128);
  });
  const lampGlow=lamp(0xffad48,.62,halo),blueGlow=lamp(0x84baff,.64,halo),shade=lamp(0x090a21,.84,halo);
  const gold=solid(0xffb84a,.2,.29),black=solid(0x11142b,.36,.15),oak=solid(0x924128),brass=solid(0xd8742c,.31,.4),
    trim=solid(0x697698,.31,.38),rim=solid(0x22294d,.27,.25),pale=solid(0xffecdf,.45),
    line=lamp(0xffca69),cream=lamp(0xfff5db),ice=lamp(0x8ddaff),rosy=lamp(0xff8a66),red=solid(0xb90e31,.28),
    azure=solid(0x183678,.31),orange=solid(0xff5517,.52),steel=solid(0x4c5267,.32,.28);
  const temp=new T.Object3D();
  // One instanced draw per static material and shape per removable section.
  function batch(p,draw){
    const grouped=new Map();
    function stamp(m,x,y,z,w,h,d,g=cube,ax=0,ay=0,az=0){
      temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(ax,ay,az);temp.updateMatrix();
      if(!grouped.has(m))grouped.set(m,new Map());
      const set=grouped.get(m);
      if(!set.has(g))set.set(g,[]);
      set.get(g).push(temp.matrix.clone());
    }
    function bar(m,x,y,z,X,Y,Z,r){
      const a=X-x,b=Y-y,c=Z-z;
      stamp(m,(x+X)/2,(y+Y)/2,(z+Z)/2,r,hypot(a,b,c),r,tube,atan2(c,b),0,-atan2(a,hypot(b,c)));
    }
    const glow=(m,x,y,z,w,h)=>stamp(m,x,y,z,w,h,1,sheet);
    const shadow=(x,z,w,d,m=shade)=>stamp(m,x,.014,z,w,d,1,sheet,-PI/2);
    draw(stamp,bar,glow,shadow);
    for(const [m,set] of grouped)for(const [g,matrices] of set){
      const o=new T.InstancedMesh(g,m,matrices.length);
      matrices.forEach((v,i)=>o.setMatrixAt(i,v));p.add(o);
    }
  }
  function billboard(p,map,x,y,z,w,h){
    const m=lamp(0xffffff,.999,map);
    return put(p,sheet,m,x,y,z,w,h,1);
  }
  const now=group(),then=group(),door=group(now),scaffold=group(then);
  const wash=new T.HemisphereLight(0xffeeec,0x948eb4,1.8);
  const sun=new T.DirectionalLight(0xffe6c6,2.1);
  const fill=new T.DirectionalLight(0x8cc4ff,1.4);
  const strip=new T.PointLight(0xffbb5c,7,5),accent=new T.PointLight(0xff9f40,14,7);
  const shine=new T.PointLight(0x83aaff,14,7);
  fill.position.set(-5,3,-7);strip.position.set(0,3.8,1);
  accent.position.set(-3.2,2.4,6.6);shine.position.set(.5,2.2,-8.8);
  scene.add(wash,sun,fill,strip,accent,shine);
  scene.fog=new T.Fog(0x635f8d,10,57);
  scene.background=new T.Color(0x6d7094);
  const grain=tex(512,512,(c,w,h)=>{
    const a=c.createImageData(w,h);
    for(let i=0;i<a.data.length;i+=4){
      const v=112+rand()*53;
      a.data[i]=a.data[i+1]=a.data[i+2]=v;a.data[i+3]=255;
    }
    c.putImageData(a,0,0);
  });
  // Analytic reflections on honed stone. Only the tall windows and hanging
  // strips need to move with the eye, no second camera on mobile GPUs.
  const floorMat=new T.ShaderMaterial({
    uniforms:{uPast:{value:0},uGrain:{value:grain},uLight:{value:0},uSign:{value:null}},
    vertexShader:'varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}',
    fragmentShader:`varying vec3 v;
    uniform sampler2D uGrain,uSign;
    uniform float uPast,uLight;
    void main(){
      vec3 ray=normalize(v-cameraPosition);ray.y=-ray.y;
      float n=texture2D(uGrain,fract(v.xz*.19)).r-.23;
      vec2 tile=abs(fract((v.xz+.6)/1.2)-.5);
      float seam=1.-smoothstep(.004,.012,min(tile.x,tile.y));
      float ao=smoothstep(.04,1.,min(5.58-abs(v.x),v.z+10.98));
      vec3 color=mix(vec3(.045,.054,.106),vec3(.23,.176,.152),uPast)*(1.+n*(.6+uPast));
      color*=1.-seam*.38;
      float t=(sign(ray.x)*5.5-v.x)/ray.x;
      vec3 win=v+ray*t;
      float light=smoothstep(.05,.4,win.y)*(1.-smoothstep(3.6,5.1,win.y))*smoothstep(.008,.22,abs(fract(win.z/2.)-.5));
      vec3 tint=mix(vec3(.18,.32,.84),vec3(1.,.51,.19),uPast);
      color+=tint*light*(.28+uPast*.36+n*.6);
      float lampX=abs(v.x+ray.x*4.55/ray.y);
      color+=vec3(.94,.56,.27)*exp(-abs(lampX-2.95)*4.)*(.44+n)*(.97-uPast*.83);
      float band=abs(fract((v.z-v.x*.58)*.5)-.5);
      color+=vec3(.56,.28,.11)*smoothstep(.01,.08,band)*uPast*smoothstep(-5.,3.,v.x);
      if(abs(uLight)>.5&&ray.z<-.01){
        float d=length((v.xz-vec2(0.,-9.4))*vec2(.65,1.));
        vec3 neon=uLight<0.?vec3(.99,.31,.05):vec3(.082,.42,.99);
        vec3 wall=v+ray*((-10.21-v.z)/ray.z);
        vec2 st=(wall.xy-vec2(0.,2.62))/5.+.5;
        color+=neon*(.97*exp(-d)+texture2D(uSign,st+n*.022).r*.52);
      }
      gl_FragColor=vec4(color*(.45+.55*ao),1.);
      #include <colorspace_fragment>
    }`
  });
  put(scene,sheet,floorMat,0,0,1.6,11.12,25.4,1).rotation.x=-PI/2;

  function city(parent,old){
    const sky=tex(768,512,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,0,h);
      const colors=old?['#866e94','#ff8a55','#ffdc91','#eb745c']:['#060a2d','#203684','#d4879a','#2e3376'];
      [0,.42,.65,1].forEach((a,i)=>g.addColorStop(a,colors[i]));c.fillStyle=g;c.fillRect(0,0,w,h);
      for(let j=0;j<90;j++){
        const x=rand()*w,y=85+rand()*224;
        const streak=c.createLinearGradient(x-121,y,x+121,y);
        streak.addColorStop(0,'#ffffff00');streak.addColorStop(.58,old?'#ffdab51b':'#fcddd611');streak.addColorStop(1,'#ffffff00');
        c.fillStyle=streak;c.fillRect(x-121,y,242,1.3+rand()*3);
      }
      if(!old)for(let i=0;i<1230;i++){
        c.fillStyle=i%4?'#fff5b534':'#ffffff81';c.fillRect(rand()*w,rand()*267,.73,.68);
      }
    });
    const m=lamp(0xffffff,1,sky);m.fog=false;
    const skyline=[lamp(old?0xb15b54:0x151f54),lamp(old?0x8a4c55:0x292a5b),lamp(old?0x754153:0x1e1e3d)];
    for(const s of [-1,1])put(parent,sheet,m,s*41,8,0,115,49).rotation.y=-s*PI/2;
    put(parent,sheet,m,0,8,-40,87,49);
    const disk=lamp(old?0xffefb5:0xfff5ed);disk.fog=false;
    put(parent,ball,disk,old?19:-16,old?4.8:6.5,-21,1.9,1.9,1.9);
    const glow=lamp(old?0xffbe56:0xb8caff,.71,halo);glow.fog=false;
    put(parent,sheet,glow,old?18:-15,old?4.8:6.5,-20,19,19).rotation.y=old?-.65:.65;
    batch(parent,(b,rod)=>{
      for(let j=0;j<69;j++){
        const s=j%2?1:-1,z=13-rand()*49,x=s*(9+rand()*23),y=-5+rand()*10;
        const w=2+rand()*3;
        b(skyline[j%3],x,y-8,z,w,16,w);
        b(skyline[(j+1)%3],x,y+.23,z,w*.67,.56,w*.67);
        b(rosy,x,y+.51,z,.09,.13,.09);
        if(j%4===0){
          b(skyline[j%3],x,y+1,z,.061,2.38,.061);b(rosy,x,y+2.21,z,.073,.113,.073);
          if(!old)b(j%3?ice:line,x,y-.085,z,w+.023,.039,w+.023);
        }
        for(let row=0;row<11;row++)for(let col=-2;col<=2;col++){
          if(rand()<(old?.89:.69))continue;
          const light=rand()>.42?line:ice,h=y-.36-row*.68;
          b(light,x-s*(w*.5+.01),h,z+col*w*.18,.023,.24,w*.12);
          b(light,x+col*w*.18,h,z+w*.5+.01,w*.12,.24,.023);
        }
      }
      if(old){
        const metal=lamp(0x86413c),x=11;
        for(const z of [-3,-4])b(metal,x,-1,z,.17,14,.14);
        for(const y of [5,5.53])b(metal,x,y,-6,.25,.13,15);
        for(let i=0;i<14;i++){
          rod(metal,x,5,-12.8+i,x,5.54,-11.8+i,.055);
          rod(metal,x,i-8,-4,x,i-7,-3,.075);
        }
        b(metal,x,3,-10.4,.043,4,.038);
        b(metal,x,.95,-10.4,.12,.43,.28);
      }
    });
  }
  city(now,false);city(then,true);
  batch(scene,(b,rod,glow,shadow)=>{
    b(rim,0,5.2,.7,11.3,.28,24);
    for(let i=-5;i<=5;i++){
      const z=2*i+1;
      for(const s of [-1,1]){
        b(black,5.52*s,2.55,z,.13,5.09,.108);
        b(trim,5.43*s,2.52,z,.048,5,.05);
      }
    }
    for(const s of [-1,1]){
      b(rim,5.55*s,.15,.6,.35,.32,23.2);
      b(trim,5.42*s,.32,.6,.23,.043,23.2);
      b(rim,5.54*s,4.89,.6,.37,.45,23.2);
      b(trim,4.87*s,4.97,.6,.18,.07,23);
      b(rim,s*5.31,2.4,-10.85,.49,4.8,.21);
      b(rim,s*2.88,2.45,-10.84,.32,5,.2);
    }
    for(const z of [-8,-2,4,10])b(trim,0,4.96,z,11,.16,.13);
    b(black,0,2.5,-10.8,5.64,5.05,.23);
    shadow(0,-10.8,9,2.8);
  });
  // A cut vinyl decal is readable from the starting camera, but the
  // open shell of the same doorway is visible through it.
  const decal=tex(1536,512,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#7292cb36');g.addColorStop(.4,'#10173bd0');g.addColorStop(1,'#21345526');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    c.textAlign='center';c.fillStyle='#ffdc97';c.font='600 25px system-ui';c.fillText('П Е Р Е Г О В О Р Н А Я',w/2,125);
    c.fillStyle='#fffcf2';c.font='600 113px system-ui';c.fillText('Пересменка',w/2,245);
    c.fillStyle='#ffdb83';c.font='600 27px system-ui';c.fillText('З А К Р Ы Т О',w/2,318);
    for(const s of [-1,1]){
      c.save();c.translate(w/2+s*560,201);c.strokeStyle='#ffdf9a';c.lineWidth=2;
      for(let j=0;j<6;j++){
        c.rotate(PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,112);
        for(const n of [-1,1]){
          c.moveTo(n*25,101);c.lineTo(0,77);c.lineTo(n*28,49);c.lineTo(0,22);
        }
        c.stroke();
      }
      c.restore();
    }
    for(let i=0;i<110;i++){
      const x=rand()*w,y=rand()*h;
      if(abs(x-w/2)<392&&y>85&&y<335)continue;
      c.beginPath();c.arc(x,y,rand()*3+.6,0,2*PI);c.fill();
    }
    for(let i=0;i<27;i++)c.fillRect(55.8+i*54.8,380,30,3);
  });
  billboard(door,decal,0,1.9,5.24,10.96,3.8);
  batch(door,(b,rod,glow,shadow)=>{
    b(rim,0,4.4,5.2,11,1.21,.2);
    b(brass,0,.065,5.2,11,.13,.115);
    b(line,0,.13,5.28,11,.02,.025);
    b(gold,0,3.86,5.2,11,.13,.19);
    for(const s of [-1,1]){
      b(gold,s*2.7,1.96,5.21,.058,3.83,.12);
      b(rim,s*5.25,1.95,5.21,.19,3.83,.22);
      b(brass,s*2.45,1.23,5.43,.045,1.22,.045,tube);
      for(const y of [.68,1.75])b(brass,s*2.45,y,5.35,.052,.066,.19);
      b(cream,s*2.8,3.76,5.28,5.3,.048,.045);
      glow(lampGlow,s*2.8,3.72,5.33,6.6,.79);
      shadow(s*2.6,5.61,4.8,1.7,lampGlow);
    }
  });
  const holidayTree=group(now,-4,0,7.36);
  batch(holidayTree,(b,rod,glow,shadow)=>{
    shadow(0,0,3.5,3.5);
    b(brass,0,.25,0,.52,.5,.52,tube);
    const cone=new T.CylinderGeometry(.055,1,1,48);
    for(let i=0;i<7;i++){
      const r=1-.107*i;
      b(i%2?azure:rim,0,1+i*.36,0,r,1.25-i*.047,r,cone);
    }
    for(let i=0;i<178;i++){
      const a=i*.278,y=.45+i*.0162;
      const r=1.02-(y-.45)*.264;
      const x=cos(a)*r,z=sin(a)*r;
      b(i%4?cream:line,x,y,z,.026,.026,.026,bead);
      if(z>0&&i%2===0)glow(lampGlow,x,y,z+.03,.39,.39);
      if(i%4===0){
        const ra=.069+rand()*.054;
        b(i%3?gold:red,x*1.013,y+.13,z*1.013,ra,ra,ra,ball);
      }
    }
    for(const a of [0,PI/4,PI/2,-PI/4])b(cream,0,3.67,0,.037,.53,.037,cube,0,0,a);
    glow(lampGlow,0,3.67,.04,1.53,1.53);
    for(let j=0;j<5;j++){
      const x=sin(j*3.86)*.87,z=cos(j*3.86)*.86,r=.38+.1*rand();
      b([red,gold,azure][j%3],x,r/2,z,r,r,r,round);
      b(line,x,r/2,z,r+.012,r*.15,r+.012);
      b(pale,x,r/2,z,r*.12,r+.01,r+.014);
      shadow(x,z,1.15,.84);
    }
  });
  const walnut=tex(256,1024,(c,w,h)=>{
    c.fillStyle='#d67342';c.fillRect(0,0,w,h);
    for(let i=0;i<900;i++){
      c.strokeStyle=rand()>.5?'#5c160e40':'#ffb25d40';c.lineWidth=rand()*2.2;
      const x=rand()*w;c.beginPath();c.moveTo(x,0);
      c.bezierCurveTo(x+sin(i)*8,240,x-8,785,x,h);c.stroke();
    }
  });
  const timber=solid(0xffe6da,.41,.13,walnut);
  const screens=[0,1].map(n=>lamp(0xffffff,1,tex(256,160,(c,w,h)=>{
    c.fillStyle=n?'#112345':'#261f49';c.fillRect(0,0,w,h);c.fillStyle='#ffdc66';c.fillRect(19,18,48,7);
    for(let i=0;i<21;i++){
      const v=31+sin(i*.46)*14+i*2.7;
      c.fillStyle=i%3?'#7dbbff':'#acddff';c.fillRect(18+10*i,h-v-16,6,v);
    }
    c.fillStyle='#6189d6';c.fillRect(18,34,168,4);
  })));
  const keys=solid(0xe0e2f5,.36,.15,tex(256,192,(c,w,h)=>{
    c.fillStyle='#a1a3b8';c.fillRect(0,0,w,h);c.fillStyle='#171f40';
    for(let i=0;i<14;i++)for(let j=0;j<6;j++)c.fillRect(i*17+10,9+j*18,14,15);
    c.fillStyle='#777b99';c.fillRect(84,127,81,54);
  }));
  const cupEar=new T.TorusGeometry(.051,.012,6,14);
  batch(now,(b,rod,glow,shadow)=>{
    b(timber,0,.88,.34,2.52,.146,4.98,round);
    b(brass,0,.801,.34,2.49,.07,4.95,round);
    b(black,0,.971,.34,.39,.033,3.83,round);
    shadow(0,.35,6.1,8.5);
    for(const s of [-1,1]){
      b(rim,0,.39,.34+1.55*s,.68,.78,.46,round);
      b(line,s*.22,.957,.34,.013,.008,3.71);
      b(brass,s*2.95,4.61,.64,.18,.17,22.64);
      b(cream,s*2.95,4.5,.64,.098,.056,22.64);
      b(timber,s*2.5,2.5,-10.65,.58,5,.28);
      for(let k=0;k<8;k++)b(black,s*(2.25+k*.09),2.52,-10.455,.041,4.98,.12);
      b(line,s*2.16,2.53,-10.47,.043,4.52,.065);
      b(gold,s*1.92,.17,-10.45,.14,.12,.064);
      for(let j=0;j<4;j++){
        const z=2.16-1.23*j,x=s*1.74;
        shadow(x,z,1.76,1.62);b(trim,x,.31,z,.049,.52,.049,tube);
        b(azure,x,.562,z,.82,.22,.85,round);
        b(rim,x+s*.387,.869,z,.2,.77,.85,round,0,0,-s*.145);
        for(const k of [-1,1]){
          b(gold,x,.734,z+k*.375,.47,.057,.072,round);
          b(trim,x,.661,z+k*.375,.071,.18,.043);
          b(trim,x,.086,z,.088,.055,.87,cube,0,k*.73);
          for(const d of [-1,1])b(black,x+k*.285,.061,z+d*.304,.06,.06,.06,bead);
        }
        b(keys,s*.78,.964,z,.52,.031,.53,cube,0,s*.14);
        b(black,s*.56,1.198,z,.026,.465,.47,cube,0,s*.14,s*.29);
        b(screens[j%2],s*.580,1.197,z,.025,.39,.405,cube,0,s*.14,s*.29);
        b(pale,s*.87,1.057,z+.35,.081,.21,.081,tube);
        b(oak,s*.87,1.164,z+.35,.068,.012,.068,tube);
        b(pale,s*.956,1.056,z+.35,1,1,1,cupEar);
      }
      const x=s*4.68;
      shadow(x,-5.34,2.37,3.57);
      b(rim,x,.19,-5.34,1.08,.38,2.19,round);
      b(red,x,.46,-5.34,1.18,.36,2.34,round);
      b(red,x+.44*s,.82,-5.34,.31,.89,2.32,round);
      for(const d of [-1,1]){
        b(red,x,.7,-5.34+d*1.07,1.14,.42,.24,round);
        b(d===1?pale:gold,x+.17*s,.83,-5.34+d*.68,.27,.54,.59,round,d*.33,0,-s*.31);
      }
    }
    });
  const pendants=group(now);
  batch(pendants,(b,rod,glow)=>{
    const hoop=new T.TorusGeometry(1,.018,8,90);
    for(let i=0;i<3;i++){
      const z=1.98-i*1.76,r=i===1?.96:.7;
      b(line,0,3.5,z,r,r,r,hoop,PI*.48,0,0);
      b(brass,0,3.56,z,r,r,1.9,hoop,PI*.48);
      for(let j=0;j<12;j++){
        const x=cos(j*PI/6)*r,q=z+sin(j*PI/6)*r,h=.46+sin(i+j)*.31;
        b(trim,x,4.08-h/2,q,.009,1.7+h,.009);
        b(j%3?pale:gold,x,3.23-h,q,.069,.17,.069,ball);
        if(j%2===1)glow(lampGlow,x,3.23-h,q,.53,.57);
      }
    }
  });
  // The lens passes through the two dividers. Each one disappears only
  // once it lies entirely behind the hero.
  batch(scaffold,(b,rod,glow,shadow)=>{
    const x0=-5.25;
    for(let i=0;i<5;i++){
      const x=x0+i*2.625;
      shadow(x,.15,2.1,2.3);
      for(const z of [-.39,.69]){
        b(steel,x,2.07,z,.057,4.14,.057,tube);
        b(black,x,.051,z,.25,.102,.25);
        for(const y of [.39,1.81,2.77,3.83])b(gold,x,y,z,.073,.135,.073,tube);
        if(i===4)continue;
        b(trim,x+1.31,2.78,z,.06,2.62,.06,tube,0,0,PI/2);
        rod(trim,x,.42,z,x+2.625,1.83,z,.044);
        rod(trim,x,1.83,z,x+2.625,.42,z,.044);
        rod(trim,x,2.83,z,x+2.625,3.85,z,.044);
        rod(trim,x,3.85,z,x+2.625,2.83,z,.044);
      }
    }
    for(const y of [1.73,3.8]){
      b(oak,0,y,.15,10.64,.18,1.2);
      b(orange,0,y+.031,.782,10.7,.22,.077);
      for(let j=0;j<39;j++)b(black,j*.267-5.06,y+.031,.829,.127,.252,.024,cube,0,0,-.55);
    }
    for(const s of [-1,1]){
      b(black,s*3.93,1.95,.58,.31,.23,.23,round);
      b(line,s*3.93,2.17,.58,.117,.26,.117,tube);
      glow(lampGlow,s*3.93,2.17,.79,1.14,1.14);
    }
  });
  const canvas=solid(0xffe6c1,.87,.02,grain);
  const blueprint=lamp(0xffdcb7,.12,tex(1024,928,(c,w,h)=>{
    c.fillStyle='#000';c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=1;
    for(let j=-13;j<=13;j++){
      c.beginPath();c.moveTo(w/2+j*42,0);c.lineTo(w/2+j*42,h);
      c.moveTo(0,h/2+j*42);c.lineTo(w,h/2+j*42);c.stroke();
    }
    c.lineWidth=2;c.strokeRect(126,107,w-252,h-214);
    c.beginPath();c.arc(w/2,h/2,326,0,PI*2);c.stroke();
    c.font='600 17px monospace';c.fillStyle='#fff';c.fillText('ОСЬ',w/2+13,61);
    for(const x of [126,w-126])for(const y of [107,h-107]){
      c.fillRect(x-16,y-3,32,6);c.fillRect(x-3,y-16,6,32);
    }
  }));
  put(then,sheet,blueprint,0,2.54,-10.414,5.51,4.96);
  const beam=lamp(0xffdfac,.14,tex(512,512,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,0);
    g.addColorStop(0,'#ffffff00');g.addColorStop(.7,'#ffffff90');g.addColorStop(1,'#fffffffa');
    c.fillStyle=g;
    for(let i=0;i<117;i++){
      const y=rand()*214;c.globalAlpha=.6*rand();
      c.beginPath();c.moveTo(0,y+296);c.lineTo(w,y);c.lineTo(w,y+14);c.lineTo(0,y+324);c.closePath();c.fill();
    }
  }));
  for(const z of [-8,-3,3,7])put(then,sheet,beam,1.54,2.57,z,7.63,5.1);
  batch(then,(b,rod,glow,shadow)=>{
    b(canvas,0,2.54,-10.575,5.55,5,.24);
    for(const y of [1,2,3,4])b(steel,0,y,-10.45,5.54,.014,.025);
    for(const x of [-1.4,1.4])b(steel,x,2.51,-10.45,.019,4.96,.025);
    for(const s of [-1,1]){
      for(let j=0;j<6;j++)b(j%2?steel:trim,s*(2.81+j*.19),4.61,.62,.067,.067,22.64);
      for(let j=0;j<3;j++)b(trim,s*(1.72+j*.38),4.84,0,.136,22,.136,tube,PI/2);
      b(black,s*3.08,2.47,-10.33,.092,4.94,.092,tube);
      for(const y of [.4,2.56,4.43])b(orange,s*3.08,y,-10.33,.125,.18,.125,tube);
      b(orange,s*3.87,.016,2.29,.061,.019,4.62);
      for(const z of [1.79,3.11]){
        for(const n of [-1,1])b(line,s*3.87+n*.189,.031,z,.061,.012,.55,cube,0,n*.82);
      }
      for(const z of [5.84,-4.5,-8.7]){
        const x=s*5.13;
        b(black,x,1.1,z,.037,2.2,.037,tube);
        for(const dx of [-.18,.18])for(const dz of [-.29,.29]){
          rod(steel,x,.84,z,x+dx,.05,z+dz,.032);
          b(black,x+dx,.028,z+dz,.052,.056,.052,tube);
        }
        b(orange,x,2.18,z,.54,.42,.18,round,0,-s*.52);
        b(cream,x-s*.064,2.18,z+.113,.41,.31,.019,cube,0,-s*.52);
        glow(lampGlow,x-s*.13,2.18,z+.21,2.21,2.21);
        shadow(x,z,1.6,1.6);
      }
    }
    for(let j=0;j<4;j++){
      const x=-4.31,z=7.32,y=.08+j*.24;
      b(oak,x,y,z,1.53,.16,1.61);
      for(let k=0;k<6;k++)b(j%2?brass:oak,x+.273*k-.68,y+.12,z,.211,.08,1.66);
    }
    for(let j=0;j<3;j++){
      const x=-4.71+j*.37,z=7.28+rand()*.41;
      b(steel,x,1.13,z,.16,.34,.16,tube);
      b(orange,x,1.14,z,.164,.19,.164,tube);
      b(pale,x,1.31,z,.155,.037,.155,tube);
    }
    // Cable drum and workbench.
    shadow(0,-5.24,4.3,1.97);
    b(brass,0,.76,-5.25,2.04,.105,.95);
    for(const s of [-1,1])for(const d of [-1,1])rod(steel,s*.77,.71,-5.25+d*.36,s*.9,.02,-5.25-d*.36,.046);
    for(const s of [-1,1]){
      b(orange,s*.34,1.17,-5.25,.36,.076,.36,tube,0,0,PI/2);
      b(steel,s*.39,1.17,-5.25,.128,.081,.128,tube,0,0,PI/2);
    }
    for(let j=0;j<13;j++)b(j%2?cream:line,j*.049-.29,1.17,-5.25,.303,.039,.303,tube,0,0,PI/2);
    glow(lampGlow,0,1.17,-4.91,2.6,2.6);
  });
  // A folded paper plane on the sill has no objective marker.
  const sillY=.972,planeY=sillY+.105/2+.095;
  const plane=group(scene,4.98,planeY,3.21);
  const paper=new T.BufferGeometry();
  paper.setAttribute('position',new T.Float32BufferAttribute([
    -.45,.06,-.2, .28,.06,-.18, .19,.06,.14,
    -.45,.06,-.2, .19,.06,.14, .14,-.095,.12,
    -.45,.06,-.2, .14,-.095,.12, .17,.066,.19,
    -.45,.06,-.2, .17,.066,.19, -.04,.06,.38
  ],3));paper.computeVertexNormals();
  const white=solid(0xfff8d3);white.side=T.DoubleSide;
  put(plane,paper,white,0,0,0);put(plane,sheet,lampGlow,0,.013,.21,1.1,1.03);
  put(then,cube,steel,5.24,sillY,3.25,.54,.105,1.36);
  // One continuous chalk stroke for each sign. The same vertices are used
  // as the template in the unfinished room and as the neon tube years later.
  const star=Array.from({length:11},(_,i)=>{
    const a=PI*(i-2)/5,r=i%2?.63:1.55;return [sin(a)*r,cos(a)*r];
  });
  const comet=[[-1.85,-.95],[-1.05,-.65],[.04,-.064],[.54,.35],[.48,1.03],[1.03,.73],[1.53,1.15],
    [1.45,.51],[1.95,.09],[1.31,.04],[1.1,-.55],[.81,.003],[.27,-.11],[-.81,-.95],[-1.51,-1.23],[-.4,-.49]].reverse();
  function socket(side,path){
    const x=side*3.29,m=side<0?line:ice,h=side<0?lampGlow:blueGlow;
    const g=group(then,x,0,-9.91);
    batch(g,(b,rod,glow,shadow)=>{
      b(black,0,1.03,0,.73,1.45,.48,round);
      b(steel,0,.29,0,.48,.58,.25);
      b(m,0,.827,.255,.18,.078,.18,tube,PI/2);
      b(black,0,.827,.312,.13,.057,.13,tube,PI/2);
      b(m,0,.828,.344,.031,.033,.031,bead);
      glow(h,0,.82,.39,1.45,1.45);
      for(let i=1;i<path.length;i++){
        const [u,v]=path[i-1],[a,d]=path[i];
        rod(m,u*.146,1.381+v*.146,.259,a*.146,1.381+d*.146,.259,.017);
      }
      shadow(0,.71,2.79,2.14,h);
      b(m,0,.026,1.82,.031,.012,3.61);
      for(const s of [-1,1])b(m,.64*s,.032,.87,.047,.021,1.69);
    });
  }
  socket(-1,star);socket(1,comet);
  const signPaths=[star,comet].map((path,i)=>{
    const warm=i===0,m=warm?line:ice,h=warm?lampGlow:blueGlow;
    const reflection=tex(256,256,(c,w,h)=>{
      c.fillStyle='#000';c.fillRect(0,0,w,h);c.lineJoin='round';c.lineCap='round';
      c.beginPath();for(const [x,y] of path)c.lineTo(w*(.5+x/5),h*(.5-y/5));
      for(const size of [25,17,11,6]){
        c.lineWidth=size;c.strokeStyle=size>10?'#ffffff24':'#ffffff81';c.stroke();
      }
    });
    const lampArt=group(now,0,2.62,-10.21);
    const sketch=group(then,0,2.62,-10.32);
    const total=path.slice(1).reduce((n,[x,y],j)=>n+hypot(x-path[j][0],y-path[j][1]),0);
    const segments=[];
    const pencil=lamp(warm?0xffb025:0x9fdbff,.33);
    let at=0;
    for(let j=1;j<path.length;j++){
      const [x,y]=path[j-1],[X,Y]=path[j],len=hypot(X-x,Y-y),dir=-atan2(X-x,Y-y);
      const a=put(sketch,tube,pencil,(x+X)/2,(y+Y)/2,-.067,.023,len,.023);
      a.rotation.z=dir;
      const b=put(sketch,tube,m,x,y,0,.039,len,.039);b.rotation.z=dir;
      segments.push({x,y,X,Y,at,len,b});at+=len;
    }
    batch(lampArt,(b,rod,glow)=>{
      for(const {x,y,X,Y} of segments){
        rod(brass,x,y,-.089,X,Y,-.089,.088);
        rod(m,x,y,0,X,Y,0,.058);
        rod(cream,x,y,.033,X,Y,.033,.031);
        b(m,x,y,0,.06,.06,.06,ball);
        glow(h,x,y,.12,.97,.97);glow(h,(x+X)*.5,(y+Y)*.5,.12,1,1);
        rod(steel,x,y,-.33,x,y,-.08,.044);
      }
      glow(h,0,0,-.24,5.25,4.6);
    });
    const nib=put(sketch,ball,cream,0,0,.046,.078,.078,.078);
    const spark=put(sketch,sheet,h,0,0,.127,.65,.65);
    return {reflection,lampArt,sketch,draw(k){
      let tip=path[0];
      for(const {x,y,X,Y,at,len,b} of segments){
        const t=clamp((k*total-at)/len,0,1);b.visible=t>0;if(!b.visible)continue;
        b.position.set(x+(X-x)*t/2,y+(Y-y)*t/2,0);b.scale.y=len*t;tip=[x+(X-x)*t,y+(Y-y)*t];
      }
      nib.position.set(tip[0],tip[1],.046);spark.position.set(tip[0],tip[1],.127);
    }};
  });
  const signature=group(now,0,.59,-10.25);
  billboard(signature,tex(1024,128,(c,w,h)=>{
    c.textAlign='center';c.font='600 59px system-ui';c.fillStyle='#ffdea4';c.fillText('П О   Э С К И З У   И С К Р Ы',w/2,80);
  }),0,0,0,3.5,.4375);
  const paperTrail=group(now,0,2.62,-10.12);
  batch(paperTrail,(b,rod,glow)=>{
    for(let i=0;i<19;i++){
      const x=-3.34+i*.31,y=1.54+.35*sin(i*.27);
      rod(cream,x,y,0,x+.129,1.54+.35*sin((i+.4)*.27),0,.014);
    }
    for(const [x,y,X,Y] of [[2.3,1.16,3.61,1.65],[3.61,1.65,2.94,.81],[2.94,.81,2.7,1.13],[2.7,1.13,3.61,1.65],[2.7,1.13,2.3,1.16]]){
      rod(line,x,y,0,X,Y,0,.029);
    }
    glow(lampGlow,3,1.22,-.084,1.86,1.37);
  });
  const badge=group(scene);
  put(badge,round,gold,0,0,0,.28,.4,.026);
  billboard(badge,tex(256,364,(c,w,h)=>{
    c.fillStyle='#ffcf21';c.fillRect(0,0,w,h);c.fillStyle='#131326';
    c.font='900 112px system-ui';c.fillText('Т',80,136);c.font='700 36px system-ui';c.fillText('ИСКРА',63,225);
    for(let i=0;i<38;i++)c.fillRect(25+5.4*i,259,1+rand()*3,50);
    c.fillRect(91,16,74,16);
  }),0,0,.017,.26,.38);
  put(badge,sheet,lampGlow,0,0,-.038,.91,.98);
  const cable=new T.InstancedMesh(tube,line,52),bulbs=new T.InstancedMesh(bead,cream,13);
  cable.frustumCulled=bulbs.frustumCulled=false;then.add(cable,bulbs);
  function trail(p,t){
    cable.visible=bulbs.visible=p.wire;
    if(!p.wire)return;
    const x=p.side?p.side*3.29:p.x,z=p.side?-9.56:p.z;
    cable.material=p.side>0?ice:line;
    let a=0,b=1.38,d=-5.25;
    for(let i=0;i<cable.count;i++){
      const u=(i+1)/cable.count,bend=sin(PI*u);
      const h=max(.057,1.38*(1-u)**5+(p.side?.841:.72)*u**8);
      const X=u*x+.12*bend*sin(11*u+t),Z=-5.25+(z+5.25)*u;
      const dx=X-a,dy=h-b,dz=Z-d;
      temp.position.set((X+a)*.5,(h+b)*.5,(Z+d)*.5);
      temp.rotation.set(atan2(dz,dy),0,-atan2(dx,hypot(dy,dz)));
      temp.scale.set(.021,hypot(dx,dy,dz)+.011,.021);temp.updateMatrix();
      cable.setMatrixAt(i,temp.matrix);
      if(i%4===0){
        temp.scale.setScalar(.038+.013*sin(t*4-i*.44));temp.updateMatrix();bulbs.setMatrixAt(i/4,temp.matrix);
      }
      a=X;b=h;d=Z;
    }
    cable.instanceMatrix.needsUpdate=bulbs.instanceMatrix.needsUpdate=true;
  }
  const stripe=put(then,cube,line,0,.029,-8.63,.042,.024,.042);
  const chalk=put(then,sheet,lampGlow,0,.051,-8.63,1.08,1.08,1);
  chalk.rotation.x=-PI/2;
  const tip=put(then,ball,cream,0,.073,-8.63,.059,.059,.059);
  const flakes=Array.from({length:640},()=>[(rand()>.5?-1:1)*(5.94+6*rand()),rand()*9,10-24*rand(),.5+.8*rand(),.009+.024*rand()]);
  const snow=new T.InstancedMesh(bead,cream,flakes.length);snow.frustumCulled=false;now.add(snow);
  const heroShade=put(scene,sheet,shade,0,.019,0,1.4,1.59,1);heroShade.rotation.x=-PI/2;
  const cast=put(then,sheet,shade,0,.022,0,2.4,1.14,1);cast.rotation.x=-PI/2;
  const sparks=new T.InstancedMesh(bead,line,124);sparks.frustumCulled=false;now.add(sparks);
  function update(p,t,swipe,endAge,airAge){
    door.visible=p.z>5.19;scaffold.visible=p.z>.16;
    holidayTree.visible=p.z>5.09;
    pendants.visible=p.z> -2.67;
    heroShade.position.set(p.x,.019,p.z);
    cast.position.set(p.x-.55,.022,p.z+.22);cast.rotation.z=.38;
    const k=sin(swipe*PI);
    badge.visible=swipe>0&&swipe<1;
    badge.position.set(p.x+.49,.78+.74*k,p.z+.22);
    badge.rotation.set(-.27,.41*sin(swipe*PI*2),-.27+.51*k);
    plane.visible=!p.plane?p.past:p.past&&airAge<1.6;
    if(plane.visible){
      const u=p.plane?airAge/1.6:0;
      plane.position.set(4.98-u*9,planeY+sin(u*2.35)*2.8,3.21-u*5);
      plane.rotation.set(0,-.23,-.33*sin(u*PI));
    }
    const ready=p.ink===1;
    signPaths.forEach((s,j)=>{
      const selected=p.side===(j?1:-1);
      s.lampArt.visible=ready&&selected;s.sketch.visible=selected;
      if(selected)s.draw(p.ink);
    });
    signature.visible=ready;paperTrail.visible=ready&&p.plane;
    paperTrail.scale.x=-p.side||1;
    trail(p,t);
    stripe.visible=chalk.visible=tip.visible=!!p.side;
    if(p.side){
      stripe.material=p.side<0?line:ice;stripe.scale.x=max(.012,p.ink*5.86);
      stripe.position.x=p.side*(1-p.ink)*2.93;
      chalk.material=p.side<0?lampGlow:blueGlow;
      chalk.position.x=tip.position.x=p.side*(1-2*p.ink)*2.93;
    }
    flakes.forEach(([x,y,z,s,r],i)=>{
      temp.position.set(x+sin(t*.72+z)*.27,(y+9-(t*s%9))%9-2,z);temp.scale.setScalar(r);
      temp.updateMatrix();snow.setMatrixAt(i,temp.matrix);
    });
    snow.instanceMatrix.needsUpdate=true;
    sparks.visible=ready&&endAge>=0&&endAge<2.1;
    if(sparks.visible){
      for(let i=0;i<sparks.count;i++){
        const a=i*2.4,r=.48+(1-exp(-endAge*2.05))*(1.12+i%13*.253);
        const size=.037*(1-endAge/2.1);
        temp.position.set(cos(a)*r,2.7+sin(a)*r-endAge*endAge*.72,-9.9+endAge*(i%9*.17));
        temp.scale.setScalar(size);temp.updateMatrix();sparks.setMatrixAt(i,temp.matrix);
      }
      sparks.instanceMatrix.needsUpdate=true;
    }
  }
  function phase(old,p){
    then.visible=old;now.visible=!old;
    floorMat.uniforms.uPast.value=old?1:0;floorMat.uniforms.uLight.value=!old&&p.ink===1?p.side:0;
    floorMat.uniforms.uSign.value=signPaths[p.side<0?0:1].reflection;
    scene.fog.color.setHex(old?0xffbe91:0x735985);
    scene.background.setHex(old?0xf9a36e:0x554073);
    wash.color.setHex(old?0xffe6cd:0xc9d9ff);wash.intensity=old?1.87:1.55;
    sun.position.set(old?8:2,old?3:6,old?-3:4);
    sun.color.setHex(old?0xffbb7b:0xffe7c9);sun.intensity=old?3.2:1.93;
    strip.color.setHex(old?0xff9f40:0xffdc86);strip.intensity=old?4:11;
    accent.position.set(old?4:-3.2,2.5,6.6);
    shine.intensity=old?4:p.ink===1?22:6;
    shine.color.setHex(old?0xffdb9c:p.side<0?0xffac43:0x88aaff);
  }
  return {update,phase,dispose(){for(const sign of signPaths)sign.reflection.dispose()}};
}

// Both eras share the camera, hero and the same simulation step. Render the
// outgoing room only for the duration of a badge scan.
function lens(T,renderer,scene,camera,world){
  const overlay=new T.Scene(),target=new T.WebGLRenderTarget(1,1,{depthBuffer:true});
  target.texture.colorSpace=T.SRGBColorSpace;
  const center=new T.Vector3(),uniforms={uFrame:{value:target.texture},uTime:{value:0},uAspect:{value:1},uPast:{value:0},uCenter:{value:center}};
  const m=new T.ShaderMaterial({uniforms,transparent:true,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`varying vec2 v;
    uniform sampler2D uFrame;
    uniform float uTime,uAspect,uPast;
    uniform vec3 uCenter;
    void main(){
      vec2 p=(v-uCenter.xy)*vec2(uAspect,1.);
      float r=length(p);
      vec2 corner=.5+abs(uCenter.xy-.5);
      float edge=r-length(corner*vec2(uAspect,1.))*uTime;
      vec2 offset=normalize(p+vec2(.0001))*.041*exp(-abs(edge)*28.);
      vec3 c=texture2D(uFrame,v+offset).rgb;
      vec3 tint=mix(vec3(.29,.64,1.),vec3(1.,.51,.1),uPast);
      float s=exp(-abs(edge)*26.);
      c+=tint*(s*.76+exp(-abs(edge)*280.)*2.);
      float alpha=max(smoothstep(-.012,.025,edge),s);
      gl_FragColor=vec4(c,alpha);
      #include <colorspace_fragment>
    }`});
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),m);quad.frustumCulled=false;overlay.add(quad);
  return {show(p,t){
    if(t<1){
      target.setSize(renderer.domElement.width,renderer.domElement.height);
      renderer.setRenderTarget(target);world.phase(!p.past,p);renderer.render(scene,camera);
      renderer.setRenderTarget(null);
    }
    world.phase(p.past,p);renderer.render(scene,camera);
    if(t<1){
      center.set(p.x,.92,p.z).project(camera).multiplyScalar(.5).addScalar(.5);
      uniforms.uTime.value=t;uniforms.uPast.value=p.past?1:0;uniforms.uAspect.value=camera.aspect;
      renderer.autoClear=false;renderer.render(overlay,camera);renderer.autoClear=true;
    }
  },dispose(){target.dispose();quad.geometry.dispose();m.dispose()}};
}

function open({done,skin=0,sound=false,reduce=false}){
  const kit=window.iskraInteriorKit,T=kit.T;
  const dialog=document.createElement('dialog');
  dialog.id='parallax23';dialog.setAttribute('aria-label','Пересменка');dialog.innerHTML=markup;
  const $=s=>dialog.querySelector(s),canvas=$('canvas'),pass=$('[data-pass]'),act=$('[data-do]'),pad=$('.pxPad'),hud=$('.pxHUD'),
    tip=$('footer p'),overlay=$('aside'),buttons=overlay.querySelectorAll('button'),soundBtn=$('[data-sound]');
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.04,86);
  let world,scan;
  try{world=build(T,scene);scan=lens(T,renderer,scene,camera,world)}
  catch(e){renderer.dispose();renderer.forceContextLoss();throw e}
  const hero=kit.walker(),parent=hero.parent,before={
    position:hero.position.clone(),rotation:hero.rotation.clone(),scale:hero.scale.clone(),visible:hero.visible
  };
  hero.visible=true;hero.scale.setScalar(.54);scene.add(hero);
  const keys=new Set(),audio=audioKit(sound),events=new AbortController();
  const on=(target,k,fn,opt={})=>target.addEventListener(k,fn,{...opt,signal:events.signal});
  const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
  pad.hidden=!touch;dialog.toggleAttribute('data-touch',touch);
  const eye=new T.Vector3(),at=new T.Vector3(),aim=new T.Vector3(),axis={x:0,z:0};
  let p=resume(),vx=0,vz=0,heading=PI,stick=null,goal=null,frame=0,last=0,ended=false,paused=false,first=true,
    time=0,swipe=1,clock=0,notice='',expires=0,nextSave=0,airAge=9,endAge=-1,won=false,dirty=false,nextStep=0;
  const near=(x,z,r)=>hypot(x-p.x,z-p.z)<r;
  let foundPlane=safe(()=>JSON.parse(localStorage.getItem(art)))?.plane===true;
  const updateText=(el,value)=>{if(el.textContent!==value)el.textContent=value};
  const text=(s,d=2.3)=>{notice=s;expires=clock+d};
  const focus=()=>dialog.focus({preventScroll:true});
  function remember(){
    if(endAge<0&&dirty){
      safe(()=>localStorage.setItem(save,JSON.stringify(p)));
      dirty=false;nextSave=clock+.5;
    }
  }
  function stop(){
    keys.clear();goal=null;stick=null;axis.x=axis.z=vx=vz=0;pad.firstChild.style.transform='';
  }
  function stage(){
    if(endAge>=0)return 'done';
    if(p.ink===1)return 'lit';
    if(p.side)return 'draw';
    if(p.wire)return 'wire';
    if(p.z< -2.72)return 'bench';
    if(p.z<1.23)return 'desk';
    if(p.z<4.49)return 'bypass';
    return 'glass';
  }
  function action(){
    if(!p.past)return '';
    if(!p.plane&&near(4.98,3.21,1.27))return 'Самолётик';
    if(!p.wire&&near(0,-5.25,2.38))return 'Взять шнур';
    return '';
  }
  function interact(){
    const a=action();
    if(a==='Самолётик'){
      p.plane=true;airAge=reduce?2:0;audio.note(737,.08,.54,0,1.6);text('Лети. Увидимся на Новый год!');
    }else if(a==='Взять шнур'){
      p.wire=true;audio.note(440);audio.note(659,.076,.52,.11);text('Звезда слева. Комета справа.');
    }else return;
    dirty=true;remember();
  }
  function switchEra(){
    if(endAge>=0||paused)return;
    const block=obstacle(p.x,p.z,!p.past);
    if(block){
      text(block+' на этом месте. '+(block==='Стол'?'Сместись к окну.':block==='Стеклянная дверь'?'Ещё шаг вперёд.':'Отойди на шаг.'));
      audio.note(164,.14,.29,0,.45);return;
    }
    p.past=!p.past;swipe=reduce?1:0;expires=0;audio.swipe(p.past);
    dirty=true;remember();
  }
  const inkAtFeet=()=>clamp(.5-p.side*p.x/5.86,0,1);
  function indicate(){
    const m=stage(),a=action();
    if(dialog.dataset.stage!==m)dialog.dataset.stage=m;
    const era=p.past?'past':'now';
    if(dialog.dataset.era!==era){
      dialog.dataset.era=era;dialog.style.setProperty('--lit',p.past?'#fff0ac':'#ffda8b');
      updateText($('header small'),p.past?'Монтаж  ·  15 августа':'Новый год  ·  31 декабря');
      updateText($('[data-pass] span'),p.past?'На праздник':'На стройку');
    }
    act.hidden=!a;updateText($('[data-do] span'),a);
    const heading={glass:'Пройди за стекло',bypass:'Обойди леса',desk:'К дальней стене',bench:'Найди шнур',
      wire:'Выбери рисунок',draw:p.side<0?'Зажги звезду':'Запусти комету',lit:'Вернись на праздник',done:'Пересменка'}[m];
    updateText($('header h2'),heading);
    let s='';
    if(m==='glass')s=p.past?(touch?'Иди вперёд. Веди стиком или коснись пола.':'WASD или стрелки · Иди вперёд, пока двери нет.'):'Пропуск помнит офис до ремонта. Переключи время.';
    if(m==='bypass')s=p.past?(abs(p.x)<2.78?'Шагни к любому окну. Там будет проход.':'Леса исчезнут, когда вернёшься на праздник.'):
      (abs(p.x)<2.78?'Обойди стол со стороны окна.':'Пройди вдоль стола к дальней стене.');
    if(m==='desk')s=p.past?'Иди к светящейся катушке на верстаке.':'Дойди до края стола и вернись на стройку.';
    if(m==='bench')s=p.past?(a?'Протяни световой шнур к стене.':'Подойди к светящейся катушке на верстаке.'):
      'Вывеска погасла. Найди шнур в день монтажа.';
    if(m==='wire')s=p.past?'Протяни шнур к гнезду. Слева звезда, справа комета.':'Вернись на стройку. Там остался шнур.';
    if(m==='draw')s=p.past?(p.z> -7.56?'Подойди ближе к стене.':inkAtFeet()>p.ink+.12?'Вернись к огоньку на полу.':p.side<0?'Иди вдоль стены вправо →':'← Иди вдоль стены влево'):'Пропуск помнит твой эскиз. Дорисуй его на стройке.';
    if(m==='lit')s=p.z> -6?'Подойди к дальней стене.':'Посмотри, что сделали по твоему эскизу.';
    if(a==='Самолётик')s='На крыле написано «До 31 декабря».';
    updateText(tip,expires>clock?notice:s);
  }
  function finish(){
    stop();endAge=0;won=true;audio.finish();
    const mark=p.side<0?'star':'comet';
    safe(()=>localStorage.removeItem(save));
    foundPlane||=p.plane;
    safe(()=>localStorage.setItem(art,JSON.stringify({mark,plane:foundPlane})));
    window.iskraMilestone?.('parallax');
  }
  function menu(end){
    stop();overlay.hidden=false;hud.hidden=true;
    updateText($('aside h2'),end?(p.side<0?'Звезда Искры':'Комета Искры'):'Пересменка');
    updateText($('aside p'),end?('В августе здесь был только твой эскиз. Теперь под ним встречают Новый год.'+
      (p.plane?' А самолётик всё-таки долетел!':'')):'Меняй время прямо на ходу. Пропуск сработает, если по ту сторону свободно.');
    updateText(buttons[0],end?'Ещё раз':'Продолжить');buttons[1].hidden=end;
    buttons[0].focus({preventScroll:true});
  }
  function pause(want){
    if(endAge>=0||paused===want)return;
    paused=want;last=0;
    if(want){remember();menu(false)}else{overlay.hidden=true;hud.hidden=false;focus()}
  }
  function restart(){
    stop();p=start();safe(()=>localStorage.removeItem(save));
    first=true;expires=0;heading=PI;paused=dirty=false;last=0;airAge=9;endAge=-1;swipe=1;
    overlay.hidden=true;hud.hidden=false;focus();
  }
  function walk(dt){
    const held=(a,b)=>Number(keys.has(a)||keys.has(b));
    let dx=axis.x+held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'),
        dz=axis.z+held('KeyS','ArrowDown')-held('KeyW','ArrowUp');
    if(goal){
      dx=goal.x-p.x;dz=goal.z-p.z;
      const d=max(.54,hypot(dx,dz));dx/=d;dz/=d;
      if(hypot(dx,dz)<.083){goal=null;dx=dz=0}
    }
    const a=1-exp(-14*dt),speed=3.81/max(1,hypot(dx,dz));
    vx+=(dx*speed-vx)*a;vz+=(dz*speed-vz)*a;
    if(hypot(vx,vz)>.06){
      if(!obstacle(p.x+vx*dt,p.z,p.past))p.x+=vx*dt;else vx=0;
      if(!obstacle(p.x,p.z+vz*dt,p.past))p.z+=vz*dt;else vz=0;
      dirty=true;
    }else vx=vz=0;
    if(hypot(vx,vz)>.15){
      const diff=atan2(vx,vz)-heading;
      heading+=atan2(sin(diff),cos(diff))*(1-exp(-19*dt));
      if(clock>=nextStep){
        audio.note(p.past?182:152,.041,.092,0,.54);
        audio.note(p.past?590:423,.013,.047,.029,.49);
        nextStep=clock+.212;
      }
    }
    if(p.wire&&p.past&&!p.side&&near(Math.sign(p.x)*3.29,-9.25,1.54)&&abs(p.x)>2){
      p.side=Math.sign(p.x);audio.note(p.side<0?523:784);expires=0;dirty=true;
    }
    if(p.side&&p.past&&p.z< -7.56){
      const ink=inkAtFeet();
      if(ink>p.ink&&ink-p.ink<=.12){
        if(Math.floor(ink*7)>Math.floor(p.ink*7))audio.note([0,440,494,554,659,740,831,880][Math.floor(ink*7)],.063,.61);
        p.ink=ink;dirty=true;
      }
    }
    if(p.ink===1&&!p.past&&p.z< -6)finish();
    if(clock>=nextSave)remember();
  }
  function view(dt){
    const ar=camera.aspect,narrow=ar<.85;
    const finish=endAge<0?0:reduce?1:clamp(endAge*.69,0,1);
    const tilt=clamp((-p.z-6.1)*.43,0,1);
    const follow=(1-finish)*p.x;
    const finalX=narrow?clamp(p.x*.31,-1.23,1.23):Math.sign(p.x)*1.51;
    const zoom=max(0,.61-ar)*4;
    camera.fov=clamp(62/ar,56,94);
    const boom=(narrow?3.12:4.29)+zoom+tilt*(narrow?.79:.57);
    const lookX=Math.sign(p.x)*max(narrow?abs(finalX)*.74:0,(abs(p.x)-3.11)*.49);
    const reach=(abs(p.x-lookX)+1.06)/(ar*Math.tan(camera.fov*PI/360));
    const retreat=max(narrow?2.92:.52,reach-boom);
    const smooth=reduce||first?1:1-exp(-10.5*dt);
    aim.set(follow*.86+finalX*finish,3.37-.58*tilt-.57*finish,p.z+boom+retreat*finish);
    eye.lerp(aim,smooth);
    aim.set(follow*.54+finish*lookX,(narrow?.66:.43)+.95*tilt+.84*finish,p.z-2.67+1.26*tilt);
    at.lerp(aim,smooth);first=false;
    camera.position.copy(eye);camera.lookAt(at);camera.updateProjectionMatrix();camera.updateMatrixWorld();
    hero.position.set(p.x,.018,p.z);
    const turn=atan2(-p.x,-10.51-p.z)-heading;
    hero.rotation.set(0,heading+finish*atan2(sin(turn),cos(turn)),0,'YXZ');
    kit.poseWalker(hero,time,min(1,hypot(vx,vz)/3.81),skin);
    if(endAge>=0)hero.userData.head.rotation.x-=.29*finish;
  }
  function fit(){
    const a=dialog.clientWidth||innerWidth,b=dialog.clientHeight||innerHeight;
    renderer.setPixelRatio(min(devicePixelRatio,1.8,Math.sqrt(1760000/(a*b))));
    renderer.setSize(a,b,false);camera.aspect=a/b;first=true;
  }
  const watch=new ResizeObserver(fit);
  function close(notify=true){
    if(ended)return;
    ended=true;remember();events.abort();watch.disconnect();cancelAnimationFrame(frame);audio.off();
    hero.removeFromParent();hero.position.copy(before.position);hero.scale.copy(before.scale);hero.rotation.copy(before.rotation);
    hero.visible=before.visible;parent?.add(hero);
    const bin=new Set();
    scene.traverse(o=>{
      if(o.geometry)bin.add(o.geometry);
      if(o.material){bin.add(o.material);if(o.material.map)bin.add(o.material.map)}
      if(o.material?.uniforms?.uGrain)bin.add(o.material.uniforms.uGrain.value);
      if(o.isInstancedMesh)bin.add(o);
    });
    for(const v of bin)v.dispose();
    world.dispose();scan.dispose();renderer.dispose();renderer.forceContextLoss();scene.clear();
    dialog.close();dialog.remove();if(notify)done(won);
  }
  function setAudio(){
    $('.pxAudio').setAttribute('d',audio.active()?'M16 9q3 3 0 6m3-9q6 6 0 12':'M16 9l6 6m0-6-6 6');
    soundBtn.setAttribute('aria-label',audio.active()?'Выключить звук':'Включить звук');
  }
  function slide(e){
    if(e.pointerId!==stick)return;
    const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2;
    const d=max(28,hypot(x,z));axis.x=x/d;axis.z=z/d;
    pad.firstChild.style.transform='translate('+axis.x*28+'px,'+axis.z*28+'px)';goal=null;
  }
  on(pad,'pointerdown',e=>{if(stick===null){stick=e.pointerId;pad.setPointerCapture(stick);slide(e)}});
  on(pad,'pointermove',slide);
  on(pad,'lostpointercapture',e=>{if(stick===e.pointerId){stick=null;axis.x=axis.z=0;pad.firstChild.style.transform=''}});
  on(canvas,'pointerdown',e=>{
    if(paused||endAge>=0)return;
    focus();
    const v=new T.Vector3(e.clientX/canvas.clientWidth*2-1,1-e.clientY/canvas.clientHeight*2,.4).unproject(camera).sub(camera.position);
    if(v.y>=-.002)return;
    v.multiplyScalar(-camera.position.y/v.y).add(camera.position);
    goal={x:clamp(v.x,-4.61,4.61),z:clamp(v.z,-9.08,9.15)};
  });
  act.onclick=()=>{interact();focus()};
  pass.onclick=()=>{switchEra();focus()};
  soundBtn.onclick=()=>{audio.toggle();setAudio();focus()};
  $('[data-pause]').onclick=()=>pause(true);
  $('[data-exit]').onclick=buttons[2].onclick=()=>close();
  buttons[0].onclick=()=>endAge>=0?restart():pause(false);
  buttons[1].onclick=restart;
  on(window,'blur',e=>{if(e.target===window)stop()});
  on(window,'pagehide',remember);
  on(document,'visibilitychange',()=>{last=0;if(document.hidden){remember();pause(true)}});
  dialog.oncancel=e=>{e.preventDefault();close()};
  on(canvas,'webglcontextlost',e=>{e.preventDefault();close()});
  on(window,'keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.code==='Tab')return;
    e.stopImmediatePropagation();
    if(e.code==='Escape'){e.preventDefault();close();return}
    if(['Space','Enter'].includes(e.code)&&document.activeElement?.tagName==='BUTTON'&&dialog.contains(document.activeElement))return;
    e.preventDefault();if(e.repeat)return;
    if(e.code==='KeyP'){pause(!paused);return}
    if(paused||endAge>=0)return;
    if(e.code==='Space'){switchEra();return}
    if(['KeyE','Enter'].includes(e.code)){interact();return}
    goal=null;keys.add(e.code);focus();
  },true);
  on(window,'keyup',e=>{keys.delete(e.code)},true);
  function loop(now){
    if(ended)return;
    frame=requestAnimationFrame(loop);
    const dt=last?min(.065,(now-last)/1000):0;last=now;
    if(paused||document.hidden)return;
    clock+=dt;time+=dt;swipe=min(1,swipe+dt*1.72);airAge+=dt;
    if(endAge<0)walk(dt);
    else{
      endAge+=dt;
      if(endAge>2.65&&overlay.hidden)menu(true);
    }
    indicate();view(dt);
    world.update(p,reduce?0:time,swipe,reduce?-1:endAge,airAge);
    scan.show(p,swipe);
  }
  try{
    document.body.append(dialog);dialog.showModal();focus();
    watch.observe(dialog);fit();setAudio();loop(performance.now());
  }catch(e){close(false);throw e}
}
return {open};
})();
