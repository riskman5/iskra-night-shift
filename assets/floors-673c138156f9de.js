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
  museum:['Витрина · Бесконтактная оплата',-5,-2.25,0,.035]
};
const names={3:['lift','drinkit','tennis',...itinerary,'table'],4:['lift4','mira','lev','asya','studio','splitGame'],5:['lift5','rita','anton','vera','museum','pulseGame']};
for(const n of [4,5])names[n].push('photoWing','bonusGame','vendo');
const input=new Set(['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const point=k=>({x:stations[k][1],z:stations[k][2]});
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function free(f,x,z){
  if(f===3){
    if(z>19.47||z< -18.3||Math.abs(x)>6.99)return false;
    if(z> -2.46 && (x< -2.22||x>3.55||(x>1&&z<14.5&&z>5.5)))return false;
    return !(Math.abs(x)<4.68&&z< -6.31&&z> -15.68);
  }
  if(z < -7.74) return Math.abs(x)<7.46 && z> -18.68 &&
    !walls.some(([l,r,b,f])=>x>l-.33&&x<r+.33&&z>b-.33&&z<f+.33) &&
    !(x>4.18&&z> -8.42);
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
  const garage=name==='drift'||name==='race',curling=name==='curling',direct=name==='race'||name==='padel'||curling;
  loading.dataset.place=garage?'Москва   /   Этаж '+String(floor).replace('-','−'):'Москва   /   Терраса';
  loading.firstChild.textContent=garage?'Парковка':'Зимний сад';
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
    const sources=files[garage?'drift':'garden'].slice();
    const canvas=document.createElement('canvas');
    const webgl=!flat&&window.WebGL2RenderingContext&&canvas.getContext('webgl2',{antialias:true,powerPreference:'high-performance'});
    probe=webgl;
    if(curling||webgl&&!garage)sources.push(files.curling);
    if(webgl){
      if(!window.iskraInteriorKit)sources.push(files.engine);
      if(!garage||!direct){
        sources.push(files.promenade,files.vending);
        if(garage)sources.push(files.cabin);else sources.push(files.yoga);
      }
      if(!garage)sources.push(files.winter);
    }
    await Promise.all(sources.map(load));
    if(closed)return;
    if(webgl&&!garage)await window.iskraCourtKit();
    if(closed)return;
    if(webgl&&!window.iskraInteriorKit)window.iskraStart({interiorOnly:true});
    const opts={sound,skin,floor,close,curling,flat:!webgl};
    if(webgl&&(!garage||!direct)){
      probe=null; // The promenade now owns the GL context, including on cancellation.
      await window.iskraPromenade({...opts,canvas,garage,direct,waypoints,signal:entry.signal,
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
    loading.classList.add('issue');
    loading.firstChild.textContent='Не удалось открыть площадку.';
    const retry=document.createElement('button');retry.textContent='Повторить';
    retry.onclick=()=>{close();activity(name,sound,skin,floor)};
    loading.append(retry);
    if(!flat){
      const lite=document.createElement('button');
      lite.textContent=garage?'Гонка в 2D':curling?'Кёрлинг в 2D':'Падел в 2D';
      lite.onclick=()=>{close();activity(name,sound,skin,floor,true)};
      loading.append(lite);
    }
    if(!loading.open)loading.showModal();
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
function roomFiles(files,n){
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
  let view=null,dirty=true,frame=0,last=0,painted=0,closed=false,ready=false,nested=false;
  let floor=[4,5].includes(opts.floor)?opts.floor:3,here='',route=null,order=opts.order;
  let paid=wallet.pending||null,tray=!!paid,fork=!!paid,cart=paid?.cart||0,goal='',choices=[];
  let joystick=null,look=null,axisX=0,axisY=0;
  let ride=null,loaded=false,failed=false,liftPhase='',liftTime=0,speedUntil=0;
  let callOnArrival=false,sceneFloor=0,liftStamp=0;
  function showLift(phase=''){
    liftPhase=phase;liftTime=0;liftStamp=performance.now();dlg.dataset.landing=phase;
    if(!phase)view?.doors(0);
  }
  function waitOutside(){
    showLift();callOnArrival=false;
    if(sceneFloor==='cabin'){
      sceneFloor=floor;view?.make(floor);view?.fit();
      if(view?.horns)stations.horns=view.horns.stop;
      if(floor===5)view?.payments(shift);
      if(floor===4)view?.design?.(project.design,project.launched);
      arrive(names[floor][0]);
    }
    refresh();
  }
  const loading=el('Loading'),cabin=el('Ride');
  const originFloor=opts.fromFloor;
  const destination={3:'Дринкит и столовая',4:'Долями',5:'T-Pay'};
  // A direct link and a completed ride have no direction of travel.
  function showDestination(to,entry){
    const preview=innerWidth<innerHeight&&files.vertical?files.vertical:files.still;
    const shot=preview[entry==='drinkit'?'drinkit':names[to][0]];
    loading.querySelector('small').textContent='Москва　/　'+to+' этаж';
    loading.querySelector('strong').textContent=destination[to];
    loading.style.backgroundImage='url("'+shot+'")';
    dlg.dataset.mode='loading';loading.hidden=false;
  }
  showDestination(floor,opts.entry);
  function refresh(){dirty=true}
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
    liftStamp=last-liftTime*1000;
    if(document.hidden)pause();
  }
  function pause(){
    stop();
    if(ready)update(true);
  }
  function close(){
    if(closed)return;
    closed=true;active=false;stop();cancelAnimationFrame(frame);
    ride?.trip.dispose();ride=null;
    window.removeEventListener('keydown',down,true);
    window.removeEventListener('keyup',up,true);
    window.removeEventListener('blur',pause);
    document.removeEventListener('visibilitychange',hidden);
    layout.removeEventListener('change',clearGesture);
    window.removeEventListener('resize',resize);
    canvas.removeEventListener('webglcontextlost',lostContext);
    dlg.close();dlg.remove();view?.dispose();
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
    if(kind==='sfCabin'){
      const button=backroomsButton(()=>{
        if(nested)return;
        stop();nested=true;
        openSpecial('liminal',opts.sound,opts.skin,()=>{
          nested=false;last=performance.now();refresh();button.focus();
        });
      });
      reply.querySelector('p').append(button);
      choices.push(button);
    }
    if(kind==='sfPay'){
      const change=document.createElement('button');change.id='floorBack';
      change.textContent='Изменить заказ';change.onclick=foodMenu;list.append(change);choices.push(change);
    }
    reply.scrollTop=0;choices[0]?.focus({preventScroll:true});
  }
  function resume(){
    p.speaking=false;p.cup=null;p.paperFlight=null;choices=[];reply.hidden=true;dlg.dataset.mode='walk';
    dirty=true;if(ready)update(true);
  }
  function cancel(){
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
  function followIncident(){
    const [to,key]=stops[incident.step];
    if(to===17)travel(17,null,()=>{close();incident.report()});
    else travel(to,key);
  }
  function investigate(){
    const talk=(who,line,items)=>say(who+'   /   № 317',line,items,'sfTalk');
    function found(who,text,label){
      incident.advance();update(true);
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
    if(view?.horns?.phase)leaveHorns();
    if(incident){
      const [to,,label]=stops[incident.step];
      return say('Москва   /   Лифт','Заказ № 317',[[label+' · '+to+' этаж',followIncident],['Вернуться к смене',close],back],'sfCabin');
    }
    if(liftPhase==='calling'||liftPhase==='entering'||liftPhase==='inside')return;
    if(liftPhase==='ready'){
      stop();showLift('entering');update(true);
      if(!view||reduced)board();return;
    }
    const key=names[floor][0];
    if(nearest()!==key){callOnArrival=true;walk(key);return}
    stop();callOnArrival=false;
    Object.assign(p,point(key),{yaw:pi,pitch:.07,facing:pi,shot:key,framed:true,focus:1});
    showLift('calling');sound('click');
    if(window.iskraCabin&&!reduced)view?.prepare('cabin');
    if(!view||reduced)openDoors();
    update(true);
  }
  function openDoors(){
    view?.doors(1);showLift('ready');sound('arrival');update(true);refresh();
    act.focus({preventScroll:true});
  }
  function board(){
    showLift('inside');
    if(view&&window.iskraCabin){view.make('cabin');sceneFloor='cabin'}
    const leaveAt=to=>()=>travel(to,null,()=>{
      close();
      opts.onStop(to);
    });
    say('Лифт   /   '+floor+' этаж','Выбери этаж',[
      ['3   Столовая и Дринкит',()=>travel(3)],
      ['4   Долями',()=>travel(4)],
      ['5   T-Pay · Эквайринг',()=>travel(5)],
      ...(opts.onStop ? [
        ['17   Рабочий этаж',leaveAt(17)],
        ['2   Тренажёрный зал',leaveAt(2)],
        ['1   Лобби',leaveAt(1)],
        ['−2   Парковка · Дрифт',()=>{close();activity('drift',opts.sound,opts.skin)}]
      ] : [['В меню',close]]),
      ['Выйти из кабины',waitOutside]
    ],'sfCabin');
  }
  // Every detour should return to the next unfinished step of the same lunch.
  function canteenGoal(){return paid?'table':!tray?'tray':!fork?'fork':cart?'till':'salad'}
  function toCanteen(){travel(3,canteenGoal())}
  function venueChoices(to){
    if(!view)return [];
    return [to('Т-Кадр · Сфотографироваться','photoWing'),
      to(floor===5?'Игра · Платёж на ходу':'Игра · Разбор по долям','bonusGame'),
      to('Автомат с едой','vendo')];
  }
  async function visitWing(k){
    stop();nested=true;
    const finish=()=>{
      if(closed)return;
      nested=false;last=performance.now();view?.fit();resume();act.focus({preventScroll:true});
    };
    try{
      if(k==='vendo')view.vend({reduce:reduced,sound:opts.sound,done:id=>{
        if(id){speedUntil=performance.now()+60000;window.iskraLife?.snack();window.iskraMilestone?.('vendo')}
        finish();
      }});
      else if(k==='photoWing'){
        await load(files.kadr);
        if(!closed&&view)window.iskraKadr.open({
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
      fork&&!paid&&['Выбрать блюдо',foodMenu],opts.onTennis&&to('Настольный теннис','tennis'),chair,back
    ]);
    else if(floor===5)say('T-Pay   /   5 этаж','Куда пойдём?',[
      to('Рита · Интернет-магазин','rita'),to('Антон · Кофейня','anton'),
      to('Вера · Сверка платежей','vera'),to('Витрина терминалов','museum'),
      to('Игра · Пульс касс','pulseGame'),...venueChoices(to),chair,back
    ]);
    else say('Долями   /   4 этаж','К кому заглянем?',[
      to('Мира · дизайн','mira'),to('Лев · разработка','lev'),
      to('Ася · продукт','asya'),to('Мастерская','studio'),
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
  const shift={web:false,pos:false,done:false};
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
      say('Витрина   /   История оплаты','Слева за стойкой — магазин в телефоне. Справа — касса, к которой прикладывают телефон. Что общего?',[
        ['Заглянуть за кулисы',()=>say('Эквайринг','В обоих случаях банк помогает магазину принять оплату и сообщает, прошёл ли платёж.',[to('rita'),to('anton'),back])],
        to(payGoal()),back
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
        // Sample before resume() hides the choice. Use the actual rendered
        // position, so animation speed and a screen rotation cannot drift.
        const button=choices[0];
        const rail=document.createElement('span');
        rail.className='sfReader'+(aligned?' still':'');
        rail.setAttribute('aria-hidden','true');
        rail.innerHTML='<i></i><b></b>';
        button.prepend(rail);
        button.addEventListener('click',()=>{
          const zone=rail.firstChild.getBoundingClientRect(),phone=rail.lastChild.getBoundingClientRect();
          const centre=phone.left+phone.width/2;
          aligned=aligned||(centre>=zone.left&&centre<=zone.right);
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
    }else if(order?.picked)coffee(true);
    else say('Мастерская   /   Долями','Ребята ждут горячие напитки из Дринкита. Принесёшь их — сложим украшение для открытки.',[
      ['Спуститься за напитками',()=>travel(3,'drinkit')],back
    ]);
  }
  function placeTray(){
    if(floor===3)view?.serve({mask:cart,tray,fork,placed:here==='table'&&!!paid});
  }
  function updateTray(){
    el('Tray').hidden=floor!==3||!tray;
    const food=el('Plates');food.replaceChildren();
    el('Cutlery').style.display=fork?'block':'none';
    placeTray();refresh();
    if(!tray)return;
    for(const [i,d] of dishes.entries())if(cart&(1<<i)){
      const pic=document.createElement('canvas');
      pic.setAttribute('role','img');pic.setAttribute('aria-label',d.name);pic.title=d.name;
      window.iskraInteriorKit.drawDish(pic,i);food.append(pic);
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
  }
  function eat(){
    if(!paid)return toCanteen();
    const earned=wallet.finishMeal(paid.number);
    paid=null;cart=0;tray=fork=false;updateTray();update(true);
    say('Столик у окна',wallet.note||(earned?'Обед в хорошей компании. Кешбэк 50 ₽ уже в кошельке.':'Спасибо за обед!'),[
      ['Заглянуть в Долями',()=>travel(4)],['К лифту',lift],['Остаться на этаже',()=>{}]
    ]);
  }
  function run(){
    if(!here||route||choices.length||nested||!ready)return;
    if(view?.horns?.phase){
      stop();view.horns.use(p);update(true);return;
    }
    if(here==='horns')return walk('horns');
    if(liftPhase){if(liftPhase==='ready')lift();return}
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
    if(k==='splitGame'||k==='pulseGame'){
      stop();nested=true;
      window.iskraArcades.open(floor,()=>{
        nested=false;last=performance.now();resume();
        act.focus({preventScroll:true});
      });
      return;
    }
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
        anton:shift.pos?'Найти чек':'Испытать терминал',vera:shift.done?'Поговорить с Верой':'Проверить платежи',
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
    bump.hidden=!canBump();
    const k=nearest(),location=p.z< -9&&floor!==3?'Лаунж':floor===5?'T-Pay':floor===4?'Долями':p.z< -2?'Столовая':'Переход между башнями';
    if(k===here&&!force&&el('Place').textContent===location)return;
    const atRegister=k==='till'&&here!=='till'&&cart&&!paid;
    here=k;dlg.dataset.station=k;
    placeTray();
    el('Place').textContent=location;
    el('Number').textContent=floor+' этаж';
    const game=el('Game');
    game.hidden=!!route||!(k==='lift4'||k==='lift5');
    if(!game.hidden)game.textContent=floor===4?'Игра · Ровный счёт':'Игра · Пульс касс';
    if(liftPhase && liftPhase!=='inside'){
      game.hidden=go.hidden=true;
      act.hidden=liftPhase!=='ready';act.textContent='Войти в лифт';
      cue.textContent=liftPhase==='calling'?'Лифт едет…':liftPhase==='ready'?'Двери открыты':'Заходим в кабину';
      return;
    }
    if(route){
      cue.textContent=stations[goal][0];act.hidden=true;go.hidden=false;go.textContent='Остановиться';return;
    }
    if(incident){
      const [to,key,where,action]=stops[incident.step];
      game.hidden=true;
      const reached=!!key&&k===key;
      cue.textContent=reached?stations[k][0]+' · № 317':'Заказ № 317 · '+to+' этаж';
      act.hidden=!reached;act.textContent=action;
      go.hidden=reached;go.textContent=where;
      return;
    }
    const suggested=floor===5?payGoal():floor===4?projectGoal():!tray&&p.z>12?'drinkit':canteenGoal();
    const [label,next]=k?options(k):['',suggested];
    goal=next;act.hidden=!label;act.textContent=label;
    go.hidden=!goal;go.textContent=toLabel[goal]||'';
    cue.textContent=k==='photoWing'&&view?.booth?.source?view.booth.caption:k?stations[k][0]:floor===5?'Новогодняя ярмарка':floor===4?'Календарь покупок':p.z>12?'Кофейня по пути в столовую':'Линия раздачи';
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
    el('Hint').textContent=view?'WASD · идти      Тяни мышью · осмотр      E · действие':'Выбирай следующую остановку';
  }
  // All inter-floor callbacks resume after the doors open. Keep the
  // wallet, tray, drinks, workshop and fair in this controller throughout.
  function beginTrip(from,to,arriveAt){
    stop();
    try{
      if(sceneFloor!=='cabin')view.make('cabin');
      sceneFloor='cabin';
      ride={trip:window.iskraLift.journey(cabin,view,from,to,p.skin,close,sound),arriveAt,to};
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
      if(done)return done();
      if(floor!==to)enter(to);
      if(next)walk(next);
    };
    loaded=!room;
    const riding=moving&&view&&!reduced&&beginTrip(floor,to,arriveAt);
    if(room){
      ready=false;
      // Fetch while the cabin moves. Even on a stalled connection, the
      // passenger can walk, pause or leave without losing the order.
      if(!riding)showDestination(to);
      try{
        await Promise.all(roomFiles(files,to).map(load));
        if(closed)return;
        if(view)await view.prepare(to);
      }catch{
        if(closed)return;
        ride?.trip.dispose();ride=null;
        loading.hidden=true;
        ready=true;waitOutside();
        say('Лифт','Не удалось загрузить этаж',[['Повторить',()=>travel(to,next,done)],back]);return;
      }
      if(closed)return;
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
    view=null;stop();displayMode();
    if(ride)finishTrip();
    else if(destination&&!['photoWing','bonusGame','vendo','horns'].includes(destination))arrive(destination);
    else arrive(names[floor][0]);
    renderer.dispose(true);
  }
  function enter(n,entry){
    stop();p.speaking=false;p.tumble=null;dlg.dataset.mode='walk';
    if(!ready||floor!==n||sceneFloor!==n){
      sceneFloor=n;
      floor=n;
      if(view)try{
        view.make(floor);
        if(view.horns)stations.horns=view.horns.stop;
        if(n===5)view.payments(shift);
        if(n===4)view.design?.(project.design,project.launched);
      }catch(err){
        console.warn('Переход к короткой прогулке',err);
        view.dispose();view=null;
      }
    }
    displayMode();
    if(entry==='drinkit')arrive('drinkit');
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
    if(view)view.fit();
    else if(ready)still(here);
    refresh();
  }
  function down(e){
    if(nested||e.ctrlKey||e.altKey||e.metaKey||e.code==='Tab')return;
    if(!e.repeat&&opts.sound!==false)window.iskraBridge.unlock();
    const code=e.code;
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
    if((code==='Enter'||code==='Space')&&e.target.closest('button')&&!e.repeat)return;
    e.preventDefault();
    if(e.repeat)return;
    if(code==='Escape'){cancel();return}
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
    if(liftPhase){
      if(liftPhase==='ready'&&['KeyE','Enter','Space','KeyL','Digit1'].includes(code))lift();
      if(liftPhase==='ready'&&input.has(code)){waitOutside();keys.add(code);update(true)}
      return;
    }
    if(view?.horns?.phase){
      if(code==='KeyJ')return navigation();
      if(code==='KeyL')return lift();
      if(digit===2)return leaveHorns();
      if(code==='KeyE'||code==='Enter'||code==='Space'||digit===1){if(!act.hidden)act.click();return}
      if(['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(code)){
        keys.add(code);view.horns.turn(p,code==='KeyA'||code==='ArrowLeft'?-.037:.037);refresh();
      }
      return;
    }
    if(code==='KeyJ')navigation();
    else if(code==='KeyL')lift();
    else if(code==='KeyE'||code==='Enter'||digit===1)(act.hidden?go:act).click();
    else if(digit===2&&!go.hidden)go.click();
    else if(input.has(code)&&view){keys.add(code);interruptWalk()}
  }
  function up(e){keys.delete(e.code)}
  function interruptWalk(){
    // Reaching the till can open a new dialogue, which clears all held input.
    if(route){route=null;callOnArrival=false;update(true)}
  }
  function joystickStart(e){
    if(!ready||!view||choices.length||nested||joystick!==null)return;
    if(liftPhase==='ready'){waitOutside();update(true)}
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
  function move(dt){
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
  function tick(now){
    if(closed)return;
    frame=requestAnimationFrame(tick);
    const dt=clamp((now-last)/1000,0,ride ? .2 : .09);last=now;
    if(nested||document.hidden||!view)return;
    if(ride){
      if(ride.trip.tick(dt,loaded))finishTrip();
      return;
    }
    if(!ready)return;
    if(liftPhase==='inside'&&sceneFloor==='cabin'){
      if(dirty||(!reduced&&now-painted>85)){
        view.ride({x:.22,z:.25,angle:pi,stride:0,skin:p.skin},reduced?0:now/1000,floor,0,.94,0,floor);
        dirty=false;painted=now;
      }
      return;
    }
    if(liftPhase==='calling'||liftPhase==='entering'){
      liftTime=(performance.now()-liftStamp)/1000;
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
    if(p.tumble){
      p.tumble.age+=dt;
      if(p.tumble.age>=1.2)p.tumble=null;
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
    }else if(!choices.length&&!liftPhase)move(dt);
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
  el('Cancel').onclick=close;
  el('Exit').onclick=close;el('Nav').onclick=()=>{if(ready&&!liftPhase)navigation()};
  el('Lift').onclick=()=>{if(ready&&!choices.length&&!nested)lift()};
  el('Game').onclick=()=>{if(ready)walk(floor===4?'splitGame':'pulseGame')};
  go.onclick=()=>{if(view?.horns?.phase)leaveHorns();else if(route){stop();update(true)}else if(incident)followIncident();else walk(goal)};
  act.onclick=run;
  // Chromium can suppress the first click after a quick swipe. Keep a tap
  // responsive even when it follows the aiming gesture in the same frame.
  for(const button of [act,go])button.addEventListener('touchend',e=>{
    if(!view?.horns?.phase||!e.cancelable)return;
    const t=e.changedTouches[0];
    e.preventDefault();
    if(document.elementFromPoint(t.clientX,t.clientY)===button)button.click();
  },{passive:false});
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
  const rooms=Promise.all(roomFiles(files,floor).map(load));
  const start=Promise.all([window.iskraInteriorKit?null:load(files.engine),load(files.view),
    load(files.cabin).catch(()=>{})]).then(()=>{
    if(closed||failed)return;
    if(!window.iskraInteriorKit)window.iskraStart({interiorOnly:true});
    try{
      if(window.WebGL2RenderingContext&&canvas.getContext('webgl2',{antialias:true,powerPreference:'high-performance'}))view=window.iskraFloorView(canvas,window.iskraInteriorKit,files,refresh);
      if(view)canvas.addEventListener('webglcontextlost',lostContext,{once:true});
    }catch{view=null}
    if(view&&window.iskraCabin&&!reduced&&originFloor&&originFloor!==floor)
      beginTrip(originFloor,floor,()=>enter(floor,opts.entry));
    frame=requestAnimationFrame(tick);
  });
  Promise.all([rooms,start]).then(async()=>{
    if(closed)return;
    if(view)await view.prepare(floor);
    if(closed)return;
    loaded=true;
    if(!ride)enter(floor,opts.entry);
  }).catch(err=>{
    if(closed)return;
    failed=true;
    if(ride){ride.trip.dispose();ride=null}
    console.error('Загрузка этажа',err);loading.hidden=true;
    say('Лифт','Не удалось загрузить этаж. Проверим соединение?',[
      ['Повторить',()=>{close();open(opts)}],['Вернуться',close]
    ]);
  });
}
function backroomsButton(enter){
  const button=document.getElementById('eStrange').cloneNode(true);
  button.removeAttribute('id');
  button.onclick=enter;
  return button;
}
function special(name,sound,skin,after){
  if(!active)return openSpecial(name,sound,skin,after);
}
async function openSpecial(name,sound=true,skin=0,after){
  // A floor or parking cabin already owns the pause until that visit ends.
  const nested=active,files=window.iskraFloorFiles;
  active=true;
  const loading=document.createElement('dialog');
  const label=name==='parallax'?'Пересменка':name==='echo'?'Вторая Искра':name==='link'?'Сквозной созвон':name==='pool'?'Бассейн':name==='aftertime'?'Потерянная минута':'Между этажами';
  loading.dataset.place=name==='liminal'?'Лифт   /   − −':'Искра   /   Ночная смена';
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
      await Promise.all([load(files[name]),name==='liminal'?load(files.baths):null,window.iskraInteriorKit?null:load(files.engine)]);
      if(closed)return;
      if(!window.iskraInteriorKit)window.iskraStart({interiorOnly:true});
      loading.close();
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
window.iskraFloors={open,prepare,activity,walls,load,special,backroomsButton,get active(){return active}};
})();
