// The wallet, quest cursor and club saves stay authoritative. Save only additional discoveries.
(()=>{
'use strict';
const $=id=>document.getElementById(id);
let api=null;
const key='iskra.discoveries.v1';
const earned=new Set();
const discoveriesPending=new Set();
function mergeDiscoveries(){
  let raw;
  try{raw=localStorage.getItem(key)}catch{return false}
  earned.clear();
  try{
    const list=JSON.parse(raw);
    if(Array.isArray(list))for(const id of list)if(typeof id==='string')earned.add(id);
  }catch{}
  for(const id of discoveriesPending)earned.add(id);
  return true;
}
function saveDiscoveries(){
  // Retain a first win in memory on quota errors. Never overwrite an unreadable profile.
  if(!discoveriesPending.size||!mergeDiscoveries())return;
  try{localStorage.setItem(key,JSON.stringify([...earned]));discoveriesPending.clear()}catch{}
}
mergeDiscoveries();
const phases=['desk','depart','svo','call','tennis','team','heat','record','return','led','home','roof','done'];

const prizeIds=['runner','throw','pulse','split','drift','pool','yoga','curling','padel','photo','liminal','aftertime'];
const milestone=id=>{
  mergeDiscoveries();
  if(earned.has(id)){saveDiscoveries();return}
  earned.add(id);discoveriesPending.add(id);
  saveDiscoveries();
  if(prizeIds.includes(id))api?.reward(id);
  refresh();
};
function energy(){
  if(!api)return '';
  const s=api.state(),v=Math.round((s.speed-1)*100);
  return (v?'Шаг '+(v>0?'+':'−')+Math.abs(v)+'%':'Обычный шаг')+(s.energy>=76?' · Рывок готов на 22% быстрее':s.energy<34?' · Поешь или отдохни, чтобы восстановить темп':' · От 76% можно идти быстрее');
}
function refresh(){
  if(!api)return;
  const s=api.state(),t=progress(s);
  if($('openAtlas'))$('openAtlas').textContent='События · '+t.percent+'%';
  if($('planAtlas')){
    $('planAtlas').textContent='Карта · '+t.percent+'%   /   '+(s.paid&&t.story===t.total?'Младший разработчик':(s.paid?'Сюжет':'Повышение')+' · '+t.story+' из '+t.total);
    $('planPrize').hidden=s.paid;
  }
}
async function award(auto=false){
  if(auto&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  try{
    await window.iskraFloors.load(window.iskraFloorFiles.award);
    if(auto&&$('victory').hidden)return;
    window.iskraAward(window.iskraInteriorKit.T,auto);
  }catch(e){console.warn('Награда',e)}
}
let globeBusy=false;
async function globe(trigger){
  if(globeBusy||$('giftGlobe')||!trigger?.isConnected)return;
  const state=api.state(),t=progress(state);
  if(t.story<t.total)return;
  const name=trigger.textContent,from=trigger.closest('dialog');
  globeBusy=true;trigger.textContent='Открываем…';
  let failed=false;
  try{
    await window.iskraFloors.load(window.iskraFloorFiles.globe);
    if(!trigger.isConnected||(from?!from.open:$('victory').hidden)||!trigger.getClientRects().length)return;
    window.iskraGlobe(window.iskraInteriorKit.T,{
      percent:t.percent,origami:state.origami,drift:t.done('drift'),
      chime:api.chime,leave(){if(trigger.isConnected)trigger.focus({preventScroll:true})}
    });
  }catch(e){
    console.warn('Снежный шар',e);failed=true;
  }finally{
    globeBusy=false;
    trigger.textContent=failed?'Открыть шар ещё раз':name;
  }
}
// Keep the wallet object stable for both training modes. Never replace a
// newer save with an old tab's snapshot, or a valid save with default data.
function openWallet(key){
  const data={money:2000,lunch:0,cups:0,tickets:0};
  const temporary='Кошелёк не сохранён. Изменения действуют до выхода.';
  let raw,dirty=false,note='';
  function pull(){
    if(dirty)return false;
    try{
      const latest=localStorage.getItem(key);
      if(latest===raw){note='';return false}
      const next=latest===null?{money:2000}:JSON.parse(latest);
      if(!Number.isSafeInteger(next?.money)||next.money<0)throw Error();
      for(const field of ['lunch','cups','tickets']){
        if(next[field]===undefined)next[field]=0;
        if(!Number.isSafeInteger(next[field])||next[field]<0)throw Error();
      }
      if(Array.isArray(next.receipts)){
        for(const row of next.receipts)
          if(Number.isSafeInteger(row?.number)&&row.number>next.tickets)next.tickets=row.number;
      }
      // The active Santa quest holds this array by reference.
      if(Array.isArray(data.santa)){
        const slots=Array.isArray(next.santa)?next.santa.slice(0,6):[];
        data.santa.splice(0,data.santa.length,...slots);
        next.santa=data.santa;
      }
      for(const field of Object.keys(data))delete data[field];
      for(const field of Object.keys(next))if(field!=='__proto__')data[field]=next[field];
      raw=latest;note='';return true;
    }catch{note=temporary;return false}
  }
  function save(){
    dirty=true;
    try{
      if(raw===undefined||localStorage.getItem(key)!==raw){
        note=raw===undefined?temporary:'Кошелёк изменился в другой вкладке. Здесь изменения только до выхода.';
        return false;
      }
      const next=JSON.stringify(data);
      localStorage.setItem(key,next);raw=next;dirty=false;note='';return true;
    }catch{note=temporary;return false}
  }
  pull();
  return {data,pull,save,get note(){return note}};
}
window.iskraLife={globe,openWallet,found:id=>earned.has(id),
  resetEpisodes(){for(const k of ['iskra.parallax.1','iskra.echo.1','iskra.link.1','iskra.kadr.stage.1'])try{localStorage.removeItem(k)}catch{}},
  attach(h){api=h},snack:()=>api?.snack(),pace:dt=>api?.pace(dt)??1,
  returnOffice:()=>api?.returnOffice(),percent:()=>progress(api.state()).percent,energy,refresh,award};
window.iskraMilestone=milestone;
window.addEventListener('pagehide',saveDiscoveries);
window.addEventListener('storage',e=>{
  if(e.key===key||e.key===null){
    if(e.newValue===null)discoveriesPending.clear();
    mergeDiscoveries();
  }
  if(e.key==='iskra.canteen.v1'||e.key===null)api?.syncWallet();
  if(e.key===key||e.key===null)refresh();
});
// A modal owns the keyboard even when it opens above a phone or the route planner.
for(const type of ['keydown','keyup'])window.addEventListener(type,e=>{
  const dlg=[...document.querySelectorAll('#atlas[open],#market[open],#prize[open],#kadr[open]')].at(-1);
  if(!dlg)return;
  if(dlg.id==='prize' && e.repeat && ['Enter','NumpadEnter','Space','Escape'].includes(e.code)){
    e.preventDefault();e.stopImmediatePropagation();return;
  }
  if(e.code==='Escape'&&type==='keydown'&&dlg.id!=='kadr'){e.preventDefault();dlg.querySelector('[data-close]').click()}
  e.stopImmediatePropagation();
},true);

// The labels and destinations share one catalogue with the completion calculation.
const sites={
  office:[174,74,'17  Офис','deskBtn'],pay:[174,157,'05  T-Pay','tpayMap'],
  split:[174,210,'04  Долями','dolyameMap'],lunch:[174,263,'03  Столовая','goEat0'],
  sport:[174,316,'02  Спорт','gymMoscow'],hall:[174,369,'01  Лобби','lobbyBtn'],
  garage:[174,444,'−2  Паркинг','driftMap'],park:[458,334,'Зимний сад','gardenMap'],
  north:[458,85,'05  На Неве','hubBtn'],table:[458,150,'02  Игротека','sportBtn'],pier:[458,213,'01  Причал','pierBtn']
};
const north=id=>['north','table','pier'].includes(id);
const tasks=[
  ['santa0','office','Тайный Санта','Найди Аню и передай подарок коллеге.'],
  ['sre','office','Дежурство с Машей','Разбери оба инцидента.','mashaMap'],
  ['lena','office','Релиз с Леной','Отправь праздничное письмо.','lenaMap'],
  ['incident','office','Перед полуночью','После возвращения из Петербурга найди пропавший заказ.','incidentMap'],
  ['tpay','pay','Запуск ярмарки','Проверь сайт и терминал. Вернись к Вере.'],
  ['pulse','pay','Пульс касс','Справься с очередью на игровом автомате.'],
  ['runner','pay','Платёж на ходу','Собери 18 монет и добеги до финиша в дальнем зале.'],
  ['photo','pay','Т-Кадр','Опубликуй снимок с объёмной фигуркой в любой из двух фотозон.'],
  ['dolyame','split','Календарь','Утверди макет и запусти показ с Асей.'],
  ['split','split','Ровный счёт','Раздели сумму поровну на четыре даты.'],
  ['throw','split','Разбор по долям','Сбей мишени в дальней части этажа.'],
  ['gym','sport','Тренировка с Павлом','Выполни комплекс упражнений и получи медаль.'],
  ['pool','sport','Дорожка света','Проплыви через четыре кольца.','poolMap'],
  ['drift','garage','Дрифт с Никитой','Выиграй заезд. В заносе заряжается нитро.'],
  ['padel','park','Падел','Выиграй партию у Павла.'],
  ['curling','park','Кёрлинг','Оставь свой камень ближе к центру.'],
  ['yoga','park','Йога','Удержи три позы на коврике в саду.'],
  ['duty','office','ИТ-дежурство Павла','Прими парное дежурство. Восстанови доставку, возьми второй вызов и верни VPN.'],
  ['feature','office','Первая фича','Поговори с Павлом и доведи задачу до релиза на ноутбуке.'],
  ['training','office','Уроки Павла','Пройди три занятия с наставником.'],
  ['vinyl','hall','Первая пластинка','В свободной игре поднимись в Виниловую и поставь пластинку на проигрыватель.'],
  ['drive','hall','Каршеринг','В телефоне выбери поездку за рулём и доберись до терминала.'],
  ['bags','hall','Багажная служба','Помоги с чемоданами в любом аэропорту.'],
  ['plane','pier','Споттинг','Сними самолёт в одном из двух аэропортов.'],
  ['fast','hall','Ближайший рейс','Выбери премию за поездку и доберись до машины вовремя.'],
  ['coffee','hall','С кофе в дорогу','Выпей капучино за столиком и успей на рейс с премией.'],
  ['billiard','table','Пул','Выиграй партию в пул.'],
  ['tennis','table','Настольный теннис','Победи за синим столом.'],
  ['hockey','table','Аэрохоккей','Выиграй матч в аэрохоккей.'],
  ['football','table','Настольный футбол','Забей решающий гол в игротеке.'],
  ['origami','lunch','Оригами для открытки','Забери в Дринките четыре напитка и сложи фигурку в мастерской на четвёртом.','bridgeMap'],
  ['alerts','office','Пять вызовов','Открой в телефоне «Задания» и пройди все пять сценариев в разделе «ИТ-инциденты».'],
  ['arcade','office','Огненная коза','В свободной игре набери 300 очков за фиолетовым монитором.','runBtn'],
  ['turbo','office','Турбо','Собери пять подарков и доберись до веранды в режиме «Турбо».','turbo'],
  ['chair','office','На колёсах','Собери все пять подарков в «Турбо» и финишируй в кресле.','turbo'],
  ['santa1','north','Тайный Санта на Неве','Доставь посылку в петербургском офисе.']
];
const secrets=[
  ['lobby','hall','Золотой жетон','Выйди из лифта и осмотрись в московском лобби.'],
  ['games','table','Второй жетон','Проверь закоулки между игровыми столами.'],
  ['mascot4','split','Лис в объективе','Сними лиса и поделись кадром.'],
  ['mascot5','pay','В медвежьих лапах','Поймай в кадр медведя и опубликуй фото.'],
  ['plane4','split','Левое крыло','Загляни к диванам за мастерской и найди послание.'],
  ['plane5','pay','Правое крыло','У дальнего окна за кассами кое-что оставили на столике.'],
  ['club','office','Минус первый','Включи диско в офисе и попробуй все три движения. На этаже −1 попади в ритм 12 раз.','clubDoor'],
  ['globe','office','Снежный шар','Послушай игрушки и повтори мелодию из посылки.','globe'],
  ['liminal','lunch','Между этажами','Два бумажных крыла подскажут, как попасть туда. Найди выход.']
];
const path=['office','office','office','office','office','hall','hall','north','table','table','north','north','pier','pier','office','office'];
const steps=['Запустить «Огненную козу»','Вернуть свет','Подарок для Коли','Подарок для Веры','Подарок в «Полюс»','Вызвать машину','Улететь в Петербург','Ответить Павлу','Теннис с Павлом','Сыграть с командой','Зажечь камин','Записать открытку','Вызвать такси','Улететь в Москву','Вернуться к команде','Включить открытку'];
function progress(s){
  const pos=phases.indexOf(s.phase);
  const story=pos>0?pos+4:Math.min(4,s.desk||0);
  const record=k=>{try{return Number(localStorage.getItem(k))||0}catch{return 0}};
  const awards=record('iskra.airport.awards');
  const old={duty:record('iskra.duty.v1')>0,feature:record('iskra.snow.release.1')===6,
    training:record('iskra.mentor.lessons.v1')===3,vinyl:record('iskra.lobby.turntable.1')===1,
    drive:record('iskra.car.best')>0,bags:awards&5,plane:awards&10};
  // A paid first win also proves completion if saving the discovery list failed.
  const paid=Array.isArray(s.discoveryPay)?s.discoveryPay:[];
  const done=id=>!!(s.history[id]||earned.has(id)||old[id]||(prizeIds.includes(id)&&paid.includes(id)));
  const count=a=>a.reduce((n,[id])=>n+Number(done(id)),0);
  const total=steps.length,extra=count(tasks),found=count(secrets);
  const percent=Math.floor(100*(story+extra+found)/(total+tasks.length+secrets.length));
  return {story,done,total,extra,found,percent};
}
function dialog(id,title){
  const d=document.createElement('dialog');
  d.id=id;d.setAttribute('aria-label',title);
  document.body.append(d);
  d.addEventListener('close',()=>d.remove(),{once:true});
  d.addEventListener('click',e=>{if(e.target.closest('[data-close]'))d.close()});
  return d;
}
const rub=n=>n.toLocaleString('ru-RU')+' ₽';
const gear=[
  ['bottle',450,'Термос','Расход бодрости ниже на 35%','M22 8h13v6H22zM21 15h15l3 5v30q0 4-4 4H22q-4 0-4-4V20zM19 26h19M19 42h19M26 30v8m-3-8h6'],
  ['shoes',650,'Кроссовки','Скорость ходьбы выше на 8%','M6 38l4-16 8 4 9-7 12 13 13 5 2 7H6zM7 38h45M27 29l6-4m-2 8 6-4M12 32l7 6'],
  ['laptop',2700,'Личный ноутбук','Удалённое дежурство с Машей и +20% к выплатам за ИТ-дежурство и первую фичу','M9 39V13h42v26M4 40h52l-4 6H8zM27 26h6m-3 0v5']
];
function shop(fromAtlas){
  mergeDiscoveries();
  api.syncWallet();
  const d=dialog('market','Т-Шоп');
  function render(note=''){
    const s=api.state();
    d.innerHTML='<header><h2>Т-Шоп</h2><button data-close aria-label="Закрыть">×</button></header>'+
      '<small>Баланс</small><strong>'+rub(s.money)+'</strong><p>'+Math.ceil(s.energy)+'% бодрости · '+energy()+'</p>'+
      gear.map(([id,cost,title,hint,path])=>{
        const have=s.items.includes(id),low=s.money<cost;
        return '<article><svg viewBox="0 0 60 60"><path d="'+path+'"/></svg><div><h3>'+title+'</h3><p>'+hint+'</p>'+
          (have&&id==='laptop'?'<button data-remote>Открыть дежурство</button>':'<button data-buy="'+id+'" '+(have||low?'disabled':'')+'>'+(have?'Куплено':low?'Не хватает '+rub(cost-s.money):'Купить за '+rub(cost))+'</button>')+'</div></article>'
      }).join('')+'<p role="status">'+(s.walletNote||note||'За первое прохождение новых игр и фотоквеста начисляется по 150 ₽. '+(s.paid?'Премия за повышение уже на счёте.':'За повышение получишь ещё 1 000 ₽.')+'')+'</p>';
  }
  d.addEventListener('click',e=>{
    if(e.target.closest('[data-remote]')){d.close();fromAtlas?.close();api.navigate('remote');return}
    const item=gear.find(g=>g[0]===e.target.dataset.buy);
    if(item){
      const bought=api.buy(item[0],item[1]);
      render(bought?item[2]+' · покупка на '+rub(item[1])+' сохранена.':'Баланс обновлён. Деньги не списаны.');
      d.querySelector('[data-close]').focus({preventScroll:true});
    }
  });
  // Direct links run without a campaign wallet. Settle those prizes on the next shop visit.
  const credit=prizeIds.reduce((sum,id)=>sum+(earned.has(id)?api.reward(id):0),0);
  render(credit?'За пройденные задания начислено '+rub(credit)+'.':'');d.showModal();
}

// A section of each floor, drawn in the same oblique projection as the map.
function landmark(id){
  const paths={
    office:'M-33 5v-17l17 8v17l-17-8m9 4v5m-6-2 12 5 M-11 0v-19L6-11V6l-17-6m8 3v6m-6-2L3 12 M12 2l12-16L36 2h-6l9 10H9l8-10h-5m12 10v5',
    pay:'M-24-9l32-7 13 5v19l-32 8-13-6zM-24-9l13 6v19m0-19 32-8M-5 2l19-5M-4 8l6-2m4-1 7-2',
    split:'M-31-4l11-5 10 5-11 5zM-31-4v12l10 5V1m0 12 11-5V-4 M-6-10l11-5 10 5L4-5zM-6-10V3l10 5V-5M4 8l11-5v-13 M19-1l8-4 9 4-9 5zM19-1v9l8 5V4m0 9 9-5v-9',
    lunch:'M-18-5C-18-11 15-11 15-5S-18 1-18-5zM-18-5l4 14c2 6 22 6 25 0l4-14M14-3c15-6 14 9-2 10M-8-13q5-3 0-7m8 7q5-3 0-7m8 7q5-3 0-7M-19 8c-18 14 51 14 38 0',
    sport:'M-16 7l32-14m-39 6 10 22m-6-25 10 22m18-29 10 22m-6-25 10 22M-28 4l5 11m46-27 5 11',
    hall:'M-28 10v-22l28-6 28 6v22M-25 12l25 6 25-6M-12 9V-7H12V9M0-7v19m-4-25 4-3 4 3',
    garage:'M-34 2l10-4 10-10 21-1 12 9 13 3v10H-34zM-23-1l41-2M-5-12l-1 10M-30 4h6m46 0h6M-13 9a5 5 0 1 1-10 0 5 5 0 1 1 10 0M22 9a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
    park:'M-39 1l14-25L-11 1h-7l10 13h-34L-32 1zM-25 14v7M6 4l17-29L40 4h-7l9 12H3l12-12zM23 16v6M-9-5l7-15 9 15',
    north:'M-42 6l12-1 15-11q15-9 30 0L30 5l12 1M-29-12V14m58-26V14M-35-9h12m46 0h12M-12-7V6M0-11V6M12-7V6M-40 12h80M-27 18h54',
    table:'M-24-12q-10 4-12 23t16 5l7-6h26l7 6q18 14 16-5t-12-23zM-22 0h12m-6-6V6M12 2l2 1m5-7 2 1',
    pier:'M-36 1h72L25 12h-49zM-18-2V-13h26L20-2M-11-8h8m9 0H2M-7-13v-9l11 4H-7M-37 18q10-6 19 0t18 0 18 0 18 0'
  };
  return '<path stroke-width="'+(id==='park'||north(id)?3.7:2.65)+'" stroke-linecap="round" stroke-linejoin="round" fill="none" d="'+paths[id]+'"/>';
}

// An axonometric section of the two offices. Each deck is a keyboard-accessible stop.
function chart(s,t,site,filter){
  const main=path[t.story];
  const here=s.north?({1:'pier',2:'table',5:'north'})[s.floor]:({1:'hall',2:'sport',3:'lunch',4:'split',5:'pay',17:'office'})[s.floor];
  let svg='<svg aria-hidden="true" viewBox="0 0 624 502" fill="none" stroke="#abd3ff" stroke-width="1">'+
    '<defs><pattern id="aGrid" width="70" height="32" patternUnits="userSpaceOnUse"><path fill="none" d="M0 16L35 0 70 16 35 32Z" opacity=".09"/></pattern></defs>'+
    '<path fill="url(#aGrid)" stroke="none" d="M0 0H624V502H0Z"/>'+
    '<path d="M12 375L148 437 563 247 612 270M519 497L308 400 612 262M325 496L598 372M434 114Q285 175 315 314T207 370" opacity=".33" stroke-dasharray="6 6" fill="none"/>';
  let pins='';
  for(const [id,[x,y,name]]of Object.entries(sites)){
    const selected=id===site,objective=id===main;
    const relevant=[...(filter==='all'||filter==='tasks'?tasks:[]),...(filter==='all'||filter==='secrets'?secrets:[])].filter(a=>a[1]===id);
    const n=relevant.filter(a=>!t.done(a[0])).length;
    const color=objective?'#ffdb68':selected?'#fff':n?'#bce3ff':'#a6bed6';
    const east=north(id)||id==='park',scale=east?.62:.87;
    const px=x-103*scale;
    const left=east?334:0, width=east?290:332;
    svg+='<g transform="translate('+px+' '+y+') scale('+scale+')" stroke="'+color+'" opacity="'+(selected||objective?'1':'.76')+'">'+
      '<path d="M-83 0L-13-32 81 10 11 42-83 0V7L11 49 81 17V10M11 42V49" fill="'+color+'" fill-opacity="'+(selected?'.18':'.05')+'"/>'+
      '<path d="M-60-11L-42-19M-27 21L11 38 55 18M26-11L64 6" opacity=".58"/>'+
      landmark(id)+
      (id===here?'<path d="M-71 2l12-10v20Z" fill="#fff" stroke="#fff"/>':'')+'</g>';
    pins+='<button data-site="'+id+'" '+(id===here?'aria-current="location" ':'')+'aria-pressed="'+selected+'" style="left:'+100*left/624+'%;width:'+100*width/624+'%;padding-left:'+100*(x-left)/624+'%;top:'+100*y/502+'%;color:'+color+'">'+(objective?'◆ ':'')+name+(n?'<em>'+n+'</em>':relevant.length?' ✓':'')+'</button>';
  }
  return svg+'<g stroke="none" font-size="14" font-weight="600" letter-spacing="2" fill="#bed1ea"><text x="55" y="23">МОСКВА</text><text x="378" y="23">ПЕТЕРБУРГ</text></g></svg>'+pins;
}
function atlas(){
  api.syncWallet();
  const s=api.state(),t=progress(s),d=dialog('atlas','Карта событий');
  const remaining=[...tasks,...secrets].filter(([id])=>!t.done(id));
  let site=path[t.story]||remaining[0]?.[1]||'office',filter='all';
  const main=s.goal?.[0]||steps[t.story]||'Смена завершена';
  d.innerHTML='<header><div><small>Прохождение</small><h2>'+t.percent+'%</h2></div><div class="aTitle"><small>'+(s.paid?'Младший разработчик':'Стажёр · до повышения')+'</small><h3>'+(t.story===t.total?'Поздравление состоялось':'Покажи открытку обеих команд в полночь')+'</h3></div><button data-shop>Т-Шоп<span> · '+rub(s.money)+'</span></button><button data-close aria-label="Закрыть карту">×</button></header>'+
    '<nav><button data-filter="all">Этажи</button><button data-filter="story">◆ Сюжет '+t.story+'/'+t.total+'</button><button data-filter="tasks">◇ Побочные '+t.extra+'/'+tasks.length+'</button><button data-filter="secrets">✧ Находки '+t.found+'/'+secrets.length+'</button></nav>'+
    '<div class="aBody"><div class="aMap"></div><section></section></div>';
  const list=d.querySelector('section');
  function show(){
    for(const el of d.querySelectorAll('[data-filter]'))el.setAttribute('aria-pressed',el.dataset.filter===filter);
    d.querySelector('.aMap').innerHTML=chart(s,t,site,filter);
    const place=loc=>(north(loc)?'Петербург':'Москва')+' · '+sites[loc][2];
    const clue=(id,text)=>t.story===t.total&&id==='liminal'&&t.done('plane4')&&t.done('plane5')
      ?'В любом лифте нажми «− − Backrooms» и найди дверь «Выход».':text;
    const route=(id,label,loc=site,goal)=>{
      if(t.story===t.total&&!s.playing){
        if(goal==='fast'||goal==='coffee'){
          id=goal==='fast'?'planFast':'planCoffee';label='Выбрать рейс';
        }
        if(id==='clubDoor'&&!window.club25?.unlocked()){id='deskBtn';label='К диско в офис'}
      }
      const locked=id==='clubDoor'&&!window.club25?.unlocked()||id!=='story'&&(s.playing&&(north(loc)!==s.north||id==='incidentMap'&&!['roof','home'].includes(s.phase))||$('chooser')&&!$('chooser').hidden&&($(id)?.disabled||$(id)?.hidden));
      if((id==='globe'||id==='turbo')&&s.playing)return '<small>Из главного меню · смена сохранится</small>';
      return '<button data-go="'+id+'" data-at="'+loc+'" '+(locked?'disabled':'')+'>'+(locked?(s.playing&&north(loc)!==s.north?'После перелёта':'Откроется позже'):label+' →')+'</button>';
    };
    let html='';
    if(filter==='story'||filter==='all'&&(site===path[t.story]||!path[t.story]&&site==='office')){
      html+='<article class="aLead"><small>'+(t.story===t.total?'Готово':'◆ Сюжет · обязательно')+'</small><h3>'+main+'</h3><p>'+(t.story===t.total?(remaining.length?'Поищи пропущенные задания и находки на карте.':'Вся команда встретила праздник вместе.'):(s.goal?.[1]||'Подготовь праздник в Москве, запиши открытку в Петербурге и вернись к команде.'))+'</p>'+
        (t.story===t.total?'<button data-globe>Снежный шар →</button><button data-award>Посмотреть награду →</button>':route('story',s.playing?'К цели':'Продолжить смену'))+'</article>';
    }
    if(filter==='story'){
      html+=steps.map((step,i)=>'<button data-stage="'+path[i]+'" class="aStep '+(i===t.story?'aActive':'')+'">'+(i<t.story?'✓ ':i===t.story?'◆ ':'◇ ')+step+'</button>').join('');
    }else{
      const events=filter==='all'?[...tasks,...secrets].filter(a=>a[1]===site):filter==='tasks'?tasks:secrets;
      const [,,name,dest]=sites[site];
      if(filter==='all')html+='<article><small>'+(north(site)?'Петербург':'Москва')+'</small><h3>'+name+'</h3>'+route(dest,'Перейти')+'</article>';
      if(filter==='all'&&t.story===t.total&&remaining.length&&remaining[0][1]===site){
        const [id,loc,label,hint,go]=remaining[0];
        html='<article class="aLead"><small>Путь к 100% · '+place(loc)+'</small><h3>'+label+'</h3><p>'+clue(id,hint)+'</p>'+route(go||dest,'К заданию',loc,id)+'</article>'+html;
      }
      if(filter==='all'&&site==='office'){
        for(const [id,title,hint] of [['link','Сквозной созвон','Верни снежок в Петербург через экран переговорной.'],['echo','Вторая Искра','Поднимись к часам и сыграй вместе со своим отражением.'],['parallax','Пересменка','Шагни в прошлое и оставь в переговорной послание из света.']]){
          html+='<article class="'+(earned.has(id)?'aDone':'')+'"><small>'+(earned.has(id)?'✓ На открытке':'Дополнительная история')+'</small><h3>'+title+'</h3><p>'+hint+'</p>'+route(id+'Start','Начать')+'</article>';
        }
      }
      html+=events.filter(a=>filter!=='all'||t.story!==t.total||a!==remaining[0]).sort(([a],[b])=>Number(t.done(a))-Number(t.done(b))).map(([id,loc,title,hint,go])=>'<article class="'+(t.done(id)?'aDone':'')+'"><small>'+(t.done(id)?'✓ Выполнено':secrets.some(a=>a[0]===id)?'✧ Находка':'◇ По желанию')+' · '+(t.story===t.total&&!t.done(id)?place(loc):sites[loc][2])+'</small><h3>'+title+'</h3><p>'+clue(id,hint)+'</p>'+
        (go||filter!=='all'||t.story===t.total&&!t.done(id)?route(go||sites[loc][3],'Перейти',loc,id):'')+'</article>').join('');
    }
    if(t.percent===100&&filter==='all'&&site==='office')html='<article class="aLead"><h3>Все искры собраны</h3><p>Обе команды на связи. В городе больше нет белых пятен.</p></article>'+html;
    list.innerHTML=html;list.scrollTop=0;
  }
  d.addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if(!btn)return;
    const b=btn.dataset;
    if(b.site||b.stage){site=b.site||b.stage;filter='all';show();d.querySelector('[data-site="'+site+'"]').focus({preventScroll:true})}
    if(b.filter){filter=b.filter;show()}
    if(b.go){d.close();api.navigate(b.go,north(b.at))}
    if('shop'in b){shop(d);$('market').addEventListener('close',()=>{d.querySelector('[data-shop] span').textContent=' · '+rub(api.state().money)},{once:true})}
    if('award'in b)award();
    if('globe'in b)globe(btn);
  });
  show();d.showModal();d.querySelector('[data-close]').focus();
}
document.addEventListener('click',e=>{
  if(!api)return;
  if(e.target.closest('#openAtlas,#planAtlas'))atlas();
  else if(e.target.closest('#appShop'))shop();
});

const css=document.createElement('style');css.textContent=`
#openAtlas,#planAtlas{color:#aedbff;border-bottom:1px solid #9ed5ff77;font-size:15px;white-space:nowrap;align-self:center;padding:8px 0}
#openAtlas{margin-right:18px}
#planAtlas{width:100%;text-align:left;margin:6px 0 0}
#overlay[data-view=plan] #sheet #planDetails #planPrize{font-size:.86em;color:#e8d2a3;margin:.15em 0 .58em;line-height:1.28}
#overlay[data-view=plan] #sheet #planDetails #planAtlas{white-space:normal;line-height:1.3}
#overlay[data-view=plan] #sheet #planDetails #planPrize[hidden]{display:none}
#handset #phoneRow #appShop i{background:linear-gradient(140deg,#ffe985,#fea72b);color:#322400}
#handset #phoneRow button{font-size:clamp(9px,3.35cqw,13px)}
#inside{background:linear-gradient(105deg,#131c2b9c,#0d13256b);backdrop-filter:blur(13px);border:0;border-left:1px solid #efeff355;box-shadow:none;border-radius:0}
#inside .deckHead,#floorReply.sfCabin p{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;column-gap:8px}
#inside .deckHead{margin:-6px 0 6px}
#inside .deckHead small{margin:0 0 0 4px}
#inside #eStrange,#floors #floorReply button.backrooms{width:auto;min-height:44px;font:600 clamp(14px,1.15vw,18px)/1.2 Onest,sans-serif;letter-spacing:.025em;white-space:nowrap;justify-content:center;padding:0 5px;background:none;border:none}
:is(#inside,#gymStops,#floorReply,#promenade) button.backrooms{color:#ffdc91;text-shadow:0 1px 3px #100d18,0 0 9px #ffae474d}
@media(prefers-reduced-motion:no-preference){
 :is(#inside,#gymStops,#floorReply,#promenade) button.backrooms{animation:signalGlow 3.2s ease-in-out infinite}
 @keyframes signalGlow{
  0%,42%,58%,100%{color:#ffdc91;text-shadow:0 1px 3px #100d18,0 0 4px #ffae4744}
  24%,51%{color:#fff9dd;text-shadow:0 1px 3px #100d18,0 0 6px #ffc14a,0 0 16px #ff9827}
 }
}
#atlas,#market,#prize{margin:auto;box-sizing:border-box;font:500 16px/1.38 Onest,Arial,sans-serif;color:#f5f8ff;text-align:left;border:none;padding:0;max-width:100vw;max-height:100dvh;color-scheme:dark;overscroll-behavior:contain}
#atlas::backdrop,#market::backdrop,#prize::backdrop{background:#02091493;backdrop-filter:blur(12px)}
#atlas button,#market button,#prize button{font:inherit;background:none;border:0;border-radius:0;color:inherit;padding:8px 0;text-align:left;cursor:pointer;min-height:36px}
#atlas button:focus-visible,#market button:focus-visible,#prize button:focus-visible{outline:2px solid #ffdc72;outline-offset:1px}
#atlas button:hover,#market button:hover{color:#ffdc72}
#atlas h2,#atlas h3,#atlas p,#market h2,#market h3,#market p{margin:0;line-height:1.26;letter-spacing:-.02em}
#atlas small,#market small{display:block;color:#a8bed7;font-size:11px;font-weight:600;letter-spacing:1.2px;text-transform:uppercase}
#atlas header,#market header{display:flex;align-items:center;gap:24px}
#atlas [data-close],#market [data-close]{margin-left:auto;text-align:center;font-size:28px;line-height:1;width:40px}
#market{width:416px;background:linear-gradient(150deg,#23324b,#101620 56%);border-radius:24px;padding:14px 28px 24px;max-height:min(90dvh,740px)}
#market h2{font-size:22px}
#market header{margin-bottom:20px}
#market strong{font-size:34px;letter-spacing:-.04em}
#market p{font-size:14px;color:#c1ccda;margin:4px 0 12px}
#market article{display:flex;gap:18px;padding:18px 0;border-top:1px solid #ffffff24}
#market article svg{width:64px;flex:0 0 64px;height:64px;stroke:#ffdd74;fill:none;stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round}
#market article button{font-size:14px;background:#ffdd64;color:#151518;border-radius:12px;padding:9px 16px;font-weight:650}
#market article button:disabled{color:#c5c9d4;background:#ffffff0b}
#market p[role=status]{margin:4px 0}
#atlas{width:100vw;height:100dvh;overflow:hidden;background:linear-gradient(116deg,#10244063,#0d132361);padding:max(18px,env(safe-area-inset-top)) 5vw max(12px,env(safe-area-inset-bottom));display:flex;flex-direction:column}
#atlas header h2{font-size:clamp(28px,4vw,51px);font-weight:500;line-height:1.1;letter-spacing:-.06em}
#atlas header h3{margin-top:5px;font-weight:500}
#atlas header .aTitle{flex:1}
#atlas header button[data-shop]{color:#ffdf80}
#atlas nav{display:flex;gap:3vw;margin-top:12px;border-bottom:1px solid #ffffff35}
#atlas nav button{white-space:nowrap;font-size:clamp(12px,1.3vw,16px);min-height:44px;color:#cad5e4}
#atlas nav button[aria-pressed=true]{color:#ffda69;box-shadow:0 1px #ffda69}
#atlas .aBody{flex:1;min-height:0;display:grid;grid-template-columns:1.65fr 1fr;gap:3vw}
#atlas .aMap{width:min(100%,calc((100dvh - 163px)*1.24));align-self:center;justify-self:center;position:relative;aspect-ratio:624/502;container-type:inline-size}
#atlas .aMap svg{width:100%;height:100%;fill:none;max-width:none;max-height:none;position:absolute;inset:0;pointer-events:none}
#atlas .aMap button{box-sizing:border-box;position:absolute;display:flex;align-items:center;text-align:left;justify-content:flex-start;min-height:0;height:min(56px,8.35cqw);touch-action:manipulation;transform:translateY(-50%);white-space:nowrap;font-size:clamp(10px,2.7cqw,20px);padding:0;letter-spacing:-.03em;text-shadow:0 2px 6px #000}
#atlas .aMap button:hover{background:linear-gradient(90deg,transparent,#aecced10,transparent)}
#atlas .aMap em{margin-left:7px;opacity:.72;font-style:normal;font-size:.75em}
#atlas .aMap button:is(:hover,[aria-pressed=true]){text-decoration:underline;text-underline-offset:5px;text-decoration-thickness:1px}
#atlas section{min-height:0;overflow:auto;scrollbar-width:thin;padding:0 16px 24px 4px;scrollbar-color:#b8cce070 transparent}
#atlas article{padding:18px 0;border-bottom:1px solid #ffffff28}
#atlas article h3{font-size:clamp(18px,2vw,24px);font-weight:550;margin-top:6px}
#atlas article p{margin-top:6px;color:#c5d0e0;font-size:15px;line-height:1.42}
#atlas article button{color:#a7d7ff;margin-top:4px}
#atlas button:disabled{opacity:.55;cursor:default}
#atlas .aLead small,#atlas .aLead button,#atlas .aActive{color:#ffda6d}
#atlas .aDone{opacity:.73}
#atlas .aStep{width:100%;display:block}
@media(max-width:680px){
 #chooser #routeHeader #openAtlas{margin:0 8px;font-size:12px}
 #routeHeader #mapCash{font-size:12px;margin:0 4px 0 auto}
 #chooser #routeHeader #youAre{display:none}
 #routeHeader #mapCash svg{display:none}
 #atlas{padding-inline:4vw}
 #atlas header{gap:12px}
 #atlas header h3{font-size:13px}
 #atlas header [data-shop] span{display:none}
 #atlas header [data-shop]{font-size:13px;white-space:nowrap}
 #atlas header>[data-close]{width:30px}
 #atlas header{gap:9px}
 #atlas header small{letter-spacing:.03em}
 #atlas header h3{line-height:1.1}
 #atlas header>div:first-child small{display:none}
 #atlas header small{font-size:9px}
 #atlas nav{justify-content:space-between;gap:6px;overflow-x:auto;scrollbar-width:none;margin:5px 0 8px}
 #atlas nav button{font-size:clamp(10px,2.88vw,13px);padding-inline:1px}
 #atlas .aBody{grid-template-columns:1fr;grid-template-rows:auto 1fr;gap:0}
 #atlas .aMap{width:min(100%,52vh);margin-right:0}
 #atlas .aMap em{margin-left:4px}
 #atlas .aMap button{height:8.3cqw}
 #atlas .aMap button{font-size:clamp(10px,3.1cqw,14px)}
 #atlas section{padding-right:6px;border-top:1px solid #ffffff25}
 #atlas article{padding:12px 0}
 #market{padding-inline:18px}
}
@media(max-height:500px){
 #atlas{padding:6px 4vw}
 #atlas header h2{font-size:23px}
 #atlas header h3{font-size:14px;margin:0}
 #atlas nav{margin:0}
 #atlas nav button{min-height:30px;font-size:12px}
 #atlas .aBody{grid-template-columns:1.35fr 1fr;grid-template-rows:1fr}
 #atlas .aMap{width:min(100%,calc((100dvh - 103px)*1.24))}
 #atlas .aMap button{font-size:clamp(9px,2.9cqw,14px);min-height:0}
 #atlas header{gap:10px}
 #atlas header small{display:none}
 #atlas header h3{font-size:12px;line-height:1.1}
 #atlas header [data-shop]{font-size:12px}
 #atlas header [data-shop] span{display:none}
}
`;document.head.append(css);
})();
