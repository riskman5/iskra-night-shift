/* The missing minute. The three interiors share one camera and one WebGL context. */
window.iskraAftertime=(()=>{
'use strict';

function soundtrack(enabled){
  let ac,master,drone,air,noise,room=0;
  function tune(index){
    room=index;
    if(!ac)return;
    drone.frequency.setTargetAtTime([55,43.65,65.41,98][room],ac.currentTime,.32);
    air.gain.setTargetAtTime([.006,.028,.011,.003][room],ac.currentTime,.4);
  }
  function unlock(){
    if(!(typeof enabled==='function'?enabled():enabled)||!window.AudioContext)return;
    if(ac){if(ac.state==='suspended')ac.resume().catch(()=>{});return}
    try{
      ac=new AudioContext();
      master=ac.createGain();master.gain.value=.64;master.connect(ac.destination);
      drone=ac.createOscillator();
      const bed=ac.createGain();bed.gain.value=.035;
      drone.connect(bed).connect(master);
      noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
      const data=noise.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      const wind=ac.createBufferSource(),filter=ac.createBiquadFilter();
      wind.buffer=noise;wind.loop=true;filter.type='lowpass';filter.frequency.value=880;
      air=ac.createGain();air.gain.value=0;
      wind.connect(filter).connect(air).connect(master);tune(room);wind.start();drone.start();
    }catch{ac?.close().catch(()=>{});ac=null}
  }
  function note(hz,len,amp,delay=0,end=hz){
    if(!ac)return;
    const at=ac.currentTime+delay,voice=ac.createOscillator(),gain=ac.createGain();
    voice.frequency.setValueAtTime(hz,at);voice.frequency.exponentialRampToValueAtTime(end,at+len);
    gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(amp,at+.013);
    gain.gain.exponentialRampToValueAtTime(.0001,at+len);
    voice.connect(gain).connect(master);voice.start(at);voice.stop(at+len+.01);
  }
  function step(wet){
    if(!ac)return;
    const at=ac.currentTime,foot=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
    filter.type='lowpass';foot.buffer=noise;filter.frequency.setValueAtTime(wet?2900:600,at);
    filter.frequency.exponentialRampToValueAtTime(180,at+.21);
    gain.gain.setValueAtTime(wet?.078:.048,at);gain.gain.exponentialRampToValueAtTime(.0001,at+.36);
    foot.connect(filter).connect(gain).connect(master);foot.start(at,Math.random());foot.stop(at+.38);
    note(wet?220:120,.15,.035,0,wet?340:55);
  }
  function ring(strength){
    for(let i=0;i<5;i++){
      note(820,.13,.032*strength,.07*i);note(1082,.12,.02*strength,.07*i);
    }
  }
  function play(broadcast){
    tune(3);
    const melody=[392,493.88,587.33,880,783.99,587.33,523.25,493.88,392];
    melody.forEach((v,i)=>{
      const delay=i*.43+.34;
      note(v,1.88,.085,delay);
      note(v*2.013,1,.022,delay);
      if(broadcast){
        note(v/2,2.4,.065,delay+.07);note(v,1.8,.032,delay+.28);
        note([98,130.81,146.83][i%3],2.65,.045,delay);
      }
    });
    if(!broadcast){note(440,.48,.04,4.87);note(440,.48,.04,5.23)}
  }
  return {unlock,tune,note,step,ring,play,hide(){ac?.suspend().catch(()=>{})},
    show(){ac?.resume().catch(()=>{})},dispose(){ac?.close().catch(()=>{});ac=null}};
}

const markup=`<style>
#aftertime[open]{
  --side:max(22px,3.8vw,env(safe-area-inset-left),env(safe-area-inset-right));
  --top:max(15px,3.6vh,env(safe-area-inset-top));--foot:max(22px,4.5vh,env(safe-area-inset-bottom));
  position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;overflow:hidden;
  margin:0;padding:0;border:0;background:#0d1323;color:#fafbff;touch-action:none;user-select:none;
  font:500 clamp(15px,1.23vw,19px)/1.35 Onest,Arial,sans-serif;
  text-shadow:0 1px 5px #030816,0 1px 14px #000b}
#aftertime canvas{position:static;display:block;width:100%;height:100%;touch-action:none;cursor:grab}
#aftertime canvas:active{cursor:grabbing}
#aftertime:before,#aftertime:after{content:"";position:absolute;inset:0;pointer-events:none}
#aftertime:before{background:radial-gradient(ellipse at 50% 46%,transparent 42%,#04123012 70%,#05071f55),
 linear-gradient(#06091b94,transparent 23%,transparent 70%,#030714bf)}
#aftertime:after{background:#050916;opacity:var(--shade,0)}
#aftertime [hidden]{display:none!important}
#aftertime button{pointer-events:auto;font:inherit;color:inherit;text-shadow:inherit;
  min-height:44px;min-width:44px;cursor:pointer;background:none;padding:0;border:none;
  box-shadow:none;border-radius:0;touch-action:none;margin:0}
#aftertime button:hover,#aftertime button:focus-visible{color:#ffe0a2;filter:none}
#aftertime button:focus-visible{outline:2px solid #fff9da;outline-offset:3px}
#aftertime header,#aftertime footer{position:absolute;display:flex;justify-content:space-between;
  align-items:flex-start;left:var(--side);right:var(--side);gap:22px;pointer-events:none}
#aftertime header{top:var(--top)}
#aftertime .mPlace{display:block;color:#ffddac;font-size:.72em;letter-spacing:.18em;
  text-transform:uppercase;margin-bottom:.42em}
#aftertime .mGoal{font-size:1.04em;text-wrap:balance;max-width:29em}
#aftertime .mClose{white-space:nowrap;align-self:flex-start;margin-top:-9px}
#aftertime footer{bottom:var(--foot);align-items:end}
#aftertime .mKeys{padding-bottom:.55em;font-size:.91em}
#aftertime .mPad{width:114px;height:114px;position:relative;border-radius:50%;
  border:1px solid #fffa;pointer-events:auto;touch-action:none;background:#05091520}
#aftertime .mPad b{position:absolute;inset:32%;border-radius:50%;background:#fffaddbf;pointer-events:none}
#aftertime .mCaption,#aftertime .mActions{position:absolute;left:50%;transform:translateX(-50%);
  display:flex;flex-direction:column;align-items:center;text-align:center;pointer-events:none;
  width:min(94%,39em);text-wrap:balance}
#aftertime .mCaption{bottom:16%;font-size:1.16em;font-weight:550;white-space:pre-line;
  text-shadow:0 1px 3px #010716,0 1px 8px #010716,0 0 23px #010716}
#aftertime .mActions{bottom:16%;gap:12px}
#aftertime .mActions button{font-weight:620;font-size:1.14em;border-bottom:2px solid #ffdfab;
  padding:.25em .36em;line-height:1.32}
#aftertime .mActions button+button{font-size:1em;border-color:#cce6ff}
#aftertime .mAim{position:absolute;pointer-events:none;width:12px;height:12px;transform:translate(-50%,-50%) rotate(45deg);
  border:2px solid #ffe4ab;box-shadow:0 0 5px #1a0804,0 0 10px #f4bf57ad}
#aftertime .mPoint{display:inline-block;width:14px;height:14px;background:#ffdd98;margin:0 10px 0 0;
  clip-path:polygon(50% 0,95% 90%,50% 68%,5% 90%)}
@media(pointer:coarse),(max-width:700px){
 #aftertime .mCaption,#aftertime .mActions{bottom:max(21%,calc(var(--foot) + 124px))}
 #aftertime header{gap:12px}#aftertime .mGoal{font-size:.96em}
}
@media(max-height:475px){
 #aftertime .mCaption,#aftertime .mActions{bottom:14%;left:50%;width:48%;font-size:.94em;gap:4px}
 #aftertime .mPad{width:94px;height:94px}#aftertime .mKeys{display:none}
}
</style>
<header><div role="status"><span class="mPlace"></span><div class="mGoal"></div></div>
<button class="mClose">Прервать</button></header>
<span class="mAim" hidden></span>
<div class="mCaption" role="status"></div>
<div class="mActions" hidden><button class="mAct"></button><button class="mReply" hidden></button></div>
<footer><div class="mPad" hidden><b></b></div><div class="mKeys">WASD · Идти　 Мышь · Обзор</div>
<button class="mLook"><span class="mPoint"></span>К цели</button></footer>`;

const chapters=[
  ['Ночная смена','Ответь на звонок','Пройди к двери архива','Снять трубку','Открыть архив'],
  ['Затопленный архив','Найди конверт за 31 декабря','Следуй за листами к галерее','Взять кассету','Войти в галерею'],
  ['Галерея «Север»','Отнеси кассету к стойке информации','Обойди стойку и иди к выходу','Включить по громкой связи','Вернуться из галереи']
];
const bookmark='iskra.minute.v1';
function resume(){
  try{return [1,2].find(i=>String(i)===localStorage.getItem(bookmark))||0}catch{return 0}
}
function save(index){
  try{if(index)localStorage.setItem(bookmark,String(index));else localStorage.removeItem(bookmark)}catch{}
}

function open({done,reduce=false,sound,shared}){
  const T=window.iskraInteriorKit.T,{atan2,sin,cos,hypot,min,max,exp,abs}=Math;
  const touch=!!navigator.maxTouchPoints||matchMedia('(pointer:coarse)').matches;
  const renderer=shared||new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  const canvas=renderer.domElement,host=canvas.parentElement;
  const camera=new T.PerspectiveCamera(68,1, .045,165),screen=new T.Vector3(),p={x:0,z:0};
  const root=document.createElement('dialog');
  root.id='aftertime';root.setAttribute('aria-label','Потерянная минута');root.innerHTML=markup;
  const el=s=>root.querySelector('.m'+s),button=el('Act'),reply=el('Reply'),actions=el('Actions'),
    aim=el('Aim'),goal=el('Goal'),caption=el('Caption'),look=el('Look'),pad=el('Pad'),back=el('Close');
  const held=new Set(),events=new AbortController(),audio=soundtrack(sound);
  const on=(target,name,fn)=>target.addEventListener(name,fn,{capture:true,signal:events.signal});
  const keyHint=key=>touch?'':' · '+key;
  const clamp=(n,lo,hi)=>max(lo,min(hi,n));
  pad.hidden=!touch;el('Keys').hidden=touch;
  look.append(keyHint('F'));back.append(keyHint('Esc'));
  reply.textContent='Передать только в ночную смену'+keyHint('R');
  let scene,world,room,stage,frame,last=0,t=0,yaw=0,pitch=0,steps=0,pace=0;
  let stick=null,drag=null,ax=0,ay=0,aiming=false,closed=false,transition=0,fade=0;
  let speech=[],until=0,nextRing=0,choice=false,angle=null,seenLoop=false;
  function reset(){
    held.clear();drag=stick=null;ax=ay=0;pad.firstChild.style.transform='';aiming=false;last=0;
  }
  function release(){
    world?.dispose?.();
    const resources=new Set();
    scene?.traverse(o=>{
      if(o.isInstancedMesh)resources.add(o);
      if(o.geometry)resources.add(o.geometry);
      for(const m of [].concat(o.material||[])){
        if(resources.has(m))continue;
        resources.add(m);
        for(const v of Object.values(m))if(v?.isTexture)resources.add(v);
        for(const u of Object.values(m.uniforms||{}))if(u.value?.isTexture)resources.add(u.value);
      }
    });
    resources.forEach(v=>v.dispose());world=scene=null;
    renderer.renderLists.dispose();
  }
  function close(won=false){
    if(closed)return;
    closed=true;events.abort();cancelAnimationFrame(frame);audio.dispose();release();
    if(host)host.prepend(canvas);
    else{renderer.dispose();renderer.forceContextLoss()}
    root.close();root.remove();
    if(won)save(0);
    done(won,choice);
  }
  function fit(){
    const w=root.clientWidth,h=root.clientHeight;
    if(!w||!h)return;
    renderer.setPixelRatio(min(devicePixelRatio,touch?1.55:1.75,Math.sqrt(1880000/(w*h))));
    renderer.setSize(w,h,false);camera.aspect=w/h;
    camera.fov=clamp(74+19*(1-camera.aspect),65,87);camera.updateProjectionMatrix();
  }
  function say(...lines){
    speech=lines;until=t;subtitle();
  }
  function subtitle(){
    if(t<until)return;
    const [line='',seconds=0]=speech.shift()||[];
    caption.textContent=line;until=t+seconds;
  }
  function enter(index){
    reset();release();room=index;stage=0;t=steps=pace=pitch=yaw=0;choice=seenLoop=false;angle=null;
    scene=new T.Scene();
    world=[midnightOffice,midnightArchive,midnightMall][index]({T,scene,camera,renderer,reduce,touch});
    [p.x,p.z]=world.spawn;
    root.dataset.room=['office','archive','mall'][room];root.dataset.stage=0;
    el('Place').textContent=chapters[room][0];goal.textContent=chapters[room][1];
    actions.hidden=aim.hidden=true;look.hidden=false;
    audio.tune(room);nextRing=.4;save(room);say();
    if(index===2)say(['На кассете написано «Тем, кто встречает Новый год на работе».',4]);
    fade=reduce?0:1;transition=0;
  }
  const along=([x,,z])=>hypot(x-p.x,z-p.z);
  function near(){
    if(along(world.targets[stage])<1.95)return stage?'door':'item';
    if(room===1&&!stage){
      if(along(world.extras[0])<1.95)return 'early';
      if(along(world.extras[1])<1.95)return 'late';
    }
    return '';
  }
  function interact(privateLine=false){
    if(transition||closed)return;
    const kind=near();
    if(!kind||privateLine&&!(kind==='item'&&room===2))return;
    if(kind==='door'){
      reset();transition=1;actions.hidden=aim.hidden=look.hidden=true;
      audio.note(165,.69,.08,0,52);audio.note(980,.54,.028,.12);
      return;
    }
    if(kind!=='item'){
      audio.note(322,.19,.04,0,185);
      say([kind==='early'?'30 декабря. «Проверка связи. Раз, раз…»':'1 января. Пустая плёнка. Завтра ещё не наступило.',2.6]);
      return;
    }
    reset();stage=1;root.dataset.stage=1;actions.hidden=aim.hidden=true;
    goal.textContent=chapters[room][2];
    audio.note(540,.11,.06,0,130);
    if(room===0){
      audio.note(440,.3,.03,.24);
      say(['«Алло, это ночная смена. У нас опять 23:59.»',2.55],
        ['«Опять оборвалось. В архиве есть копия за 31 декабря…»',4.5]);
    }else if(room===1){
      audio.note(392,1,.065,.16);audio.note(493.88,.8,.046,.53);
      say(['«С Новым го…»\nЛента цела. Нужен проигрыватель в галерее.',4.6]);
    }else{
      choice=privateLine;
      // The clock is directly behind the desk. Reframe it for the first chime.
      angle=[atan2(-p.x,p.z+19.5),.145];aiming=true;
      audio.play(!choice);
      el('Place').textContent='1 января  ·  00:00';
      if(choice)say(['В трубке тихо щёлкает реле. Музыку слышит только ночная смена.',4.2],
        ['«С Новым годом! А мы думали, вы про нас забыли. Спасибо, что остался на линии.»',5]);
      else say(['«С Новым годом, друзья! И особенно тех, кто сегодня на смене!»',4.4],
        ['Впервые за всю ночь из динамиков доносятся аплодисменты.',4.6]);
    }
  }
  function bearing(){
    let [x,y,z]=world.targets[stage];
    if(room===2&&stage&&p.z>-13.74&&abs(p.x)<2.55){
      x=p.x<0?-3.2:3.2;y=1.5;z=-10;
    }else if(room===2&&stage&&p.z>-14.5){
      z=-16;x=Math.sign(p.x)*3.2;
    }
    return [atan2(x-p.x,p.z-z),atan2(y-1.57,max(1,hypot(x-p.x,z-p.z)))];
  }
  function face(dt){
    const [a,b]=angle||bearing(),d=atan2(sin(a-yaw),cos(a-yaw));
    if(reduce){yaw=a;pitch=b}
    else{yaw+=clamp(d,-dt*4,dt*4);pitch+=(b-pitch)*(1-exp(-9*dt))}
    if(reduce||abs(d)<.005&&abs(b-pitch)<.008){aiming=false;angle=null}
  }
  function guide(){
    if(transition)return;
    aiming=true;angle=null;
    if(reduce)face(0);
  }
  function hud(){
    const kind=near(),[x,y,z]=world.targets[stage];
    if(t>=until&&caption.textContent)subtitle();
    el('Keys').hidden=touch||t>6;
    actions.hidden=!kind;
    if(kind){
      const label=kind==='early'?'Открыть · 30.12':kind==='late'?'Открыть · 01.01':chapters[room][3+stage];
      const text=label+keyHint('E');
      if(button.textContent!==text)button.textContent=text;
      reply.hidden=room!==2||!!stage;
    }
    if((kind==='early'||kind==='late')&&caption.textContent)actions.hidden=true;
    caption.hidden=!actions.hidden;
    el('Point').style.transform='rotate('+(bearing()[0]-yaw)+'rad)';
    screen.set(x,y+.24,z).project(camera);
    aim.hidden=!!kind||abs(screen.x)>.92||abs(screen.y)>.71||abs(screen.z)>1||
      room===1&&!stage&&along(world.targets[stage])>4;
    if(!aim.hidden){aim.style.left=(50+50*screen.x)+'%';aim.style.top=(50-50*screen.y)+'%'}
  }
  function walk(dt){
    t+=dt;
    const key=(a,b)=>Number(held.has(a)||held.has(b));
    const turn=key('ArrowRight')-key('ArrowLeft');
    if(turn){yaw+=2.2*dt*turn;aiming=false}
    if(aiming)face(dt);
    const f=key('KeyW','ArrowUp')-key('KeyS','ArrowDown')+ay,r=key('KeyD')-key('KeyA')+ax;
    const v=(room===1?2.45:3.65)*dt/max(1,hypot(f,r)),x=p.x,z=p.z;
    world.move(p,v*(f*sin(yaw)+r*cos(yaw)),v*(r*sin(yaw)-f*cos(yaw)),stage);
    const distance=hypot(p.x-x,p.z-z),stride=room===1?1.05:1.42;
    if(room===0&&!stage){
      if(distance>5&&!seenLoop){seenLoop=true;say(['Тот же стол. Тот же звонок.',3])}
      if(t>=nextRing){audio.ring(1/(1+along(world.targets[0])*.13));nextRing=t+2.9}
    }
    if(Math.floor((steps+distance)/stride)>Math.floor(steps/stride))audio.step(room===1);
    steps+=min(distance,.45);pace+=((distance>.001?1:0)-pace)*(1-exp(-12*dt));
    const sway=reduce?0:pace;
    camera.position.set(p.x,1.57+.026*sway*sin(steps*4.4),p.z);
    camera.rotation.set(pitch,-yaw,sway*.007*sin(steps*2.2),'YXZ');
    camera.updateMatrixWorld();hud();
  }
  function loop(now){
    const dt=last?min(.095,(now-last)/1000):0;last=now;
    if(transition){
      fade=reduce?1:min(1,fade+dt*2.35);
      if(fade>=1){
        if(room===2)return close(true);
        enter(room+1);
      }
    }else fade=max(0,fade-dt*1.72);
    root.style.setProperty('--shade',fade);
    if(!transition)walk(dt);
    world.update(dt,t,stage,p,choice);
    renderer.render(scene,camera);
    frame=requestAnimationFrame(loop);
  }

on(window,'keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.code==='Tab')return;
    e.stopImmediatePropagation();audio.unlock();
    if(e.code==='Enter'&&e.target.tagName==='BUTTON')return;
    e.preventDefault();
    if(e.repeat)return;
    if(e.code==='Escape')close();
    else if(e.code==='KeyF'||e.code==='Space')guide();
    else if(e.code==='KeyE'||e.code==='Enter')interact();
    else if(e.code==='KeyR')interact(true);
    else held.add(e.code);
  });
  on(window,'keyup',e=>{e.stopImmediatePropagation();held.delete(e.code)});
  on(window,'resize',fit);
  on(window,'blur',e=>{if(e.target===window)reset()});
  on(document,'visibilitychange',()=>{reset();if(document.hidden)audio.hide();else audio.show()});
  on(root,'cancel',e=>{e.preventDefault();close()});
  on(root,'pointerdown',audio.unlock);
  on(back,'click',()=>close());on(look,'click',guide);
  on(button,'click',()=>interact());on(reply,'click',()=>interact(true));
  on(canvas,'pointerdown',e=>{
    if(drag||transition)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);aiming=false;
  });
  on(canvas,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return;
    yaw+=(e.clientX-drag.x)*4.3/max(360,root.clientWidth);
    pitch=clamp(pitch-(e.clientY-drag.y)*2.1/root.clientHeight,-1.1,1.1);
    drag.x=e.clientX;drag.y=e.clientY;
  });
  on(canvas,'lostpointercapture',e=>{if(e.pointerId===drag?.id)drag=null});
  function slide(e){
    if(e.pointerId!==stick)return;
    const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
    const d=max(36,hypot(x,y));
    ax=x/d;ay=-y/d;pad.firstChild.style.transform='translate('+36*ax+'px,'+-36*ay+'px)';
  }
  on(pad,'pointerdown',e=>{
    if(stick!==null||transition)return;
    stick=e.pointerId;pad.setPointerCapture(stick);slide(e);
  });
  on(pad,'pointermove',slide);
  on(pad,'lostpointercapture',e=>{
    if(e.pointerId===stick){stick=null;ax=ay=0;pad.firstChild.style.transform=''}
  });
  on(canvas,'webglcontextlost',()=>close());
  try{
    root.prepend(canvas);document.body.append(root);root.showModal();root.focus({preventScroll:true});
    fit();enter(resume());frame=requestAnimationFrame(loop);
  }catch(error){
    events.abort();audio.dispose();release();
    if(host)host.prepend(canvas);else{renderer.dispose();renderer.forceContextLoss()}
    root.remove();throw error;
  }
}

