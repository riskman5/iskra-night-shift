/* Вторая Искра. A walk is stored by distance: hesitation never makes the
   player wait for a recording. The night shift answers each chime in turn. */
window.iskraEcho=(()=>{
'use strict';
const key='iskra.echo.1', {PI,sin,cos,min,max,hypot,atan2,exp,abs}=Math;
const clamp=(v,l,h)=>max(l,min(h,v));
const startZ=1.57,farZ=-1.24,lane=2.44,edge=-2.72;
function save(room){
  try{if(room)localStorage.setItem(key,room);else localStorage.removeItem(key)}catch{}
}
function resume(){
  try{return [1,2].find(i=>String(i)===localStorage.getItem(key))||0}catch{return 0}
}
function chimes(sound){
  let ac,out;
  function enable(){
    if(!(typeof sound==='function'?sound():sound)||!window.AudioContext)return;
    try{
      if(!ac){ac=new AudioContext();out=ac.createGain();out.gain.value=.29;out.connect(ac.destination)}
      if(ac.state==='suspended')ac.resume().catch(()=>{});
    }catch{ac=null}
  }
  function ring(tone,vol=.5,delay=0,pan=0){
    if(!ac||ac.state!=='running')return;
    const when=ac.currentTime+delay;
    const stereo=pan&&ac.createStereoPanner?ac.createStereoPanner():null;
    if(stereo){stereo.pan.value=pan;stereo.connect(out)}
    for(const [multiple,gain,length] of [[1,.49,1.52],[2.012,.23,.87],[3.17,.07,.45],[5.41,.03,.24]]){
      const o=ac.createOscillator(),v=ac.createGain();o.frequency.value=tone*multiple;
      o.connect(v);v.connect(stereo||out);v.gain.setValueAtTime(0,when);
      v.gain.linearRampToValueAtTime(vol*gain,when+.009);
      v.gain.exponentialRampToValueAtTime(.0001,when+length);o.start(when);o.stop(when+length+.02);
    }
  }
  return {enable,ring,hide(){ac?.suspend().catch(()=>{})},close(){ac?.close().catch(()=>{});ac=null}};
}
const markup=`<style>
#echo[open]{
  --ex:max(18px,3.8vw,env(safe-area-inset-left),env(safe-area-inset-right));
  --ey:max(18px,4.2vh,env(safe-area-inset-top));
  position:fixed;inset:0;box-sizing:border-box;max-width:none;max-height:none;width:100%;height:100%;
  margin:0;padding:0;border:0;overflow:hidden;background:#0d1226;color:#fcfdff;text-shadow:0 2px 6px #050a20,0 0 16px #091427;
  font:560 clamp(16px,1.43vw,22px)/1.28 system-ui,sans-serif;touch-action:none;user-select:none
}
#echo [hidden]{display:none!important}
#echo canvas{position:static;display:block;width:100%;height:100%;margin:0;cursor:crosshair;touch-action:none}
#echo:before,#echo:after{content:'';position:absolute;inset:0;pointer-events:none}
#echo:before{background:radial-gradient(ellipse at 50% 49%,transparent 42%,#07122624 68%,#06092169),
 linear-gradient(180deg,#040b1e91,transparent 23%,transparent 77%,#02091ce6)}
#echo:after{background:#e2f5ff;opacity:var(--light,0)}
#echo header,#echo footer,#echo .epilogue{position:absolute;left:var(--ex);right:var(--ex);display:flex;justify-content:space-between;align-items:flex-start;gap:12px;pointer-events:none}
#echo header{top:var(--ey)}
#echo footer{bottom:max(15px,3vh,env(safe-area-inset-bottom));align-items:flex-end}
#echo button{border:0;box-shadow:none;padding:.46em 0;pointer-events:auto;background:none;font:inherit;color:inherit;text-shadow:inherit;
  min-height:44px;min-width:44px;line-height:1.13;border-radius:0;touch-action:manipulation;cursor:pointer}
#echo button:hover,#echo button:focus-visible{color:#ffe09f;filter:none}
#echo button:focus-visible{outline:2px solid #fff9db;outline-offset:3px}
#echo .title{display:block;color:#ffdd98;font-weight:720;font-size:.67em;margin-bottom:.62em;letter-spacing:.18em;text-transform:uppercase}
#echo .goal{max-width:min(24.5vw,25ch);font-size:1.05em;letter-spacing:-.02em;text-wrap:balance}
#echo .leave{white-space:nowrap;align-self:start;margin-top:-.55em;font-size:.88em}
#echo .left{display:grid;justify-items:start;gap:6px;max-width:48%}
#echo .walk{font-size:.77em;color:#d0dfed;line-height:1.25}
#echo .undo{font-size:.9em}
#echo .action{border-bottom:2px solid #bce6ff;display:flex;align-items:center;gap:.45em;font-weight:640;max-width:51%}
#echo .action svg{width:24px;height:24px;flex-shrink:0;fill:#9ee7ff}
#echo .actName{text-align:left}
#echo .actKey{font-size:.82em;opacity:.76}
#echo .action[data-ready="true"]{border-color:#ffda8b}
#echo[data-phase="done"] .goal{visibility:hidden}
#echo .action[data-ready="true"] svg{fill:#ffda8b}
#echo[data-phase="done"]:before{background:linear-gradient(#050a1977,transparent 28%,transparent 55%,#040c23c9 82%,#03081bfa)}
#echo .epilogue{bottom:max(7%,env(safe-area-inset-bottom));flex-direction:column;align-items:center;text-align:center;text-wrap:balance;gap:6px}
#echo .epilogue strong{font-weight:640;font-size:1.36em;color:#ffdfa8}
#echo .epilogue button{border-bottom:2px solid #ffdfa8;margin-top:.35em}
@media(max-aspect-ratio:11/10){
 #echo .goal{max-width:46vw;font-size:.96em}
 #echo .leave{font-size:.8em}
 #echo .walk{max-width:12em}
}
@media(max-aspect-ratio:3/4){
 #echo .goal{max-width:80vw}
 #echo header{display:block}
 #echo .leave{position:absolute;top:-.5em;right:0}
 #echo .title{margin-bottom:1.1em}
 #echo .action{max-width:53%}
 #echo footer{bottom:max(5.2vh,env(safe-area-inset-bottom))}
}
@media(max-height:460px){
 #echo[open]{font-size:14px;--ey:max(12px,env(safe-area-inset-top))}
 #echo footer{bottom:max(7px,env(safe-area-inset-bottom))}
 #echo .left{gap:0;max-width:32%}
 #echo .walk{max-width:12em}
 #echo .goal{max-width:26vw}
 #echo .title{font-size:10px}
 #echo .epilogue{bottom:2.5%;gap:3px}
 #echo .epilogue strong{font-size:1.13em}
 #echo .epilogue button{margin:0}
 #echo .epilogue span{display:none}
}
</style>
<header><div role="status"><span class="title"></span><div class="goal"></div></div>
<button class="leave">Выйти</button></header>
<footer>
<div class="left"><span class="walk"></span><button class="undo"></button></div>
<button class="action"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9h2v6H2zM6 4h2v16H6zM10 7h2v10h-2zM14 2h2v20h-2zM18 7h2v10h-2zM22 10h2v4h-2z"/></svg><span class="actName"></span><span class="actKey"></span></button>
</footer>
<div class="epilogue" hidden>
<strong>С Новым годом, Искра!</strong>
<span>Впервые за эту ночь эхо ответило раньше тебя.</span>
<button class="finish">Вернуться</button></div>`;

function topRoom(T,scene,reduce){
  const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),pipe=new T.CylinderGeometry(1,1,1,24);
  const bead=new T.SphereGeometry(1,14,9),circle=new T.CylinderGeometry(1,1,1,64);
  const hoop=new T.TorusGeometry(1,.024,7,72),tmp=new T.Object3D(),batches=new Map();
  let seed=298610;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function tex(w,h,paint){
    const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
  }
  function basic(color,options){return new T.MeshBasicMaterial({color,...options})}
  function metal(color,roughness=.38,metalness=.35){return new T.MeshStandardMaterial({color,roughness,metalness})}
  function group(parent,x,y,z){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
  function mesh(parent,geo,m,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
    const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);parent.add(o);return o;
  }
  function put(geo,m,x,y,z,w,h,d,rx=0,ry=0,rz=0,order='XYZ'){
    tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz,order);tmp.scale.set(w,h,d);tmp.updateMatrix();
    if(!batches.has(m))batches.set(m,new Map());
    const batch=batches.get(m);if(!batch.has(geo))batch.set(geo,[]);
    batch.get(geo).push(tmp.matrix.clone());
  }
  function bar(m,...v){put(cube,m,...v)}
  function cast(){
    for(const [mat,map] of batches)for(const [geo,stamps] of map){
      const o=new T.InstancedMesh(geo,mat,stamps.length);
      stamps.forEach((v,i)=>o.setMatrixAt(i,v));scene.add(o);
    }
    batches.clear();
  }
  const lamp=basic(0xffe6be),white=basic(0xffffff),blue=basic(0x87ceff);
  const gold=metal(0xffbc74,.35,.49),copper=metal(0xba6944,.45,.46),dark=metal(0x171b2e),steel=metal(0x4c6886);
  const pale=metal(0xb7d3e7),ice=metal(0xe4efff,.91,0),shade=metal(0x111524,.54,.12);
  const smudge=tex(128,128,(c,w,h)=>{
    const g=c.createRadialGradient(64,64,1,64,64,64);
    for(const [p,a] of [[0,1],[.21,.66],[.5,.24],[.84,.045],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')');
    c.fillStyle=g;c.fillRect(0,0,w,h);
  });
  const soft=(color,opacity)=>basic(color,{map:smudge,transparent:true,opacity,depthWrite:false,blending:2});
  const amberGlow=soft(0xffac5b,.56),coolGlow=soft(0x91cafa,.4),black=basic(0x040418,{map:smudge,transparent:true,opacity:.83,depthWrite:false});
  scene.background=new T.Color(0x435176);scene.fog=new T.Fog(0x516894,12,56);
  scene.add(new T.HemisphereLight(0xfff3e5,0xa5bcfb,1.27));
  const sun=new T.DirectionalLight(0xffd5ac,1.88);
  sun.position.set(6,9,3);scene.add(sun);
  const fill=new T.DirectionalLight(0x72aef8,2.4);
  fill.position.set(-5,5,-4);scene.add(fill);
  function point(color,x,y,z,power,distance){
    const l=new T.PointLight(color,power,distance,1.6);l.position.set(x,y,z);scene.add(l);return l;
  }
  const hearth=point(0xfaa75f,0,2.6,-5.7,7,7);
  const sky=tex(1280,768,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    for(const [p,col] of [[0,'#0b102c'],[.46,'#1d3769'],[.7,'#46578b'],[.88,'#9b7897'],[1,'#ffb284']])g.addColorStop(p,col);
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<600;i++){
      const r=rand()*1.7;c.fillStyle='rgba(233,242,255,'+rand()*.83+')';c.fillRect(rand()*w,rand()*h,r,r);
    }
    const cx=845,cy=418,moon=c.createRadialGradient(cx,cy,30,cx,cy,189);
    moon.addColorStop(0,'#fff5dc');moon.addColorStop(.15,'#ffdeac84');moon.addColorStop(1,'#e1eeff00');
    c.fillStyle=moon;c.fillRect(0,0,w,h);c.fillStyle='#fffaee';c.beginPath();c.arc(cx,cy,33,0,PI*2);c.fill();
    for(let i=0;i<75;i++){
      c.fillStyle=i%3?'#a6cfff0d':'#7893c014';c.beginPath();
      c.ellipse(rand()*w,rand()*h,rand()*210,rand()*17,-.05,0,2*PI);c.fill();
    }
  });
  mesh(scene,plane,basic(0xffffff,{map:sky,fog:false}),0,10,-53,160,96);
  const facades=[0,1,2].map(n=>basic(0xffffff,{map:tex(176,640,(c,w,h)=>{
    c.fillStyle=['#121e39','#1d263b','#16192e'][n];c.fillRect(0,0,w,h);
    for(let j=0;j<20;j++){
      c.fillStyle='#050e2222';c.fillRect(0,j*32,w,2);
      for(let i=0;i<8;i++){
        c.fillStyle=rand()<.44?['#26354e','#17263b','#121930'][n]:['#779acf','#5176a6','#f5b87f','#ffdea9','#3a4969'][Math.floor(rand()*5)];
        c.fillRect(i*22+5,j*32+4,15,20);
        c.fillStyle='#15193297';c.fillRect(i*22+10,j*32+4,2,20);
        if(rand()<.38){c.fillStyle='#18193155';c.fillRect(i*22+4,j*32+4,16,rand()*17)}
      }
    }
  })}));
  const roof=basic(0x263855),red=basic(0xff6d65);
  for(let i=0;i<88;i++){
    const s=i%2?1:-1,z=6-rand()*46;
    const x=s*(z>-8?8.8+rand()*12:4+rand()*27);
    const h=7+rand()*(z<-17?15:11),w=h*(.12+rand()*.1),d=w*(.73+rand()*.52),y=-16+h;
    bar(facades[i%3],x,y-h/2,z,w,h,d,0,.065,0);bar(roof,x,y+.04,z,w+.14,.12,d+.14,0,.065,0);
    bar(shade,x,y+.31,z,w*.47,.52,d*.5);
    if(i%3===0){put(pipe,steel,x,y+.99,z,.021,1.92,.021);put(bead,red,x,y+1.97,z,.05,.05,.05)}
  }
  const water=new T.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:`
    varying vec2 p;
    void main(){p=(modelMatrix*vec4(position,1.)).xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
    varying vec2 p;uniform float t;
    void main(){
      float r=.18*sin(dot(p,vec2(4.,2.))+t*.38)+.42*cos(p.y*8.-t*.62)+.24*sin(p.y*18.-t*.44);
      float streak=.46+.39*sin(p.y*19.-t)+.19*cos(p.y*33.+1.2*t);
      float x=p.x+r;
      float l=exp(-abs(x-2.)*.93)+exp(-abs(x+3.3)*1.7)+exp(-abs(x+7.8)*1.24);
      vec3 ink=vec3(.012,.035,.086)+.017*r+vec3(.53,.194,.054)*streak*l;
      ink+=vec3(.135,.34,.65)*streak*exp(-abs(x+1.17)*1.6);
      gl_FragColor=vec4(ink,1.);
      #include <colorspace_fragment>
    }`});
  mesh(scene,plane,water,0,-12.1,-15,96,81,1,-PI/2);
  const flakes=new T.InstancedMesh(plane,basic(0xf1fbff,{map:smudge,depthWrite:false,transparent:true,opacity:.93}),400);
  const dust=Array.from({length:flakes.count},()=>[rand()*34-17,rand()*17,rand()*23-18,.025+rand()*.083,rand()*1.35+.53]);
  flakes.frustumCulled=false;scene.add(flakes);
  function snow(t){
    for(let i=0;i<dust.length;i++){
      const [x,y,z,r,s]=dust[i];tmp.position.set(x+.77*sin(i*.36+t*.35),11-((y+t*s)%17),z);
      tmp.rotation.set(-.42,0,0);tmp.scale.set(r,r,1);tmp.updateMatrix();flakes.setMatrixAt(i,tmp.matrix);
    }
    flakes.instanceMatrix.needsUpdate=true;
  }
  snow(0);

  // Brass service gallery, on split shafts above the frozen river.
  const rivet=metal(0xffcb82,.32,.6);
  const cogs=[];
  function wheel(x,y,z,r,teeth,speed,mat){
    const g=group(scene,x,y,z);cogs.push([g,speed]);
    mesh(g,hoop,mat,0,0,0,r,r,r*2.7);mesh(g,hoop,copper,0,0,0,r*.87,r*.87,r*1.6);
    mesh(g,circle,mat,0,0,0,r*.24,r*.23,r*.24,PI/2);mesh(g,circle,dark,0,0,r*.09,r*.154,r*.27,r*.154,PI/2);
    mesh(g,circle,rivet,0,0,r*.233,r*.09,.03,r*.09,PI/2);
    const bits=new T.InstancedMesh(cube,mat,teeth+8);
    for(let i=0;i<bits.count;i++){
      const tooth=i<teeth,a=tooth?i*2*PI/teeth:(i-teeth)*PI*.25,d=r*(tooth?1.076:.527);
      tmp.rotation.set(0,0,a);tmp.position.set(-sin(a)*d,cos(a)*d,0);
      tmp.scale.set(r*(tooth?2.89/teeth:.102),r*(tooth?.15:.83),r*(tooth?.1:.095));tmp.updateMatrix();
      bits.setMatrixAt(i,tmp.matrix);
    }
    g.add(bits);
  }
  for(const s of [-1,1]){
    for(const z of [-3.61,1.34]){
      const x=s*(z<0?5.23:6.42),y=z<0?5.65:2.17;
      for(const d of [-.78,.78]){
        bar(dark,x+d,y/2-5,z,.33,y+10,.42);
        bar(copper,x+d,y/2-5,z+.223,.134,y+10,.038);
        bar(gold,x+d+.1,y/2-5,z+.228,.022,y+10,.037);
        bar(ice,x+d,y+.03,z,.51,.09,.63);
      }
      for(let j=0;j<13;j++){
        bar(steel,x,y-j*1.16,z,1.71,.178,.43);
        bar(dark,x,y-j*1.16-.58,z,.115,1.85,.137,0,0,j%2?.932:-.932);
        bar(gold,x,y-j*1.16,z+.237,1.71,.034,.044);
        bar(ice,x,y-j*1.16+.128,z,1.64,.077,.42);
      }
      for(let j=0;j<3;j++){
        const d=(j-1)*.32;
        put(pipe,copper,x+d,y/2-6,z+.53,.079,y+11.44,.079);
        put(pipe,rivet,x+d,y-.45,z+.53,.117,.18,.117);
        put(pipe,lamp,x+d,y-.05,z+.53,.074,.67,.074);
        put(plane,amberGlow,x+d,y-.05,z+.62,1,1.3,1);
      }
      if(z<0){
        wheel(x,1.18,z+.9,1.62,40,s*.105,copper);
        wheel(x+s*1.46,3.55,z+.9,.96,24,-s*.175,gold);
        wheel(x-s*1.18,3.3,z+.86,.626,16,-s*.262,gold);
      }else wheel(x,-.75,z+.92,2.1,44,-s*.12,copper);
    }
    for(const d of [0,.28]){
      const x0=s*1.12,x1=s*5.25,z0=-6.33,z1=-3.76;
      for(let i=0;i<16;i++){
        const f=(i+.5)/16,x=x0+(x1-x0)*f,z=z0+(z1-z0)*f;
        const y=4.025+.98*f-1.335*sin(PI*f)+d;
        const u=(x1-x0)/16,v=(z1-z0)/16,h=(.98-1.335*PI*cos(PI*f))/16;
        bar(dark,x,y,z,.052,.045,hypot(u,v,h)+.016,-atan2(h,hypot(u,v)),atan2(u,v),0,'YXZ');
        if(!d&&i%2){
          put(pipe,steel,x,y-.102,z,.029,.225,.029);put(bead,lamp,x,y-.235,z,.069,.094,.069);
          put(plane,amberGlow,x,y-.235,z+.1,.87,.87,1,-.4);
        }
      }
    }
  }

  // The workshop clock has real hands, glass dial and a split illuminated gate.
  const dial=tex(768,768,(c,w,h)=>{
    c.translate(384,384);c.rotate(-PI/2);
    const g=c.createRadialGradient(0,-29,12,0,0,382);
    g.addColorStop(0,'#fff8df');g.addColorStop(.79,'#ffe9ba');g.addColorStop(1,'#e19855');
    c.fillStyle=g;c.fillRect(-384,-384,w,h);
    c.strokeStyle='#764327';
    for(const r of [224,237,304,352,362]){c.beginPath();c.arc(0,0,r,0,PI*2);c.stroke()}
    c.fillStyle='#37202b';c.font='bold 54px Georgia, serif';c.textAlign='center';c.textBaseline='middle';
    for(let i=0;i<60;i++){
      c.save();c.rotate(i*PI/30);
      if(i%5)c.fillRect(-2,-338,4,22);else{
        c.fillRect(-6,-352,12,47);c.save();c.translate(0,-268);c.rotate(-i*PI/30);
        c.fillText(String(i?i/5:12),0,1);c.restore();
      }
      c.restore();
    }
    c.fillStyle='#874429';c.font='22px Georgia, serif';c.fillText('✦',0,-169);
    c.font='19px Georgia, serif';c.fillText('С Е В Е Р',0,169);
  });
  const gates=[],clock=group(scene,0,3.91,-6.27);
  bar(shade,0,-4.18,-7,4.41,8.36,2.02);bar(steel,0,-.17,-6.51,4.58,.33,1.62);
  // Backlit radio booth. Its winter window remains visible between the doors.
  bar(shade,0,-.116,-7.82,2.76,.232,3.54);
  bar(steel,0,1.225,-9.41,2.83,2.45,.14);
  const frost=tex(384,384,(g,w,h)=>{
    const gradient=g.createLinearGradient(0,0,0,h);
    gradient.addColorStop(0,'#1b385f');gradient.addColorStop(.46,'#ffb48e');gradient.addColorStop(1,'#4e3241');
    g.fillStyle=gradient;g.fillRect(0,0,w,h);
    for(let i=0;i<220;i++){
      const x=rand()*w,y=rand()*h;
      const v=g.createRadialGradient(x,y,0,x,y,3+rand()*19);
      v.addColorStop(0,i%3?'#ffeecc':'#86caff');v.addColorStop(1,'#c6ebff00');
      g.fillStyle=v;g.globalAlpha=.73*rand();g.fillRect(0,0,w,h);
    }
  });
  mesh(scene,plane,basic(0xffffff,{map:frost}),0,1.38,-9.313,2.74,2.25,1);
  for(let i=0;i<5;i++)bar(dark,(i-2)*.586,1.422,-9.24,.048,2.15,.048);
  bar(copper,0,1.654,-9.217,2.73,.051,.036);
  bar(dark,0,.487,-8.173,2.34,.974,.657);
  for(let i=0;i<24;i++)bar(i%2?copper:gold,(i-11.5)*.09,.49,-7.826,.04,.893,.05);
  bar(lamp,0,.951,-7.803,2.28,.071,.061);
  bar(copper,0,1.027,-8.115,2.43,.107,.844);
  put(pipe,steel,0,1.1065,-7.958,.157,.052,.157);
  put(pipe,dark,0,1.304,-7.958,.026,.419,.026);
  put(bead,steel,0,1.611,-7.958,.168,.251,.151);
  for(let j=0;j<5;j++)put(pipe,dark,0,1.514+.047*j,-7.958,.151,.02,.152);
  put(pipe,red,0,1.441,-7.958,.159,.05,.159);
  for(let j=0;j<3;j++){
    const pulse=j===2?lamp:gold;
    bar(pulse,-.64,1.0805+(j+.5)*.082,-7.951,.473,.082,.332,0,.14*j,0);
  }
  for(const s of [-1,1]){
    bar(dark,s*1.311,1.22,-7.909,.21,2.48,2.89);
    for(let j=0;j<8;j++){
      bar(copper,s*1.182,1.23,-6.68-j*.317,.11,2.46,.125);
      bar(lamp,s*1.134,1.21,-6.837-j*.317,.11,2.38,.048);
    }
    put(plane,amberGlow,s*.98,1.34,-7.408,1.1,3.16,1);
  }
  bar(gold,0,2.53,-6.51,4.48,.21,.65);bar(dark,0,2.69,-6.61,4.68,.17,1.12);
  bar(ice,0,2.8,-6.61,4.61,.087,1.1);bar(lamp,0,2.425,-6.19,2.52,.061,.061);
  for(const s of [-1,1]){
    bar(dark,1.756*s,1.045,-6.52,.95,2.72,.84);
    bar(copper,1.71*s,1.211,-6.068,.92,2.48,.064);
    for(let i=0;i<9;i++)bar(i===1?lamp:i%3===0?gold:dark,s*(1.297+.105*i),1.22,-6.01,.058,2.41,.054);
    bar(gold,s*1.225,1.2,-6.14,.095,2.42,.24);
    bar(lamp,s*1.24,1.2,-5.95,.039,2.38,.043);
    bar(steel,s*2.186,.97,-6.31,.221,3.14,.87);
    for(let i=0;i<4;i++)bar(gold,s*1.737,.21+.68*i,-5.964,1.011,.089,.092);
    put(plane,amberGlow,s*1.75,1.5,-5.8,1.12,3,1,0,0,0);
    wheel(s*1.37,3.24,-6.48,.766,20,s*.29,gold);
    const g=group(scene,.61*s,0,-6.61);gates.push(g);
    mesh(g,cube,dark,0,1.22,0,1.213,2.45,.108);
    mesh(g,cube,steel,0,1.22,.065,1.094,2.36,.017);
    mesh(g,cube,shade,0,1.22,.08,1.048,2.3,.018);
    for(let i=0;i<3;i++)mesh(g,cube,copper,-s*(.55-.064*i),1.22,.11,.027,2.33,.038);
    for(let i=0;i<3;i++)mesh(g,cube,gold,.04*s,.88+.28*i,.111,.77,.038,.03,0,0,-s*.64);
    mesh(g,cube,lamp,-s*.606,1.22,.093,.019,2.38,.04);
  }
  mesh(clock,circle,dark,0,0,-.14,1.448,.423,1.448,PI/2);
  mesh(clock,hoop,gold,0,0,.112,1.342,1.342,3.09);
  mesh(clock,hoop,lamp,0,0,.062,1.442,1.442,1.54);
  mesh(clock,circle,basic(0xfff6d8,{map:dial}),0,0,.08,1.29,.077,1.29,PI/2);
  mesh(clock,circle,copper,0,0,.221,.102,.136,.102,PI/2);
  mesh(clock,circle,lamp,0,0,.281,.038,.029,.038,PI/2);
  const minute=group(clock,0,0,.185),hour=group(clock,0,0,.134);
  mesh(minute,cube,dark,0,.431,0,.049,1.352,.022);
  mesh(hour,cube,dark,0,.289,0,.094,.989,.023);
  const clockGlow=mesh(scene,plane,soft(0xffde9f,.22),0,3.91,-6.74,7.1,7.1,1,-.34);
  const lightGate=mesh(scene,plane,soft(0xffae78,0),0,1.04,-5.85,5.64,4.56,1,-.32);

  // The two wires visibly enter opposite halves of the retracting bridge.
  const plank=tex(512,128,(c,w,h)=>{
    c.fillStyle='#53627b';c.fillRect(0,0,w,h);
    for(let i=0;i<970;i++){
      c.fillStyle=rand()<.52?'#cac9de10':'#06122317';
      c.fillRect(rand()*w,rand()*h,3+rand()*74,rand());
    }
    c.fillStyle='#222b42';c.fillRect(0,0,w,3);c.fillRect(0,125,w,3);
    c.strokeStyle='#b9ccdb';c.globalAlpha=.73;c.strokeRect(4,4,w-8,h-8);
  });
  const deck=new T.MeshStandardMaterial({map:plank,roughness:.36,metalness:.29});
  bar(dark,0,-.28,.315,7.94,.459,6.07);
  bar(steel,0,-.51,3.294,7.82,.81,.095);
  bar(copper,0,-.2,3.378,7.97,.145,.096);
  for(let i=0;i<8;i++){
    for(let j=0;j<4;j++)bar(deck,(j-1.5)*1.927,-.039,-2.337+i*.754,1.916,.076,.746);
    for(const s of [-1,1]){
      bar(i%2?dark:gold,s*3.897,-.038,-2.337+i*.754,.138,.084,.754);
      bar(steel,s*3.53,-.01,-2.337+i*.754,.021,.028,.75);
      bar(gold,s*1.043,-.004,-2.337+i*.754,.028,.019,.75);
      for(const d of [-1,1])put(pipe,rivet,s*3.737,.008,-2.337+i*.754+d*.291,.029,.011,.029);
    }
  }
  for(let i=0;i<16;i++){
    const x=(i-7.5)*.49;
    bar(i%2?gold:dark,x,-.345,3.371,.46,.088,.09,0,0,-.33);
    if(i%2)bar(lamp,x,-.59,3.364,.33,.041,.07);
  }
  for(const s of [-1,1]){
    for(let j=0;j<5;j++){
      const z=3.24-j*1.48;
      bar(dark,s*3.865,.342,z,.117,.852,.121);
      bar(gold,s*3.865,.79,z,.194,.155,.191);
      put(bead,lamp,s*3.865,.921,z,.08,.105,.08);
      put(plane,amberGlow,s*3.865,.921,z+.073,1.12,.97,1,-.62);
      put(plane,black,s*3.74,.01,z,.97,.74,1,-PI/2);
    }
    for(const y of [.23,.446,.72])bar(y>.7?copper:steel,s*3.865,y,.293,.059,.046,5.97);
    bar(ice,s*3.865,.759,.293,.077,.032,5.97);
    for(const x of [1.32,3.846])bar(dark,x*s,.34,-2.66,.111,.772,.103);
    for(const y of [.263,.68])bar(gold,s*2.59,y,-2.66,2.56,.049,.048);
    bar(ice,s*2.59,.732,-2.66,2.68,.072,.062);
    bar(dark,s*1.18,-.34,-4.334,.22,.52,3.38);
    bar(steel,s*1.18,-.057,-4.334,.122,.059,3.38);
    for(let i=0;i<5;i++){
      bar(gold,1.18*s,.244,-2.749-i*.773,.064,.63,.064);
      put(bead,lamp,1.18*s,.576,-2.749-i*.773,.065,.074,.065);
      put(plane,amberGlow,1.18*s,.576,-2.675-i*.773,.592,.592,1,-.38);
    }
    bar(steel,1.18*s,.52,-4.304,.083,.061,3.189);
  }
  const steps=[];
  for(let i=0;i<8;i++){
    const g=group(scene,0,-1,-2.918-i*.391);steps.push(g);
    mesh(g,cube,deck,0,-.073,0,2.263,.141,.383);
    mesh(g,cube,lamp,0,-.077,.193,2.231,.046,.023);
    for(const s of [-1,1])mesh(g,cube,gold,s*.917,.005,0,.055,.014,.366);
  }
  cast();

  const ribbon=basic(0x9fe5ff,{transparent:true,opacity:.93,depthWrite:false}),moving=basic(0xffe6af);
  const marker=mesh(scene,hoop,moving,0,.042,0,.198,.198,.31,PI/2);marker.visible=false;
  const route=new T.InstancedMesh(bead,ribbon,256);route.frustumCulled=false;scene.add(route);
  const shadow=mesh(scene,plane,black,0,.036,0,1.66,2.1,1,-PI/2);
  const reflection=mesh(scene,plane,coolGlow,0,.036,0,1.68,2.4,1,-PI/2);
  const pulse=mesh(scene,plane,soft(0xffe6c1,.42),0,.053,0,2.48,2.48,1,-PI/2);
  const mirror=group(scene,-.82,0,.292);
  const glass=mesh(mirror,plane,basic(0x9bb7ff,{side:T.DoubleSide,transparent:true,opacity:.2,depthWrite:false}),-.83,.825,0,5.97,1.65,1,0,PI/2);
  for(const z of [-2.93,2.93]){
    mesh(mirror,cube,steel,-.83,.832,z,.090,1.665,.09);
    mesh(mirror,cube,blue,-.83,1.67,z,.14,.088,.14);
  }
  for(const y of [.04,.17,1.48,1.644])mesh(mirror,cube,blue,-.83,y,0,.033,.026,5.91);
  for(let i=0;i<36;i++)mesh(mirror,cube,pale,-.83,.849,i*.162-2.835,.019,i%4?.132:.24,.022);
  for(let j=0;j<20;j++)mesh(mirror,cube,white,.82,.012,-2.496+j*.292,.045,.011,.161);

  function tile(x,z,amber){
    const base=group(scene,x,.01,z),g=group(base,0,0,0);
    const color=amber?0xffac47:0x5bcaff,neon=basic(color);
    const inlay=metal(amber?0x99533a:0x22599f,.4,.36);
    mesh(base,circle,dark,0,.016,0,.874,.058,.874);
    mesh(base,circle,amber?gold:steel,0,.049,0,.845,.035,.845);
    mesh(base,circle,dark,0,.066,0,.806,.026,.806);
    mesh(g,circle,inlay,0,.092,0,.737,.055,.737);
    mesh(g,hoop,neon,0,.119,0,.72,.72,1.75,PI/2);
    mesh(g,hoop,neon,0,.12,0,.60,.6,.44,PI/2);
    if(amber){
      for(const s of [-1,1]){
        mesh(g,bead,neon,.16*s,.129,-.061,.124,.006,.245,0,.28*s);
        mesh(g,bead,neon,.208*s,.129,.251,.072,.006,.051,0,.12*s);
      }
    }else{
      for(let j=0;j<5;j++)mesh(g,cube,neon,(j-2)*.128,.128,0,.067,.017,[.23,.512,.357,.661,.189][j]);
    }
    const aura=mesh(g,plane,soft(color,.38),0,.127,0,2.91,2.91,1,-PI/2);
    const check=group(g,0,1.37,0);
    for(const s of [-1,1])mesh(check,cube,neon,.11*s,0,0,.305,.078,.073,0,0,s*.619);
    const wire=group(base,0,0,0),side=Math.sign(x),z0=farZ;
    const tube=basic(amber?0xc47743:0x29689a);
    const lead=mesh(wire,cube,tube,0,.011,(edge-z)/2,.052,.012,z-edge);
    const bend=mesh(wire,cube,tube,side*-.66,.013,edge-z+.023,1.36,.012,.046);
    return {base,x,z,amber,show(active,pressed,done,now,paired){
      if(z===startZ){
        const end=(paired?z0:edge)-z;
        lead.scale.z=-end;lead.position.z=end/2;bend.visible=!paired;
      }
      const on=active&&!pressed&&!done;
      check.visible=on;
      check.position.y=1.155+(reduce?0:.095*sin(4*now));
      g.position.y=pressed?-.047:0;
      neon.color.setHex(pressed||done?0xfffcde:color);
      aura.material.opacity=pressed?.91:done?.65:active?(reduce?.47:.42+.15*cos(4*now)):.136;
      tube.color.setHex(pressed||done?(amber?0xffd995:0x7ceeff):(amber?0x845d52:0x355684));
    }};
  }
  const pads=[tile(-lane,startZ,false),tile(lane,startZ,true),tile(-lane,farZ,false),tile(lane,farZ,true)];
  const endLights=[];
  for(const s of [-1,1]){
    const m=basic(0x34758a);
    endLights.push(m);mesh(scene,cube,m,s*1.18,.378,-4.32,.031,.047,3.22);
    mesh(scene,cube,m,s*1.24,.103,-2.69,.195,.259,.259);
    mesh(scene,cube,m,s*1.25,.211,-2.67,.228,.036,.298);
  }
  const target=group(scene,0,0,0);
  for(const s of [-1,1])mesh(target,cube,lamp,s*.146,.03,0,.38,.034,.059,0,-s*.574);
  const pool=point(0x83aaff,0,1.55,0,.62,3.68);
  const star=point(0xa6e5ff,0,1,0,.01,2.95);
  const foot=sceneFoot();
  function sceneFoot(){
    const shapes=Array.from({length:4},()=>mesh(scene,plane,black,0,.02,0,.33,.31,1,-PI/2));
    return (hero,Y)=>{
      for(let i=0;i<4;i++){
        const toe=shapes[i];
        hero.userData.legs[i].joints[3].localToWorld(toe.position.set(0,-.17,.052));
        toe.scale.x=toe.scale.y=max(.17,.335-(toe.position.y-Y)*.83);toe.position.y=Y+.009;
      }
    };
  }
  function chart(points,a,b,progress){
    let j=0,next=progress+.1;
    for(let i=a;i<b&&j<route.instanceMatrix.count;i++){
      const p=points[i];if(p.d<next)continue;
      tmp.position.set(p.x,.04,p.z);
      tmp.rotation.set(0,0,0);tmp.scale.set(.036,.009,.036);tmp.updateMatrix();
      route.setMatrixAt(j++,tmp.matrix);next=p.d+.16;
    }
    route.count=j;route.instanceMatrix.needsUpdate=true;
  }
  function surface(x,z){
    for(const pad of pads)if(pad.base.visible&&hypot(pad.x-x,pad.z-z)<.759)return .103;
    return .014;
  }
  function locate(p,y,shadow){
    shadow.position.set(p.x,y+.004,p.z);shadow.rotation.z=p.face;
  }
  // Three strikes of the same mechanism, with the frozen river changing colour.
  let previous=-1;
  function draw(h,g,t,chapter,open,phase,goal,lights,press,won,motion){
    if(previous!==chapter){
      scene.fog.color.setHex([0x516894,0x596598,0x725788][chapter]);
      facades.forEach(m=>m.color.setHex([0xdfedff,0xaedfff,0xffd0c4][chapter]));
      fill.color.setHex([0x72aef8,0x8bc4ff,0xcf93ff][chapter]);
      sun.color.setHex([0xffd5ac,0xe5edff,0xffb36e][chapter]);
      previous=chapter;
    }
    const time=reduce?0:t;
    if(!reduce)snow(time);
    for(const [object,speed] of cogs)object.rotation.z=(time+open*2.7)*speed*(chapter===1?-1:1);
    water.uniforms.t.value=time;
    const final=won?1:open*(.25+.25*chapter);
    minute.rotation.z=.1047*(1-final);hour.rotation.z=.009*(1-final);
    gates[0].position.x=-.61-open*1.225;gates[1].position.x=-gates[0].position.x;
    hearth.intensity=7+open*6+final*2;
    lightGate.material.opacity=open*.164;clockGlow.material.opacity=.35+open*.2;
    for(let i=0;i<steps.length;i++){
      const s=clamp(open*2.6-i*.22,0,1);steps[i].position.y=-2.9*(1-s*s*(3-2*s));
    }
    for(let i=0;i<2;i++)endLights[i].color.setHex(lights[i]?(i?0xffc460:0x76ceff):0x253c5d);
    target.visible=phase==='bridge';
    target.position.z=-3.27-(reduce?.5:.49+.46*sin(2.6*time));
    mirror.visible=chapter===1;
    glass.material.opacity=.19+.037*sin(time*1.63);
    for(let i=0;i<pads.length;i++){
      const pad=pads[i];pad.base.visible=chapter===0?i<2:chapter===1?i===1||i===2:true;
      if(pad.base.visible)pad.show(i===goal,press[i],lights[i%2],time,chapter===2);
    }
    const y=surface(h.position.x,h.position.z);h.position.y=y;
    locate({x:h.position.x,z:h.position.z,face:h.rotation.y},y,shadow);foot(h,y);
    pool.position.set(h.position.x,1.56,h.position.z);
    const active=g.visible;
    reflection.visible=active;
    if(active){
      const gy=surface(g.position.x,g.position.z);
      g.position.y=gy+.023;locate({x:g.position.x,z:g.position.z,face:g.rotation.y},gy,reflection);
      star.position.set(g.position.x,1.170,g.position.z);star.intensity=1.51;
    }else star.intensity=0;
    marker.visible=!!motion;
    if(motion)marker.position.set(motion.x,.173,motion.z);
    pulse.visible=phase==='bridge';
    if(pulse.visible)pulse.position.z=target.position.z;
  }
  return {draw,chart,pads};
}

