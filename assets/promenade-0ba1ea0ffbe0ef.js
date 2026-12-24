/* One third-person controller for the two outdoor activities. Distances in metres. */
window.iskraPromenade=async function(opts){
  const {canvas,garage,direct,waypoints}=opts,kit=window.iskraInteriorKit,T=kit.T;
  const {max,min,sin,cos,atan2,PI,hypot}=Math;
  const clamp=(n,lo,hi)=>min(hi,max(lo,n)),delta=a=>atan2(sin(a),cos(a));
  const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch=!!navigator.maxTouchPoints||matchMedia('(pointer:coarse)').matches;
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  const camera=new T.PerspectiveCamera(58,1,.035,185),hero=kit.walker();
  // The walker releases its GPU resources on removal. Move a neutral
  // parent between garage, cabin and car while they share one renderer.
  const passenger=garage?new T.Group():hero;
  if(garage)passenger.add(hero);
  const panel=document.createElement('dialog');
  panel.id='promenade';panel.dataset.place=garage?'parking':'garden';panel.dataset.renderer='3d';
  panel.setAttribute('aria-label',garage?'Подземная парковка':'Зимний сад');
  panel.innerHTML=`
<style>
#promenade[open]{
  --edge:max(clamp(18px,3vw,54px),env(safe-area-inset-left));
  --end:max(var(--edge),env(safe-area-inset-right));
  --top:max(clamp(14px,2.4vh,32px),env(safe-area-inset-top));
  --foot:max(clamp(18px,3.8vh,44px),env(safe-area-inset-bottom));
  --gold:#ffe16a;--shade:0 1px 3px #050917,0 1px 9px #060e22be;
  display:block;position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;
  padding:0;margin:0;border:0;overflow:hidden;background:#101726;color:white;
  font:500 clamp(15px,1.3vw,20px)/1.28 Onest,Arial,sans-serif;
  text-shadow:var(--shade);touch-action:none;user-select:none
}
#promenade [hidden]{display:none!important}
#promenade[open]:focus{outline:none}
#promenade canvas{width:100%;height:100%;position:static;display:block;touch-action:none;cursor:grab}
#promenade canvas:active{cursor:grabbing}
#promenade nav:before{
  content:"";position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(#050c207d,transparent 17%,transparent 79%,#050c2087)
}
#promenade[data-mode=talk] nav:before{background:linear-gradient(#050c204d,transparent 16%)}
#promenade[data-mode=menu] nav:before{
  background:linear-gradient(90deg,#050c20c2,transparent min(630px,120vw)),linear-gradient(#050c2066,transparent 28%)
}
#promenade button{
  position:relative;display:inline-flex;min-height:44px;min-width:44px;padding:.54em .4em;
  cursor:pointer;color:inherit;text-shadow:inherit;font:inherit;letter-spacing:.012em;
  border:0;border-radius:0;background:none;box-shadow:none;
  transition:color .16s
}
#promenade button:focus-visible{outline:1px solid currentColor;outline-offset:3px}
#promenade :is(.pNav,.pExit){position:absolute;top:var(--top)}
#promenade .pNav{left:var(--edge);max-width:calc(100% - var(--edge) - var(--end) - 48px);padding-left:0;gap:.72em}
#promenade .pNav:before,#promenade .pTalk b:before{
  content:"";width:1.55em;height:2px;display:inline-block;background:var(--gold);box-shadow:0 1px 5px #090e1faa
}
#promenade .pNav:after{
  content:"";border:solid var(--gold);border-width:0 1.5px 1.5px 0;width:.42em;height:.42em;
  transform:translateY(-.1em) rotate(45deg);filter:drop-shadow(0 1px 3px #11192d)
}
#promenade .pNav[aria-expanded=true]:after{transform:translateY(.1em) rotate(225deg)}
#promenade .pExit{padding:0;right:var(--end);font-size:26px;font-weight:360}
#promenade .pPin{
  position:absolute;transform:translate(-50%,-100%);white-space:nowrap;pointer-events:auto;
  padding:0 .7em .5em;font-size:clamp(14px,1.15vw,19px);font-weight:560;
  background:radial-gradient(ellipse,#09132a78,transparent 73%);text-shadow:var(--shade),0 0 2px #071221
}
#promenade .pPin:before{
  position:absolute;content:"";bottom:4px;left:.7em;right:.7em;height:1px;
  background:linear-gradient(90deg,transparent,#fff9 32%,#fff9 68%,transparent)
}
#promenade .pPin:after{
  position:absolute;content:"";bottom:1px;left:calc(50% - 3.5px);width:7px;height:7px;
  background:var(--gold);transform:rotate(45deg);box-shadow:0 1px 7px #141731
}
#promenade :is(.pAction,.pPrimary){color:var(--gold);font-weight:620}
#promenade .pAction{
  position:absolute;right:var(--end);bottom:var(--foot);min-height:52px;max-width:56vw;font-size:1.12em
}
#promenade :is(.pAction,.pPrimary,.pBack):after{
  position:absolute;content:"";inset:auto 0 0;height:1px;background:currentColor;box-shadow:0 1px 4px #07122199
}
#promenade .pBack:after{opacity:.55}
#promenade .pHelp{
  position:absolute;left:var(--edge);bottom:var(--foot);display:flex;align-items:center;gap:1.45em;
  font-size:clamp(14px,1.08vw,17px);pointer-events:none
}
#promenade .pHelp b{font-weight:600;color:var(--gold);padding-right:.4em;letter-spacing:.05em}
#promenade .pStick{
  position:absolute;left:var(--edge);bottom:var(--foot);height:108px;width:108px;
  border:1px solid #fff9;border-radius:50%;box-shadow:0 1px 5px #0f172933,inset 0 0 24px #14223a3d
}
#promenade .pStick b{
  position:absolute;pointer-events:none;left:calc(50% - 21px);top:calc(50% - 21px);width:42px;height:42px;
  border:1.5px solid var(--gold);border-radius:50%;background:#ffe36629;box-shadow:0 1px 7px #0c193c55
}
#promenade .pStick b:after{position:absolute;content:"";inset:16px;background:var(--gold);border-radius:50%}
#promenade[data-mode=cabin] .pChoices{
  top:50%;transform:translateY(-50%);left:var(--edge);text-shadow:var(--shade);
  background:radial-gradient(ellipse,#09122594,transparent 76%)
}
#promenade[data-mode=cabin] .pChoices:before{content:'Выбери этаж';font-size:1.35em;font-weight:600;margin-bottom:12px}
#promenade[data-mode=cabin] .pChoices button{border-bottom:1px solid #ffffff4d}
#promenade[data-mode=cabin] .pChoices button:focus-visible{color:var(--gold);outline:0;border-bottom-color:currentColor}
#promenade .pChoices{
  position:absolute;top:calc(var(--top) + 56px);left:var(--edge);display:grid;
  max-width:calc(100% - var(--edge) - var(--end));max-height:calc(100% - var(--top) - var(--foot) - 64px);
  overflow:auto;touch-action:pan-y;padding:3px 4px
}
#promenade .pChoices button{
  justify-content:flex-start;padding:.8em .3em;min-width:min(16em,80vw);touch-action:pan-y;
  border-top:1px solid #ffffff50;text-align:left
}
#promenade .pChoices button:last-child{color:#dbe5f1;font-size:.95em}
#promenade .pChoices button:before{
  content:"";width:.47em;height:.47em;border:solid var(--gold);border-width:1px 1px 0 0;
  transform:rotate(45deg);margin:0 .45em 0 .1em
}
#promenade .pChoices button:last-child:before{transform:rotate(-135deg);border-color:inherit}
#promenade .pTalk{
  position:absolute;inset:auto 0 0;text-align:center;padding:11vh var(--end) var(--foot) var(--edge);
  background:linear-gradient(transparent,#070f2166 46%,#050a19a1)
}
#promenade .pTalk b{
  display:inline-flex;align-items:center;gap:.7em;font-weight:600;font-size:.91em;letter-spacing:.04em;color:var(--gold)
}
#promenade .pTalk p{
  margin:.52em auto .75em;max-width:33em;text-wrap:balance;font-size:clamp(16px,2.4vh,25px);
  line-height:1.4;font-weight:470
}
#promenade .pTalk button{margin:0 .65em;min-width:6.8em}
#promenade button:is(:hover,:active,:focus-visible){color:var(--gold);filter:none}
#promenade button:active{color:white}
@media(max-width:680px),(max-height:510px){
  #promenade[open]{font-size:14px}
  #promenade .pHelp{display:none}
  #promenade .pTalk{padding-top:7vh}
  #promenade .pPin{font-size:14px}
}
@media(max-height:500px) and (min-aspect-ratio:3/2){
  #promenade .pTalk{
    inset:0 55% 0 0;text-align:left;display:flex;flex-flow:row wrap;align-content:center;
    padding:0 0 0 var(--edge);background:linear-gradient(90deg,#060d20ab,#060d2057 76%,transparent)
  }
  #promenade .pTalk p{flex-basis:100%;margin:.65em 0;font-size:15px}
  #promenade .pTalk button{margin:0 1em 0 0}
}
#promenade .pBird{
  z-index:2;position:absolute;right:var(--end);top:calc(var(--top) + 52px);padding:0 6px;
  color:var(--gold);font-weight:620;gap:.55em;background:radial-gradient(ellipse,#09132a78,transparent 71%);
}
#promenade .pBird svg{width:24px;stroke:currentColor;fill:none;stroke-width:1.75;filter:drop-shadow(0 1px 3px #081632)}
#promenade .pBirdBar{position:absolute;z-index:2;left:var(--edge);right:var(--end);bottom:var(--foot);
  display:flex;align-items:center;justify-content:center;flex-wrap:wrap;column-gap:clamp(6px,2.1vw,24px)}
#promenade .pBirdBar button{border-bottom:1px solid #fff9}
#promenade .pBirdBar button:focus-visible{outline-offset:1px}
#promenade .pBirdBar .pSave{color:var(--gold);border-color:currentColor;font-weight:650}
#promenade .pBirdBar span{width:100%;text-align:center;min-height:1.45em}
#promenade[data-mode=finch] nav:before{background:linear-gradient(#050c2066,transparent 18%,transparent 66%,#050c20bc)}
</style>
<button class="pBird" hidden><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 6h4l2-3h6l2 3h4v14H3z"/><circle cx="12" cy="13" r="4"/></svg><span>Со снегирём</span></button>
<div class="pBirdBar" hidden><span role="status"></span><button class="pLens">Ракурс</button><button class="pSave">В Т-Кадр</button><button class="pDownload">Скачать</button></div>
<nav><button class="pNav" aria-expanded="false"></button><button class="pExit" aria-label="Вернуться">×</button></nav>
<button class="pPin" hidden></button><span class="pHelp"><span><b>WASD</b> Идти</span><span><b>Мышь</b> Осмотреться</span><span><b>E</b> Действие</span></span>
<div class="pStick"><b></b></div><button hidden class="pAction"></button>
<div class="pChoices" hidden></div>
<div class="pTalk" hidden><b>Никита · Дрифт-мастер</b><p></p><button class="pPrimary">К машине</button><button class="pBack">Погулять</button></div>`;
  panel.prepend(canvas);
  const find=s=>panel.querySelector(s),nav=find('.pNav'),exit=find('.pExit'),action=find('.pAction'),pin=find('.pPin'),
        help=find('.pHelp'),stick=find('.pStick'),menu=find('.pChoices'),talk=find('.pTalk');
  const ev=new AbortController(),listen=(el,type,fn)=>el.addEventListener(type,fn,{capture:true,signal:ev.signal});
  const player={x:0,z:0},axis={x:0,z:0},keys=new Set(),mark=new T.Vector3(),focus=new T.Vector3();
  let scene,layout,world,shade,feet,level=clamp(-opts.floor-2,0,2),floor,frame,last=0,time=0;
  let yaw,pitch,heading,stride=0,steps=0,boom,walking=[],target,near,speaker,drag,stickId,mode='walk',boardStart=0;
  const extras=new Map();
  let curling=!!opts.curling,boost=0,ride=null;
  // Lift phases use visible time. Keep movement and the rest of the world on
  // the capped simulation step, even when a frame takes hundreds of ms.
  let lift=null,hiddenAt=0;
  function amenity(id,label,x,z,w,d,yaw=0) {
    if(!extras.has(id)){
      const mod=id==='yoga'?window.iskraYoga(T):window.iskraVending(T);
      extras.set(id,{mod,group:mod.build()});
    }
    const {mod,group}=extras.get(id);
    group.position.set(x,0,z);group.rotation.y=yaw;scene.add(group);
    layout.walls.push([x-w/2,x+w/2,z-d/2,z+d/2]);
    const gap=d/2+.92;
    layout.spots.push({id,label,x:x+sin(yaw)*gap,z:z+cos(yaw)*gap,y:1.55,
      anchor:{x,z},r:1.53,mod});
  }
  function enjoy(spot){
    setMode('game');cancelAnimationFrame(frame);
    spot.mod.open({renderer,reduce,sound,skin:opts.skin,done(result){
      if(mode==='end')return;
      if(result){
        if(spot.id==='vendo'){boost=60;window.iskraLife?.snack()}
        window.iskraMilestone?.(spot.id);
      }
      if(renderer.getContext().isContextLost()){fallback();return}
      last=0;setMode('walk');fit();frame=requestAnimationFrame(loop);
    }});
  }
  const bird=find('.pBird'),bar=find('.pBirdBar'),saved=bar.querySelector('span');
  if(!touch)bird.lastElementChild.textContent='F  ·  Со снегирём';
  let lensIndex=0;
  find('.pLens').onclick=()=>{lensIndex=(lensIndex+1)%3;saved.textContent='';view(0)};
  function portrait(){
    if(mode!=='walk'||bird.hidden)return;
    lensIndex=0;setMode('finch');view(0);saved.textContent='';
    find('.pSave').focus({preventScroll:true});
  }
  bird.onclick=portrait;
  // Photograph the live scene from the same lens twice. The small background
  // buffer softens lanterns and street detail, while the coat, feathers and
  // eyes are still rendered at the full pixel density of the player's screen.
  let optical;
  function getLens(){
    if(!optical){
      const far=new T.WebGLRenderTarget(32,32),blurred=new T.WebGLRenderTarget(32,32,{depthBuffer:false});
      const bokeh=new T.Scene(),aperture=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
        uniforms:{frame:{value:far.texture},extent:{value:{x:0,y:0}}},
        vertexShader:`varying vec2 st;
          void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
        fragmentShader:`varying vec2 st;
          uniform sampler2D frame;
          uniform vec2 extent;
          void main(){
            vec3 total=vec3(0.);
            float sum=0.;
            for(int i=0;i<32;i++){
              float u=float(i)+.5;
              vec2 p=vec2(cos(u*2.39996),sin(u*2.39996))*sqrt(u/32.);
              vec3 col=texture2D(frame,st+extent*p).rgb;
              float weight=1.+1.8*pow(max(col.r,max(col.b,col.g)),3.);
              total+=col*weight;sum+=weight;
            }
            gl_FragColor=vec4(total/sum*.72,1.);
          }`
      }));
      aperture.frustumCulled=false;bokeh.add(aperture);
      optical={far,blurred,bokeh,aperture};
    }
    return optical;
  }
  let prepared=false;
  function prepareLens(){
    if(prepared)return;
    prepared=true;
    if(!renderer.extensions.has('KHR_parallel_shader_compile'))return;
    // Rendering to a texture selects different shader variants than the
    // main view. Link them while the bird is still approaching the horn.
    const {far,blurred,bokeh}=getLens();
    try{
      const backdrop=new T.Group();
      for(const object of scene.children){
        if(object!==hero&&object!==layout.finch&&!object.isLight)backdrop.children.push(object);
      }
      renderer.setRenderTarget(far);renderer.compile(backdrop,camera,scene);
      renderer.setRenderTarget(blurred);renderer.compile(bokeh,camera);
    }catch{/* Fall back to the normal first draw. */}
    finally{renderer.setRenderTarget(null)}
  }
  function paint(){
    layout.beforeDraw?.(camera);
    if(mode!=='finch'){renderer.render(scene,camera);return}
    const w=max(32,Math.ceil(canvas.width/4)),h=max(32,Math.ceil(canvas.height/4));
    const {far,blurred,bokeh,aperture}=getLens(),back=scene.background,hidden=[];
    const perch=layout.finch;
    far.setSize(w,h);blurred.setSize(w,h);
    const radius=.026*min(w,h);
    const lens=aperture.material.uniforms.extent.value;lens.x=radius/w;lens.y=radius/h;
    try{
      hero.visible=perch.visible=false;renderer.setRenderTarget(far);renderer.render(scene,camera);
      renderer.setRenderTarget(blurred);renderer.render(bokeh,camera);
      for(const obj of scene.children){
        if(!obj.visible||obj.isLight)continue;
        hidden.push(obj);obj.visible=false;
      }
      hero.visible=perch.visible=true;
      scene.background=blurred.texture;
      renderer.setRenderTarget(null);renderer.render(scene,camera);
    }finally{
      renderer.setRenderTarget(null);
      hero.visible=perch.visible=true;
      for(const o of hidden)o.visible=true;
      scene.background=back;
    }
  }
  function releaseLens(){
    if(!optical)return;
    const {far,blurred,aperture}=optical;
    far.dispose();blurred.dispose();aperture.geometry.dispose();aperture.material.dispose();
    optical=null;
  }
  function snapshot(){
    const out=document.createElement('canvas'),ratio=renderer.getPixelRatio(),aspect=camera.aspect;
    const w=panel.clientWidth,h=panel.clientHeight;
    out.width=out.height=1080;
    try{
      // Keep square prints sharp on a narrow phone. Restore both the viewport
      // and the live camera before returning to the animation loop.
      renderer.setDrawingBufferSize(1080,1080,1);camera.aspect=1;
      view(0);paint();
      out.getContext('2d').drawImage(canvas,0,0);
      return out;
    }finally{
      renderer.setDrawingBufferSize(w,h,ratio);
      camera.aspect=aspect;view(0);paint();
    }
  }
  find('.pSave').onclick=()=>{
    try{
      const data=snapshot().toDataURL('image/jpeg',.9);
      if(!data.startsWith('data:image/jpeg;base64,'))throw Error();
      localStorage.setItem('iskra.garden.finch.1',data);
      saved.textContent='Снимок в ленте Т-Кадра';
    }catch{saved.textContent='Нет места в альбоме. Скачай снимок.'}
  };
  find('.pDownload').onclick=()=>{
    try{
      const link=document.createElement('a');
      link.href=snapshot().toDataURL('image/png');link.download='Искра и снегирь.png';link.click();
    }catch{saved.textContent='Не удалось сохранить снимок'}
  };
  const sound=()=>typeof opts.sound==='function'?opts.sound():opts.sound;
  // Mono source material shared for the lifetime of the existing Web Audio context.
  function winterSound(ctx,id){
    const rate=24000,tau=2*PI,{exp}=Math;
    const duration={wind:4.08,bell:2.02,steam:2.6,ice:1.17,net:.52,pine:2.44,wings:.7,pour:2.17,tile:.196,wood:.248,snow:.26}[id];
    const buffer=ctx.createBuffer(1,Math.ceil(rate*duration),rate),a=buffer.getChannelData(0);
    let low=0,mid=0,air=0,pop=0,phase=0;
    const drops=[];
    if(id==='pour'){
      for(let t=.18;t<1.53;t+=.006+.012*Math.random()){
        const hz=280+200*(t-.18)+Math.random()*1230;
        drops.push([t,hz,.029+.071*Math.random()]);
      }
      drops.push([1.558,925,.16],[1.658,1140,.14]);
    }
    for(let i=0;i<a.length;i++){
      const t=i/rate,u=t/duration,w=tau*t,n=2*Math.random()-1;
      air+=.52*(n-air);mid+=.19*(air-mid);low+=.053*(mid-low);
      if(id==='wind'){
        // Broad winter air with a faint whistle through glass, no abrupt gust.
        phase+=tau/rate*(213+11*sin(.34*w)+5*sin(.59*w));
        const wash=sin(PI*u)**.91*(.76+.12*sin(.44*w)+.11*sin(.91*w));
        a[i]=wash*(.43*low+.046*(mid-low)+.011*air+.026*mid*sin(phase)+.014*sin(phase)+.006*sin(1.497*phase));
      }else if(id==='snow'){
        pop=Math.random()<.008?.32+Math.random()*.57:pop*.978;
        a[i]=sin(PI*u)**1.37*(.39*(mid-low)+.31*pop*n)+(.8*low+.094*sin(105*w))*exp(-17*t);
      }else if(id==='tile'||id==='wood'){
        // Separate contacts of the split hoof, softer high end over boards.
        const plank=id==='wood',k=max(0,t-.034);
        const first=.28*mid+.52*low+.27*sin((plank?116:148)*w)+.091*sin((plank?348:479)*w);
        const second=.3*mid+.1*air+.11*sin(tau*(plank?255:517)*k);
        const grip=min(1,t*245);
        a[i]=grip*(first*exp(-(plank?32:44)*t)+.19*air*exp(-154*t))+
          min(1,k*450)*second*exp(-(plank?48:61)*k)+
          (plank?.084*sin(88*w)*exp(-17*t):.046*(mid-low)*sin(PI*u)**1.45);
      }else if(id==='pour'){
        const f=clamp((t-.18)/1.36,0,1),flow=sin(PI*f)**.26;
        phase+=tau/rate*(425+222*f*f);
        const turn=max(0,t-1.465),cup=max(0,t-1.558);
        a[i]=(.38*sin(465*w)+.6*air)*exp(-55*t)+.21*sin(1737*w)*exp(-29*t)+
          flow*((.36+.056*sin(6.7*w))*mid+.12*(n-air)+(.026+.36*low)*sin(phase))+
          .31*sin(3481*turn)*exp(-62*turn)+
          (.142*sin(tau*1209*cup)+.07*sin(tau*2243*cup))*exp(-9*cup);
      }else if(id==='bell'){
        // A struck hollow brass tube. Upper modes fade before the fundamental.
        const h=659.26*w;
        a[i]=min(1,t*170)*(.36*exp(-2.17*t)*(sin(h)+.26*sin(h*1.003))+
          .18*exp(-2.9*t)*sin(.5*h)+.135*exp(-4.8*t)*sin(2.758*h)+.049*exp(-6*t)*sin(5.408*h))+
          .16*air*exp(-140*t);
      }else if(id==='wings'){
        const beat=max(0,sin(5.56*w))**1.8;
        a[i]=sin(PI*u)*beat*(.49*(mid-low)+.14*air+.61*low);
      }else if(id==='ice'){
        // A short squeak and a descending resonance of the frozen sheet.
        phase+=tau/rate*(233+1690*exp(-19*t));
        a[i]=.193*sin(phase)*exp(-9*t)+.18*mid*exp(-24*t)+.18*sin(138*w)*exp(-4.4*t);
        for(const after of [.094,.137,.26])if(t>=after){
          const k=t-after;
          a[i]+=(.21*air+.18*sin(4980*k))*exp(-43*k);
        }
      }else if(id==='net'){
        const k=max(0,t-.083);
        a[i]=(.56*sin(182*w)+.17*sin(362*w)+.59*mid)*exp(-37*t)+
          .18*sin(698*w)*exp(-12*t)+(.33*sin(1130*k)+.21*low)*exp(-30*k);
      }else if(id==='steam'){
        const puff=.75+.12*sin(2.6*w)+.08*sin(4*w)+.05*sin(.83*w);
        pop=Math.random()<.0012?.3:pop*.99;
        a[i]=sin(PI*u)**.52*(puff*(.27*(air-mid)+.066*n+.062*mid)+pop*sin(512*w));
      }else{
        const gust=sin(PI*u)**1.37*(.71+.28*sin(.86*w)+.09*sin(2.3*w));
        pop=Math.random()<.0014?.31:pop*.983;
        a[i]=gust*(.53*low+.17*(mid-low)+.11*air+pop*(n-low));
      }
      a[i]*=min(1,t*670,(duration-t)*42);
    }
    for(const [at,hz,level] of drops){
      const offset=Math.floor(at*rate);
      for(let j=0;j<.082*rate;j++){
        const s=j/rate;
        a[offset+j]+=level*sin(tau*hz*s*(1+7*s))*min(1,s*1000)*exp(-62*s);
      }
    }
    return buffer;
  }
  const pending={};
  const firs=[[-13,16.9],[-13,-9.6],[-10,-18.54],[-3.78,17.43],[13,10.6],[13,-4.7],[10,-18.54],[1.7,17.26]];
  function winterWalk(mix){
    if(!mix)return;
    const ringing=new Set(),rand=Math.random;
    let indoors=0,flapping=false,carry=0,prevX=player.x,prevZ=player.z;
    // The listener faces along (sin(yaw), -cos(yaw)), including during free look.
    function locate(source){
      const dx=source.x-player.x,dz=source.z-player.z,r=hypot(dx,dz);
      const front=(dx*sin(yaw)-dz*cos(yaw))/(r+.8);
      source.pan=(dx*cos(yaw)+dz*sin(yaw))/(r+.87);
      const cover=source.id==='bell'?1:1-.73*indoors;
      source.level=source.power*cover*(.88+.12*front)*max(0,1-(r/source.reach)**2)**2;
    }
    function emit(id,x,z,reach,power,pitch=1,wait=0){
      const source={id,x,z,reach,power};
      locate(source);
      const v=mix.cue(id,source.level,source.pan,wait,pitch,winterSound);
      if(!v)return;
      source.voice=v;ringing.add(source);
      v.src.addEventListener('ended',()=>ringing.delete(source),{once:true});
      return true;
    }
    function approach(id,x,z,radius,level,pause,spread){
      if(mix.now<(pending[id]||0)||hypot(x-player.x,z-player.z)>radius*.89)return;
      if(emit(id,x,z,radius,level*(.83+.17*rand()),.87+.24*rand()))
        pending[id]=mix.now+pause+spread*rand();
    }
    function chime(which,x,z){
      const id='chime'+which;
      if(mix.now<(pending[id]||0)||hypot(x-player.x,z-player.z)>6.3)return;
      const note=which?1.122:.841;
      if(emit('bell',x,z,7.3,.063,note)){
        layout.chime?.(which,time);
        emit('bell',x,z,7.3,.043,note*(rand()<.5?1.26:1.498),.19+.23*rand());
        pending[id]=mix.now+5.9+rand()*5;
      }
    }
    // Stagger the notes to leave voices free for footsteps and the room.
    const tune=[[0,0],[.44,3],[.81,7],[1.45,12],[2.12,10],[2.54,7],[3.1,3],[3.53,5],[3.94,0]];
    let began=0,note=tune.length;
    function musicBox(){
      began=mix.now;note=0;pending.chime1=began+6;
    }
    function tick(seated){
      const {x,z}=player,now=mix.now;
      while(note<tune.length&&began+tune[note][0]<now+.135){
        const [at,key]=tune[note++];
        emit('bell',0,-18.79,8,.058,2**((key-3)/12),max(0,began+at-now));
      }
      const deck=Math.abs(x)<5.96&&z< -14.42;
      const surface=deck?'wood':layout.paved(x,z)?'tile':'snow';
      indoors=deck?min(1,(-14.42-z)*1.3):0;
      mix.walk(player,-yaw,surface,.83-.64*indoors,null,seated&&!birdSeated,winterSound);
      // A few grains fall from the hooves on the first paved steps.
      if(surface==='snow')carry=1.72;
      else if(carry>0){
        const d=hypot(x-prevX,z-prevZ);
        if(d>0&&Math.floor(carry)!==Math.floor(max(0,carry-d)))
          mix.cue('snow',.067,.06,.02,1.12+.09*rand(),winterSound);
        carry=max(0,carry-d);
      }
      prevX=x;prevZ=z;
      for(const source of ringing){
        locate(source);
        const {side,gain}=source.voice;
        side?.pan.setTargetAtTime(source.pan,now,.047);
        gain.gain.setTargetAtTime(source.level,now,.072);
      }
      const bird=layout.finch.position,flying=!seated&&bird.y>1.13;
      if(flying&&!flapping)emit('wings',bird.x,bird.z,5.1,.121,.91+.2*rand());
      flapping=flying;
      chime(0,-9.52,6.6);chime(1,0,-14.4);
      approach('steam',-3.3,11.46,6.2,.064,2.1,.32);
      approach('ice',-11.45,clamp(z,-5.15,9.3),6.2,.096,2.9,3.8);
      approach('net',x<0?-5:5,0,5.1,.105,3.35,3.5);
      for(const [tx,tz] of firs)approach('pine',tx,tz,9.65,.072,1.91,.54);
    }
    return {tick,musicBox,stop:mix.stop,pour:()=>emit('pour',-3.3,11.46,5.2,.128)};
  }
  let gardenWalk,birdSeated=false;
  function hush(){gardenWalk?.stop();gardenWalk=null}
  function wake(){
    if(panel.open&&!garage&&mode==='walk'&&sound()&&!document.hidden)window.iskraBridge.unlock();
  }
  listen(window,'keydown',wake);listen(panel,'pointerdown',wake);listen(panel,'pointerup',wake);
  let walkTap=null;
  function clearGesture(){
    walkTap=null;drag=null;stickId=null;axis.x=axis.z=0;
    stick.firstChild.style.transform='';
  }
  listen(matchMedia('(orientation: landscape)'),'change',clearGesture);
  function reset(){
    keys.clear();clearGesture();walking=[];
  }
  function fit(){
    if(mode==='game'||mode==='end')return;
    const w=panel.clientWidth,h=panel.clientHeight;
    if(!w||!h)return;
    const ratio=garage?window.iskraDrift.scale(w,h,1.7,2350000):
      window.iskraGarden.scale(w,h,1.7,2350000);
    if(renderer.getPixelRatio()!==ratio||canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))
      renderer.setDrawingBufferSize(w,h,ratio);
    camera.aspect=w/h;
    camera.near=.035;camera.far=185;camera.zoom=1;
    camera.updateProjectionMatrix();
    // The loop is idle while the call, panel or trip is paused.
    if(ride?.trip)ride.trip.redraw();
    else if(lift?.paused||mode==='menu'||mode==='liftReady'||mode==='cabin'){
      if(ride)drawCabin();
      else {view(0);paint()}
    }
  }
  function disposePlace(transfer=false){
    if(!scene)return;
    releaseLens();passenger.removeFromParent();
    for(const {mod,group} of extras.values()){
      if(transfer)group.removeFromParent();
      else mod.dispose?.();
    }
    dropCabin();
    world?.pavel?.body.removeFromParent();world?.pavel?.shadow.removeFromParent();
    if(!transfer)layout?.dispose?.();
    const resources=new Set();
    scene.traverse(o=>{
      if(o.isInstancedMesh)resources.add(o);
      if(o.geometry)resources.add(o.geometry);
      for(const m of [].concat(o.material||[])){
        resources.add(m);for(const v of Object.values(m))if(v?.isTexture)resources.add(v);
      }
    });
    resources.forEach(o=>o.dispose());
    scene.clear();renderer.renderLists.dispose();
  }
  function changeFloor(next){
    const fleet=layout?.takeFleet?.();
    disposePlace(!!fleet);level=next;floor=-2-level;reset();cornerCache.clear();
    scene=new T.Scene();
    layout=garage?window.iskraDrift.parking({T,scene,level,fleet}):window.iskraWinter({T,scene,padelOnly:direct&&!curling});
    if(!direct){
      if(garage)amenity('vendo','Выбрать перекус',-3.84,14.55,1.26,.86,PI);
      else {
        amenity('yoga','Заняться йогой',7.46,12.81,4,2.6);
        amenity('vendo','Выбрать перекус',-5.67,18.96,1.26,.86,PI);
      }
    }
    const pavel=garage?null:kit.playerPavel(scene);
    const coach=garage?scene.getObjectByName('Никита'):null;
    world={T,scene,renderer,camera,hero,passenger,pavel,coach,racers:layout.racers,court:layout.court,rink:layout.rink,tick:t=>layout.tick(t,player,false)};
    const tex=document.createElement('canvas');tex.width=tex.height=96;
    const ctx=tex.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48);
    g.addColorStop(0,'#000416b3');g.addColorStop(.52,'#03081b65');g.addColorStop(1,'#0a0c1a00');
    ctx.fillStyle=g;ctx.fillRect(0,0,96,96);
    shade=new T.Mesh(new T.PlaneGeometry(1.05,1.47),new T.MeshBasicMaterial({map:new T.CanvasTexture(tex),transparent:true,depthWrite:false}));
    shade.rotation.x=-PI/2;scene.add(shade,passenger);
    feet=hero.userData.legs.map(()=>{const foot=shade.clone();scene.add(foot);return foot});
    [player.x,player.z,yaw]=layout.spawn;pitch=0;heading=yaw;boom=3.12;
    target=layout.spots[0];near=null;stride=0;
    nav.textContent=garage?'Парковка  −'+(level+2)+'  ·  '+['Подкова','Змейка','Шпильки'][level]:'Зимний сад';
    panel.dataset.floor=garage?floor:1;
    if(pavel){pavel.x=.75;pavel.z=-6;pavel.body.position.set(.75,.018,-6);pavel.shadow.visible=true}
    fit();setMode('walk');
  }
  function setMode(next){
    if(next!=='walk'&&next!=='finch')hush();
    if(mode==='finch'&&next!=='finch')releaseLens();
    // The pickers and the open doors keep a static frame. Resize still
    // redraws it. Don't restart under a nested Backrooms visit.
    if(next==='menu'||next==='cabin')cancelAnimationFrame(frame);
    else if(mode==='menu'||mode==='liftReady'||mode==='cabin'&&next!=='game'){last=0;frame=requestAnimationFrame(loop)}
    reset();mode=panel.dataset.mode=next;
    const walk=mode==='walk';
    menu.hidden=mode!=='menu';nav.setAttribute('aria-expanded',String(!menu.hidden));
    talk.hidden=mode!=='talk';nav.hidden=!walk&&menu.hidden;exit.hidden=mode==='boarding'||mode==='game'||mode==='liftRide';
    if(mode==='cabin'||mode.startsWith('lift'))exit.hidden=true;
    action.hidden=pin.hidden=true;help.hidden=!walk||touch;stick.hidden=!touch||!walk;
    bird.hidden=true;bar.hidden=mode!=='finch';
    if(walk)panel.focus({preventScroll:true});
  }
  function close(notify=true){
    if(mode==='end')return;
    lift?.dispose();lift=null;
    hush();mode='end';cancelAnimationFrame(frame);watch.disconnect();ev.abort();
    disposePlace();
    if(garage)hero.removeFromParent();
    const lost=renderer.getContext().isContextLost();
    renderer.dispose();
    if(!lost)renderer.forceContextLoss();
    panel.close();panel.remove();if(notify)opts.close();
  }
  function play(){
    setMode('game');cancelAnimationFrame(frame);shade.visible=false;
    feet.forEach(foot=>foot.visible=false);
    layout.beforeRide?.();
    const done=finishedFlat=>{
      // The rink and court can continue in 2D after a loss. Exit only once.
      if(!garage&&finishedFlat===true){close();return}
      // Drift handles context loss on our canvas itself. Closing its 2D
      // fallback must not immediately launch a second race.
      if(renderer.getContext().isContextLost())return garage?close():fallback();
      if(direct){close();return}
      if(passenger.parent!==scene)scene.add(passenger);
      hero.visible=shade.visible=true;hero.scale.setScalar(.54);hero.rotation.set(0,PI-heading,0);
      if(world.pavel){
        const p=world.pavel;p.body.visible=p.shadow.visible=true;p.body.position.set(.75,.018,-6);
        p.x=.75;p.z=-6;p.yaw=0;p.motion=0;p.body.rotation.set(0,0,0);
      }
      layout.afterRide?.();last=0;setMode('walk');fit();frame=requestAnimationFrame(loop);
    };
    const game=garage?window.iskraDrift:curling?window.iskraCurling:window.iskraGarden;
    game.open({sound:opts.sound,skin:opts.skin,floor,direct,world,close:done});
  }
  const clearance=.3;
  function inside(x,z,pad=clearance,walls=layout.walls){
    const [l,r,n,s]=layout.bounds;
    if(!(x>l+pad&&x<r-pad&&z>n+pad&&z<s-pad))return false;
    for(let i=0;i<walls.length;i++){
      const wall=walls[i];
      if(x>wall[0]-pad&&x<wall[1]+pad&&z>wall[2]-pad&&z<wall[3]+pad)return false;
    }
    return true;
  }
  // Endpoints are inside the rectangular map. Intersect the whole segment
  // with each padded wall instead of sampling every few centimetres.
  function clearPath(a,b){
    const dx=b.x-a.x,dz=b.z-a.z;
    for(const wall of layout.walls){
      const l=wall[0]-clearance,r=wall[1]+clearance,n=wall[2]-clearance,s=wall[3]+clearance;
      if(a.x<=l&&b.x<=l||a.x>=r&&b.x>=r||a.z<=n&&b.z<=n||a.z>=s&&b.z>=s)continue;
      if(!dx||!dz)return false;
      const x0=(l-a.x)/dx,x1=(r-a.x)/dx,z0=(n-a.z)/dz,z1=(s-a.z)/dz;
      if(max(min(x0,x1),min(z0,z1))<min(max(x0,x1),max(z0,z1)))return false;
    }
    return true;
  }
  // Obstacles stay fixed until we change floors. Keep only the two corner
  // lists for this floor. A tap or a moving player still gets a fresh path.
  const cornerCache=new Map();
  let approach;
  function go(spot){
    setMode('walk');target=spot;
    // E can arrive before the next frame updates the proximity prompt.
    // Don't reopen Nikita's dialogue after choosing to walk to the car.
    if(near&&spot.id&&near!==spot){near=null;panel.dataset.near=''}
    approach=spot.id==='tea'||spot.id==='sun'?spot.anchor:null;
    if(!inside(spot.x,spot.z))return;
    if(clearPath(player,spot)){walking=[spot];return}
    // Wide turns first. Between the greenhouse planters a 70 cm gap is
    // walkable, but has no room for the usual 46 cm waypoint margin.
    for(const margin of [.46,clearance+.02]){
      let corners=cornerCache.get(margin);
      if(!corners){
        corners=[];
        for(const [a,b,c,d] of layout.walls)for(const x of [a-margin,b+margin])for(const z of [c-margin,d+margin]){
          if(inside(x,z))corners.push([x,z]);
        }
        cornerCache.set(margin,corners);
      }
      walking=waypoints(player,spot,corners,clearPath)||[];
      if(walking.length)return;
    }
  }
  function callLift(){
    setMode('liftCall');yaw=heading=PI;pitch=0;
    layout.setLift(false);
    if(sound())window.iskraBridge.effect('click');
    lift=window.iskraLift.panel({
      from:floor,limited:!window.iskraLife.fullOffice,
      onEnter:enterLift,onSelect:travel,onCancel:leaveLift,
      onBackrooms:after=>{
        setMode('game');cancelAnimationFrame(frame);
        opts.backrooms(()=>{
          if(renderer.getContext().isContextLost()){fallback();return}
          last=0;setMode('cabin');fit();after();
        });
      }
    });
  }
  function dropCabin(){
    if(!ride)return;
    ride.trip?.dispose();
    if(passenger.parent===ride.room)scene.add(passenger);
    const set=new Set();
    ride.room.traverse(o=>{
      if(o.geometry)set.add(o.geometry);
      if(o.isInstancedMesh)set.add(o);
      if(o.material){set.add(o.material);if(o.material.map)set.add(o.material.map)}
    });
    set.forEach(o=>o.dispose());ride=null;
  }
  function enterLift(){
    setMode('liftEnter');
    player.x=0;player.z=14.42;
  }
  function chooseInside(){
    const room=new T.Scene(),pose=window.iskraCabin(T,room,true);
    ride={room,pose,to:floor};
    room.add(passenger);
    setMode('cabin');drawCabin();lift.choose();
  }
  function travel(to){
    lift=null;ride.to=to;setMode('liftRide');
    if(to>=3&&to<=5)window.iskraFloors.prepare(to);
    if(reduce){arrive();return}
    if(sound())window.iskraBridge.effect('slide');
    ride.trip=window.iskraLift.parkingRide({ride:drawRide},floor,to,opts.skin,fx=>{
      if(sound())window.iskraBridge.effect(fx);
    });
  }
  function leaveLift(){
    lift=null;dropCabin();layout.setLift(false);
    player.x=0;player.z=14.42;setMode('walk');fit();
  }
  function arrive(){
    const to=ride.to;
    if(to<0){changeFloor(-to-2);return}
    close();
    if(window.iskraLife.fullOffice)window.iskraLife.returnOffice(to);
    else window.iskraFloors.open({floor:to,entry:'arrival',skin:opts.skin,sound:opts.sound});
  }
  function drawCabin(){
    drawRide({x:.13,z:.2,angle:PI,stride:0},time,floor,0,.94,0,floor);
  }
  function drawRide(actor,t,number,direction,open,progress,to){
    ride.pose(number,direction,open,progress,to);
    hero.visible=true;hero.rotation.set(0,actor.angle,0);hero.position.set(actor.x,.018,actor.z);
    kit.poseWalker(hero,reduce?0:t,actor.stride,opts.skin||0);
    const portrait=clamp((1.08-camera.aspect)/.58,0,1),x=actor.x*portrait*.8;
    camera.fov=48+portrait*10;
    camera.position.set(x,1.58,max(3.3+portrait*.75,1.52/camera.aspect)+actor.z*.69);
    camera.lookAt(x,1.09,-.6+actor.z*.69);camera.updateProjectionMatrix();
    renderer.render(ride.room,camera);
  }
  function choices(){
    setMode('menu');menu.replaceChildren();
    function item(label,fn){
      const b=document.createElement('button');b.textContent=label;b.onclick=fn;menu.append(b);
    }
      for(const s of layout.spots){
        if(s.id==='east')continue;
        const names={sun:'В оранжерею',tea:'Чай с облепихой',vendo:'К автомату с едой',yoga:'Йога в саду',car:'К машине',coach:'К Никите',lift:'К лифту',court:'К корту',rink:'Кёрлинг у ёлки',exit:'К входу в офис',tree:'К ёлке',bench:'В беседку'};
        item(names[s.id]||s.label,()=>go(s));
      }
    item('Назад',()=>setMode('walk'));menu.firstChild.focus();
  }
  let teaUntil=-1,orbitUntil=-1;
  function use(spot){
    if(!spot||mode!=='walk')return;
    if(dist(player,spot)>spot.r){go(spot);return}
    if(spot.id==='exit')return close();
    if(spot.id==='sun'){
      if(layout.windUp(time)){
        walking=[];orbitUntil=time+5;
        if(sound())gardenWalk?.musicBox();
      }
      return;
    }
    if(spot.id==='tea'){
      if(layout.pour(time)){
        walking=[];teaUntil=time+2.42;
        boost=max(boost,18);
        if(sound())gardenWalk?.pour?.();
      }
      return;
    }
    if(spot.id==='lift')return callLift();
    if(spot.mod)return enjoy(spot);
    if(spot.id==='coach'){
      speaker=spot;setMode('talk');
      talk.querySelector('p').textContent=spot.lines.join(' ');
      talk.querySelector('button').focus();return;
    }
    curling=spot.id==='rink';
    if(reduce){play();return}
    setMode('boarding');boardStart=performance.now();
  }
  function dismiss(){
    if(mode==='cabin'||mode.startsWith('lift'))return leaveLift();
    if(mode==='game')return;
    if(mode==='walk')close();else if(mode!=='boarding')setMode('walk');
  }
  nav.onclick=()=>menu.hidden?choices():setMode('walk');exit.onclick=dismiss;
  action.onclick=()=>mode==='liftReady'?enterLift():use(near||target);pin.onclick=()=>use(near||target);
  // A second thumb gets no native click while steering or looking around,
  // even in the portrait controls after the joystick has disappeared.
  // Only commit on release, and never activate a new prompt walked into.
  listen(panel,'touchstart',e=>{
    walkTap=null;
    if(e.touches.length!==2)return;
    const button=e.target.closest('button');
    if(!button)return;
    if(mode==='walk'){
      if(![action,pin,nav,bird,exit].includes(button))return;
      // Choosing a route resets the movement axes. The original thumb
      // may still be on the joystick or canvas after reaching the lift.
      if(stickId==null&&!drag&&![...e.touches].some(t=>t.target===canvas||stick.contains(t.target)))return;
    }else if(mode!=='menu'&&mode!=='talk'&&mode!=='finch')return;
    if(drag)drag.tap=false;
    walkTap={button,id:e.changedTouches[0].identifier,mode,near,target};
  });
  listen(panel,'touchcancel',()=>{walkTap=null});
  listen(panel,'touchend',e=>{
    if(!walkTap)return;
    const t=e.changedTouches[0],start=walkTap;
    if(t.identifier!==start.id)return;
    walkTap=null;
    if(!e.cancelable)return;
    e.preventDefault();
    const {button}=start;
    if(mode!==start.mode||button.hidden)return;
    if((button===action||button===pin)&&(near!==start.near||target!==start.target))return;
    if(button.contains(document.elementFromPoint(t.clientX,t.clientY)))button.click();
  });
  find('.pPrimary').onclick=()=>go(layout.spots[0]);find('.pBack').onclick=()=>setMode('walk');
  panel.oncancel=e=>{e.preventDefault();dismiss()};
  const steering=['KeyW','KeyS','KeyA','KeyD','KeyQ','KeyR','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
  listen(window,'keydown',e=>{
    if(!panel.open||mode==='game')return;
    e.stopImmediatePropagation();
    if(e.code==='Escape'){e.preventDefault();if(!e.repeat)dismiss();return}
    // The route menu and Nikita move focus to the first choice on entry.
    if(e.repeat&&['Enter','NumpadEnter','Space'].includes(e.code)){e.preventDefault();return}
    if(mode==='walk'&&e.code==='KeyF'&&!bird.hidden&&!e.ctrlKey&&!e.metaKey){
      e.preventDefault();if(!e.repeat)portrait();return;
    }
    if(mode!=='walk')return;
    if(e.code==='Tab')return;
    const activate=['Enter','NumpadEnter','Space'].includes(e.code);
    if(activate&&e.target.tagName==='BUTTON')return;
    if(e.code==='KeyE'||activate){
      e.preventDefault();if(!e.repeat)use(near||target);return;
    }
    if(e.code==='KeyL'||e.code==='KeyJ'){if(!e.repeat)choices();return}
    if(steering.includes(e.code)||e.code==='ShiftLeft'||e.code==='ShiftRight'){
      if(drag&&steering.includes(e.code))drag.tap=false;
      e.preventDefault();keys.add(e.code);walking=[];
    }
  });
  listen(window,'keyup',e=>{if(panel.open&&mode!=='game'){e.stopImmediatePropagation();keys.delete(e.code)}});
  listen(window,'blur',e=>{if(e.target===window)reset()});
  listen(document,'visibilitychange',()=>{
    hush();reset();last=0;
    if(document.hidden)hiddenAt=performance.now();
    else if(mode==='boarding')boardStart+=performance.now()-max(hiddenAt,boardStart);
  });
  listen(window,'pagehide',hush);
  function stickMove(e){
    if(e.pointerId!==stickId)return;
    const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2;
    const d=max(36,hypot(x,z));axis.x=x/d;axis.z=z/d;
    stick.firstChild.style.transform='translate('+axis.x*34+'px,'+axis.z*34+'px)';
  }
  stick.onpointerdown=e=>{
    if(mode!=='walk'||stickId!=null)return;
    if(drag)drag.tap=false;
    stickId=e.pointerId;walking=[];stick.setPointerCapture(stickId);stickMove(e);
  };
  stick.onpointermove=stickMove;
  stick.onlostpointercapture=stick.onpointercancel=stick.onpointerup=e=>{
    if(stickId!==e.pointerId)return;stickId=null;axis.x=axis.z=0;stick.firstChild.style.transform='';
  };
  const nearPress=e=>hypot(e.clientX-drag.x,e.clientY-drag.y)<8;
  canvas.onpointerdown=e=>{
    if(mode==='menu'){setMode('walk');return}
    if(mode!=='walk'||drag)return;
    canvas.setPointerCapture(e.pointerId);
    // While steering, the other hand controls the camera. A short drag
    // must not start an auto-walk and release the stick or held keys.
    const tap=stickId==null&&!steering.some(code=>keys.has(code));
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,tap};
  };
  canvas.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    // Looking around and returning to the starting point is still a drag.
    if(!nearPress(e))drag.tap=false;
    // Keep the press point for tap detection. Apply only the new delta so
    // reversing at a tilt limit works immediately and preserves key turns.
    yaw+=(drag.lastX-e.clientX)*.006;
    pitch=clamp(pitch+(e.clientY-drag.lastY)*.003,-.27,.45);
    drag.lastX=e.clientX;drag.lastY=e.clientY;
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
    if(drag?.id!==e.pointerId)return;
    const click=drag.tap&&e.type==='pointerup'&&nearPress(e);
    drag=null;
    if(!click)return;
    const x=e.clientX,y=e.clientY;
    const w=panel.clientWidth,h=panel.clientHeight;
    // Nearby targets overlap on screen. Aim at Nikita's torso, not the
    // empty spot where the player stops to talk to him.
    let hit=null,best=54*54;
    for(const s of layout.spots){
      const point=s.id==='tea'||s.id==='sun'?s.anchor:s;
      if(s.id==='coach')mark.set(s.eye[0],s.y*.63,s.eye[2]);
      else mark.set(point.x,point===s?s.y*.63:s.y,point.z);
      mark.project(camera);
      if(mark.z>=1)continue;
      const dx=(mark.x+1)*w/2-x,dy=(1-mark.y)*h/2-y,d=dx*dx+dy*dy;
      if(d<best){hit=s;best=d}
    }
    if(hit){use(hit);return}
    mark.set(x/w*2-1,1-y/h*2,.5).unproject(camera).sub(camera.position);
    if(mark.y>=0)return;
    mark.multiplyScalar(-camera.position.y/mark.y).add(camera.position);
    if(inside(mark.x,mark.z)){
      const previous=target;go({x:mark.x,z:mark.z});target=previous;
    }
  };
  const key=(a,b)=>Number(keys.has(a)||keys.has(b));
  function step(dt){
    let x=0,z=0,remaining=Infinity;
    if(mode==='walk'){
      const turn=key('ArrowRight','KeyR')-key('ArrowLeft','KeyQ');
      if(turn){yaw+=turn*2.35*dt;teaUntil=orbitUntil=-1}
      let h=axis.x+key('KeyD')-key('KeyA'),f=-axis.z+key('KeyW','ArrowUp')-key('KeyS','ArrowDown');
      x=f*sin(yaw)+h*cos(yaw);z=-f*cos(yaw)+h*sin(yaw);
      if(walking.length){
        const p=walking[0],d=dist(player,p);
        if(!d)walking.shift();
        else{
          x=(p.x-player.x)/d;z=(p.z-player.z)/d;
          remaining=d;
          if(!drag){
            let face=atan2(x,-z);
            if(approach&&walking.length===1&&d<2.2){
              const toward=atan2(approach.x-player.x,player.z-approach.z);
              face+=delta(toward-face)*(1-d/2.2);
            }
            yaw+=delta(face-yaw)*(1-Math.exp(-dt*6));
          }
        }
      }
    }
    boost=max(0,boost-dt);
    const speed=(window.iskraLife?.pace(x||z?dt:0)??1)*(boost>0?1.3:1)*(key('ShiftLeft','ShiftRight')?5.8:walking.length?4.7:3.85)/max(1,hypot(x,z));
    const a=player.x,b=player.z;
    // Never overshoot a short final leg, even after a slow frame with the tea boost.
    const distance=min(speed*dt,remaining);
    if(remaining!==Infinity){
      // This segment was checked by clearPath. Follow it exactly, including
      // the corner, so the next segment also starts at its checked point.
      if(distance===remaining){
        player.x=walking[0].x;player.z=walking[0].z;
      }else{
        player.x+=x*distance;player.z+=z*distance;
      }
    }else{
      if(inside(a+x*distance,b))player.x+=x*distance;
      if(inside(player.x,b+z*distance))player.z+=z*distance;
    }
    const moved=hypot(a-player.x,b-player.z);
    if(moved>.0001){
      teaUntil=orbitUntil=-1;
      const face=approach&&walking.length===1&&remaining<.7?atan2(approach.x-a,b-approach.z):atan2(x,-z);
      heading+=delta(face-heading)*(1-Math.exp(-dt*16));
      if(garage){
        steps+=moved;
        if(steps>.93){steps-=.93;if(sound())window.iskraBridge.effect('stone')}
      }
    }
    stride+=((moved>.0001?1:0)-stride)*(1-Math.exp(-dt*15));
    hero.position.set(player.x,.02,player.z);hero.rotation.set(0,PI-heading,0);
    shade.position.set(player.x,.024,player.z);shade.rotation.z=heading;
    kit.poseWalker(hero,time,stride,opts.skin||0);
    if(mode==='finch')hero.userData.head.rotation.y+=.21;
    feet.forEach((foot,i)=>{
      hero.userData.legs[i].joints[3].localToWorld(foot.position.set(0,-.172,.052));
      const scale=max(.22,1.12-max(0,foot.position.y)*4);
      foot.scale.set(.26*scale,.21*scale,1);foot.position.y=.019;
      foot.visible=mode!=='talk';
      layout.step?.(foot.position,i,heading,moved>.0001);
    });
    layout.tick(time,player,mode==='talk');
    if(!garage){
      const onHorn=layout.visit(time,hero,moved,mode==='walk',mode==='finch');
      if((mode==='walk'||mode==='finch')&&sound()&&!document.hidden){
        gardenWalk??=winterWalk(window.iskraBridge.walkAudio());
        gardenWalk?.tick(onHorn);
      }else if(gardenWalk)hush();
      if(!prepared&&mode==='walk'&&!walking.length&&!moved&&layout.awaitingFinch(time))prepareLens();
      birdSeated=onHorn;
      bird.hidden=mode!=='walk'||!onHorn;
    }
    if(world.pavel){
      const p=world.pavel;p.pose(time,false,hero.position,dist(player,p),p);
      p.body.position.set(p.x,.02,p.z);p.shadow.position.set(p.x,.036,p.z);
    }
  }
  // Walls are fixed for a whole visit to a deck. Only cache the obstacle
  // distance, never the camera motion or the interpolated boom length.
  const ray={},rayWalls=[];
  function boomLimit(dx,dz,radius){
    const {x,z}=player;
    if(ray.walls===layout.walls&&ray.x===x&&ray.z===z&&ray.dx===dx&&ray.dz===dz&&ray.radius===radius)
      return ray.limit;
    // Cull distant walls once per camera ray, keeping the same 10 cm
    // sampling and clearance even for glancing angles at a corner.
    const end=radius+.12,ex=x+dx*end,ez=z+dz*end,pad=.09;
    const left=min(x,ex),right=max(x,ex),front=min(z,ez),back=max(z,ez);
    rayWalls.length=0;
    for(const w of layout.walls){
      if(left>=w[1]+pad||right<=w[0]-pad||front>=w[3]+pad||back<=w[2]-pad)continue;
      rayWalls.push(w);
    }
    let limit=radius;
    // A clear segment with both ends inside the rectangular bounds
    // cannot cross an edge. Only sample near walls or the map boundary.
    if(rayWalls.length||!inside(x,z,pad,rayWalls)||!inside(ex,ez,pad,rayWalls)){
      for(let d=.1;d<=end;d+=.1)if(!inside(x+dx*d,z+dz*d,pad,rayWalls)){
        limit=max(.06,d-.14);break;
      }
    }
    ray.walls=layout.walls;ray.x=x;ray.z=z;ray.dx=dx;ray.dz=dz;ray.radius=radius;ray.limit=limit;
    return limit;
  }
  function view(dt,zoom=0){
    const portrait=camera.aspect<.87;
    hero.visible=shade.visible=mode!=='talk';
    if(mode!=='walk'||drag)teaUntil=orbitUntil=-1;
    if(time<orbitUntil&&!reduce){
      hero.visible=shade.visible=false;
      for(const foot of feet)foot.visible=false;
      const t=(5+time-orbitUntil)/5;
      camera.position.set(.56*cos(t*PI),1.61+.62*t,portrait?-14.97:-15.15-.34*sin(t*PI));
      camera.fov=portrait?min(103,2*atan2(1.43,3.8*camera.aspect)*180/PI):46;
      camera.lookAt(0,2.13,-18.79);
    }else if(time<teaUntil&&!reduce){
      // A low angle keeps the spout and cup visible over the counter.
      hero.visible=shade.visible=false;
      for(const foot of feet)foot.visible=false;
      camera.position.set(-3.79+(teaUntil-time)*.08,1.52,12.86);
      camera.fov=portrait?55:48;
      camera.lookAt(-3.3,1.254,11.632);
    }else if(mode==='finch'){
      const a=PI-heading+[1.09,.22,1.52][lensIndex];
      camera.position.set(player.x+.338*sin(heading)+1.16*sin(a),1.31,player.z-.338*cos(heading)+1.16*cos(a));
      camera.fov=2*Math.atan((lensIndex===1?.579:.492)/(1.16*min(1,camera.aspect)))*180/PI;
      focus.set(player.x+.338*sin(heading),lensIndex===1?1.048:1.127,player.z-.338*cos(heading));
      camera.lookAt(focus);
    }else if(mode==='talk'){
      const [x,y,z]=speaker.eye,a=speaker.face+.13;
      const d=portrait?1.12:1.04;
      camera.position.set(x+sin(a)*d,y+.026,z+cos(a)*d);
      camera.fov=portrait?48:38;
      camera.lookAt(x,y-(portrait?.19:.116),z);
    }else{
      const dx=-sin(yaw),dz=cos(yaw);
      const radius=(portrait?3.6:3.12)-zoom*.92;
      const clear=boomLimit(dx,dz,radius);
      boom=min(clear,boom+(clear-boom)*(1-Math.exp(-dt*9)));
      const height=(portrait?1.95:1.68)+pitch*2.1;
      const lift=max(0,1.8-boom);
      camera.fov=(portrait?68:58)+lift*6;
      camera.position.set(player.x+boom*dx,min(garage?2.65:3.7,height+.56*lift),player.z+boom*dz);
      focus.set(player.x-dx*(1.55-.6*lift),.69-pitch,player.z-dz*(1.55-.6*lift));
      camera.lookAt(focus);
    }
    world.coach?.userData.updateDetail(camera.position,mode==='talk');
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }
  function prompt(){
    if(mode!=='walk')return;
    near=null;
    // Keep the selected destination while passing a different action.
    const guided=walking.length&&walking[walking.length-1]===target;
    for(const s of layout.spots){
      if(guided&&s!==target)continue;
      if(dist(player,s)<s.r&&(!near||dist(player,s)<dist(player,near)))near=s;
    }
    let s=near||target;
    const label=near||s.mod?s.label:garage?(s.id==='car'?'К машине':s.id==='lift'?'К лифту':'К Никите'):s.id==='exit'?'В офис':s.id==='court'||s.id==='east'?'К корту':s.label;
    const d=Math.ceil(dist(player,s));
    const text=near?label:label+'  ·  '+d+' м';
    // The parking route ends at the driver's door. Put the floating label over the car.
    const anchor=s.anchor||s;
    mark.set(anchor.x,s.y,anchor.z).project(camera);
    const on=mark.z<1&&Math.abs(mark.x)<.88&&mark.y>-.6&&mark.y<.59;
    pin.hidden=!on||!!near;
    if(!pin.hidden){
      if(pin.textContent!==text)pin.textContent=text;
      const w=pin.offsetWidth/2+8;
      pin.style.left=clamp((mark.x+1)*panel.clientWidth*.5,w,panel.clientWidth-w)+'px';
      pin.style.top=max(115,(1-mark.y)*panel.clientHeight*.5)+'px';
    }
    action.hidden=!near&&(on||!!walking.length);
    if(!action.hidden){
      const msg=touch?text:(near?'E  ·  ':'')+text;
      if(action.textContent!==msg)action.textContent=msg;
    }
    const id=near?.id||'';
    if(panel.dataset.near!==id)panel.dataset.near=id;
  }
  function loop(now){
    if(mode==='end'||mode==='game'||mode==='menu')return;
    if(document.hidden){frame=requestAnimationFrame(loop);return}
    const dt=last?clamp((now-last)/1000,0,.065):0;last=now;
    if(lift?.paused){frame=requestAnimationFrame(loop);return}
    time+=dt;
    if(ride){
      if(ride.trip){
        if(ride.trip.tick(dt))arrive();
      }
      if(mode!=='end')frame=requestAnimationFrame(loop);
      return;
    }
    if(mode==='liftCall'){
      // Keep the door leaves and the Enter button on the same clock.
      // A slow frame can span the entire call despite the physics cap.
      const openAt=.16,readyAt=.7;
      const amount=reduce?1:clamp((lift.elapsed-openAt)/(readyAt-openAt),0,1);
      if(amount>0)layout.setLift(true,amount*(2-amount));
      if(amount===1){
        stride=0;setMode('liftReady');lift.ready();
        if(sound())window.iskraBridge.effect('arrival');
      }
    }
    if(mode==='liftEnter'){
      const amount=reduce?1:clamp(lift.entered/.45,0,1);
      player.z=14.42+1.93*amount;stride=1;
      if(amount===1){chooseInside();return}
    }
    // The camera push is timed independently of the 65 ms physics cap.
    // Hand off before drawing another costly garage frame when it finishes.
    const zoom=mode==='boarding'?(performance.now()-boardStart)/450:0;
    if(zoom>=1){play();return}
    step(dt);view(dt,zoom);prompt();
    paint();
    if(mode!=='liftReady')frame=requestAnimationFrame(loop);
  }
  const watch=new ResizeObserver(fit);watch.observe(panel);
  function fallback(){
    // A snack or yoga session must never drop the player onto a blank
    // canvas or into an unrelated race after losing the shared context.
    if(!direct){
      close(false);opts.interrupted(floor);return;
    }
    close();
    window.iskraFloors.activity(garage?'race':curling?'curling':'padel',opts.sound,opts.skin,floor,true);
  }
  listen(canvas,'webglcontextlost',e=>{
    if(mode==='end')return;
    e.preventDefault();
    if(mode==='game')return;
    if(opts.signal?.aborted){close(false);return}
    fallback();
  });
  // Keep the existing cancel dialog usable while this renderer links the
  // programs for the first view. Never poll a disposed program after exit.
  // Deleting programs that are still linking can synchronously block the
  // driver. Leave the loading screen at once; dispose after linking settles.
  const cancelled=()=>opts.signal?.aborted&&mode!=='end';
  const later=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  try{
    await later(0);
    if(cancelled()){close(false);return}
    if(mode==='end')return;
    changeFloor(level);
    await later(0);
    if(cancelled()){close(false);return}
    if(mode==='end')return;
    if(renderer.extensions.has('KHR_parallel_shader_compile'))try{
      renderer.compile(scene,camera);
      // No RAF is running yet. Submit the work now and let the first draw
      // finish any remaining links. On cancellation allow extra time before
      // disposing in-flight programs; the dialog has already closed.
      renderer.getContext().flush();
      const start=performance.now();
      while(performance.now()-start<(cancelled()?8000:750)&&renderer.info.programs?.some(p=>p.isReady&&!p.isReady())){
        await later(16);
        if(mode==='end')return;
      }
    }catch{/* As on other devices, compile on first draw if necessary. */}
    if(mode==='end')return;
    if(cancelled()){close(false);return}
    opts.present?.();
    document.body.append(panel);panel.showModal();panel.focus({preventScroll:true});fit();
    // Keep both timestamps on the animation clock. On a cold start the
    // frame that runs the loader can predate scene creation by a full second.
    if(direct)play();else frame=requestAnimationFrame(loop);
  }catch(err){close(false);throw err}
};
