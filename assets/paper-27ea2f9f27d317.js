/* The paper studio shares its sixfold cutout between the preview, 3D and stills. */
window.iskraPaper=(()=>{
  'use strict';
  const key='iskra.snowflake.1';
  const choices=[
    ['Лучи','Еловые','Кристалл','Лепестки'],
    ['Вырезы','Ромбы','Капли','Сердца'],
    ['Бумага','Жемчуг','Мята','Сирень']
  ];
  const stock=[
    ['#fffefa','#f9efd5','#c59a6c'],
    ['#eafff7','#83ebd7','#3b9095'],
    ['#fcf4ff','#debafa','#946cb9']
  ];
  let saved=null,source=null,lastRead,pending=false;
  const same=(a,b)=>a===b||a&&b&&a.every((v,i)=>v===b[i]);
  function merge(base,current,value){
    // An older editor cannot remove a new design or revive a removed one.
    if(same(base,current))return value;
    if(!value||!current)return current;
    return value.map((v,i)=>v===(base?.[i]??0)?current[i]:v);
  }
  function read(){
    // A failed read may hide another tab's edit. Keep the local preview,
    // and compare again before either writing or removing the shared entry.
    let raw;
    try{raw=localStorage.getItem(key)}catch{return saved}
    if(raw!==lastRead){
      let a;
      try{a=JSON.parse(raw)}catch{}
      const current=Array.isArray(a)&&a.length===3&&a.every(i=>[0,1,2].includes(i))?a:null;
      saved=pending?merge(source,current,saved):current;
      lastRead=raw;source=current;
    }
    if(pending){
      if(same(source,saved))pending=false;
      else try{
        const next=saved?JSON.stringify(saved):null;
        if(saved)localStorage.setItem(key,next);
        else localStorage.removeItem(key);
        source=saved;lastRead=next;pending=false;
      }catch{}
    }
    return saved;
  }
  window.addEventListener('pagehide',()=>{if(pending)read()});

  // One folded sector. Cut through both halves, then repeat around the pin.
  function draw(canvas,[tip,hole,hue]){
    const g=canvas.getContext('2d'),pi=Math.PI;
    g.clearRect(0,0,canvas.width,canvas.height);
    g.save();
    const thread=canvas.height-canvas.width;
    if(thread){
      g.fillStyle='#f6cf8a';g.fillRect(canvas.width/2-1,0,2,thread+canvas.width*.04);
    }
    g.translate(canvas.width/2,thread+canvas.width/2);
    g.scale(canvas.width/210,canvas.width/210);
    const [light,mid,dark]=stock[hue];
    for(let i=0;i<6;i++){
      g.rotate(pi/3);
      for(const s of [1,-1]){
        const wing=new Path2D();
        wing.moveTo(0,-100);
        if(tip===0){
          for(const [x,y] of [[5,91],[4,79],[16,89],[20,81],[5,68],[5,60],[23,74],[27,65],[9,50]])wing.lineTo(x,-y);
        }else if(tip===1){
          wing.lineTo(16,-75);wing.lineTo(9,-59);wing.lineTo(24,-70);
          wing.lineTo(25,-56);wing.lineTo(9,-50);
        }else{
          wing.bezierCurveTo(2,-91,35,-78,9,-50);
        }
        wing.lineTo(19,-44);wing.lineTo(31,-59);wing.lineTo(34,-58.89);
        wing.lineTo(26,-45.03);wing.lineTo(19,-29);wing.lineTo(0,0);
        wing.closePath();
        g.save();g.scale(s,1);
        if(hole===0){
          wing.moveTo(0,-47);wing.lineTo(10,-34);wing.lineTo(0,-16);wing.closePath();
        }else if(hole===1){
          wing.moveTo(0,-48);wing.bezierCurveTo(6,-42,20,-20,0,-21);wing.closePath();
        }else{
          wing.moveTo(0,-41);wing.bezierCurveTo(6,-52,23,-40,0,-19);wing.closePath();
        }
        if(tip===1){
          wing.moveTo(0,-88);wing.lineTo(6,-75);wing.lineTo(0,-64);wing.closePath();
        }else if(tip===2){
          wing.moveTo(0,-83);wing.quadraticCurveTo(12,-73,0,-58);wing.closePath();
        }
        const lit=Math.cos(i*pi/3+s*.65)>.1;
        const fold=g.createLinearGradient(0,-42,26,-46);
        fold.addColorStop(0,lit?light:dark);fold.addColorStop(.37,mid);fold.addColorStop(1,lit?mid:light);
        g.fillStyle=fold;g.fill(wing,'evenodd');
        g.restore();
      }
      g.beginPath();g.moveTo(0,-10);g.lineTo(3,-5);g.lineTo(0,0);g.lineTo(-3,-5);g.closePath();
      g.fillStyle=dark;g.fill();
    }
    const pin=g.createRadialGradient(-1.6,-2,0,0,0,5.8);
    pin.addColorStop(0,'#fffbdd');pin.addColorStop(.5,'#ecbc65');pin.addColorStop(1,'#966043');
    g.fillStyle=pin;g.beginPath();g.arc(0,0,5.8,0,2*pi);g.fill();
    g.restore();
  }

  function open(parent,finish,sound){
    const original=read(),base=original||[0,0,0],pattern=[...base];
    const dlg=document.createElement('dialog');
    dlg.id='snowStudio';dlg.setAttribute('aria-labelledby','snowTitle');
    dlg.innerHTML=`
      <div class="snowProof"><canvas width="768" height="768" aria-hidden="true"></canvas></div>
      <section>
        <small>Долями　/　Мастерская</small>
        <h2 id="snowTitle">Снежинка</h2>
        <div class="snowCuts"></div>
        <footer><button id="snowHang" aria-label="Повесить">Повесить</button>
          <button id="snowUndo">${original?'Снять':'Отмена'}</button></footer>
      </section>
      <button id="snowExit" aria-label="Закрыть без изменений">×</button>`;
    const find=sel=>dlg.querySelector(sel),preview=find('canvas');
    const rows=choices.map(([title],i)=>{
      const b=document.createElement('button');
      b.innerHTML='<span>'+title+'</span><strong></strong>';
      b.onclick=()=>change(i,1);
      find('.snowCuts').append(b);
      return b;
    });
    function render(){
      rows.forEach((row,i)=>row.lastChild.textContent=choices[i][pattern[i]+1]);
      dlg.style.setProperty('--paper',stock[pattern[2]][1]);
      draw(preview,pattern);
    }
    function change(i,dir){
      pattern[i]=(pattern[i]+dir+3)%3;
      render();sound('slide');
    }
    function close(value){
      if(!dlg.open)return;
      const current=read();
      let note='';
      // If a second editor hung a new design, keep its untouched details.
      // A stale remove must never discard it, nor undo a remote removal.
      if(!same(current,original)){
        note=current?'Снежинка изменена в другой вкладке':'Снежинку сняли в другой вкладке';
        value=value&&current?merge(original,current,value):undefined;
      }
      if(value!==undefined){
        saved=value;pending=true;
        read();
        note=value?'Снежинка над столом':'Снежинка снята';
        if(pending)note+=' · до перезагрузки';
        sound('slide');
      }
      dlg.close();dlg.remove();finish(note);
    }
    find('#snowExit').onclick=()=>close();
    find('#snowUndo').onclick=()=>close(original?null:undefined);
    find('#snowHang').onclick=()=>close(pattern);
    dlg.oncancel=e=>{e.preventDefault();close()};
    const buttons=[...dlg.querySelectorAll('button')];
    dlg.onkeydown=e=>{
      if(e.ctrlKey||e.altKey||e.metaKey)return;
      const {code}=e,i=buttons.indexOf(document.activeElement);
      if(code==='ArrowDown'||code==='ArrowUp'){
        e.preventDefault();buttons[(i+(code==='ArrowDown'?1:-1)+buttons.length)%buttons.length].focus();
      }else if(i>=0&&i<3&&(code==='ArrowLeft'||code==='ArrowRight')){
        e.preventDefault();change(i,code==='ArrowLeft'?-1:1);
      }else if(e.repeat&&['Enter','Space','NumpadEnter'].includes(code))e.preventDefault();
    };
    render();parent.append(dlg);dlg.showModal();rows[0].focus({preventScroll:true});
  }
  return {draw,open,get saved(){return read()}};
})();