// Reuse the visitor's mesh data. A normal deep clone would also try to
// serialize the rig in userData (which holds references into the hierarchy).
function shadowActor(T,hero,skin){
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:true,uniforms:{time:{value:0},preview:{value:0}},
    vertexShader:`
    varying vec3 normalView;
    varying vec3 eye;
    varying float worldY;
    void main(){
      normalView=normalMatrix*normal;
      worldY=(modelMatrix*vec4(position,1.)).y;
      vec4 p=modelViewMatrix*vec4(position,1.);
      eye=-p.xyz;gl_Position=projectionMatrix*p;
    }`,
    fragmentShader:`
    uniform float time;
    uniform float preview;
    varying vec3 normalView;
    varying vec3 eye;
    varying float worldY;
    void main(){
      vec3 n=normalize(normalView);
      float rim=pow(1.-max(0.,dot(n,normalize(eye))),1.7);
      float stripe=sin(worldY*88.-time*4.)*.5+.5;
      float grain=smoothstep(.43,.50,stripe);
      float front=.5+.5*dot(n,vec3(-.25,.84,.48));
      vec3 c=mix(vec3(.045,.15,.41),vec3(.245,.73,1.),front*front*.95);
      c+=vec3(.45,.82,1.)*rim+vec3(.025,.12,.17)*grain+.04*stripe;
      gl_FragColor=vec4(c,(.62+.31*rim+.05*grain)*(1.-preview*.39));
      #include <colorspace_fragment>
    }`
  });
  const rig=new Map();
  function copy(node){
    if(node.renderOrder===4)return; // The ghost outline has no fur pass.
    const n=node.isMesh?new T.Mesh(node.geometry,mat):new T.Group();
    rig.set(node,n);n.position.copy(node.position);n.quaternion.copy(node.quaternion);n.scale.copy(node.scale);
    n.visible=node.visible;
    for(const child of node.children){const next=copy(child);if(next)n.add(next)}
    return n;
  }
  const actor=copy(hero),r=hero.userData,data=actor.userData;
  for(const name of ['torso','head','bell','tail'])data[name]=rig.get(r[name]);
  for(const name of ['eyes','ears','ends'])data[name]=r[name].map(j=>rig.get(j));
  data.legs=r.legs.map(leg=>({...leg,joints:leg.joints.map(j=>rig.get(j))}));
  data.lastSkin=skin;
  return {actor,material:mat};
}

