// One original skyline for the puzzle and the low-resolution desktop wallpaper.
window.iskraPanorama=(()=>{
  const W=1200,H=560,strip=W/5;
  function picture(){
    const image=document.createElement('canvas');
    image.width=W;image.height=H;
    const g=image.getContext('2d');
    let seed=1701;
    const random=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
    function gradient(x,y,u,v,...colors){
      const grad=g.createLinearGradient(x,y,u,v);
      colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));
      return grad;
    }
    function fill(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
    function line(c,r,x,y,u,v){
      g.strokeStyle=c;g.lineWidth=r;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
    }
    function disc(c,x,y,r){
      g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();
    }
    const river=386;
    fill(gradient(0,0,0,river,'#090f38','#254387','#8b689f','#ff937b','#ffcd82'),0,0,W,H);
    for(let i=0;i<330;i++){
      const x=random()*W,y=random()*191;
      disc('#e5f6ff'+(y<90?'ad':'68'),x,y,.4+random()**5*1.35);
    }
    for(let i=0;i<45;i++){
      const x=random()*W,y=108+random()*191;
      g.fillStyle=i%2?'#ffac9e30':'#482b7540';
      g.beginPath();g.ellipse(x,y,26+random()*166,1+random()*4,-.048,0,7);g.fill();
    }
    const halo=g.createRadialGradient(888,112,28,888,112,156);
    halo.addColorStop(0,'#ffdebd6c');halo.addColorStop(1,'#f7ccff00');
    disc(halo,888,112,156);disc('#fff5d9',888,112,34);
    line(gradient(67,169,293,77,'#ffeada00','#ffdfbe'),2,67,169,293,77);
    disc('#fff7e2',293,77,2.7);
    for(let layer=0;layer<2;layer++){
      for(let x=0;x<W;){
        const w=11+random()*33,y=242+random()*70+layer*47;
        fill(layer?'#434069':'#77557c',x,y,w,river-y);
        fill('#694f74',x+3,y-6,w/2,7);
        for(let i=x+3;i<x+w-3;i+=6)for(let j=y+3;j<river;j+=6)
          if(random()<.23)fill('#ffcca990',i,j,3,2);
        x+=w;
      }
    }
    // Faceted curtain walls. Interpolate each storey's edges along the roof profile.
    function tower(x,top,width,bend=0,slant=0,neon='#60cdff'){
      const left=gradient(0,top,0,river,'#374884','#203765','#101b38');
      const right=gradient(0,top,0,river,'#825584','#383773','#171f4a');
      const corner=(t,i)=>x+width*(i-1)/2+(.5-t)*bend+
        (i===1?width*.21*Math.cos(t*3.5):0);
      for(let y=top;y<river;y+=6){
        const t=(y-top)/(river-top);
        for(let side=0;side<2;side++){
          const a=corner(t,side),b=corner(t,side+1);
          const yy=y+slant*(1-t)*(1-side);
          g.save();g.translate(a,yy);g.transform(1,-slant*(1-t)/(b-a),0,1,0,0);
          fill(side?right:left,0,0,b-a+1,7.5);
          fill('#0b153784',0,0,b-a,1.5);
          if((y-top)%42===0)fill(side?'#ffe4af95':'#82d6fdb3',0,0,b-a,1.6);
          for(let j=2;j<b-a-3;j+=6){
            fill('#11234388',j,0,1,6);
            if(random()<.36)fill(random()<.67?'#ffcc87':'#c6f1ff',j+1,2,3.4,2.8);
          }
          g.restore();
        }
      }
      for(const i of [0,2]){
        const a=corner(0,i),b=corner(1,i),y=top+(1-i)*slant;
        line(neon,2,a,y,b,river);
        if(i===0)disc('#ff554e',a,y-2,2.8);
      }
      line(neon,2.6,corner(0,0),top+slant,corner(0,1),top);
      line(neon,2.6,corner(0,1),top,corner(0,2),top-slant);
    }
    tower(54,222,86,0,0,'#ffa985');
    tower(169,152,73,0,16);
    tower(263,192,68);
    tower(405,86,91,0,-13,'#ffc486');
    tower(512,50,86,0,18);
    tower(590,139,60,0,12);
    tower(727,207,89,0,0,'#e18afe');
    tower(325,126,83,-53,8,'#ffe0b0');
    tower(476,223,80,0,-12,'#f89783');
    tower(668,172,65);
    tower(1111,171,74,0,-14);
    tower(1177,213,52);
    // A lit spire on the far bank.
    for(const s of [-1,1]){
      for(let k=0;k<4;k++){
        const x=925+s*k*27,y=193+k*30;
        fill('#293056',x-16,y,32,river-y);
        fill('#ffe6b7',x-16,y,32,3);
        for(let j=0;j<4;j++)fill('#ffb578',x+j*7-12,y+8,2,60);
      }
    }
    fill('#242346',917,163,16,32);line('#fff1c3',3,925,152,925,177);
    for(const s of [-1,1])for(let k=0;k<4;k++){
      const x=925+s*k*27,y=193+k*30;
      fill('#f99b5e',x-16,y-9,2,9);fill('#f99b5e',x+14,y-9,2,9);
      fill('#191f46',x-14,y+70,29,4);
    }
    disc('#f4ab59',925,223,14);disc('#202448',925,223,11);
    line('#fff4be',2,925,215,925,223);line('#fff4be',2,925,223,921,217);
    // Quay, arched bridge, lamp posts and long exposures of the traffic.
    fill('#132447',0,340,W,46);
    for(let i=0;i<3;i++){
      g.beginPath();g.ellipse(i*440+95,400,212,60,0,Math.PI,2*Math.PI);
      g.fillStyle='#060f29';g.fill();g.lineWidth=5;g.strokeStyle='#ffa66a';g.stroke();
    }
    for(let x=13;x<W;x+=57){
      fill('#252746',x,300,3,31);
      disc('#ff97455a',x+2,302,8);disc('#ffe49e',x+2,302,3.4);
    }
    fill('#15213c',0,325,W,15);
    for(const [y,c] of [[326,'#fff7cc'],[332,'#ff5757'],[338,'#fcaf79']])fill(c,0,y,W,2);
    // Reflect scanlines before compositing the ripple highlights.
    fill('#101938',0,river,W,H-river);
    g.globalAlpha=.72;
    for(let y=0;y<H-river;y+=2){
      const d=(random()-.5)*(2+y*.16);
      g.drawImage(image,0,river-3-y*1.7,W,2,d,river+y,W,2);
    }
    g.globalAlpha=1;
    fill(gradient(0,river,0,H,'#43409218','#080d2aaf'),0,river,W,H-river);
    for(let i=0;i<980;i++){
      const x=random()*W,y=random()*(H-river);
      fill(i%3?'#a18af948':'#ffd18c91',x,river+y,random()*(3+.085*y),1.4);
    }
    // Lights from a passing river tram.
    fill('#10162f',693,426,106,12);fill('#131a36',715,414,62,12);
    fill('#fff8d0',709,424,73,3);fill('#ff8243',693,435,106,2);
    for(let i=0;i<9;i++)fill('#ffc080',718+i*6,417,4,5);
    line('#faf7fcaa',1,798,438,1036,450);line('#faf7fc66',2,798,438,1096,439);
    for(let j=0;j<24;j++)fill('#ffbb6677',694+random()*93,440+random()*44,random()*16,2);
    return image;
  }
  function open({touch,best,done,chime,win}){
    const dialog=document.createElement('dialog');
    dialog.id='cityPane';dialog.setAttribute('aria-labelledby','cityTitle');
    dialog.innerHTML=`<style>
#cityPane[open]{position:fixed;inset:0;margin:auto;box-sizing:border-box;width:100%;height:100%;max-height:100%;max-width:100%;border:0;
  background:radial-gradient(ellipse at 50% 32%,#152a4c66,#071024e6);color:#fff;font:500 clamp(14px,1.7vw,20px)/1.4 Onest,sans-serif;
  padding:max(10px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right),env(safe-area-inset-left)) max(10px,env(safe-area-inset-bottom));
  display:flex;overflow:auto;overscroll-behavior:contain;user-select:none}
#cityPane::backdrop{background:#040b19b8;backdrop-filter:blur(8px)}
#cityPane section{margin:auto;width:min(100%,1000px,max(250px,136dvh))}
#cityPane p,#cityPane h2{margin:0;color:inherit;text-align:left}
#cityPane h2{font:700 clamp(26px,min(5vw,6.2dvh),54px)/1.12 Onest,sans-serif;letter-spacing:-.04em;margin:.24em 0}
#cityPane .cityMeta,#cityPane footer{position:static;display:flex;gap:.7em;align-items:center;justify-content:space-between}
#cityPane .cityMeta{color:#a4ddeb;font-size:.8em;letter-spacing:.12em;font-weight:650;text-transform:uppercase}
#cityPane .cityMeta b{color:#ffdf81;font-variant-numeric:tabular-nums}
#cityPane .cityFrame{position:relative;display:grid;grid-template-columns:repeat(5,1fr);margin:clamp(10px,3dvh,26px) 0 10px}
#cityPane canvas{position:static;display:block;width:100%;height:auto;grid-area:1/1/2/6;pointer-events:none}
#cityPane button{margin:0;border:0;background:none;color:inherit;font:inherit;min-height:44px;padding:0;cursor:pointer;box-shadow:none;
  border-radius:0;touch-action:manipulation;text-shadow:0 1px 5px #08102c}
#cityPane .cityFrame button{position:relative;grid-row:1;box-shadow:inset 1.5px 0 #061223bf,inset -1.5px 0 #061223bf;display:flex;align-items:end;justify-content:center}
#cityPane button:focus-visible{outline:2px solid white;outline-offset:3px;z-index:2}
#cityPane .cityFrame button[aria-pressed=true]{outline:3px solid #ffde64;outline-offset:-3px;background:#ffd34619;color:#ffde64}
#cityPane .cityFrame button[aria-disabled=true]{border-bottom:3px solid #81ffe3;color:#81ffe3;cursor:default}
#cityPane .cityFrame span{width:100%;padding-top:.5em;background:linear-gradient(transparent,#060c22c9);font-size:1.1em;line-height:1.7;font-weight:700;text-align:center}
#cityPane footer p{font-size:.9em;color:#d2e6ff;font-variant-numeric:tabular-nums}
#cityPane footer button{border-bottom:1px solid currentColor;min-width:48px;color:#ffe097;font-weight:650}
#cityPane[data-solved] button.cityPart{display:none}
#cityPane[data-solved] h2{color:#ffe097}
@media(max-height:450px){
 #cityPane section{width:min(100%,max(260px,calc((100dvh - 151px)*2.14)))}
 #cityPane .cityMeta{font-size:11px}
 #cityPane h2{font-size:21px;margin:3px 0}
 #cityPane .cityFrame{margin:8px 0 2px}
 #cityPane p{font-size:13px}
}
</style>
<section>
  <div class="cityMeta">T-Space　/　17<b></b></div>
  <h2 id="cityTitle">Окно в Москву</h2>
  <p class="cityHint"></p>
  <div class="cityFrame"><canvas width="${W}" height="${H}" aria-label="Ночная Москва"></canvas></div>
  <footer><p role="status"></p><button type="button" class="cityBack">Назад</button></footer>
</section>`;
    const get=s=>dialog.querySelector(s);
    const image=picture(),frame=get('.cityFrame'),ctx=get('canvas').getContext('2d');
    const info=get('footer p'),back=get('.cityBack');
    const parts=[],order=[0,1,2,3,4];
    let selected=-1,moves=0,solved=false;
    // One cycle of length five guarantees four swaps to solve each shuffle.
    for(let i=4;i>0;i--){
      const j=Math.floor(Math.random()*i);
      [order[i],order[j]]=[order[j],order[i]];
    }
    get('.cityHint').textContent=touch?'Коснись двух частей, чтобы поменять их местами.':'Выбери две части мышью или клавишами 1–5.';
    function draw(){
      let placed=0;
      for(let i=0;i<5;i++){
        const button=parts[i],fixed=order[i]===i;
        if(fixed)placed++;
        button.setAttribute('aria-pressed',String(selected===i));
        button.setAttribute('aria-disabled',String(fixed));
        button.setAttribute('aria-label','Часть '+(i+1)+(fixed?' на месте':''));
        button.firstChild.textContent=fixed?'✓':String(i+1);
        ctx.drawImage(image,order[i]*strip,0,strip,H,i*strip,0,strip,H);
      }
      if(placed===5){
        solved=true;dialog.dataset.solved='';
        win(moves,image);chime(2);
        best=best?Math.min(moves,best):moves;
        get('h2').textContent='Москва зажглась';
        get('.cityHint').textContent='Панорама появилась на спящих мониторах этажа.';
        back.textContent='К Искре';back.focus({preventScroll:true});
      }
      info.textContent=(solved?'Собрано!':'На месте '+placed+'/5')+' · Ходов '+moves;
      get('.cityMeta b').textContent=best?'Рекорд · '+best:'';
    }
    function pick(i){
      if(solved||order[i]===i)return;
      if(selected<0||selected===i){
        selected=selected===i?-1:i;
      }else{
        [order[i],order[selected]]=[order[selected],order[i]];
        if(order[i]===i||order[selected]===selected)chime(1);
        moves++;selected=-1;
      }
      draw();
    }
    for(let i=0;i<5;i++){
      const button=document.createElement('button');
      button.type='button';button.className='cityPart';
      button.style.gridColumn=i+1;
      button.setAttribute('aria-keyshortcuts',String(i+1));
      button.append(document.createElement('span'));button.onclick=()=>pick(i);
      parts.push(button);frame.append(button);
    }
    function leave(){
      if(!dialog.isConnected)return;
      dialog.close();dialog.remove();done(solved);
    }
    back.onclick=leave;dialog.oncancel=e=>{e.preventDefault();leave()};
    dialog.onkeydown=e=>{
      e.stopPropagation();
      if(e.altKey||e.ctrlKey||e.metaKey||e.key==='Tab')return;
      if(e.repeat){e.preventDefault();return}
      if(e.key==='Escape'||solved&&e.key==='Enter'){e.preventDefault();leave()}
      else if(/^[1-5]$/.test(e.key)){e.preventDefault();pick(Number(e.key)-1)}
      else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();parts[(parts.indexOf(e.target)+(e.key==='ArrowLeft'?4:1))%5].focus();
      }
    };
    draw();document.body.append(dialog);dialog.showModal();
    return leave;
  }
  return {open,picture};
})();
