/* Two offices share the plane of a conference screen. Coordinates in metres.
   The guide and the snowball use the same path, including rail contacts. */
window.iskraLink=(()=>{
'use strict';
const {sin,cos,pow,hypot,min,max,abs,PI,atan2,exp}=Math, clamp=(x,a,b)=>min(b,max(a,x));
const save='iskra.link.1', side=2.57, start=3.48, end=-3.6;
const targets=[-1.6,.47,.86];
const safe=(fn,fallback)=>{try{return fn()}catch{return fallback}};
const hintPoint={x:-1.67,z:-1.35};

function pathFor(slope){
  const stops=[{x:0,z:start}];
  let x=0,z=start;
  while(z>end){
    const len=min(z-end,slope===0?Infinity:((slope<0?-side:side)-x)/slope);
    z-=len;x+=slope*len;
    stops.push({x,z});slope=-slope;
    if(stops.length>6)break;
  }
  return stops;
}
function sample(stops,distance){
  for(let i=1;i<stops.length;i++){
    const a=stops[i-1],b=stops[i];
    if(start-b.z>=distance){
      const k=(distance-start+a.z)/(a.z-b.z);
      return a.x+(b.x-a.x)*k;
    }
  }
  return stops.at(-1).x;
}
// The return leg from the left rail crosses the foot switch. Find the
// nearest point on that segment so a slow frame can't skip the contact.
function switchContact(path){
  if(path.length!==3||path[1].x>0)return 0;
  const a=path[1],b=path[2],dx=b.x-a.x,dz=b.z-a.z;
  const u=clamp(((hintPoint.x-a.x)*dx+(hintPoint.z-a.z)*dz)/(dx*dx+dz*dz),0,1);
  const x=a.x+dx*u,z=a.z+dz*u;
  return hypot(x-hintPoint.x,z-hintPoint.z)<.52?start-z:0;
}
function ballHeight(d,contact){
  const high=.204+.27*abs(sin(d*.77))+.37*sin(PI*d/(start-end));
  if(!contact)return high;
  const weight=max(0,1-abs(d-contact)/1.34);
  return high+(.342-high)*weight*weight;
}
const markup=`<style>
#linkCall{--h:#ffde72;--s:0 2px 6px #090e24,0 1px 12px #0e113cbd;border:none;position:fixed;inset:0;margin:0;max-width:none;max-height:none;width:100%;height:100%;background:#11132a;color:#fff;padding:0;overflow:hidden;font:500 clamp(15px,1.3vw,19px)/1.24 system-ui,sans-serif;touch-action:none;user-select:none;outline:0}
#linkCall *,#linkCall *::before{box-sizing:border-box}
#linkCall [hidden]{display:none!important}
#linkCall canvas{display:block;width:100%;height:100%;outline:0}
#linkCall .lcHud{position:absolute;inset:0;background:linear-gradient(180deg,#040a1fcf,transparent 19%,transparent 73%,#080d21db 99%);pointer-events:none;display:flex;flex-direction:column;justify-content:space-between;padding:max(17px,env(safe-area-inset-top)) max(3.2vw,16px,env(safe-area-inset-right)) max(18px,env(safe-area-inset-bottom)) max(3.2vw,16px,env(safe-area-inset-left));text-shadow:var(--s)}
#linkCall button{pointer-events:auto;appearance:none;border:0;background:none;color:inherit;font:inherit;font-weight:650;letter-spacing:-.02em;text-shadow:var(--s);cursor:pointer;min-height:44px;min-width:42px;padding:0 6px;border-radius:0;box-shadow:none}
#linkCall button:is(:hover,:focus-visible){color:var(--h)}
#linkCall button:focus-visible{outline:2px solid currentColor;outline-offset:3px}
#linkCall header,#linkCall .lcRow{display:flex;align-items:center;gap:6px;flex-shrink:0}
#linkCall .lcRow{justify-content:center;gap:clamp(7px,2.4vw,36px);position:relative}
#linkCall .lcHead{margin-right:auto;max-width:65%}
#linkCall small{display:block;font:700 .68em/1.35 system-ui;letter-spacing:.13em;text-transform:uppercase;color:var(--h);margin-bottom:5px}
#linkCall h2{color:white;font:650 clamp(20px,2.2vw,34px)/1.08 system-ui;letter-spacing:-.038em;margin:0}
#linkCall svg{display:block;width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round;margin:auto;filter:drop-shadow(0 1px 4px #010619)}
#linkCall .lcTip{text-align:center;font-size:.95em;font-weight:550;margin:0 auto 8px;max-width:35em;text-wrap:balance}
#linkCall .lcAim{font-size:30px;font-weight:400;line-height:1;color:#ffefbd;min-width:54px}
#linkCall .lcHit{border-bottom:2px solid currentColor;min-width:8.7em;color:var(--h);display:inline-flex;align-items:center;justify-content:center;gap:12px}
#linkCall .lcHit span{font-size:.77em;font-weight:400;color:white}
#linkCall .lcShadow{position:absolute;inset:0;background:linear-gradient(90deg,#06112ce8,transparent 88%);padding:0 7vw;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;text-shadow:var(--s)}
#linkCall .lcShadow h2{font-size:clamp(36px,4vw,64px);max-width:11em}
#linkCall .lcShadow p{max-width:24em;text-wrap:balance;margin:16px 0 24px}
#linkCall .lcShadow button{padding:0;margin-right:2em}
#linkCall .lcShadow button:first-of-type{color:var(--h);border-bottom:2px solid}
#linkCall .lcPad{display:block;position:absolute;bottom:max(28px,env(safe-area-inset-bottom));left:max(5vw,env(safe-area-inset-left));width:102px;height:102px;border:1px solid #fff9;border-radius:50%;background:#12192c35;pointer-events:auto}
#linkCall .lcPad i{display:block;position:absolute;left:33px;top:33px;background:#ffe5aabb;border-radius:50%;width:34px;height:34px}
@media (max-width:650px){#linkCall header{gap:0;align-items:flex-start}#linkCall .lcHead{max-width:calc(100% - 122px)}#linkCall h2{font-size:19px}#linkCall header button{min-width:38px}#linkCall .lcHud{padding-top:max(12px,env(safe-area-inset-top))}#linkCall .lcTip{font-size:14px}#linkCall .lcShadow{background:linear-gradient(90deg,#06112cee,#06112c70)}}
#linkCall[data-touch=on][data-mode=walk] footer{margin-left:118px}
@media(max-height:500px){#linkCall .lcHud{padding-block:max(8px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-bottom))}#linkCall .lcTip{margin:0 auto;font-size:13px}#linkCall .lcPad{bottom:12px;left:max(15px,env(safe-area-inset-left));width:90px;height:90px}#linkCall .lcPad i{top:27px;left:27px}#linkCall .lcHead small{margin-bottom:1px}}
</style>
<canvas aria-label="Переговорная с окном в Петербург"></canvas>
<div class="lcHud">
<header><div class="lcHead"><small>Москва ↔ Петербург</small><h2></h2></div>
<button data-audio aria-label="Звук"><svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path class="lcAudio"/></svg></button>
<button data-pause aria-label="Пауза"><svg viewBox="0 0 24 24"><path d="M8 5v14m8-14v14" stroke-width="3"/></svg></button>
<button data-exit aria-label="Выйти"><svg viewBox="0 0 24 24"><path d="M5 5l14 14m0-14L5 19"/></svg></button></header>
<footer>
<p class="lcTip" role="status"></p>
<div class="lcRow"><button class="lcAim" aria-label="Левее">‹</button><button class="lcHit"></button><button class="lcAim" aria-label="Правее">›</button></div>
</footer>
<div class="lcPad" hidden><i></i></div></div>
<div class="lcShadow" hidden><small></small><h2></h2><p></p><button></button><button></button></div>`;

function audioKit(sound){
  let enabled=!!(typeof sound==='function'?sound():sound),ac;
  function play(f=620,vol=.09,d=.38,delay=0,ratio=1){
    if(!enabled)return;
    try{
      ac??=new AudioContext();
      if(ac.state==='suspended')ac.resume().catch(()=>{});
      const a=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;
      a.type='sine';a.frequency.value=f;a.frequency.exponentialRampToValueAtTime(f*ratio,t+d);
      g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);
      g.gain.exponentialRampToValueAtTime(.0001,t+d);a.connect(g).connect(ac.destination);
      a.start(t);a.stop(t+d+.03);
    }catch{}
  }
  return {play,enabled:()=>enabled,toggle(){enabled=!enabled;if(!enabled){ac?.close().catch(()=>{});ac=null}else play()},
    chime(n){const f=[523.25,659.26,783.99][n];play(f,.17,1.4);play(f*2.01,.058,.81);play(f*3.13,.038,.5);
      if(n===2)[1046,784,1046,1318].forEach((v,i)=>play(v,.12,1.6,.28+i*.19))},
    dispose(){ac?.close().catch(()=>{})}};
}


// Cold granite and copper in Saint Petersburg, warm walnut in Moscow.
function build(T,scene){
  let seed=812;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const group=(x=0,y=0,z=0,p=scene)=>{
    const g=new T.Group();p.add(g);g.position.set(x,y,z);return g;
  };
  function tex(w,h,draw){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    draw(c.getContext('2d'),w,h);
    const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;return m;
  }
  const lamp=(color,opacity=1,map=null)=>new T.MeshBasicMaterial({color,map,transparent:opacity<1||!!map,opacity,depthWrite:!map&&opacity===1});
  const solid=(color,roughness=.68,metalness=.1,map=null)=>new T.MeshStandardMaterial({color,roughness,metalness,map});
  const unit=new T.BoxGeometry(1,1,1),sphere=new T.SphereGeometry(1,20,16),disk=new T.CylinderGeometry(1,1,1,32),sheet=new T.PlaneGeometry(1,1);
  function put(g,m,x,y,z,w=1,h=1,d=1,p=scene){
    const o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);o.scale.set(w,h,d);return o;
  }
  const box=(...a)=>put(unit,...a),orb=(m,x,y,z,r,p)=>put(sphere,m,x,y,z,r,r,r,p),
        panel=(m,x,y,z,w,h,p)=>put(sheet,m,x,y,z,w,h,1,p);
  const instances=new Map(),tmp=new T.Object3D();
  function stamp(m,x,y,z,w,h,d,g=unit,rz=0){
    tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(0,0,rz);tmp.updateMatrix();
    if(!instances.has(m))instances.set(m,new Map());
    const batch=instances.get(m);
    if(!batch.has(g))batch.set(g,[]);
    batch.get(g).push(tmp.matrix.clone());
  }
  const halo=tex(128,128,c=>{
    const v=c.createRadialGradient(64,64,0,64,64,64);
    v.addColorStop(0,'#fff');v.addColorStop(.26,'#ffffff82');v.addColorStop(.62,'#ffffff21');v.addColorStop(1,'#ffffff00');
    c.fillStyle=v;c.fillRect(0,0,128,128);
  });
  const lampGlow=lamp(0xffb051,.54,halo),blueGlow=lamp(0x709bff,.48,halo),shade=lamp(0x080c21,.9,halo);
  const gold=solid(0xffad31,.29,.45),dark=solid(0x232036),oak=solid(0x885438),brass=solid(0xb66e32,.4,.45),
    wall=solid(0x344163),trim=solid(0x626e96,.35,.3),rim=solid(0x18223d,.23,.38),
    line=lamp(0xffde90),cream=lamp(0xfff8d7),ice=lamp(0x8ddaff),rosy=lamp(0xff8573),black=lamp(0x0b1022),
    flake=lamp(0xe6f6ff),red=solid(0xc51731,.35),night=lamp(0x151938),pearl=solid(0xd0e6ff,.34),blue=solid(0x4561bd);
  const shadow=(x,z,w,d,p)=>{const s=panel(shade,x,.012,z,w,d,p);s.rotation.x=-PI/2;return s};
  const sky=tex(1024,512,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    for(const [a,b] of [[0,'#060f34'],[.38,'#2d427c'],[.68,'#9078a3'],[1,'#fcaf81']])g.addColorStop(a,b);
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<320;i++){c.fillStyle='rgba(255,244,215,'+rand()*.82+')';c.fillRect(rand()*w,rand()*h,1.3,1.3)}
    const a=c.createRadialGradient(645,264,16,645,264,115);a.addColorStop(0,'#abdcff8c');a.addColorStop(1,'#d0edff00');
    c.fillStyle=a;c.fillRect(0,0,w,h);c.fillStyle='#fffaeb';c.beginPath();c.arc(645,264,21,0,2*PI);c.fill();
  });
  scene.background=new T.Color(0x1d315d);
  panel(new T.MeshBasicMaterial({map:sky}),0,5,-29,66,33);
  for(let i=0;i<38;i++){
    const x=i-18,h=1.6+rand()*3.1,z=-24+rand()*4;
    stamp(i%2?night:black,x,h*.5-1.6,z,1.23,h,1);
    for(let k=0;k<8;k++)if(rand()>.26)stamp(rand()>.5?line:ice,x-.3+(k%2)*.46,h-1.91-Math.floor(k/2)*.45,z+.51,.14,.16,.03);
  }
  // Lit embankment, bascule bridge and the spire across the river.
  for(let i=-6;i<7;i++){
    const x=2.15*i,h=i===-2?4:2.43+rand()*.94;
    stamp(i%3?wall:trim,x,h*.5-1.9,-16.2,2.1,h,2);
    stamp(pearl,x,h-1.9,-16.2,2.18,.12,2.23);
    stamp(rim,x,h-2.045,-15.15,2.1,.063,.17);
    stamp(brass,x,h-3.39,-15.14,2.1,.055,.16);
    for(const s of [-1,1])stamp(trim,x+s*.91,h-3.14,-15.14,.11,2.19,.12);
    for(let f=0;f<3;f++)for(let j=-1;j<2;j++){
      const wx=x+j*.56,wy=h-2.39-f*.68,lit=rand()>.54;
      stamp(lit?line:night,wx,wy,-15.19,.251,.38,.04);
      stamp(rim,wx,wy,-15.144,.022,.38,.022);
      stamp(rim,wx,wy+.056,-15.144,.26,.022,.022);
      stamp(trim,wx,wy-.238,-15.121,.37,.041,.14);
      if(lit)stamp(lampGlow,wx,wy,-15.072,.84,.83,1,sheet);
    }
  }
  const spike=-4.3;
  box(cream,spike,2.91,-16,.6,1.8,.58);
  for(const s of [-1,1])stamp(brass,spike+s*.32,2.98,-15.65,.11,1.82,.11);
  put(new T.CylinderGeometry(.02,.55,2.4,8),gold,spike,4.96,-16);
  stamp(line,spike,6.65,-16,.052,1.15,.052);orb(cream,spike,7.23,-16,.081);
  for(const side of [-1,1]){
    const a=.23*side;
    stamp(night,side*3.86,.58,-11,6.6,.25,1.12,unit,-a);
    for(let k=0;k<33;k++){
      const x=side*(.74+k*.2),y=1.54-(abs(x)-.74)*.233;
      stamp(lampGlow,x,y,-10.36,.41,.42,1,sheet);
      stamp(line,x,y,-10.42,.08,.063,.07);
      if(k%3===0)stamp(night,x,y-.114,-10.44,.032,.24,.055);
    }
    stamp(wall,side*6.9,-.85,-11,.93,2.01,1.7);
  }
  // Both floors end at exactly the same sill.
  const floorTex=tex(1024,1024,(c,w,h)=>{
    c.fillStyle='#687893';c.fillRect(0,0,w,h);
    for(let j=0;j<20;j++){
      const x=j*52;c.fillStyle='rgba(35,47,83,'+(rand()*.1+.01)+')';c.fillRect(x,0,52,h);
      c.fillStyle='#1f2c4a4b';c.fillRect(x,0,1,h);c.fillRect(x,rand()*h,52,1);
    }
    for(let n=0;n<25000;n++){c.fillStyle=rand()>.42?'#0c11420a':'#d6ebff10';c.fillRect(rand()*w,rand()*h,.3+rand(),rand()*22)}
  });
  const tile=solid(0xe1e6ff,.51,.07,floorTex),winter=solid(0xa6c8ff,.44,.12,floorTex);
  for(const s of [-1,1]){
    box(s>0?tile:winter,0,-.091,s*4.3,15,.18,8.6);
    panel(s>0?lamp(0xffaf69,.24,halo):blueGlow,0,.002,2.6*s,8,7.7).rotation.x=-PI/2;
    for(const dir of [-1,1]){
      const x=2.84*dir;
      box(rim,x,.07,4.15*s,.22,.17,8.3);
      box(s>0?line:ice,x-.12*dir,.135,4.15*s,.026,.031,8.3);
      for(let j=0;j<20;j++)stamp(s>0?line:ice,x-dir*.28,.004,s*(.18+j*.407),j%5?.046:.16,.006,.02);
      stamp(night,dir*5.87,2.5,s*4.19,.18,6,8.38);
      for(let j=0;j<27;j++){
        const z=s*(.11+j*.31);
        stamp(s>0?oak:trim,dir*5.74,2.5,z,.29,5.4,.15);
        if(j%8===2)stamp(s>0?line:ice,dir*5.57,2.1,z,.05,4.2,.044);
      }
    }
  }
  for(const j of [-1,1]){
    const x=3.33*j;
    box(dark,5.66*j,2.6,0,4.61,6,.47);
    for(let k=0;k<18;k++){
      stamp(k%3?oak:brass,(3.67+.137*k)*j,2.4,.29,.084,5,.36);
    }
    stamp(brass,3.55*j,2.26,.24,.17,4.58,.38);
    stamp(rim,x,2.18,0,.37,4.39,.51);
    stamp(ice,x-.2*j,2.18,.24,.033,4.36,.044);
    stamp(cream,x+.23*j,2.22,.47,.029,4.45,.017);
    panel(lampGlow,x+.23*j,2.33,.526,.81,6);
    for(let r=0;r<3;r++)stamp(trim,x,1.82+r*.12,.261,.14,.046,.03);
    // Small desks and the backs of swivel chairs frame the call.
    for(let k=0;k<2;k++){
      const z=1.17+k*3.15;
      stamp(oak,4.66*j,.81,z,1.76,.105,1.36);
      stamp(dark,4.66*j,.73,z,1.72,.062,1.31);
      for(const x of [4,5.4])stamp(dark,x*j,.38,z,.11,.76,1.04);
      stamp(rim,4.89*j,1.02,z,.11,.45,.12);
      stamp(rim,4.89*j,1.38,z,1.06,.65,.1);
      stamp(black,4.89*j,1.38,z+.061,.98,.56,.018);
      for(let u=-11;u<=11;u++){
        const d=.033+.25*pow(abs(sin(u*2.7+j*.8+k)),2)*cos(u*.135);
        stamp(k?ice:line,4.89*j+.034*u,1.38,z+.08,.017,d,.012);
      }
      stamp(rosy,4.49*j,1.58,z+.08,.039,.039,.024);
      stamp(wall,4.9*j,.57,z+.91,.81,.19,.74);
      stamp(wall,4.9*j,.97,z+1.25,.84,.86,.17);
      stamp(trim,4.9*j,.27,z+1,.074,.54,.074);
      for(let l=-1;l<=1;l++)stamp(rim,4.9*j+l*.274,.076,z+1,.13,.152,.122,disk);
      stamp(rim,4.9*j,.192,z+1,.73,.081,.099);
      stamp(brass,4.9*j,.97,z+1.35,.082,.92,.063);
      stamp(dark,4.9*j,.878,z+.463,.69,.031,.25);
      for(let l=0;l<4;l++)stamp(trim,4.9*j,.897,z+.387+.048*l,.62,.016,.026);
      shadow(4.76*j,z,3.3,3.3);
      stamp(pearl,4.05*j,.9925,z+.4,.098,.26,.098,disk);
      stamp(line,4.05*j,1.14,z+.4,.107,.04,.107,disk);
    }
  }
  box(rim,0,4.46,0,7.27,.42,.52);
  box(ice,0,4.233,.253,6.34,.026,.03);
  box(rim,0,.024,0,6.38,.05,.23);
  box(ice,0,.054,.12,6.38,.024,.044);
  box(dark,0,5.4,2.9,17,1.67,7);
  for(let k=0;k<14;k++)stamp(oak,0,4.64,.42+k*.47,12,.24,.12);
  for(let k=0;k<4;k++)stamp(line,0,4.5,.96+k*1.41,9,.044,.061);
  box(black,0,4.44,.35,.8,.26,.18);
  orb(trim,0,4.44,.46,.115);orb(ice,0,4.44,.533,.061);orb(rosy,.28,4.44,.452,.03);
  box(night,0,.24,-8.19,12,.46,.21);
  for(let k=-8;k<=8;k++)stamp(trim,k*.73,.76,-8.19,.055,.73,.081);
  box(pearl,0,1.11,-8.19,12,.056,.16);
  // A light frost on the picture. The film parts for the crossing.
  const stripes=tex(64,1024,(c,w,h)=>{
    for(let y=0;y<h;y+=6){c.fillStyle='#cedfff73';c.fillRect(0,y,w,1)}
  });
  const screen=panel(lamp(0xbadfff,.27,stripes),0,2.15,0,6.3,4.28);
  const flash=panel(lamp(0x94ddff,.1,halo),0,1,.028,5.6,4.7);
  const word=(str,w,h,x,y,z,p=scene)=>{
    const map=tex(768,96,(c,w,h)=>{
      c.font='650 64px Arial';c.fillStyle='#fff5cd';c.textAlign='center';c.fillText(str,w*.5,70);
    });
    return panel(lamp(0xffffff,.99,map),x,y,z,w,h,p);
  };
  word('ПЕТЕРБУРГ',2.55,.33,-1.96,4.455,.268);
  word('НА СВЯЗИ',2.55,.33,1.96,4.455,.268);

  // Snow-covered whorls, glass ornaments and a spiral of fairy lights.
  function spruce(x,z,h){
    const fir=solid(0x293861),hat=solid(0xd0e3ff);
    for(let i=0;i<6;i++){
      const r=h*(.239-i*.031),y=h*(.21+i*.125);
      stamp(fir,x,y,z,r,h*.34,r,cone);
      stamp(hat,x,y+.05*h,z,r*.84,h*.297,r*.84,cone);
      // Irregular snow caps on the ends of the branch fans.
      for(let k=0;k<28;k++){
        const a=k*2.4+i*.52,width=r*(.65+.37*rand()),tx=x+width*cos(a),tz=z+width*sin(a),tip=y-h*(.125+.06*rand());
        stamp(fir,tx,tip,tz,.16*r,.065*h,.14*r,bead,.5*cos(a));
        stamp(hat,tx,tip+.04*h,tz,.166*r,.039*h,.148*r,bead,.4*cos(a));
      }
    }
    const count=Math.floor(22*h);
    for(let k=0;k<count;k++){
      const a=k/count*PI*10,t=.142+k/count*.755,r=h*(.294-.28*t);
      const xx=x+r*cos(a),yy=t*h,zz=z+sin(a)*r;
      const b=k%6?.022:.06;
      stamp(k%6?line:(k%4?red:gold),xx,yy,zz,b,b,b,bead);
      if(k%3===0)stamp(lampGlow,xx,yy,zz+.046,.4,.4,1,sheet);
    }
    for(const a of [0,PI/3,2*PI/3])stamp(cream,x,h+.031,z,.077,.44,.066,unit,a);
    stamp(lampGlow,x,h,z+.1,1.66,1.66,1,sheet);
    shadow(x,z,2.1,1.6);
  }
  const cone=new T.CylinderGeometry(.008,1,1,17),bead=new T.SphereGeometry(1,8,7);
  spruce(-3.78,-4.58,4.2);spruce(3.69,-5.04,3.54);spruce(4.5,-4.17,2.25);
  for(const s of [-1,1]){
    for(let i=0;i<9;i++){
      const sz=.32+.42*rand(),x=s*(3.25+rand()*1.7),z=-3.37+rand()*1.5;
      stamp(i%3===0?red:i%2?blue:brass,x,sz*.5,z,sz,sz,sz);
      stamp(i%3===0?cream:line,x,sz*.5,z,sz*.18,sz+.02,sz+.02);
      stamp(i%3===0?cream:line,x,sz*.5,z,sz+.02,sz+.015,sz*.17);
      shadow(x,z,sz*2,sz*1.6);
    }
    // Brass bracing, individually lit bulbs and a sound-absorbing side rail.
    for(let j=0;j<20;j++){
      const z=-.43-j*.395;
      stamp(trim,3.11*s,.48,z,.21,.9,.34);
      stamp(ice,2.998*s,.84,z,.036,.044,.33);
    }
    box(brass,3.11*s,.97,-4.04,.3,.11,7.99);
  }
  for(let n=0;n<73;n++){
    const x=(n-36)*.156,y=4.05-.67*cos(x*1.11);
    stamp(black,x,y,-4,.167,.019,.018,unit,.63*sin(x*1.11));
    if(n%2){
      stamp(cream,x,y-.054,-4,.043,.066,.043,bead);
      stamp(lampGlow,x,y-.054,-3.93,.62,.62,1,sheet);
    }
  }
  function bell(x,y,z,scale){
    const root=group(x,y,z);root.scale.setScalar(scale);
    const piece=(a,b,h,y,m)=>put(new T.CylinderGeometry(a,b,h,40),m,0,y,0,1,1,1,root);
    // Curved profile ending in a flared lip.
    const profile=[[0,.055],[-.03,.155],[-.12,.245],[-.22,.269],[-.39,.29],[-.485,.36],[-.52,.403],[-.56,.405]];
    for(let j=1;j<profile.length;j++){
      const [a,r]=profile[j-1],[b,q]=profile[j];
      piece(r,q,a-b,(a+b)*.5,j===6?line:gold);
    }
    piece(.371,.398,.028,-.57,brass);piece(.324,.331,.017,-.589,rim);
    orb(gold,0,-.619,0,.098,root);
    orb(cream,-.036,-.641,.065,.028,root);
    put(new T.TorusGeometry(.098,.028,8,28),line,0,.074,0,1,1,1,root);
    orb(red,0,-.019,.125,.082,root);
    for(const s of [-1,1]){
      const knot=put(sphere,red,s*.134,.019,.115,.14,.075,.069,root);
      knot.rotation.z=s*.35;
    }
    return root;
  }
  const gongs=targets.map((x,j)=>{
    const z=j<2?end:-6.26,post=group(x,0,z);
    box(dark,0,.052,0,1.55,.1,.76,post);
    box(gold,0,1.68,0,1.51,.062,.1,post);
    for(const d of [-1,1]){
      box(brass,d*.718,.856,0,.071,1.7,.081,post);
      box(line,d*.718,.848,.045,.02,1.66,.018,post);
      orb(cream,d*.718,1.71,0,.068,post);
    }
    box(brass,0,1.49,0,.024,.36,.027,post);
    const ring=bell(0,1.28,0,1.41);post.add(ring);
    const spot=panel(lamp(0xffac2a,.81,halo),0,.87,-.264,3.4,3.2,post);
    const glow=panel(lamp(0xffa53a,.4,halo),0,.016,.32,2.54,2.99,post);glow.rotation.x=-PI/2;
    shadow(0,0,2.27,1.12,post);
    return {post,ring,spot};
  });
  const blocker=group(0,0,-.61);
  const giftPaper=tex(512,256,(c,w,h)=>{
    c.fillStyle='#bc213a';c.fillRect(0,0,w,h);
    for(let i=0;i<42;i++){
      c.save();c.translate((i%7)*86-(i%2)*32,Math.floor(i/7)*54);
      c.strokeStyle='#ffbeb173';c.lineWidth=1.5;
      for(let n=0;n<6;n++){c.rotate(PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,16);c.moveTo(-4,9);c.lineTo(0,12);c.lineTo(4,9);c.stroke()}
      c.restore();
    }
  });
  const parcel=new T.RoundedBoxGeometry(2.07,1.06,1.04,2,.044);
  put(parcel,solid(0xfffaf3,.63,0,giftPaper),0,.54,0,1,1,1,blocker);
  box(gold,0,.55,0,.26,1.1,1.052,blocker);
  box(gold,0,.54,0,2.08,.181,1.055,blocker);
  for(const d of [-1,1]){
    const loop=put(new T.TorusGeometry(.179,.037,8,27),gold,d*.236,1.198,.011,1.42,.65,.95,blocker);
    loop.rotation.z=d*.29;
  }
  shadow(0,0,3.4,2,blocker);
  const banks=[-1,1].map(s=>{
    const f=group(2.78*s,0,-.21);
    box(rim,0,.31,0,.183,.64,3.1,f);
    for(let i=-1;i<=1;i++)box(ice,-s*.105,.31,0,.026,.076,2.97,f).position.y+=i*.186;
    panel(blueGlow,-s*.13,.43,0,3.8,1.7,f).rotation.y=-s*PI/2;
    return f;
  });
  const door=group(0,0,-3.58);
  const leaves=[-1,1].map(s=>{
    const f=group(s*1.49,0,0,door);
    box(wall,0,.63,0,2.98,1.26,.11,f);
    for(let j=-9;j<=9;j++)box(trim,j*.151,.63,.079,.07,1.16,.06,f);
    for(const h of [.07,1.23])box(brass,0,h,.087,2.98,.062,.15,f);
    box(line,-s*1.38,.63,.148,.026,1.25,.04,f);
    return f;
  });
  const pad=group(hintPoint.x,0,hintPoint.z,door.parent);
  put(disk,brass,0,.057,0,.62,.11,.62,pad);
  put(disk,line,0,.127,0,.56,.05,.56,pad);
  put(disk,dark,0,.158,0,.46,.014,.46,pad);
  for(const s of [-1,1])box(line,s*.142,.17,0,.08,.019,.32,pad).rotation.y=s*.75;
  panel(lampGlow,0,.15,0,2.78,1.26,pad);
  const snow=new T.InstancedMesh(bead,flake,345);
  const flakes=Array.from({length:snow.count},()=>[rand()*14-7,rand()*8,-.25-rand()*12,.36+rand()*.65,.006+rand()*.018]);
  scene.add(snow);snow.frustumCulled=false;
  scene.add(new T.HemisphereLight(0xfff3dd,0x6178c5,1.39));
  const sun=new T.DirectionalLight(0xffe6c6,2.08);sun.position.set(-4,6,3);scene.add(sun);
  const cool=new T.DirectionalLight(0x86cfff,1.29);cool.position.set(1,2,-5);scene.add(cool);
  const portalLight=new T.PointLight(0x92c3ff,12,6);portalLight.position.set(0,2,.02);scene.add(portalLight);
  const hitLight=new T.PointLight(0xffab44,7,5);scene.add(hitLight);
  const puffs=new T.InstancedMesh(bead,flake,90);scene.add(puffs);puffs.frustumCulled=false;
  const ball=group();
  orb(pearl,0,0,0,.19,ball);
  for(let j=0;j<18;j++){
    const a=rand()*PI*2,b=rand()*PI;
    orb(pearl,.14*cos(a)*sin(b),.14*cos(b),.14*sin(a)*sin(b),.035+rand()*.031,ball);
  }
  const ballShade=shadow(0,0,.81,.61),heroShade=shadow(0,0,1.56,1.15);
  const fireworks=Array.from({length:3},(_,j)=>{
    const g=new T.InstancedMesh(bead,[line,ice,rosy][j],88);scene.add(g);g.frustumCulled=false;return g;
  });
  const guides=new T.InstancedMesh(bead,line,38);guides.frustumCulled=false;scene.add(guides);
  const cursor=put(new T.TorusGeometry(.24,.037,8,30),line,0,0,0);
  const flare=panel(lampGlow,0,0,0,.66,.66);
  for(const [m,batch] of instances)for(const [g,arr] of batch){
    const a=new T.InstancedMesh(g,m,arr.length);
    arr.forEach((v,i)=>a.setMatrixAt(i,v));scene.add(a);
  }
  return {screen,flash,snow,ball,ballShade,heroShade,guides,cursor,flare,gongs,banks,blocker,door,pad,leaves,
    hitLight,portalLight,puffs,tmp,fireworks,fall(t){
      flakes.forEach(([x,y,z,s,r],i)=>{
        tmp.position.set(x+sin(t*.72+z)*.27,(y+8-(t*s%8))%8,z);tmp.scale.setScalar(r);
        tmp.updateMatrix();snow.setMatrixAt(i,tmp.matrix);
      });
      snow.instanceMatrix.needsUpdate=true;
    }};
}