function open({done,skin=0,sound=true,reduce=false}){
  const kit=window.iskraInteriorKit,{T}=kit,touch=!!navigator.maxTouchPoints||matchMedia('(pointer:coarse)').matches;
  const root=document.createElement('dialog');root.id='echo';root.setAttribute('aria-label','Вторая Искра');root.innerHTML=markup;
  const el=s=>root.querySelector(s),act=el('.action'),undo=el('.undo'),goal=el('.goal');
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.04,130);
  const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  const canvas=renderer.domElement,hero=kit.walker(),parent=hero.parent;
  const original={position:hero.position.clone(),rotation:hero.rotation.clone(),scale:hero.scale.clone(),visible:hero.visible,skin:hero.userData.lastSkin};
  const held=new Set(),events=new AbortController(),audio=chimes(sound);
  const on=(target,name,fn)=>target.addEventListener(name,fn,{capture:true,signal:events.signal});
  const speed=3.92,cursor=new T.Vector3(),track=[];
  const h={x:0,z:startZ,face:0,stride:0},g={...h};
  const lights=[false,false],press=[false,false,false,false];
  let world,copy,ghost,frame=0,last=0,clock=0,room,phase,approach,drag,closed=false;
  let recorded=0,crossed=0,index=0,head=0,bridge=0,fade=0,marked=-1,answer=0;
  let prompting='',promptUntil=0,waypoint=null,coda=0;
  let angle=0,altitude=0,view=0;
  function shot(blend){
    const t=blend*blend*(3-2*blend),z=-1.19-3.68*t;
    const dist=12.19+(4.42+max(0,1-camera.aspect)*4.5-12.19)*t;
    const a=angle+(.203-angle)*t,y=altitude+(.84+.86*max(0,1.14-camera.aspect)-altitude)*t;
    camera.fov=view+(48+max(0,1-camera.aspect)*16-view)*t;
    camera.position.set(0,y+dist*sin(a),z+dist*cos(a));
    camera.lookAt(0,y,z);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }
  function fit(){
    const w=root.clientWidth,H=root.clientHeight;if(!w||!H)return;
    const a=w/H,q=clamp((1.3-a)*1.3,0,1);
    angle=.59+q*.196;altitude=1.38-q*.795;view=360/PI*Math.atan(max(.503,.401/a));
    renderer.setPixelRatio(min(devicePixelRatio,touch?1.7:1.55,Math.sqrt(1760000/(w*H))));
    renderer.setSize(w,H,false);
    camera.aspect=a;shot(coda);
  }
  function stop(){
    held.clear();drag=waypoint=approach=null;last=0;
  }
  function release(){
    cancelAnimationFrame(frame);events.abort();audio.close();
    if(ghost)scene.remove(ghost);copy?.material.dispose();
    scene.remove(hero);
    if(parent)parent.add(hero);
    hero.position.copy(original.position);hero.rotation.copy(original.rotation);hero.scale.copy(original.scale);hero.visible=original.visible;
    kit.poseWalker(hero,0,0,original.skin??0);
    const resources=new Set();
    scene.traverse(o=>{
      if(o.isInstancedMesh)resources.add(o);
      if(o.geometry)resources.add(o.geometry);
      for(const m of [].concat(o.material||[])){
        if(resources.has(m))continue;resources.add(m);
        if(m.map)resources.add(m.map);
      }
    });
    resources.forEach(r=>r.dispose());
    renderer.dispose();renderer.forceContextLoss();root.close();root.remove();
  }
  function close(){
    if(closed)return;
    const won=phase==='done';closed=true;release();done(won);
  }
  function cue(txt,dur=2.28){prompting=txt;promptUntil=clock+dur}
  function tell(node,s){if(node.textContent!==s)node.textContent=s}
  function start(n){
    stop();room=n;save(n);bridge=0;answer=0;
    phase='record';recorded=0;crossed=0;promptUntil=0;marked=-1;
    Object.assign(h,{x:0,z:startZ,face:room===1?.71:-.71,stride:0});
    Object.assign(g,h);ghost.visible=false;
    track.length=0;track.push({x:0,z:startZ,d:0});
    press.fill(false);lights.fill(false);
    root.dataset.room=['tower','mirror','duet'][room];
    el('.title').textContent=['Вторая Искра','Отражение','Дуэт'][room]+'  ·  23:59';
    hud();
  }
  function putOn(v,p){
    return hypot(v.x-p.x,v.z-p.z)<.775;
  }
  function active(){
    if(phase==='record')return room===1||(room===2&&crossed)?2:0;
    return phase==='play'?1+answer*2:-1;
  }
  function hud(){
    const mirror=room===1,done=phase==='done',lift=phase==='bridge',rec=phase==='record';
    const ready=!!recorded;
    const text=promptUntil>clock?prompting:done?'Ночная смена на связи':lift?'По мосту к часам':
      rec?(ready?'Выпусти эхо. Оно повторит твой путь':
        mirror?'Проведи отражение на синюю клавишу':
        room===2?(crossed?'Теперь к дальней синей клавише':'Начни с ближней синей клавиши'):
        'Встань на синюю клавишу слева'):
      room===2?(answer?'Ответь на дальней золотой клавише':'Ответь на ближней золотой клавише'):
        'Эхо займёт синюю клавишу. Тебе нужна золотая';
    tell(goal,text);
    el('footer').hidden=done;el('.epilogue').hidden=!done;
    act.hidden=phase==='play';
    undo.hidden=lift||done;
    act.dataset.ready=String(ready||lift);
    tell(el('.actName'),lift?'К часам':'Выпустить эхо');
    tell(el('.walk'),touch?'Коснись пола, чтобы идти':'WASD  ·  Ходьба или щелчок по полу');
    if(root.dataset.phase!==phase)root.dataset.phase=phase;
    root.dataset.next=String(active());
    root.dataset.ready=String(ready);
    root.dataset.lit=String(lights.filter(Boolean).length);
  }
  function finish(){
    stop();phase='done';save(0);el('.title').textContent='Вторая Искра  ·  00:00';
    for(const [i,n] of [392,494,587,784,988].entries())audio.ring(n,.39,i*.164);
    audio.ring(196,.55,.49);hud();el('.finish').focus({preventScroll:true});
  }
  function rewind(){
    if(phase==='done'||phase==='bridge'||phase==='turn')return;
    start(room);audio.ring(262,.27);audio.ring(196,.23,.118);
  }
  function use(){
    if(phase==='done'){close();return}
    if(phase==='bridge'){stop();approach={x:0,z:-5.34};return}
    if(phase==='play')return;
    if(phase!=='record')return;
    if(!recorded){
      cue(room===1?'Отражение движется зеркально. Веди Искру вправо и вперёд':
        room===2?(crossed?'Заверши запись на второй синей клавише':'Сначала наступи на ближнюю синюю клавишу'):
        'Запись уже идёт. Дойди до синей клавиши');
      audio.ring(231,.23);hud();return;
    }
    // Seal the exact endpoint, even for an arrow tap shorter than a sample.
    storePoint(true);
    stop();promptUntil=0;phase='play';head=0;index=1;answer=0;
    Object.assign(h,{x:0,z:startZ,face:.71,stride:0});Object.assign(g,h);
    ghost.visible=true;press.fill(false);
    audio.ring(330,.26);audio.ring(659,.23,.14);hud();
  }
  function storePoint(force=false){
    const p=track[track.length-1],x=room===1?-h.x:h.x,z=h.z,len=hypot(x-p.x,z-p.z);
    if(len>(force?.00001:.054)){
      track.push({x,z,d:p.d+len});
    }
  }
  function steer(v,x,z,dt){
    const d=hypot(x-v.x,z-v.z);
    if(d>.00001){
      const diff=atan2(x-v.x,z-v.z)-v.face;
      v.face+=atan2(sin(diff),cos(diff))*(1-exp(-20*dt));
    }
    v.x=x;v.z=z;v.stride+=(min(1,d/max(.001,speed*dt))-v.stride)*(1-exp(-18*dt));
  }
  function walk(dt){
    const key=(a,b)=>Number(held.has(a)||held.has(b));
    let dx=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft');
    let dz=key('KeyS','ArrowDown')-key('KeyW','ArrowUp');
    const go=waypoint||approach;
    if(go){
      dx=go.x-h.x;dz=go.z-h.z;
      if(hypot(dx,dz)<.015){
        if(waypoint)waypoint=null;else approach=null;
      }
    }
    const ratio=min(go?1:dt*speed,dt*speed/max(.0001,hypot(dx,dz)));
    const lo=room===1?-1.203:-3.51;
    const narrow=h.z<edge+.3;
    const x=clamp(h.x+dx*ratio,narrow?-.791:lo,narrow?.791:3.51);
    const z=clamp(h.z+dz*ratio,
      phase==='bridge'&&bridge>=.99&&abs(x)<.808?-5.62:edge+.30,2.966);
    const x0=h.x,z0=h.z;
    steer(h,x,z,dt);
    const target=active();
    if(held.size&&target>=0){
      const pad=world.pads[target];
      const px=room===1&&phase==='record'?-pad.x:pad.x;
      // Let a held direction settle on a switch. New input can still leave it.
      if(hypot(x0-px,z0-pad.z)>=.775&&hypot(h.x-px,h.z-pad.z)<.775){
        held.clear();approach={x:px,z:pad.z};
      }
    }
    if(phase==='record'){
      storePoint();
      if(track.length>1600){rewind();cue('Начни короткую запись ещё раз');return}
      if(room===1)Object.assign(g,h,{x:-h.x,face:-h.face});
    }
  }
  function replay(dt){
    const end=room===2&&!answer?crossed:track[track.length-1].d;
    // Keep an unnecessarily long rehearsal short, preserving the whole path.
    head=min(end,head+dt*max(speed,(end-(answer?crossed:0))/1.85));
    while(index<track.length-1&&track[index].d<head)index++;
    const p=track[index-1],q=track[index],f=clamp((head-p.d)/(q.d-p.d),0,1);
    steer(g,p.x+f*(q.x-p.x),p.z+f*(q.z-p.z),dt);
  }
  function openGate(){
    phase='bridge';promptUntil=0;lights.fill(true);
    audio.ring(329,.44);audio.ring(494,.43,.115);audio.ring(659,.44,.244);
    if(!approach||approach.x!==lane)waypoint=approach=null;
  }
  function state(dt){
    const pads=world.pads;
    if(phase==='record'){
      if(room===2&&!crossed&&putOn(h,pads[0])){
        storePoint(true);crossed=track[track.length-1].d;promptUntil=0;audio.ring(392,.31,0,-.55);
      }
      const aim=active(),ok=putOn(room===1?g:h,pads[aim])&&(room!==2||!!crossed);
      const note=ok?aim:-1;
      if(marked!==note&&note>=0){audio.ring(523,.33,0,-.55);promptUntil=0}
      marked=note;recorded=ok;
      press.fill(false);if(ok)press[aim]=true;
      if(room===2&&crossed)press[0]=true;
      if(room===1)ghost.visible=abs(h.x)>.28;
    }else if(phase==='play'){
      replay(dt);
      const a=room===1?2:answer*2,b=1+answer*2;
      if(!press[a]&&putOn(g,pads[a]))audio.ring(answer?523:392,.362,0,-.55);
      const waiting=room===2&&!answer?head>=crossed:head>=track[track.length-1].d;
      press[a]=putOn(g,pads[a]);press[b]=putOn(h,pads[b]);
      if(waiting&&press[a]&&press[b]){
        audio.ring(answer?784:659,.38,0,.54);
        if(room===2&&!answer){answer=1;audio.ring(587,.39,.11,.44)}
        else openGate();
      }
    }else if(phase==='bridge'){
      bridge=reduce?1:min(1,bridge+dt*1.22);
      if(h.z<-5.18){
        if(room===2)finish();
        else{stop();phase='turn';audio.ring(784,.34)}
      }
    }
  }

  function advance(dt){
    if(phase==='done'){
      if(coda<1){
        coda=reduce?1:min(1,coda+dt*.49);
        shot(coda);
        const t=clamp(coda*1.35,0,1),q=t*t*(3-2*t);
        if(t===1){g.face=.51;g.stride=0}
        else steer(g,-lane+(lane-.469)*min(1,q*2),farZ+(-4.818-farZ)*clamp((q-.364)/.636,0,1),dt);
        h.x+=(.469-h.x)*(reduce?1:1-exp(-8*dt));h.z+=(-4.818-h.z)*(reduce?1:1-exp(-8*dt));
        const turn=-.51-h.face;
        h.face+=atan2(sin(turn),cos(turn))*(reduce?1:1-exp(-7*dt));
        if(t===1)Object.assign(g,{x:-.469,z:-4.818});
      }
      return;
    }
    if(phase==='turn'){
      fade=reduce?1:min(1,fade+dt*2.88);
      if(fade>=1)start(room+1);
    }else{
      fade=reduce?0:max(0,fade-dt*2.44);
      walk(dt);state(dt);
    }
    hud();
  }
  function actor(mesh,p){
    mesh.rotation.set(0,p.face,0);mesh.position.set(p.x,0,p.z);
    const stride=phase==='turn'||phase==='done'&&p===h?0:p.stride;
    kit.poseWalker(mesh,reduce&&stride<.02?0:clock*1.14,stride,skin);
  }
  function draw(){
    actor(hero,h);
    if(ghost.visible)actor(ghost,g);
    copy.material.uniforms.time.value=reduce?0:clock;
    copy.material.uniforms.preview.value=phase==='record'?1:0;
    world.chart(track,phase==='play'?index:0,phase==='record'||phase==='play'?track.length:0,
      phase==='play'?head:0);
    world.draw(hero,ghost,clock,room,bridge,phase,active(),lights,press,phase==='done',waypoint||approach);
    root.style.setProperty('--light',String(reduce?0:fade));
    renderer.render(scene,camera);
  }
  function loop(now){
    if(closed)return;
    const dt=last?clamp((now-last)/1000,0,.082):0;last=now;
    if(!document.hidden){clock+=dt;advance(dt);draw()}
    frame=requestAnimationFrame(loop);
  }
  function destination(e){
    if(phase==='done'||phase==='turn')return;
    const rect=canvas.getBoundingClientRect();
    const nx=2*(e.clientX-rect.left)/rect.width-1,ny=1-2*(e.clientY-rect.top)/rect.height;
    const c=camera.position;
    cursor.set(nx,ny,.5).unproject(camera).sub(c);if(cursor.y>=-.00001)return;
    const f=-c.y/cursor.y;
    let x=clamp(cursor.x*f+c.x,-3.51,3.51),z=clamp(cursor.z*f+c.z,-5.51,2.966);
    if(phase==='bridge'&&z<edge+.3){use();return}
    const pad=world.pads.find(p=>p.base.visible&&abs(x-p.x)<1.17&&z>p.z-1.6&&z<p.z+.878);
    if(pad){
      x=pad.x;z=pad.z;
      if(room===1&&pad===world.pads[2]){
        cue('За стеклом ходит только эхо. Попробуй с другой стороны');
        audio.ring(231,.23);
      }
    }
    if(h.z<edge+.3&&z>=edge+.3)waypoint={x:0,z:-1.6};
    else waypoint=null;
    approach={x:max(room===1?-1.203:-3.51,x),z:max(z,edge+.3)};
  }
  on(window,'keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.code==='Tab')return;
    e.stopImmediatePropagation();
    if((e.key==='Enter'||e.code==='Space')&&e.target?.tagName==='BUTTON'){
      if(e.repeat)e.preventDefault();
      return;
    }
    e.preventDefault();if(e.repeat)return;
    audio.enable();
    if(e.code==='Escape')close();
    else if(e.code==='KeyR')rewind();
    else if(['KeyE','Enter','Space'].includes(e.code))use();
    else if(/^Key[WASD]$|^Arrow/.test(e.code)){
      root.focus({preventScroll:true});waypoint=approach=null;held.add(e.code);
    }
  });
  on(window,'keyup',e=>{e.stopImmediatePropagation();held.delete(e.code)});
  on(window,'blur',e=>{if(e.target===window)stop()});
  on(window,'resize',fit);
  on(document,'visibilitychange',()=>{stop();if(document.hidden)audio.hide()});
  on(root,'cancel',e=>{e.preventDefault();close()});
  on(root,'pointerdown',audio.enable);on(root,'contextmenu',e=>e.preventDefault());
  on(canvas,'pointerdown',e=>{
    if(e.button||drag!==null)return;
    root.focus({preventScroll:true});
    drag=e.pointerId;canvas.setPointerCapture(drag);destination(e);
  });
  on(canvas,'pointermove',e=>{if(e.pointerId===drag)destination(e)});
  on(canvas,'lostpointercapture',e=>{if(e.pointerId===drag)drag=null});
  on(canvas,'webglcontextlost',close);
  on(act,'click',use);on(undo,'click',rewind);
  on(el('.leave'),'click',close);on(el('.finish'),'click',close);
  try{
    if(!touch)el('.leave').append('  ·  Esc');
    el('.actKey').textContent=touch?'':'· E';undo.textContent=touch?'Заново':'Заново  ·  R';
    root.prepend(canvas);document.body.append(root);root.showModal();root.focus({preventScroll:true});
    hero.visible=true;hero.scale.setScalar(.637);scene.add(hero);
    copy=shadowActor(T,hero,skin);ghost=copy.actor;scene.add(ghost);
    world=topRoom(T,scene,reduce);fit();start(resume());draw();
    frame=requestAnimationFrame(loop);
  }catch(error){closed=true;release();throw error}
}
return {open};
})();
