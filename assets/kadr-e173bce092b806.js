/* A phone album for the two real photo spots. Everything stays on this device. */
window.iskraKadr=(()=>{
  const key='iskra.kadr.v1',places={4:'Долями · Лисёнок',5:'T-Pay · Белый медвежонок'};
  const paths={
    camera:'M3 9Q3 7 5 7H8L10 4H14L16 7H19Q21 7 21 9V18Q21 20 19 20H5Q3 20 3 18Z M16 13A4 4 0 1 1 8 13A4 4 0 0 1 16 13',
    heart:'M12 20 4 12C-2 5 8 0 12 7C16 0 26 5 20 12Z',
    home:'M3 11 12 3 21 11V21H15V14H9V21H3Z', back:'M15 5 8 12 15 19',close:'M6 6 18 18 M6 18 18 6',
    more:'M3 12H21M14 5 21 12 14 19',save:'M6 4H18V21L12 17 6 21Z',
    pin:'M12 21C9 17 5 14 5 10A7 7 0 1 1 19 10C19 14 15 17 12 21Z M14.5 10A2.5 2.5 0 1 1 9.5 10A2.5 2.5 0 1 1 14.5 10',
    spring:'M3 9V4H8 M16 4H21V9 M3 15V20H8 M16 20H21V15 M12 6Q12 12 6 12Q12 12 12 18Q12 12 18 12Q12 12 12 6Z',
    plus:'M4 12H20M12 4V20',check:'M4 12 9 17 20 6'
  };
  const icon=id=>'<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[id]+'"/></svg>';
  const safe=()=>{try{return JSON.parse(localStorage.getItem(key))||[]}catch{return []}};
  const read=()=>[].concat(safe()).filter(p=>p&&[4,5].includes(p.floor)&&/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(p.img)).slice(0,6);
  let live=false;
  function open({floor,capture,route,close,away,release,guest,clear}){
    if(live)return;
    const posts=read();
    let angle=0,preview='',draft='',screen='',done=false;
    const panel=document.createElement('dialog');
    panel.id='kadr';panel.setAttribute('aria-label','Т-Кадр · Лента');
    panel.innerHTML=`
<style>
#kadr[open]{--ink:#13151a;--blue:#355bd2;--muted:#656971;position:fixed;inset:0;display:flex;flex-direction:column;box-sizing:border-box;overflow:hidden;padding:0;width:min(410px,100vw);height:min(820px,96dvh);max-width:100%;max-height:100%;background:#fafbfc;color:var(--ink);border:6px solid #191a1e;border-radius:32px;margin:auto;font:450 15px/1.38 Onest,Arial,sans-serif;box-shadow:0 20px 100px #02061769;text-align:left;letter-spacing:-.012em;user-select:text;touch-action:manipulation}
#kadr::backdrop{background:#02071578;backdrop-filter:blur(7px)}
#kadr *{box-sizing:border-box;text-shadow:none}
#kadr button{padding:0;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:40px;min-height:44px;background:transparent;color:inherit;box-shadow:none;border:0;border-radius:0;font:inherit;cursor:pointer}
#kadr button:focus-visible{outline:2px solid #3864ef;outline-offset:-2px}
#kadr header,#kadr nav,#kadr .meta,#kadr .bar,#kadr .line{display:flex;align-items:center}
#kadr header{flex:none;padding:7px 9px;border-bottom:1px solid #e4e6eb;justify-content:space-between}
#kadr header strong{font-size:19px;font-weight:650;letter-spacing:-.045em}
#kadr[data-screen=feed] header strong{font-size:23px;margin-left:10px;margin-right:auto}
#kadr main{flex:1;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;padding-bottom:14px;scrollbar-width:thin}
#kadr main:focus{outline:none}
#kadr .inset{padding:16px 18px}
#kadr .meta{gap:10px;padding:12px 16px}
#kadr .meta > b:first-child{width:37px;height:37px;display:grid;place-items:center;border-radius:50%;background:#ffe04f;color:#20232b;font-size:18px}
#kadr small{display:block;color:var(--muted);font:500 12.5px/1.35 Onest,Arial,sans-serif;margin-top:1px}
#kadr .photo{width:100%;aspect-ratio:1;object-fit:cover;display:block}
#kadr h2{margin:0 0 6px;font-size:21px;font-weight:650;letter-spacing:-.04em}
#kadr p{margin:5px 0 8px;overflow-wrap:anywhere}
#kadr .line{gap:6px;padding:0 12px}
#kadr .line button[aria-pressed=true]{color:#e34454}
#kadr .line button[aria-pressed=true] svg{fill:currentColor}
#kadr button svg{fill:none;width:21px;height:21px}
#kadr .duet{display:flex;align-items:center;justify-content:space-between;font-size:13px;font-weight:560;padding:0 16px}
#kadr .duet button{font-size:13px;color:var(--blue)}
#kadr .line button:last-child{margin-left:auto;color:var(--ink)}
#kadr .line button.lift,#kadr .lift{color:var(--blue);font-weight:620;font-size:14px}
#kadr .bring{width:100%;margin-top:7px}
#kadr .bring+small{font-size:13px;text-align:center;padding:0 6px}
#kadr .borrow{width:calc(100% - 32px);border-top:1px solid #e6e8ed;padding:10px 0;margin:0 16px;justify-content:start;gap:12px}
#kadr .borrow img{width:48px;height:48px;object-fit:cover;border-radius:8px}
#kadr .borrow span{text-align:left}
#kadr .borrow svg{margin-left:auto}
#kadr .primary{border-radius:13px;font-weight:620;background:#ffdd2e;color:#16171a;padding:11px 15px;width:100%}
#kadr .bar{justify-content:space-evenly;padding:8px 16px}
#kadr .bar button{flex:1;min-width:0;font-size:14px;color:var(--muted)}
#kadr .bar button[aria-pressed=true]{color:var(--ink);font-weight:630;box-shadow:inset 0 -2px #20232b}
#kadr .address{width:100%;border-top:1px solid #e7e8eb;justify-content:start;padding:13px 15px;gap:12px;font-weight:560}
#kadr .address svg:last-child{margin-left:auto}
#kadr .task{padding:16px 17px;background:#eef0f5}
#kadr .task small{color:#4b546b;letter-spacing:.04em;margin-bottom:6px}
#kadr .caption{padding:0 16px 16px;border-bottom:1px solid #e8eaef}
#kadr .caption p{white-space:pre-wrap}
#kadr .notice{font-size:14px;padding:9px 16px;background:#fff2b0}
#kadr nav{flex:none;border-top:1px solid #e1e4e9;justify-content:space-evenly;padding:6px 6px 9px;gap:8px}
#kadr nav button{flex:1;font-size:11px;flex-direction:column;gap:2px;color:var(--muted)}
#kadr nav [aria-current=page]{font-weight:650;color:#101217}
#kadr .new{background:#ffdf40;min-height:38px;flex:none;color:#141418;width:46px;border-radius:14px}
#kadr textarea{display:block;width:100%;font:inherit;background:transparent;border:none;border-bottom:1px solid #d5d9de;resize:none;color:var(--ink);padding:8px 2px;user-select:text;touch-action:auto}
#kadr .counter{text-align:right;margin-bottom:12px}
#kadr .shutter{display:flex;width:62px;height:62px;border:4px solid #fbfbfd;border-radius:50%;outline:2px solid #24262d;background:#24262d;margin:9px auto 16px}
#kadr .shutter:active{transform:scale(.94)}
#kadr .mute{color:var(--muted);font-size:14px}
#kadr .mini{display:flex;gap:12px;align-items:center;font-size:14px;padding:14px 0;border-top:1px solid #e6e8ed}
#kadr .mini img{width:62px;height:62px;border-radius:8px}
@media(max-width:500px){#kadr[open]{width:100%;height:100dvh;border:none;border-radius:0;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)}}
@media(max-height:650px){#kadr .photo{width:min(100%,51dvh);margin:auto}#kadr header{padding-block:1px}#kadr .bar{padding-block:1px}}
</style><header></header><main tabindex="-1"></main><nav></nav>`;
    const q=s=>panel.querySelector(s),header=q('header'),body=q('main'),nav=q('nav');
    document.body.append(panel);panel.showModal();live=true;
    function write(){
      try{localStorage.setItem(key,JSON.stringify(posts));return true}
      catch{return false}
    }
    function exit(){
      if(done)return;
      done=true;live=false;panel.close();panel.remove();close?.();
    }
    const button=(parent,label,fn,html,cls='')=>{
      const b=document.createElement('button');b.setAttribute('aria-label',label);
      b.type='button';b.className=cls;b.innerHTML=html||label;b.onclick=fn;parent.append(b);return b;
    };
    function start(name,title,back){
      panel.dataset.screen=screen=name;
      body.replaceChildren();body.scrollTop=0;header.replaceChildren();nav.replaceChildren();
      if(back)button(header,'Назад',back,icon('back'));
      const h=document.createElement('strong');h.textContent=title;header.append(h);
      button(header,'Закрыть Т-Кадр',exit,icon('close'));
      const main=['feed','saved','places'].includes(name);
      nav.style.display=main?'flex':'none';
      if(main){
        const tab=(txt,fn,pic,id)=>button(nav,txt,fn,icon(pic)+txt).setAttribute('aria-current',name===id?'page':'false');
        tab('Лента',()=>feed(),'home','feed');
        button(nav,'Новая запись',()=>capture?camera():placesList(),icon('plus'),'new');
        tab('Места',placesList,'pin','places');tab('Избранное',()=>feed(true),'save','saved');
      }
      body.focus();
    }
    function node(tag,cls='',html='',parent=body){
      const el=document.createElement(tag);el.className=cls;el.innerHTML=html;parent.append(el);return el;
    }
    function photo(src,parent=body){
      const img=node('img','photo','',parent);img.src=src;img.alt='Искра в фотозоне';return img;
    }
    // The print is local. Only the mascot's floor number goes into the scene save.
    const name=n=>n===4?'лисёнка':'медвежонка';
    function bring(parent,post,img,mode){
      const label='Оживить '+name(post.floor);
      const b=button(parent,label,async()=>{
        b.disabled=true;
        try{await img.decode()}catch{
          b.disabled=false;b.textContent='Фото недоступно';return;
        }
        if(done||!b.isConnected)return;
        exit();release(post.floor,img);
      },icon('spring')+(mode==='line'?'Оживить':label),'lift '+mode);
      if(mode==='borrow'){
        img.className='';img.alt='';b.replaceChildren(img);
        node('span','',label+'<small>Из ленты · '+post.floor+' этаж</small>',b);
        b.insertAdjacentHTML('beforeend',icon('spring'));
      }
    }
    function feed(saved=false,published=false){
      start(saved?'saved':'feed',saved?'Избранное':'Т-Кадр',saved?()=>feed():null);
      if(published)node('div','notice','Запись опубликована в игре · Задание выполнено').setAttribute('role','status');
      if(!posts.length&&!saved){
        const task=node('section','task','<small>ЗАДАНИЕ ОТ РЕДАКЦИИ</small><h2>Портрет с талисманом</h2><p>В двух офисных лаунжах поселились талисманы. Найди одного, сделай совместный снимок и опубликуй его здесь.</p>');
        button(task,'Выбрать фотозону',placesList,null,'primary');
      }
      if(saved&&!posts.some(p=>p.saved))node('p','inset','Сохраняй любимые снимки закладкой под фото.');
      for(const post of posts.filter(p=>!saved||p.saved)){
        node('div','meta','<b>И</b><div><b>Искра</b><small>'+places[post.floor]+' · Москва</small></div>');
        const img=photo(post.img);
        const line=node('div','line');
        function toggle(prop,iconId,label){
          const btn=button(line,label,()=>{
            post[prop]=!post[prop];write();
            if(saved&&prop==='saved')return feed(true);
            refresh();
          });
          function refresh(){
            btn.setAttribute('aria-pressed',String(!!post[prop]));
            btn.innerHTML=icon(iconId)+(prop==='liked'&&post.liked?'1':'');
          }
          refresh();
        }
        toggle('liked','heart','Нравится');
        toggle('saved','save','В избранное');
        if(release)bring(line,post,img,'line');
        else if(route&&!away){
          const n=9-post.floor;
          button(line,'К фотозоне на '+n+' этаже',()=>{exit();route(n)},icon('pin')+'К '+(n===4?'лисёнку':'медвежонку'),'lift');
        }
        const text=node('div','caption');
        node('p','','',text).textContent=String(post.caption||'');
        node('small','','',text).textContent=new Date(post.at).toLocaleString('ru-RU',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
      }
      if(!posts.length&&!saved){
        node('div','meta','<b>Т</b><div><b>Редакция</b><small>Офисный вестник</small></div>');
        node('div','caption','<p>На четвёртом этаже лисёнок прячет подарок. На пятом белый медвежонок вышел в свою первую смену. Кто попадёт в кадр первым?</p>');
      }
      node('small','inset','Лента хранится на этом устройстве. Публикации видны только тебе.');
    }
    function placesList(){
      start('places','Фотозоны',()=>feed());
      node('div','inset','<h2>Встреть талисманов</h2><p class="mute">Пройди в лаунж за залом команды. Сними талисман и нажми «Оживить». Со снимком из ленты можно собрать обоих в одной фотозоне.</p>');
      if(away){node('p','inset','Фотозоны откроются после возвращения в Москву.');return}
      for(const n of [4,5]){
        const b=button(body,places[n],()=>{
          if(n===floor&&capture)camera();
          else{exit();route?.(n)}
        },icon(posts.some(p=>p.floor===n)?'check':'pin')+n+' этаж · '+places[n]+icon('more'),'address');
        if(!route&&n!==floor)b.hidden=true;
      }
    }
    function camera(){
      start('camera','Снимок',()=>feed());
      preview=capture(angle);
      const img=photo(preview);
      const bar=node('div','bar');
      for(const [text,value] of [['Слева',-.38],['Прямо',0],['Справа',.42]]){
        const b=button(bar,text,()=>{
          angle=value;preview=capture(angle);img.src=preview;
          for(const el of bar.children)el.setAttribute('aria-pressed',String(el===b));
        });
        b.setAttribute('aria-pressed',String(value===angle));
      }
      const shutter=button(body,'Сделать снимок',compose,' ','shutter');
      if(matchMedia('(pointer:fine)').matches)shutter.focus({preventScroll:true});
      const friend=posts.find(p=>p.floor!==floor);
      if(guest){
        const row=node('div','duet','<span>'+(guest===floor?'Двойник в кадре':'Лисёнок и медвежонок')+'</span>');
        button(row,'Убрать фигурку',()=>{clear();guest=null;camera()});
      }
      if(friend&&release&&guest!==friend.floor)bring(body,friend,photo(friend.img),'borrow');
      else if(!guest)node('small','inset',places[floor]+' · Москва');
    }
    function compose(){
      start('compose','Новая запись',camera);
      const form=node('div','inset'),summary=node('div','mini','',form);
      const img=photo(preview,summary);node('b','',places[floor],summary);
      const input=node('textarea','','',form);input.maxLength=180;input.rows=4;
      input.placeholder='Добавить подпись…';input.setAttribute('aria-label','Подпись к фото');
      input.value=draft;
      const length=node('small','counter','',form);
      input.oninput=()=>{draft=input.value;length.textContent=draft.length+' / 180'};input.oninput();
      button(form,'Опубликовать',()=>{
        const together=guest&&guest!==floor;
        const record={floor,caption:draft.trim()||(together?'Впервые в одном кадре!':'Новый друг в офисе!'),at:Date.now(),img:preview};
        const before=posts.slice();
        posts.unshift(record);posts.length=Math.min(6,posts.length);
        if(!write()){
          posts.splice(0,posts.length,...before);
          length.textContent='Не хватает места для снимка. Освободи место в браузере.';return;
        }
        window.iskraMilestone?.('photo');
        window.iskraMilestone?.('mascot'+floor);
        draft='';feed(false,true);
      },null,'primary');
      if(release){
        bring(form,{floor},img,'bring');
        node('small','','Фигурка появится рядом с тобой без публикации.',form);
      }
      node('small','inset','Только в игре · Сохраняются шесть последних снимков');
    }
    panel.oncancel=e=>{e.preventDefault();exit()};
    if(capture)camera();else feed();
  }
  return {open,get active(){return live}};
})();
