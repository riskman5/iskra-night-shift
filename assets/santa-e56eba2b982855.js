// A note at each desk in the first aisle. Walking pauses on a real close-up.
window.iskraSanta=({root,touch,index,mask,saved,draw,give,done})=>{
  const names=['Маша','Никита','Павел'],items=['Термокружка','Мини-болид','Гантели'];
  const notes=[
    'Пока разбиралась с уведомлениями, какао опять остыло. А ведь дежурить до утра!',
    'Хочу поставить на столе целый автодром. Трасса уже есть. Кто выйдет на старт?',
    'В зал сегодня не успею. Вот бы сделать пару подходов прямо у стола.'
  ];
  const replies=[
    'Спасибо! Даже после ночного дежурства какао будет горячим.',
    'Вот это болид! Первый заезд от клавиатуры до мышки.',
    'Спасибо! Десять повторов до первой встречи точно успею.'
  ];
  const panel=document.createElement('section');
  panel.className='sDesk';panel.setAttribute('aria-label','Тайный Санта');
  panel.innerHTML=`<style>
#liminal[data-santa] > :is(header,footer,.lExit,.lStick,.lGuide){display:none}
#liminal .sDesk{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;
  justify-content:space-between;padding:var(--top) var(--edge) var(--foot);
  background:linear-gradient(#06101df7,#0b1928b8 17%,transparent 36%,transparent 61%,#071323cf 86%,#07111efc);
  font:550 clamp(15px,1.75vw,20px)/1.32 Onest,Arial,sans-serif}
#liminal .sNote{width:min(100%,31em);position:relative;padding-right:49px}
#liminal .sNote b{color:#ffdd45;font-size:.83em;font-weight:750;letter-spacing:.065em}
#liminal .sNote p{margin-top:4px;text-wrap:pretty}
#liminal .sDesk button{border-radius:12px;background:#172638ed;font-weight:680;display:grid;place-items:center}
#liminal .sNote button{position:absolute;top:0;right:0;border-radius:50%;font:400 26px/1 Arial}
#liminal .sSelect{display:flex;align-items:center;justify-content:center;gap:10px}
#liminal .sChoices{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:3px;
  background:#071729d9;border-radius:14px}
#liminal .sChoices button{font:500 24px/1 Arial;background:#304255}
#liminal .sChoices strong{min-width:8em;text-align:center;font-size:.95em}
#liminal .sSelect .sGive{padding:0 19px;min-height:50px;color:#111e31;text-shadow:none;background:#ffdb36}
#liminal .sFeedback{text-align:center;font-weight:650;margin:0 auto 10px;text-shadow:0 1px 5px #081627}
@media(max-width:510px){
 #liminal .sSelect{flex-direction:column;gap:6px}
 #liminal .sChoices,#liminal .sSelect .sGive{width:min(80vw,280px)}
 #liminal .sNote{font-size:14px}
 #liminal .sFeedback{font-size:14px;margin-bottom:6px}
}
@media(max-height:480px){
 #liminal .sDesk{font-size:14px;padding-bottom:max(7px,env(safe-area-inset-bottom))}
 #liminal .sNote p{margin:0}
 #liminal .sFeedback{margin-bottom:4px}
}
</style>
<div class="sNote"><b></b><p></p><button aria-label="Закрыть записку">×</button></div>
<div><p class="sFeedback" role="status"></p>
 <div class="sSelect"><div class="sChoices">
  <button aria-label="Предыдущий подарок">‹</button><strong aria-live="polite"></strong>
  <button aria-label="Следующий подарок">›</button>
 </div><button class="sGive"></button></div>
</div>`;
  const q=s=>panel.querySelector(s),send=q('.sGive'),feedback=q('.sFeedback');
  let delivered=!!(mask&(1<<index)),item=delivered?index:index===0?1:0;
  function render(){
    const count=names.filter((_,i)=>mask&(1<<i)).length;
    q('.sNote b').textContent='ТАЙНЫЙ САНТА   ·   '+count+' / 3';
    q('.sNote p').textContent=names[index]+'  ·  '+(delivered?replies:notes)[index];
    q('.sChoices').hidden=delivered;
    q('.sChoices strong').textContent=items[item];
    send.textContent=(delivered?'В офис':'Подарить')+(touch?'':' · E');
    let hint=touch?'Выбери подарок стрелками':'← →   Выбор подарка';
    if(delivered){
      const next=names.findIndex((_,i)=>!(mask&(1<<i)));
      hint=next<0?'Все три подарка на местах!':names[next]+(next>index?' · дальше от лифта':' · ближе к лифту');
      if(!saved)hint+=' · До выхода с этажа';
    }
    feedback.textContent=hint;
    draw(item);
  }
  function choose(step){
    if(delivered)return;
    item=(item+step+3)%3;
    render();
  }
  q('.sNote button').onclick=done;
  q('.sChoices button').onclick=()=>choose(-1);
  q('.sChoices button:last-child').onclick=()=>choose(1);
  send.onclick=()=>{
    if(delivered)return done();
    if(item!==index){
      feedback.textContent=['Нужно сохранить тепло.','Нужна машина для гонок.','Нужен вес для тренировки.'][index];
      return;
    }
    ({mask,saved}=give());
    delivered=true;render();send.focus({preventScroll:true});
  };
  root.dataset.santa='';root.append(panel);render();send.focus({preventScroll:true});
  return {
    key(e){
      if(e.altKey||e.ctrlKey||e.metaKey||e.code==='Tab')return;
      e.stopImmediatePropagation();
      if(!e.repeat&&e.target.tagName==='BUTTON'&&['Enter','NumpadEnter','Space'].includes(e.code))return;
      e.preventDefault();
      if(e.repeat)return;
      if(e.code==='Escape')done();
      else if(e.code==='ArrowLeft')choose(-1);
      else if(e.code==='ArrowRight')choose(1);
      else if(e.code==='KeyE')send.click();
    },
    back:done,resize(){draw(item)},
    dispose(){panel.remove();delete root.dataset.santa}
  };
};
