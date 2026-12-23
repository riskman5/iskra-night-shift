/* Долями · Авиапочта. Only loaded from the workshop. */
window.iskraAirMail=(()=>{
  'use strict';
  const desks=[
    {name:'Мира',x:416,y:213,air:0,pitch:20,power:5,reply:'Мира поймала письмо! «Сохраню эту звезду на память».'},
    {name:'Лев',x:524,y:156,air:-120,pitch:25,power:6,reply:'Лев поймал письмо! «Как раз успели до полуночи!»'},
    {name:'Ася',x:620,y:247,air:170,pitch:25,power:7,reply:'Ася получила последнее письмо!'}
  ];
  const rate=120,slot=28;
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
  // y increases downwards. Sample on a fixed clock and intersect the
  // leading fold with the receiving slot, even when a frame skips it.
  function flight(d,pitch,power){
    const a=pitch*Math.PI/180,speed=280+32*power;
    let x=92,y=238,vx=speed*Math.cos(a),vy=-speed*Math.sin(a);
    const points=[[x,y,-a]];
    for(let i=0;i<rate*3;i++){
      const wind=x>260&&x<413?d.air:0;
      vy+=(360-.21*vy+wind)/rate;
      vx-=.21*vx/rate;
      const dt=Math.min(1/rate,(d.x-x)/vx);
      x+=dt*vx;y+=dt*vy;
      points.push([x,y,Math.atan2(vy,vx)]);
      if(x>=d.x-.001||y>354||y<10)break;
    }
    const delta=y-d.y;
    return {points,delta,hit:x>=d.x-.001&&Math.abs(delta)<=slot};
  }

  // The workshop, windows, vents and trays are printed once per address.
  // Only the plane and the two paths change during a throw.
  function office(c,d){
    const g=c.getContext('2d'),pi=Math.PI;
    const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
    const dot=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()};
    function glow(x,y,r,color){
      const light=g.createRadialGradient(x,y,0,x,y,r);
      light.addColorStop(0,color);light.addColorStop(1,'#ffc77f00');
      rect(x-r,y-r,2*r,2*r,light);
    }
    function grad(y,h,...cols){
      const v=g.createLinearGradient(0,y,0,y+h);
      cols.forEach((col,i)=>v.addColorStop(i/(cols.length-1),col));return v;
    }
    g.save();g.scale(c.width/720,c.height/384);
    rect(0,0,720,384,grad(0,330,'#16233f','#565079','#cb7780','#f0ac78'));
    let seed=13;
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    glow(540,84,98,'#ffda8f40');dot(540,84,25,'#ffe4b3');
    for(let i=0;i<240;i++)dot(rnd()*720,rnd()*270,rnd()*1.6,'#fffcda80');
    for(let row=0;row<2;row++){
      for(let x=-4;x<720;){
        const w=22+Math.floor(rnd()*44),y=168+row*50+rnd()*86;
        rect(x,y,w,350-y,row?'#302f4c':'#544968');
        rect(x+4,y-4,w/2,5,'#403855');
        if(w%4===0)rect(x+9,y-31,2,31,'#403858');
        for(let j=0;j<w-6;j+=9)for(let k=0;y+k<310;k+=12){
          if(rnd()>.58)rect(x+j+4,y+k+6,4,5,rnd()>.6?'#ffd797af':'#b3d2dc68');
        }
        x+=w-1;
      }
    }
    rect(0,23,720,275,'#0a0d2535');
    for(let x=0;x<730;x+=144){
      rect(x-5,0,10,320,'#19192c');rect(x-4,0,2,320,'#66536b');
      g.beginPath();g.moveTo(x+6,30);g.lineTo(x+89,30);g.lineTo(x+6,158);
      g.fillStyle='#ffeadd0a';g.fill();
    }
    for(const y of [28,288,294])rect(0,y,720,5,'#14152a');
    rect(0,0,720,24,'#151627');rect(0,20,720,3,'#eeaf69');
    for(const x of [88,290,651]){
      rect(x-2,0,4,48,'#171527');glow(x,60,69,'#ffc6819c');
      dot(x,54,20,'#201e2d');rect(x-22,54,44,18,'#201e2d');
      rect(x-22,70,44,4,'#ffda8e');glow(x,75,42,'#ffbb626b');
    }
    // Back row of desks, warm task lights, notebooks, pots and screens.
    for(let j=0;j<5;j++){
      const x=j*149-9;
      rect(x,300,143,8,'#916651');rect(x,308,143,64,'#1d1a2a');
      rect(x+49,253,7,47,'#191726');rect(x+42,296,21,4,'#171a26');
      rect(x+17,241,69,47,'#171526');
      rect(x+21,245,61,38,grad(245,38,'#555477','#2d3b52'));
      for(let i=0;i<5;i++)rect(x+27,251+i*6,13+rnd()*28,2,'#9fcbd690');
      for(let k=0;k<5;k++){
        g.save();g.translate(x+110,287);g.rotate((k-2)*.46);
        g.beginPath();g.ellipse(0,-14,5,19,0,0,pi*2);
        g.fillStyle=['#376969','#224c51','#609080'][k%3];g.fill();g.restore();
      }
      rect(x+100,283,20,17,'#894d4a');rect(x+98,281,24,5,'#df9162');
    }
    rect(0,309,720,75,grad(309,75,'#211d30','#0d1121'));
    for(let j=-30;j<740;j+=60)rect(j,320,38,48,'#272134');
    if(d.air){
      const up=d.air<0,base=up?316:28;
      rect(260,base,153,12,'#0f1829');
      for(let i=263;i<410;i+=10)rect(i,base+3,5,6,'#76e5de');
      for(let i=0;i<3;i++){
        const x=282+i*55;
        g.save();g.translate(x,up?295:64);if(!up)g.scale(1,-1);
        g.strokeStyle='#95ffef';g.lineWidth=4;g.lineCap='round';
        g.beginPath();g.moveTo(0,3);g.lineTo(0,-26);
        g.moveTo(-9,-16);g.lineTo(0,-26);g.lineTo(9,-16);g.stroke();
        rect(-1,-220,2,178,'#7effe51b');g.restore();
      }
    }
    rect(0,353,720,31,'#281f31');rect(0,353,720,3,'#765262');
    for(const [x,y,w] of [[-8,287,121],[d.x-15,d.y+48,127]]){
      rect(x+8,y+10,w-14,384-y,'#1c1828');
      rect(x+9,y+10,6,384-y,'#725254');
      rect(x,y,w,13,'#925843');rect(x,y,w,4,'#ffcf8c');
      rect(x+14,y+17,w-30,2,'#d6865880');
    }
    for(let i=0;i<5;i++)rect(7+i%2*7,279-i*5,77,4,i%2?'#b69ac6':'#fae9cc');
    // A side opening, with the two bright edges exactly one slot apart.
    const {x,y}=d;
    glow(x,y,85,'#ffcf6d90');rect(x,y-slot,87,slot*2,'#1c182b');
    rect(x+80,y-slot,8,slot*2+6,'#ae6645');
    for(const top of [y-slot-8,y+slot]){
      rect(x-3,top,94,8,'#ffbf43');rect(x-3,top,94,3,'#fff4a0');
    }
    rect(x+8,y+36,74,12,'#9e6260');
    g.fillStyle='#fff2cf';g.textAlign='center';g.font='bold 29px Onest,sans-serif';
    g.fillText(d.name,x+42,y+10);
    g.restore();
  }

  function open(parent,finish,sound,reduced){
    const dlg=document.createElement('dialog');
    dlg.id='airMail';dlg.setAttribute('aria-labelledby','mailTitle');
    dlg.innerHTML=`
      <style>
        #airMail::backdrop{background:linear-gradient(135deg,#141123ec,#191429c9 53%,#0f0e1aee);backdrop-filter:blur(11px);-webkit-backdrop-filter:blur(11px)}
        #airMail[open]{inset:0;margin:auto;padding:max(9px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(9px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));box-sizing:border-box;
          width:min(100%,max(316px,(100vh - max(268px,42vh))*1.875 + 20px),830px);max-width:100%;height:fit-content;max-height:100%;background:none;border:none;box-shadow:none;overflow:auto;
          color:#fffbf2;--sun:#ffda73;--ice:#99f4dd;display:grid;grid-template-columns:minmax(0,1fr);gap:clamp(7px,1.45vh,16px);text-align:left;
          font:520 clamp(14px,2.15vh,19px)/1.2 Onest,system-ui,sans-serif;overscroll-behavior:contain}
        #airMail [hidden]{display:none}
        #airMail header,#airMail footer,#airMail .amPair,#airMail .amStats{display:flex;align-items:center;justify-content:space-between;gap:6px}
        #airMail header small{color:var(--sun);font-size:.85em;text-transform:uppercase;letter-spacing:.13em}
        #mailTitle{margin:3px 0 0;font:680 clamp(24px,min(6vw,5.2vh),44px)/1 Onest,sans-serif;letter-spacing:-.04em}
        #airMail button{display:grid;place-items:center;text-align:center;text-shadow:none;min-width:44px;min-height:44px;padding:0;border:1px solid #ffe7cf4d;background:#241f3288;
          border-radius:12px;color:inherit;font:inherit;cursor:pointer;touch-action:manipulation;transform:none;box-shadow:none}
        #airMail button:focus-visible,#airMail button:active{outline:2px solid white;outline-offset:1px}
        #airMail button:disabled{opacity:.43;cursor:default}
        #airMail #mailExit{border-radius:50%;font-size:24px}
        #airMail .amStats{color:#f4dfc2;font-size:.95em;font-variant-numeric:tabular-nums}
        #airMail canvas{display:block;position:static;inset:auto;width:100%;height:auto;margin:0 auto;
          border-radius:14px;touch-action:none;box-shadow:0 0 0 1px #fff2;cursor:crosshair}
        #airMail #mailNote{min-height:2.4em;font-size:1.05em;display:grid;align-content:center;margin:0;text-align:center;text-wrap:balance}
        #airMail[data-phase=landed] #mailNote{color:var(--ice)}
        #airMail .amPair{flex:1;max-width:228px;text-align:center}
        #airMail .amPair button{font-size:1.4em}
        #airMail .amPair span{min-width:42px;font-size:.93em;color:#f2ddca}
        #airMail .amPair b{display:block;color:white;font-size:1.32em;font-variant-numeric:tabular-nums}
        #airMail #mailLaunch{background:var(--sun);color:#201731;font-size:1.15em;min-height:48px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:14px}
        #airMail #mailLaunch small{font-size:.78em;font-weight:560;opacity:.74}
        @media(pointer:coarse){#airMail #mailLaunch small{display:none}}
        @media(max-height:420px) and (min-width:460px){
          #airMail[open]{width:min(100%,650px);grid-template-columns:minmax(0,1fr) minmax(150px,29%);gap:6px 10px;align-items:center}
          #airMail header{grid-column:1/-1}
          #airMail header small{display:none}
          #airMail .amStats,#airMail canvas,#airMail #mailNote{grid-column:1}
          #airMail canvas{max-width:min(100%,(100vh - 166px)*1.875)}
          #airMail footer{grid-column:2;grid-row:2/4;flex-direction:column;gap:10px;align-self:end}
          #airMail .amPair{width:100%}
          #airMail #mailLaunch{grid-column:2;grid-row:4}
          #airMail #mailLaunch small{display:none}
        }
      </style>
      <header><div><small>Долями　/　Мастерская</small><h2 id="mailTitle">Авиапочта</h2></div>
        <button id="mailExit" aria-label="Вернуться в мастерскую">×</button></header>
      <div class="amStats"><strong></strong><span></span></div>
      <canvas role="img" aria-label="Бумажный самолётик и лоток для писем"></canvas>
      <p id="mailNote" role="status"></p>
      <footer>
        <div class="amPair"><button aria-label="Уменьшить угол">−</button><span>Угол<b></b></span><button aria-label="Увеличить угол">+</button></div>
        <div class="amPair"><button aria-label="Слабее">−</button><span>Сила<b></b></span><button aria-label="Сильнее">+</button></div>
      </footer>
      <button id="mailLaunch"><span></span><small>Пробел</small></button>`;
    const q=s=>dlg.querySelector(s),pic=q('canvas'),g=pic.getContext('2d');
    const room=document.createElement('canvas'),scale=innerWidth<600?1:1.5;
    room.width=pic.width=720*scale;room.height=pic.height=384*scale;
    g.scale(scale,scale);
    const launch=q('#mailLaunch'),keys=[...dlg.querySelectorAll('footer button')];
    const key='iskra.airmail.1',record=key+'.best';
    // null means no saved entry, undefined means we could not check it.
    const read=k=>{try{return localStorage.getItem(k)}catch{return undefined}};
    function write(k,v){
      if(k===key&&!routeReadable)return;
      try{
        const raw=JSON.stringify(v);
        localStorage.setItem(k,raw);
        if(k===key)lastRead=raw;
      }catch{}
    }
    const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<1000000;
    function best(){
      const raw=read(record);
      if(raw===undefined)return;
      try{
        const n=JSON.parse(raw);
        return valid(n)&&n>=3?n:null;
      }catch{return null}
    }
    let stage=0,tries=0,lastRead=null,routeReadable=false;
    function restore(){
      const raw=read(key);
      routeReadable=raw!==undefined;
      if(!routeReadable||raw===lastRead)return false;
      try{
        const saved=raw===null?[0,0]:JSON.parse(raw);
        if(!Array.isArray(saved)||![0,1,2].includes(saved[0])||!valid(saved[1])||saved[1]<saved[0])return false;
        [stage,tries]=saved;
        lastRead=raw;
        return true;
      }catch{return false}
    }
    restore();
    let d,pitch,power,phase,previous,path,frame,drag;
    function draw(i=0){
      g.drawImage(room,0,0,720,384);
      function trace(points,end,color,dash){
        g.beginPath();
        for(let j=0;j<=end;j++)g.lineTo(points[j][0],points[j][1]);
        g.strokeStyle=color;g.lineWidth=4;g.lineCap='round';g.setLineDash(dash);g.stroke();g.setLineDash([]);
      }
      if(previous)trace(previous,previous.length-1,'#ffd7ca8a',[6,10]);
      const pts=path.points;
      if(phase==='aim')trace(pts,Math.floor(pts.length*.55),'#fff8cb',[1,13]);
      else trace(pts,i,phase==='landed'?'#98ffe5':'#fff9dbb0',[2,8]);
      const [x,y,theta]=pts[i];
      g.save();g.translate(x,y);g.rotate(theta);
      function fold(col,...coords){
        g.beginPath();g.moveTo(0,0);
        for(const [a,b] of coords)g.lineTo(a,b);
        g.fillStyle=col;g.fill();
      }
      g.shadowColor='#201127';g.shadowBlur=7;g.shadowOffsetY=4;
      fold('#fff6ce',[-74,-24],[-55,0],[-73,21]);
      g.shadowColor='transparent';
      fold('#ffca40',[-72,-22],[-50,-2]);
      fold('#b6552f',[-51,-2],[-56,18]);
      fold('#ffe584',[-73,21],[-46,3]);
      fold('#fff7c4',[-46,3],[-57,0]);
      g.restore();
      if(phase==='landed'){
        g.fillStyle='#99f4dd';g.beginPath();g.arc(d.x+41,d.y-66,24,0,Math.PI*2);g.fill();
        g.strokeStyle='#162637';g.lineWidth=6;g.beginPath();g.moveTo(d.x+30,d.y-67);
        g.lineTo(d.x+38,d.y-59);g.lineTo(d.x+52,d.y-74);g.stroke();
      }
    }
    function syncAim(){
      q('.amPair b').textContent=pitch+'°';q('.amPair:last-child b').textContent=power;
      const bounds=[pitch<=10,pitch>=45,power<=3,power>=9];
      keys.forEach((k,i)=>k.disabled=phase!=='aim'||bounds[i]);
    }
    function sync(note){
      const ready=phase==='aim',last=phase==='landed'&&stage===2;
      dlg.dataset.phase=phase;
      q('.amStats strong').textContent=(stage+1)+' / 3　'+d.name;
      const high=best();
      q('.amStats span').textContent='Броски · '+tries+(high?'　Рекорд · '+high:'');
      if(note)q('#mailNote').textContent=note;
      syncAim();
      launch.querySelector('span').textContent=ready?'Запустить':last?'Ещё раз':phase==='flying'?'В полёте…':'Следующее письмо';
      launch.setAttribute('aria-disabled',String(phase==='flying'));
    }
    function start(message){
      d=desks[stage];pitch=d.pitch;power=d.power;
      phase='aim';previous=null;path=flight(d,pitch,power);
      office(room,d);draw();
      const note=['Попади в жёлтый лоток. '+(navigator.maxTouchPoints?'Проведи по полю или нажимай − и +.':'Угол ↑ ↓, сила ← →.'),
        'Тёплый воздух поднимает самолётик. Лоток выше.',
        'Вентиляция тянет вниз. Бросай сильнее.'];
      sync(message||note[stage]);
    }
    // A throw and a next-letter click belong to their original desk.
    // Another tab can advance the route even while the plane is in flight.
    function refreshRoute(){
      if(!restore())return false;
      start('Авиапочту продолжили в другой вкладке.');
      return true;
    }
    let lastFire=-Infinity;
    function aim(a,p){
      if(phase!=='aim')return;
      a=clamp(a,10,45);p=clamp(p,3,9);
      // Several drag samples can fall in the same angle and power step.
      if(a===pitch&&p===power)return;
      pitch=a;power=p;lastFire=-Infinity;
      path=flight(d,pitch,power);syncAim();draw();
    }
    function land(){
      if(refreshRoute())return;
      tries++;phase=path.hit?'landed':'aim';
      if(path.hit){
        previous=null;
        draw(path.points.length-1);
        if(stage<2){
          write(key,[stage+1,tries]);
          sync(d.reply);
        }else{
          const high=best(),improved=high!==undefined&&(!high||tries<high);
          if(improved)write(record,tries);
          write(key,[0,0]);
          sync('Все три письма на месте! '+(tries===3?'Три из трёх с первой попытки.':improved?'Новый рекорд!':'Команда передаёт спасибо.'));
        }
        sound('arrival');
      }else{
        previous=path.points;draw();
        write(key,[stage,tries]);
        const low=path.delta>0;
        const hint=low?(pitch>=35||power<4?'Брось сильнее.':'Подними нос самолётика.'):
          (pitch<=15?'Убавь силу.':'Уменьши угол.');
        sync((low?'Ниже лотка. ':'Выше лотка. ')+hint);
      }
    }
    function fire(e){
      if(phase==='flying'||!dlg.open)return;
      // Without flight animation the launch control is instantly live
      // after a miss or a change of desk. Ignore the second tap unless
      // the player has actually adjusted the trajectory.
      if(phase==='aim'&&e.timeStamp-lastFire<190)return;
      lastFire=e.timeStamp;
      drag=null;
      if(refreshRoute())return;
      if(phase==='landed'){
        if(++stage===3){stage=0;tries=0}
        start();return;
      }
      phase='flying';sync('Письмо летит…');sound('slide');
      if(reduced)return land();
      const t=performance.now();
      function fly(now){
        const i=Math.max(0,Math.floor((now-t)*rate/1000));
        if(i>=path.points.length-1)return land();
        draw(i);frame=requestAnimationFrame(fly);
      }
      frame=requestAnimationFrame(fly);
    }
    function adjust(i){
      aim(pitch+[-5,5,0,0][i],power+[0,0,-1,1][i]);
    }
    function handle(e){
      if(e.altKey||e.ctrlKey||e.metaKey)return;
      const i=['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].indexOf(e.code);
      const enter=['Enter','NumpadEnter'].includes(e.code);
      if(i<0&&!enter&&e.code!=='Space'&&e.code!=='Escape')return;
      e.preventDefault();e.stopImmediatePropagation();
      if(i>=0)adjust(i);
      else if(!e.repeat){
        if(e.code==='Escape')close();
        else if(enter&&e.target.closest('button'))e.target.closest('button').click();
        else fire(e);
      }
    }
    function close(){
      if(!dlg.open)return;
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown',handle,true);
      dlg.close();dlg.remove();
      finish(phase==='landed'&&stage===2?'Все три письма доставлены':'');
    }
    // Dragging the folded nose is an alternative to the four large steppers.
    // Keep the browser from treating the next tap as a request to stop a fling.
    pic.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
    pic.onpointerdown=e=>{
      if(phase!=='aim'||drag||e.button!==0)return;
      pic.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,pitch,power};
    };
    pic.onpointermove=e=>{
      if(e.pointerId!==drag?.id)return;
      aim(drag.pitch+5*Math.round((drag.y-e.clientY)/15),drag.power+Math.round((e.clientX-drag.x)/20));
    };
    pic.onlostpointercapture=e=>{if(e.pointerId===drag?.id)drag=null};
    keys.forEach((k,i)=>k.onclick=()=>adjust(i));
    q('#mailExit').onclick=close;launch.onclick=fire;
    dlg.oncancel=e=>{e.preventDefault();close()};
    parent.ownerDocument.body.append(dlg);dlg.showModal();start();launch.focus({preventScroll:true});
    window.addEventListener('keydown',handle,true);
  }
  return {open};
})();
