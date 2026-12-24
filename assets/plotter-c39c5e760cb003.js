// One stroke, from one odd vertex to the other. The path is the entire undo stack.
window.iskraPlotter=({root,touch,mail,printed,finish,done,resize})=>{
  const panel=document.createElement('section');
  panel.className='plotter';panel.setAttribute('aria-label','Плоттер');
  panel.innerHTML=`<style>
#liminal[data-phase=plot] > :is(header,footer,.lExit,.lStick,.lGuide){display:none}
#liminal .plotter{position:absolute;inset:0;display:grid;place-items:center;background:#031225a6;
  padding:max(6px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-left),env(safe-area-inset-right)) max(6px,env(safe-area-inset-bottom));
  font:520 clamp(14px,min(1.35vw,2.6vh),17px)/1.24 Onest,Arial,sans-serif;text-shadow:none}
#liminal .plPanel{background:linear-gradient(145deg,#203e59,#0a1c32);box-shadow:0 15px 55px #04112099;
  display:grid;gap:.54em;width:min(100%,28em,calc(119vh - 235px));border:1px solid #beddf951;padding:.85em;border-radius:1.3em}
#liminal .plTop,#liminal .plRow{display:flex;gap:6px;align-items:center;justify-content:space-between}
#liminal .plTop b{display:block;color:#9aede3;font-size:.8em;letter-spacing:.12em}
#liminal .plTop strong{font-size:1.35em}
#liminal .plotter button{color:white;font-weight:700;background:#37516d;border-radius:12px}
#liminal .plotter button:disabled{opacity:.48;cursor:default}
#liminal .plotter button:hover:not(:disabled){box-shadow:inset 0 0 0 2px #fff9}
#liminal .plTop button{font-size:23px;background:#10263e;border-radius:50%}
#liminal .plSheet{position:relative;width:100%;aspect-ratio:300/248;border-radius:12px;overflow:hidden;
  box-shadow:inset 0 0 0 1px #c9eff747;background-color:#103454;
  background-image:linear-gradient(#8de5eb12 1px,transparent 1px),linear-gradient(90deg,#8de5eb12 1px,transparent 1px);
  background-size:5% 6.05%}
#liminal .plSheet svg{display:block;width:100%;height:auto;fill:none;stroke:#9ec6db;stroke-width:2;stroke-dasharray:4 4;stroke-linecap:round}
#liminal .plSheet .ink{stroke:#ffdb61;stroke-width:5;stroke-dasharray:none}
#liminal .plSheet button{position:absolute;transform:translate(-50%,-50%);border-radius:50%;font-size:1.26em;
  background:#194368;border:2px solid #caf1ff;width:16%;min-width:44px;aspect-ratio:1}
#liminal .plSheet button:last-child{border-color:#ffda55;color:#ffda55}
#liminal .plSheet button[aria-current=true]{background:#80f9dd;color:#092742;border-color:#d6fff2;box-shadow:0 0 16px #4cffef93}
#liminal .plStatus{font-size:.94em;padding:.22em 0;color:#a7f7eb;min-height:2em}
#liminal .plStatus b{white-space:nowrap;color:#ffdf75;font-variant-numeric:tabular-nums}
#liminal .plActions button{flex:1}
#liminal .plActions .plDone{background:#ffda46;color:#162333}
#liminal .plPaper{overflow:hidden;border-radius:12px}
#liminal .plPaper canvas{width:100%;height:auto;cursor:auto}
@media(prefers-reduced-motion:no-preference){
 @keyframes plPrint{from{transform:translateY(-100%)}}
 #liminal .plPaper canvas{animation:plPrint .55s ease-out}
}
@media(max-height:510px){
 #liminal .plotter{font-size:13px}
 #liminal .plPanel{padding:.6em;gap:.36em;width:min(100%,320px,calc(120vh - 212px))}
}
@media(max-height:430px) and (min-width:490px){
 #liminal .plPanel{grid-template-columns:min(53%,calc(117vh - 35px)) 1fr;width:min(100%,610px);align-items:center;column-gap:.9em}
 #liminal .plSheet,#liminal .plPaper{grid-row:1/5;grid-column:1}
 #liminal .plActions button{font-size:12px}
}
</style>
<div class="plPanel">
 <div class="plTop"><div><b>ПЛОТТЕР · 17</b><strong></strong></div><button aria-label="В офис">×</button></div>
 <p></p>
 <div class="plSheet"><svg aria-hidden="true" viewBox="0 0 300 248"></svg></div>
 <div class="plPaper" hidden><canvas width="768" height="432" aria-label="Новогодняя открытка с лисёнком"></canvas></div>
 <div class="plRow plStatus" role="status"><span></span><b></b></div>
 <div class="plRow plActions">
  <button class="plUndo">Назад${touch?'':' · ⌫'}</button>
  <button class="plAgain">Сначала${touch?'':' · R'}</button>
  <button class="plDone" hidden>В офис${touch?'':' · E'}</button>
 </div>
</div>`;
  const q=s=>panel.querySelector(s);
  const sheet=q('.plSheet'),paper=q('.plPaper'),note=q('.plStatus span'),score=q('.plStatus b');
  const undo=q('.plUndo'),again=q('.plAgain'),leave=q('.plDone');
  const points=[null,[150,28],[32,101],[268,101],[150,160],[32,220],[268,220]];
  const lines=[12,13,23,24,34,45,46,25,36,56];
  const code=(a,b)=>a<b?a*10+b:b*10+a;
  const path=[5],used=new Set();
  const dots=points.map((pos,i)=>{
    if(!pos)return;
    const button=document.createElement('button');
    button.textContent=i;button.style.left=pos[0]/3+'%';button.style.top=pos[1]*100/248+'%';
    button.onclick=()=>step(i);
    sheet.append(button);return button;
  });
  const strokes=lines.map(n=>{
    const line=document.createElementNS('http://www.w3.org/2000/svg','path');
    line.setAttribute('d','M'+points[Math.floor(n/10)]+'L'+points[n%10]);
    q('svg').append(line);return line;
  });
  function render(){
    const here=path.at(-1);
    lines.forEach((n,i)=>strokes[i].classList.toggle('ink',used.has(n)));
    for(let i=1;i<dots.length;i++)dots[i].setAttribute('aria-current',String(i===here));
    undo.disabled=!used.size;score.textContent=used.size+' / '+lines.length;
    const stuck=!lines.some(n=>!used.has(n)&&(Math.floor(n/10)===here||n%10===here));
    note.textContent=stuck?'Тупик. Отмени ход.':used.size?'Сейчас на точке '+here:
      printed?'Открытка уже на плоттере':touch?'Коснись следующей точки':'Выбери точку · 1–6';
  }
  function step(to){
    if(sheet.hidden)return;
    const edge=code(path.at(-1),to);
    if(!lines.includes(edge)){note.textContent='Выбери соседнюю точку.';return}
    if(used.has(edge)){note.textContent='Эта линия уже есть.';return}
    used.add(edge);path.push(to);render();
    dots[to].focus({preventScroll:true});
    if(used.size!==lines.length)return;
    const saved=finish();printed=true;
    sheet.hidden=undo.hidden=true;paper.hidden=leave.hidden=false;
    mail(q('canvas').getContext('2d'),true);
    q('strong').textContent='Открытка готова!';
    q('p').textContent='Лисёнок ждёт тебя на плоттере в четвёртом проходе.';
    note.textContent=saved?'Открытка сохранена':'Без сохранения';
    leave.focus({preventScroll:true});
  }
  function back(){
    if(!used.size||sheet.hidden)return;
    const last=path.pop();used.delete(code(path.at(-1),last));render();
    dots[path.at(-1)].focus({preventScroll:true});
  }
  function begin(){
    path.length=1;used.clear();
    sheet.hidden=undo.hidden=false;paper.hidden=leave.hidden=true;
    q('strong').textContent='Одной линией';
    q('p').textContent='Нарисуй конверт от 5 до 6. Пройди каждую линию один раз.';
    render();dots[5].focus({preventScroll:true});
  }
  undo.onclick=back;again.onclick=begin;leave.onclick=q('.plTop button').onclick=done;
  root.dataset.phase='plot';root.append(panel);begin();
  return {
    key(e){
      if(e.altKey||e.ctrlKey||e.metaKey||e.code==='Tab')return;
      e.stopImmediatePropagation();
      if(!e.repeat&&e.target.tagName==='BUTTON'&&['Enter','NumpadEnter','Space'].includes(e.code))return;
      e.preventDefault();
      if(e.repeat)return;
      const digit=/^(?:Digit|Numpad)([1-6])$/.exec(e.code);
      if(digit)step(Number(digit[1]));
      else if(e.code==='Backspace')back();
      else if(e.code==='KeyR')begin();
      else if(e.code==='Escape'||sheet.hidden&&e.code==='KeyE')done();
    },
    resize,back:done,dispose(){panel.remove()}
  };
};
