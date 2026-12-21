/* Standalone practice cabinets for annex floors. No access to orders or wallets. */
(() => {
'use strict';
const titles={4:'Ровный счёт',5:'Пульс касс'};
// Records are local to this browser and independent of both campaigns.
const records={};
function bestScore(floor,score=0){
  const key='iskra.arcade.'+(floor===4?'split':'pulse')+'.1';
  const better=(a,b)=>a>0&&(!b||(floor===4?a<b:a>b));
  let saved=0;
  try{saved=Number(localStorage.getItem(key))}catch{}
  if(!Number.isSafeInteger(saved)||(floor===4?saved<3:saved<1||saved>16))saved=0;
  if(better(saved,records[floor]))records[floor]=saved;
  if(better(score,records[floor])){
    records[floor]=score;
    try{localStorage.setItem(key,String(score))}catch{}
  }
  return records[floor]||0;
}
function movesLabel(n){
  const suffix={one:'ход',few:'хода',many:'ходов'};
  return n+' '+suffix[new Intl.PluralRules('ru').select(n)];
}
function paintMarquee(g,floor,record){
  const pair=floor===4,ink='#101229',neon=pair?'#dcc0ff':'#76ffdb',gold='#ffdf69';
  const tile=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const star=(x,y,s,c)=>{tile(x-s,y-3*s,2*s,6*s,c);tile(x-3*s,y-s,6*s,2*s,c)};
  g.save();
  const sky=g.createLinearGradient(0,0,0,325);
  sky.addColorStop(0,ink);sky.addColorStop(.68,pair?'#7546a9':'#137586');sky.addColorStop(1,pair?'#fa96bb':'#ffc780');
  tile(0,0,640,450,sky);
  for(let i=0;i<44;i++)tile(i*137%640,i*i*73%239,5,5,'#ffffff8a');
  for(let i=0;i<16;i++){
    const x=i*40,y=175+i*47%105;
    tile(x,y,36,330-y,pair?'#472e70':'#184257');
    tile(x,y,36,5,neon);
    for(let j=0;j<4;j++)tile(x+6+16*(j%2),y+14+18*(j>>1),8,9,(i+j)%3?'#ffffff65':gold);
    tile(x-18,256+i*29%64,44,80,ink);
  }
  star(66,78,6,neon);star(391,48,4,gold);star(585,144,5,neon);
  g.shadowColor=neon;g.shadowBlur=14;
  if(pair){
    for(let i=0;i<4;i++){
      const x=422+58*(i%2),y=78+58*(i>>1);
      tile(x,y,48,48,i===2?gold:neon);
      tile(x+9,y+9,30,30,i===2?'#f68e41':'#8151ce');
    }
  }else{
    for(let i=0;i<3;i++){
      const x=379+74*i,y=i===1?116:171;
      tile(x,y,56,236-y,i===1?gold:neon);
      tile(x+9,y+9,38,227-y,i===1?'#e98b39':'#175c72');
    }
    star(481,79,8,gold);
  }
  g.shadowBlur=0;
  // Искра в прыжке. На четвёртом этаже тянется к плитке, на пятом прыгает выше касс.
  const sprite=[
    '             yy     yy',
    '              yy     yy',
    '              yyy    yy',
    '               yy wwwyy',
    '           wwwwwwwwwwwww',
    '            wpppwwwwwwwww',
    '             ssswwwwwbbww',
    '                wwwwwoowwwww',
    '      rrrr      wwwpppwwwwwo',
    '    rrrrrrrrr  ssswwwwwwwww',
    '  rr       rrrrrsssswwwwos',
    '          rr  rrrrrrrsss',
    '   ww   rr  wwrrrrrrr',
    '   www  wwwwwwwwwwss',
    '    swwwwwwwwwwwwwws',
    '      wwwwwwwwwwwwws',
    '      wwwwwwwwwwwws',
    '     wwwssssssssss',
    '    wws ss',
    '   oo  ss',
    '   oo oo'
  ];
  const palette={w:'#fffdf3',s:'#c4cdf3',o:ink,p:'#ffa1ab',r:'#ff334e',y:gold,b:'#292344'};
  const pixel=(x,y,w,h,c)=>tile(85+x*11,(pair?53:28)+y*11,w*11,h*11,c);
  for(let pass=0;pass<2;pass++){
    const block=(x,y,w,h,c)=>pass?pixel(x,y,w,h,palette[c]):pixel(x-.5,y-.5,w+1,h+1,ink);
    sprite.forEach((row,y)=>{
      for(let x=0;x<row.length;x++)if(row[x]!==' ')block(x,y,1,1,row[x]);
    });
    block(17,15,4,2,'s');block(20,15,2,2,'o');
    const y=pair?13:18;
    if(!pair)block(17,17,3,2,'w');
    block(18,y,6,2,'w');block(23,y,2,2,'o');
  }
  pixel(21.3,6.3,.55,.55,'#fff');
  tile(0,325,640,125,ink);tile(0,319,640,6,neon);
  g.font='900 79px Onest, sans-serif';g.textAlign='center';g.fillStyle='#fff';
  g.shadowColor=pair?'#b46bff':'#20dfcc';g.shadowBlur=14;
  if(!record)g.fillText('ИГРАТЬ',320,413,570);
  else{
    // Keep the score to the left of Iskra's horns in both camera poses.
    g.textAlign='left';g.font='900 72px Onest, sans-serif';
    g.fillText(pair?movesLabel(record).toUpperCase():record+' / 16',121,393,326);
    g.fillStyle=gold;g.beginPath();
    for(let i=0;i<10;i++){
      const radius=i%2?20:42,angle=i*Math.PI/5;
      g.lineTo(63+Math.sin(angle)*radius,372-Math.cos(angle)*radius);
    }
    g.fill();
  }
  g.restore();
}
function cabinet(a,floor){
  const {T,rounded,box,cyl,ball,shadow,plane,sign}=a;
  const x=5.34,z=-7.88,ink=0x171b26,steel=0x495062;
  const glow=floor===4?'#d7baff':'#ffdf67',body=floor===4?0x68498a:0x27463e;
  const bright=new T.MeshBasicMaterial({color:glow});
  shadow(x,.005,z+.15,1.27,1.11,.75);
  rounded(x,.0855,z+.055,1.61,.171,.857,ink,.05);
  rounded(x,1.087,z,1.48,2.035,.662,body,.094);
  rounded(x,1.483,z+.316,1.389,1.06,.17,ink,.074);
  for(const s of [-1,1]){
    rounded(x+.766*s,1.152,z+.023,.095,2.182,.789,steel,.04);
    box(x+.767*s,1.173,z+.424,.019,2.063,.014,bright);
    for(let i=0;i<5;i++)box(x+.49*s,.49+.046*i,z+.336,.24,.022,.026,ink);
  }
  rounded(x,2.115,z+.202,1.534,.289,.55,ink,.045);
  sign(x,2.11,z+.486,1.337,.21,titles[floor],glow,'transparent',0);
  const c=document.createElement('canvas');
  c.width=640;c.height=450;
  const g=c.getContext('2d');
  let record=bestScore(floor);
  paintMarquee(g,floor,record);
  const screen=plane(x,1.497,z+.41,1.243,.873,c);
  rounded(x,.855,z+.439,1.601,.166,.49,ink,.049);
  box(x,.861,z+.69,1.504,.022,.018,bright);
  for(const s of [-1,1]){
    const u=x+s*.39;
    cyl(u,.944,z+.47,.082,.084,.025,steel);
    cyl(u,1.005,z+.47,.022,.022,.101,steel);
    ball(u,1.077,z+.47,.076,.076,.076,0xce424e);
    for(let j=0;j<2;j++)cyl(u+s*(.155+.12*j),.955,z+.53-j*.07,.049,.054,.04,j?0xe07832:bright);
  }
  rounded(x,.486,z+.365,.282,.294,.083,ink);
  box(x,.54,z+.409,.131,.031,.013,bright);
  ball(x,.446,z+.414,.03,.03,.01,0xef643a);
  return ()=>{
    const best=bestScore(floor);
    if(best===record)return;
    record=best;
    paintMarquee(g,floor,best);
    screen.material.map.needsUpdate=true;
  };
}
function open(floor,leave,sound){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dlg=document.createElement('dialog');
  dlg.id='fairArcade';dlg.dataset.floor=floor;
  dlg.setAttribute('aria-labelledby','faTitle');
  dlg.innerHTML=`
    <div class="faWrap">
      <section>
        <small>${floor===4?'Долями':'T-Pay'}<span id="faRecord"></span></small>
        <h2 id="faTitle">${titles[floor]}</h2>
        <p id="faText"></p>
        <div id="faMeter" aria-hidden="true" hidden></div>
        <strong id="faStatus" role="status"></strong>
      </section>
      <div id="faBoard"></div>
      <div id="faActions"></div>
      <button id="faExit" aria-label="Закрыть игру">×</button>
    </div>`;
  const el=id=>dlg.querySelector('#fa'+id);
  const board=el('Board'),status=el('Status'),text=el('Text'),actions=el('Actions');
  let shortcuts=()=>{},stop=()=>{},pause=()=>{};
  function button(parent,title,fn){
    const btn=document.createElement('button');
    btn.type='button';btn.textContent=title;btn.onclick=fn;
    parent.append(btn);
    return btn;
  }
  function controls(items){
    actions.replaceChildren();
    for(const [label,action] of items)button(actions,label,action);
    actions.firstChild.focus({preventScroll:true});
  }
  function record(score){
    const value=bestScore(floor,score);
    const result=value&&floor===4?movesLabel(value):value+' из 16';
    el('Record').textContent=value?' / Рекорд · '+result:' / Игра';
  }
  record();
  function finish(msg,retry,score){
    record(score);
    stop();shortcuts=pause=()=>{};
    text.textContent=msg;
    board.classList.add('faDone');
    controls([['Ещё раз',retry],['К автомату',close]]);
  }
  function close(){
    if(!dlg.open)return;
    stop();
    document.removeEventListener('visibilitychange',hide);
    window.removeEventListener('blur',hide);
    window.removeEventListener('keydown',key,true);
    dlg.close();dlg.remove();leave();
  }
  function hide(){pause()}
  function key(e){
    if(e.ctrlKey||e.altKey||e.metaKey||e.code==='Tab')return;
    e.stopImmediatePropagation();
    if(e.repeat){e.preventDefault();return}
    if(e.code==='Escape'){e.preventDefault();close();return}
    if(shortcuts(e.code))e.preventDefault();
  }
  function split(){
    const target=[400,500,600,700][Math.floor(Math.random()*4)];
    // Start with four balanced pairs and rotate their second halves.
    // Every arrangement is solvable in at most three exchanges.
    const side=[.10,.15,.20,.25,.30,.35,.40,.45].map(n=>Math.round(target*n));
    const pick=()=>side.splice(Math.floor(Math.random()*side.length),1)[0];
    const shares=[pick(),pick(),pick(),pick()];
    const numbers=shares.flatMap((n,i)=>{
      const pair=[n,target-shares[(i+1)%4]];
      return Math.random()<.5?pair:pair.reverse();
    });
    let selected=-1,finished=false,suggested=[];
    const history=[];
    const chips=[],sums=[];
    board.className='faSplit';board.replaceChildren();actions.replaceChildren();
    text.textContent='Меняй суммы местами. Собери 4 пары по '+target+' ₽. Справишься за три хода?';
    for(let i=0;i<4;i++){
      const group=document.createElement('div'),sum=document.createElement('b');
      sums.push(sum);group.append(sum);board.append(group);
      for(let j=0;j<2;j++){
        const n=i*2+j;
        const chip=button(group,'',()=>select(n));
        chip.dataset.key=n+1;
        chips.push(chip);
      }
    }
    function swap(a,b){
      [numbers[a],numbers[b]]=[numbers[b],numbers[a]];
    }
    function hint(){
      // Each share has exactly one complement. Fix one incomplete pair
      // without disturbing a pair the player has already solved.
      selected=-1;
      const a=sums.findIndex((_,i)=>numbers[2*i]+numbers[2*i+1]!==target)*2;
      suggested=[a+1,numbers.indexOf(target-numbers[a])];
      refresh();
    }
    function undo(){
      if(!history.length)return;
      selected=-1;suggested=[];
      swap(...history.pop());
      refresh();
    }
    controls([['Подсказка',hint],['Отменить ход',undo]]);
    function refresh(){
      const moves=history.length;
      actions.lastChild.disabled=!moves;
      let correct=0;
      chips.forEach((chip,n)=>{
        chip.classList.toggle('faSuggested',suggested.includes(n)&&n!==selected);
        const label=numbers[n]+' ₽';
        if(chip.textContent!==label)chip.textContent=label;
        chip.setAttribute('aria-pressed',String(n===selected));
      });
      sums.forEach((sum,i)=>{
        const value=numbers[i*2]+numbers[i*2+1],ok=value===target;
        sum.textContent=(ok?'✓ ':'')+value+' ₽';
        sum.parentElement.classList.toggle('faBalanced',ok);
        if(ok)correct++;
      });
      status.textContent='Собрано '+correct+' / 4　·　Ходов '+moves;
      if(suggested.length)status.textContent='Обменяй '+numbers[suggested[0]]+' и '+numbers[suggested[1]]+' ₽';
      if(correct===4){
        finished=true;chips.forEach(btn=>btn.disabled=true);
        sound('arcadeWin');window.iskraMilestone?.('split');
        finish((moves===3?'За три хода! ':'Всё сошлось! ')+(target*4).toLocaleString('ru-RU')+' ₽ поровну на четыре даты.',split,moves);
      }
    }
    function select(n){
      if(finished)return;
      if(!suggested.includes(n))suggested=[];
      if(n===selected)selected=-1;
      else if(selected<0||Math.floor(n/2)===Math.floor(selected/2))selected=n;
      else{
        suggested=[];history.push([n,selected]);swap(n,selected);
        if(numbers[n]+numbers[n^1]===target||numbers[selected]+numbers[selected^1]===target)sound('high');
        else sound('low');
        selected=-1;
      }
      refresh();
    }
    shortcuts=code=>{
      if(code==='Backspace'){undo();return true}
      if(code==='KeyH'){hint();return true}
      const key=Number(code.match(/^(?:Digit|Numpad)([1-8])$/)?.[1]);
      if(!key)return false;
      chips[key-1].click();return true;
    };
    refresh();chips[0].focus({preventScroll:true});
  }
  function pulse(){
    const goal=12,count=16,delay=reduced?1280:880,lead=reduced?680:1490,windowMs=reduced?490:252;
    let hits=0,chain=0,best=0,index=0,elapsed=0,prev=0,frame=0,mode='intro';
    text.textContent='Поймай 12 из 16 платежей. Загорится кольцо — жми на дорожку или цифру 1–3.';
    board.className='faPulse';board.replaceChildren();
    const meter=el('Meter');
    meter.hidden=false;
    meter.replaceChildren();
    const marks=Array.from({length:count},()=>{
      const mark=document.createElement('i');
      meter.append(mark);
      return mark;
    });
    const notes=Array.from({length:count},(_,i)=>({
      time:lead+i*delay,lane:Math.floor(Math.random()*3)
    }));
    const lanes=[0,1,2].map(n=>{
      // Judge the moment of contact. The click on release may come much
      // later, even during the next cue. Keep keyboard and AT activation.
      const lane=button(board,'',e=>{if(!e.detail||!window.PointerEvent)tap(n)});
      lane.addEventListener('pointerdown',e=>{
        if(e.button!==0)return;
        tap(n);
        // Don't move focus back from the retry button to a disabled lane.
        if(mode==='done')e.preventDefault();
      });
      lane.setAttribute('aria-label','Касса '+(n+1));
      lane.innerHTML='<i hidden></i><b>'+(n+1)+'</b><span></span>';
      const next=()=>notes.find((note,i)=>i>=index&&note.lane===n);
      return {lane,ring:lane.firstChild,label:lane.lastChild,next,cue:next()};
    });
    function score(notice){
      status.textContent='Поймано '+hits+' / '+count+'  ·  '+(notice||('Серия '+chain));
    }
    function draw(){
      for(const {lane,ring,label,cue} of lanes){
        const delta=cue?cue.time-elapsed:Infinity;
        const lit=mode==='play'&&Math.abs(delta)<=windowMs;
        const hidden=reduced||delta>lead||mode!=='play';
        lane.classList.toggle('faLit',lit);
        if(ring.hidden!==hidden)ring.hidden=hidden;
        if(!hidden)ring.style.transform='translateY('+(78-73*delta/lead).toFixed(2)+'%)';
        const hint=lit?'Жми':reduced&&mode==='play'&&delta<=lead?'Скоро':'';
        if(mode!=='done'&&label.textContent!==hint)label.textContent=hint;
      }
    }
    function settle(n){
      const note=notes[index++],hit=note.lane===n,track=lanes[note.lane];
      track.cue=track.next();
      // Hits advance towards the gold goal. Misses consume the remaining slots from the right.
      marks[hit?hits:count-index+hits].className=hit?'hit':'miss';
      if(hit){
        hits++;chain++;best=Math.max(best,chain);
        if(!reduced&&index<count)track.lane.querySelector('b').animate?.([
          {background:'#75f4e3',color:'#112331',boxShadow:'0 0 0 4px #75f4e3'},
          {background:'#143142',color:'#eceef8',boxShadow:'0 0 0 16px #75f4e300'}
        ],{duration:280,easing:'ease-out'});
        if(index<count||hits<goal)sound(['low','mid','high'][n]);
      }else chain=0;
      if(index<count){
        score(hit?'':n<0?'Пропуск':'Другая касса');
        return;
      }
      mode='done';
      lanes.forEach(({lane,label},i)=>{
        const threshold=goal+i*2,won=hits>=threshold;
        lane.disabled=true;
        lane.classList.toggle('faStar',won);
        lane.querySelector('b').textContent=won?'★':'☆';
        label.textContent=threshold+' / 16';
        lane.setAttribute('aria-label',(won?'Получена звезда за ':'Следующая цель — ')+label.textContent);
      });
      status.textContent=hits+' из 16  ·  Лучшая серия '+best;
      if(hits>=goal){window.iskraMilestone?.('pulse');sound('arcadeWin')}
      const message=hits===count?'Без промахов! Все кассы свободны.':hits>=goal?'Ярмарка справилась с очередью!':'До цели не хватило '+(goal-hits)+'. Попробуй ещё раз.';
      finish(message,pulse,hits);
    }
    function tap(n){
      if(mode!=='play'||Math.abs(notes[index].time-elapsed)>windowMs)return;
      settle(n);draw();
    }
    function tick(now){
      if(mode!=='play')return;
      if(prev)elapsed+=Math.min(90,now-prev);
      prev=now;
      if(elapsed>notes[index].time+windowMs)settle(-1);
      draw();
      if(mode==='play')frame=requestAnimationFrame(tick);
    }
    function begin(){
      if(mode!=='intro'&&mode!=='paused')return;
      mode='play';prev=0;score();
      controls([['Пауза',freeze]]);
      draw();frame=requestAnimationFrame(tick);
    }
    function freeze(){
      if(mode!=='play')return;
      mode='paused';stop();draw();score('Пауза');controls([['Продолжить',begin]]);
    }
    stop=()=>cancelAnimationFrame(frame);
    pause=freeze;
    shortcuts=code=>{
      if(code==='KeyP'){
        if(mode==='play')freeze();else if(mode==='paused')begin();
        return true;
      }
      const key=Number(code.match(/^(?:Digit|Numpad)([1-3])$/)?.[1]);
      if(!key)return false;
      tap(key-1);return true;
    };
    score();controls([['Начать',begin]]);
  }
  el('Exit').onclick=close;
  dlg.oncancel=e=>{e.preventDefault();close()};
  document.body.append(dlg);dlg.showModal();
  document.addEventListener('visibilitychange',hide);
  window.addEventListener('blur',hide);
  window.addEventListener('keydown',key,true);
  if(floor===4)split();else pulse();
}
window.iskraArcades={cabinet,open};
})();