function midnightOffice({T,scene,reduce,touch}) {
  // A 24 m bay repeats ahead and behind. Picking up the phone fixes its far end in place.
  const {PI,sin,cos,min,max,abs}=Math;
  const phase={value:0},ring={value:1},now={value:0};
  let seed=90382;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const bay=new T.Group(),exit=new T.Group(),batches=new Map(),tmp=new T.Object3D();
  const cube=new T.BoxGeometry(),round=new T.RoundedBoxGeometry(1,1,1,1,.14);
  const drum=new T.CylinderGeometry(.5,.5,1,16),sheet=new T.PlaneGeometry();
  scene.background=new T.Color(0x212944);
  const vertexShader=`
    uniform float phase,now;
    varying vec3 vWorld,vNorm,vColor;
    varying vec2 vUV;
    void main() {
      mat4 m=modelMatrix*instanceMatrix;
      vec4 world=m*vec4(position,1.);
      #ifdef SNOW
        float t=now*(.55+instanceColor.r*.45);
        world.y+=mod(m[3].y-t+8.,8.)-m[3].y;
        world.z+=.48*sin(t+m[3].x);
      #elif defined(RECEIVER)
        float weight=instanceMatrix[0].x>.02 ? 1. : clamp((m[3].y-.816)/.145,0.,1.);
        world.y+=weight*phase*.15;
        world.x+=weight*phase*.046;
      #endif
      vWorld=world.xyz; vUV=uv;
      vNorm=normalize(mat3(m)*normal);
      vColor=instanceColor;
      gl_Position=projectionMatrix*viewMatrix*world;
    }`;
  function surface(kind,tex=null,transparent=false){
    return new T.ShaderMaterial({
      uniforms:{phase,ring,now,tex:{value:tex}},vertexShader,
      defines:{[kind]:1},transparent,depthWrite:!transparent,
      fragmentShader:`
      uniform float phase,ring,now;
      uniform sampler2D tex;
      varying vec3 vWorld,vNorm,vColor;
      varying vec2 vUV;
      float hash(vec2 p){
        vec3 p3=fract(vec3(p.xyx)*.1031);
        p3+=dot(p3,p3.yzx+33.33);
        return fract((p3.x+p3.y)*p3.z);
      }
      float spot(vec3 p) {return 1./(1.+dot(p,p));}
      void main(){
        vec3 p=vWorld;
        vec3 view=cameraPosition-p;
        float x=p.x,y=p.y,z=mod(p.z+18.,24.)-18.;
        vec3 n=normalize(vNorm),base=vColor;
        float fog=smoothstep(3.,34.,abs(view.z));
        float aisle=abs(x);
        float lampZ=mod(z+3.,6.)-3.;
        float cold=smoothstep(-1.,1.,dot(n,normalize(vec3(-1.,.53,.1))));
        float handset=spot((vec3(x,y,z)-vec3(-1.22,1.,-6.3))*vec3(3.,3.,3.));
        float lamp=spot(vec3((x+1.79)*1.25,(y-1.42)*1.53,(z+6.46)*1.37));
        float desk=spot(vec3((aisle-2.42)*1.3,(y-1.38)*1.8,lampZ));
        float light=spot(vec3(x*.85,(y-3.)*.86,lampZ*.66));
        float archive=phase*spot(vec3(x*.65,y-.9,(p.z+18.45)*.43));
        vec3 gold=vec3(1.,.54,.23);
        vec3 outColor;
        float alpha=1.;
        #ifdef SNOW
          outColor=base*vec3(.76,.87,1.);
        #elif defined(CITY)
          vec2 uv=vec2(dot(p.xz,abs(n.zx)),y)*vec2(1.13,.53);
          vec2 block=floor(uv);
          float r=hash(block+base.rb*10.);
          float windows=step(.27,fract(uv.x))*step(.52,fract(uv.y))*(.55+.45*step(.06,fract(uv.x*2.)));
          vec3 b=base*(.3+.44*abs(n.x))*(1.+.4*hash(floor(uv*.2)));
          outColor=b+windows*mix(vec3(.48,.66,1.),vec3(1.,.62,.28),step(.74,r))*step(.52,r)*r*.77;
          fog=.58*smoothstep(7.,44.,length(view.xz));
        #elif defined(EMIT)
          outColor=base;
        #elif defined(LED)
          outColor=base*(.23+.82*ring);
        #elif defined(SCREEN)
          vec3 normalScreen=texture2D(tex,vec2(vUV.x,vUV.y*.5+.5)).rgb;
          vec3 switched=texture2D(tex,vec2(vUV.x,vUV.y*.5)).rgb;
          outColor=mix(normalScreen,switched,phase)*base;
        #elif defined(HALO)
          float r=length(vUV*2.-1.);
          alpha=pow(max(0.,1.-r),3.)*(1.-fog)*.67;
          outColor=base;
        #else
          float beams=.73+.27*smoothstep(-.4,.4,cos(3.14159*(p.z-.55*x)));
          vec3 fill=vec3(.16,.18,.27)+vec3(.35,.47,.86)*cold*beams*(1.-smoothstep(-5.,3.,x));
          fill+=vec3(.18,.32,.6)*desk;
          fill+=gold*(lamp*1.6+handset*ring*.9);
          fill+=vec3(.35,.46,.74)*light*(.32+.68*max(0.,n.y));
          fill+=vec3(1.,.69,.42)*archive*2.;
          vec3 h=normalize(normalize(view)+normalize(vec3(-1.,.5,.4)));
          float spec=pow(max(dot(n,h),0.),15.);
          outColor=base*fill*(.74+.26*n.y)+vec3(.13,.21,.35)*spec;
          #ifdef FLOOR
            vec2 uv=vec2(x,z)*1.65;
            float weave=hash(floor(uv*109.));
            float tiles=hash(floor(uv));
            float seam=min(fract(uv.x),fract(uv.y));
            float ao=1.-.72*smoothstep(1.,1.95,aisle)*(1.-smoothstep(.85,2.,abs(lampZ)));
            ao*=1.-.67*smoothstep(3.9,5.25,aisle);
            vec2 seat=vec2(abs(aisle-2.85)-.79,lampZ-1.16);
            ao*=1.-.83*exp(-dot(seat,seat)*4.);
            ao*=1.-.72*exp(-abs(abs(aisle-2.85)-1.52)*12.-max(abs(lampZ)-.56,0.)*12.);
            outColor*=ao*(.73+.16*tiles+.18*weave)*(.82+.18*smoothstep(0.,.019,seam));
            outColor+=vec3(.037,.062,.1)*beams*(1.-smoothstep(-2.,1.8,x));
            outColor+=archive*vec3(1.,.72,.47)*.50;
          #endif
          #ifdef TABLE
            vec2 uv=vec2(abs(aisle-2.85)-.79,lampZ);
            vec2 screen=uv+vec2(0.,.26),keyboard=uv-vec2(0.,.29);
            float ao=1.-.8*exp(-dot(screen,screen)*16.);
            ao*=1.-.72*exp(-max(abs(keyboard.x)-.185,0.)*23.-max(abs(keyboard.y)-.07,0.)*29.);
            ao*=1.-.94*exp(-abs(x+1.26)*7.-abs(z+6.3)*8.);
            ao*=1.-.92*exp(-abs(x+1.66)*5.-abs(z+5.95)*6.);
            outColor*=ao*(.93+.07*hash(floor(vec2(x*13.,z*517.))));
          #endif
          #ifdef CEILING
            outColor+=vec3(.12,.19,.3)*exp(-abs(aisle-.91)*2.6-max(abs(lampZ)-2.,0.)*3.);
            vec2 coord=fract(p.xz*1.666667);
            float seam=min(coord.x,coord.y);
            outColor*=.55+.45*smoothstep(0.,.022,seam);
          #endif
        #endif
        vec3 mist=mix(vec3(.11,.145,.25),vec3(.13,.16,.27),clamp(y*.35,0.,1.));
        gl_FragColor=vec4(mix(outColor,mist,fog),alpha);
      }`
    });
  }
  const solid=surface('SOLID'),glow=surface('EMIT'),halo=surface('HALO',null,true),led=surface('LED');
  function add(g,m,c,x,y,z,w,h,d,ry=0,rx=0,rz=0,parent=bay){
    let b=batches.get(parent);
    if(!b)batches.set(parent,b=new Map());
    const key=g.id+':'+m.id;
    if(!b.has(key))b.set(key,{g,m,parts:[]});
    tmp.position.set(x,y,z); tmp.rotation.set(rx,ry,rz,'YXZ');
    tmp.scale.set(w,h,d);tmp.updateMatrix();
    b.get(key).parts.push([tmp.matrix.clone(),new T.Color().setRGB((c>>16)/255,((c>>8)&255)/255,(c&255)/255)]);
  }
  const box=(c,...a)=>add(cube,solid,c,...a),east=(...a)=>add(cube,glow,...a);
  const charcoal=0x323441,steel=0x777e8e,ivory=0xe6ded6,amber=0xffdb94;
  function plaque(w,h,text,other,fg,bg){
    const c=document.createElement('canvas');
    c.width=w;c.height=h*2;
    const ctx=c.getContext('2d');
    for(let i=0;i<2;i++){
      ctx.fillStyle=i&&other?'#ffde99':bg;
      ctx.fillRect(0,i*h,w,h);
      ctx.fillStyle=i&&other?'#221837':fg;
      ctx.font='600 '+Math.round(.62*h)+'px Consolas, monospace';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText(i&&other?other:text,w*.5,h*(i+.54),w*.9);
    }
    const tex=new T.CanvasTexture(c);
    tex.anisotropy=4;
    return surface('SCREEN',tex);
  }
  const time=plaque(512,162,'23:59','','#ffd084','#19131f');
  const monitor=plaque(400,224,'23:59','АРХИВ ↑','#c0d8ff','#1a2e57');
  const doorTag=plaque(512,116,'АРХИВ','','#fff0c4','#382322');
  // Carpet, acoustic ceiling, glass curtain wall and mullions.
  add(cube,surface('FLOOR'),0x8e8495,0,-.06,-6,10.6,.12,24);
  add(cube,surface('CEILING'),ivory,0,3.54,-6,10.6,.1,24);
  for(const s of [-1,1]){
    box(charcoal,5.18*s,.17,-6,.24,.34,24);
    box(charcoal,5.18*s,3.3,-6,.28,.4,24);
    box(steel,5.18*s,2.61,-6,.15,.046,24);
    box(steel,5.18*s,.76,-6,.15,.058,24);
    for(let z=-18;z<6;z+=2)box(charcoal,5.18*s,1.73,z,.18,3.45,.086);
    box(charcoal,1.18*s,3.44,-6,.063,.12,24);
    box(steel,1.35*s,3.44,-6,.029,.12,24);
  }
  const city=surface('CITY'),snow=surface('SNOW');
  for(let i=0;i<(touch?120:360);i++){
    const r=.009+.022*random();
    add(cube,snow,random()<.62?0x77809a:0xb8c9ef,(i%2?1:-1)*(5.75+random()*5),random()*8-2,random()*24-18,r,r,r);
  }
  for(const side of [-1,1])for(let row=0;row<3;row++){
    for(let b=0;b<=row;b++){
      const n=row+1,z=24*(b+.5)/n-18;
      const roof=-4+random()*12+row*4;
      const x=side*(16+row*9);
      const w=4+3*random(),depth=(24/n)*(.31+random()*.43);
      add(cube,city,[0x1e2740,0x273150,0x2d3f72][row],x,roof-19,z,w,38,depth);
      box(steel,x,roof+.23,z,w*.55,.46,depth*.7);
      box(steel,x,roof+1.7,z,.08,3.4,.08);
      east(0xff5d4b,x,roof+3.44,z,.105,.094,.105);
    }
  }
  for(let z=-18;z<6;z+=6){
    box(steel,0,3.04,z+2,1.04,.44,.17);
    add(sheet,time,0xffffff,0,3.04,z+2.088,.98,.372,1);
    add(sheet,time,0xffffff,0,3.04,z+1.912,.98,.372,1,PI);
    for(const s of [-1,1]){
      box(charcoal,s*.36,3.38,z+2,.022,.32,.024);
      box(steel,s*.91,3.25,z,.098,.118,4.35);
      east(0xb9d7ff,s*.91,3.186,z,.077,.016,4.3);
      for(const q of [-1,1])box(charcoal,s*.91,3.36,z+q*1.76,.023,.24,.023);
    }
  }
  const table=surface('TABLE'),receiver=surface('RECEIVER');
  // Islands of desks. The centre aisle and both window walks connect across the bays.
  for(let z=-18;z<6;z+=6)for(const s of [-1,1]){
    const x=s*2.85;
    add(cube,table,0xc29d76,x,.77,z,3.54,.069,1.26);
    box(charcoal,x,.706,z,3.48,.06,1.2);
    box(0x505369,x,.99,z-.55,3.47,.45,.07);
    for(const dir of [-1,1]){
      const x1=x+dir*1.52;
      box(steel,x1,.35,z,.084,.7,1.07);
      box(charcoal,x1,.04,z,.11,.08,1.19);
      const xx=x+dir*.79;
      box(charcoal,xx,.8225,z-.27,.34,.036,.25);
      box(steel,xx,.98,z-.32,.084,.32,.068);
      add(round,solid,0x151723,xx,1.21,z-.282,.685,.416,.069);
      add(sheet,monitor,z===-6&&s<0?0xcccccc:0x828297,xx,1.21,z-.245,.632,.355,1);
      box(0x383c46,xx,.816,z+.29,.45,.023,.163);
      for(let j=0;j<5;j++)box(steel,xx,.833,z+.229+j*.029,.41,.011,.021);
      add(round,solid,steel,xx+.332,.8265,z+.27,.06,.044,.11);
      // Swivel chair.
      const chair=z+1.15;
      add(drum,solid,charcoal,xx,.28,chair,.074,.45,.074);
      for(let a=0;a<5;a++){
        let angle=PI*.4*a;
        box(charcoal,xx+sin(angle)*.16,.098,chair+cos(angle)*.16,.04,.055,.32,angle);
        add(drum,solid,charcoal,xx+sin(angle)*.3,.047,chair+cos(angle)*.3,.095,.052,.095,angle,0,PI/2);
      }
      add(round,solid,0x524e69,xx,.49,chair,.53,.106,.51);
      add(round,solid,0x51536d,xx,.8,chair+.254,.5,.61,.087,0,.112);
      box(charcoal,xx,.69,chair+.31,.097,.56,.05,0,.112);
      for(const q of [-1,1]){
        box(charcoal,xx+.28*q,.576,chair,.045,.22,.059);
        add(round,solid,charcoal,xx+.28*q,.7,chair,.082,.046,.255);
      }
    }
    for(let i=0;i<4;i++)box(ivory,x,.8045+(i+.5)*.004,z+.11,.23,.004,.32,random()*.59);
    add(drum,solid,0xa9a3a2,x,.8635,z-.233,.095,.118,.095);
    add(drum,solid,0x49332b,x,.9225,z-.233,.084,.003,.084);
    const pillar=z+3.3;
    box(0xada7a4,s*4.78,1.75,pillar,.87,3.5,.71);
    for(let j=-4;j<=4;j++)box(0x856e67,s*4.296,1.75,pillar+j*.078,.095,3.5,.047);
    box(steel,s*4.28,.3,pillar,.09,.43,.72);
    east(0xecbd8a,s*4.23,.54,pillar,.025,.02,.71);
  }
  // Old red desk phone, receiver, lit keypad, braided cord and a spun brass lamp.
  const red=0x9b2c19;
  add(round,solid,red,-1.26,.858,-6.3,.297,.12,.258,0,.14);
  add(round,receiver,red,-1.26,.981,-6.389,.363,.067,.067);
  for(const s of [-1,1]){
    add(round,receiver,red,-1.26+s*.124,.954,-6.39,.088,.092,.096);
    add(drum,receiver,charcoal,-1.26+s*.124,.914,-6.39,.084,.022,.084);
  }
  for(let r=0;r<4;r++)for(let j=-1;j<2;j++)
    add(cube,led,amber,-1.26+j*.046,.933-r*.004,-6.307+r*.032,.032,.014,.021,0,.14);
  add(cube,led,0xff6532,-1.169,.923,-6.242,.026,.021,.077,0,.14);
  for(let j=0;j<68;j++){
    const angle=j*.072;
    add(drum,receiver,charcoal,-1.422-.138*sin(angle),.816+max(0.,.145-j*.009),-6.397+.115*(1-cos(angle)),.016,.031,.016);
  }
  // Keep the entire shade clear of the monitor and its base clear of the phone cord.
  const lampX=-1.66,lampZ=-5.95;
  add(drum,solid,steel,lampX,.8285,lampZ,.24,.048,.24);
  add(drum,solid,steel,lampX,1.096,lampZ,.025,.56,.025);
  const shade=new T.CylinderGeometry(.11,.232,.207,32);
  add(shade,solid,0xcc8742,lampX,1.39,lampZ,1,1,1);
  add(drum,glow,0xffedb5,lampX,1.282,lampZ,.463,.024,.463);
  add(sheet,halo,0xffce81,lampX,1.27,lampZ+.263,1.13,.97,1);
  add(sheet,halo,0xff6611,-1.26,.932,-6.163,.58,.52,1);
  // A corridor of light replaces the next aisle after the call.
  add(cube,solid,0xb3a99b,0,1.75,-18.68,10.6,3.5,.14,0,0,0,exit);
  for(const s of [-1,1]){
    add(cube,solid,steel,s*.962,1.34,-18.47,.15,2.68,.36,0,0,0,exit);
    add(cube,glow,amber,s*.864,1.29,-18.425,.04,2.58,.075,0,0,0,exit);
  }
  add(cube,solid,charcoal,0,2.632,-18.444,2.12,.166,.39,0,0,0,exit);
  add(cube,glow,0xfff1cc,0,1.289,-18.562,1.74,2.578,.074,0,0,0,exit);
  add(sheet,doorTag,0xffffff,0,2.951,-18.218,1.62,.39,1,0,0,0,exit);
  add(sheet,halo,0xffdc92,0,1.24,-18.196,6.21,4.87,1,0,0,0,exit);
  add(cube,solid,steel,0,1.76,9,10.6,3.54,.21,0,0,0,exit);
  add(sheet,time,0xffffff,0,1.79,8.85,3.57,1.13,1,PI,0,0,exit);
  for(const [parent,group] of batches)for(const {g,m,parts} of group.values()){
    const mesh=new T.InstancedMesh(g,m,parts.length);
    parts.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)});
    parent.add(mesh);
  }
  scene.add(bay,exit);
  const repeats=[];
  for(const z of [-48,-24,24,48]){
    const repeat=bay.clone();repeat.position.z=z;scene.add(repeat);repeats.push(repeat);
  }
  const inside=(x,z)=>{
    const aisle=abs(x),dz=z-6*Math.round(z/6);
    return aisle<4.8&&!(aisle>.84&&dz>-.9&&dz<1.78)&&!(aisle>4&&abs(dz) >2.05);
  };
  return {
    spawn:[0,0],targets:[[-1.22,.91,-6.3],[0,1.42,-18.45]],
    move(p,dx,dz,stage){
      if(inside(p.x+dx,p.z))p.x+=dx;
      let z=p.z+dz;
      if(stage)z=max(-18.1,min(8.52,z));
      else if(z < -18)z+=24;
      else if(z>6)z-=24;
      if(inside(p.x,z))p.z=z;
    },
    update(dt,t,stage,p){
      now.value=reduce ? 0 : t;
      ring.value=stage ? 0 : reduce ? .65 : .47+.53*sin(t*8);
      phase.value=stage?min(1,phase.value+(reduce?1:dt*1.97)):0;
      exit.visible=Boolean(stage);
      for(const row of repeats)row.visible=stage ? abs(row.position.z)===24 : abs(row.position.z-6-p.z)<49;
    },
    dispose(){
      for(const m of [monitor,time,doorTag])m.uniforms.tex.value.dispose();
    }
  };
}

