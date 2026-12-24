// Two channels on the same receiver. Redraw the scope only after a move.
window.iskraTelecast=({root,touch,reduce,neva,best,finish,done,resize})=>{
  const panel=document.createElement('section');
  panel.className='telecast';panel.setAttribute('aria-label','Телемост');
  panel.innerHTML=`<style>
#liminal[data-cast] > :is(header,footer,.lExit,.lStick,.lGuide){display:none}
#liminal .telecast{position:absolute;inset:0;display:grid;place-items:center;background:#041125a8;
  padding:var(--top) max(10px,env(safe-area-inset-left),env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom));
  font:550 clamp(14px,1.45vw,18px)/1.25 Onest,Arial,sans-serif;text-shadow:none}
#liminal .tcPanel{width:min(100%,32em);padding:.85em;background:linear-gradient(130deg,#213858,#0b172d);
  border-radius:1.2em;border:1px solid #86b0cc80;box-shadow:0 14px 45px #040e21aa}
#liminal .tcTop,#liminal .tcStatus{display:flex;align-items:center;justify-content:space-between;gap:5px}
#liminal .tcTop small{display:block;color:#80ecdf;font-weight:720;letter-spacing:.12em;font-size:.78em}
#liminal .tcTop strong{font-size:1.24em}
#liminal .telecast button{border-radius:12px;font-weight:730;color:#fff;background:#324867}
#liminal .telecast button:hover{background:#446080}
#liminal .tcTop button{font-size:23px;border-radius:50%;background:#0917299c}
#liminal .tcPanel canvas{width:100%;height:auto;aspect-ratio:2;cursor:auto;border-radius:.65em;margin:.66em 0;
  box-shadow:0 0 0 1px #ced9ff33}
#liminal .tcStatus{font-size:.91em;color:#9ff9ec;font-variant-numeric:tabular-nums}
#liminal .tcStatus b{color:white}
#liminal .tcPanel p{margin:.66em auto 0;text-align:center;color:#fff2bd;min-height:1.25em}
#liminal .tcKeys,#liminal .tcKeys div{display:grid;grid-template-columns:1fr 1fr;gap:.4em}
#liminal .tcKeys{gap:1.1em;margin-top:.66em}
#liminal .tcKeys b{grid-column:span 2;text-align:center;font-size:.85em}
#liminal .tcKeys button{display:grid;place-items:center;color:#ffdf4b}
#liminal .tcKeys button:disabled{opacity:.38}
#liminal .tcKeys svg{width:26px;height:26px;stroke:currentColor;fill:none;stroke-width:2.3;stroke-linecap:round;stroke-linejoin:round}
#liminal .telecast .tcReturn{margin-top:.75em;width:100%;background:#ffda33;color:#141d2c}
@media(max-height:490px){
 #liminal .telecast{font-size:13px;padding-block:max(4px,env(safe-area-inset-top)) max(4px,env(safe-area-inset-bottom))}
 #liminal .tcPanel{padding:.5em}
 #liminal .tcPanel canvas{margin:.36em auto;width:min(100%,calc(200vh - 444px))}
 #liminal .tcKeys,#liminal .tcPanel p{margin-top:.32em}
}
</style>
<div class="tcPanel">
 <div class="tcTop"><div><small>ТЕЛЕМОСТ · 17</small><strong>Москва → Петербург</strong></div>
 <button aria-label="В офис">×</button></div>
 <canvas width="960" height="480" role="img"></canvas>
 <div class="tcStatus" role="status"><span></span><b></b></div>
 <p>Совмести жёлтую волну с пунктиром</p>
 <div class="tcKeys">
  <div><b>Сдвиг</b><button aria-label="Левее">←</button><button aria-label="Правее">→</button></div>
  <div><b>Высота</b><button aria-label="Ниже">↓</button><button aria-label="Выше">↑</button></div>
 </div>
 <button class="tcReturn" hidden>В офис${touch?'':' · E'}</button>
</div>`;
  const q=s=>panel.querySelector(s),canvas=q('canvas'),g=canvas.getContext('2d');
  const buttons=Array.from(panel.querySelectorAll('.tcKeys button'));
  const arrows=['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'];
  let channel=0,moves=0,delta,height,goal,frame=0;
  function begin(){
    // Always five moves from a match, with a different phase and gain.
    delta=Math.random()<.5?-3:3;
    goal=channel?(Math.random()<.5?4:2):3;
    height=goal===2||goal===3&&Math.random()<.5?goal+2:goal-2;
    draw();
  }
  function draw(){
    const aqua='#79ffed',gold='#ffdd32';
    g.save();g.scale(2,2);
    const bg=g.createLinearGradient(0,0,0,240);
    bg.addColorStop(0,'#091328');bg.addColorStop(1,'#0c2940');g.fillStyle=bg;g.fillRect(0,0,480,240);
    for(let i=0;i<480;i+=20){
      g.fillStyle=i%80?'#264158':'#314d63';
      g.fillRect(i,0,1,240);g.fillRect(0,i,480,1);
    }
    g.fillStyle='#7596a8';g.fillRect(0,120,480,1);
    function wave(shift,level,color,dots){
      g.beginPath();
      for(let x=0;x<=480;x++){
        const a=(x/240-shift/12)*Math.PI*2;
        const v=channel?.74*Math.sin(a-.83)+.26*Math.sin(3*a):Math.sin(a);
        g.lineTo(x,120-level*20*v);
      }
      g.strokeStyle=color;g.lineWidth=dots?5:4;g.lineCap='round';
      g.setLineDash(dots?[4,10]:[]);g.stroke();
    }
    wave(0,goal,aqua,true);wave(delta,height,gold,false);
    g.restore();
    const dx=Math.abs(delta),dy=Math.abs(height-goal);
    const direction=delta===0?'совпал':delta>0?'левее':'правее';
    const gain=height===goal?'совпала':height>goal?'ниже':'выше';
    canvas.setAttribute('aria-label','Сдвиг — '+direction+'. Высота — '+gain+'.');
    q('.tcStatus span').textContent='Канал '+(channel+1)+'/2 · '+(100-10*(dx+dy))+'%';
    q('.tcStatus b').textContent='Ходы · '+moves;
    q('.tcKeys div:first-child b').textContent=dx?'Сдвиг':'Сдвиг ✓';
    q('.tcKeys div:last-child b').textContent=dy?'Высота':'Высота ✓';
    buttons[2].disabled=height===1;buttons[3].disabled=height===5;
    if(!panel.contains(document.activeElement)||document.activeElement.disabled)
      buttons[height===1?3:2].focus({preventScroll:true});
    if(moves>=14)q('p').textContent=dx?'Сдвинь волну '+direction:'Сделай волну '+gain;
  }
  function tune(i){
    if(channel===2||buttons[i].disabled)return;
    moves++;
    if(i<2){
      delta+=i===0?-1:1;
      if(Math.abs(delta)>6)delta-=12*Math.sign(delta);
    }else height+=i===2?-1:1;
    if(delta!==0||height!==goal){draw();return}
    if(++channel===1){
      q('p').textContent='Есть сигнал! Совмести вторую волну';
      begin();return;
    }
    const result=finish(moves);
    q('.tcTop strong').textContent='Петербург на связи!';
    q('.tcStatus span').textContent=result.saved?'Рекорд · '+result.best:'До выхода с этажа';
    q('.tcStatus b').textContent='Ходы · '+moves;
    q('p').textContent='На экране в офисе теперь вид на Неву';
    q('.tcKeys').hidden=true;
    q('.tcReturn').hidden=false;q('.tcReturn').focus({preventScroll:true});
    canvas.setAttribute('aria-label','Разведённый мост над Невой');
    const start=performance.now();
    function show(now){
      const t=reduce?1:Math.max(0,Math.min(1,(now-start)/1900));
      neva(g,t*t*(3-2*t));
      if(t<1)frame=requestAnimationFrame(show);
    }
    show(start);
  }
  buttons.forEach((b,i)=>{
    b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path transform="rotate('+[180,0,90,270][i]+' 12 12)" d="M4 12H20M13 5L20 12L13 19"/></svg>';
    b.onclick=()=>tune(i);
  });
  q('.tcTop button').onclick=q('.tcReturn').onclick=done;
  root.dataset.cast='';root.append(panel);buttons[0].focus({preventScroll:true});
  if(best)q('.tcTop small').textContent='ТЕЛЕМОСТ · РЕКОРД '+best;
  begin();
  return {
    key(e){
      if(e.altKey||e.ctrlKey||e.metaKey||e.code==='Tab')return;
      e.stopImmediatePropagation();
      if(!e.repeat&&e.target.tagName==='BUTTON'&&['Enter','NumpadEnter','Space'].includes(e.code))return;
      e.preventDefault();
      if(e.repeat)return;
      const i=arrows.indexOf(e.code);
      if(e.code==='Escape'||channel===2&&e.code==='KeyE')done();
      else if(i>=0)tune(i);
    },
    resize,back:done,
    dispose(){cancelAnimationFrame(frame);panel.remove();delete root.dataset.cast}
  };
};
