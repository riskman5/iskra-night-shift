// T-Space pocket camera. Only the WebGL canvas is copied, never the HUD.
window.iskraSnapshot=({root,canvas,touch,yaw,water,draw,snap,done})=>{
  const key='iskra.liminal.photo.1';
  const box=document.createElement('section');
  box.className='shot';
  box.setAttribute('aria-label','Фоторежим');
  box.innerHTML=`<style>
    #liminal[data-photo] > :is(header,footer,.lGuide,.lStick,.lExit){display:none}
    #liminal[data-photo]::after{opacity:0}
    #liminal .shot{
      position:absolute;inset:0;touch-action:none;
      background:linear-gradient(#0711217d,transparent 23%,transparent 62%,#050e20c9);
      font:600 clamp(14px,1.5vw,17px)/1.2 Onest,Arial,sans-serif
    }
    #liminal .shotTop,#liminal .shotBar{
      position:absolute;left:var(--edge);right:var(--edge);display:flex;align-items:center;justify-content:space-between
    }
    #liminal .shotTop{top:var(--top);pointer-events:none}
    #liminal .shotTop b{font:650 .85em/1.1 Onest,Arial,sans-serif;letter-spacing:.11em;text-transform:uppercase}
    #liminal .shotTop b:before{content:"";display:inline-block;width:8px;height:8px;background:#ffe044;
      border-radius:50%;margin-right:9px;vertical-align:.08em}
    #liminal .shot .shotClose{font-size:29px;line-height:1;border-radius:100%;background:#0b162966}
    #liminal .shotView{position:absolute;inset:0;touch-action:none;cursor:grab}
    #liminal .shotView:active{cursor:grabbing}
    #liminal .shotView:before{
      content:"";position:absolute;inset:max(60px,16%) 7% max(104px,19%);opacity:.82;
      --line:linear-gradient(white,white);
      background:var(--line) left top,var(--line) left top,var(--line) right top,var(--line) right top,
        var(--line) left bottom,var(--line) left bottom,var(--line) right bottom,var(--line) right bottom;
      background-repeat:no-repeat;background-size:20px 2px,2px 20px;
      filter:drop-shadow(0 1px 2px #1117)
    }
    #liminal .shotBar{bottom:var(--foot);max-width:465px;margin:auto;display:grid;grid-template-columns:1fr auto 1fr;gap:8px}
    #liminal .shotBar button{display:flex;align-items:center;justify-content:center;gap:6px}
    #liminal .shotBar .shutter{width:64px;height:64px;border-radius:100%;border:3px solid white;
      background:#ffde38;background-clip:content-box;padding:4px;box-shadow:0 1px 10px #070e1a70}
    #liminal .shutter:active{transform:scale(.94)}
    #liminal .shotBar .portrait{flex-direction:column;line-height:1;font-size:.94em}
    #liminal .shotBar .portrait[aria-pressed=true]{color:#ffdc46}
    #liminal .shotBar svg{width:26px;height:26px;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round;fill:none}
    #liminal .shotBar .album:not(:disabled)::after{content:"A";font-size:13px}
    @media(pointer:coarse),(max-width:700px){#liminal .shotBar .album:not(:disabled)::after{display:none}}
    #liminal .shotBar .album img{display:block;width:43px;height:43px;border-radius:6px;object-fit:cover;border:2px solid white}
    #liminal .shotBar small{position:absolute;bottom:calc(100% + 9px);width:100%;text-align:center;font:500 13px/1.25 Onest,Arial,sans-serif;pointer-events:none}
    #liminal .shotBar .album:disabled{opacity:.58;cursor:default}
    #liminal .proof{position:absolute;inset:0;display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:14px;
      background:radial-gradient(ellipse at 45% 33%,#253246,#0a1321 88%);padding:var(--top) var(--edge) var(--foot)}
    #liminal .proof img{margin:auto;display:block;max-height:100%;max-width:100%;box-shadow:0 6px 24px #02061288;user-select:auto}
    #liminal .proof p{text-align:center;justify-self:center;align-self:center;min-height:1.4em;line-height:1.4}
    #liminal .proof div{display:flex;justify-content:center;gap:18px;align-items:center;flex-wrap:wrap}
    #liminal .proof a{display:flex;align-items:center;color:white;min-height:44px;text-decoration:underline;text-underline-offset:4px;touch-action:manipulation}
    #liminal .proof button.keep{background:#ffdb38;color:#152034;border-radius:6px;padding:0 14px;text-shadow:none}
    @media(max-height:410px){
      #liminal .shotBar{bottom:max(9px,env(safe-area-inset-bottom))}
      #liminal .shotBar .shutter{width:52px;height:52px}
      #liminal .proof{gap:7px;padding-bottom:max(7px,env(safe-area-inset-bottom))}
    }
  </style>
  <div class="finder">
    <div class="shotView"></div>
    <div class="shotTop"><b>${water?'Галерея':'T-Space'} · Фото</b><button class="shotClose" aria-label="К прогулке" aria-keyshortcuts="Escape">×</button></div>
    <div class="shotBar">
      <small>${touch?'Веди пальцем для обзора':'Стрелки · Ракурс　　　 Пробел · Снять'}</small>
      <button class="album" aria-label="Мой снимок" aria-keyshortcuts="A" disabled>
        <img alt="" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 6-5 3 3 4-5 5 6"/></svg>
      </button>
      <button class="shutter" aria-label="Снять" aria-keyshortcuts="Space"></button>
      <button class="portrait" aria-pressed="true" aria-keyshortcuts="Q">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10a9 9 0 0 1 16-4l1 1m-5 0h5V2M21 14a9 9 0 0 1-16 4l-1-1m5 0H4v5"/><circle cx="12" cy="12" r="3.2"/></svg>
        <span></span>
      </button>
    </div>
  </div>
  <div class="proof" hidden>
    <p role="status"></p><img alt="Открытка из Backrooms">
    <div><button class="retake">К камере</button><button class="keep">Сохранить</button>
    <a download="iskra-t-space.jpg" hidden>Скачать JPG</a></div>
  </div>`;
  const q=s=>box.querySelector(s),finder=q('.finder'),field=q('.shotView'),flip=q('.portrait');
  const album=q('.album'),stamp=q('.album img'),expose=q('.shutter'),proof=q('.proof');
  const print=q('.proof img'),status=q('.proof p'),keep=q('.keep'),file=q('.proof a');
  let card='',portrait=true,tilt=0,frame=0,drag=null;

  function remember(data){
    card=data;stamp.src=data;stamp.hidden=false;album.disabled=false;q('.album svg').setAttribute('hidden','');
    album.title='Мой снимок · A';
  }
  try{
    const data=localStorage.getItem(key);
    if(data?.startsWith('data:image/jpeg;base64,'))remember(data);
  }catch{}
  function paint(){
    cancelAnimationFrame(frame);frame=0;
    if(proof.hidden)draw(yaw,tilt,portrait);
  }
  // No redraws while the player holds the frame or reviews the print.
  function refresh(){
    if(!frame&&proof.hidden)frame=requestAnimationFrame(paint);
  }
  function turn(dx,dy){
    yaw+=dx;
    tilt=Math.max(-.95,Math.min(.95,tilt+dy));
    refresh();
  }
  field.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    field.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  };
  field.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    turn((e.clientX-drag.x)*4.3/field.clientWidth,(drag.y-e.clientY)*2/field.clientHeight);
    drag.x=e.clientX;drag.y=e.clientY;
  };
  field.onlostpointercapture=()=>{drag=null};
  function lens(){
    flip.setAttribute('aria-pressed',String(portrait));
    q('.portrait span').textContent=(portrait?'С Искрой':'Без Искры')+(touch?'':' · Q');
    refresh();
  }
  flip.onclick=()=>{portrait=!portrait;tilt=0;lens()};

  function review(data,saved){
    drag=null;proof.hidden=false;finder.hidden=true;
    print.src=data;file.href=data;
    keep.hidden=saved;file.hidden=!saved;
    keep.textContent=card?'Заменить':'Сохранить';
    status.textContent=saved?'Мой снимок':card?'Заменить прошлый снимок?':'Оставить снимок в этом браузере?';
    (saved?q('.retake'):keep).focus({preventScroll:true});
  }
  function shoot(){
    // Read the current drawing buffer synchronously after rendering. The
    // renderer can keep discarding it on normal frames, including on phones.
    paint();
    const ratio=Math.min(1,1440/Math.max(canvas.width,canvas.height));
    const w=Math.round(canvas.width*ratio),h=Math.round(canvas.height*ratio);
    const unit=Math.max(1,Math.min(w/340,h/250)),edge=Math.round(unit*10);
    const sheet=document.createElement('canvas');
    sheet.width=w+edge*2;sheet.height=h+edge+Math.round(49*unit);
    const g=sheet.getContext('2d',{alpha:false});
    g.fillStyle='#fffdf4';g.fillRect(0,0,sheet.width,sheet.height);
    g.drawImage(canvas,edge,edge,w,h);
    g.translate(edge,edge+h);g.scale(unit,unit);
    g.fillStyle='#ffdb33';g.beginPath();g.roundRect(0,12,25,25,6);g.fill();
    g.fillStyle='#172034';g.textBaseline='middle';g.font='bold 14px Onest, Arial';g.fillText('17',4,25);
    g.font='bold 16px Onest, Arial';g.fillText(water?'Затопленная галерея':'Офис без конца',34,25,w/unit-142);
    g.fillStyle='#475267';g.textAlign='right';g.font='bold 12px Onest, Arial';g.fillText('ИСКРА  /  31.12',w/unit,25);
    const data=sheet.toDataURL('image/jpeg',.91);
    sheet.width=sheet.height=1;
    if(!data.startsWith('data:image/jpeg;base64,'))throw Error('JPEG');
    snap();review(data,false);
  }
  expose.onclick=()=>{
    try{shoot()}catch{q('small').textContent='Кадр не получился. Попробуй ещё раз.'}
  };
  album.onclick=()=>{if(card)review(card,true)};
  keep.onclick=()=>{
    try{
      localStorage.setItem(key,print.src);remember(print.src);
      status.textContent='Снимок сохранён в этом браузере';
    }catch{status.textContent='Нет места в браузере. Скачай снимок.'}
    keep.hidden=true;file.hidden=false;q('.retake').focus({preventScroll:true});
  };
  function back(){
    if(proof.hidden){done();return}
    proof.hidden=true;finder.hidden=false;print.removeAttribute('src');file.removeAttribute('href');
    expose.focus({preventScroll:true});refresh();
  }
  q('.retake').onclick=back;q('.shotClose').onclick=back;
  root.append(box);root.dataset.photo='';lens();expose.focus({preventScroll:true});
  return {resize:refresh,back,
    key(e){
      e.stopImmediatePropagation();
      if(e.altKey||e.ctrlKey||e.metaKey||e.code==='Tab')return;
      if(e.code==='Enter'||e.code==='NumpadEnter')return;
      e.preventDefault();
      if(e.code==='Escape'){if(!e.repeat)back();return}
      if(!proof.hidden)return;
      const dx=Number(e.code==='ArrowRight')-Number(e.code==='ArrowLeft');
      const dy=Number(e.code==='ArrowUp')-Number(e.code==='ArrowDown');
      if(dx||dy)turn(dx*.095,dy*.07);
      else if(!e.repeat){
        if(e.code==='Space')expose.click();
        if(e.code==='KeyQ')flip.click();
        if(e.code==='KeyA')album.click();
      }
    },
    dispose(){cancelAnimationFrame(frame);delete root.dataset.photo;box.remove()}
  };
};
