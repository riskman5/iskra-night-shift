// One run over the actual open-plan office. Only the paper and hoops are
// temporary. Neither the lift route nor the player moves during the flight.
window.iskraGlider=({root,T,scene,camera,touch,reduce,best,position,draw,finish,done})=>{
  const panel=document.createElement('section');
  panel.className='air';panel.setAttribute('aria-label','Слалом 17');
  panel.innerHTML=`<style>
#liminal[data-air] > :is(header,footer,.lGuide,.lStick,.lExit){display:none}
#liminal .air{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;
  align-items:center;padding:var(--top) max(12px,env(safe-area-inset-left),env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom),4vh);
  background:linear-gradient(#061427ed,transparent 28%,transparent 64%,#061427de 86%,#081525);
  font:550 clamp(14px,2vh,18px)/1.32 Onest,Arial,sans-serif;text-shadow:0 1px 4px #071425;text-align:center}
#liminal .air button{transform:none;transition:none;font-weight:680}
#liminal .airTop{width:100%;display:flex;align-items:center;gap:6px}
#liminal .airTop strong{display:flex;align-items:center;gap:9px;font-size:1.19em;margin-right:auto}
#liminal .airTop svg{width:1.9em;height:1.9em;fill:#ffdc39}
#liminal .airTop button{border-radius:50%;background:#08182bd9;font:600 24px Arial}
#liminal .airTop .airHold svg{width:19px;height:19px;fill:currentColor}
#liminal .airTools{width:min(100%,450px);display:flex;flex-direction:column;align-items:center;gap:.55em}
#liminal .airText{display:grid;gap:.28em;justify-items:center}
#liminal .airText h2{font:680 clamp(21px,3.6vh,35px)/1.14 Onest,Arial,sans-serif;color:#fff;letter-spacing:-.025em;margin:0}
#liminal .airText p{max-width:27em;color:#f1f7ff}
#liminal .airActions{display:flex;gap:9px;width:100%;justify-content:center}
#liminal .airActions button{padding:0 14px;border-radius:11px;background:#213954;text-shadow:none}
#liminal .airActions .airGo{background:#ffdc39;color:#10182a;min-width:48%}
#liminal .airScore{display:grid;justify-items:center;gap:6px}
#liminal .airScore b{font-variant-numeric:tabular-nums;color:#ffdf59}
#liminal .airSteps{display:flex;gap:4px}
#liminal .airSteps i{width:clamp(14px,5vw,30px);height:6px;border-radius:3px;background:#bdc7da94;box-shadow:0 0 3px #081021}
#liminal .airSteps .hit{background:#60ffda}
#liminal .airSteps .miss{background:#ff886a}
#liminal .airSteps .next{background:#ffdc39}
#liminal .airTurn{display:flex;align-items:center;gap:7px;width:100%;justify-content:space-between}
#liminal .airTurn button{min-width:clamp(66px,18vw,105px);min-height:54px;border:1px solid #fff6;
  border-radius:16px;background:#0a1e37de;color:#fff}
#liminal .airTurn button:active{color:#ffdc39;border-color:#ffdc39}
#liminal .airTurn svg{height:26px;width:34px;fill:none;stroke:currentColor;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round}
#liminal .airTurn button:last-child svg{transform:rotate(180deg)}
#liminal .airTurn b{font-size:1.09em;line-height:1.4}
#liminal .airTurn b[data-aligned]{color:#84ffe3}
#liminal .airTurn span{display:block;font-size:.91em;font-weight:550;color:#ffdc39;font-variant-numeric:tabular-nums}
#liminal .airTop button:focus-visible,#liminal .airTurn button:focus-visible{outline-color:#ffdc39}
#liminal .air[data-mode=run]{background:linear-gradient(#061527ce,transparent 22%,transparent 73%,#051323df)}
@media(max-height:430px){
 #liminal .air{padding-block:max(4px,env(safe-area-inset-top)) max(5px,env(safe-area-inset-bottom));font-size:13px}
 #liminal .airTools{gap:4px}
 #liminal .airText h2{font-size:18px}
 #liminal .airText p{max-width:36em}
 #liminal .airTurn button{min-height:44px}
 #liminal .airScore{position:absolute;top:9px;left:50%;transform:translateX(-50%)}
 #liminal .airSteps i{width:13px}
 #liminal .airTop strong{font-size:0}
 #liminal .airTop svg{width:31px;height:31px}
}
</style>
<div class="airTop">
  <strong><svg viewBox="0 0 36 36" aria-hidden="true"><path d="M1 15 34 4 25 32 16 21 29 9 12 19Z"/></svg>Слалом 17</strong>
  <button class="airHold" aria-label="Пауза" aria-keyshortcuts="P" hidden><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 2h5v16H3zM12 2h5v16h-5z"/></svg></button>
  <button class="airClose" aria-label="Закрыть слалом" aria-keyshortcuts="Escape">×</button>
</div>
<div class="airTools">
  <div class="airScore"><b></b><div class="airSteps"></div></div>
  <div class="airText"><h2></h2><p role="status"></p></div>
  <div class="airActions"><button class="airGo" aria-keyshortcuts="E"></button><button class="airExit">В офис</button></div>
  <div class="airTurn" hidden>
    <button aria-label="Левее" aria-keyshortcuts="ArrowLeft A"></button>
    <div><b></b><span></span></div>
    <button aria-label="Правее" aria-keyshortcuts="ArrowRight D"></button>
  </div>
</div>`;
  const q=s=>panel.querySelector(s),go=q('.airGo'),hold=q('.airHold');
  const sideButtons=panel.querySelectorAll('.airTurn button'),cue=q('.airTurn b'),range=q('.airTurn span');
  const steps=q('.airSteps'),score=q('.airScore b'),title=q('.airText h2'),note=q('.airText p');
  const total=8,spacing=8.1,goal=6;
  for(let j=0;j<total;j++)steps.append(document.createElement('i'));
  for(const [i,b] of sideButtons.entries()){
    b.innerHTML='<svg viewBox="0 0 32 24" aria-hidden="true"><path d="M28 12H4M14 3l-10 9 10 9"/></svg>';
    b.onclick=()=>turn(i?1:-1);
  }
  root.dataset.air='';root.append(panel);
  // Folded A4 dart. The nose points down the aisle (+X), right is +Z.
  // Alternating face colours keep the creases legible at Eco resolution.
  const pos=[],rgb=[],ink=new T.Color();
  function tri(c,...vertices){
    ink.setHex(c);
    for(const v of vertices){pos.push(...v);rgb.push(ink.r,ink.g,ink.b)}
  }
  const nose=[.56,.11,0],keel=[-.35,-.15,0];
  for(const s of [-1,1]){
    const join=[-.29,.013,.043*s],wing=[-.46,.087,.474*s];
    const band=[-.433,.076,.409*s],stripe=[-.404,.065,.342*s];
    tri(0xcf741a,nose,keel,join);
    tri(s===1?0xffdd30:0xffed75,nose,join,stripe);
    tri(0xfffaf2,nose,stripe,band);
    tri(0xffb315,nose,band,wing);
    tri(0xffef9c,nose,wing,[-.46,.169,.47*s]);
    tri(0x934921,nose,join,[-.32,.007,0]);
    // Ink is just above the plane of the folded wing, including at full bank.
    const stamp=(a,b)=>[.56-.85*a-.964*b,.114-.097*a-.045*b,s*(.043*a+.342*b)];
    tri(0x293754,stamp(.31,.56),stamp(.19,.56),stamp(.31,.44));
  }
  const fold=new T.BufferGeometry();
  fold.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  fold.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  const plane=new T.Mesh(fold,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  plane.name='Бумажный самолётик';
  scene.add(plane);
  // All hoops reuse one strip, including the two further down the corridor.
  const hoop=new T.TorusGeometry(.56,.047,8,48);
  const colors=[];
  for(let j=0;j<=8;j++)for(let k=0;k<=48;k++){
    ink.setHex(k%12===0?0xffffff:j===6?0xfff6a0:j===5||j===7?0xffce13:0x9c4d11);
    colors.push(ink.r,ink.g,ink.b);
  }
  hoop.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const gates=Array.from({length:3},()=>{
    const gate=new T.Mesh(hoop,new T.MeshBasicMaterial({vertexColors:true}));
    gate.rotation.y=Math.PI/2;scene.add(gate);
    return gate;
  });
  let mode,route=[],hits,index,metres,lane,z,velocity,passed,raf,last;
  const signs=['Слева','По центру','Справа'];
  function change(next){
    mode=panel.dataset.mode=next;
    const running=mode==='run';
    hold.hidden=q('.airTurn').hidden=!running;
    q('.airActions').hidden=q('.airText').hidden=running;
    steps.hidden=mode==='ready';
    if(!running)go.focus({preventScroll:true});
    else root.focus({preventScroll:true});
  }
  function prepare(){
    hits=index=metres=velocity=0;lane=z=1;passed=-1;
    route=[];
    let target=1;
    for(let i=0;i<total;i++){
      target=target===1?(Math.random()<.5?0:2):i<3||Math.random()<.5?1:2-target;
      route.push(target);
      steps.children[i].className=i?'':'next';
    }
    score.textContent=best?'Рекорд · '+best+' из '+total:'T-SPACE   /   65 М';
    title.textContent='Полёт между рядами';
    note.textContent='Пролети сквозь 6 из 8 колец. '+(touch?'Касайся стрелок':'Нажимай ← или →')+', чтобы менять полосу.';
    go.textContent=touch?'Запустить':'Запустить · E';
    change('ready');resize();
  }
  function turn(d){
    if(mode!=='run')return;
    lane=Math.min(2,Math.max(0,lane+d));
    directions();
  }
  function directions(){
    const distance=(index+1)*spacing-metres;
    const word=signs[route[index]],label=Math.ceil(distance)+' м';
    const aligned=lane===route[index];
    if(aligned!==cue.hasAttribute('data-aligned'))cue.toggleAttribute('data-aligned',aligned);
    if(cue.textContent!==word)cue.textContent=word;
    if(range.textContent!==label)range.textContent=label;
  }
  function resize(){
    camera.fov=Math.max(53,Math.min(94,74+(1-camera.aspect)*26));
    camera.updateProjectionMatrix();render();
  }
  function render(){
    const x=position(metres);
    const lift=reduce?0:.042*Math.sin(metres*1.31);
    plane.position.set(x,1.106+lift,z);
    plane.rotation.set(reduce?0:velocity*.116,-velocity*.063,reduce?0:Math.cos(metres*1.31)*.032,'YXZ');
    for(let i=0;i<gates.length;i++){
      const gate=gates[i],n=index+i-(passed>=0&&metres-index*spacing<1.33?1:0);
      gate.visible=n<total;
      if(!gate.visible)continue;
      const d=(n+1)*spacing-metres;
      gate.position.set(x+d,1.14,route[n]);
      gate.scale.setScalar(!reduce&&d<0?1-d*.34:1);
      gate.material.color.setHex(n<index?(passed?0x46ffc6:0xff5e50):n===index?0xffffff:0xa6bad6);
    }
    const h=Math.tan(camera.fov*Math.PI/360),arm=Math.max(2.82,Math.min(4.3,1.86/(camera.aspect*h)));
    // Stay below the suspended T-Space signs on tall phones.
    camera.position.set(x-arm,Math.min(2.04,1.106+arm*(.085+h*.18)),1);
    camera.rotation.set(-.085,-Math.PI/2,0,'YXZ');
    draw(x,z);
  }
  function progress(){
    score.textContent='Кольца · '+hits+' из '+total;
  }
  function end(){
    const result=finish(hits);
    best=result.best;
    title.textContent=hits===total?'Чистый полёт!':hits>=goal?'Трасса пройдена!':'Попробуй ещё раз';
    note.textContent=(hits<goal?'Нужно 6 колец. ':'')+'Рекорд · '+best+' из '+total+
      (!result.saved&&best?' · до выхода с этажа':'');
    go.textContent=touch?'Ещё раз':'Ещё раз · E';
    change('result');
  }
  function tick(now){
    if(mode!=='run')return;
    const dt=last?Math.min(.085,(now-last)/1000):0;last=now;
    const speed=reduce?3.9:4.45+.19*index;
    const distance=(index+1)*spacing-metres,old=z;
    // Critically damped steering. Judge the actual centre of the fold at
    // the crossing, not the requested lane or the end of a slow frame.
    const spring=11,offset=z-lane,v=velocity+spring*offset,drag=Math.exp(-spring*dt);
    z=lane+(offset+v*dt)*drag;
    velocity=(velocity-spring*v*dt)*drag;
    metres+=speed*dt;
    if(index<total&&distance<=speed*dt){
      const centre=old+(z-old)*distance/(speed*dt);
      passed=Number(Math.abs(centre-route[index])<.31);
      hits+=passed;
      steps.children[index++].className=passed?'hit':'miss';
      if(index<total)steps.children[index].className='next';
      progress();
    }
    if(index<total)directions();
    else{cue.textContent=passed?'Точно!':'Мимо';range.textContent='Финиш'}
    render();
    if(metres>=total*spacing+1.5)end();
    else raf=requestAnimationFrame(tick);
  }
  function pause(){
    if(mode!=='run')return;
    cancelAnimationFrame(raf);
    title.textContent='Пауза';
    note.textContent='Пройдено колец · '+index+' из '+total;
    go.textContent=touch?'Продолжить':'Продолжить · P';
    change('pause');
  }
  function start(){
    if(mode==='run')return;
    if(mode==='result')prepare();
    change('run');progress();directions();last=0;
    raf=requestAnimationFrame(tick);
  }
  q('.airClose').onclick=q('.airExit').onclick=done;
  go.onclick=start;hold.onclick=pause;
  prepare();
  return {
    key(e){
      if(e.altKey||e.ctrlKey||e.metaKey||e.code==='Tab')return;
      e.stopImmediatePropagation();
      const code=e.code;
      if(!e.repeat&&e.target.tagName==='BUTTON'&&['Enter','NumpadEnter','Space'].includes(code))return;
      e.preventDefault();
      if(e.repeat)return;
      if(code==='Escape')done();
      else if(code==='KeyP'&&mode==='run')pause();
      else if(code==='KeyP'&&mode==='pause'||code==='KeyE'||code==='Space'||code==='Enter')start();
      else if(code==='ArrowLeft'||code==='KeyA')turn(-1);
      else if(code==='ArrowRight'||code==='KeyD')turn(1);
    },
    pause,back:done,resize,
    dispose(){
      cancelAnimationFrame(raf);panel.remove();delete root.dataset.air;
      for(const mesh of [plane,...gates]){scene.remove(mesh);mesh.material.dispose()}
      fold.dispose();hoop.dispose();
    }
  };
};
