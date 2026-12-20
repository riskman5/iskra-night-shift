// The wallet, quest cursor and club saves stay authoritative. Save only additional discoveries.
(()=>{
'use strict';
const $=id=>document.getElementById(id);
let api=null;
const key='iskra.discoveries.v1';
let earned=new Set();
try{const a=JSON.parse(localStorage.getItem(key));if(Array.isArray(a))earned=new Set(a.filter(s=>typeof s==='string'))}catch{}
const phases=['desk','depart','svo','call','tennis','team','heat','record','return','led','home','roof','done'];

const prizeIds=['runner','throw','pulse','split','drift','pool','yoga','curling','padel','photo','liminal','aftertime'];
const milestone=id=>{
  if(earned.has(id))return;
  earned.add(id);
  try{localStorage.setItem(key,JSON.stringify([...earned]))}catch{}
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
  if($('planAtlas'))$('planAtlas').textContent='Карта · '+t.percent+'%   /   '+(s.paid?'Младший разработчик':'Повышение · '+t.story+' из '+t.total);
}
async function award(auto=false){
  if(auto&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  try{
    await window.iskraFloors.load(window.iskraFloorFiles.award);
    if(auto&&$('victory').hidden)return;
    window.iskraAward(window.iskraInteriorKit.T,auto);
  }catch(e){console.warn('Награда',e)}
}
window.iskraLife={found:id=>earned.has(id),
  resetEpisodes(){for(const k of ['iskra.echo.1','iskra.link.1'])try{localStorage.removeItem(k)}catch{}},
  attach(h){api=h},snack:()=>api?.snack(),pace:dt=>api?.pace(dt)??1,
  returnOffice:()=>api?.returnOffice(),energy,refresh,award};
window.iskraMilestone=milestone;
// A modal owns the keyboard even when it opens above a phone or the route planner.
for(const type of ['keydown','keyup'])window.addEventListener(type,e=>{
  const dlg=[...document.querySelectorAll('#atlas[open],#market[open],#prize[open],#kadr[open]')].at(-1);
  if(!dlg)return;
  if(e.code==='Escape'&&type==='keydown'&&dlg.id!=='kadr'){e.preventDefault();dlg.querySelector('[data-close]').click()}
  e.stopImmediatePropagation();
},true);

// The labels and destinations share one catalogue with the completion calculation.
const sites={
  office:[174,74,'17  Офис','deskBtn'],pay:[174,157,'05  T-Pay','tpayMap'],
  split:[174,210,'04  Долями','dolyameMap'],lunch:[174,263,'03  Столовая','goEat0'],
  sport:[174,316,'02  Спорт','gymMoscow'],hall:[174,369,'01  Лобби','lobbyBtn'],
  garage:[174,444,'−2  Паркинг','driftMap'],park:[435,334,'Зимний сад','gardenMap'],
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
const steps=['Запустить игру','Вернуть свет','Подарок для Коли','Подарок для Веры','Подарок в «Полюс»','Вызвать машину','Улететь в Петербург','Ответить Павлу','Теннис с Павлом','Сыграть с командой','Зажечь камин','Записать открытку','Вызвать такси','Улететь в Москву','Вернуться к команде','Включить открытку'];
function progress(s){
  const pos=phases.indexOf(s.phase);
  const story=pos>0?pos+4:Math.min(4,s.desk||0);
  const record=k=>{try{return Number(localStorage.getItem(k))||0}catch{return 0}};
  const awards=record('iskra.airport.awards');
  const old={duty:record('iskra.duty.v1')>0,feature:record('iskra.snow.release.1')===6,
    training:record('iskra.mentor.lessons.v1')===3,vinyl:record('iskra.lobby.turntable.1')===1,
    drive:record('iskra.car.best')>0,bags:awards&5,plane:awards&10};
  const done=id=>!!(s.history[id]||earned.has(id)||old[id]);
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
  const d=dialog('market','Т-Шоп');
  function render(note=''){
    const s=api.state();
    d.innerHTML='<header><h2>Т-Шоп</h2><button data-close aria-label="Закрыть">×</button></header>'+
      '<small>Баланс</small><strong>'+rub(s.money)+'</strong><p>'+Math.ceil(s.energy)+'% бодрости · '+energy()+'</p>'+
      gear.map(([id,cost,title,hint,path])=>{
        const have=s.items.includes(id),low=s.money<cost;
        return '<article><svg viewBox="0 0 60 60"><path d="'+path+'"/></svg><div><h3>'+title+'</h3><p>'+hint+'</p>'+
          (have&&id==='laptop'?'<button data-remote>Открыть дежурство</button>':'<button data-buy="'+id+'" '+(have||low?'disabled':'')+'>'+(have?'Куплено':low?'Не хватает '+rub(cost-s.money):'Купить за '+rub(cost))+'</button>')+'</div></article>'
      }).join('')+'<p role="status">'+(note||'За первое прохождение новых игр и фотоквеста начисляется по 150 ₽. '+(s.paid?'Премия за повышение уже на счёте.':'За повышение получишь ещё 1 000 ₽.')+'')+'</p>';
  }
  d.addEventListener('click',e=>{
    if(e.target.closest('[data-remote]')){d.close();fromAtlas?.close();api.navigate('remote');return}
    const item=gear.find(g=>g[0]===e.target.dataset.buy);
    if(item&&api.buy(item[0],item[1])){render(item[2]+' · покупка на '+rub(item[1])+' сохранена.');d.querySelector('[data-close]').focus({preventScroll:true})}
  });
  // Direct links run without a campaign wallet. Settle those prizes on the next shop visit.
  const credit=prizeIds.reduce((sum,id)=>sum+(earned.has(id)?api.reward(id):0),0);
  render(credit?'За пройденные задания начислено '+rub(credit)+'.':'');d.showModal();
}

// An axonometric section of the two offices. Each deck is a keyboard-accessible stop.
function chart(s,t,site,filter){
  const main=path[t.story];
  const here=s.north?({1:'pier',2:'table',5:'north'})[s.floor]:({1:'hall',17:'office'})[s.floor];
  let svg='<svg aria-hidden="true" viewBox="0 0 624 502" fill="none" stroke="#abd3ff" stroke-width="1">'+
    '<defs><pattern id="aGrid" width="70" height="32" patternUnits="userSpaceOnUse"><path fill="none" d="M0 16L35 0 70 16 35 32Z" opacity=".09"/></pattern></defs>'+
    '<path fill="url(#aGrid)" stroke="none" d="M0 0H624V502H0Z"/>'+
    '<path d="M12 375L148 437 563 247 612 270M519 497L308 400 612 262M325 496L598 372M434 114Q285 175 315 314T207 370" opacity=".33" stroke-dasharray="6 6" fill="none"/>';
  let pins='';
  for(const [id,[x,y,name]]of Object.entries(sites)){
    const selected=id===site,objective=id===main;
    const relevant=[...(filter==='all'||filter==='tasks'?tasks:[]),...(filter==='all'||filter==='secrets'?secrets:[])].filter(a=>a[1]===id);
    const n=relevant.filter(a=>!t.done(a[0])).length;
    const color=objective?'#ffdb68':selected?'#fff':n?'#a2dbff':'#8ba4c3';
    const scale=north(id)||id==='park'?.56:.88;
    svg+='<g transform="translate('+(x-103*scale)+' '+y+') scale('+scale+')" stroke="'+color+'" opacity="'+(selected||objective?'1':'.56')+'">'+
      '<path d="M-83 0L-13-32 81 10 11 42-83 0V7L11 49 81 17V10M11 42V49" fill="'+color+'" fill-opacity=".09"/>'+
      '<path fill="none" opacity=".5" d="M-55-12L39 30M-29-24L65 18M-45 17L25-15M-7 34L63 2M-83 0V-16L-13-48 81-6V10M-13-48V-32"/>'+
      '<path d="M-13-29L9-19-9-11-31-21Z" fill="'+color+'" fill-opacity=".48"/>'+
      (id==='park'?'<path d="M-54-16L-44-35-34-16Z M18 14l9-24 10 24Z" fill="#87b8ef"/>':'')+
      (id===here?'<path d="M-2 2l-11 13 11-4 11 4Z" fill="white" stroke="white"/>':'')+'</g>';
    pins+='<button data-site="'+id+'" aria-pressed="'+selected+'" style="left:'+100*x/624+'%;top:'+100*y/502+'%;color:'+color+'">'+(objective?'◆ ':n?'◇ ':'')+name+(n?'<em>'+n+'</em>':relevant.length?' ✓':'')+'</button>';
  }
  return svg+'<g stroke="none" font-size="14" font-weight="600" letter-spacing="2" fill="#bed1ea"><text x="55" y="23">МОСКВА</text><text x="378" y="23">ПЕТЕРБУРГ</text></g></svg>'+pins;
}
function atlas(){
  const s=api.state(),t=progress(s),d=dialog('atlas','Карта событий');
  let site=path[t.story]||'office',filter='all';
  const main=s.goal?.[0]||steps[t.story]||'Смена завершена';
  d.innerHTML='<header><div><small>Прохождение</small><h2>'+t.percent+'%</h2></div><div class="aTitle"><small>'+(s.paid?'Младший разработчик':'Стажёр · до повышения')+'</small><h3>'+(s.paid?'Поздравление состоялось':'Покажи открытку обеих команд в полночь')+'</h3></div><button data-shop>Т-Шоп · '+rub(s.money)+'</button><button data-close aria-label="Закрыть карту">×</button></header>'+
    '<nav><button data-filter="all">Все события</button><button data-filter="story">◆ Сюжет '+t.story+'/'+t.total+'</button><button data-filter="tasks">◇ Побочные '+t.extra+'/'+tasks.length+'</button><button data-filter="secrets">✧ Находки '+t.found+'/'+secrets.length+'</button></nav>'+
    '<div class="aBody"><div class="aMap"></div><section></section></div>';
  const list=d.querySelector('section');
  function show(){
    for(const el of d.querySelectorAll('[data-filter]'))el.setAttribute('aria-pressed',el.dataset.filter===filter);
    d.querySelector('.aMap').innerHTML=chart(s,t,site,filter);
    const route=(id,label,loc=site)=>{
      const locked=id==='clubDoor'&&!window.club25?.unlocked()||id!=='story'&&(s.playing&&(north(loc)!==s.north||id==='incidentMap'&&!['roof','home'].includes(s.phase))||$('chooser')&&!$('chooser').hidden&&($(id)?.disabled||$(id)?.hidden));
      if((id==='globe'||id==='turbo')&&s.playing)return '<small>Из главного меню · смена сохранится</small>';
      return '<button data-go="'+id+'" data-at="'+loc+'" '+(locked?'disabled':'')+'>'+(locked?(s.playing&&north(loc)!==s.north?'После перелёта':'Откроется позже'):label+' →')+'</button>';
    };
    let html='';
    if(filter==='all'||filter==='story'){
      html+='<article class="aLead"><small>'+(t.story===t.total?'Готово':'◆ Сюжет · обязательно')+'</small><h3>'+main+'</h3><p>'+(s.goal?.[1]||'Подготовь праздник в Москве, запиши открытку в Петербурге и вернись к команде.')+'</p>'+
        (t.story===t.total?'<button data-award>Посмотреть награду →</button>':route('story',s.playing?'К цели':'Продолжить смену'))+'</article>';
    }
    if(filter==='story'){
      html+=steps.map((step,i)=>'<button data-stage="'+path[i]+'" class="aStep '+(i===t.story?'aActive':'')+'">'+(i<t.story?'✓ ':i===t.story?'◆ ':'◇ ')+step+'</button>').join('');
    }else{
      const events=filter==='all'?[...tasks,...secrets].filter(a=>a[1]===site):filter==='tasks'?tasks:secrets;
      const [,,name,dest]=sites[site];
      if(filter==='all')html+='<article><small>'+(north(site)?'Петербург':'Москва')+'</small><h3>'+name+'</h3>'+route(dest,'Перейти')+'</article>';
      if(filter==='all'&&site==='office'){
        for(const [id,title,hint] of [['link','Сквозной созвон','Верни снежок в Петербург через экран переговорной.'],['echo','Вторая Искра','Поднимись к часам и сыграй вместе со своим отражением.']]){
          html+='<article class="'+(earned.has(id)?'aDone':'')+'"><small>'+(earned.has(id)?'✓ На открытке':'Дополнительная история')+'</small><h3>'+title+'</h3><p>'+hint+'</p>'+route(id+'Start','Начать')+'</article>';
        }
      }
      html+=events.map(([id,loc,title,hint,go])=>'<article class="'+(t.done(id)?'aDone':'')+'"><small>'+(t.done(id)?'✓ Выполнено':secrets.some(a=>a[0]===id)?'✧ Находка':'◇ По желанию')+' · '+sites[loc][2]+'</small><h3>'+title+'</h3><p>'+hint+'</p>'+
        (go||filter!=='all'?route(go||sites[loc][3],'Перейти',loc):'')+'</article>').join('');
    }
    if(t.percent===100)html='<article class="aLead"><h3>Все искры собраны</h3><p>Обе команды на связи. В городе больше нет белых пятен.</p></article>'+html;
    list.innerHTML=html;list.scrollTop=0;
  }
  d.addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if(!btn)return;
    const b=btn.dataset;
    if(b.site||b.stage){site=b.site||b.stage;filter='all';show();d.querySelector('[data-site="'+site+'"]').focus({preventScroll:true})}
    if(b.filter){filter=b.filter;show()}
    if(b.go){d.close();api.navigate(b.go,north(b.at))}
    if('shop'in b){shop(d);$('market').addEventListener('close',()=>{d.querySelector('[data-shop]').textContent='Т-Шоп · '+rub(api.state().money)},{once:true})}
    if('award'in b)award();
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
#handset #phoneRow #appShop i{background:linear-gradient(140deg,#ffe985,#fea72b);color:#322400}
#handset #phoneRow button{font-size:clamp(9px,3.35cqw,13px)}
#inside{background:linear-gradient(105deg,#131c2b9c,#0d13256b);backdrop-filter:blur(13px);border:0;border-left:1px solid #efeff355;box-shadow:none;border-radius:0}
#inside #eStrange{margin-left:auto;position:absolute;right:9px;top:3px;min-height:28px;height:29px;min-width:40px;width:40px;font-size:15px;padding:0;justify-content:center;letter-spacing:1px;color:#ffddaa;z-index:2;border:none}
#floorReply.sfCabin button:last-child,#inside #eStrange{animation:strange 4.7s infinite}
@keyframes strange{0%,30%,34%,74%,100%{opacity:.55}32%,55%,75%{opacity:1}72%{opacity:.22}}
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
#atlas .aMap button{position:absolute;transform:translateY(-50%);white-space:nowrap;font-size:clamp(11px,2.7cqw,20px);padding:4px 0;letter-spacing:-.035em;text-shadow:0 2px 6px #000}
#atlas .aMap button{background:linear-gradient(90deg,transparent,#0b172b80 85%,transparent)}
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
 #atlas header [data-shop]{display:none}
 #atlas header small{font-size:9px}
 #atlas nav{justify-content:space-between;gap:6px;overflow-x:auto;scrollbar-width:none;margin:5px 0 8px}
 #atlas nav button{font-size:clamp(10px,2.88vw,13px);padding-inline:1px}
 #atlas .aBody{grid-template-columns:1fr;grid-template-rows:auto 1fr;gap:0}
 #atlas .aMap{width:min(95%,52vh);margin-right:5%}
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
 #atlas .aMap button{font-size:clamp(9px,2.9cqw,14px);min-height:18px}
}
@media(prefers-reduced-motion:reduce){#inside #eStrange,#floorReply.sfCabin button:last-child{animation:none}}
`;document.head.append(css);
})();
