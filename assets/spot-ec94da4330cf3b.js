// Camera 17. The two views are rendered from the same T-Space desk.
window.iskraSpot=({root,touch,reduce,draw,chime,best,win,done})=>{
  const panel=document.createElement('section');
  panel.className='spot';
  panel.setAttribute('aria-label','Что изменилось?');
  panel.innerHTML=`<style>
#liminal[data-spot] > :is(header,footer,.lGuide,.lStick,.lExit){display:none}
#liminal[data-spot]::after{opacity:0}
#liminal .spot{position:absolute;inset:0;font-size:clamp(14px,1.55vw,19px);font-weight:600;
  background:linear-gradient(#06101fd6,transparent 24%,transparent 58%,#070e1be8)}
#liminal .spotTop,#liminal .spotRow{display:flex;align-items:center;gap:8px}
#liminal .spotTop{position:absolute;top:var(--top);left:var(--edge);right:var(--edge)}
#liminal .spotTop b{display:flex;align-items:center;gap:7px;font-size:.92em;letter-spacing:.04em}
#liminal .spotTop b:before{content:"";width:8px;height:8px;background:#ffdc40;border-radius:50%}
#liminal .spotTop span{margin-left:auto;font-size:.92em}
#liminal .spotClose{font-size:26px;border-radius:50%;background:#07111e77}
#liminal .spotBottom{position:absolute;bottom:var(--foot);left:var(--edge);right:var(--edge);text-align:center}
#liminal .spotBottom p{margin:0 auto 11px;font-size:1.12em;line-height:1.2;font-weight:670}
#liminal .spotRow{justify-content:center;margin:auto;max-width:31em}
#liminal .spotRow button{flex:1;max-width:14em;background:#132436ed;border:1px solid #99afcb8f;
  border-radius:13px;min-height:48px;padding:5px;line-height:1.1}
#liminal .spotRow .spotNext{background:#ffda3d;color:#151b25;text-shadow:none;border-color:transparent}
#liminal .spotRow button:hover{filter:brightness(1.08)}
#liminal .spotBottom p.good{color:#bfffe1}
#liminal .spotBottom p.wrong{color:#ffe797}
#liminal .spotMask{position:absolute;inset:0;background:#091526;opacity:0;pointer-events:none}
@media(max-height:420px){
 #liminal .spotTop{top:max(2px,env(safe-area-inset-top))}
 #liminal .spotBottom{bottom:max(7px,env(safe-area-inset-bottom))}
 #liminal .spotRow button{min-height:44px}
 #liminal .spotBottom p{margin-bottom:5px;font-size:1em}
}
</style>
<div class="spotMask"></div>
<div class="spotTop"><b>Камера 17</b><span></span>
<button class="spotClose" aria-label="К рабочим местам">×</button></div>
<div class="spotBottom">
<p role="status"></p>
<div class="spotRow"><button class="spotCompare">Было</button><button class="spotNext"></button></div>
<div class="spotRow" hidden><button>Монитор</button><button>Кресло</button><button>Стакан</button></div>
</div>`;
  const get=selector=>panel.querySelector(selector),message=get('p'),progress=get('.spotTop span');
  const [actions,answers]=panel.querySelectorAll('.spotRow'),[compare,next]=actions.children;
  const buttons=[...answers.children],mask=get('.spotMask');
  const labels=['Сменился экран','Кресло повернулось','Стакан переставили'];
  const pick=n=>Math.floor(Math.random()*n);
  let round=0,correct=0,change=-1,before,after,shown,stage;
  function display(objects){
    if(objects!==shown){
      shown=objects;draw(shown,round);
    }
  }
  function prompt(text,label,style=''){
    message.className=style;message.textContent=text;
    progress.textContent='Кадр '+(round+1)+'/3 · Верно '+correct;
    actions.hidden=!label;answers.hidden=!!label;
    compare.hidden=stage!=='answer';
    compare.textContent=touch?'Было':'Было · B';
    if(label)next.textContent=label+(touch?'':' · ↵');
    root.focus({preventScroll:true});
  }
  function start(){
    stage='study';
    const variant=pick(change<0?3:2);
    // Draw from the other two objects after the first round.
    if(change>=0&&variant>=change)change=variant+1;
    else change=variant;
    before=[pick(3),pick(3),pick(2)];after=before.slice();
    const count=change===2?2:3;
    after[change]=(before[change]+1+pick(count-1))%count;
    display(before);
    prompt(round?'Запомни обстановку':'Запомни экран, кресло и стакан',
      round?'Запомнил':'Запомнил'+(best?' · Рекорд '+best+'/3':''));
  }
  function proceed(){
    if(stage==='study'){
      stage='choose';
      display(after);
      if(!reduce)mask.animate([{opacity:1,offset:0},{opacity:1,offset:.65},{opacity:0}],380);
      prompt('Что изменилось?');
    }else if(stage==='answer'){
      if(round<2){round++;start()}
      else{
        stage='result';
        best=win(correct);
        progress.textContent='Рекорд '+best+'/3';
        message.className=correct===3?'good':'';
        message.textContent=correct===3?'3 из 3! На столе твой золотой кубок.':
          'Верно '+correct+' из 3. '+(best===3?'Кубок остаётся на столе.':'За 3 из 3 получишь кубок.');
        compare.hidden=false;compare.textContent=touch?'В офис':'В офис · Esc';
        next.textContent=touch?'Ещё раз':'Ещё раз · ↵';
        display(null);
        root.focus({preventScroll:true});
      }
    }else if(stage==='result'){correct=round=0;change=-1;start()}
  }
  function answer(index){
    if(stage!=='choose')return;
    stage='answer';
    const right=index===change;
    if(right)correct++;
    chime(right?2:0);
    prompt((right?'Верно! ':'Нет. ')+labels[change],round===2?'Итог':'Дальше',right?'good':'wrong');
  }
  function flip(){
    if(stage==='result')return done();
    if(stage!=='answer')return;
    display(shown===after?before:after);
    compare.textContent=(shown===after?'Было':'Стало')+(touch?'':' · B');
  }
  buttons.forEach((button,i)=>{
    if(!touch)button.textContent=(i+1)+' · '+button.textContent;
    button.onclick=()=>answer(i);
  });
  next.onclick=proceed;compare.onclick=flip;get('.spotClose').onclick=()=>done();
  root.dataset.spot='';root.append(panel);start();
  return {
    key(e){
      if(e.ctrlKey||e.metaKey||e.altKey||e.code==='Tab')return;
      e.stopImmediatePropagation();
      const code=e.code;
      if(!e.repeat&&e.target.tagName==='BUTTON'&&['Space','Enter','NumpadEnter'].includes(code))return;
      e.preventDefault();
      if(e.repeat)return;
      if(code==='Escape')done();
      else if(code==='KeyB'&&stage==='answer')flip();
      else if(['Space','Enter','NumpadEnter'].includes(code))proceed();
      else if(/^(Digit|Numpad)[123]$/.test(code))answer(Number(code.slice(-1))-1);
    },
    back:done,resize(){draw(shown,round)},
    dispose(){delete root.dataset.spot;panel.remove()}
  };
};