// The last shift. Flat files on the lower shelves are below the waterline.
function midnightArchive({T,scene,camera,renderer,reduce,touch}){
  const {PI,abs,sin,cos,min,max,hypot}=Math;
  const fog=0x456682,half=12.4,back=-24.25,wall=3.45;
  scene.background=new T.Color(fog);
  scene.fog=new T.Fog(fog,3,33);
  const blocks=[],bodies=[],ticks={value:0},open={value:0},gold=0xc28b52,oak=0x745143,iron=0x453e40,black=0x251d1f;
  let seed=9421;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function paint(w,h,draw){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    draw(c.getContext('2d'),w,h);
    const tex=new T.CanvasTexture(c);tex.colorSpace='srgb';tex.anisotropy=4;return tex;
  }
  // Different file sizes, index cards and bound stacks. Vary each shelf along the aisle.
  const spines=paint(1024,1024,(ctx,w,h)=>{
    ctx.fillStyle='#241e22';ctx.fillRect(0,0,w,h);
    for(let i=0;i<8;i++){
      const y=i*128;
      for(let x=0;x<w;){
        const wide=rand()<.16,b=wide?130:15+rand()*22|0,t=wide?84:92+rand()*32|0,k=y+128-t;
        const gradient=ctx.createLinearGradient(x,0,x+b,0);
        const hue=['#d7c097','#eadaab','#ad6c4a','#b8a494','#90a0aa','#b89c65','#977465'][rand()*7|0];
        gradient.addColorStop(0,'#403339');gradient.addColorStop(.075,hue);gradient.addColorStop(.76,hue);gradient.addColorStop(1,'#63544d');
        ctx.fillStyle=gradient;ctx.fillRect(x,k,b-1,t);
        ctx.fillStyle='#fff0c9';ctx.fillRect(x+b*.18,k+18,b*.64,wide?30:37);
        ctx.fillStyle='#645954';ctx.fillRect(x+b*.22,k+24,b*.55,3);
        ctx.fillRect(x+b*.22,k+34,b*.36,2);
        ctx.fillStyle='#36272b';ctx.fillRect(x,k+8,b-1,2);
        ctx.beginPath();ctx.arc(x+b*.5,k+t-19,4,0,PI*2);ctx.fill();
        x+=b;
      }
    }
  });
  const stuff=new T.ShaderMaterial({
    uniforms:{t:ticks,entry:open,files:{value:spines}},
    vertexShader:`
      uniform float entry;
      varying vec3 P,N,tint;
      varying vec2 U;
      varying float kind;
      void main(){
        mat4 pose=instanceMatrix;
        kind=pose[0].w;
        P=(pose*vec4(position,1.)).xyz;
        if(kind>4.5) P.x+=sign(pose[3].x)*entry*1.63;
        N=normalize(mat3(pose)*normal);
        tint=instanceColor;
        U=uv;
        if(kind>1.5&&kind<2.5)U.y=(.015+uv.y*.97+pose[1].w)*.125;
        gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
      }`,
    fragmentShader:`
      uniform float t,entry;
      uniform sampler2D files;
      varying vec3 P,N,tint;
      varying vec2 U;
      varying float kind;
      float sq(float x){return x*x;}
      float sat(float x){return clamp(x,0.,1.);}
      void main(){
        float d=distance(cameraPosition,P);
        vec3 n=normalize(N),v=normalize(cameraPosition-P);
        float lane=abs(P.x);
        float beam=exp(-.10*sq(P.x-.33*(P.y-3.))-.26*sq(mod(P.z+13.8,5.)-2.5));
        float amber=exp(-.66*sq(lane-1.08)-.77*sq(mod(P.z+13.9,5.)-2.5)-.45*sq(P.y-1.9));
        float wet=exp(-max(0.,P.y)*2.1);
        float gain=.26+.74*sat(dot(n,normalize(vec3(-P.x,6.-P.y,1.9))));
        vec3 lit=vec3(.045,.068,.142)+vec3(.27,.53,.88)*gain*(.17+beam);
        lit+=vec3(.31,.53,.88)*exp(-.35*sq(lane-12.4)-.17*sq(P.y-3.));
        lit+=vec3(1.,.51,.18)*amber*3.4;
        lit+=vec3(.86,.43,.12)*exp(-.44*sq(lane-2.6)-.28*sq(P.y-2.6)-.59*sq(mod(P.z+3.3,6.4)-3.2));
        lit+=vec3(1.,.60,.27)*exp(-.36*sq(P.z+24.)-.12*sq(lane))*(.64+2.*entry);
        lit+=vec3(.067,.20,.38)*wet*(.65+.35*sin(16.*P.y+sin(P.x*5.+t)+3.*P.z));
        lit*=.67+.33*smoothstep(0.,2.8,P.y);
        vec3 color=tint*lit;
        vec2 st=mix(P.xz,P.xy,abs(n.z));
        if(abs(n.x)>.5)st=P.zy;
        float grain=sin(323.*st.y+16.*sin(10.5*st.y+sin(2.4*st.x))+13.*sin(22.7*st.y));
        color*=.93+.055*grain+.025*cos(630.*st.y+7.*sin(st.x+4.*st.y));
        if(kind>1.5&&kind<2.5&&abs(n.z)>.98){
          color*=texture2D(files,U).rgb;
          float y=fract(U.y*8.);
          color*=.21+.79*smoothstep(.02,.52,min(y,1.-y)*1.4);
          color*=.67+.33*smoothstep(.0,.08,min(U.x,1.-U.x));
        }
        if((kind>2.5&&kind<3.5)||kind>4.5){
          vec3 r=reflect(-v,n);
          color+=tint*(.055+.16*sq(sin(r.y*6.))+.80*exp(-sq(18.*(r.y-.23)))+.28*exp(-sq(14.*(r.y+.47))));
        }
        float foot=1.-smoothstep(.0,.54,P.y);
        color*=.33+.67*smoothstep(.0,.26,P.y);
        color+=vec3(.043,.144,.24)*foot*(.34+.31*sin(34.*P.y+sin(7.*st.x+1.31*t)+4.*st.x));
        if(lane<1.6&&min(abs(P.z+11.47),min(abs(P.z+16.47),abs(P.z+6.47)))<.34&&P.y<1.01)
          color*=1.-.81*smoothstep(.65,.94,P.y);
        if(kind>.5&&kind<1.5){
          float frost=.81+.07*sin(17.*P.z+sin(31.*P.y))+.08*sin(4.*P.z+cos(P.x*5.));
          color=tint*(P.y>5.9?1.82*frost:lane>11.8?frost*.93:2.35);
        }
        if(kind>3.5&&kind<4.5)color=tint*(.47+entry*2.);
        float mist=1.-exp(-.00234*d*d-.011*d*wet);
        vec3 fog=vec3(.035,.081,.162)+vec3(.1,.15,.19)*beam*wet;
        gl_FragColor=vec4(mix(color,fog,mist),1.);
        #include <colorspace_fragment>
      }`
  });
  function box(x,y,z,w,h,d,c,mat=0,rz=0){
    blocks.push({x,y,z,w,h,d,c,mat,rz});
  }
  function solids(x,z,w,d){bodies.push([x,z,w*.5+.235,d*.5+.235]);}
  function mesh(geo,material,x,y,z,ry=0){
    const o=new T.Mesh(geo,material);o.position.set(x,y,z);o.rotation.y=ry;scene.add(o);return o;
  }
  function card(tex,w,h,x,y,z,ry=0){
    return mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}),x,y,z,ry);
  }
  function label(msg,light=false){
    return paint(512,160,(c,w,h)=>{
      c.fillStyle=light?'#f7dca8':'#2e2322';c.fillRect(0,0,w,h);
      c.strokeStyle=light?'#785735':'#c79558';c.lineWidth=4;c.strokeRect(10,10,w-20,h-20);
      c.fillStyle=light?'#382927':'#f1cb8d';c.font='bold 104px Georgia';
      c.textBaseline='middle';c.textAlign='center';c.fillText(msg,w*.5,h*.54,w-58);
    });
  }
  // Brass railings, vaulted ribs and a strip of milky skylights over the channel.
  box(0,6.62,-10.4,25,.22,28,iron);
  box(0,6.47,-10.4,4,.10,28,0x93d7ff,1);
  for(let i=0;i<=28;i++)box(0,6.36,3.54-i,4,.12,.065,iron);
  for(const s of [-1,1]){
    for(const x of [.48,1.38,1.99])box(s*x,6.38,-10.4,.066,.12,28,iron);
    box(s*2.1,6.2,-10.4,.24,.52,28,iron);
    box(s*half,3.27,-10.4,.2,6.54,28,iron);
    for(let k=0;k<8;k++){
      const z=1.5-k*3.2-(k>3?3.2:0);
      for(const x of [4.23,9.23]){
        const u=x*s;
        solids(u,z,3.56,1.05);
        box(u,2.1,z,3.49,4.2,.06,black);
        for(let i=0;i<8;i++){
          const y=.18+.49*i;
          box(u,y,z,3.54,.06,1.03,oak);
          box(u,y+.245,z,3.42,.43,.865,rand()>.42?0xffe6c6:0xd9bfa6,2);
          // A few bundles sit proud of the row instead of sharing the folder texture.
          if(rand()>.74){
            const dx=(rand()-.5)*2.3,dz=rand()>.5?1:-1;
            for(let f=0;f<3;f++){
              const loc=u+dx+.096*f,depth=.46+.034*rand();
              box(loc,y+.232,z+depth*dz,.093,.37,.09,rand()>.45?0xb89168:0x615450);
              box(loc,y+.282,z+(depth+.052)*dz,.065,.12,.018,0xf5ddb7);
            }
          }
          for(const j of [-1,1])box(u,y,z+j*.52,3.49,.018,.02,gold,3);
        }
        for(const a of [-1,1]){
          box(u+a*1.74,2.12,z,.086,4.24,1.05,oak);
          for(const b of [-1,1])box(u+a*1.75,2.12,z+b*.52,.094,4.24,.08,gold,3);
          box(u+a*1.79,1.55,z,.032,2.88,.8,iron);
          box(u+a*1.81,1.55,z,.026,2.73,.69,oak);
          box(u+a*1.83,1.63,z,.024,.57,.52,black);
          for(let j=0;j<3;j++){
            box(u+a*1.85,1.47+j*.165,z,.05,.14,.5,oak);
            box(u+a*1.89,1.47+j*.165,z,.054,.03,.19,gold,3);
          }
        }
        box(u,4.15,z,3.72,.24,1.18,oak);
        box(u,4.25,z,3.75,.051,1.2,gold,3);
        for(const a of [-1,1])box(u,2.08,z+a*.502,.074,4.12,.071,iron);
      }
      card(label('А'+(k*2+(s>0?2:1))),.64,.20,s*2.38,2.35,z,-s*PI/2);
      if(k%2===0){
        box(s*2.25,2.99,z,.32,.11,.14,iron);
        box(s*2.15,2.77,z,.12,.38,.14,0xffb95a,1);
        for(const y of [2.57,2.94])box(s*2.15,y,z,.22,.07,.22,gold,3);
      }
      // Ribbed girders rise from corbels.
      box(s*3.14,4.91,z,.28,1.63,.33,iron);
      box(s*3.14,4.48,z,.49,.33,.62,oak);
      box(s*3.14,4.69,z,.52,.094,.64,gold,3);
      box(s*2.56,5.51,z,.21,1.83,.29,iron,s*.76);
      box(s*2.56,5.51,z+.15,.032,1.8,.019,gold,3,s*.76);
      box(s*7.35,6.05,z,10.05,.35,.27,iron);
      box(s*12.23,3.29,z, .12,4.28,1.94,0x6ba8cf,1);
      box(s*12.13,3.29,z,.08,4.3,.085,iron);
      for(let i=0;i<5;i++)box(s*12.14,1.19+i*1.05,z,.07,.079,2.08,iron);
    }
  }
  box(0,3.3,wall+.11,25,6.6,.2,oak);
  box(0,3.3,back-.28,25,6.6,.21,iron);
  for(let i=-6;i<=6;i++){
    box(i*2,3.23,wall-.02,.13,6.48,.15,iron);
    box(i*2,3.23,back-.13,.13,6.48,.15,iron);
  }
  box(0,1.69,back-.011,3.05,3.38,.05,0xffebc2,4);
  for(const s of [-1,1]){
    box(s*1.62,1.84,back,.24,3.68,.56,oak);
    box(s*1.55,1.84,back+.29,.054,3.68,.07,gold,3);
    box(s*.75,1.7,back,1.49,3.4,.14,iron,5);
    for(const x of [.061,.73,1.432])box(s*x,1.74,back+.09,.051,3.47,.05,gold,5);
    box(s*.2,1.26,back+.17,.075,.68,.09,gold,5);
    box(s*2.03,1.85,back+.025,.095,3.7,.06,0xffc971,4);
  }
  box(0,3.76,back,3.73,.71,.64,oak);
  card(label('Г А Л Е Р Е Я'),2.35,.61,0,3.76,back+.33);
  // A pair of clocks fixed one minute before midnight, even after the door opens.
  const dial=paint(512,512,c=>{
    c.fillStyle='#372724';c.fillRect(0,0,512,512);
    c.translate(256,256);
    for(const [color,r] of [['#b88c57',255],['#493325',247],['#c49765',222],['#edddb7',213]]){
      c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,2*PI);c.fill();
    }
    c.fillStyle='#462f2c';
    for(let i=0;i<60;i++){
      const wide=i%5===0;
      c.fillRect(wide?-6:-2,-204,wide?12:4,wide?35:13);
      c.rotate(PI/30);
    }
    c.rotate(-PI/30);
    c.fillRect(-6,-173,12,202);
    c.rotate(PI/30-PI/360);c.fillRect(-11,-127,22,148);
    c.beginPath();c.arc(0,0,18,0,2*PI);c.fill();
  });
  for(const [z,angle] of [[back,0],[wall-.19,PI]]){
    box(0,5.13,z,2.1,2.1,.19,oak);
    card(dial,1.9,1.9,0,5.13,z+.101*cos(angle),angle);
  }
  const letter=paint(512,320,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,h);
    g.addColorStop(0,'#ff4322');g.addColorStop(1,'#a30711');c.fillStyle=g;c.fillRect(0,0,w,h);
    for(const y of [0,h]){
      c.beginPath();c.moveTo(0,y);c.lineTo(w*.5,h*.52);c.lineTo(w,y);
      c.lineWidth=7;c.strokeStyle='#7d0f0b';c.stroke();c.fill();
    }
    c.fillStyle='#ffcb7c';c.beginPath();c.arc(w*.5,h*.52,39,0,PI*2);c.fill();
    c.font='44px Georgia';c.fillStyle='#a44924';c.fillText('✦',w*.5-18,h*.52+16);
  });
  const targets=[[-.84,1.29,-11.3],[0,1.45,-24]],extras=[[.84,1.29,-6.3],[.84,1.29,-16.3]];
  let takenLetter;
  for(const [j,[x,y,z]] of [targets[0],...extras].entries()){
    solids(x,z-.17,.97,.66);
    box(x,.49,z-.17,.65,1,.45,oak);
    box(x,.48,z+.065,.56,.81,.04,iron);
    box(x,.99,z-.17,.97,.11,.66,oak);
    box(x,1.057,z-.16,.93,.025,.63,gold,3);
    box(x,1.079,z-.16,.86,.021,.55,iron);
    box(x,1.292,z-.047,.225,.21,.03,iron);
    box(x,1.12,z-.033,.55,.067,.117,gold,3);
    box(x,1.195,z-.084,.072,.225,.084,iron);
    box(x,.88,z-.17,.726,.081,.52,iron);
    box(x,.823,z-.17,.71,.023,.49,gold,3);
    box(x,.13,z-.17,.81,.26,.56,iron);
    box(x,.27,z-.17,.78,.045,.53,gold,3);
    box(x,.48,z+.086,.47,.66,.006,oak);
    box(x,.61,z+.096,.125,.043,.038,gold,3);
    const item=card(letter,.47,.29,x,1.29,z);
    const back=mesh(new T.BoxGeometry(.47,.29,.029),new T.MeshBasicMaterial({color:0x9a1715}),x,y,z-.016);
    if(!j)takenLetter=[item,back];
    const plate=label(['31.12','30.12','01.01'][j],true);
    box(x,1.647,z-.18,.81,.30,.087,oak);
    for(const s of [-1,1]){
      box(x+s*.36,1.45,z-.18,.036,.75,.036,gold,3);
      card(plate,.78,.248,x,1.647,z-.18+s*.046,s===1?0:PI);
    }
    box(x,4.37,z,.022,4.21,.022,iron);
    box(x,2.25,z,.21,.17,.21,iron);
    box(x,2.145,z,.54,.06,.47,gold,3);
    box(x,2.101,z,.49,.038,.44,0xffd791,1);
  }
  const furniture=new T.InstancedMesh(new T.BoxGeometry(),stuff,blocks.length);
  const a=new T.Object3D(),col=new T.Color();
  blocks.forEach(({x,y,z,w,h,d,c,mat,rz},i)=>{
    a.position.set(x,y,z);a.scale.set(w,h,d);a.rotation.set(0,0,rz);a.updateMatrix();
    // Pass two per-instance parameters in the unused bottom row of our affine transform.
    a.matrix.elements[3]=mat;a.matrix.elements[7]=Math.floor(rand()*8);
    furniture.setMatrixAt(i,a.matrix);furniture.setColorAt(i,col.setHex(c));
  });
  furniture.frustumCulled=false;scene.add(furniture);
  const records=paint(256,352,(ctx,w,h)=>{
    ctx.fillStyle='#dbcaae';ctx.fillRect(0,0,w,h);ctx.fillStyle='#524341';
    ctx.fillRect(16,24,100,14);ctx.fillRect(127,26,70,6);
    for(let i=0;i<24;i++)ctx.fillRect(16,56+i*9,45+rand()*173,2);
    ctx.strokeStyle='#954037';ctx.lineWidth=4;ctx.beginPath();ctx.arc(168,289,37,0,2*PI);ctx.stroke();
  });
  const sheetCount=touch?116:210;
  const sheets=new T.InstancedMesh(new T.PlaneGeometry(.246,.338,1,6),new T.MeshBasicMaterial({map:records,side:T.DoubleSide}),sheetCount);
  sheets.frustumCulled=false;
  scene.add(sheets);
  // Drowned files are read backwards: the sheets rise from the water to the skylight.
  function flutter(t,v){
    for(let k=0;k<sheetCount;k++){
      const b=k*2.35,r=1.27+.79*sin(k*.47),z=2-(k*.613%1)*25;
      const h=(k*.8623+t*.073)%1;
      const angle=b+t*1.9+h*5.2;
      const u=k%3?v:0;
      const drift=.08*cos(t*.76+b);
      a.position.set((1-u)*(4.18*sin(b)+drift)+u*r*cos(angle),
        .029+.009*sin(t+b)+u*h*5.88,(1-u)*(z+drift)+u*(-20.5+r*sin(angle)));
      a.scale.setScalar((1-.17*sin(b))*(1-u*max(0,1-min(h,1-h)*17)));
      a.rotation.set(-PI/2+u*(1.79+.86*sin(b+t)),b+u*t,u*angle,'ZXY');
      // Keep loose pages on the flood surface until the updraft begins.
      a.updateMatrix();sheets.setMatrixAt(k,a.matrix);
      sheets.setColorAt(k,col.setScalar(.24+.09*sin(b)+u*.54));
    }
    sheets.instanceMatrix.needsUpdate=true;sheets.instanceColor.needsUpdate=true;
  }
  const common={t:ticks,entry:open};
  const vertex=`
    varying vec3 P;
    varying vec4 proj;
    varying vec2 U;
    void main(){
      P=(modelMatrix*vec4(position,1.)).xyz;
      U=uv;
      proj=projectionMatrix*viewMatrix*vec4(P,1.);
      gl_Position=proj;
    }`;
  const veil=new T.ShaderMaterial({
    uniforms:common,side:T.DoubleSide,transparent:true,depthWrite:false,vertexShader:vertex,
    fragmentShader:`
      uniform float t,entry;
      varying vec3 P;
      varying vec2 U;
      float sq(float x){return x*x;}
      void main(){
        float d=distance(P,cameraPosition);
        float axis=P.x-.36*(P.y-3.);
        float glow=exp(-.51*sq(axis));
        float strands=.67+.11*sin(axis*8.6+t*.12)+.07*sin(13.6*axis)+.06*sin(axis*22.+t*.08);
        float haze=glow*strands*smoothstep(-1.3,6.6,P.y);
        float low=exp(-sq(P.y*1.55))*(.63+.27*sin(P.x*2.+t*.28+sin(7.*P.y+t*.17)));
        float edge=smoothstep(.0,.21,min(U.x,1.-U.x));
        float light=entry*smoothstep(18.,23.,-P.z);
        vec3 col=mix(vec3(.29,.64,1.),vec3(1.,.55,.25),light);
        gl_FragColor=vec4(col,(.41*haze+.27*low+.35*light*glow)*edge*smoothstep(1.,3.,d));
        #include <colorspace_fragment>
      }`
  });
  for(let i=0;i<6;i++)mesh(new T.PlaneGeometry(9,6.48),veil,0,3.24,-1.3-i*4.44);
  const buffer=new T.WebGLRenderTarget(1,1),eye=new T.PerspectiveCamera(),look=new T.Vector3();
  const rings=Array.from({length:4},()=>new T.Vector3(0,0,-10));
  const water=mesh(new T.PlaneGeometry(25,28),new T.ShaderMaterial({
    uniforms:{...common,mirror:{value:buffer.texture},wave:{value:rings}},
    vertexShader:vertex,
    fragmentShader:`
      varying vec3 P;
      varying vec4 proj;
      uniform float t,entry;
      uniform sampler2D mirror;
      uniform vec3 wave[4];
      void main(){
        vec2 p=P.xz;
        vec3 eye=normalize(cameraPosition-P);
        vec2 slope=.009*sin(3.35*p+1.6*cos(4.6*p.yx-t*.35)+t*.5)+.004*sin(12.4*p.yx+sin(p*3.+t)+t*.48);
        float ripple=0.;
        for(int i=0;i<4;i++){
          vec2 offset=p-wave[i].xy;
          float d=length(offset),age=t-wave[i].z;
          float gap=d-age*1.45;
          float w=exp(-15.*gap*gap)*max(0.,1.-age*.54);
          slope+=.071*w*cos(gap*27.)*offset/max(d,.01);
          ripple+=.052*w;
        }
        vec2 uv=proj.xy/proj.w*.5+.5;
        uv+=vec2(dot(slope,vec2(-eye.z,eye.x)),dot(slope,eye.xz)*1.76)*.52;
        vec3 image=texture2D(mirror,clamp(vec2(1.-uv.x,uv.y),.001,.999)).rgb;
        float f=.37+.59*pow(1.-clamp(dot(eye,normalize(vec3(slope.x,1.,slope.y))),0.,1.),2.);
        vec3 deep=vec3(.008,.028,.074)*(.8+.24*sin(p.y*6.+3.*sin(p.x*3.+t)));
        vec3 c=mix(deep,image,f);
        float post=min(max(abs(p.x+.84)-.4,abs(p.y+11.47)-.28),max(abs(p.x-.84)-.4,min(abs(p.y+6.47),abs(p.y+16.47))-.28));
        float aisle=max(max(2.39-abs(p.x),abs(p.x)-11.1),abs(mod(p.y+3.3,3.2)-1.6)-.54);
        if(abs(p.y+11.3)<1.6)aisle=5.;
        float edge=min(aisle,post);
        c*=.28+.72*smoothstep(.0,.5,edge);
        c+=vec3(.048,.116,.184)*exp(-abs(edge-.028)*52.);
        c+=vec3(.016,.047,.094)*exp(-abs(p.x-.84)*1.3)*(.64+.36*sin(p.y*11.+sin(p.x*11.+t)));
        c+=vec3(.27,.56,.74)*ripple;
        c+=vec3(.51,.21,.048)*entry*exp(-.78*p.x*p.x+.32*(-24.-p.y));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }),0,0,-10.4);
  water.rotation.x=-PI/2;
  // Same oblique near plane as the poolrooms, clipping the reflection at y = 0.
  function reflect(){
    const {width:w,height:h}=renderer.domElement;
    const k=min(.74,(touch?580:968)/max(w,h));
    buffer.setSize(max(1,Math.round(w*k)),max(1,Math.round(h*k)));
    camera.getWorldDirection(look).add(camera.position);
    const c=camera.position,u=camera.matrixWorld.elements;
    eye.position.set(c.x,-c.y,c.z);eye.up.set(u[4],-u[5],u[6]);eye.lookAt(look.x,-look.y,look.z);
    eye.updateMatrixWorld();eye.projectionMatrix.copy(camera.projectionMatrix);
    const m=eye.matrixWorld.elements,p=eye.projectionMatrix.elements;
    const s=2/(abs(m[1])/p[0]+abs(m[5])/p[5]-m[9]+m[13]*(1+p[10])/p[14]);
    p[2]=m[1]*s;p[6]=m[5]*s;p[10]=m[9]*s+1;p[14]=m[13]*s;
    water.visible=false;renderer.setRenderTarget(buffer);renderer.render(scene,eye);
    renderer.setRenderTarget(null);water.visible=true;
  }
  function free(x,z){
    return abs(x)<12&&z<3.12&&z>back+.62&&!bodies.some(([u,v,w,d])=>abs(x-u)<w&&abs(z-v)<d);
  }
  let step=0,ripple=0;
  return {spawn:[0,0],targets,extras,
    move(p,dx,dz){
      const x=p.x,z=p.z;
      if(free(x+dx,z))p.x+=dx;
      if(free(p.x,z+dz))p.z+=dz;
      step+=hypot(x-p.x,z-p.z);
    },
    update(dt,t,stage,p){
      ticks.value=reduce?2:t;open.value=stage?(reduce?1:min(1,open.value+dt*.71)):0;
      if(step>.83&&!reduce){
        rings[ripple++%4].set(p.x,p.z,t);step=0;
      }
      for(const part of takenLetter)part.visible=!stage;
      flutter(ticks.value,open.value);
      reflect();
    },
    dispose(){buffer.dispose();}
  };
}

function midnightMall({T,scene,camera,renderer,reduce,touch}) {
  const {sin,cos,min,max,abs,PI}=Math, Q=PI/2;
  const targets=[[0,1.14,-11.7],[0,1.3,-34]], power={value:0},night={value:0};
  scene.background=new T.Color(0x122547);
  scene.fog=new T.Fog(0x2c3554,9,47);
  const gold=0xe6a45e, dark=0x192036, black=0x141522, red=0x9e313a, brass=0xaa7140;
  let seed=127;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  function paint(w,h,draw){
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';
    draw(g,w,h);const tex=new T.CanvasTexture(c);tex.colorSpace='srgb';tex.anisotropy=4;return tex;
  }
  const halo=paint(96,96,g=>{
    const f=g.createRadialGradient(48,48,0,48,48,48);
    for(const [x,a] of [[0,1],[.08,.56],[.23,.25],[.52,.07],[1,0]])f.addColorStop(x,'rgba(255,255,255,'+a+')');
    g.fillStyle=f;g.fillRect(0,0,96,96);
  });
  const flat=new T.PlaneGeometry(),cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(1,1,1,24);
  const lit=new T.ShaderMaterial({
    uniforms:{night,power},
    vertexShader:`
      varying vec3 base,P,N;
      void main(){
        base=instanceColor;
        P=(instanceMatrix*vec4(position,1.)).xyz;
        N=normalize(mat3(instanceMatrix)*normal);
        gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
      }`,
    fragmentShader:`
      uniform float night,power;
      varying vec3 base,P,N;
      void main(){
        vec3 n=normalize(N);
        vec3 v=normalize(cameraPosition-P);
        float d=distance(P,cameraPosition);
        float side=abs(P.x);
        float bay=abs(mod(P.z+2.,6.)-3.);
        float level=mod(P.y,5.);
        float edge=smoothstep(.12,1.7,level);
        float sky=.26+.74*max(0.,dot(n,normalize(vec3(-.6,.9,-.35))));
        vec3 blue=vec3(.32,.54,1.08)*sky*(.38+.62*(1.-smoothstep(4.,8.,side)));
        vec3 L=vec3(6.7-side,3.98-level,bay);
        float line=1./(1.+L.x*L.x+L.y*L.y);
        vec3 warm=mix(vec3(1.,.51,.21),vec3(.17,.53,1.),night);
        vec3 fill=blue+warm*((.13+power*1.74)*line+.026+power*.4);
        fill+=vec3(.32,.23,.17)/(1.+dot(L,L));
        vec3 desk=P-vec3(.3,1.7,-11.7);
        fill+=vec3(1.15,.59,.22)/(1.+dot(desk,desk));
        vec3 clock=P-vec3(0.,5.2,-19.5);
        fill+=vec3(2.,1.26,.43)/(2.+dot(clock,clock));
        float metal=step(base.b*1.6,base.r)*step(.076,base.g);
        vec3 r=reflect(-v,n);
        float spec=pow(max(0.,r.y),8.)+.7*pow(max(0.,abs(r.x)),15.);
        vec3 col=base*fill*(.46+.54*edge)+base*spec*(.16+.42*metal);
        float glint=pow(.5+.5*cos(r.x*19.+r.y*8.+r.z*13.),12.);
        col+=metal*glint*vec3(.21,.174,.098)*(.37+.63*power);
        col=col/(.99+col*.57);
        col+=vec3(.33,.16,.053)*power*line*line;
        col+=vec3(.07,.1,.18)*pow(clamp(1.-dot(v,n),0.,1.),4.)*.52;
        col=mix(col,mix(vec3(.026,.043,.1),vec3(.19,.109,.089),power),smoothstep(8.,47.,d));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  });
  const staticSets=[],dummy=new T.Object3D(),color=new T.Color();
  function batch(geometry,material=lit) {
    const props=[];
    staticSets.push(()=>{
      const m=new T.InstancedMesh(geometry,material,props.length);
      m.frustumCulled=false;scene.add(m);
      props.forEach(([x,y,z,w,h,d,c,ry=0,rx=0,rz=0],i)=>{
        dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz,'YXZ');
        dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);m.setColorAt(i,color.setHex(c));
      });
    });
    return (...args)=>props.push(args);
  }
  const basic=(map=null,transparent=false)=>new T.MeshBasicMaterial({map,transparent,depthWrite:!transparent});
  const box=batch(cube),round=batch(cylinder),pin=batch(new T.CylinderGeometry(1,1,1,8));
  const pole=(...args)=>(args[3]<.07?pin:round)(...args),ball=batch(new T.SphereGeometry(1,12,8));
  const panel=batch(cube,basic()),glare=batch(flat,basic(halo,true));
  const shine=basic(),bloom=basic(halo,true),bulb=batch(cube,shine),glow=batch(flat,bloom);
  const label=(title,font='bold 72px Georgia',color='#fff1d2')=>batch(flat,basic(paint(640,128,g=>{
    g.font=font;g.fillStyle=color;g.shadowColor=color;g.shadowBlur=9;
    g.fillText(title,320,66,585);
  }),true));
  const watchText=paint(512,160,()=>{}),digital=batch(flat,basic(watchText));
  function dial(complete){
    const g=watchText.image.getContext('2d');
    g.fillStyle='#100f19';g.fillRect(0,0,512,160);
    g.shadowColor=night.value?'#52afff':complete?'#ffd66c':'#ff5332';g.shadowBlur=21;
    g.font='bold 143px monospace';g.fillStyle=night.value?'#d8f6ff':complete?'#fff5cd':'#ffa682';
    g.fillText(complete?'00:00':'23:59',256,87);
    g.shadowBlur=0;g.fillStyle='#100b1f44';
    for(let i=0;i<160;i+=5)g.fillRect(0,i,512,1);
    watchText.needsUpdate=true;
  }
  dial(false);
  // Triple-height winter arcade. The glass barrel vault opens onto the night.
  const cream=0xc9bdac;
  const roof=paint(512,512,g=>{
    const s=g.createLinearGradient(0,0,0,512);
    s.addColorStop(0,'#1c4780');s.addColorStop(.56,'#122747');s.addColorStop(1,'#34436c');
    g.fillStyle=s;g.fillRect(0,0,512,512);
    for(let i=0;i<880;i++){
      g.fillStyle='rgba(190,229,255,'+random()+')';g.fillRect(random()*512,random()*512,random()+.5,random()+.5);
    }
  });
  const glass=batch(flat,basic(roof));
  const stores=['М А Я К','ОПТИКА','С М Е Н А','К Н И Г И','ЭФИР','С Н Е Г','КАССЕТЫ'].map((s,i)=>label(s,i%2?'400 65px Arial':'italic 72px Georgia',i%3?'#98b5d7':'#ffc092'));
  for(let i=0;i<=24;i++){
    const a=PI*(i/24-.5);
    box(9*sin(a),10+5*cos(a),-14,.085,.12,42,brass);
    if(i===24)break;
    const b=a+PI/48,x=9*sin(b),y=10+5*cos(b),w=Math.hypot(9*cos(b),5*sin(b))*PI/24;
    const slope=Math.atan2(-5*sin(b),9*cos(b));
    for(let j=0;j<=14;j++)box(x,y-.07,7-j*3,w+.065,.12,j%2?.1:.22,j%2?dark:cream,0,0,slope);
    for(let j=0;j<7;j++)glass(x,y+.052,4-j*6,w+.055,6.04,1,0xffffff,Q,Q-slope,Q);
  }
  const trim=batch(flat,basic(paint(128,256,g=>{
    for(let y=0;y<256;y+=8){
      g.fillStyle='#31394c';g.fillRect(0,y,128,8);g.fillStyle='#4b5871';g.fillRect(0,y+1,128,1);
      g.fillStyle='#1a2234';g.fillRect(0,y+6,128,2);
    }
    const s=g.createLinearGradient(0,0,128,0);s.addColorStop(0,'#080c19d9');s.addColorStop(.34,'#080c1955');s.addColorStop(1,'#080c19c4');
    g.fillStyle=s;g.fillRect(0,0,128,256);
  })));
  for(const s of [-1,1]){
    const face=-s*Q;
    box(s*9.15,5,-14,.4,10.2,42,black);
    for(const level of [0,5]){
      box(s*7.9,level+4.71,-14,2.4,.56,42,cream);
      box(s*6.66,level+4.64,-14,.09,.16,42,brass);
      bulb(s*6.63,level+4.49,-14,.08,.04,42,0xffd69a);
      if(!level){
        box(s*6.74,5.86,-14,.1,.1,42,gold);
        box(s*6.74,5.28,-14,.07,.07,42,brass);
        for(let i=0;i<=210;i++)box(s*6.74,5.41,7-.2*i,.034,.87,.034,i%5?dark:gold);
      }
      for(let j=0;j<7;j++){
        const z=4-j*6;
        trim(s*8.9,level+1.66,z,5.65,3.32,1,level?0x756fa1:0xc2caf2,face);
        box(s*8.71,level+3.83,z,.48,.99,5.6,j%3?dark:0x492333);
        stores[(j+(s<0?2:0)+level)%7](s*8.45,level+3.8,z,3.6,.72,1,level?0x9494ad:0xebdfd8,face);
        for(const k of [-1,1]){
          box(s*8.79,level+1.67,z+k*2.7,.32,3.34,.16,brass);
          panel(s*8.43,level+3.39,z+k*1.1,.09,.021,2.16,0x966147);
        }
        box(s*8.73,level+.13,z,.44,.26,5.36,dark);
        panel(s*7.67,level+4.4,z,.3,.03,1.8,0xffd391);
        glare(s*7.55,level+4.24,z,4.7,1.84,1,0xc17c4d,face);
      }
    }
    for(let j=0;j<8;j++){
      const z=7-j*6;
      pole(s*6.92,5,z,.36,10,.36,cream);
      for(const y of [.23,4.16,5.16,9.21])pole(s*6.92,y,z,.49,.43,.49,brass);
      for(const y of [.55,3.84,5.5,8.91])pole(s*6.92,y,z,.42,.092,.42,gold);
      for(let i=0;i<16;i++)pole(s*6.92+.347*sin(i*PI/8),2.18,z+.347*cos(i*PI/8),.025,3.21,.025,brass);
      box(s*6.61,2.83,z,.39,.2,.13,dark);
      box(s*5.87,2.83,z,1.38,.54,.25,gold);
      box(s*5.87,2.83,z,1.32,.48,.28,dark);
      for(const k of [-1,1]){
        digital(s*5.87,2.83,z+.15*k,1.22,.385,1,0xffffff,k>0?0:PI);
        glare(s*5.87,2.83,z+.19*k,2.7,1.1,1,0x8e3724,k>0?0:PI);
      }
    }
  }
  const north=label('С  Е  В  Е  Р','400 81px Georgia','#ffcd88');
  const exit=label('В Ы Х О Д','bold 71px Arial');
  for(const s of [-1,1]){
    const z=s<0?-34.69:6.7,face=s<0?0:PI;
    box(0,7.6,z,18.1,15.2,.36,dark);
    for(let i=-6;i<=6;i++){
      const h=12.8-.113*i*i;
      box(i*1.27,h/2,z-s*.3,1.14,h,.22,i%2?0x405379:0x283454);
      box(i*1.27+.54,h/2,z-s*.46,.055,h,.053,brass);
      bulb(i*1.27,h/2,z-s*.48,.035,h,.032,0xf4b969);
    }
    for(const k of [-1,1])box(k*5.36,2.1,z-s*.57,6.32,4.2,.22,black);
    box(0,4.4,z-s*.55,17.4,.42,.6,gold);
    box(0,3.8,z-s*.61,4.86,.97,.56,red);
    north(0,7.2,z-s*.66,8,1.6,1,0xefddb6,face);
    if(s<0)exit(0,3.78,z+.915,3.5,.7,1,0xffe6be,face);
    else digital(0,3.8,z-.919,2.1,.69,1,0xffffff,face);
    for(const k of [-1,1])box(k*2.35,1.69,z-s*.65,.24,3.34,.4,gold);
  }
  for(const side of [-1,1]){
    for(let i=0;i<9;i++){
      const x=side*(2.61+i*.72);
      box(x,2.02,-33.752,.069,4.04,.132,brass);
      box(x+.34*side,2.12,-33.85,.56,3.98,.12,i%3?0x262940:0x353649);
      for(const y of [.23,.34,2.72,3.65])box(x+.33*side,y,-33.771,.64,.04,.055,brass);
      if(i%3===0){
        panel(x+.34*side,2.28,-33.733,.103,.75,.054,0xf5c684);
        glare(x+.34*side,2.28,-33.68,1.68,2.46,1,0xffb76a);
      }
    }
  }
  const gates=[];
  for(const s of [-1,1]){
    const gate=new T.Mesh(cube,new T.MeshBasicMaterial({color:0x263144}));
    gate.scale.set(2.23,3.29,.075);gate.position.set(s*1.12,1.65,-33.925);scene.add(gate);gates.push(gate);
  }
  const beyond=paint(512,512,g=>{
    const f=g.createRadialGradient(256,246,12,256,256,359);
    f.addColorStop(0,'#fffef5');f.addColorStop(.55,'#fff2bb');f.addColorStop(1,'#c27a44');
    g.fillStyle=f;g.fillRect(0,0,512,512);
    for(let j=0;j<7;j++){
      g.lineWidth=7-j*.8;g.strokeStyle='rgba(190,126,60,'+(.34-.047*j)+')';
      const x=210*(1-.727**j);g.strokeRect(x,1.23*x,512-2*x,512-2.46*x);
    }
  });
  const dawn=basic(beyond);
  batch(flat,dawn)(0,1.64,-34,4.43,3.29,1,0xffffff);
  glow(0,1.64,-33.6,13,9,1,0xffdd9b);
  // The suspended master clock. Both sides show the same time.
  const cz=-19.5,cy=5.2,rim=batch(new T.TorusGeometry(2.46,.029,6,96),basic());
  for(const s of [-1,1]){
    for(const x of [1.32,1.41])pole(s*x,10,cz,.035,9.98,.035,gold);
    const face=s<0?PI:0;
    if(s>0)pole(0,cy,cz,2.56,.61,2.56,brass,0,Q);
    pole(0,cy,cz+.32*s,2.46,.065,2.46,black,0,Q);
    rim(0,cy,cz+s*.38,1,1,1,0xecc173);
    for(let k=0;k<60;k++){
      const a=k*PI/30,r=k%5?2.25:2.13;
      panel(r*sin(a),cy+r*cos(a),cz+s*.405,k%5?.033:.096,k%5?.17:.4,.056,k%5?0x97795c:0xffe5b3,0,0,-a);
    }
    box(0,cy-.15,cz+s*.45,3.68,1.33,.16,brass);
    digital(0,cy-.15,cz+s*.54,3.59,1.18,1,0xffffff,face);
    glare(0,cy-.15,cz+s*.57,6.3,3.4,1,0x772612,face);
    glow(0,cy-.15,cz+s*.59,9.8,8.5,1,0xe9a45a,face);
    for(let k=0;k<8;k++)bulb(1.69*sin(k*PI/4),cy+1.69*cos(k*PI/4),cz+s*.39,.082,.082,.083,0xffeabc,0,0,PI/4);
  }
  // Scalloped strings of bulbs, fine brass drops and dimensional Christmas stars.
  const starGeo=new T.BufferGeometry(),points=[];
  for(let i=0;i<16;i++){
    const a=PI*i/8,b=a+PI/8,r=i%2?.28:(i%4?.68:1),R=(i+1)%2?.28:((i+1)%4?.68:1);
    points.push(0,0,.24,r*cos(a),r*sin(a),0,R*cos(b),R*sin(b),0);
    points.push(0,0,-.24,R*cos(b),R*sin(b),0,r*cos(a),r*sin(a),0);
  }
  starGeo.setAttribute('position',new T.Float32BufferAttribute(points,3));starGeo.computeVertexNormals();
  const star=batch(starGeo),spark=batch(starGeo,shine);
  for(const s of [-1,1]){
    for(let j=0;j<7;j++){
      const z=4-j*6;
      for(let i=0;i<=30;i++){
        const d=i/30,y=5.06-.7*sin(d*PI),Z=z+3-6*d;
        box(s*6.28,y,Z,.036,.03,.24,dark,0,-.35*cos(d*PI));
        bulb(s*6.25,y-.06,Z,.094,.084,.085,i%5?0xffde9d:0xffa464);
        if(i%4===0)glow(s*6.17,y-.04,Z,1.24,1.33,1,0xffad56,-s*Q);
      }
      const x=s*(3.74+1.3*random()), y=5.5+3*random();
      pole(x,(13+y)*.5,z,.011,13-y,.011,gold);
      star(x,y,z,.77,.94,.85,gold,-s*.2);
      spark(x,y,z,.68,.85,.96,0xffe9ae,-s*.2);
      for(const k of [-1,1])glow(x,y,z+.25*k,5.1,5.1,1,0xffc267,k>0?0:PI);
    }
  }
  // Lacquered, fluted information counter with a taped message deck.
  const dz=-12.52;
  pole(0,.505,dz,2,1.01,.85,red);
  for(let i=0;i<92;i++){
    const a=PI*i/46;
    pole(1.99*sin(a),.52,dz+.847*cos(a),.027,.88,.025,i%4===0?gold:0x641b26);
  }
  for(const y of [.09,.17,.895,.97])pole(0,y,dz,2.04,.062,.885,brass);
  pole(0,1.01,dz,2.1,.077,.925,black);
  panel(0,.565,-11.63,1.75,.4,.06,0x451e24);
  label('ИНФОРМАЦИЯ','bold 68px Arial','#ffd890')(0,.57,-11.59,1.65,.33,1,0xffffff);
  // Soft contact on lacquer beneath the receiver, stems, lamp and file.
  const contact=batch(flat,basic(paint(128,128,g=>{
    const f=g.createRadialGradient(64,64,16,64,64,64);
    f.addColorStop(0,'#060411ff');f.addColorStop(1,'#03020a00');
    g.fillStyle=f;g.fillRect(0,0,128,128);
  }),true));
  for(const [x,z,w,d] of [[0,-11.97,1.24,.65],[-1.24,-12.48,.72,.61],[1.18,-12.48,.95,.89],[.49,-11.97,.45,.4],[-.49,-11.97,.45,.4]])
    contact(x,1.049,z,w,d,1,0xffffff,0,-Q);
  label('31.12','bold 92px Consolas','#761823')(1.18,1.119,-12.42,.34,.087,1,0xffffff,.25,-Q);
  // Cassette slot and VU meters.
  const deck=paint(512,256,g=>{
    g.fillStyle='#20202b';g.fillRect(0,0,512,256);
    g.strokeStyle='#ffcf91';g.lineWidth=3;g.strokeRect(12,12,488,232);
    for(const x of [38,320]){
      g.fillStyle='#ffd994';g.fillRect(x,26,154,75);g.fillStyle='#31252a';
      for(let i=0;i<13;i++)g.fillRect(x+14+i*10,36,3,i%4?8:16);
      g.beginPath();g.moveTo(x+77,91);g.lineTo(x+44,44);g.strokeStyle='#55140f';g.stroke();
    }
    g.fillStyle='#edb36f';g.font='bold 34px monospace';g.fillText('A',256,66);
    g.fillStyle='#07070e';g.fillRect(37,130,438,34);
    g.font='24px Arial';g.fillStyle='#efcf94';g.fillText('Э Ф И Р',256,203);
  });
  box(0,1.137,-11.95,.64,.18,.38,dark);
  batch(flat,basic(deck))(0,1.232,-11.95,.624,.37,1,0xffffff,0,-Q);
  for(let i=0;i<8;i++){
    box(.062*(i-3.5),1.146,-11.74,.055,.056,.053,i===0?red:cream);
    if(i>0)box(.062*(i-3.5),1.151,-11.711,.03,.004,.004,dark);
  }
  const tape=new T.Mesh(cube,new T.MeshBasicMaterial({color:0x752126}));
  tape.scale.set(.4,.046,.039);scene.add(tape);
  panel(-.265,1.171,-11.75,.025,.02,.027,0xff4b2d);
  bulb(-.265,1.171,-11.734,.026,.021,.01,0xffeb9a);
  for(let i=0;i<10;i++)bulb(.177+.012*i,1.233,-12.068,.008,.005,.041,0xffaa45);
  glare(-.265,1.17,-11.715,.31,.3,1,0xff5217);
  for(const x of [-.49,.49]){
    pole(x,1.08,-11.97,.111,.063,.11,black);
    pole(x,1.295,-11.97,.019,.41,.019,gold);
    pole(x,1.488,-11.872,.037,.24,.037,dark,0,Q);
    ball(x,1.488,-11.746,.046,.048,.067,black);
    pole(x,1.488,-11.783,.048,.022,.048,brass,0,Q);
    for(let i=0;i<9;i++){
      const y=(i-4)*.009;
      box(x,1.488+y,-11.678-.0008*(i-4)**2,.077-.0025*(i-4)**2,.0023,.004,0x646277);
    }
    pole(x,1.13,-11.97,.027,.077,.027,brass);
    pole(x,1.15,-11.97,.029,.009,.029,gold);
    for(let i=0;i<14;i++){
      const a=i/14*PI;
      box(x,1.481-.414*i/14,-12.076+.112*i/14-.063*sin(a),.007,.038,.007,dark,0,.46*cos(a)-.23);
    }
  }
  for(let j=0;j<6;j++)box(1.18,1.0485+.011*(j+.5),-12.46,.39,.011,.49,j%2?cream:red,.05*j);
    {
    const x=-1.24;
    pole(x,1.0775,-12.48,.15,.058,.15,brass);
    pole(x,1.29,-12.48,.029,.4,.029,gold);
    pole(x,1.519,-12.48,.18,.069,.18,0xf5c999);
    panel(x,1.474,-12.48,.22,.038,.16,0xffd69a);
  }
  glare(-1.24,1.51,-12.28,1.69,1.69,1,0xffbc68);
  for(const build of staticSets)build();
  // Polished marble catches the changing real-time clock and lamps.
  const target=new T.WebGLRenderTarget(540,320),eye=new T.PerspectiveCamera(),look=new T.Vector3();
  const floor=new T.Mesh(new T.PlaneGeometry(18.5,42),new T.ShaderMaterial({
    uniforms:{night,power,reflection:{value:target.texture}},
    vertexShader:`
      varying vec3 P;
      varying vec4 clip;
      void main(){
        P=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=clip=projectionMatrix*viewMatrix*vec4(P,1.);
      }`,
    fragmentShader:`
      uniform sampler2D reflection;
      uniform float night,power;
      varying vec3 P;
      varying vec4 clip;
      float hash(vec2 p){
        vec3 p3=fract(vec3(p.xyx)*.1031);
        p3+=dot(p3,p3.yzx+33.33);
        return fract((p3.x+p3.y)*p3.z);
      }
      void main(){
        vec2 p=P.xz;
        float d=distance(cameraPosition,P);
        vec2 tile=vec2(p.x+p.y,p.y-p.x)*.69;
        vec2 cell=floor(tile);
        vec2 q=abs(fract(tile)-.5);
        float gr=max(q.x,q.y);
        float noise=hash(floor(p*135.))-.5;
        float f=hash(cell);
        float r=length(vec2(p.x,p.y+12.52));
        float w=abs(p.x);
        vec3 marble=mix(vec3(.4,.42,.49),vec3(.11,.12,.19),mod(cell.x+cell.y,2.));
        marble*=.78+.22*f;
        marble*=1.-.5*smoothstep(.494-fwidth(gr),.5,gr);
        float border=min(abs(w-4.9),abs(r-3.85));
        marble=mix(marble,vec3(.14,.07,.08),1.-smoothstep(.2,.21,border));
        if(abs(border-.16)<.023||border<.03)marble=vec3(.86,.43,.19);
        vec2 pillar=vec2(w-6.92,abs(mod(p.y+2.,6.)-3.));
        float ring=length(pillar);
        float desk=length((p+vec2(0.,12.52))/vec2(2.,.85));
        float occlusion=(.25+.75*smoothstep(.3,1.53,ring))*(.1+.9*smoothstep(.85,1.52,desk));
        occlusion*=1.-.58*smoothstep(7.,8.81,w);
        vec3 lit=mix(vec3(.165,.23,.41),mix(vec3(.54,.42,.39),vec3(.21,.36,.63),night),power);
        lit+=vec3(.48,.2,.08)*(.28+power)/(1.+dot(pillar,pillar));
        lit+=vec3(.86,.43,.12)*power/(1.+.25*dot(p-vec2(0.,-33.8),p-vec2(0.,-33.8)));
        lit+=vec3(.45,.159,.05)/(1.+dot(p-vec2(0.,-11.31),p-vec2(0.,-11.31)));
        vec2 uv=clip.xy/clip.w*.5+.5;
        uv.x=1.-uv.x;
        uv+=vec2(noise*.001+f*.00047,noise*.0023-f*.001);
        vec3 ref=texture2D(reflection,uv).rgb*.44;
        ref+=(texture2D(reflection,uv+vec2(.0003,.003)).rgb+texture2D(reflection,uv-vec2(.0003,.003)).rgb)*.28;
        float fresnel=1.-normalize(cameraPosition-P).y;
        vec3 col=mix(marble*lit,ref,.27+.34*fresnel*fresnel)*occlusion;
        col+=vec3(.009,.011,.014)*noise;
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  }));
  floor.position.z=-14;floor.rotation.x=-Q;scene.add(floor);
  function reflect(){
    const k=touch?432:704;
    target.setSize(max(1,Math.round(k*min(1,camera.aspect))),max(1,Math.round(k*min(1,1/camera.aspect))));
    camera.getWorldDirection(look).add(camera.position);
    const c=camera.position,up=camera.matrixWorld.elements;
    eye.position.set(c.x,-c.y,c.z);eye.up.set(up[4],-up[5],up[6]);eye.lookAt(look.x,-look.y,look.z);
    eye.projectionMatrix.copy(camera.projectionMatrix);
    floor.visible=false;renderer.setRenderTarget(target);renderer.render(scene,eye);
    renderer.setRenderTarget(null);floor.visible=true;
  }
  const flakes=new T.InstancedMesh(flat,new T.MeshBasicMaterial({side:T.DoubleSide}),touch?160:450);
  scene.add(flakes);flakes.frustumCulled=false;
  for(let i=0;i<flakes.count;i++)flakes.setColorAt(i,color.setHex([0xffcb65,0xffefcf,0xffa65e][i%3]));
  function snowfall(t){
    for(let i=0;i<flakes.count;i++){
      const n=(t*(.09+.032*sin(i*3))+.618*i)%1;
      const r=.041*(.67+.26*cos(i))*min(1,n*15,(1-n)*20);
      dummy.position.set(6*sin(19*i)+.57*sin(t*.74+i),8*(1-n),19*cos(i*27)-14+.51*sin(i+t));
      dummy.rotation.set(t*1.72+i,i*5+t*2,t*1.3+i);
      dummy.scale.set(r,1.54*r,r);dummy.updateMatrix();flakes.setMatrixAt(i,dummy.matrix);
    }
    flakes.instanceMatrix.needsUpdate=true;
  }
  function free(x,z){
    return (x/2.39)**2+((z+12.52)/1.21)**2>1&&
      (abs(x)-6.92)**2+(((z+38)%6)-3)**2>.79**2;
  }
  function move(p,dx,dz){
    const x=max(-8.15,min(8.15,p.x+dx)),z=max(-33.38,min(5.41,p.z+dz));
    if(free(x,p.z))p.x=x;
    if(free(p.x,z))p.z=z;
  }
  let midnight=false;
  function update(dt,t,stage,p,privateLine){
    if(stage&&!midnight){
      midnight=true;night.value=privateLine?1:0;dial(true);
      if(privateLine){
        for(let i=0;i<flakes.count;i++)flakes.setColorAt(i,color.setHex([0xffffff,0x80b9ff,0xd1e8ff][i%3]));
        flakes.instanceColor.needsUpdate=true;
      }
    }
    const a=power.value=stage?min(1,power.value+(reduce?1:dt*.66)):0;
    tape.visible=!!stage&&a<.45;tape.position.set(0,1.25-.045*min(1,a/.45),-11.94);
    shine.color.setScalar(.018+1.39*a);bloom.opacity=a*(privateLine?.28:.91);
    gates.forEach((g,i)=>g.position.x=(i?1:-1)*(1.12+2.25*a*a*(3-2*a)));
    flakes.visible=stage&&!reduce;
    if(flakes.visible)snowfall(t*(privateLine?.45:1));
    reflect();
  }
  return {spawn:[0,0],targets,move,update,dispose:()=>target.dispose()};
}

return {open};
})();