function open({done,skin=0,sound=false,reduce=false}){
  const kit=window.iskraInteriorKit,T=kit.T;
  const dialog=document.createElement('dialog');
  dialog.id='linkCall';dialog.setAttribute('aria-label','Сквозной созвон');
  dialog.innerHTML=markup;
  const $=s=>dialog.querySelector(s),canvas=$('canvas'),hit=$('.lcHit'),pad=$('.lcPad'),tip=$('.lcTip'),
    hud=$('.lcHud'),overlay=$('.lcShadow'),buttons=overlay.querySelectorAll('button'),turns=dialog.querySelectorAll('.lcAim');
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.04,86);
  let w;
  try{w=build(T,scene)}
  catch(e){renderer.dispose();renderer.forceContextLoss();throw e}
  const hero=kit.walker(),parent=hero.parent,before={
    position:hero.position.clone(),rotation:hero.rotation.clone(),scale:hero.scale.clone(),visible:hero.visible
  };
  hero.visible=true;hero.scale.setScalar(.54);scene.add(hero);
  const keys=new Set(),audio=audioKit(sound),events=new AbortController();
  const on=(target,k,fn,opt={})=>target.addEventListener(k,fn,{...opt,signal:events.signal});
  const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
  dialog.dataset.touch=touch?'on':'off';
  const p={x:0,z:4.69,heading:PI,speed:0},at=new T.Vector3(),eye=new T.Vector3();
  const axis={x:0,y:0};
  const trained=safe(()=>!!JSON.parse(localStorage.getItem('iskra.canteen.v1'))?.gymMedal,false);
  const progress=safe(()=>Number(localStorage.getItem(save)),0);
  let round=progress===3?2:[1,2].includes(progress)?progress:0;
  let shortcut=progress===3,contact=0,photographed=false,shutter=false;
  let mode='intro',age=0,time=0,slope=0,stops,throwSlope=0,misses=0,sideHold=0,held=0;
  let iris=0,opened=false,door=0,leading=false,drag=null,stick=null,tap=null;
  let burstAge=8,pulse=0,burstX=0,burstZ=0,missAt=0,blocked=false,hitRail=false,won=false;
  let frame=0,last=0,ended=false,paused=false,first=true,posTarget=null;
  const updateText=(el,value)=>{if(el.textContent!==value)el.textContent=value};
  const text=t=>updateText(tip,t);
  const heading=t=>updateText($('header h2'),t);
  const action=(a,k='E')=>{if(hit.dataset.action!==a){
    hit.textContent=a;hit.dataset.action=a;
    if(!touch){const key=document.createElement('span');key.textContent=k;hit.append(key)}
  }};
  const setStage=(n)=>{
    round=n;dialog.dataset.round=String(round);
    if(n===0){shortcut=false;photographed=false}
    safe(()=>n===0?localStorage.removeItem(save):localStorage.setItem(save,shortcut&&n===2?'3':String(n)));
    w.gongs.forEach(({post},i)=>post.visible=i===n);
    w.banks.forEach(b=>b.visible=n===1);w.blocker.visible=n===1;
    w.door.visible=n===2;w.pad.visible=n>=1;
    w.hitLight.position.set(targets[n],1,n===2?-5.62:-3.24);
    heading(['Верни снежок','Обойди подарок','Шагни в экран'][n]);
    misses=0;slope=0;
  };
  const helper=()=>round===0?(touch?'Проведи по экрану и попади в колокол':'A / D или мышь · Наведи кольцо на колокол'):
      (touch?'Направь снежок в борт с синей подсветкой':'Рикошет от синего борта · A / D или мышь');
  function stop(){
    keys.clear();drag=stick=tap=posTarget=null;axis.x=axis.y=sideHold=0;leading=false;
    pad.firstChild.style.transform='';
  }
  function change(m){
    mode=m;age=0;dialog.dataset.mode=m;stop();
    const aiming=m==='aim';
    turns.forEach(el=>el.hidden=!aiming);hit.hidden=!aiming&&m!=='walk';
    pad.hidden=m!=='walk'||!touch;
    w.cursor.visible=w.guides.visible=w.flare.visible=aiming;
    w.ball.visible=w.ballShade.visible=['intro','aim','throw'].includes(m);
    if(aiming){
      text(helper());action('Боднуть','Пробел');
      w.ball.position.set(0,.202,start);
    }
    if(m==='walk'){
      opened=trained||shortcut;door=0;w.leaves.forEach((f,i)=>f.position.x=(i?1:-1)*1.49);
      w.screen.visible=false;w.pad.visible=!trained;
      if(shortcut){w.pad.scale.setScalar(1);w.pad.position.y=-.088;text('Снежок нажал на педаль! Проход открыт')}
      else if(trained)text('Павел · Теперь я страхую. Иди к колоколу!');
      else text(touch?'Иди стиком или коснись пола':'WASD · Иди в Петербург прямо через экран');
      action('К цели','F');
    }
    if(m==='intro')text('Петербург · Москва, ловите!');
  }
  function burst(x,z){
    burstX=x;burstZ=z;burstAge=0;
  }
  function reset(){
    first=true;p.x=-.79;p.z=4.69;w.pad.position.y=0;p.heading=PI;p.speed=0;pulse=iris=0;
    w.screen.visible=true;
    burstAge=8;
    setStage(round);
    change(round===2?'walk':round===1||reduce?'aim':'intro');
  }
  function finish(){
    stop();safe(()=>localStorage.removeItem(save));won=true;
    window.iskraMilestone?.('link');
    mode=dialog.dataset.mode='done';age=0;hud.hidden=false;
    text('Две команды · Один звонок');heading('На связи!');
    hit.hidden=pad.hidden=true;
    audio.chime(2);burst(.86,-6.25);
  }
  function overlayView(win){
    hud.hidden=true;overlay.hidden=false;
    $('.lcShadow small').textContent=win?'Москва ↔ Петербург':'Сквозной созвон';
    $('.lcShadow h2').textContent=win?'Слышно в обоих городах':'Пауза';
    $('.lcShadow p').textContent=win?('Колокольчик попал на открытку. '+(photographed?'Посмотри свой рикошет в Т-Кадре.':shortcut?'Ты открыл ворота одним ударом!':'А если попасть в педаль от левого борта?')):
      !round?'Продолжи бросок или выйди в меню.':
      safe(()=>{
        const value=Number(localStorage.getItem(save));
        return value===(round===2&&shortcut?3:round);
      },false)?'Можно вернуться позже. Пройденные этапы сохраняются на этом устройстве.':
      'Браузер не сохранил этот этап. Если выйдешь, его придётся пройти снова.';
    buttons[0].textContent=win?'Ещё раз':'Продолжить';buttons[1].textContent='Выйти';
    buttons[0].focus({preventScroll:true});
  }
  function pause(on){
    if(mode==='done'||ended)return;
    paused=on;last=0;stop();
    if(on)overlayView(false);
    else{overlay.hidden=true;hud.hidden=false;dialog.focus({preventScroll:true})}
  }
  function confirm(){
    if(ended||paused)return;
    if(mode==='intro'){change('aim');return}
    if(mode==='miss'){change('aim');return}
    if(mode==='walk'){
      if(hypot(p.x-.86,p.z+6.26)<1.36&&opened)finish();
      else if(leading)leading=false;
      else{stop();leading=true}
      return;
    }
    if(mode!=='aim')return;
    throwSlope=slope;stops=pathFor(slope);
    blocked=round===1&&abs(sample(stops,start+.61))<1.38;
    hitRail=false;missAt=blocked?start-.08:start-end;
    contact=round===1&&!blocked?switchContact(stops):0;
    if(round===1)w.pad.position.y=0;
    change('throw');audio.play(235,.13,.24,0,.26);text('');
  }
  // Photograph the first frame of the successful impact, after rendering it.
  // Store one frame and its 3D path in image coordinates, separate from the six posts.
  function captureShot(){
    const left=!!contact,error=Math.round(100*abs(sample(stops,start-end)-targets[1]));
    const key='iskra.link.reel.1';
    const old=safe(()=>JSON.parse(localStorage.getItem(key)));
    const grade=(left?100:0)-error;
    if(old&&old.v===1&&Number.isFinite(old.grade)&&old.grade>=grade&&old.img?.startsWith('data:image/jpeg;base64,')&&old.trail?.length===57)return;
    const c=document.createElement('canvas'),g=c.getContext('2d');
    const height=min(canvas.height,Math.round(canvas.width*1.1));
    const top=clamp(Math.round(.556*canvas.height-height*.5),0,canvas.height-height);
    const scale=min(1,768/max(canvas.width,height));
    c.width=Math.round(canvas.width*scale);c.height=Math.round(height*scale);
    g.drawImage(canvas,0,top,canvas.width,height,0,0,c.width,c.height);
    const point=new T.Vector3(),trail=[];
    for(let i=0;i<=56;i++){
      const d=(start-end)*i/56;
      point.set(sample(stops,d),ballHeight(d,contact),start-d).project(camera);
      trail.push([Math.round(5000*(1+point.x)),Math.round((5000*(1-point.y)*canvas.height-10000*top)/height)]);
    }
    const img=c.toDataURL('image/jpeg',.84);
    if(img.length<1000||img.length>210000)return;
    const data={v:1,grade,left,error,trail,img,at:Date.now()};
    localStorage.setItem(key,JSON.stringify(data));
    photographed=true;
  }
  function guide(){
    const a=pathFor(slope),limit=round===1&&abs(sample(a,start+.61))<1.38?start-.11:start-end;
    for(let i=0;i<38;i++){
      const d=(i+1)/38*limit;
      w.tmp.position.set(sample(a,d),.076,start-d);
      w.tmp.scale.setScalar((i%3===0?.049:.025)*(reduce?1:.8+.26*sin(i*.88-5*time)));
      w.tmp.updateMatrix();w.guides.setMatrixAt(i,w.tmp.matrix);
    }
    w.guides.instanceMatrix.needsUpdate=true;
    w.cursor.position.set(sample(a,limit),.46,start-limit+.105);
    w.flare.position.copy(w.cursor.position);
    if(round===1){
      const cross=limit===start-end&&switchContact(a);
      w.pad.scale.setScalar(cross&&!reduce?1.09+.055*sin(7*time):1);
      if(cross)text('Левый борт · Попробуй нажать на педаль снежком');
      else if(tip.textContent.startsWith('Левый борт'))text(helper());
    }
    w.cursor.scale.setScalar(reduce?1:1+.07*sin(time*4));
  }
  function walk(dt){
    const tgt=opened?{x:.86,z:-5.5}:hintPoint;
    let x=axis.x+Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft')),
        z=axis.y+Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'));
    if(x||z){leading=false;posTarget=null}
    if(leading||posTarget){
      const o=leading?tgt:posTarget;
      x=o.x-p.x;z=o.z-p.z;
      const r=hypot(x,z);
      if(r<.1){x=z=0;leading=false;posTarget=null}
      else {x/=r;z/=r}
    }
    const l=max(1,hypot(x,z)),d=dt*3.48/l;
    const px=p.x,pz=p.z;
    p.x=clamp(p.x+x*d,-2.36,2.36);p.z=clamp(p.z+z*d,door<.73?-3.08:-5.71,4.87);
    if(abs(p.z+3.58)<.45&&abs(p.x)>2.35*door)p.z=pz>-3.58?-3.12:-4.04;
    const v=hypot(p.x-px,p.z-pz);
    if(v>.00005){
      const angle=atan2(p.x-px,p.z-pz)-p.heading;
      p.heading+=atan2(sin(angle),cos(angle))*(1-exp(-19*dt));
    }
    p.speed+=(min(1,v/max(dt*3,.001))-p.speed)*(1-exp(-15*dt));
    if(p.z*pz<0){pulse=1;audio.play(340,.11,.44,0,2.19)}
    if(!opened&&hypot(p.x-hintPoint.x,p.z-hintPoint.z)<.62){
      opened=true;w.pad.position.y=-.088;burst(p.x,p.z);audio.play(390,.1,.25);audio.play(660,.1,.3,.11);
      leading=false;
    }
    door=min(1,door+(opened?dt*1.35:0));
    w.leaves.forEach((f,i)=>f.position.x=(i?1:-1)*(1.49+2.9*door*door*(3-2*door)));
    const near=opened&&hypot(p.x-.86,p.z+6.26)<1.36;
    if(near){
      heading('Последний звонок');text('Ударь в колокол рогами');action('Позвонить');
    }else{
      heading(p.z>0?'Шагни в экран':opened?'Иди к колоколу':'Открой ворота');
      if((!trained&&!shortcut)||age>4){
        if(p.z<=0)text(opened?'Теперь к колоколу за воротами':'Встань на золотую педаль слева');
        else text(touch?'Иди стиком или коснись пола':'WASD · Иди в Петербург прямо через экран');
      }
      action(leading?'Остановиться':'К цели','F');
    }
    if(near&&leading&&hypot(p.x-.86,p.z+5.5)<.2)leading=false;
  }
  function physics(dt){
    age+=dt;time+=dt;burstAge+=dt;
    pulse=max(0,pulse-dt*2.15);
    const ball=w.ball;
    if(mode==='intro'){
      const u=clamp(age/1.26,0,1);
      const old=ball.position.z;
      ball.position.set(.9*sin(PI*u),.195+1.05*(1-u)+.83*sin(u*PI)+.37*abs(sin(max(0,u-.69)*20))*(1-u),-4.25+(start+4.25)*u);
      if(old<0&&ball.position.z>=0){pulse=1;audio.play(680,.13,.4,0,.38)}
      if(u===1){burst(0,start);audio.play(172,.11,.2);change('aim')}
    }else if(mode==='aim'){
      const steer=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
      if(sideHold)held+=dt;
      slope=clamp(slope+dt*(steer+(held>.18?sideHold:0))*.76,-.965,.965);
      guide();
    }else if(mode==='throw'){
      const dist=min(missAt,age*9.36/hypot(1,throwSlope)),x=sample(stops,dist),z=start-dist;
      if(ball.position.z>0&&z<=0){pulse=1;audio.play(490,.07,.29,0,1.67)}
      if(stops.length>2&&z<=stops[1].z&&!hitRail){
        hitRail=true;audio.play(970,.12,.17);burst(stops[1].x,stops[1].z);
      }
      if(contact&&start-ball.position.z<contact&&dist>=contact){
        w.pad.position.y=-.088;w.pad.scale.setScalar(1);
        audio.play(670,.085,.29);audio.play(980,.058,.24,.08);
        burst(sample(stops,contact),start-contact);
      }
      ball.position.set(x,ballHeight(dist,contact),z);
      if(dist>=missAt){
        burst(x,z);
        if(!blocked&&abs(x-targets[round])<.57){
          if(round===1){shortcut=!!contact;shutter=true}
          change('strike');audio.chime(round);
          text(shortcut?'Педаль и колокол одним ударом!':round?'Петербург · Дверь открыта. Проходи!':'Петербург · Слышим! Теперь от борта.');
        }else{
          w.pad.position.y=0;w.pad.scale.setScalar(1);misses++;change('miss');audio.play(154,.14,.26,0,.34);
          const hint=round===0?'Наведи кольцо на золотой край колокола':
            (blocked?'Целься в синий борт справа':'Посмотри, куда уходит линия после отскока');
          text(hint);
        }
      }
    }else if(mode==='strike'&&age>1.17){
      setStage(round+1);change(round===2?'walk':'aim');
    }else if(mode==='miss'&&age>.72){
      change('aim');
      if(misses>=2){
        slope=round? .59:-.156;
        text(round?'Ещё чуть правее · Лови отскок от борта':'Чуть левее · Наведи кольцо на колокол');
      }
    }else if(mode==='walk')walk(dt);
    if(mode==='done'&&age>2.05&&overlay.hidden)overlayView(true);
    ball.rotation.x=-time*(mode==='aim'?.1:8);
    w.ballShade.position.set(ball.position.x,.019,ball.position.z);
    const flash=mode==='strike'||mode==='done',t=flash?age:0;
    w.gongs.forEach(({ring,spot},i)=>{
      if(i!==round)return;
      ring.rotation.z=reduce?0:sin(t*12)*.85*exp(-1.78*t);
      spot.material.opacity=flash?.87:.5+(reduce?0:.14*sin(time*3));
    });
    w.hitLight.intensity=flash?6+11*exp(-t*3):round===2?2.45:5;
    w.fireworks.forEach((g,j)=>{
      const u=(age-j*.37)%3.17;
      g.visible=mode==='done'&&!reduce&&u>=0&&u<1.6;
      if(!g.visible)return;
      for(let k=0;k<g.count;k++){
        const angle=k*2.4,r=(1-exp(-u*2.65))*(1.18+k%7*.174);
        w.tmp.position.set([-4.3,1.14,5.25][j]+r*sin(angle),4.6+.64*j+r*cos(angle)-u*u*.63,-14+sin(angle*23));
        w.tmp.scale.setScalar(max(.001,(1-u/1.6)*(.051+.018*sin(k+age*7))));w.tmp.updateMatrix();
        g.setMatrixAt(k,w.tmp.matrix);
      }
      g.instanceMatrix.needsUpdate=true;
    });
    w.portalLight.intensity=8+pulse*10;
    w.flash.material.opacity=(reduce?0:pulse)*.42;
    w.screen.material.opacity=.19+.05*sin(time*2.3);
    w.fall(reduce?0:time);
    w.puffs.visible=!reduce&&burstAge<.71;
    if(w.puffs.visible){
      const u=burstAge;
      for(let j=0;j<w.puffs.count;j++){
        const a=j*2.4,r=u*(1.12+j%8*.31);
        w.tmp.position.set(burstX+cos(a)*r,max(.046,.37+(1.1+j%9*.37)*u-u*u*6),burstZ+sin(a)*r);
        w.tmp.scale.setScalar((.043+.013*(j%3))*(1-u/.71));w.tmp.updateMatrix();w.puffs.setMatrixAt(j,w.tmp.matrix);
      }
      w.puffs.instanceMatrix.needsUpdate=true;
    }
  }

  function view(dt){
    const ar=camera.aspect,narrow=ar<.85;
    const walking=round===2;
    const wind=mode==='throw'?exp(-age*10):0;
    hero.position.set(walking?p.x:-.79+wind*.51,.02,p.z-wind*.31);
    hero.rotation.set(0,walking?p.heading:PI-.53-Math.atan(slope)*.31,0,'YXZ');
    w.heroShade.position.set(hero.position.x,.014,hero.position.z);
    kit.poseWalker(hero,time,p.speed,skin);
    if(!walking)hero.userData.head.rotation.x+=.6*wind;
    if(mode==='done')hero.userData.head.rotation.x+=reduce?0:.46*exp(-age*4)*sin(age*22);
    const lens=clamp(63/ar,57,94);
    camera.fov=lens;
    const z=walking?p.z:4.69;
    const follow=walking?clamp(.65*(4.69-p.z),0,1):0;
    const y=narrow?3.79:3.34;
    const tilt=walking?max(0,min(1,-p.z*.33)):0;
    const close=!reduce&&mode==='strike'?.34*pow(sin(age*PI/1.17),2):0;
    const finish=mode==='done'&&!reduce?min(1,age*.72):0;
    const portraitOffset=ar<.53?(.53-ar)*5:0;
    const sideLook=walking?p.x*.81:.68;
    const height=y+follow*.16-(narrow?1.12:.72)*tilt;
    const boom=(narrow?2.68:3.98)+portraitOffset;
    const dest=new T.Vector3(sideLook+finish*1.72,height-1.11*finish,z+boom-close);
    // Keep the camera inside the clear opening as the frame passes overhead.
    if(abs(dest.z)<1.9)dest.y=min(3.43,dest.y);
    const look=new T.Vector3(walking?p.x*.54:0,walking?.59+finish*.61:.75,
      walking?min(z-1.6,max(-6,z-3.54)):-.5);
    const smooth=reduce||first?1:1-exp(-11*dt);
    eye.lerp(dest,smooth);at.lerp(look,smooth);first=false;
    camera.position.copy(eye);camera.lookAt(at);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }
  function fit(){
    const a=dialog.clientWidth||innerWidth,b=dialog.clientHeight||innerHeight;
    renderer.setPixelRatio(min(devicePixelRatio,1.8,Math.sqrt(1760000/(a*b))));
    renderer.setSize(a,b,false);camera.aspect=a/b;first=true;
  }
  const watch=new ResizeObserver(fit);
  function close(notify=true){
    if(ended)return;
    ended=true;events.abort();watch.disconnect();cancelAnimationFrame(frame);audio.dispose();
    hero.removeFromParent();hero.position.copy(before.position);hero.scale.copy(before.scale);hero.rotation.copy(before.rotation);
    hero.visible=before.visible;parent?.add(hero);
    const bin=new Set();
    scene.traverse(o=>{
      if(o.geometry)bin.add(o.geometry);
      if(o.material){bin.add(o.material);if(o.material.map)bin.add(o.material.map)}
      if(o.isInstancedMesh)bin.add(o);
    });
    for(const v of bin)v.dispose();
    renderer.dispose();renderer.forceContextLoss();scene.clear();
    dialog.close();dialog.remove();if(notify)done(won);
  }
  function setAudio(){
    $('.lcAudio').setAttribute('d',audio.enabled()?'M16 9q3 3 0 6m3-9q6 6 0 12':'M16 9l6 6m0-6-6 6');
    $('[data-audio]').setAttribute('aria-label',audio.enabled()?'Выключить звук':'Включить звук');
  }
  function aimAt(e){
    const ray=new T.Vector3(2*e.clientX/canvas.clientWidth-1,1-2*e.clientY/canvas.clientHeight,.24).unproject(camera).sub(camera.position);
    if(ray.z>=-.0005)return;
    const atPlane=z=>camera.position.x+ray.x*(z-camera.position.z)/ray.z;
    slope=clamp(round===0?atPlane(end)/(start-end):atPlane(0)/start,-.965,.965);
  }
  function walkTo(e){
    const v=new T.Vector3(e.clientX/canvas.clientWidth*2-1,1-e.clientY/canvas.clientHeight*2,.4).unproject(camera).sub(camera.position);
    if(v.y>=-.002)return;
    v.multiplyScalar(-camera.position.y/v.y).add(camera.position);
    leading=false;posTarget={x:clamp(v.x,-2.36,2.36),z:clamp(v.z,-5.7,4.87)};
    if(!opened&&hypot(v.x-hintPoint.x,v.z-hintPoint.z)<1.3)posTarget=hintPoint;
    if(opened&&v.z<-5.1)posTarget={x:.86,z:-5.51};
  }
  function slide(e){
    if(e.pointerId!==stick)return;
    const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
    const d=max(28,hypot(x,y));
    axis.x=x/d;axis.y=y/d;pad.firstChild.style.transform='translate('+axis.x*28+'px,'+axis.y*28+'px)';
    leading=false;posTarget=null;
  }
  on(pad,'pointerdown',e=>{if(stick===null){stick=e.pointerId;pad.setPointerCapture(stick);slide(e)}});
  on(pad,'pointermove',slide);
  on(pad,'lostpointercapture',e=>{if(stick===e.pointerId){stick=null;axis.x=axis.y=0;pad.firstChild.style.transform=''}});
  on(canvas,'pointerdown',e=>{
    if(paused)return;
    dialog.focus({preventScroll:true});
    if(mode==='intro')change('aim');
    if(mode==='walk'){walkTo(e);return}
    if(mode!=='aim')return;
    drag=e.pointerId;canvas.setPointerCapture(drag);tap={x:e.clientX,slope};audio.play(314,.024,.1);
    if(e.pointerType==='mouse')aimAt(e);
  });
  on(canvas,'pointermove',e=>{
    if(mode!=='aim'||paused||drag!==e.pointerId)return;
    if(e.pointerType==='mouse')aimAt(e);
    else slope=clamp(tap.slope+(e.clientX-tap.x)*1.32/min(700,canvas.clientWidth),-.965,.965);
  });
  on(canvas,'lostpointercapture',e=>{if(drag===e.pointerId)drag=null});
  turns.forEach((b,i)=>{
    const amount=i?1:-1;
    b.onpointerdown=e=>{
      sideHold=amount;held=0;b.setPointerCapture(e.pointerId);
      slope=clamp(slope+.062*amount,-.965,.965);
    };
    b.onlostpointercapture=()=>sideHold=0;
    b.onclick=e=>{if(!e.detail)slope=clamp(slope+.062*amount,-.965,.965);else dialog.focus({preventScroll:true})};
  });
  hit.onclick=()=>{confirm();dialog.focus({preventScroll:true})};
  $('[data-pause]').onclick=()=>pause(true);
  $('[data-exit]').onclick=buttons[1].onclick=()=>close();
  $('[data-audio]').onclick=()=>{audio.toggle();setAudio();dialog.focus({preventScroll:true})};
  buttons[0].onclick=()=>{
    if(mode!=='done')return pause(false);
    overlay.hidden=true;hud.hidden=false;dialog.focus({preventScroll:true});
    round=0;last=0;reset();
  };
  on(window,'blur',e=>{if(e.target===window)stop()});
  on(document,'visibilitychange',()=>{last=0;if(document.hidden)pause(true)});
  dialog.oncancel=e=>{e.preventDefault();close()};
  on(canvas,'webglcontextlost',e=>{e.preventDefault();close()});
  on(window,'keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.code==='Tab')return;
    e.stopImmediatePropagation();
    if(e.code==='Escape'){e.preventDefault();close();return}
    if(['Space','Enter'].includes(e.code)&&document.activeElement?.tagName==='BUTTON'&&dialog.contains(document.activeElement))return;
    e.preventDefault();
    if(e.repeat)return;
    if(e.code==='KeyP'){pause(!paused);return}
    if(paused||mode==='done')return;
    if(mode==='intro')change('aim');
    if(['KeyE','Space','Enter','KeyF'].includes(e.code)){confirm();return}
    keys.add(e.code);dialog.focus({preventScroll:true});
  },true);
  on(window,'keyup',e=>{keys.delete(e.code)},true);
  function loop(now){
    if(ended)return;
    frame=requestAnimationFrame(loop);
    const dt=last?min(.06,(now-last)/1000):0;last=now;
    if(paused||document.hidden)return;
    physics(dt);view(dt);renderer.render(scene,camera);
    if(shutter){shutter=false;safe(captureShot)}
  }
  try{
    document.body.append(dialog);dialog.showModal();dialog.focus({preventScroll:true});
    watch.observe(dialog);fit();setAudio();reset();loop(performance.now());
  }catch(e){close(false);throw e}
}
return {open};
})();