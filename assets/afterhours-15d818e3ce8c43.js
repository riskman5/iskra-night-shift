// Short games for the office arcade cabinets.
window.iskraAfterhours=(()=>{
  const {min,max,abs,cos,sin,PI,hypot,sqrt,sign}=Math,tau=PI*2;
  const bound=(x,l,h)=>max(l,min(h,x)),gold='#ffda47',white='#f6f7ff';
  let active;
  function open(floor,close,reduce=false){
    if(active)active(false);
    const runner=Number(floor)===5,dialog=document.createElement('dialog');
    const title=runner?'Платёж на ходу':'Разбор по долям';
    dialog.id='afterhours';dialog.setAttribute('aria-label',title);
    dialog.innerHTML=`
<style>
#afterhours[open]{position:fixed;inset:0;display:block;width:100%;height:100%;max-width:none;max-height:none;overflow:hidden;
 margin:0;padding:0;border:0;background:#11182d;color:white;font:550 clamp(15px,1.38vw,21px)/1.3 Onest,Arial,sans-serif;
 user-select:none;touch-action:none;outline:none}
#afterhours [hidden]{display:none!important}
#afterhours canvas{display:block;width:100%;height:100%;position:absolute;inset:0;touch-action:none}
#afterhours button{background:#121833c7;border:1px solid #ffffff3b;color:white;display:grid;place-items:center;
 font:inherit;text-shadow:none;box-shadow:none;padding:0;border-radius:13px;width:44px;height:44px;cursor:pointer}
#afterhours button:focus-visible{outline:2px solid white;outline-offset:3px}
#afterhours button:hover{filter:brightness(1.13)}
#afterhours .ahTop{position:absolute;inset:max(15px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) auto
 max(16px,env(safe-area-inset-left));display:flex;align-items:center;gap:12px;pointer-events:none}
#afterhours .ahTop button{pointer-events:auto}
#afterhours .ahTop .ahExit{font:400 29px Arial}
#afterhours .ahPause:before{content:'';display:block;width:5px;height:14px;border:solid currentColor;border-width:0 3px}
#afterhours .ahScore{margin-right:auto;display:flex;align-items:center;gap:10px;font-weight:720;text-shadow:0 1px 5px #090e26}
#afterhours .ahScore i{background:#ffe375;color:#252235;font:bold 16px Arial;display:grid;place-items:center;
 width:26px;height:26px;border-radius:50%;border:2px solid #f6ba29;text-shadow:none}
#afterhours .ahScore i.piece{border-radius:6px;border-color:#aecfff;background:#3871ff;color:white;transform:rotate(-9deg)}
#afterhours .ahScore small{font-size:.87em;padding-left:6px;color:#dfe3ff;white-space:nowrap}
#afterhours .ahHint{position:absolute;inset:auto 0 0;text-align:center;padding:33px 16px max(16px,env(safe-area-inset-bottom));
 color:white;background:linear-gradient(transparent,#0b102cda);pointer-events:none;font-size:clamp(13px,1.23vw,17px)}
#afterhours .ahPanel{position:absolute;inset:auto 0 0;text-align:center;padding:12vh 14px max(5vh,env(safe-area-inset-bottom));
 background:linear-gradient(transparent,#080e23db 40%,#080d20f7);pointer-events:none}
#afterhours .ahPanel h2{color:white;letter-spacing:-.043em;font-size:clamp(30px,min(6vw,7.5vh),66px);line-height:1.04;margin:0}
#afterhours .ahPanel p{color:#eaf1ff;max-width:37em;margin:12px auto 18px;font-size:clamp(15px,1.45vw,22px);text-wrap:balance}
#afterhours .ahPanel button{display:inline-grid;width:auto;padding:0 32px;background:#ffdd49;color:#131628;
 height:clamp(48px,7vh,68px);font-weight:750;border:0;pointer-events:auto}
@media(max-height:500px){
 #afterhours .ahPanel{padding:9vh 14px 12px}
 #afterhours .ahPanel p{margin:6px auto 10px}
 #afterhours .ahTop{top:8px;gap:7px}
 #afterhours .ahHint{padding-bottom:7px}
}
@media(max-width:410px){#afterhours .ahTop{gap:7px}#afterhours .ahScore{gap:6px}}
</style>
<canvas></canvas><div class="ahTop"><span class="ahScore">
<i class="${runner?'':'piece'}">${runner?'Т':'Ⅳ'}</i><b></b><small></small></span>
<button class="ahPause" aria-label="Пауза"></button><button class="ahExit" aria-label="Выйти">×</button></div>
<div class="ahHint"></div>
<section class="ahPanel"><h2></h2><p></p><button></button></section>`;
    document.body.append(dialog);dialog.showModal();
    const el=s=>dialog.querySelector(s),canvas=el('canvas'),g=canvas.getContext('2d',{alpha:false}),
      panel=el('.ahPanel'),hint=el('.ahHint'),main=el('.ahPanel button'),pause=el('.ahPause');
    const touch=!!navigator.maxTouchPoints||matchMedia('(pointer:coarse)').matches;
    const events=new AbortController(),on=(o,name,fn)=>o.addEventListener(name,fn,{capture:true,signal:events.signal});
    const bg=document.createElement('canvas'),point=e=>[e.clientX,e.clientY];
    const dt=1/120;
    let W,H,scale,game,frame,previous=0,state,time=0,particles=[];
    function repaint(){
      if(frame==null)frame=requestAnimationFrame(loop);
    }
    function disk(x,y,r,c,h=r){
      g.beginPath();g.ellipse(x,y,r,h,0,0,tau);g.fillStyle=c;g.fill();
    }
    function rect(x,y,w,h,c,r=0){
      g.fillStyle=c;
      if(r){g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}else g.fillRect(x,y,w,h);
    }
    function poly(points,c,stroke=0){
      g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
      if(stroke){g.strokeStyle=c;g.lineWidth=stroke;g.stroke()}else{g.closePath();g.fillStyle=c;g.fill()}
    }
    function label(text,x,y,size,color=white){
      g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';
      g.font='800 '+size+'px Onest,Arial,sans-serif';g.fillText(text,x,y);
    }
    function glow(x,y,r,c){
      const d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,c);d.addColorStop(1,c.slice(0,7)+'00');
      disk(x,y,r,d);
    }
    function pop(x,y,color,n=12){
      if(reduce)n=3;
      for(let i=0;i<n;i++)particles.push({x,y,vx:Math.random()*240-120,vy:-Math.random()*210,r:2+Math.random()*4,t:.32+Math.random()*.37,color});
    }
    function score(main,detail){
      el('.ahScore b').textContent=main;el('.ahScore small').textContent=detail;
    }
    function phase(value){
      state=dialog.dataset.state=value;
      pause.hidden=value!=='play';hint.hidden=value!=='play';panel.hidden=value==='play';
      repaint();
    }
    function show(value,name,text,button){
      phase(value);el('h2').textContent=name;el('p').textContent=text;main.textContent=button;
      main.focus({preventScroll:true});
    }
    function finish(ok,text){
      if(ok&&runner)window.iskraMilestone?.('runner');
      show(ok?'win':'loss',ok?(runner?'Платёж прошёл!':'Всё по долям!'):(runner?'Новый забег?':'Ещё попытка?'),text,'Сыграть ещё');
    }
    function begin(){
      if(state==='play')return;
      if(state!=='pause'){time=remaining=0;particles=[];game.reset()}
      previous=0;phase('play');dialog.focus({preventScroll:true});
    }
    function suspend(){
      if(state==='play'){game.cancel();show('pause','Пауза',hint.textContent,'Продолжить')}
    }
    function shutdown(notify=true){
      if(!active)return;
      active=null;events.abort();watch.disconnect();cancelAnimationFrame(frame);
      dialog.close();dialog.remove();if(notify)close();
    }
    // Generate the distant skyline once per viewport. Only foreground
    // lights, the track and moving objects are repainted every frame.
    function city(){
      bg.width=canvas.width;bg.height=canvas.height;
      const c=bg.getContext('2d',{alpha:false});c.scale(scale,scale);
      const h=H*(runner?.39:.735),unit=min(W,H),sunX=W*(runner?.69:.333),sunY=h*.52;
      let n=48721;
      const rand=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
      function bar(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
      const sky=c.createLinearGradient(0,0,0,h);
      for(const [t,col] of [[0,'#0d1331'],[.32,'#3a397a'],[.58,'#985997'],[.8,'#f48979'],[1,'#272d59']])sky.addColorStop(t,col);
      bar(0,0,W,H,sky);
      const r=unit*.077,halo=c.createRadialGradient(sunX,sunY,r,sunX,sunY,4.6*r);
      halo.addColorStop(0,'#ffbe7aca');halo.addColorStop(1,'#ff986000');
      bar(0,0,W,h,halo);
      for(let i=0;i<106;i++)bar(rand()*W,rand()*h*.54,1.25,1.25,i%4?'#fffdde87':'#ffefb7');
      c.fillStyle='#ffedc0';c.beginPath();c.arc(sunX,sunY,r,0,tau);c.fill();
      for(let i=0;i<30;i++)bar(rand()*W-unit*.15,h*(.43+rand()*.32),unit*(.03+.19*rand()),.4+rand()*1.7,'#ffc8b93a');

      // Stepped glass facades, antenna beacons and lit floors. The skyline
      // is baked into the same single backing canvas on each resize.
      const quay=runner?h:H*.59+min(W/14.7,H*.106)*1.7;
      for(let layer=0;layer<3;layer++){
        const color=['#845783','#393964','#171f43'][layer];
        for(let x=-4;x<W;){
          const w=(.038+rand()*.08)*unit;
          const silhouette=abs(x+w*.5-sunX)<1.5*r;
          const y=h*max(silhouette?.665:.24,.39+layer*.156+rand()*.248-(rand()>.78?.22:0));
          const edge=x+w*.7;
          bar(x,y,w,quay-y,color);
          if(rand()>.53){
            bar(x+w*.14,y-w*.18,w*.72,w*.2,color);
            bar(x+w*.45,y-w*.52,1.2,w*.49,color);
            bar(x+w*.45-1,y-w*.52,3,2,'#ff9774');
          }
          bar(edge,y,w*.3,quay-y,'#080c2e50');
          bar(x,y,w,1,layer?'#ffb48e90':'#ffd5b155');
          if(!layer){x+=w+1;continue}
          const step=max(4,unit*.011),ribbon=rand()>.55;
          if(ribbon){
            bar(x+w*.08,y,w*.046,quay-y,'#94b4ff61');
            bar(x+w*.2,y,w*.04,quay-y,'#94b4ff33');
          }
          for(let b=y+4;b<quay-1;b+=step){
            if(ribbon&&rand()>.65)bar(x,b,w*.7,1,'#a5baff4a');
            for(let a=x+(ribbon?.34*w:3);a<x+w-step*.58;a+=step*.78){
              if(rand()>.42)continue;
              bar(a,b,step*.43,step*.43,rand()>.73?'#ffc289c7':'#92baff69');
            }
          }
          x+=w+1;
        }
      }
      if(runner){
        const water=c.createLinearGradient(0,h,0,H);
        water.addColorStop(0,'#534378');water.addColorStop(.26,'#282e60');water.addColorStop(1,'#0b112e');
        bar(0,h,W,H,water);bar(0,h,W,2,'#ffb17985');
        for(let i=0;i<56;i++){
          const x=i%5?rand()*W:sunX+(rand()-.5)*r*1.9,span=H*(.12+rand()*.39);
          const col=i%5?['#a6cbff','#ffbf89','#9777e9'][i%3]:'#ffb170';
          for(let j=0;j<span;j+=2+rand()*5){
            c.globalAlpha=(1-j/span)*(.06+rand()*.5);
            bar(x+(rand()-.5)*(8+j*.13),h+j,3+rand()*16,1.35,col);
          }
        }
        c.globalAlpha=1;
        // In reduced motion the road does not bend. Cache it with the skyline.
        if(reduce)game.road(c);
      }else{
        const m=max(60,unit*.085),shade=c.createLinearGradient(0,m,0,quay);
        shade.addColorStop(0,'#181d433b');shade.addColorStop(1,'#10132d92');
        bar(0,m,W,quay-m,shade);bar(0,0,W,m,'#11182e');
        bar(0,m,W,3,'#687eab');bar(0,m+3,W,5,'#151b37');
        for(let i=0;i<4;i++){
          const x=W*i/4;
          bar(x+W*.05,m-3,W*.15,3,'#cee6ff');
          bar(x,m,unit*.035,quay,'#9bbef214');
          bar(x-4,0,8,quay,'#15203e');bar(x-5,0,2,quay,'#586791');
          bar(x+3,m+7,1,quay,'#ebb7b478');
        }
        bar(W-5,0,5,quay,'#15203e');
        const ground=c.createLinearGradient(0,quay,0,H);
        ground.addColorStop(0,'#48517e');ground.addColorStop(.4,'#22284b');ground.addColorStop(1,'#0c1330');
        bar(0,quay-2,W,H,ground);
        c.strokeStyle='#accaff22';c.lineWidth=1;c.beginPath();
        for(let i=-14;i<=14;i++){
          c.moveTo(W*(.5+i*.054),quay);c.lineTo(W*(.5+i*.155),H);
        }
        for(let y=quay+9;y<H;y+=(y-quay)*.67){c.moveTo(0,y);c.lineTo(W,y)}
        c.stroke();
        bar(0,quay,W,3,'#accaff');bar(0,quay+4,W,9,'#171c37');
        for(let x=0;x<W;x+=32)bar(x,quay+7,18,2,'#fbab53');
      }
    }
    function runGame(){
      let lane,x,y,vy,travel,items,lives,coins,immune,drag;
      const goal=18,end=515;
      hint.textContent=touch?'Свайп вбок — сменить полосу. Касание — прыжок.':'← и → — сменить полосу     ·     Пробел — прыжок';
      const report=()=>score(coins+' / '+goal,'♥'.repeat(lives));
      function reset(){
        lane=x=y=vy=travel=coins=immune=0;lives=3;items=[];drag=null;
        const route=[0,1,1,0,-1,0,1,0,-1,-1,0,1,0,0,-1,0,1,1,0,-1,0];
        route.forEach((v,i)=>{
          const z=8+i*24;
          for(const d of [0,5,10])items.push({z:z+d,lane:v,coin:true});
          const free=route[i+1]??0;
          if(i%4===2||i%5===1)items.push({z:z+16,lane:v,bar:true});
          else for(let j=-1;j<=1;j++)if(j!==free&&(i%3||j!==v))items.push({z:z+16,lane:j,bar:i%2===1&&j===v});
        });
        report();
      }
      const move=step=>{lane=bound(lane+step,-1,1)};
      const jump=()=>{if(y<=.001)vy=7.65};
      function key(k){
        if(['ArrowLeft','KeyA'].includes(k))move(-1);
        if(['ArrowRight','KeyD'].includes(k))move(1);
        if(['ArrowUp','KeyW','Space','Enter'].includes(k))jump();
      }
      function project(a,d){
        const z=1/(1+max(-3,d)*.108),laneWidth=min(W*.284,H*.336);
        const bend=reduce?0:sin((d+travel)*.017)*.085*min(W,H*1.6)*(1-z);
        return [W*.5+laneWidth*a*z+bend,H*(.321+.512*z),laneWidth*z];
      }
      function step(dt){
        const speed=13+travel*.026;
        travel+=speed*dt;immune=max(0,immune-dt);
        x+=bound(lane-x,-6.8*dt,6.8*dt);
        vy-=19*dt;y=max(0,y+dt*vy);if(y===0)vy=0;
        for(const it of items){
          if(it.gone||it.z>travel+.5||it.z<travel-1||abs(x-it.lane)>.54)continue;
          if(!it.coin&&it.bar&&y>.55){it.gone=true;continue}
          it.gone=true;const [px,py]=project(x,0);
          if(it.coin){coins++;pop(px,py-H*.09,gold,7)}
          else if(!immune){lives--;immune=1.28;pop(px,py-H*.08,'#ff7369',18)}
          report();
          if(!lives){finish(false,'Собрано монет — '+coins+'. Красные барьеры можно перепрыгнуть.');return}
        }
        if(travel>=end)finish(coins>=goal,'Монет на финише — '+coins+'. Для оплаты нужно '+goal+'.');
      }
      function goat(px,py,w){
        disk(px,py,w*.29,'#090d2b8f',w*.094);
        g.save();g.translate(px,py-y*w*.38);g.scale(w/180,w/180);
        if(immune&&sin(time*21)>0)g.globalAlpha=.54;
        const kick=state==='play'&&!reduce?sin(time*16):0;
        for(const side of [-1,1]){
          const h=kick*side*15;
          rect(17*side-7,-50+h,14,43,'#dbc9b0',7);
          rect(17*side-8,-15+h,16,15,'#2a2441',6);
        }
        g.translate(0,-abs(kick)*5);
        disk(0,-61,35,'#d7bda2',40);disk(-1,-68,34,'#fff2dc',37);
        disk(0,-61,11,'#e1c4aa',14);disk(0,-65,9,'white',13);
        for(const side of [-1,1]){
          g.save();g.scale(side,1);
          poly([[28,-129],[63,-137],[52,-117],[31,-109]],'#fbe5c2');
          poly([[34,-125],[55,-131],[41,-118]],'#df866c');
          g.beginPath();g.moveTo(12,-132);g.quadraticCurveTo(13,-153,31,-172);
          g.quadraticCurveTo(32,-136,25,-124);g.fillStyle='#774737';g.fill();
          poly([[17,-144],[26,-139]],'#d59c62',4);g.restore();
        }
        disk(0,-118,37,'#e3bea4',33);disk(-1,-122,36,'#fff4df',31);
        poly([[-24,-93],[-46,-78+kick*7],[-59,-88+kick*6],[-46,-58+kick*7],[-23,-73]],'#e9334c');
        rect(-36,-101,72,19,'#b02137',9);rect(-36,-102,72,12,'#fc5443',6);
        rect(15,-102,6,16,gold,2);g.restore();
      }
      function road(ctx){
        // Trace continuous bands along a shared centreline. Subdividing
        // the surface into individual quads left seams at fractional DPR.
        const rows=[];
        for(let i=0;i<=36;i++)rows.push(project(0,-3+68*(i/36)**1.5));
        function band(l,r,color){
          ctx.beginPath();
          for(const [x,y,w] of rows)ctx.lineTo(x+l*w,y);
          for(let i=rows.length-1;i>=0;i--){
            const [x,y,w]=rows[i];ctx.lineTo(x+r*w,y);
          }
          ctx.closePath();ctx.fillStyle=color;ctx.fill();
        }
        const asphalt=ctx.createLinearGradient(0,H*.37,0,H);
        asphalt.addColorStop(0,'#706397');asphalt.addColorStop(.35,'#384474');asphalt.addColorStop(1,'#161f41');
        band(-1.76,1.76,asphalt);band(-.49,.49,'#b8cdff15');
        for(const s of [-1,1]){
          band(s*.48,s*.51,'#a6bdea');
          band(s*1.51,s*1.73,'#141d3c');band(s*1.56,s*1.6,'#7ecaff');
          band(s*1.32,s*1.51,'#75c2ff1e');band(s*1.46,s*1.5,'#99deff86');
        }
      }
      function paint(){
        if(!reduce)road(g);
        for(let i=11;i>=0;i--){
          const d=i*6-travel%6,[x,y,w]=project(0,d);
          if(d<-2)continue;
          for(const s of [-1,1]){
            const a=x+s*1.61*w;
            poly([[a-s*.12*w,y],[a-s*.28*w,y],[a-s*.19*w,y+w*.38],[a-s*.12*w,y+w*.38]],'#ffc49040');
            rect(a-w*.037,y-w*.63,w*.074,w*.65,'#111936');
            rect(a-w*.035,y-w*.6,w*.07,w*.29,'#ffbd5b');
            rect(a-w*.018,y-w*.59,w*.036,w*.24,'#fff7da');
            glow(a,y-w*.47,w*.29,'#ffab4a80');
          }
        }
        if(end-travel<70){
          const [p,q,w]=project(0,end-travel);
          rect(p-1.6*w,q-1.8*w,w*3.2,w*.46,gold);label('T-Pay',p,q-w*1.57,.34*w,'#121831');
          for(const s of [-1,1])rect(p+(s*1.56-.04)*w,q-1.4*w,.08*w,1.4*w,gold);
        }
        for(let i=items.length-1;i>=0;i--){
          const it=items[i],d=it.z-travel;if(d<-.95||d>55||it.gone)continue;
          const [a,b,w]=project(it.lane,d);
          disk(a,b,.31*w,'#0f1938ad',.085*w);
          if(it.coin){
            const r=w*.2,h=b-.32*w;
            const spin=reduce?1:.75+.25*cos(time*5+it.z*.42);
            glow(a,h,r*1.9,'#ffd04da8');
            g.save();g.translate(a,h);g.scale(spin,1);
            disk(0,0,r,'#ad6015');disk(0,-2,r*.91,gold);disk(0,-2,r*.74,'#ffb826');
            label('Т',0,-1,r*1.21,'#663a0b');g.restore();
          }else{
            const h=w*(it.bar?.4:1.09);
            rect(a-.41*w,b-h,.82*w,h,'#70263e',w*.04);
            rect(a-.4*w,b-h,.8*w,h*.87,'#e84644',w*.04);
            rect(a-.4*w,b-h,.8*w,w*.037,'#ffa58a');
            if(it.bar){
              for(let j=-1;j<=1;j++)poly([[a+(j*.24-.11)*w,b-.11*w],[a+(j*.24+.05)*w,b-.32*w]],white,.076*w);
            }else{
              rect(a-.3*w,b-h*.77,.6*w,.42*w,'#431f3a',.035*w);
              label('×',a,b-h*.575,w*.52,white);
            }
          }
        }
        goat(...project(x,0));
        rect(0,0,W,4,'#ffffff3b');rect(0,0,W*travel/end,4,gold);
      }
      return {reset,step,paint,road,key,cancel(){drag=null},down(x,y){drag=[x,y]},move(){},up(a,b){
        if(!drag)return;
        const dx=a-drag[0],dy=b-drag[1];drag=null;
        if(abs(dx)>22&&abs(dx)>abs(dy))move(sign(dx));else jump();
      }};
    }
    function throwGame(){
      const ox=2.06,oy=1.64,gravity=9.81,r=.35;
      let blocks,ball,drag,angle,speed,hits,left,flight,u,baseUnit,floorY,delay;
      const X=x=>W*.5+(x-7.35)*u,Y=y=>floorY-y*u;
      const report=()=>score(hits+' / 4','Бросков — '+left);
      function resize(){
        baseUnit=min(W/14.7,H*.106);
        floorY=H*.59+baseUnit*1.7;
      }
      function reset(){
        blocks=[];hits=0;left=4;ball=drag=null;flight=delay=0;angle=.72;speed=9.4;
        hint.textContent=touch?'Потяни влево и вниз, затем отпусти.':'Тяни влево и вниз или задай угол ↑ ↓ и силу ← →. Пробел — бросок.';
        function box(x,y,w,h,kind){
          blocks.push({x,y,w,h,kind,vx:0,vy:0,inverseMass:1/(w*h),dead:false});
        }
        for(const [x,h] of [[9.02,.92],[12.25,1.66]]){
          for(const d of [-.49,.49])box(x+d,h*.5,.34,h,'post');
          box(x,h+.13,1.88,.26,'tray');
          box(x,h+.82,1.12,1.12,'tile');
          box(x,h+1.94,1.12,1.12,'tile');
        }
        report();
      }
      function shatter(a){
        if(a.dead)return;
        a.dead=true;
        if(a.kind==='tile'){
          hits++;report();
          // At 4/4 the shot is won, even if the player leaves during the falling pieces.
          if(hits===4){delay=.56;window.iskraMilestone?.('throw')}
        }
        pop(X(a.x),Y(a.y),a.kind==='tile'?'#5595ff':'#ffb461',18);
        pop(X(a.x),Y(a.y),white,6);
      }
      const launch=()=>({x:ox,y:oy,vx:cos(angle)*speed,vy:sin(angle)*speed});
      function fire(){
        if(flight||!left)return;
        drag=null;ball=launch();dialog.dataset.hit='';
        flight=.001;left--;report();
      }
      function key(k){
        if(flight)return;
        if(k==='Space'||k==='Enter')fire();
        if(k==='ArrowUp'||k==='KeyW')angle=min(1.33,angle+.04);
        if(k==='ArrowDown'||k==='KeyS')angle=max(-.17,angle-.04);
        if(k==='ArrowRight'||k==='KeyD')speed=min(12.2,speed+.4);
        if(k==='ArrowLeft'||k==='KeyA')speed=max(3,speed-.4);
      }
      function move(x,y){
        if(!drag)return;
        const dx=drag[0]-x,dy=y-drag[1],pull=hypot(dx,dy);
        if(pull<7)return;
        angle=bound(Math.atan2(dy,max(0,dx)),-.17,1.33);
        speed=3+9.2*min(1,pull/bound(baseUnit*2.35,48,188));
      }
      // Resolve the shortest penetration first. Weight is proportional
      // to the face area, so a toppled stack can break its own supports.
      function collide(a,b,breakBlock){
        const dx=a.x-b.x,dy=a.y-b.y;
        const overlapX=(a.w+b.w)*.5-abs(dx),overlapY=(a.h+b.h)*.5-abs(dy);
        if(overlapX<=0||overlapY<=0)return;
        const vertical=overlapY<=overlapX,nx=vertical?0:(dx<0?-1:1),ny=vertical?(dy<0?-1:1):0;
        const weight=a.inverseMass+b.inverseMass,sep=min(overlapX,overlapY)/weight;
        a.x+=nx*sep*a.inverseMass;a.y+=ny*sep*a.inverseMass;
        b.x-=nx*sep*b.inverseMass;b.y-=ny*sep*b.inverseMass;
        const impact=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
        if(impact<=0)return;
        const impulse=impact*(impact>1?1.12:1)/weight;
        a.vx+=nx*impulse*a.inverseMass;a.vy+=ny*impulse*a.inverseMass;
        b.vx-=nx*impulse*b.inverseMass;b.vy-=ny*impulse*b.inverseMass;
        if(vertical){
          const friction=bound((b.vx-a.vx)/weight,-impulse*.42,impulse*.42);
          a.vx+=friction*a.inverseMass;b.vx-=friction*b.inverseMass;
        }
        if(impact>3.1)breakBlock(vertical?(ny>0?a:b):(abs(a.vx)>abs(b.vx)?b:a));
      }
      function strike(ball,b,preview){
        const dx=ball.x-bound(ball.x,b.x-b.w*.5,b.x+b.w*.5);
        const dy=ball.y-bound(ball.y,b.y-b.h*.5,b.y+b.h*.5);
        const d=hypot(dx,dy);if(!d||d>=r)return;
        const nx=dx/d,ny=dy/d,impact=(b.vx-ball.vx)*nx+(b.vy-ball.vy)*ny;
        const breaks=impact>1.92;
        if(preview)return {kind:b.kind,breaks};
        if(breaks){
          shatter(b);ball.vx*=.55;ball.vy*=.48;return;
        }
        ball.x+=nx*(r-d);ball.y+=ny*(r-d);
        if(impact<=0)return;
        const push=1.3*impact/(1+b.inverseMass);
        ball.vx+=nx*push;ball.vy+=ny*push;
        b.vx-=nx*push*b.inverseMass;b.vy-=ny*push*b.inverseMass;
      }
      // Predict the first contact on a private stack. Use exactly the same
      // gravity, settling, rounded corners and 120 Hz steps as a real shot.
      const discard=b=>{b.dead=true};
      function advance(ball,blocks,preview=false){
        const breakBlock=preview?discard:shatter;
        ball.vy-=gravity*dt;ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
        if(ball.y<r){
          if(preview)return 'ground';
          ball.y=r;ball.vy=abs(ball.vy)*.36;ball.vx*=.85;
        }
        for(const b of blocks){
          if(b.dead)continue;
          b.vy-=gravity*dt;b.y+=b.vy*dt;b.x+=b.vx*dt;
          if(b.x>14.68||b.x<0)breakBlock(b);
          else{
            const hit=strike(ball,b,preview);
            if(hit)return hit;
          }
        }
        for(let pass=0;pass<6;pass++)for(let i=0;i<blocks.length;i++){
          const b=blocks[i];if(b.dead)continue;
          if(b.y<b.h*.5){
            if(b.vy<-2.84){breakBlock(b);continue}
            b.y=b.h*.5;b.vy=max(0,-b.vy*.08);b.vx*=.91;
          }
          for(let j=i+1;j<blocks.length&&!b.dead;j++)if(!blocks[j].dead)collide(b,blocks[j],breakBlock);
        }
      }
      function aim(){
        const shot=launch(),stack=blocks.map(b=>({...b}));
        let hit='';
        for(let i=1;i<=360;i++){
          const contact=advance(shot,stack,true);
          if(shot.x>14.8||contact==='ground')break;
          const x=X(shot.x),y=Y(shot.y);
          if(contact){
            hit=contact.kind;
            if(contact.breaks)glow(x,y,max(12,u*.44),'#ffdc76ca');
            disk(x,y,max(5,u*.136),'#1b2042');
            disk(x,y,max(3.7,u*.097),contact.breaks?gold:white);
            if(!contact.breaks)disk(x,y,max(2,u*.06),'#1b2042');
            break;
          }
          if(i%9===0){
            disk(x,y,max(2.5,u*.062),'#10113baf');disk(x,y,max(1.5,u*.038),white);
          }
        }
        if(dialog.dataset.hit!==hit)dialog.dataset.hit=hit;
      }
      function step(dt){
        if(!flight)return;
        flight+=dt;
        if(delay>0){
          delay-=dt;
          if(delay<=0){finish(true,'Синие кубы разбиты. Осталось бросков — '+left+'.');return}
        }
        advance(ball,blocks);
        if(delay>0)return;
        const settled=ball.x>15||ball.x<0||ball.y<.36&&hypot(ball.vx,ball.vy)<.75;
        if((flight>2.65||settled&&flight>1.2)&&
          (flight>3.5||blocks.every(b=>b.dead||hypot(b.vx,b.vy)<.2))){
          flight=0;ball=null;
          if(!left)finish(false,'Разбито кубов — '+hits+' из 4. Попробуй выбить нижний куб в каждой башне.');
        }
      }
      function drawBlock(b){
        const x=X(b.x-b.w/2),y=Y(b.y+b.h/2),w=b.w*u,h=b.h*u;
        if(b.kind==='tile'){
          const c=g.createLinearGradient(x,y,x+w,y+h);
          c.addColorStop(0,'#61bfff');c.addColorStop(.52,'#3276fc');c.addColorStop(1,'#2948ea');
          rect(x,y,w,h,'#142979',.12*u);rect(x,y,w,h*.93,c,.12*u);
          rect(x+.087*w,y,w*.82,h*.032,'#bbfaff',.03*u);
          poly([[x+w*.065,y+h*.129],[x+w*.93,y+h*.129],[x+w*.16,y+h*.44]],'#bfefff46');
          rect(x+.088*w,y+.875*h,.8*w,.019*h,'#77afff',.01*u);
          for(let j=0;j<4;j++)rect(x+w*(.21+j*.157),y+h*(.32-.032*j),.103*w,h*.37,'white',.015*w);
        }else{
          rect(x,y,w,h,'#82432e',.03*u);rect(x,y,w,h-.056*u,'#ef9849',.03*u);
          rect(x,y,w,u*.04,'#ffec9f');
          if(b.kind==='tray'){
            for(let i=1;i<8;i++)poly([[x+(i-.7)*w/8,y+h*.76],[x+i*w/8,y]],'#773f32',u*.09);
          }else{
            rect(x+.05*u,y+.044*u,.09*u,h-.1*u,'#ffbf6a');
            for(const t of [.1,.9])disk(x+w*.5,y+h*t,.039*u,'#814433');
          }
        }
      }
      function paint(){
        // Keep the full arc below the score even on a landscape phone.
        const peak=oy+max(0,sin(angle)*speed)**2/(2*gravity);
        u=min(baseUnit,(floorY-min(67,H*.24))/(peak+r));
        if(state==='play'){
          const middle=floorY+(H-floorY)*.35,span=min(W*.48,216);
          const size=bound(H*.029,12,17);
          const power=(speed-3)/9.2;
          label(Math.round(angle*180/PI)+'°',W*.5-span*.5-31,middle,size);
          label(Math.round(power*100)+'%',W*.5+span*.5+31,middle,size,gold);
          for(let i=0;i<20;i++){
            const h=i%5?size*.53:size*.95;
            rect((W-span)*.5+i*span/20,middle-h*.5,span/30,h,i<Math.round(power*20)?gold:'#96acd3a1',1);
          }
        }
        for(const b of blocks)if(!b.dead){
          if(b.y<1)disk(X(b.x),floorY,u*b.w,'#100d2b88',u*.053);
          drawBlock(b);
        }
        const tension=drag&&state==='play'?.94*(speed-3)/9.2:0;
        const bx=ball?ball.x:ox-cos(angle)*tension,by=ball?ball.y:oy-sin(angle)*tension;
        if(!flight)aim();
        const sx=X(ox);
        disk(sx,floorY,u*.93,'#11112d99',u*.12);
        rect(sx-u*.76,Y(.26),1.52*u,.26*u,'#151834',.07*u);
        rect(sx-u*.69,Y(.31),1.38*u,.19*u,'#6f7fa6',.06*u);
        for(const side of [1,-1]){
          const arm=sx+side*.52*u;
          const path=[[sx,Y(.29)],[sx,Y(.8)],[arm,Y(1.29)],[arm,Y(1.76)]];
          poly(path,'#171931',u*.31);poly(path,'#64729a',u*.25);poly(path,'#a2b3d5',u*.108);
          rect(arm-.165*u,Y(1.79),u*.33,u*.26,gold,.04*u);
          if(!flight)poly([[arm,Y(1.67)],[X(bx),Y(by)]],'#f96756',.12*u);
        }
        disk(sx,Y(.65),u*.22,'#20264f');disk(sx,Y(.65),u*.12,gold);
        if(bx<15){
          const x=X(bx),y=Y(by);
          glow(x,y,u*.69,'#ffb72c7f');
          disk(x,y,u*r,'#a35311');disk(x,y-.04*u,u*r*.96,'#ffae22');
          disk(x-.029*u,y-.08*u,u*r*.84,gold);
          disk(x-u*.13,y-u*.23,u*.074,'#ffffd3',u*.05);
        }
      }
      return {reset,paint,step,resize,key,get moving(){return !!flight},cancel(){drag=null},
        down(x,y){if(!flight)drag=[x,y]},move,
        up(x,y){if(!drag)return;move(x,y);if(drag[0]-x>8)fire();drag=null}};
    }

    function resize(){
      const w=max(1,dialog.clientWidth),h=max(1,dialog.clientHeight);
      const ratio=min(devicePixelRatio,2,sqrt(2350000/(w*h)));
      if(W===w&&H===h&&scale===ratio)return;
      game.cancel();W=w;H=h;scale=ratio;
      canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);
      g.setTransform(scale,0,0,scale,0,0);
      city();game.resize?.();repaint();
    }
    game=runner?runGame():throwGame();
    const watch=new ResizeObserver(resize);
    resize();game.reset();watch.observe(dialog);active=shutdown;
    show('ready',title,runner?'Собери 18 монет до финиша. Перепрыгивай барьеры и обегай высокие блоки.':
      'Разбей четыре синих куба за четыре броска. Потяни шар влево и вниз, затем отпусти.',runner?'Бежать':'К броску');
    el('.ahExit').onclick=()=>shutdown();
    pause.onclick=suspend;main.onclick=begin;
    // A second finger does not produce a click while the first holds
    // the aim or lane. Allow sliding off the original button to cancel.
    on(dialog,'pointerup',e=>{
      if(e.pointerType!=='touch'||e.isPrimary)return;
      const button=e.target.closest('button');
      if(button?.contains(document.elementFromPoint(e.clientX,e.clientY)))button.click();
    });
    dialog.oncancel=e=>{e.preventDefault();shutdown()};
    on(window,'blur',e=>{if(e.target===window)suspend()});
    on(document,'visibilitychange',()=>{if(document.hidden)suspend()});
    on(window,'keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||e.code==='Tab')return;
      e.stopImmediatePropagation();
      const code=e.code==='NumpadEnter'?'Enter':e.code;
      if(['Enter','Space'].includes(code)&&document.activeElement?.tagName==='BUTTON'&&
        dialog.contains(document.activeElement)&&document.activeElement!==main)return;
      e.preventDefault();
      if(e.repeat&&(runner||!/^Arrow|^Key[AWSD]$/.test(code)))return;
      if(code==='Escape')shutdown();
      else if(code==='KeyP'&&state==='play')suspend();
      else if(state==='play'){game.key(code);repaint()}
      else if(['Space','Enter','KeyP'].includes(code))begin();
    });
    on(canvas,'pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      e.preventDefault();
      if(state!=='play'){if(state==='ready')begin();return}
      canvas.setPointerCapture(e.pointerId);game.down(...point(e));repaint();
    });
    // Touch implicitly captures even a pointer ignored by pointerdown.
    const controlsGame=e=>e.isPrimary&&state==='play'&&canvas.hasPointerCapture(e.pointerId);
    on(canvas,'pointermove',e=>{if(controlsGame(e)){game.move(...point(e));repaint()}});
    on(canvas,'pointerup',e=>{if(controlsGame(e)){game.up(...point(e));repaint()}});
    on(canvas,'lostpointercapture',e=>{if(e.isPrimary){game.cancel();repaint()}});
    on(canvas,'pointercancel',e=>{if(e.isPrimary){game.cancel();repaint()}});
    let remaining=0;
    const moving=()=>state==='play'&&(runner||game.moving||particles.length);
    function loop(now){
      const elapsed=previous?min((now-previous)/1000,.065):0;
      previous=now;
      if(moving()){
        remaining+=elapsed;
        while(remaining>=dt&&state==='play'){
          remaining-=dt;time+=dt;game.step(dt);
          particles=particles.filter(p=>{
            p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=410*dt;p.t-=dt;
            return p.t>0;
          });
        }
      }
      g.drawImage(bg,0,0,W,H);game.paint();
      for(const p of particles){g.globalAlpha=min(1,p.t*4);rect(p.x,p.y,p.r,p.r,p.color)}
      g.globalAlpha=1;
      // Sleep on static screens and while aiming. The next input or resize
      // requests one fresh frame without advancing physics by the idle time.
      frame=null;
      if(moving())repaint();else previous=0;
    }
  }
  return {open};
})();
