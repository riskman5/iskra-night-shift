/* Standalone practice cabinets for annex floors. No access to orders or wallets. */
(() => {
'use strict';
const titles={4:'Ровный счёт',5:'Пульс касс'};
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
  const dark=g.createLinearGradient(0,0,0,c.height);
  dark.addColorStop(0,glow);dark.addColorStop(1,'#182032');
  g.fillStyle='#0c1525';g.fillRect(0,0,640,450);
  g.globalAlpha=.16;g.fillStyle=dark;g.fillRect(0,0,640,450);
  g.globalAlpha=1;
  for(let i=0;i<100;i++){
    g.fillStyle=i%4?'#ffffff49':glow;
    g.fillRect(i*7919%640,i*277%450,i%4+1,i%4+1);
  }
  g.strokeStyle=glow;g.lineWidth=7;g.shadowBlur=12;g.shadowColor=glow;
  if(floor===4){
    for(let i=0;i<4;i++){
      const angle=Math.PI*i/2;
      g.beginPath();g.arc(320,170,100,angle+.07,angle+Math.PI/2-.07);g.lineWidth=44;g.stroke();
    }
  }else{
    g.beginPath();
    for(let i=0;i<=120;i++)g.lineTo(20+i*5,170+110*Math.sin(i/6)*Math.sin(i*Math.PI/120));
    g.stroke();
    for(const n of [180,320,460]){
      g.beginPath();g.arc(n,170,31,0,2*Math.PI);g.fillStyle='#10162a';g.fill();g.stroke();
    }
  }
  g.fillStyle='#ffffff';g.font='600 59px Onest, sans-serif';g.textAlign='center';g.fillText('ИГРАТЬ',320,391);
  plane(x,1.497,z+.41,1.243,.873,c);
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
}
function open(floor,leave){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dlg=document.createElement('dialog');
  dlg.id='fairArcade';dlg.dataset.floor=floor;
  dlg.setAttribute('aria-labelledby','faTitle');
  dlg.innerHTML=`
    <div class="faWrap">
      <section>
        <small>${floor===4?'Долями':'T-Pay'}　 / 　ИГРА</small>
        <h2 id="faTitle">${titles[floor]}</h2>
        <p id="faText"></p>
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
  function finish(msg,retry){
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
    let selected=-1,moves=0,finished=false;
    const chips=[],sums=[];
    board.className='faSplit';board.replaceChildren();actions.replaceChildren();
    text.textContent='Собери четыре пары по '+target+' ₽. Выбери две суммы, чтобы поменять их местами.';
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
    function refresh(){
      let correct=0;
      chips.forEach((chip,n)=>{
        chip.textContent=numbers[n]+' ₽';
        chip.setAttribute('aria-pressed',String(n===selected));
      });
      sums.forEach((sum,i)=>{
        const value=numbers[i*2]+numbers[i*2+1],ok=value===target;
        sum.textContent=(ok?'✓ ':'')+value+' ₽';
        sum.parentElement.classList.toggle('faBalanced',ok);
        if(ok)correct++;
      });
      status.textContent='Собрано '+correct+' / 4　·　Ходов '+moves;
      if(correct===4){
        finished=true;chips.forEach(btn=>btn.disabled=true);
        window.iskraMilestone?.('split');
        finish((moves===3?'За три хода! ':'Всё сошлось! ')+(target*4).toLocaleString('ru-RU')+' ₽ поровну на четыре даты.',split);
      }
    }
    function select(n){
      if(finished)return;
      if(n===selected)selected=-1;
      else if(selected<0||Math.floor(n/2)===Math.floor(selected/2))selected=n;
      else{
        [numbers[n],numbers[selected]]=[numbers[selected],numbers[n]];
        moves++;selected=-1;
      }
      refresh();
    }
    shortcuts=code=>{
      const key=Number(code.match(/^(?:Digit|Numpad)([1-8])$/)?.[1]);
      if(!key)return false;
      chips[key-1].click();return true;
    };
    refresh();chips[0].focus({preventScroll:true});
  }
  function pulse(){
    const goal=12,count=16,delay=reduced?1280:880,lead=reduced?680:1490,windowMs=reduced?490:252;
    let hits=0,chain=0,best=0,index=0,elapsed=0,prev=0,frame=0,mode='intro',notice='';
    text.textContent='Поймай 12 из 16 платежей. Нажми на дорожку или клавишу 1–3, когда кольцо загорится.';
    board.className='faPulse';board.replaceChildren();
    const lanes=[0,1,2].map(n=>{
      const lane=button(board,'',()=>tap(n));lane.setAttribute('aria-label','Касса '+(n+1));
      lane.innerHTML='<i></i><b>'+(n+1)+'</b><span></span>';
      return lane;
    });
    const notes=Array.from({length:count},(_,i)=>({
      time:lead+i*delay,lane:Math.floor(Math.random()*3)
    }));
    function score(){
      const message='Поймано '+hits+' / '+count+'　·　'+(notice||('Серия '+chain));
      if(message!==status.textContent)status.textContent=message;
    }
    function draw(){
      for(const [i,lane] of lanes.entries()){
        const next=notes.slice(index).find(n=>n.lane===i);
        const delta=next?next.time-elapsed:Infinity;
        const ring=lane.firstElementChild,lit=Math.abs(delta)<=windowMs;
        lane.classList.toggle('faLit',lit);
        ring.hidden=delta>lead||reduced;
        if(!ring.hidden)ring.style.top=(78-73*delta/lead)+'%';
        lane.lastElementChild.textContent=lit?'Жми':mode==='intro'?'':reduced&&delta<=lead?'Скоро':'';
      }
      score();
    }
    function check(){
      if(index<count){draw();return}
      mode='done';
      lanes.forEach(btn=>{btn.disabled=true;btn.firstElementChild.hidden=true;btn.classList.remove('faLit');btn.lastElementChild.textContent=''});
      status.textContent=hits+' из 16　·　Лучшая серия '+best;
      if(hits>=goal)window.iskraMilestone?.('pulse');
      finish(hits>=goal?'Ярмарка справилась с очередью!':'До цели не хватило '+(goal-hits)+'. Попробуй ещё раз.',pulse);
    }
    function tap(n){
      if(mode!=='play')return;
      const note=notes[index];
      if(Math.abs(note.time-elapsed)>windowMs)return;
      index++;
      if(note.lane===n){hits++;chain++;best=Math.max(best,chain);notice=''}
      else{chain=0;notice='Другая касса'}
      check();
    }
    function tick(now){
      if(mode!=='play')return;
      if(prev)elapsed+=Math.min(90,now-prev);
      prev=now;
      if(elapsed>notes[index].time+windowMs){index++;chain=0;notice='Пропуск'}
      check();
      if(mode==='play')frame=requestAnimationFrame(tick);
    }
    function begin(){
      if(mode==='play')return;
      mode='play';prev=0;
      controls([['Пауза',freeze]]);
      frame=requestAnimationFrame(tick);
    }
    function freeze(){
      if(mode!=='play')return;
      mode='paused';stop();controls([['Продолжить',begin]]);
    }
    stop=()=>cancelAnimationFrame(frame);
    pause=freeze;
    shortcuts=code=>{
      if(code==='KeyP'){mode==='play'?freeze():begin();return true}
      const key=Number(code.match(/^(?:Digit|Numpad)([1-3])$/)?.[1]);
      if(!key)return false;
      tap(key-1);return true;
    };
    draw();controls([['Начать',begin]]);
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
