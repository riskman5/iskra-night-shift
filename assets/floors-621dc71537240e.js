/* Moscow annex: shared walk, counter and team interactions in 3D and short shifts. */
(()=>{
'use strict';
const dishes=[
  {id:'soup',name:'Тыквенный суп',price:180}, {id:'pasta',name:'Паста',price:290},
  {id:'cakes',name:'Сырники',price:210}, {id:'salad',name:'Салат',price:160}
];
const methods=[['card','Картой'],['face','Лицом'],['ring','Кольцом'],['blue','По Bluetooth'],['sticker','Стикером']];
const price=n=>n.toLocaleString('ru-RU')+' ₽';
const amount=mask=>dishes.reduce((s,d,i)=>s+(mask&(1<<i)?d.price:0),0);
const itinerary=['tray','fork','salad','soup','pasta','cakes','till'];
const pi=Math.PI;
const walls=[[-8,1.94,-9.16,-8.19,3.98],[4.1,8,-9.16,-8.25,4],
  [-1.08,1.08,-17.96,-15.82,2.1],[-7.6,-6.27,-14.1,-12.78,2.15],[6.27,7.6,-14.1,-12.78,2.15],
  [-7.9,-2.25,-19.2,-15.72,2.7],[2.25,7.9,-19.2,-15.72,2.7],[-7.9,-1.3,-11.56,-9,1.6],[5.15,7.9,-11.56,-9,1.6]];
const stations={
  photoWing:['Т-Кадр · Фотозона',0,-15.18,0,.03],bonusGame:['Игровой автомат',-5.66,-13.44,-pi/2,0],
  plane4:['Жёлтый самолётик',-5.08,-15.08,0,-.12],plane5:['Жёлтый самолётик',5.08,-15.08,0,-.12],
  vendo:['Перекус',5.66,-13.44,pi/2,-.09],
  lift:['Лифт',0,17.73,pi], drinkit:['Дринкит',-.58,10.55,1.30,-.10],
  tennis:['Настольный теннис',-1.08,5.04,-1.22,-.22],
  tray:['Подносы',-2.75,-5.59,0,-.325], fork:['Столовые приборы',-5.48,-8.6,pi/2,-.345],
  salad:['Салат',-5.50,-12.8,pi/2,-.275], soup:['Тыквенный суп',-1.9,-16.56,pi,-.295],
  pasta:['Паста',2.1,-16.56,pi,-.295], cakes:['Сырники',5.50,-12,-pi/2,-.295],
  till:['Касса',5.88,-8.1,-pi/2,-.14], table:['Столик у окна',6.82,-10.25,1.31,-.42],
  lift4:['Лифт',0,6.53,pi], mira:['Мира · Дизайн',-1.57,2.1,-pi/2,-.045],
  lev:['Лев · Разработка',1.57,2.1,pi/2,-.045], asya:['Ася · Продукт',0,-2.8,0,-.04],
  studio:['Мастерская',-5,-2.25,0,-.25],
  splitGame:['Долями · Ровный счёт',5.34,-5.62,0,.135],
  pulseGame:['T-Pay · Пульс касс',5.34,-5.62,0,.135],
  lift5:['Лифт',0,6.53,pi], rita:['Рита · Интернет-магазин',-1.57,2.1,-pi/2,-.045],
  anton:['Антон · Кофейня',1.57,2.1,pi/2,-.045], vera:['Вера · Сверка платежей',0,-2.8,0,.105],
  museum:['Витрина · Бесконтактная оплата',-5,-2.25,-.11,.105]
};
const names={3:['lift','drinkit','tennis',...itinerary,'table'],4:['lift4','mira','lev','asya','studio','splitGame'],5:['lift5','rita','anton','vera','museum','pulseGame']};
for(const n of [4,5])names[n].push('photoWing','bonusGame','vendo');
const input=new Set(['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const point=k=>({x:stations[k][1],z:stations[k][2]});
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
// Keep the camera's wall list unchanged. The walking clearance is constant
// across all visibility checks, including thousands of samples per route.
const walkingWalls=walls.map(([l,r,b,f])=>({left:l-.33,right:r+.33,back:b-.33,front:f+.33}));
function free(f,x,z){
  if(f===3){
    if(z>19.47||z< -18.3||Math.abs(x)>6.99)return false;
    if(z> -2.46 && (x< -2.22||x>3.55||(x>1&&z<14.5&&z>5.5)))return false;
    return !(Math.abs(x)<4.68&&z< -6.31&&z> -15.68);
  }
  if(z < -7.74){
    if(Math.abs(x)>=7.46||z<=-18.68||x>4.18&&z> -8.42)return false;
    for(const w of walkingWalls)if(z>w.back&&z<w.front&&x>w.left&&x<w.right)return false;
    return true;
  }
  return Math.abs(x)<7.04&&Math.abs(z)<8.38&&
    !(Math.abs(x)>2.58&&z>.5&&z<3.53)&&!(x< -2.5&&z< -3.48&&z> -7.5)&&
    !(Math.abs(x)<.57&&Math.abs(z+5.7)<.68)&&!(x>4.18&&z< -6.94);
}
// Shortest visible paths around the serving island and desks. Manual movement
// uses the same obstacles so it can interrupt a walk anywhere along the way.
function path(f,start,end,horns){
  const corners=f===3?[[-2.08,-2.75],[.55,5.15],[.7,14.8],[3.4,-2.75],[-4.92,-6.06],[4.92,-6.06],
    [-4.92,-15.92],[4.92,-15.92]]:[[-2.35,3.8],[2.35,3.8],[-2.35,.2],[2.35,.2],[-2.32,-3.22],[-2.32,-7.72],[-.8,-4.8],[.8,-4.8],[-.8,-6.6],[.8,-6.6],[3.02,-7.55],[3.02,-9.71],[3.02,-12.1],[0,-12.1],[-5.58,-12.12],[5.58,-12.12],[0,-14.67]];
  if(horns)corners.push(...horns.corners);
  const pass=(x,z)=>free(f,x,z)&&!horns?.blocks(x,z);
  return waypoints(start,end,corners,(a,b)=>{
    const steps=Math.ceil(dist(a,b)*12);
    for(let i=1;i<steps;i++)if(!pass(a.x+(b.x-a.x)*i/steps,a.z+(b.z-a.z)*i/steps))return false;
    return true;
  });
}
function waypoints(start,end,corners,visible){
  if(visible(start,end))return [end];
  // A* on the visibility graph. Straight-line distance is a lower bound even
  // if the next wall forces a detour.
  const nodes=[start,...corners.map(([x,z])=>({x,z})),end];
  const costs=nodes.map(()=>Infinity),left=nodes.map(v=>dist(v,end));
  const prev=[],visited=new Uint8Array(nodes.length);
  costs[0]=0;
  for(;;){
    let u=-1,best=Infinity;
    for(let i=0;i<nodes.length;i++){
      if(visited[i])continue;
      const estimate=costs[i]+left[i];
      if(estimate<best){best=estimate;u=i}
    }
    if(u<0)return null;
    if(u===nodes.length-1){
      const route=[];
      while(u){route.unshift(nodes[u]);u=prev[u]}
      return route;
    }
    visited[u]=1;
    for(let j=1;j<nodes.length;j++){
      if(visited[j])continue;
      const d=costs[u]+dist(nodes[u],nodes[j]);
      if(d<costs[j]&&d+left[j]<costs[nodes.length-1]&&visible(nodes[u],nodes[j])){
        prev[j]=u;costs[j]=d;
      }
    }
  }
}
let active=false;
const scripts=new Map();
async function activity(name,sound,skin=0,floor=-2,flat=false){
  if(active||window.night25.active||window.iskraDuel?.active)return;
  const files=window.iskraFloorFiles,origin=document.activeElement;
  const loading=document.createElement('dialog');
  loading.id='outingLoad';
  loading.innerHTML='<span role="status"></span> <button type="button">Отмена</button>';
  const bonus=name==='payrun'?5:name==='splitshot'?4:0;
  const garage=name==='drift'||name==='race',curling=name==='curling',direct=name==='race'||name==='padel'||curling;
  loading.dataset.place=bonus?'Москва   /   Этаж '+bonus:garage?'Москва   /   Этаж '+String(floor).replace('-','−'):'Москва   /   Терраса';
  loading.firstChild.textContent=bonus?(bonus===5?'Платёж на ходу':'Разбор по долям'):garage?'Парковка':'Зимний сад';
  document.body.append(loading);
  loading.showModal();active=true;
  window.dispatchEvent(new Event('iskra:duelopen'));
  const entry=new AbortController();
  let closed=false,probe;
  function releaseProbe(){
    if(probe)probe.getExtension('WEBGL_lose_context')?.loseContext();
    probe=null;
  }
  function close(){
    if(closed)return;
    closed=true;active=false;
    entry.abort();
    releaseProbe();
    loading.close();loading.remove();
    window.dispatchEvent(new Event('iskra:duelclose'));
    if(origin?.isConnected)origin.focus({preventScroll:true});
  }
  loading.oncancel=loading.lastChild.onclick=close;
  try{
    if(bonus){
      await load(files.afterhours);
      if(closed)return;
      loading.close();
      window.iskraAfterhours.open(bonus,close,matchMedia('(prefers-reduced-motion: reduce)').matches);
      return;
    }
    const canvas=document.createElement('canvas');
    const webgl=!flat&&window.WebGL2RenderingContext&&canvas.getContext('webgl2',{antialias:true,powerPreference:'high-performance'});
    probe=webgl;
    // The flat rink has its own renderer. Only the walk needs the kiosks.
    const sources=curling&&!webgl?[]:files[garage?'drift':'garden'].slice();
    if(curling||webgl&&!garage)sources.push(files.curling);
    if(webgl){
      if(!window.iskraInteriorKit)sources.push(files.engine);
      if(!garage||!direct){
        sources.push(files.promenade);
        if(!direct)sources.push(files.vending,garage?files.cabin:files.yoga);
      }
      if(!garage)sources.push(files.winter);
    }
    // Fetch the court models while the browser loads and parses the engine.
    const scripts=Promise.all(sources.map(load));
    if(webgl&&!garage)await Promise.all([scripts,window.iskraCourtKit(scripts)]);
    else await scripts;
    if(closed)return;
    if(webgl&&!window.iskraInteriorKit)window.iskraStart({interiorOnly:true});
    const opts={sound,skin,floor,close,curling,flat:!webgl};
    if(webgl&&(!garage||!direct)){
      probe=null; // The promenade now owns the GL context, including on cancellation.
      await window.iskraPromenade({...opts,canvas,garage,direct,waypoints,signal:entry.signal,
        interrupted(deck){
          if(closed)return;
          if(garage)floor=deck;
          issue('Связь с 3D-сценой прервалась.',true);
        },
        backrooms:after=>openSpecial('liminal',sound,skin,after),
        present(){loading.close();loading.remove()}});
    }else {
      loading.close();releaseProbe();
      (garage?window.iskraDrift:curling?window.iskraCurling:window.iskraGarden).open(opts);
    }
  }catch(error){
    if(closed)return;
    releaseProbe();
    console.warn('Загрузка площадки',error);
    issue('Не удалось открыть площадку.');
  }
  function issue(message,interrupted=false){
    if(!loading.isConnected)document.body.append(loading);
    if(garage)loading.dataset.place='Москва   /   Этаж '+String(floor).replace('-','−');
    loading.classList.add('issue');
    loading.firstChild.textContent=message;
    if(interrupted)loading.querySelector('button').textContent='Выйти';
    const retry=document.createElement('button');
    retry.textContent=interrupted?(garage?'На парковку':'В зимний сад'):'Повторить';
    retry.onclick=()=>{close();activity(name,sound,skin,floor)};
    loading.append(retry);
    if(!flat&&!bonus){
      const lite=document.createElement('button');
      lite.textContent=garage?'Гонка в 2D':curling?'Кёрлинг в 2D':'Падел в 2D';
      lite.onclick=()=>{close();activity(name,sound,skin,floor,true)};
      loading.append(lite);
    }
    if(!loading.open)loading.showModal();
    retry.focus({preventScroll:true});
  }
}
function load(src){
  if(!scripts.has(src))scripts.set(src,new Promise((resolve,reject)=>{
    const el=document.createElement('script');el.src=src;
    const fail=()=>{
      clearTimeout(timeout);el.onload=el.onerror=null;
      scripts.delete(src);el.remove();reject(new Error(src));
    };
    const timeout=setTimeout(fail,src===window.iskraFloorFiles.engine?45000:18000);
    el.onload=()=>{clearTimeout(timeout);el.onload=el.onerror=null;resolve()};
    el.onerror=fail;
    document.head.append(el);
  }));
  return scripts.get(src);
}
// Prefetch the chosen destination as soon as the physical doors start closing.
// Reuse even unfinished requests on arrival. Failed downloads can be retried.
function prepare(n){
  const files=window.iskraFloorFiles;
  if(!files)return;
  const sources=n<0?[...files.drift,files.promenade,files.vending,files.cabin]
    :[files.view,files.cabin,...roomFiles(files,n)];
  Promise.all(sources.map(load)).catch(()=>{});
}
function roomFiles(files,n,webgl=true){
  // The stills use the same controller. Only the two playable cabinets
  // also need scripts in that mode, including after loss of a 3D context.
  if(!webgl)return n===3?[]:[files.arcades];
  return [files.crew,...(n===3?files.lunch:[files['level'+n],files.wing,files.vending,files.arcades])];
}
function open(opts={}){
  if(active||window.night25.active||window.iskraDuel?.active)return;
  const files=window.iskraFloorFiles;
  active=true;
  const origin=document.activeElement, dlg=document.createElement('dialog');
  dlg.id='floors';dlg.setAttribute('aria-label','Москва · Этажи 3–5');
  dlg.innerHTML=`
    <canvas id="floorWorld" aria-hidden="true"></canvas>
    <div class="sfVeil"></div>
    <header>
      <button id="floorNav" aria-label="Маршруты по этажу"><span id="floorNumber"></span><span id="floorPlace"></span> <i>⌄</i></button>
      <button id="floorLift">Лифт <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 3v18m-5-13 5-5 5 5m5 13V3m-5 13 5 5 5-5"/></svg></button>
      <button id="floorExit" aria-label="Выйти с этажа" title="Выйти с этажа">×</button>
    </header>
    <div id="floorHint"></div>
    <div id="floorTray" hidden><div id="floorFood">
      <span id="floorPlates"></span>
      <svg id="floorCutlery" viewBox="0 0 42 72" aria-label="Приборы" role="img">
        <path d="M5 4v17q6 9 12 0V4m-6 0v19M11 25v41M32 25v41" stroke="currentColor" fill="none" stroke-width="4" stroke-linecap="round"/>
        <ellipse cx="32" cy="16" rx="8" ry="14" fill="currentColor"/>
      </svg></div><span id="floorCost"></span></div>
    <div id="floorStick" aria-label="Джойстик движения"><b></b></div>
    <section id="floorTasks">
      <small id="floorCue"></small>
      <div id="floorActions">
        <button id="floorAct"></button>
        <button id="floorGo"></button>
        <button id="floorGame" hidden></button>
        <button id="floorBump" hidden>Боднуть</button>
      </div>
    </section>
    <div id="floorCaption" class="sceneCaption"><section id="floorReply" hidden><small></small><p aria-live="polite"></p><div></div></section></div>
    <section id="floorRide" hidden aria-label="Лифт">
      <header><div><small></small><strong role="status"></strong></div>
        <button id="floorPause" aria-pressed="false">Пауза</button></header>
      <button id="floorSkip">Пропустить</button>
    </section>
    <div id="floorLoading"><div role="status"><small></small><strong></strong><i></i></div>
      <button id="floorCancel" aria-label="Отменить загрузку">×</button></div>`;
  const el=id=>dlg.querySelector('#floor'+id);
  const canvas=el('World'),reply=el('Reply'),act=el('Act'),go=el('Go'),cue=el('Cue');
  // A second tap in the same spot must not buy the drink or lunch.
  // Walk controls are hidden (not detached) when the till opens.
  // In order 317 a second tap can also skip the receipt clue and leave the floor.
  const guardChoice=target=>target&&(target.id==='floorBack'||target.hasAttribute('data-payment')||(opts.incident&&reply.contains(target)));
  // When a receipt closes, the same finger can land on the newly exposed
  // walk / eat control. Repeated taps on the same walk control stay valid.
  guardReplyTaps(dlg,(before,after)=>before!==after&&
    (guardChoice(after)||(reply.contains(before)&&(after===act||after===go))));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sound=cue=>{if(opts.sound!==false)window.iskraBridge.effect(cue)};
  const keys=new Set();
  // Orbit yaw and character heading are independent. At a stop, focus
  // blends to a shoulder view; a free look keeps the player in place.
  const p={x:0,z:0,yaw:0,pitch:0,facing:0,stride:0,skin:opts.skin||0,
    shot:null,focus:0,speaking:false,framed:false};
  const trial=!opts.wallet;
  let cash=2000,tickets=0;
  const wallet=opts.wallet||{
    balance:()=>cash,
    pay(mask){const total=amount(mask);if(cash<total)return false;
      cash-=total;return {total,balance:cash,number:++tickets}},
    drinks:[{slot:0,name:'Капучино',price:160},{slot:2,name:'Облепиховый чай',price:140}],
    payDrink(slot){
      const total=this.drinks.find(drink=>drink.slot===slot)?.price;
      if(!total||cash<total)return false;
      cash-=total;return {total,balance:cash,number:++tickets};
    },
    finishMeal(){cash+=50;return true}
  };
  const project={design:'',tested:false,launched:false};
  let probe=null;
  function releaseProbe(){
    probe?.getExtension('WEBGL_lose_context')?.loseContext();
    probe=null;
  }
  let view=null,dirty=true,frame=null,last=0,painted=0,closed=false,ready=false,nested=false;
  let floor=[4,5].includes(opts.floor)?opts.floor:3,here='',route=null,order=opts.order;
  let paid=wallet.pending||null,tray=!!paid,fork=!!paid,cart=paid?.cart||0,goal='',choices=[];
  let joystick=null,look=null,axisX=0,axisY=0;
  let ride=null,loaded=false,failed=false,liftPhase='',liftTime=0,speedUntil=0;
  let callOnArrival=false,sceneFloor=0,panel=null;
  function showLift(phase=''){
    liftPhase=phase;liftTime=0;dlg.dataset.landing=phase;
    if(!phase)view?.doors(0);
  }
  function waitOutside(){
    showLift();callOnArrival=false;
    if(sceneFloor==='cabin'){
      sceneFloor=floor;view?.make(floor);view?.fit();
      if(view?.horns)stations.horns=view.horns.stop;
      if(floor===5)view?.payments(shift);
      if(floor===4)decorate();
      arrive(names[floor][0]);
    }
    refresh();
  }
  const loading=el('Loading'),cabin=el('Ride');
  const originFloor=opts.fromFloor;
  const destination={3:'Дринкит и столовая',4:'Долями',5:'T-Pay'};
  // A direct link and a completed ride have no direction of travel.
  function firstStop(n,entry){
    if(n===3&&entry==='canteen')return canteenGoal();
    if(n===3&&entry==='drinkit')return 'drinkit';
    return names[n][0];
  }
  function showDestination(to,entry){
    const preview=innerWidth<innerHeight&&files.vertical?files.vertical:files.still;
    const shot=preview[firstStop(to,entry)];
    loading.querySelector('small').textContent='Москва　/　'+to+' этаж';
    loading.querySelector('strong').textContent=destination[to];
    loading.style.backgroundImage='url("'+shot+'")';
    dlg.dataset.mode='loading';loading.hidden=false;
  }
  showDestination(floor,opts.entry);
  function requestFrame(){
    if(frame===null&&view&&!closed&&!nested&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function refresh(){dirty=true;requestFrame()}
  const layout=matchMedia('(orientation: landscape)');
  function clearGesture(){
    joystick=look=null;axisX=axisY=0;
    el('Stick').firstChild.style.transform='';
  }
  function stop(){
    keys.clear();p.stride=0;refresh();clearGesture();
    route=null;
  }
  function hidden(){
    last=performance.now();
    if(document.hidden)pause();else requestFrame();
  }
  function pause(){
    stop();
    if(ready)update(true);
  }
  function close(){
    if(closed)return;
    closed=true;active=false;stop();cancelAnimationFrame(frame);
    panel?.dispose();panel=null;
    ride?.trip.dispose();ride=null;
    window.removeEventListener('keydown',down,true);
    window.removeEventListener('keyup',up,true);
    window.removeEventListener('blur',pause);
    document.removeEventListener('visibilitychange',hidden);
    layout.removeEventListener('change',clearGesture);
    window.removeEventListener('resize',resize);
    canvas.removeEventListener('webglcontextlost',lostContext);
    dlg.close();dlg.remove();view?.dispose();releaseProbe();
    window.dispatchEvent(new Event('iskra:duelclose'));
    if(origin?.isConnected)origin.focus({preventScroll:true});
    opts.onClose?.();
  }
  function say(name,line,items,kind=''){
    stop();
    p.speaking=p.framed&&p.shot===here&&(kind==='sfPay'||kind==='sfTalk');
    dlg.dataset.mode='reply';reply.hidden=false;reply.className=kind;
    reply.querySelector('small').textContent=name;
    reply.querySelector('p').textContent=line;
    const list=reply.querySelector('div');list.replaceChildren();
    choices=items.filter(Boolean).map(([label,fn],i)=>{
      const btn=document.createElement('button');btn.type='button';btn.dataset.key=(i+1)%10;
      btn.textContent=label;
      btn.onclick=()=>{if(!closed&&choices[i]===btn){resume();fn()}};
      list.append(btn);return btn;
    });
    if(kind==='sfPay'){
      const change=document.createElement('button');change.id='floorBack';
      change.textContent='Изменить заказ';change.onclick=foodMenu;list.append(change);choices.push(change);
    }
    for(const button of choices)touchControl(button,true);
    reply.scrollTop=0;choices[0]?.focus({preventScroll:true});
  }
  function resume(){
    p.speaking=false;p.cup=null;p.paperFlight=null;choices=[];reply.hidden=true;dlg.dataset.mode='walk';
    refresh();if(ready)update(true);
  }
  function cancel(){
    if(pending)return cancelDestination();
    if(view?.horns?.phase)return leaveHorns();
    if(liftPhase){resume();waitOutside();update(true);return}
    if(ready&&choices.length)resume();else close()
  }
  const back=['Назад',()=>{}];
  const incident=opts.incident;
  const stops={
    1:[3,'drinkit','К выдаче','Сверить № 317'],
    2:[5,'vera','К Вере','Открыть выписку'],
    3:[4,'lev','К Льву','Проверить очередь'],
    4:[17,'','К Маше',''],
    5:[3,'drinkit','К выдаче','Забрать № 317'],
    6:[17,'','К Маше','']
  };
  // Keep pickup local to this visit. An interrupted delivery resumes at
  // the counter; the saved final step means Masha actually got her cup.
  let carryingCocoa=false;
  const incidentStop=()=>stops[carryingCocoa?6:incident.step];
  function followIncident(){
    const [to,key]=incidentStop();
    if(to===17)travel(17,null,()=>{
      if(carryingCocoa)incident.advance();
      close();incident.report();
    });
    else travel(to,key);
  }
  function investigate(){
    const talk=(who,line,items)=>say(who+'   /   № 317',line,items,'sfTalk');
    function found(who,text,label){
      if(incident.step===5)carryingCocoa=true;
      else incident.advance();
      update(true);
      talk(who,text,[[label,followIncident],['Осмотреть этаж',()=>{}]]);
    }
    if(incident.step===1){
      talk('Бариста','Вижу № 316 и № 318. Между ними пусто. Может, пробить какао ещё раз?',[
        ['Сначала найти платёж',()=>found('Бариста','В чеке Маши 160 ₽, время 23:17. Загляни к Вере на пятый, она проверит платёж.','К Вере на 5-й')],
        ['Пробить заново',()=>talk('Бариста','А если спишется дважды? Лучше сверим чек Маши.',[['Посмотреть выдачу',investigate]])]
      ]);
    }else if(incident.step===2){
      talk('Вера','Два чека на 160 ₽. Какой из них Машин?',[
        ['23:16 · № 316',()=>talk('Вера','Это чай. У Маши в чеке другая минута.',[['Сверить ещё раз',investigate]])],
        ['23:17 · № 317',()=>found('Вера','Деньги у кофейни. Лев на четвёртом проверит, дошло ли подтверждение до кассы.','К Льву на 4-й')]
      ]);
    }else if(incident.step===3){
      talk('Лев','Связь с кассой пропала на секунду. Подтверждение № 317 всё ещё в очереди. Соседние заказы уже дошли.',[
        ['Передать Маше номер заказа',()=>found('Лев','Отметил № 317 в журнале. На семнадцатом решите с Машей, что отправить на кассу.','К Маше на 17-й')],
        ['Посмотреть журнал',()=>talk('Лев','№ 316 и № 318 доставлены. № 317 ждёт отправки. Два стакана вместо одного нам точно не нужны.',[['Передать Маше номер заказа',()=>{incident.advance();update(true);followIncident()}],back])]
      ]);
    }else if(incident.step===5){
      found('Бариста','Какао с двойным маршмеллоу для Маши! Чек один, как и договаривались.','Отнести Маше на 17-й');
      showCup();
    }
  }
  function lift(){
    // Calling from a reply leaves the current purchase unconfirmed.
    if(choices.length)resume();
    if(view?.horns?.phase)leaveHorns();
    if(liftPhase)return;
    const key=names[floor][0];
    if(nearest()!==key){callOnArrival=true;walk(key);return}
    stop();callOnArrival=false;
    Object.assign(p,point(key),{yaw:pi,pitch:.07,facing:pi,shot:key,framed:true,focus:1});
    showLift('calling');sound('click');
    const mission=incident&&incidentStop();
    panel=window.iskraLift.panel({
      from:floor,limited:!opts.onStop&&!mission,mission:!!mission,suggested:mission?mission[0]:opts.suggested,
      onEnter(){
        showLift('entering');refresh();
        if(!view||reduced)board();
      },
      onCancel(){
        panel=null;
        if(liftPhase==='entering')arrive(key);
        waitOutside();update(true);
      },
      onBackrooms:after=>{
        nested=true;stop();
        openSpecial('liminal',opts.sound,opts.skin,()=>{
          nested=false;last=performance.now();refresh();after();
        });
      },
      onSelect(to){
        panel=null;
        if(mission)return followIncident();
        if(to>=3&&to<=5)return travel(to);
        if(to<0&&view)prepare(to);
        travel(to,null,()=>{
          close();
          if(opts.onStop)opts.onStop(to);
          else activity('drift',opts.sound,opts.skin,to);
        });
      },
      extra:mission?{label:'№ 317 · '+mission[2],run(){
        panel=null;waitOutside();followIncident();
      }}:opts.onStop?null:{label:'В меню',run:close}
    });
    if(window.iskraCabin&&!reduced)view?.prepare('cabin');
    if(!view||reduced)openDoors();
    update(true);
  }
  function openDoors(){
    view?.doors(1);showLift('ready');sound('arrival');panel.ready();refresh();
  }
  function board(){
    showLift('inside');
    if(view&&window.iskraCabin){view.make('cabin');sceneFloor='cabin'}
    panel.choose();refresh();
  }
  // Every detour should return to the next unfinished step of the same lunch.
  function canteenGoal(){return paid?'table':!tray?'tray':!fork?'fork':cart?'till':'salad'}
  function toCanteen(){travel(3,canteenGoal())}
  function venueChoices(to){
    const game=floor===5?'Платёж на ходу':'Разбор по долям';
    if(!view)return [['Автомат · '+game,()=>visitWing('bonusGame')]];
    return [to('Т-Кадр · Сфотографироваться','photoWing'),
      to('Игра · '+game,'bonusGame'),
      to('Автомат с едой','vendo')];
  }
  let interruptWing=null;
  async function visitWing(k){
    stop();nested=true;
    const finish=()=>{
      interruptWing=null;
      if(closed)return;
      nested=false;last=performance.now();view?.fit();resume();act.focus({preventScroll:true});
    };
    // Vending and the camera need the floor renderer. Other nested
    // games have their own input and can continue in the stills viewer.
    if(k==='vendo'||k==='photoWing')interruptWing=finish;
    try{
      if(k==='vendo')view.vend({reduce:reduced,sound:opts.sound,done:id=>{
        if(id){speedUntil=performance.now()+60000;window.iskraLife?.snack();window.iskraMilestone?.('vendo')}
        finish();
      }});
      else if(k==='photoWing'){
        await load(files.kadr);
        if(closed||!view)return;
        interruptWing=window.iskraKadr.open({
          floor,capture:angle=>view?.photo(p,angle),close:finish,
          guest:view.booth?.source,clear:()=>view?.booth?.clear(),
          release:view.booth&&((source,img)=>{
            if(closed||!view?.booth||here!=='photoWing')return;
            arrive('photoWing');
            view.booth.place(source,img,sound,reduced);
            update(true);refresh();
          })
        });
      }else{
        await load(files.afterhours);
        if(!closed)window.iskraAfterhours.open(floor,finish,reduced);
      }
    }catch(error){
      if(closed||(!view&&k==='photoWing'))return;
      console.warn('Лаунж',error);
      finish();say('Лаунж','Не удалось открыть. Попробуем ещё раз?',[['Повторить',()=>visitWing(k)],back]);
    }
  }
  function navigation(){
    if(incident)return lift();
    if(view?.horns?.phase)leaveHorns();
    const to=(label,k)=>[label,()=>walk(k)];
    const chair=view?.horns&&!(floor===3&&tray)&&to('Рога в дело','horns');
    if(floor===3)say('Москва   /   3 этаж','Куда пойдём?',[
      to('Дринкит','drinkit'),['Столовая',toCanteen],
      fork&&!paid&&['Выбрать блюдо',foodMenu],opts.onTennis&&to('Настольный теннис','tennis'),chair,
      ['Игра · Обед на троих',lunchGame],back
    ]);
    else if(floor===5)say('T-Pay   /   5 этаж','Куда пойдём?',[
      to('Рита · Интернет-магазин','rita'),to('Антон · Кофейня','anton'),
      to('Вера · Сверка платежей','vera'),to('Витрина терминалов · Искра в цепи','museum'),
      to('Игра · Пульс касс','pulseGame'),...venueChoices(to),chair,back
    ]);
    else say('Долями   /   4 этаж','К кому заглянем?',[
      to('Мира · дизайн','mira'),to('Лев · разработка','lev'),
      to('Ася · продукт','asya'),to('Мастерская · Снежинка и авиапочта','studio'),
      to('Игра · Ровный счёт','splitGame'),...venueChoices(to),chair,back
    ]);
  }
  function foodMenu(){
    say('Столовая','К какой стойке подойти?',[
      ...dishes.map((d,i)=>[(cart&(1<<i)?'✓ ':'')+d.name+' · '+price(d.price),()=>walk(d.id)]),back
    ]);
  }
  // The team has one sponsored order per shift. A personal cup is a separate
  // purchase, including when a saved souvenir is already on the postcard.
  function showCup(){
    sound('brew');
    p.cup=reduced?1:0;
    if(!view||!p.framed)reply.classList.add('cupReady');
    refresh();
  }
  function drinkMenu(){
    const tell=(text,list)=>say('Бариста   /   Дринкит',text,list,'sfTalk');
    const change=['Выбрать другой напиток',drinkMenu];
    const confirm=drink=>{
      const total=price(drink.price);
      if(wallet.balance()<drink.price)return tell('На '+drink.name.toLowerCase()+' нужно '+total+'. Осталось '+price(wallet.balance())+'.',[change,back]);
      const via=methods.find(([id])=>id===wallet.preferred)?.[1]||'Картой';
      const source=trial?'На прогулку':'В кошельке Искры';
      tell(drink.name+' с собой. '+source+' '+price(wallet.balance())+'.',[
        [via+' · '+total,()=>{
          const receipt=wallet.payDrink(drink.slot);
          if(!receipt)return drinkMenu();
          const perk=trial?'Осталось '+price(receipt.balance)+'.':receipt.note||'В следующем забеге будет дополнительный рывок.';
          tell(drink.name+' готов! Чек № '+receipt.number+' на '+price(receipt.total)+'. '+perk,[
            ['Забрать с собой',()=>{}],['В столовую',toCanteen]
          ]);
          showCup();
        }],change,back
      ]);
      choices[0].setAttribute('data-payment','');
    };
    tell('Что налить для тебя?',[
      ...wallet.drinks.map(drink=>[drink.name+' · '+price(drink.price),()=>confirm(drink)]),
      ['К заказу команды',()=>coffee()]
    ]);
  }
  function coffee(studio=false){
    stop();nested=true;
    window.night25.open({bridge:true,studio,tpay:shift.done,sound:opts.sound,order,
      onOrder(value){order=value;opts.onOrder?.(value)},
      onPersonal:wallet.payDrink?drinkMenu:undefined,
      onClose(){nested=false;resume();last=performance.now()},
      onTennis:opts.onTennis?tennis:undefined,
      onStudio:()=>travel(4,'studio'),
      onCanteen:toCanteen
    });
  }
  function tennis(){close();opts.onTennis?.()}
  // A local rehearsal. These two transactions never touch the lunch wallet.
  const shift={web:false,pos:false,done:false,lit:false};
  const payGoal=()=>!shift.web?'rita':!shift.pos?'anton':'vera';
  const payLabel={rita:'К Рите',anton:'К Антону',vera:'К Вере',museum:'К витрине',lift5:'К лифту'};
  function payProgress(key){
    shift[key]=true;
    view?.payments(shift);
    if(!view)still(here);
    update(true);refresh();
  }
  function payStory(k){
    const talk=(who,line,items)=>say(who,line,items,'sfTalk');
    const rita='Рита   /   Интернет-эквайринг',anton='Антон   /   Торговый эквайринг';
    const vera='Вера   /   Дежурная смена';
    const to=target=>[payLabel[target],()=>walk(target)];
    const more=()=>[to(payGoal()),['Осмотреть этаж',()=>{}]];
    if(k==='museum'){
      say('Витрина   /   Бесконтактная оплата',shift.lit?
        'Витрина горит! Попробуешь собрать три схемы за меньшее число ходов?':
        'Зажги праздничную витрину. Проведи сигнал через три схемы.',[
        ['Играть · Искра в цепи',()=>playCabinet(true)],
        ['Заглянуть за кулисы',()=>say('Эквайринг','На сайте и у кассы банк помогает магазину принять оплату и сообщает, прошёл ли платёж.',[to('rita'),to('anton'),back])],
        back
      ]);
      return;
    }
    if(k==='rita'){
      if(shift.web)return talk(rita,'Заказ № 17 уже оплачен. Обе термокружки ждут упаковки.',more());
      const account=()=>talk('Приложение Т-Банка   /   Тест','Заказ № 17 · Две термокружки за 980 ₽. С какого счёта спишем?',[
        ['Карманные деньги · 800 ₽',()=>talk(rita,'Не хватает 180 ₽. Деньги остались на счёте. Давай попробуем другой.',[
          ['Выбрать другой счёт',account],back])],
        ['Ярмарка · 1 200 ₽',()=>talk('T-Bank Pay   /   Тест','Ярмарка · 2 × 490 ₽. После оплаты на счёте останется 220 ₽.',[
          ['Оплатить 980 ₽',()=>{payProgress('web');talk(rita,'Магазин получил подтверждение. И ни одной цифры с карты вводить не пришлось!',more())}],
          ['Сменить счёт',account],back])],
        back
      ]);
      talk(rita,'Скоро открываем ярмарку! Купишь с телефона две термокружки без ввода номера карты?',[
        ['Выбрать T-Pay',account],
        ['Ввести номер карты',()=>talk(rita,'Оставим карту в кармане. Кнопка T-Pay на сайте откроет приложение Т-Банка.',[
          ['Выбрать T-Pay',account],back])],back
      ]);
      return;
    }
    if(k==='anton'){
      if(shift.done)return talk(anton,'Чек № 18 на 260 ₽ у меня! Два капучино отдал, списание одно. Успели, пока пенка не осела.',[
        ['В Дринкит',()=>travel(3,'drinkit')],...more()
      ]);
      if(shift.pos)return talk(anton,'Заказ № 18 оплачен. Кофе уже готов, а подтверждение для кассы где-то задержалось.',more());
      const tap=(steady=false)=>{
        let aligned=steady||reduced;
        const prompt=aligned?'Телефон над терминалом. Приложи его, чтобы оплатить кофе.':
          'Нажми «Приложить», когда телефон окажется в жёлтой зоне.';
        talk('T-Pay   /   Тест · 260 ₽',prompt,[
          ['Приложить',()=>{
            if(!aligned)return talk(anton,'Телефон прошёл мимо считывателя. Списания нет.',[
              ['Ещё раз',()=>tap()],['Придержать телефон',()=>tap(true)],back]);
            payProgress('pos');
            talk(anton,'На терминале «Оплачено», а касса всё ещё ждёт ответ. Запомним номер заказа — 18.',more());
          }],back
        ]);
        // Judge the visible position at press time. Wait for a click to commit
        // so dragging off the button or scrolling still cancels a tap.
        const button=choices[0];
        const rail=document.createElement('span');
        rail.className='sfReader'+(aligned?' still':'');
        rail.setAttribute('aria-hidden','true');
        rail.innerHTML='<i></i><b></b>';
        button.prepend(rail);
        if(aligned)return;
        const inZone=()=>{
          const zone=rail.firstChild.getBoundingClientRect(),phone=rail.lastChild.getBoundingClientRect();
          const centre=phone.left+phone.width/2;
          return centre>=zone.left&&centre<=zone.right;
        };
        let press;
        button.onpointerdown=e=>{if(e.button===0)press={id:e.pointerId,hit:inZone()}};
        button.onpointercancel=e=>{if(e.pointerId===press?.id)press=null};
        button.addEventListener('click',e=>{
          aligned=e.detail&&press&&(e.pointerId==null||e.pointerId===press.id)?press.hit:inZone();
        },true);
      };
      talk(anton,'А теперь кофе на месте. На терминале 260 ₽, на тестовом телефоне уже настроен T-Pay.',[
        ['Поднести телефон',()=>tap()],
        ['Сверить заказ',()=>talk(anton,'Заказ № 18 · Два капучино по 130 ₽. Сумма верная.',[['Поднести телефон',()=>tap()],back])],back
      ]);
      return;
    }
    if(k!=='vera')return;
    const drinkit=()=>travel(3,'drinkit');
    const finale=()=>talk(vera,order?.picked?'Ярмарка открыта! Две кружки, два кофе и ни одного двойного списания.':
      order?'Заказ в Дринките уже ждёт тебя. Ярмарка открыта!':
      'Ярмарка открыта! Я включила T-Pay для нашего заказа в Дринките. Угостим команду?',[
        ['В Дринкит',drinkit],to('museum'),['Остаться на этаже',()=>{}]
      ]);
    if(shift.done)return finale();
    if(!shift.web||!shift.pos)return talk(vera,'Нужны две пробные покупки. Рита проверяет магазин на сайте, Антон — терминал у стойки.',[
      !shift.web&&to('rita'),!shift.pos&&to('anton'),back
    ]);
    const review=()=>talk(vera,'Касса ждёт ответ. Найди в журнале банка платёж за два капучино.',[
      ['№ 17 · 980 ₽',()=>talk(vera,'Это кружки с сайта. Антон пробивал кофе на терминале.',[['Сверить ещё раз',review],back])],
      ['№ 18 · 260 ₽',()=>talk('Банк   /   Заказ № 18','Платёж подтверждён. Повторно прикладывать телефон не нужно.',[
        ['Передать статус на кассу',()=>{payProgress('done');window.iskraMilestone?.('tpay');finale()}],back
      ])],back
    ]);
    talk(vera,'Гость торопится, касса зависла. Что делаем с заказом на кофе?',[
      ['Проверить статус в банке',review],
      ['Попросить оплатить снова',()=>talk(vera,'Стой! Если платёж уже прошёл, мы спишем деньги дважды. Сначала найдём заказ.',[
        ['Открыть журнал',review],back])],back
    ]);
  }

  function projectGoal(){
    return !project.design?'mira':!project.tested?'lev':!project.launched?'asya':'studio';
  }
  function speak(k){
    const talk=(name,line,items)=>say(name,line,items,'sfTalk');
    if(k==='mira'){
      const design=v=>()=>{
        if(v!==project.design){project.design=v;project.tested=project.launched=false}
        view?.design?.(v,project.launched);dirty=true;
        talk('Мира   /   Дизайнер',v==='Даты платежей'?'Выделила ближайшую дату. Проверим, попадёт ли платёж на каникулы?':'Сумма на первом плане. Проверим, сколько останется после первого платежа?',[
          ['Пойти к Льву',()=>walk('lev')],['Посмотреть эскиз ещё раз',()=>speak('mira')]
        ]);
      };
      talk('Мира   /   Дизайнер','Делаем календарь для Долями. Что показать первым?',[
        ['Даты платежей',design('Даты платежей')],['Остаток к оплате',design('Остаток к оплате')],back
      ]);
    }else if(k==='lev'){
      if(!project.design)return talk('Лев   /   Разработчик','Жду макет от Миры. Поможешь ей выбрать главный показатель?',[
        ['К Мире',()=>walk('mira')],back
      ]);
      const dates=project.design==='Даты платежей';
      const test=ok=>()=>{
        if(ok)project.tested=true;
        talk('Лев   /   Разработчик',ok?'Всё сходится! Ася у большого экрана, покажем ей календарь.':
          dates?'Считаем ровно две недели от 31 декабря.':'Всего четыре части по 200 ₽. Одну уже внесли.',[
          ok?['Показать Асе',()=>walk('asya')]:['Попробовать ещё раз',()=>speak('lev')],back
        ]);
      };
      talk('Лев   /   Разработчик',dates?'Первый платёж 31 декабря. Следующий через две недели. Какая дата на экране?':'Из 800 ₽ внесли первую четверть. Сколько ещё к оплате?',[
        [dates?'7 января':'600 ₽',test(!dates)],[dates?'14 января':'400 ₽',test(dates)],back
      ]);
    }else if(k==='asya'){
      if(!project.tested)return talk('Ася   /   Руководитель продукта','Хочу показать команде новый календарь покупок. Мира делает макет, Лев проверяет расчёты. Выручишь?',[
        [project.design?'К Льву':'К Мире',()=>walk(projectGoal())],back
      ]);
      const focus=project.design==='Даты платежей'?'Следующий платёж 14 января':'Осталось 600 ₽ из 800 ₽';
      talk('Ася   /   Руководитель продукта',project.launched?'Календарь уже на экране. Спасибо, Искра!':'«'+focus+'». Покажем этот вариант команде?',[
        project.launched?['В мастерскую',()=>walk('studio')]:['Запустить показ',()=>{
          project.launched=true;window.iskraMilestone?.('dolyame');view?.design?.(project.design,true);dirty=true;
          say('Команда Долями',focus+'. Календарь готов к показу!',[
            ['Зайти в мастерскую',()=>walk('studio')],['К лифту',lift]
          ]);
        }],['Изменить макет',()=>walk('mira')],back
      ]);
    }else{
      const delivered=order?.picked;
      say('Мастерская   /   Долями',delivered?'Напитки на столе. Можно украсить открытку или отправить письма коллегам.':
        'Запусти самолётик с письмом или вырежи снежинку. Принесёшь напитки из Дринкита — сложим фигурку для открытки.',[
        delivered?['Сложить фигурку для открытки',()=>coffee(true)]:['Спуститься за напитками',()=>travel(3,'drinkit')],
        [window.iskraPaper?.saved?'Изменить снежинку':'Вырезать снежинку',()=>paperStudio(false)],
        ['Игра · Авиапочта',()=>paperStudio(true)],back
      ]);
    }
  }
  let cutout;
  function decorate(){
    // A slow or unavailable editor must never delay the elevator or the calendar.
    if(!window.iskraPaper){
      view?.design(project.design,project.launched);
      load(files.paper).then(()=>{
        if(!closed&&sceneFloor===4&&window.iskraPaper?.saved){decorate();refresh()}
      },()=>{});
      return;
    }
    const pattern=window.iskraPaper.saved;
    if(view)return view.design(project.design,project.launched,pattern);
    if(!pattern){cutout?.remove();cutout=null;return}
    if(!cutout){
      cutout=document.createElement('canvas');cutout.id='floorSnow';
      cutout.width=160;cutout.height=480;cutout.setAttribute('aria-hidden','true');
      canvas.after(cutout);
    }
    window.iskraPaper.draw(cutout,pattern);
  }
  function paperStudio(mail){
    const studio=mail?window.iskraAirMail:window.iskraPaper;
    if(!studio){
      say('Мастерская','Достаём бумагу…',[back]);
      const waiting=choices[0];
      load(mail?files.mail:files.paper).then(()=>{
        if(!closed&&choices[0]===waiting){resume();paperStudio(mail)}
      },()=>{
        if(!closed&&choices[0]===waiting)say('Мастерская','Не удалось открыть мастерскую.',[['Повторить',()=>paperStudio(mail)],back]);
      });
      return;
    }
    stop();nested=true;
    studio.open(dlg,note=>{
      if(note&&!mail)decorate();
      nested=false;last=performance.now();resume();
      if(note)cue.textContent=note;
      act.focus({preventScroll:true});
    },sound,reduced);
  }
  function lunchGame(){
    if(!window.iskraTrays){
      say('Столовая','Готовим подносы…',[back]);
      const waiting=choices[0];
      load(files.trays).then(()=>{
        if(!closed&&choices[0]===waiting){resume();lunchGame()}
      },()=>{
        if(!closed&&choices[0]===waiting)say('Столовая','Не удалось открыть игру.',[['Повторить',lunchGame],back]);
      });
      return;
    }
    stop();nested=true;
    window.iskraTrays(drawDish,sound,()=>{
      nested=false;last=performance.now();resume();
      (el('Game').hidden?el('Nav'):el('Game')).focus({preventScroll:true});
    });
  }
  function placeTray(){
    if(floor===3)view?.serve({mask:cart,tray,fork,total:amount(cart),paid:!!paid,placed:here==='table'&&!!paid});
  }
  // Dish artwork is immutable. Keep up to four canvases for this visit
  // instead of drawing the entire order again on each change or payment.
  const plates=[];
  function updateTray(){
    el('Tray').hidden=floor!==3||!tray;
    const food=el('Plates');food.replaceChildren();
    el('Cutlery').style.display=fork?'block':'none';
    placeTray();refresh();
    if(!tray)return;
    for(const [i,d] of dishes.entries())if(cart&(1<<i)){
      if(!plates[i]){
        const pic=document.createElement('canvas');
        pic.setAttribute('role','img');pic.setAttribute('aria-label',d.name);pic.title=d.name;
        drawDish(pic,i);plates[i]=pic;
      }
      food.append(plates[i]);
    }
    el('Cost').textContent=cart?(paid?'Оплачено · ':'')+price(amount(cart)):fork?'Поднос и приборы':'Поднос';
  }
  function checkout(){
    if(!cart)return foodMenu();
    if(paid)return walk('table');
    const total=amount(cart);
    if(wallet.balance()<total)return say('Кассир','На подносе '+price(total)+', а в кошельке '+price(wallet.balance())+'. Что вернём?',[
      ...dishes.map((d,i)=>(cart&(1<<i))&&['Убрать · '+d.name,()=>{
        cart&=~(1<<i);updateTray();if(cart)checkout();else walk('salad')
      }]),back
    ]);
    const method=(id,label)=>()=>{
      if(paid||!cart)return;
      const receipt=wallet.pay(cart,id);
      if(!receipt)return checkout();
      paid=receipt;
      if(receipt.resumed){cart=receipt.cart;tray=fork=true}
      updateTray();update(true);
      const detail=receipt.resumed?'Обед уже оплачен в другой вкладке. Поднос у тебя.':
        trial?'На прогулку осталось '+price(receipt.balance)+'.':receipt.note||'Бонусных забегов с четвёртой жизнью · '+receipt.bonus+'.';
      say('Чек № '+receipt.number+'   /   '+label,'Оплачено '+price(receipt.total)+'. '+detail,[
        ['К столику у окна',()=>walk('table')],['Продолжить прогулку',()=>{}]
      ]);
    };
    const sorted=methods.slice().sort(([a],[b])=>Number(b===wallet.preferred)-Number(a===wallet.preferred));
    say('Касса   /   '+(trial?'Тренировка':'В кошельке')+'   '+price(wallet.balance()),price(total)+'. Как оплатим?',
      sorted.map(([id,label])=>[label,method(id,label)]),'sfPay');
    for(const option of choices)if(option.dataset.key)option.setAttribute('data-payment','');
  }
  function eat(){
    if(!paid)return toCanteen();
    const earned=wallet.finishMeal(paid.number);
    paid=null;cart=0;tray=fork=false;updateTray();update(true);
    say('Столик у окна',wallet.note||(earned?'Обед в хорошей компании. Кешбэк 50 ₽ уже в кошельке.':'Спасибо за обед!'),[
      ['Заглянуть в Долями',()=>travel(4)],['К лифту',lift],['Остаться на этаже',()=>{}]
    ]);
  }
  function playCabinet(wire=false){
    stop();nested=true;
    window.iskraArcades.open(floor,()=>{
      if(wire){
        shift.lit=!!window.iskraArcades.circuitRecord();
        if(view)view.payments(shift);else still(here);
      }else view?.refreshCabinet();
      nested=false;last=performance.now();resume();
      act.focus({preventScroll:true});
    },sound,wire);
  }
  function run(){
    if(!here||route||choices.length||nested||!ready)return;
    if(view?.horns?.phase){
      stop();view.horns.use(p);update(true);return;
    }
    if(here==='horns')return walk('horns');
    if(liftPhase)return
    if(incident)return investigate();
    const k=here;
    if(k.startsWith('lift'))return lift();
    if(['photoWing','bonusGame','vendo'].includes(k))return visitWing(k);
    if(k.startsWith('plane')){
      const other=floor===4?5:4;
      const pair=window.iskraLife.found('plane'+other);
      const first=!window.iskraLife.found(k);
      window.iskraMilestone(k);
      if(first&&!reduced){p.paperFlight=0;sound('slide')}
      say('Записка на крыле   /   '+floor+' этаж',
        pair?'Два крыла сложились в знак «− −». Найди его на панели в лифте.':
        floor===4?'«Я нарисовал на кнопке одну чёрточку. Вторую унесло наверх, к правому окну».':'«Я нашла половинку номера этажа. Вторая осталась внизу, у левого дивана».',
        [[pair?'К лифту':'Отправиться на '+other+'-й',()=>pair?lift():travel(other)],['Остаться',()=>{}]],'sfPaper');
      return;
    }
    if(k==='drinkit')return coffee();
    if(k==='tennis')return tennis();
    if(k==='splitGame'||k==='pulseGame')return playCabinet();
    if(floor===5)return payStory(k);
    if(floor===4)return speak(k);
    if(k==='table')return eat();
    if(paid)return walk('table');
    if(!tray&&k!=='tray')return walk('tray');
    if(tray&&!fork&&k!=='fork')return walk('fork');
    if(k==='tray'){if(tray)return walk('salad');tray=true}
    else if(k==='fork'){if(fork)return walk('salad');fork=true}
    else if(k==='till')return checkout();
    else{
      const i=dishes.findIndex(d=>d.id===k);
      if(i<0)return;
      cart^=1<<i;
    }
    updateTray();update(true);
  }
  function options(k){
    if(k==='horns')return ['Прицелиться',''];
    if(k.startsWith('plane'))return [window.iskraLife.found(k)?'Прочитать записку':'Запустить самолётик','photoWing'];
    if(k==='photoWing')return ['Сфотографироваться','bonusGame'];
    if(k==='bonusGame')return [floor===5?'Платёж на ходу':'Разбор по долям','photoWing'];
    if(k==='vendo')return ['Выбрать перекус','photoWing'];
    if(k==='splitGame')return ['Играть в «Ровный счёт»',projectGoal()];
    if(k==='pulseGame')return ['Играть в «Пульс касс»',payGoal()];
    if(floor===5){
      const label={lift5:'Вызвать лифт',rita:shift.web?'Сверить заказ':'Проверить оплату',
        anton:shift.done?'Поговорить с Антоном':shift.pos?'Найти чек':'Испытать терминал',vera:shift.done?'Поговорить с Верой':'Проверить платежи',
        museum:'Осмотреть витрину'};
      const next=payGoal();
      return [label[k],k!==next?next:{rita:'anton',anton:'vera',vera:shift.done?'lift5':'museum'}[k]];
    }
    if(k.startsWith('lift'))return ['Вызвать лифт',floor===3?(paid?'table':'drinkit'):projectGoal()];
    if(k==='drinkit')return [order&&!order.picked?'Забрать заказ':'Заказать в Дринките',canteenGoal()];
    if(k==='tennis')return ['Сыграть в теннис',canteenGoal()];
    if(floor===4){
      const label={mira:'Поговорить с Мирой',lev:'Проверить расчёт со Львом',asya:'Поговорить с Асей',studio:'Войти в мастерскую'};
      const next=projectGoal();
      return [label[k],k!==next?next:{mira:'lev',lev:'asya',asya:'studio',studio:'lift4'}[k]];
    }
    if(k==='table')return [paid?'Пообедать':toLabel[canteenGoal()],paid?'':'drinkit'];
    if(paid)return ['Отнести обед к окну',''];
    if(!tray)return k==='tray'?['Взять поднос','']:['К подносам',''];
    if(!fork)return k==='fork'?['Взять приборы','']:['К приборам',''];
    if(k==='till')return [cart?'Выбрать способ оплаты':'Выбрать блюдо',cart?'salad':''];
    if(k==='tray'||k==='fork')return ['К раздаче',cart?'till':''];
    const index=dishes.findIndex(d=>d.id===k);
    const verb=cart&(1<<index)?'Вернуть':'Взять';
    return [verb+' · '+price(dishes[index].price),itinerary[itinerary.indexOf(k)+1]];
  }
  function nearest(){
    if(route)return '';
    // The café runs along the aisle from the collection slots (z=7)
    // to the kiosks (z=13). The camera marker alone misses both ends.
    if(floor===3 && p.x>=-1.15 && p.z>=6.6 && p.z<=13.65)return 'drinkit';
    // The walk-to point is set back for the camera. Continue to offer the
    // button up to the actual threshold and at either side of the door.
    if (Math.abs(p.x)<2.18 && p.z >= (floor===3 ? 17.12 : 5.94)) return names[floor][0];
    if(floor!==3&&view&&!incident&&dist(p,point('plane'+floor))<1.17)return 'plane'+floor;
    let closest='',range=1.58;
    for(const k of names[floor]){
      if(k==='tennis'&&!opts.onTennis)continue;
      const d=dist(p,point(k));
      if(d<range){range=d;closest=k}
    }
    if(!closest&&!incident&&!(floor===3&&tray)&&view?.horns?.near(p))return 'horns';
    return closest;
  }
  const toLabel={...payLabel,photoWing:'К фотозоне',bonusGame:'К автомату',vendo:'К перекусу',tray:'К подносам',fork:'К приборам',salad:'К салату',soup:'К супу',pasta:'К пасте',
    cakes:'К сырникам',till:'К кассе',table:'К столику',drinkit:'К Дринкиту',lev:'К Льву',mira:'К Мире',
    asya:'К Асе',studio:'В мастерскую',lift4:'К лифту'};
  const bump=el('Bump');
  function canBump(){
    return !incident&&!route&&!p.tumble&&view?.colleague&&dist(p,view.colleague)<1.4;
  }
  bump.onclick=()=>{
    if(!ready||ride||nested||choices.length||!canBump())return;
    const c=view.colleague,d=dist(p,c), reach=Math.max(0,d-.68)/d;
    p.facing=Math.atan2(c.x-p.x,p.z-c.z);
    const diff=Math.atan2(p.x-c.x,p.z-c.z)-c.yaw;
    p.tumble={age:0,still:reduced,turn:clamp(Math.atan2(Math.sin(diff),Math.cos(diff)),-1.25,1.25),
      dx:(c.x-p.x)*reach,dz:(c.z-p.z)*reach};
    bump.hidden=true;refresh();
  };
  function leaveHorns(){
    stop();view.horns.end(p);
    delete dlg.dataset.horns;delete dlg.dataset.strike;
    displayMode();update(true);
  }
  let coffeeSide=false;
  function update(force=false){
    const h=view?.horns;
    if(h?.phase){
      const rolling=h.phase==='roll',aim=h.phase==='aim';
      here='horns';dlg.dataset.station=here;
      el('Place').textContent='Рога в дело';
      dlg.dataset.horns=h.phase;dlg.dataset.strike=String(h.win);
      el('Game').hidden=bump.hidden=true;
      el('Hint').textContent=aim?'A / D · прицел    E · боднуть    Esc · отойти':'';
      cue.textContent=(aim&&matchMedia('(pointer:coarse)').matches?'Смахни ↔ · ':'')+h.feedback();
      act.hidden=rolling;act.textContent=aim?'Боднуть кресло':'Ещё раз';
      go.hidden=false;go.textContent='Отойти';
      return;
    }
    const hideBump=!canBump();
    if(bump.hidden!==hideBump)bump.hidden=hideBump;
    const k=nearest(),location=p.z< -9&&floor!==3?'Лаунж':floor===5?'T-Pay':floor===4?'Долями':p.z< -2?'Столовая':'Переход между башнями';
    // The opposite side of the bridge bypasses the café's interaction zone.
    // Crossing its midpoint still changes the next stop and the route hint.
    const beforeCafe=floor===3&&p.z>12;
    if(k===here&&!force&&coffeeSide===beforeCafe&&el('Place').textContent===location)return;
    coffeeSide=beforeCafe;
    const atRegister=k==='till'&&here!=='till'&&cart&&!paid;
    here=k;dlg.dataset.station=k;
    placeTray();
    el('Place').textContent=location;
    el('Number').textContent=floor+' этаж';
    const game=el('Game');
    game.hidden=!!route||!(k==='lift4'||k==='lift5'||(k==='tray'&&!tray));
    if(!game.hidden)game.textContent=floor===3?'Игра · Обед на троих':floor===4?'Игра · Ровный счёт':'Игра · Пульс касс';
    if(liftPhase)return;
    if(route){
      cue.textContent=stations[goal][0];act.hidden=true;go.hidden=false;go.textContent='Остановиться';return;
    }
    if(incident){
      const [to,key,where,action]=incidentStop();
      game.hidden=true;
      const reached=!!key&&k===key;
      cue.textContent=reached?stations[k][0]+' · № 317':'Заказ № 317 · '+to+' этаж';
      act.hidden=!reached;act.textContent=action;
      go.hidden=reached;go.textContent=where;
      return;
    }
    const suggested=floor===5?payGoal():floor===4?projectGoal():!tray&&beforeCafe?'drinkit':canteenGoal();
    const [label,next]=k?options(k):['',suggested];
    goal=next;act.hidden=!label;act.textContent=label;
    go.hidden=!goal;go.textContent=toLabel[goal]||'';
    cue.textContent=k==='photoWing'&&view?.booth?.source?view.booth.caption:k?stations[k][0]:floor===5?'Новогодняя ярмарка':floor===4?'Календарь покупок':beforeCafe?'Кофейня по пути в столовую':'Линия раздачи';
    if(atRegister&&ready&&!choices.length)checkout();
  }
  function arrive(k){
    route=null;
    Object.assign(p,point(k),{yaw:stations[k][3],pitch:stations[k][4]||0,facing:stations[k][3],stride:0,shot:k,focus:1,framed:true});
    if(k==='horns')view.horns.begin(p,sound,reduced);
    if(!view)still(k);
    update(true);refresh();
    if(callOnArrival&&k.startsWith('lift'))lift();
  }
  function walk(k){
    if(!k?.startsWith('lift'))callOnArrival=false;
    if(k==='horns'&&!view?.horns)return;
    if(!k||!ready)return;
    stop();goal=k;
    if(reduced||!view||dist(p,point(k))<.1)return arrive(k);
    route=path(floor,p,point(k),view.horns);
    if(!route)return arrive(k);
    update(true);
  }
  function still(k){
    if(k==='vera'&&shift.web&&shift.pos)k=shift.done?'fair':'review';
    if(k==='museum'&&shift.lit)k='museumLit';
    if(k==='lift5'&&shift.done)k='openFair';
    if(k==='rita'&&shift.web)k='onlinePaid';
    if(k==='anton'&&shift.pos)k='coffeePaid';
    if(k==='asya'&&project.design==='Остаток к оплате')k='remainder';
    const images=innerWidth<innerHeight&&files.vertical?files.vertical:files.still;
    const image=images[k]||images[names[floor][0]];
    dlg.style.backgroundImage='url("'+image+'")';
  }
  function displayMode(){
    canvas.hidden=!view;
    dlg.dataset.floor=floor;dlg.classList.toggle('sfSteps',!view);
    if(floor===4)decorate();
    el('Hint').textContent=view?'WASD · идти      Тяни мышью · осмотр      E · действие':'Выбирай следующую остановку';
  }
  // All inter-floor callbacks resume after the doors open. Keep the
  // wallet, tray, drinks, workshop and fair in this controller throughout.
  // Only a trip within this visit has a floor to return to. On a first
  // entry (e.g. from the office map) cancel still returns to the caller.
  let pending=null;
  function cancelDestination(){
    if(!pending)return close();
    pending=null;
    ride?.trip.dispose();ride=null;
    loaded=true;
    enter(floor);
  }
  function beginTrip(from,to,arriveAt){
    stop();
    try{
      if(sceneFloor!=='cabin')view.make('cabin');
      sceneFloor='cabin';
      ride={trip:window.iskraLift.journey(cabin,view,from,to,p.skin,cancelDestination,sound),arriveAt,to};
      ready=false;loading.hidden=true;dlg.dataset.mode='ride';
      last=performance.now();
      return true;
    }catch(error){
      console.warn('Кабина недоступна',error);
      window.iskraLift?.controls(false);cabin.hidden=true;
      ready=false;
      return false;
    }
  }
  function finishTrip(){
    const {trip,arriveAt,to}=ride;
    trip.dispose();ride=null;
    dlg.dataset.mode='walk';
    if(loaded)arriveAt();
    else showDestination(to);
  }
  async function travel(to,next,done){
    if(ride||closed||!ready)return;
    if(to===floor&&liftPhase==='inside'){waitOutside();if(next)walk(next);return}
    showLift();
    const moving=to!==floor;
    const room=moving&&[3,4,5].includes(to);
    const arriveAt=()=>{
      pending=null;
      if(done)return done();
      if(floor!==to)enter(to);
      if(next)walk(next);
    };
    // Keep script downloads reusable but ignore a cancelled request even
    // if the player selects that same floor again before it resolves.
    const request=room?{}:null;
    pending=request;
    loaded=!room;
    const riding=moving&&view&&!reduced&&beginTrip(floor,to,arriveAt);
    if(room){
      ready=false;
      // Fetch while the cabin moves. Even on a stalled connection, the
      // passenger can walk, pause or leave without losing the order.
      if(!riding)showDestination(to);
      try{
        await Promise.all(roomFiles(files,to,!!view).map(load));
        if(closed||pending!==request)return;
        if(view)await view.prepare(to);
      }catch{
        if(closed||pending!==request)return;
        cancelDestination();
        say('Лифт','Не удалось загрузить этаж',[['Повторить',()=>travel(to,next,done)],back]);return;
      }
      if(closed||pending!==request)return;
      loaded=true;
    }
    // A lost context can end the animated ride before the scripts arrive.
    if(!ride){
      if(moving&&!riding)sound('arrival');
      arriveAt();
    }
  }
  function lostContext(){
    if(closed||!view)return;
    // Keep the active reply, wallet, order and elevator. If the driver
    // dropped a frame mid-walk, finish that trip in the stills viewer.
    if(view.horns?.phase)leaveHorns();
    const destination=route?goal:here;
    const renderer=view;
    cancelAnimationFrame(frame);
    view=null;stop();displayMode();
    if(liftPhase==='calling'||liftPhase==='entering'){
      // Cancelling the panel must reveal the landing even if the cabin never loaded.
      arrive(names[floor][0]);
      if(liftPhase==='calling')openDoors();
      else board();
    }else if(ride)finishTrip();
    else if(destination&&!['photoWing','bonusGame','vendo','horns'].includes(destination))arrive(destination);
    else arrive(names[floor][0]);
    renderer.dispose(true);
    interruptWing?.();
  }
  function enter(n,entry){
    stop();p.speaking=false;p.tumble=null;dlg.dataset.mode='walk';
    if(!ready||floor!==n||sceneFloor!==n){
      sceneFloor=n;
      floor=n;
      if(floor===5)shift.lit=!!window.iskraArcades.circuitRecord();
      if(view)try{
        view.make(floor);
        if(view.horns)stations.horns=view.horns.stop;
        if(n===5)view.payments(shift);
      }catch(err){
        console.warn('Переход к короткой прогулке',err);
        view.dispose();view=null;
      }
    }
    displayMode();
    const start=firstStop(n,entry);
    if(start!==names[n][0])arrive(start);
    else{
      Object.assign(p,{x:0,z:n===3?16.24:5.10,yaw:n===3?.09:0,pitch:n===5?.10:-.025,facing:0,stride:0,focus:0,shot:null,framed:false});
      if(!view)still(names[n][0]);
      update(true);
    }
    ready=true;updateTray();refresh();
    if(view&&entry==='photoWing')walk(entry);
    if(view){
      view.render(p,reduced?0:performance.now()/1000);
      dirty=false;painted=last=performance.now();
    }
    loading.hidden=true;
    canvas.classList.add('sfArrival');
    if(!act.hidden)act.focus({preventScroll:true});else go.focus({preventScroll:true});
  }
  function resize(){
    if(view){
      view.fit();
      // Resizing clears the drawing buffer even while the simulation is paused.
      if(ride)ride.trip.redraw();
      else if(ready&&panel?.paused&&sceneFloor!=='cabin')view.render(p,reduced?0:painted/1000);
    }else if(ready)still(here);
    refresh();
  }
  let lastChoiceKey;
  function down(e){
    if(nested||panel||e.ctrlKey||e.altKey||e.metaKey||e.code==='Tab')return;
    if(!e.repeat&&opts.sound!==false)window.iskraBridge.unlock();
    const code=e.code==='NumpadEnter'?'Enter':e.code;
    if(ride){
      if((code==='Enter'||code==='Space')&&cabin.contains(e.target)&&e.target.closest('button'))return;
      if(['KeyP','Escape','Enter','Space','KeyE'].includes(code)){
        e.preventDefault();e.stopImmediatePropagation();
        if(!e.repeat)ride.trip.key(code);
      }
      return;
    }
    if((code==='KeyF'||code.startsWith('Shift'))&&!choices.length&&here==='horns'&&!route){
      e.preventDefault();e.stopImmediatePropagation();
      if(!e.repeat&&!act.hidden)act.click();
      return;
    }
    if((code==='KeyF'||code.startsWith('Shift'))&&!choices.length&&!bump.hidden){
      e.preventDefault();e.stopImmediatePropagation();
      if(!e.repeat)bump.click();
      return;
    }
    const digit=/^(?:Digit|Numpad)0$/.test(code)&&choices.length===10?10:
      Number(code.match(/^(?:Digit|Numpad)([1-9])$/)?.[1]);
    if(!input.has(code)&&!digit&&!['Escape','Enter','Space','KeyE','KeyJ','KeyL'].includes(code))return;
    e.stopImmediatePropagation();
    // The first drink and its payment can have the same shortcut and focus.
    // Match the double-tap guard for keyboard users, including the number pad.
    if(!e.repeat&&(digit||code==='Enter'||code==='Space')){
      const target=digit?choices[digit-1]:e.target.closest('button');
      if(guardChoice(target)&&lastChoiceKey?.code===code&&e.timeStamp-lastChoiceKey.time<190){
        e.preventDefault();return;
      }
      lastChoiceKey={code,time:e.timeStamp};
      if(!digit&&target){
        // Space normally clicks on keyup, too late for the moving reader.
        if(code==='Space'&&target.querySelector('.sfReader')){e.preventDefault();target.click()}
        return;
      }
    }
    e.preventDefault();
    if(e.repeat)return;
    if(code==='Escape'){cancel();return}
    if(ready&&code==='KeyL')return lift();
    if(choices.length){
      if(digit)choices[digit-1]?.click();
      if(code==='ArrowDown'||code==='ArrowUp'){
        const step=code==='ArrowDown'?1:-1;
        const current=choices.indexOf(document.activeElement);
        const index=current<0?(step>0?0:choices.length-1):(current+step+choices.length)%choices.length;
        choices[index].focus();
      }
      return;
    }
    if(!ready)return;
    if(view?.horns?.phase){
      if(code==='KeyJ')return navigation();
      if(digit===2)return leaveHorns();
      if(code==='KeyE'||code==='Enter'||code==='Space'||digit===1){if(!act.hidden)act.click();return}
      if(['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(code)){
        keys.add(code);view.horns.turn(p,code==='KeyA'||code==='ArrowLeft'?-.037:.037);refresh();
      }
      return;
    }
    if(code==='KeyJ')navigation();
    else if(code==='KeyE'||code==='Enter'||digit===1)(act.hidden?go:act).click();
    else if(digit===2&&!go.hidden)go.click();
    else if(digit===3&&!el('Game').hidden)el('Game').click();
    else if(input.has(code)&&view){keys.add(code);interruptWalk()}
  }
  function up(e){keys.delete(e.code)}
  function interruptWalk(){
    // Reaching the till can open a new dialogue, which clears all held input.
    if(route){route=null;callOnArrival=false;update(true)}
  }
  function joystickStart(e){
    if(!ready||!view||choices.length||nested||joystick!==null)return;
    if(liftPhase)return;
    joystick=e.pointerId;el('Stick').setPointerCapture(e.pointerId);joystickMove(e);
  }
  function joystickMove(e){
    if(e.pointerId!==joystick)return;
    const r=el('Stick').getBoundingClientRect();
    const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
    const radius=r.width*.31,den=Math.max(radius,Math.hypot(x,y));
    axisX=x/den;axisY=-y/den;
    el('Stick').firstChild.style.transform='translate('+axisX*radius+'px,'+-axisY*radius+'px)';
    interruptWalk();
  }
  function releaseStick(e){
    if(e.pointerId!==joystick)return;
    joystick=null;axisX=axisY=0;el('Stick').firstChild.style.transform='';
  }
  el('Stick').onpointerdown=joystickStart;el('Stick').onpointermove=joystickMove;
  el('Stick').onlostpointercapture=releaseStick;
  canvas.onanimationend=()=>canvas.classList.remove('sfArrival');
  canvas.onpointerdown=e=>{
    if(look||!ready||choices.length||liftPhase||nested)return;
    look={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)
  };
  canvas.onpointermove=e=>{
    if(!look||look.id!==e.pointerId)return;
    if(view?.horns?.phase){
      view.horns.turn(p,(e.clientX-look.x)*1.12/Math.min(canvas.clientWidth,720));
      look.x=e.clientX;refresh();return;
    }
    p.framed=false;
    p.yaw-=(e.clientX-look.x)*.006;p.pitch=clamp(p.pitch-(e.clientY-look.y)*.005,-.65,.20);
    look.x=e.clientX;look.y=e.clientY;refresh();
  };
  canvas.onlostpointercapture=e=>{if(e.pointerId===look?.id)look=null};
  function turn(target,dt){
    const angle=Math.atan2(Math.sin(target-p.yaw),Math.cos(target-p.yaw));
    p.yaw+=angle*(1-Math.exp(-11*dt));
  }
  function move(dt,landed){
    // The stations and colleague stand still. Once the stride settles,
    // only landing can change the available actions without movement.
    if(!route&&!axisX&&!axisY&&!keys.size&&!p.stride&&!landed)return;
    const prevX=p.x,prevZ=p.z;
    if(route){
      const next=route[0],distance=dist(p,next),delta=Math.min(1,dt*5.9/Math.max(.0001,distance));
      const approaching=route.length===1&&distance<2;
      turn(approaching?stations[goal][3]:Math.atan2(next.x-p.x,p.z-next.z),dt);
      const tilt=approaching?(stations[goal][4]||0):-.06;
      p.pitch+=(tilt-p.pitch)*Math.max(delta,1-Math.exp(-7*dt));
      p.x+=(next.x-p.x)*delta;p.z+=(next.z-p.z)*delta;
      if(delta>=1&&route.shift()&&!route.length)return arrive(goal);
      refresh();
    }else if(axisX||axisY||keys.size){
      const held=k=>Number(keys.has(k));
      const forward=held('KeyW')-held('KeyS')+held('ArrowUp')-held('ArrowDown')+axisY;
      const side=held('KeyD')-held('KeyA')+axisX;
      p.yaw+=dt*2.35*(held('ArrowRight')-held('ArrowLeft'));
      const delta=dt*3.65*(window.iskraLife?.pace(dt)??1)*(performance.now()<speedUntil?1.3:1)/Math.max(1,Math.hypot(forward,side));
      const x=p.x+(Math.sin(p.yaw)*forward+Math.cos(p.yaw)*side)*delta;
      const z=p.z+(-Math.cos(p.yaw)*forward+Math.sin(p.yaw)*side)*delta;
      if(free(floor,x,p.z)&&!view.horns?.blocks(x,p.z))p.x=x;
      if(free(floor,p.x,z)&&!view.horns?.blocks(p.x,z))p.z=z;
      refresh();
    }
    const dx=p.x-prevX,dz=p.z-prevZ,moved=Math.hypot(dx,dz);
    if(moved||route||keys.size)p.framed=false;
    if(route&&route.length===1&&dist(p,route[0])<2){
      p.shot=goal;
      p.focus=clamp(1-dist(p,route[0])/2,0,1);
    }else if(moved||route||keys.size){
      p.focus=Math.max(0,p.focus-dt*3);
    }
    if(moved>1e-5){
      sound(floor===4?'wood':'stone');
      const desired=route&&p.focus>.65?stations[goal][3]:Math.atan2(dx,-dz);
      const diff=desired-p.facing;
      p.facing+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-18*dt));
    }
    const stride=reduced?0:Math.min(1,moved/(3*Math.max(dt,.001)));
    if(Math.abs(stride-p.stride)>.01){
      p.stride+=(stride-p.stride)*(1-Math.exp(-16*dt));refresh();
    }else p.stride=stride;
    update();
  }
  function paintCabin(now){
    view.ride({x:.22,z:.25,angle:pi,stride:0,skin:p.skin},reduced?0:now/1000,floor,0,.94,0,floor);
  }
  function tick(now){
    frame=null;
    // Nested activities have their own animation clocks. Their return
    // handlers call refresh(), as do late resources and viewport changes.
    if(closed||nested||document.hidden||!view)return;
    if(liftPhase==='inside'&&sceneFloor==='cabin'){
      if(dirty){
        dirty=false;
        if(!panel?.paused)painted=now;
        paintCabin(painted);
      }
      return;
    }
    requestFrame();
    const dt=clamp((now-last)/1000,0,ride ? .2 : .09);last=now;
    if(panel?.paused)return;
    if(ride){
      if(ride.trip.tick(dt,loaded))finishTrip();
      return;
    }
    if(!ready)return;
    if(liftPhase==='calling'||liftPhase==='entering'){
      liftTime=liftPhase==='entering'?panel.entered:panel.elapsed;
    }
    if(liftPhase==='calling'){
      const t=clamp((liftTime-.19)/.49,0,1);
      view.doors(t*t*(3-2*t));refresh();
      if(t===1)openDoors();
    }else if(liftPhase==='entering'){
      const t=clamp(liftTime/.44,0,1);
      p.z=point(names[floor][0]).z+1.87*t;p.stride=1;
      if(t===1){board();return}
      refresh();
    }
    if(p.paperFlight!=null){
      p.paperFlight+=dt/2.95;
      if(p.paperFlight>=1)p.paperFlight=null;
      refresh();
    }
    if(p.cup!=null&&p.cup<1){
      p.cup=Math.min(1,p.cup+dt/.84);refresh();
    }
    let landed=false;
    if(p.tumble){
      p.tumble.age+=dt;
      if(p.tumble.age>=1.2){p.tumble=null;landed=true}
      refresh();
    }
    if(view.booth?.playing){
      const cancel=route||!p.framed||p.shot!=='photoWing'||liftPhase||choices.length||look||axisX||axisY||keys.size;
      view.booth.step(dt,cancel);refresh();
    }
    const h=view.horns;
    if(h?.phase){
      const axis=axisX+Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
      if(h.tick(p,dt,axis))refresh();
      if(dlg.dataset.horns!==h.phase||dlg.dataset.strike!==String(h.win))update(true);
    }else if(!choices.length&&!liftPhase)move(dt,landed);
    if(dirty||(!reduced&&now-painted>85)){
      dirty=false;painted=now;view.render(p,reduced?0:now/1000);
    }
  }
  let pressed=false;
  dlg.addEventListener('pointerdown',()=>{
    pressed=true;
    if(opts.sound!==false)window.iskraBridge.unlock();
  },{once:true,capture:true});
  dlg.addEventListener('click',e=>{if(e.detail&&!pressed){e.preventDefault();e.stopImmediatePropagation()}},true);
  el('Cancel').onclick=cancelDestination;
  el('Exit').onclick=close;el('Nav').onclick=()=>{if(ready&&!liftPhase)navigation()};
  el('Lift').onclick=()=>{if(ready&&!nested)lift()};
  el('Game').onclick=()=>{
    if(!ready||nested||liftPhase)return;
    if(floor===3)lunchGame();else walk(floor===4?'splitGame':'pulseGame');
  };
  go.onclick=()=>{if(view?.horns?.phase)leaveHorns();else if(route){stop();update(true)}else if(incident)followIncident();else walk(goal)};
  act.onclick=run;
  // Browsers omit click for a second thumb on the controls and sometimes
  // for a tap immediately after aiming the chair. Commit only on release.
  for(const button of [act,go,bump,el('Game'),el('Nav'),el('Lift'),el('Exit')])touchControl(button);
  function touchControl(button,choice=false){
    const chairControl=button===act||button===go;
    let tap=null;
    button.addEventListener('touchstart',e=>{
      // Opening a route or a conversation resets the axes, but the
      // thumb can still be resting on the stick or the world canvas.
      const t=e.changedTouches[0];
      const held=e.touches.length===2&&Array.from(e.touches).some(f=>f.target===canvas||el('Stick').contains(f.target));
      tap=held?{id:t.identifier,x:t.clientX,y:t.clientY,station:here,label:button.textContent}:null;
    },{passive:true});
    button.addEventListener('touchcancel',()=>{tap=null});
    button.addEventListener('touchend',e=>{
      const t=e.changedTouches[0],start=tap;
      tap=null;
      // After a swipe Chromium can keep touchend non-cancelable until
      // both thumbs lift. A tracked second thumb still gets no click.
      if(!start&&!(e.cancelable&&chairControl&&view?.horns?.phase))return;
      if(e.cancelable)e.preventDefault();
      // Walking while holding a button can put a different action under it.
      if(start&&(t.identifier!==start.id||here!==start.station||button.textContent!==start.label))return;
      // The route label and lift icon are children of their buttons.
      const {clientX,clientY}=t;
      if(button.hidden||button.disabled||!button.contains(document.elementFromPoint(clientX,clientY)))return;
      if(choice&&Math.hypot(clientX-start.x,clientY-start.y)>8)return;
      // Preserve touch coordinates for the payment / receipt double-tap
      // guard and the T-Pay reader's press-time alignment.
      button.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,detail:1,clientX,clientY}));
    },{passive:false});
  }
  dlg.oncancel=e=>{e.preventDefault();if(ride)ride.trip.key('Escape');else cancel()};
  window.addEventListener('keydown',down,true);
  window.addEventListener('keyup',up,true);
  window.addEventListener('blur',pause);
  document.addEventListener('visibilitychange',hidden);
  layout.addEventListener('change',clearGesture);
  window.addEventListener('resize',resize);
  document.body.append(dlg);dlg.showModal();
  window.dispatchEvent(new Event('iskra:duelopen'));
  // A map shortcut can start the ride before the heavier floor modules
  // arrive. Direct visits don't acquire a fictitious departure floor.
  // Use the renderer's own canvas, before requesting the engine. Some browsers
  // expose WebGL2RenderingContext even when getContext cannot allocate a buffer.
  try{
    if(window.WebGL2RenderingContext)probe=canvas.getContext('webgl2',{antialias:true,powerPreference:'high-performance'});
  }catch{}
  const rooms=Promise.all(roomFiles(files,floor,!!probe).map(load));
  const start=probe&&Promise.all([window.iskraInteriorKit?null:load(files.engine),load(files.view),
    load(files.cabin).catch(()=>{})]).then(()=>{
    if(closed||failed)return;
    if(!window.iskraInteriorKit)window.iskraStart({interiorOnly:true});
    try{
      if(!probe.isContextLost())view=window.iskraFloorView(canvas,window.iskraInteriorKit,files,refresh);
    }catch{view=null}
    if(!view){releaseProbe();return}
    probe=null; // the renderer owns the context now
    canvas.addEventListener('webglcontextlost',lostContext,{once:true});
    if(view&&window.iskraCabin&&!reduced&&originFloor&&originFloor!==floor)
      beginTrip(originFloor,floor,()=>enter(floor,opts.entry));
    requestFrame();
  });
  Promise.all([rooms,start]).then(async()=>{
    if(closed)return;
    if(view)await view.prepare(floor);
    if(closed)return;
    loaded=true;
    if(!ride)enter(floor,opts.entry);
  }).catch(err=>{
    if(closed)return;
    failed=true;releaseProbe();
    if(ride){ride.trip.dispose();ride=null}
    console.error('Загрузка этажа',err);loading.hidden=true;
    say('Лифт','Не удалось загрузить этаж. Проверим соединение?',[
      ['Повторить',()=>{close();open(opts)}],['Вернуться',close]
    ]);
  });
}
function special(name,sound,skin,after){
  if(!active)return openSpecial(name,sound,skin,after);
}
async function openSpecial(name,sound=true,skin=0,after){
  // A floor or parking cabin already owns the pause until that visit ends.
  const nested=active,files=window.iskraFloorFiles;
  active=true;
  const loading=document.createElement('dialog');
  const sport=files.sports[name];
  const label=sport?.title??(name==='parallax'?'Пересменка':name==='echo'?'Вторая Искра':name==='link'?'Сквозной созвон':name==='pool'?'Бассейн':name==='aftertime'?'Потерянная минута':'Между этажами');
  loading.dataset.place=sport?'Искра   /   Командные выезды':name==='liminal'?'Лифт   /   − −':'Искра   /   Ночная смена';
  loading.id='outingLoad';loading.innerHTML='<span role="status">'+label+'…</span><button>Отмена</button>';
  // Keep the keyboard in this dialog, including pause and retry states.
  function cycle(e){
    if(e.key!=='Tab'||e.altKey||e.ctrlKey||e.metaKey)return;
    const dialog=e.currentTarget;
    const buttons=[...dialog.querySelectorAll('button:enabled')].filter(b=>b.getClientRects().length);
    const first=buttons[0],last=buttons[buttons.length-1];
    if(first&&(e.target===dialog||e.target===(e.shiftKey?first:last))){
      e.preventDefault();(e.shiftKey?last:first).focus();
    }
  }
  loading.addEventListener('keydown',cycle);
  document.body.append(loading);loading.showModal();
  if(!nested)window.dispatchEvent(new Event('iskra:duelopen'));
  let closed=false;
  function done(won){
    if(closed)return;
    closed=true;active=nested;loading.close();loading.remove();
    if(!nested)window.dispatchEvent(new Event('iskra:duelclose'));
    if(won)window.iskraMilestone?.(name);
    after?.(won);
  }
  const status=loading.firstChild,back=loading.lastChild;
  back.onclick=loading.oncancel=()=>done(false);
  function unavailable(){
    loading.classList.add('issue');
    status.textContent='Для этой локации нужен WebGL 2. Проверь аппаратное ускорение браузера.';
    back.textContent='Вернуться';
  }
  // Direct links intentionally skip the 3D office, even on WebGL-capable devices.
  if(!window.WebGL2RenderingContext)return unavailable();
  if(window.iskraLiteRoute||!window.iskraInteriorKit){
    let gl;
    try{gl=document.createElement('canvas').getContext('webgl2')}catch{}
    if(!gl)return unavailable();
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
  async function enter(){
    try{
      await Promise.all([...(sport?[files.sportFrame,files.athletes,sport.src]:[files[name]]).map(load),name==='liminal'?load(files.baths):null,window.iskraInteriorKit?null:load(files.engine)]);
      if(closed)return;
      if(!window.iskraInteriorKit)window.iskraStart({interiorOnly:true});
      loading.close();
      if(sport){
        window.iskraSports.open({id:name,skin,sound,close:()=>done(false)});
        return;
      }
      const episode={parallax:window.iskraParallax,echo:window.iskraEcho,link:window.iskraLink,pool:window.iskraPool,liminal:window.iskraLiminal,aftertime:window.iskraAftertime};
      episode[name].open({
        done,skin,sound,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches
      });
      document.querySelector('#echo[open],#linkCall[open],#parallax23[open]')?.addEventListener('keydown',cycle);
    }catch(error){
      if(closed)return;
      if(!loading.open)loading.showModal();
      if(/creating WebGL context|WebGL 1 is not supported/i.test(error?.message||''))return unavailable();
      console.warn(label,error);loading.classList.add('issue');
      status.textContent='Не удалось открыть. Попробовать ещё раз?';
      const again=document.createElement('button');again.textContent='Повторить';
      again.onclick=()=>{
        again.remove();back.focus();loading.classList.remove('issue');status.textContent=label+'…';
        enter();
      };
      loading.append(again);again.focus();
    }
  }
  return enter();
}
// Shared with the campaign menu. The tray also works in browsers without WebGL.
    function drawDish(i, e) {
      i.width = i.height = 320;
      let t = i.getContext("2d"),
        { cos: l, sin: n, PI: r } = Math,
        a = 2 * r;
      t.lineCap = t.lineJoin = "round";
      let s = 51467 + e,
        c = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
      function o(M, k) {
        return k.split(" ").forEach((A, p, se) => M.addColorStop(p / (se.length - 1), "#" + A)), M;
      }
      let f = (M, k, A, p, se) => o(t.createLinearGradient(M, k, A, p), se),
        Z = (M, k, A, p) => o(t.createRadialGradient(M, k, 0, M, k, A), p);
      function $(M, k, A = 1) {
        M && ((t.fillStyle = M), t.fill()), k && ((t.lineWidth = A), (t.strokeStyle = k), t.stroke());
      }
      function m(M, k, A, p, se, C, oe) {
        t.beginPath(), t.ellipse(M, k, A, p, 0, 0, a), $(se, C, oe);
      }
      function R(M, k, A, p = 1) {
        let se = new Path2D(M);
        k && ((t.fillStyle = k), t.fill(se)), A && ((t.lineWidth = p), (t.strokeStyle = A), t.stroke(se));
      }
      function j(M, k, A, p, se) {
        t.save(), t.translate(M, k), t.rotate(A), t.scale(p, p), se(), t.restore();
      }
      function u(M, k, A, p) {
        for (let se = 0; se < M; se++) {
          let C = c() * a,
            oe = Math.sqrt(c());
          p(l(C) * oe * k, n(C) * oe * A, se);
        }
      }
      function d(M, k, A, p, se, C, oe = "#fff3c75e", ce = "#59230746") {
        u(se, A, p, (re, le) => {
          (t.fillStyle = c() < 0.5 ? oe : ce), t.fillRect(M + re, k + le, C * c() + 0.4, C * c() + 0.4);
        });
      }
      function I(M, k, A, p) {
        t.save(), t.translate(M, k), t.scale(1, p / A), m(0, 0, A, A, Z(0, 0, A, "35151494 47170570 53280836 43230700")), t.restore();
      }
      function g(M) {
        let k = M ? 135 : 165,
          A = M ? 94 : 104;
        I(169, 216, 151, 91),
          I(161, 222, 122, 61),
          M
            ? (m(160, 239, 74, 31, f(84, 214, 227, 226, "b1a598 84776c bbb3ac")),
              R("M22 137 Q37 261 160 264 Q283 261 298 137Z", f(28, 214, 294, 166, "eee3d0 fffdf2 dad2ca 938678 aca19a d9ceba")))
            : m(160, k + 9, 138, A, f(22, 130, 294, 176, "f0e9dc e9dbc4 bca790 9e8977 d3c7b7")),
          m(160, k, 139, A, f(59, 63, 251, 237, "fffef8 d8cbbc fffbf3"), "#fffbef", 2),
          m(160, k, 132, A - 5, null, "#ae6d3666", 1),
          m(160, k, M ? 123 : 114, M ? 81 : 84, f(90, 78, 218, 227, "998979 e7dcd2 fffef9"), "#fff8e4", 1);
      }
      function J(M, k, A, p, se = !1) {
        j(M, k, A, p, () => {
          R(
            "M0 0 C-13 -5 -15 -23 0 -35 C13 -23 16 -9 0 0",
            f(-11, -21, 11, -16, se ? "587324 23451a 547c19" : "adc837 669523 274914"),
          ),
            R("M0 1 Q-1 -11 0 -31 M0 -9 L-8 -18 M0 -15 L8 -23 M0 -19 L-6 -25", null, "#deea886b", 1.35),
            R("M-7 -12 Q-11 -20 -2 -30", null, "#f6ffd258", 2);
        });
      }
      function S(M, k, A) {
        I(M, k - 5, 39 * A, 26 * A);
        for (let p = 0; p < 5; p++) J(M, k, p * 1.26 - 0.6, (0.7 + 0.4 * c()) * A, p === 3);
      }
      function Q(M, k, A) {
        j(M, k, c() * a, A, () => {
          m(1, 2, 21, 18, "#49170067"),
            m(0, 0, 20, 17, Z(-7, -7, 28, "ff9f3c f54019 e4220e 870d05")),
            m(-1, -2, 16, 13, "#ef4522", "#ff9163", 1.6);
          for (let p = 0; p < 3; p++)
            j(-1, -2, (p * a) / 3, 1, () => {
              m(0, -7, 7, 4, "#ad190a");
              for (let se = -1; se <= 1; se++) m(se * 4, -7 + c() * 3, 1.5, 1.1, "#ffd67b");
              R("M0 0L4 -3L2 0L5 5Z", "#ffb765");
            });
          m(-10, -11, 5, 2, "#fff7cead");
        });
      }
      function D() {
        g(!0),
          m(160, 145, 117, 71, f(95, 90, 205, 209, "dc6007 ffa20c f58200 e87008"), "#ffc65b", 2),
          m(160, 145, 112, 68, null, "#85340e52", 2),
          d(159, 145, 110, 66, 1320, 1, "#fff09e61", "#bd490b5d"),
          t.save(),
          t.translate(160, 143),
          t.scale(1, 0.66);
        for (let M = 0; M < 220; M++) {
          let k = M * 0.071,
            A = 6 + k * 4.9;
          m(l(k) * A, n(k) * A, 1.7 + n(k) * 1.2, 2.9 + l(k * 0.65) * 1.55, "#fff6cd");
        }
        u(30, 98, 94, (M, k) => m(M, k, 1 + c() * 2, 1 + c() * 2, "#ffeab3c3")), t.restore();
        for (let M = 0; M < 14; M++)
          j(105 + M * 7 + c() * 24, 180 - M * 4.8 + c() * 14, c() * r, 0.55 + 0.45 * c(), () => {
            m(0, 0, 9, 3.6, "#804c0f8a"), m(0, -1, 8, 3, f(0, -4, 0, 2, "cad36a 66822f 334315")), m(0, -2, 6, 0.6, "#f0dd8e9c");
          });
        d(147, 148, 58, 36, 76, 1.9, "#8e2508a8", "#482705e7"), S(150, 134, 0.94);
      }
      function N() {
        g(!1),
          I(166, 167, 128, 94),
          j(156, 149, -0.2, 1, () => {
            m(0, 0, 106, 75, f(0, -70, 0, 74, "dd5e12 f98713 892606"));
            for (let M = 0; M < 62; M++) {
              let k = M * 2.4 + c() * 0.45,
                A = (1 - M / 77) * 57;
              j(l(k) * A, n(k) * A * 0.83, (c() - 0.5) * 1.65, 0.66 + 0.35 * c(), () => {
                t.beginPath(),
                  t.ellipse(0, 0, 39 + 19 * c(), 22 + 15 * c(), 0, c() * r, r * (1.4 + c() * 0.6)),
                  $(null, "#71300ec9", 10),
                  $(null, f(-15, -32, 2, 32, M % 3 ? "ffc63c ffda6a f7a721 d35409" : "ff9c15 ff7e0b ba2707"), 7),
                  $(null, "#fff5b392", 1.6);
              });
            }
          });
        for (let [M, k] of [
          [83, 152],
          [130, 97],
          [185, 192],
          [225, 112],
          [113, 215],
          [249, 166],
        ])
          Q(M, k, 1.06);
        J(120, 178, -1.5, 0.85),
          J(192, 145, 1.4, 1.15),
          S(155, 132, 1.23),
          d(160, 150, 107, 77, 100, 1.6, "#fffaf3", "#45710b"),
          u(39, 100, 71, (M, k) => j(160 + M, 153 + k, c() * r, 1, () => m(0, 0, 3 + c() * 5, 1.2, "#ffefbd")));
      }
      function v(M, k, A) {
        j(M, k, A, 1, () => {
          I(6, 19, 69, 54);
          for (let p = 19; p >= 0; p -= 3) m(0, p, 50, 37, f(-51, 1, 52, 8, "b45c12 efb353 ffda81 db8632 98440d"));
          m(0, 0, 50, 36, Z(-7, -7, 57, "ffde8a f6ad3c d87918 ffdb87")),
            u(100, 41, 29, (p, se) => m(p, se, c() * 7, c() * 4, "#af440d55")),
            d(0, 0, 47, 34, 560, 1.8, "#fffdf7b8", "#bb5f1b75"),
            d(0, 0, 45, 33, 160, 2, "#fffdf6", "#fffce6c9");
        });
      }
      function H() {
        g(!1),
          m(159, 164, 112, 77, Z(143, 125, 120, "ac0830 980326 e32736")),
          v(114, 123, 0.12),
          v(207, 131, -0.18),
          v(153, 185, -0.1),
          R(
            "M118 182 Q112 163 139 156 C160 147 174 156 176 139 C205 163 210 185 188 194 Q151 224 118 182",
            f(130, 157, 182, 193, "fffdf2 fffdf9 f1d9be"),
          );
        for (let [M, k] of [
          [89, 170],
          [115, 187],
          [174, 144],
          [152, 152],
          [229, 187],
          [201, 222],
          [71, 152],
          [213, 211],
        ])
          I(M + 2, k + 5, 20, 16),
            m(M, k, 11, 10.5, Z(M - 4, k - 6, 17, "a5a6d5 5a6097 27244d 111123")),
            m(M + 2, k - 5, 4, 3, "#181531", "#a8afd4a1", 1.4);
        for (let [M, k] of [
          [175, 169],
          [206, 195],
          [87, 193],
        ])
          j(M, k, -1 + c() * 2, 1, () => {
            R("M0 22 Q-36 -5 -12 -16 C27 -30 23 13 0 22", Z(-8, -8, 32, "ff9785 fa2825 d30725 850728"));
            for (let A = 0; A < 5; A++)
              for (let p = 0; p < 5 - A / 2; p++) m(-11 + p * 5 + A * 1.1, -11 + A * 6 + c() * 2, 0.95, 1.7, "#ffdc85");
          });
        S(137, 156, 0.81);
      }
      function q() {
        g(!0), m(160, 145, 115, 69, "#47501b");
        let M = [
          [88, 101],
          [134, 153],
          [205, 166],
          [177, 88],
          [251, 124],
          [78, 151],
          [134, 198],
        ];
        for (let k = 0; k < 90; k++) {
          let A = k * 2.4,
            p = 91 * (1 - k / 105);
          J(160 + l(A) * p, 133 + n(A) * p * 0.71, A + 1 + c(), 1 + c() * 0.56, k % 4 === 0);
        }
        M.forEach(([k, A]) => Q(k, A, 1)),
          u(12, 104, 63, (k, A) => {
            (k += 160), (A += 137), m(k, A, 10, 9, Z(k - 4, A - 5, 13, "a48b6d 51372b 120d0b")), m(k + 3, A - 3, 4, 3, "#110b05");
          });
        for (let [k, A] of [
          [112, 126],
          [190, 121],
          [148, 94],
          [168, 180],
          [236, 153],
          [97, 173],
        ])
          j(k, A, c() - 0.5, 0.9, () => {
            I(3, 6, 28, 20),
              R("M-17 -5 L17 -7 L17 11 L-6 20 L-17 12Z", "#e3cfac"),
              R("M-6 2 L17 -7 L17 11 L-6 20Z", "#bfae8d"),
              R("M-17 -5 L6 -14 L17 -7 L-6 3Z", "#fffef5"),
              d(0, -5, 12, 6, 26, 1.2, "#aa9b7f", "#f3edd6");
          });
        S(146, 131, 0.88), d(161, 142, 91, 57, 71, 1.9, "#fff4bd", "#403428");
      }
      function h() {
        I(166, 242, 138, 53);
        let M = "M242 119 C316 72 320 204 235 212";
        R(M, null, "#817163aa", 21),
          R(M, null, "#bdb4a664", 14),
          R(M, null, "#fffaf3", 5),
          m(146, 232, 84, 40, f(61, 207, 221, 231, "ffffffba e6dcd29e a7a29dab ffffffa8")),
          R(
            "M40 110 L62 235 C75 282 221 276 229 235 L252 110Z",
            f(43, 144, 245, 146, "b9a691fb e9d6b4a1 ffb7199c d48e438e 84705f96"),
            "#b5a796aa",
            2,
          ),
          R("M49 128 L69 231 C79 270 216 268 224 229 L243 128Z", f(53, 133, 240, 198, "d95f08 ff9f05 ffbe13 f98c04 bc3a02")),
          m(146, 127, 97, 44, Z(119, 110, 115, "ffdb7a ffa40b e45408"), "#ffeb97", 3);
        for (let k = 0; k < 46; k++) {
          let A = c() * a,
            p = c() * 87,
            se = 146 + p * l(A),
            C = 127 + p * n(A) * 0.47;
          m(se, C, 8, 6, Z(se - 3, C - 3, 10, "ffce64 ff8121 f14400 a83407")), m(se - 3, C - 3, 2, 1, "#fff5b3");
        }
        j(173, 111, 0.26, 1, () => {
          t.scale(1, 0.62), m(0, 0, 48, 48, "#fff0b0", "#ff9411", 6);
          for (let k = 0; k < 10; k++)
            t.beginPath(), t.arc(0, 0, 40, (k * a) / 10 + 0.04, ((k + 1) * a) / 10), t.lineTo(0, 0), $(k % 2 ? "#ff9412" : "#ffb112");
          d(0, 0, 38, 39, 204, 1.9, "#fff6b3aa", "#ff773b94");
        }),
          j(145, 150, -0.69, 1, () => {
            R("M0 6L0 -109", null, "#566212", 3);
            for (let k = 0; k < 16; k++)
              for (let A of [-1, 1])
                j(0, -k * 6, (0.3 + c() * 0.53) * A, 0.51 + 0.43 * c(), () =>
                  m(0, -15, 2, 17, k % 3 ? "#737a24" : "#35461b", "#a6a860", 0.6),
                );
          }),
          d(146, 206, 72, 40, 388, 2.4, "#ffeb6596", "#cd5a0277"),
          m(146, 110, 105, 54, null, "#a89d868c", 6),
          m(146, 109, 105, 55, null, "#fffefbdc", 4),
          R("M57 147 L72 224 Q73 230 85 236 L75 155Z", "#fff8cbaa"),
          R("M97 169 L104 235 M211 167 L202 230", null, "#fff7b77e", 3),
          R("M238 157 L226 223 M78 251 Q139 280 214 251", null, "#fffdf7eb", 4);
      }
      function F(M) {
        I(164, 229, 157, 77),
          m(150, 206, 130, 77, f(45, 177, 219, 278, "fffbed e6dace bca693")),
          m(150, 200, 132, 76, f(54, 157, 237, 235, "ebe5d9 fffffc e8d8c4 feeeda"), "#fffaf3", 2),
          I(153, 208, 114, 64);
        let k = "M226 112 C317 76 306 207 224 206";
        R(k, null, "#a38975", 24),
          R(k, null, f(266, 110, 253, 211, "fffeed f7e4ca b09981 e5d9c9"), 20),
          R("M248 109 C283 102 292 130 279 156", null, "#ffffffcf", 4),
          m(143, 216, 71, 30, "#b59d85"),
          R(
            "M38 118 C39 192 61 244 143 244 C219 244 244 200 248 117Z",
            f(47, 190, 246, 170, "f1eadc ffffff e7dbcf bcaa97 998473 ccc0b2"),
          ),
          R("M62 163 Q68 206 105 223 Q80 197 82 171Z", "#ffffff76"),
          m(143, 116, 105, 64, f(71, 58, 157, 177, "fffff9 f2e4d0 ffffff")),
          m(143, 115, 96, 56, f(103, 66, 208, 154, "957962 dac8aa fff9f1")),
          m(143, 123, 92, 50, M ? Z(119, 99, 121, "ab5d35 742e14 431c0e") : Z(119, 104, 117, "dda061 c58042 a14a16"), "#e8ac62", 3),
          d(143, 123, 89, 48, 600, 1.5, "#fffbea5a", "#7034116c");
        for (let A = 0; A < 180; A++) {
          let p = a * c(),
            se = 0.9 + c() * 0.09;
          m(143 + 92 * se * l(p), 123 + 50 * se * n(p), 1.9 * c(), 1.4 * c(), c() > 0.4 ? "#fff1cdb0" : "#3917065c");
        }
        if (!M)
          j(142, 123, -0.14, 1, () => {
            for (let A of [-1, 1])
              for (let p = 0; p < 6; p++)
                j(0, 37 - p * 6.9, 0, 1, () => {
                  t.scale(A * (1 - p * 0.084), 1 - p * 0.072),
                    R("M2 0 C15 -15 62 -11 54 -41 C74 -11 28 -14 2 0", "#fff6d9"),
                    R("M6 -7 Q38 -22 47 -27 Q36 -17 6 -7", "#fff5dcba");
                });
            R("M0 40 Q-1 10 -15 -7 C-36 -29 -9 -40 0 -23 C11 -41 32 -26 16 -8 Q4 2 0 40", "#fff7db");
          });
        else {
          for (let [A, p] of [
            [113, 104],
            [140, 110],
            [169, 94],
            [185, 118],
            [101, 132],
            [131, 141],
            [163, 132],
            [153, 104],
          ])
            j(A, p, c() * 1.7 - 0.85, 0.7 + c() * 0.43, () => {
              I(1, 7, 25, 20),
                t.beginPath(),
                t.roundRect(-16, -12, 32, 27, 8),
                $(f(-15, -4, 15, 10, "fff8e7 f6ebd7 dfae88")),
                m(0, -8, 15, 7, "#fffcf0");
            });
          d(138, 118, 54, 31, 65, 2, "#80411388", "#bd61168a");
        }
        for (let A = 0; A < 2; A++)
          j(125 + A * 37, 87, 0, 1, () =>
            R("M0 0 C34 -34 -26 -45 5 -78 C-9 -46 47 -39 0 0", f(0, 0, 0, -78, "fffdeb1c fffbeba3 ffffff00")),
          );
      }
      function _() {
        I(166, 206, 149, 74),
          I(152, 154, 128, 65),
          j(159, 142, -0.18, 1, () => {
            R(
              "M-96 98 C-148 32 -124 -73 -4 -80 C99 -79 156 19 102 98 C80 100 75 35 31 34 Q0 28 -28 32 C-83 37 -69 99 -96 98Z",
              f(0, -80, 0, 111, "fcb644 c65812 a74303 da771a 903105"),
            );
            for (let k of [-1, 1]) {
              t.save(), t.scale(k, 1);
              for (let A = 0; A < 7; A++) {
                let p = 1.42 - A * 0.217,
                  se = 102 * n(p),
                  C = 84 - 99 * l(p),
                  oe = 17 + A * 3,
                  ce = 33 + A * 5;
                j(se, C, 1.37 - A * 0.19, 1, () => {
                  t.scale(oe / 31, ce / 63);
                  let re = "M-35 -43 Q-26 -78 15 -67 Q51 -60 43 -14 Q39 35 0 62 Q-10 66 -33 40 Q-16 -7 -35 -43Z";
                  R(re, f(14, -58, -12, 58, "ffb640 fadd78 f8981f d46212 a53708 782201"), "#bb5009", 1.7),
                    t.save(),
                    t.clip(new Path2D(re));
                  for (let le = 0; le < 23; le++) {
                    let $e = -46 + le * 4 + c() * 2;
                    t.beginPath(),
                      t.moveTo($e, -70),
                      t.bezierCurveTo($e + 30, -52, $e + 15, 32, $e - 16, 61),
                      $(null, le % 3 ? "#fff5a953" : "#88220374", 0.9 + c() * 2.8);
                  }
                  d(1, -5, 60, 85, 500, 2.3, "#fff6d352", "#761c0556"),
                    R("M-16 -42 Q6 -53 22 -37 Q0 -45 -16 -42", "#fff9cb8c"),
                    t.restore(),
                    R("M14 -67 Q51 -60 43 -14 Q39 35 0 62", null, "#ffe59c", 2.7);
                });
              }
              t.restore();
            }
            j(-1, -5, -0.025, 1, () => {
              let k = "M-51 -65 Q-14 -97 51 -70 Q43 -6 9 41 Q0 59 -12 44 Q-45 10 -51 -65";
              R(k, f(-10, -73, 1, 51, "ffa121 ffb847 d55409 d56b17 742201"), "#9b370e", 2), t.save(), t.clip(new Path2D(k));
              for (let A = 0; A < 39; A++) {
                let p = A * 3.55 - 75;
                t.beginPath(),
                  t.moveTo(-53, p + 10),
                  t.quadraticCurveTo(-16, p - 16, 48, p + 7),
                  $(null, A % 3 === 0 ? "#8c2d0756" : "#ffdd9163", 1 + c() * 2);
              }
              d(0, -15, 66, 90, 890, 2.4), t.restore(), R("M-51 -65 Q-45 10 -12 44 M9 41 Q43 -6 51 -70", null, "#ffe591", 3);
            });
          });
        for (let M = 0; M < 42; M++) {
          let k = c() * r;
          j(168 + 104 * l(k), 207 + 54 * n(k), c() * r, c(), () => m(0, 0, 6, 3, "#e19a38", "#9e5c19", 1.6));
        }
      }
      [D, N, H, q, () => F(!1), () => F(!0), h, _][e]();
    }
window.iskraFloors={open,prepare,activity,waypoints,walls,load,special,drawDish,get active(){return active}};
})();
