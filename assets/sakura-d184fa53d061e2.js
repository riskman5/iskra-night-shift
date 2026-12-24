// Two unmarked cans. The three-dimensional room stays still between moves.
window.iskraSakura=({root,touch,best,draw,win,done})=>{
  const panel=document.createElement('section');
  panel.className='gWater';panel.setAttribute('aria-label','Оранжерея «Сакура»');
  panel.innerHTML=`<style>
#liminal[data-water] > :is(header,footer,.lExit,.lStick,.lGuide){display:none}
#liminal .gWater{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:space-between;
  padding:var(--top) max(7px,env(safe-area-inset-left),env(safe-area-inset-right)) max(9px,env(safe-area-inset-bottom),3vh);
  background:linear-gradient(#04191eef,transparent 29%,transparent 52%,#06151ccc);
  font:560 clamp(13px,1.42vw,18px)/1.3 Onest,Arial,sans-serif}
#liminal .gWater button{border-radius:12px;background:#25434a;color:#f7fffb;text-shadow:none;font-weight:670}
#liminal .gWater button:disabled{opacity:.49;cursor:default}
#liminal .gWater button:enabled:is(:active,:hover){background:#38616a;color:white}
#liminal .gTitle{width:min(100%,32em);display:flex;align-items:center;justify-content:space-between;padding:0 .5em}
#liminal .gTitle span{color:#ffbcd2;font-weight:750;letter-spacing:.08em;font-size:.88em}
#liminal .gTitle strong{display:block;font-size:1.26em}
#liminal .gTitle button{font-size:22px;background:#0e252bd9;border-radius:50%}
#liminal .gTools{width:min(100%,32em);background:#0a2026f5;border:1px solid #90dad64a;padding:.55em;border-radius:18px;
  font-variant-numeric:tabular-nums;text-shadow:none;box-shadow:0 4px 22px #030d1144}
#liminal .gTools p{font-size:.91em;color:#dcfff7;display:flex;justify-content:space-between;margin:0 .35em}
#liminal .gTools em{font-style:normal;color:#ffcfdb}
#liminal .gCan{display:grid;align-items:stretch;grid-template-columns:1fr 1.2fr 1.64fr 1.03fr;gap:.36em;margin-top:.5em}
#liminal .gCan b{display:grid;align-content:center;justify-items:center;border-radius:11px;color:#ccfffb;
  background:linear-gradient(to top,#117975 var(--level,0%),#0e2d33 0);border:1px solid #71dcd48c}
#liminal .gCan button{font-size:.91em}
#liminal .gCan button:first-of-type:enabled,#liminal .gWater .gBack{background:#ffdc54;color:#181e23}
#liminal .gCan button:nth-of-type(2):enabled{background:#94edd5;color:#082a28}
#liminal .gWater .gBack{width:100%;margin-top:.5em}
@media(max-height:380px){
 #liminal .gWater{padding-top:3px;padding-bottom:max(5px,env(safe-area-inset-bottom));font-size:13px}
 #liminal .gTools{padding:.35em}
 #liminal .gCan{margin-top:.27em}
}
</style>
<div class="gTitle"><div><span>ОРАНЖЕРЕЯ · САКУРА</span><strong>Отмерь 4 л для полива</strong></div>
<button aria-label="В офис">×</button></div>
<div class="gTools"><p role="status"><span></span><em></em></p>
<button class="gBack" hidden>В офис${touch?'':' · E'}</button></div>`;
  const q=s=>panel.querySelector(s),back=q('.gBack'),capacity=[5,3],level=[0,0],rows=[],buttons=[];
  let moves=0,finished=false;
  function move(i,action){
    if(finished)return;
    const j=1-i;
    if(action===0)level[i]=capacity[i];
    else if(action===2)level[i]=0;
    else{
      const amount=Math.min(level[i],capacity[j]-level[j]);
      level[i]-=amount;level[j]+=amount;
    }
    moves++;
    render();
  }
  for(const [i,size] of capacity.entries()){
    const row=document.createElement('div');
    row.className='gCan';row.setAttribute('role','group');row.setAttribute('aria-label','Лейка '+size+' л');
    row.innerHTML='<b></b>';
    const labels=['Набрать','В '+capacity[1-i]+' л '+(i?'↑':'↓'),'Слить'];
    for(const [action,label] of labels.entries()){
      const button=document.createElement('button');
      button.textContent=(touch?'':(buttons.length+1)+' · ')+label;
      button.onclick=()=>move(i,action);
      buttons.push(button);row.append(button);
    }
    rows.push(row);q('.gTools').append(row);
  }
  function render(){
    let hint=best?'Рекорд · '+best:'Переливай до края';
    finished=level[0]===4;
    if(finished){
      const result=win(moves);
      best=result.best;
      q('.gTitle strong').textContent='4 л · Сакура расцвела!';
      hint=result.saved?'Рекорд · '+best:'До выхода с этажа';
      for(const row of rows)row.hidden=true;
      back.hidden=false;back.focus({preventScroll:true});
      draw(best);
    }else{
      for(const [i,row] of rows.entries()){
        const amount=level[i],meter=row.firstChild;
        meter.textContent=amount+' / '+capacity[i]+' л';
        meter.style.setProperty('--level',100*amount/capacity[i]+'%');
        buttons[3*i].disabled=amount===capacity[i];
        buttons[3*i+1].disabled=!amount||level[1-i]===capacity[1-i];
        buttons[3*i+2].disabled=!amount;
      }
      // Keep keyboard events inside the dialog when a full or empty
      // can disables the focused action. Otherwise the lift gets them.
      if(!panel.contains(document.activeElement)||document.activeElement.disabled)
        buttons.find(b=>!b.disabled).focus({preventScroll:true});
      if(moves>=8)hint='Оставь 2 л в малой лейке';
    }
    q('p span').textContent='Ходы · '+moves;
    q('p em').textContent=hint;
  }
  q('.gTitle button').onclick=back.onclick=done;
  root.dataset.water='';root.append(panel);
  render();draw();
  return {
    key(e){
      if(e.altKey||e.ctrlKey||e.metaKey||e.code==='Tab')return;
      e.stopImmediatePropagation();
      if(!e.repeat&&e.target.tagName==='BUTTON'&&['Enter','NumpadEnter','Space'].includes(e.code))return;
      e.preventDefault();
      if(e.repeat)return;
      if(e.code==='Escape'||finished&&e.code==='KeyE')done();
      else if(!finished&&/^(Digit|Numpad)[1-6]$/.test(e.code))buttons[Number(e.code.slice(-1))-1].click();
    },
    back:done,resize(){draw(finished?best:0)},
    dispose(){panel.remove();delete root.dataset.water}
  };
};
