/* Winter garden · singles padel. Court coordinates are metres, measured
   from the near baseline. Keep the same scene on devices without WebGL. */
window.iskraGarden={open(opts={}){
  if(document.querySelector('#garden'))return;
  const root=document.createElement('dialog');
  root.id='garden';root.setAttribute('aria-label','Падел в зимнем саду');
  root.innerHTML='<style>'+
    '#garden[open]{--side:max(2.6vw,14px,env(safe-area-inset-left));--gold:#ffdf6e;position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;overflow:hidden;padding:0;margin:0;border:0;background:#101630;color:white;font:600 clamp(15px,2.1vh,21px)/1.25 Onest,Arial,sans-serif;touch-action:none;user-select:none}'+
    '#garden canvas{display:block;width:100%;height:100%;touch-action:none}'+
    '#garden :is(header,footer){position:absolute;left:var(--side);right:max(var(--side),env(safe-area-inset-right));display:flex;align-items:center;gap:8px;pointer-events:none;text-shadow:0 2px 6px #000}'+
    '#garden header{top:max(12px,env(safe-area-inset-top))}#garden footer{bottom:max(15px,env(safe-area-inset-bottom))}'+
    '#garden :is(button,b,strong){font:inherit}#garden button{cursor:pointer;pointer-events:auto;color:#fff;border:1px solid #eef5ff55;background:#112444d9;border-radius:12px;min-width:44px;min-height:44px;padding:0 .9em;touch-action:none;box-shadow:0 3px 8px #0003}'+
    '#garden header button{display:grid;place-items:center;padding:0;font-size:21px}#garden button svg{width:24px;height:24px;fill:currentColor}'+
    '#garden button.primary{background:#ffdf67;color:#211623;border-color:#ffe8a6;font-weight:780}#garden button:active{transform:translateY(2px)}#garden button:focus-visible{outline:3px solid white;outline-offset:3px}'+
    '#garden output{display:flex;align-items:center;gap:.48em;margin-right:auto;font-size:1.04em}#garden output b{font-size:1.62em;font-weight:800;font-variant-numeric:tabular-nums}#garden output :first-child,#garden output :nth-child(2){color:var(--gold)}'+
    '#garden footer b{margin-right:auto;max-width:60%;text-wrap:balance}#garden footer button{font-size:1.1em;min-width:6em;min-height:clamp(46px,7vh,65px)}'+
    '#garden aside{position:absolute;inset:0;display:grid;place-items:center;padding:18px;background:#050a1cc4;overflow:auto;touch-action:pan-y}#garden section{width:min(27em,92vw);text-shadow:0 2px 8px #000}'+
    '#garden h2{color:#ffe285;margin:0 0 .45em;font:800 2em/1.1 Onest,Arial,sans-serif;letter-spacing:-.03em}#garden p{font-weight:500;line-height:1.4;margin:.8em 0;white-space:pre-line}#garden section button{margin:8px 8px 0 0}'+
    '#garden [hidden]{display:none!important}@media(max-width:580px){#garden header{gap:5px}#garden output{gap:.32em;font-size:14px}#garden footer button{min-width:5em;padding:0 .54em;font-size:15px}#garden footer b{font-size:13px}}'+
    '@media(max-height:490px){#garden footer{bottom:max(6px,env(safe-area-inset-bottom))}#garden header{top:max(4px,env(safe-area-inset-top))}#garden h2{font-size:1.55em}#garden aside{padding:10px}}'+
    '</style><canvas aria-label="Искра внизу, Павел на дальней половине корта"></canvas>'+
    '<header><output aria-label="Счёт"><span>Искра</span><b>0</b> : <b>0</b><span>Павел</span></output>'+
    '<button aria-label="Как играть">?</button><button aria-label="Пауза"><svg viewBox="0 0 24 24"><path d="M5 4h5v16H5zM14 4h5v16h-5z"/></svg></button>'+
    '<button aria-label="Выйти из сада"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M6 18 18 6" stroke="white" stroke-width="2.4" stroke-linecap="round"/></svg></button></header>'+
    '<footer><b></b><button hidden>Свеча</button><button class="primary">Подать</button></footer>'+
    '<aside hidden><section><h2></h2><p></p><button class="primary"></button><button>Выйти</button></section></aside>';
  document.body.append(root);root.showModal();
  const el=q=>root.querySelector(q);
  const [help,pause,exit,lob,hit,again,leave]=root.querySelectorAll('button');
  const [own,away]=root.querySelectorAll('output b');
  const shade=el('aside'),hint=el('footer b'),canvas=el('canvas');
  const backdrop=document.createElement('canvas');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch=matchMedia('(pointer:coarse)').matches;
  const {sin,cos,abs,min,max,PI,hypot,sqrt}=Math;
  const tau=2*PI,clamp=(n,a,b)=>max(a,min(b,n)),mix=(a,b,t)=>a+(b-a)*t;
  let c,W,H,mid,top,bottom,unit,vert,scale,pixel,raf,last=0,clock=0,closed=false;
  const depth=y=>1/(1+.036*y);
  const X=(x,y)=>mid+unit*x*depth(y), Y=(y,z=0)=>bottom-((bottom-top)*.086*y+z*vert)*depth(y);
  const P=(x,y,z=0)=>[X(x,y),Y(y,z)];
  const grad=(x,y,w,h,...colors)=>{
    const g=c.createLinearGradient(x,y,w,h);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  };
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function oval(x,y,w,h,color,a=0){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill();
  }
  function poly(points,fill,stroke,width=1){
    c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
  }
  const line=(a,b,color,width)=>poly([a,b],null,color,width);
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    rect(x-r,y-r,2*r,2*r,g);
  }
  function text(s,x,y,size,color='#fff',weight=750){
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;
    c.font=weight+' '+size+'px Onest,Arial,sans-serif';c.fillText(s,x,y);
  }
  function spot(x,y,r){
    glow(x,y,r*6,'#ffb32da8');oval(x,y,r,r*1.14,'#ffef9f');oval(x,y,r*.54,r*.6,'#fffef2');
  }
  function scenery(){
    let seed=127;
    const random=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
    const night=grad(0,0,0,bottom,'#0e1737','#5c609f','#e1989f','#829dd7');
    rect(0,0,W,H,night);
    glow(mid,H*.31,H*.34,'#fcc7aa89');
    for(let i=0;i<200;i++)oval(W*random(),H*.26*random(),.7,.7,'#e3f6ffd4');
    // Warm office windows, cold edges and staggered rooflines beyond the garden.
    for(let layer=0;layer<2;layer++){
      const size=H*(.011+.008*layer);
      for(let x=-size*2;x<W;){
        const cols=3+Math.floor(random()*6),w=cols*size;
        const y=H*(.025+random()*.185+.065*layer+.078*(1-abs(x-mid)/mid));
        rect(x,y,w,H*.42,layer?'#213569':'#3e5283');
        rect(x,y,w,2,'#acccf6');
        rect(x+w*.14,y-size*.41,w*.3,size*.4,'#293969');
        if(random()>.64){line([x+w*.21,y],[x+w*.21,y-2*size],'#33406c',1);spot(x+w*.21,y-2*size,1)}
        for(let j=0;j<cols;j++){
          rect(x+j*size,y+1,1,H*.4,'#181f41');
          for(let row=0;row<20;row++)rect(x+(j+.1)*size,y+(row+.35)*size,size*.76,size*.6,
            random()>.73?(random()>.56?'#ffdda0':'#eea771'):(random()>.55?'#345482':'#223a6c'));
        }
        x+=w+size*random();
      }
    }
    const base=top+H*.026,roof=min(top-H*.198,Y(20,2.7)-H*.078),r=min(W*.35,H*.415);
    // Glazed orangery. Its curved ribs carry a snow cap and lamps, with
    // silhouettes of banana leaves inside rather than a second skyline.
    function arch(){
      c.beginPath();c.moveTo(mid-r,base);c.lineTo(mid-r,roof+H*.065);
      c.bezierCurveTo(mid-r*.93,roof-H*.024,mid+r*.93,roof-H*.024,mid+r,roof+H*.065);
      c.lineTo(mid+r,base);
    }
    arch();c.fillStyle=grad(0,roof,0,base,'#39567c','#f0b06c','#865573');c.fill();
    c.save();c.clip();
    for(let j=0;j<18;j++){
      const x=mid+r*(random()*2-1),y=base-H*(.03+.048*random());
      line([x,base],[x,y],'#3e3750',2);
      for(let i=0;i<8;i++){
        const a=tau*i/8,h=(.016+random()*.014)*H;
        oval(x+h*.72*cos(a),y+h*.61*sin(a),h,.21*h,j%2?'#303b52':'#41445c',a);
      }
    }
    for(let i=-7;i<=7;i++){
      const x=mid+i*r/7;
      line([x,base],[x,roof],i%2?'#425677':'#1f3554',max(1.3,H*.003));
      if(i%2){line([x,roof],[x,roof+.073*H],'#5d4854',1);spot(x,roof+.074*H,H*.004)}
    }
    for(const y of [roof+.033*H,roof+.058*H,base-H*.04])rect(mid-r,y,2*r,H*.004,'#394460');
    c.restore();arch();c.strokeStyle='#cce3ff';c.lineWidth=H*.009;c.stroke();
    glow(mid,roof+.052*H,.09*H,'#ffbb6c69');
    function pine(x,y,h){
      const size=h*.23;
      rect(x-h*.02,y-h*.33,h*.04,h*.33,'#493e54');
      for(let j=7;j>=0;j--){
        const v=(j+1)/8,a=y-h+h*j*.101,b=a+h*(.12+.107*v),w=size*v;
        for(const d of [-1,1]){
          const edge=x+d*w;
          poly([[x,a],[edge,b],[edge-d*w*.41,b-h*.027],[edge-d*w*.14,b+h*.022],[x,b-h*.01]],
            d===1?'#182e54':'#244570');
          poly([[x,a-h*.013],[x+d*w*.58,b-h*.073],[edge,b-h*.01],[x+d*w*.67,b-h*.028],
             [x+d*w*.76,b-h*.004],[x+d*w*.28,b-h*.041],[x,b-h*.033]],
             d===1?'#8aaad7':'#cadeff');
          if(j%2&&h>H*.16)spot(x+d*w*(.26+.54*random()),b-.017*h,max(1,h*.0058));
        }
      }
    }
    rect(0,top-H*.008,W,H,grad(0,top,0,H,'#c7ddff','#638ac4','#cedef7','#7388bb'));
    for(const d of [-1,1]){
      for(let i=0;i<9;i++){
        const x=mid+d*(r*.64+random()*mid*.94);
        pine(x,base,H*(.06+random()*.22));
      }
      // Snow banks banked against the outer wall and the path lights.
      for(let i=0;i<140;i++){
        const y=random()*20;
        oval(X(d*(5.2+random()*2.2),y),Y(y),H*(.03+random()*.08),H*.011,
          random()>.4?'#b3c9f3':'#d9e8ff');
      }
      for(const y of [19,13,7,1]){
        const x=X(d*6.2,y),k=depth(y)*H*.002;
        rect(x-2*k,Y(y)-71*k,4*k,71*k,'#1c3555');
        rect(x-6*k,Y(y)-83*k,12*k,15*k,'#ffdb8d');
        glow(x,Y(y)-77*k,32*k,'#ffad45b0');
        poly([[x-10*k,Y(y)-83*k],[x,Y(y)-93*k],[x+10*k,Y(y)-83*k]],'#152441');
        line([x-9*k,Y(y)-85*k],[x,Y(y)-94*k],'#edfaff',2*k);
      }
      pine(X(d*7.7,10),Y(10)+.026*H,H*.4);
      pine(X(d*7.2,2),Y(2)+.052*H,H*.52);
    }
    const s=min(H*.12,W*.132);
    rect(mid-s*1.32,roof+.021*H,2.64*s,.046*H,'#202e4c');
    text('ЗИМНИЙ САД',mid,roof+.045*H,min(.024*H,.291*s),'#fff1c1');
    // The snow stops at the glass. The playing area is brushed blue turf.
    const corners=[P(-5,0),P(-5,20),P(5,20),P(5,0)];
    poly(corners,grad(0,top,0,bottom,'#22478d','#2d80ba','#245aa0','#182e69'),'#daeaff',3*scale);
    c.save();c.clip();
    for(let i=0;i<20;i+=2)poly([P(-5,i),P(5,i),P(5,i+1),P(-5,i+1)],'#b1d5ff09');
    for(const x of [-4,4]){
      glow(X(x,11),Y(11),unit*4,'#6eb9ff47');
      glow(X(x,3),Y(3),unit*3,'#9b8cff32');
    }
    for(let i=0;i<26500;i++){
      const x=mid+unit*(random()*10-5),y=mix(top,bottom,random());
      rect(x,y,1.3*scale,.72*scale,i%2?'#f7ffff1a':'#051e481b');
    }
    for(const y of [3,17])line(P(-5,y),P(5,y),'#e1faff',2*scale);
    line(P(0,2.8),P(0,17.2),'#defaff',2*scale);
    poly([P(-5,10),P(5,10),P(5,9),P(-5,9)],'#1b2c5b6b');
    c.restore();
    // Glass panels and the snow-covered top rail, with narrow specular seams.
    function glass(a,b){
      const l=P(...a),r=P(...b),u=P(...a,2.7),v=P(...b,2.7);
      poly([l,u,v,r],grad(u[0],u[1],l[0],l[1],'#a0dcff42','#1040724f','#bcecff55'),'#346190',1.2*scale);
      for(const f of [.15,.28]){
        const along=(x,y,t)=>x.map((s,i)=>mix(s,y[i],t));
        poly([along(u,v,f),along(u,v,f+.061),along(l,r,f+.295),along(l,r,f+.25)],'#e4faff24');
      }
      line(l,u,'#173867',3*scale);line(u,v,'#f3fcff',2*scale);line(l,r,'#adefff',2*scale);
    }
    for(let x=-5;x<5;x+=2)glass([x,20],[x+2,20]);
    for(const d of [-1,1]){
      for(let y=20;y>0;y-=2)glass([d*5,y],[d*5,y-2]);
      line(P(d*5,0),P(d*5,0,2.7),'#234c7c',5*scale);
      for(let y=0;y<=20;y+=2)spot(...P(d*5,y,2.72),2.6*scale);
    }
    rect(0,0,W,top*.55,grad(0,0,0,top*.55,'#071024dc','#07102400'));
    rect(0,bottom-14*scale,W,H-bottom+14*scale,grad(0,bottom-14*scale,0,H,'#0d194000','#08162de0','#070d21'));
  }
  function resize(){
    W=root.clientWidth;H=root.clientHeight;mid=W*.5;scale=clamp(H/720,.62,1.65);
    bottom=H-max(H*.121,69);top=H*(W<H?.32:.343);
    unit=min(W*.092,H*.12);vert=min(H*.086,unit*1.31);
    pixel=min(devicePixelRatio,2,sqrt(2400000/(W*H)));
    for(const target of [canvas,backdrop]){
      target.width=W*pixel;target.height=H*pixel;
      c=target.getContext('2d',{alpha:false});
      c.setTransform(pixel,0,0,pixel,0,0);c.lineCap='round';c.lineJoin='round';
    }
    scenery();c=canvas.getContext('2d');
  }
  function path(d,fill,edge,width=1.5){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(p)}
  }
  function paddle(x,y,a,player){
    c.save();c.translate(x,y);c.rotate(a);
    line([0,5],[0,-24],'#101832',8);
    for(let i=0;i<5;i++)line([-3,4-4*i],[3,2-4*i],'#ecf2ff',2.4);
    path('M0 -16 Q-22 -35 -16 -51 C-11 -68 14 -65 17 -49 Q19 -33 0 -16Z',
      grad(-18,-45,18,-34,'#0a1a31','#425580','#172342'),player?'#ffdc50':'#ff9670',4);
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(abs(i)+abs(j)<4)oval(i*5,-43+j*5,1.52,1.52,'#a8c9fc');
    path('M-8 -31L0 -25L8 -31',null,player?'#ffdc50':'#ff9670',2.8);
    c.restore();
  }
  const scarf=['#cc1521','#73b8dd','#a75ed9','#f1a623','#2db7c9','#fff5dc','#2b3152','#473181'][opts.skin]||'#cc1521';
  function player(body,me){
    const x=X(body.x,body.y),y=Y(body.y);
    const k=depth(body.y)*min(unit/76,vert/61);
    const stride=clamp(body.dx/6,-1,1);
    const foot=sin(clock*18)*stride;
    const strike=sin(PI*clamp(body.swing/.31,0,1));
    const breathe=reduced?0:sin(clock*3.1)*1.3;
    c.save();c.translate(x,y);c.scale(k,k);
    oval(-7,1,39,9,'#06143950');oval(0,0,30,6,'#03163588');
    const ink='#1c1c37',wool=grad(-36,-90,26,-32,'#fff2c6','#fff9ec','#cab2a8','#8e7070');
    for(const d of [-1,1]){
      const a=d*17+10*foot*d,b=-4-abs(foot)*7*(foot*d>0?1:0);
      line([d*12,-34],[a,b-5],ink,14);line([d*12,-34],[a,b-5],me?wool:'#243059',10);
      oval(a,b,me?8:11,6,ink);oval(a,b-1,me?7:10,4,me?'#52394a':'#dceaff');
    }
    c.translate(0,breathe-3*abs(foot));c.rotate(stride*.088+strike*.05*body.side);
    const side=body.side;
    line([-side*18,-61],[-side*(33+9*strike),-38-16*strike],me?wool:'#222c50',12);
    oval(-side*(33+9*strike),-38-16*strike,7,7,me?ink:'#e69b71');
    if(me){
      path('M-21 -69 Q-32 -54 -29 -31L-33 -33Q-28 -13 0 -16Q28 -13 30 -40L26 -36Q26 -67 17 -72Z',wool,ink,2);
      path('M-6 -38Q-17 -41 -10 -54L-6 -50Q6 -50 9 -34Q6 -29 -3 -28Z','#ffffea','#cbac9a');
      // Curved ridged horns, ears and a loose scarf end follow the lunge.
      c.save();c.translate(0,-81);c.rotate(-.08*side+strike*.15*side);
      for(const d of [-1,1]){
        c.save();c.scale(d,1);
        path('M9 -16Q15 -46 34 -47Q25 -35 24 -13Z',grad(13,-36,25,-31,'#412637','#996447','#492f32'),ink,2);
        for(let i=0;i<4;i++)line([13+i*3,-23-6*i],[22+i*1.6,-21-6*i],'#e8aa736b',1.8);
        path('M21 -8Q37 -21 51 -17Q42 3 19 1Z',wool,ink,2);
        path('M23 -5Q37 -16 45 -14Q34 -2 23 -4','#da937b');
        c.restore();
      }
      path('M-24 -16Q-15 -32 0 -25L-4 -31Q8 -29 12 -23Q32 -20 27 3L30 1L22 15Q-2 26 -20 16L-29 1L-26 4Z',
        grad(-17,-22,5,21,'#fffaf0','#f7e7c9','#ceb2a6'),ink,2);
      c.restore();
      c.save();c.translate(-18,-66);c.rotate(.51+stride*.61+foot*.12);
      path('M-6 0H7L5 38L0 35L-2 40L-7 37Z',scarf,ink,2);
      rect(-6,27,11,3,'#ffcb71');c.restore();
      path('M-26 -75Q0 -64 25 -75Q31 -67 24 -60Q-4 -52 -27 -63Z',scarf,ink,2);
      path('M-24 -70Q-3 -61 24 -70',null,'#ffffff6b',2);
    }else{
      const cloth=grad(-20,-79,19,-28,'#7185a4','#2e4371','#172543');
      path('M-31 -66Q-28 -87 0 -85Q28 -87 31 -66L23 -59L20 -30L0 -27L-20 -30L-23 -59Z',cloth,ink,2);
      path('M-7 -67H7V-57L0 -53L-7 -57Z','#ffe17a');rect(-4,-64,8,2,ink);rect(-1,-62,2,5,ink);
      line([-25,-74],[-15,-79],'#fae197',3);line([25,-74],[15,-79],'#fae197',3);
      c.save();c.translate(0,-99);
      oval(0,0,20,23,grad(-13,-8,14,9,'#ffdaa0','#e79c6f','#aa6656'));
      path('M-20 1Q-28 -28 0 -26Q20 -25 19 -15L23 -17L19 0L13 -12Q-8 -7 -16 -13Z','#362032');
      path('M-20 1Q-11 13 0 11Q12 10 20 1Q14 23 0 23Q-17 22 -20 1','#422737');
      path('M-6 12Q1 14 7 11Q2 19 -6 12','#fff0e7');
      for(const d of [-1,1]){
        oval(d*8,0,3.8,3.6,'#fff3d8');oval(d*8+stride,1,2.4,3,ink);
        line([d*4,-5],[d*13,-7],'#4c2832',2.8);
      }
      c.restore();
    }
    // Move the hand towards the ball, then rotate the forearm through contact.
    const ready=ball.to===body&&phase==='play'?clamp((.24-ball.time)/.19,0,1):0;
    const contact=ready||clamp((body.swing-.16)/.15,0,1);
    const angle=side*mix(.83-strike*1.05,1.31,contact);
    const dx=ready?ball.where-body.x:body.reach;
    const hand=[mix(side*(35+11*strike),side*clamp(abs(dx)*unit*depth(body.y)/k-41,9,55),contact),
      mix(-47-strike*13,10-clamp(vert*depth(body.y)/k*(ready?.75:body.height),42,80),contact)];
    line([side*20,-64],hand,me?wool:'#54698e',13);
    paddle(hand[0],hand[1],angle,me);
    oval(...hand,7,7,me?ink:'#eba574');
    c.restore();
  }
  function net(){
    const a=P(-5,10),b=P(5,10),n=Y(10,.94);
    poly([a,[a[0],n],[b[0],n],b],'#0a14376e');
    const gap=max(4,unit*.093);
    for(let x=a[0];x<b[0];x+=gap)line([x,n],[x,a[1]],'#050f2da1',1);
    for(let y=n;y<a[1];y+=gap*.68)line([a[0],y],[b[0],y],'#081334a6',1);
    line([a[0],n],[b[0],n],'#fcf9e9',4*scale);
    for(const x of [a[0],b[0]]){
      line([x,a[1]],[x,n-4],'#122345',8*scale);
      line([x,n-3],[x,n+3],'#ffd367',8*scale);
    }
  }
  const hero={y:2.4,x:-1.6},pavel={y:17.6,x:.8};
  const keys=new Set();
  const ball={},trail=[],ripples=[];
  let a=0,b=0,rally=0,phase,hold=0,finger,aim,buffer=0,high=false,status='',message='',until=0;
  let audio;
  function tone(f,length,volume,to=f){
    if(!audio||audio.state!=='running'||document.hidden)return;
    const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
    osc.frequency.value=f;osc.frequency.exponentialRampToValueAtTime(to,t+length);
    gain.gain.setValueAtTime(volume,t);gain.gain.exponentialRampToValueAtTime(.0001,t+length);
    osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(t+length+.01);
  }
  function note(label,life=.9){message=label;until=clock+life}
  function update(){
    root.dataset.phase=phase;
    own.textContent=a;away.textContent=b;
    hit.textContent=phase==='serve'?'Подать':'Удар';
    lob.hidden=phase!=='play';
    hit.hidden=phase==='point'||phase==='over';
  }
  function ready(){
    phase='serve';rally=0;buffer=0;until=0;hold=0;
    trail.length=ripples.length=0;
    const d=(a+b)%2===0?1:-1;
    Object.assign(hero,{x:-1.6*d,dx:0,swing:0,side:d,reach:0,height:0});
    Object.assign(pavel,{x:.86*d,dx:0,swing:0,side:-d,reach:0,height:0});
    Object.assign(ball,{x:hero.x+.84*d,y:hero.y,z:.9,to:null});
    update();
  }
  const gravity=9.81;
  // Solve the arc for a first bounce inside the service lines. A wide drive
  // can then hit the side glass on the way to the receiver. Predict that
  // rebound with the same energy loss used by the collision step below.
  const restitution=.78;
  function intercept(){
    ball.time=(ball.to.y-ball.y)/ball.vy;
    const end=ball.x+ball.vx*ball.time;
    ball.where=abs(end)>5?Math.sign(end)*(5-(abs(end)-5)*restitution):end;
  }
  function send(from,loft=false){
    const serve=phase==='serve',me=from===hero,receiver=me?pavel:hero;
    const left=keys.has('ArrowLeft')||keys.has('KeyA'),right=keys.has('ArrowRight')||keys.has('KeyD');
    const steer=Number(right)-Number(left)||(finger!=null?Math.sign(ball.x-hero.x):0);
    const direction=(me&&steer)||(receiver.x>=0?-1:1);
    const target=serve?-Math.sign(hero.x)*1.95:
      me?direction*(loft?3.16:4.7):
      rally===1?direction*[4.82,2.4,3.88,-3.3,4.82][(a+b)%5]:direction*[2.1,4.76,3.54,1.4][(a+b+rally)%4];
    const landing=me?(serve?14.6:loft?16.1:15.1):4.9;
    const t=serve?1.12:loft?1.55:me?1.01:1.19-min(.21,rally*.022);
    const vx=(target-ball.x)/t,vy=(landing-ball.y)/t;
    Object.assign(ball,{vx,vy,vz:gravity*t/2-ball.z/t,age:0,bounces:0,to:receiver});
    intercept();
    from.swing=.31;from.reach=ball.x-from.x;from.height=ball.z;
    from.side=from.reach<0?-1:1;
    phase='play';rally++;buffer=0;until=0;
    tone(loft?485:329,.126,.112,102);tone(137,.138,.07,64);
    trail.length=0;update();
  }
  function finish(win,reason){
    if(win)a++;else b++;
    stop();phase=a===5||b===5?'over':'point';hold=1.65;
    status=win?'Очко Искры':'Очко Павла';
    note(reason,hold);
    tone(win?587:262,.33,.06,win?880:174);
    update();
    if(phase==='over')show('result');
  }
  function action(loft){
    if(!shade.hidden)return;
    if(opts.sound!==false)try{
      audio??=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    }catch{}
    if(phase==='serve'){send(hero);return}
    if(phase!=='play'||ball.to!==hero)return;
    high=loft;buffer=reduced?.83:.63;
    if(ball.time>buffer+.04)note('Ещё рано',.34);
  }
  function move(body,target,speed,dt){
    const d=clamp(target-body.x,-speed*dt,speed*dt);
    const x=clamp(body.x+d,-4.15,4.15);
    body.dx=(x-body.x)/dt;body.x=x;
    body.swing=max(0,body.swing-dt);
  }
  function flash(color){
    if(!reduced)ripples.push({x:X(ball.x,ball.y),y:Y(ball.y,ball.z),t:clock,color});
  }
  function step(dt){
    clock+=dt;
    if(phase==='point'){
      hold-=dt;if(hold<=0)ready();return;
    }
    if(phase!=='play')return;
    const me=ball.to===hero;
    const steer=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'));
    move(hero,finger!=null?aim:hero.x+steer*.5,7.8,dt);
    const delay=rally===1?.06:.22;
    const goal=me?0:ball.age<delay?pavel.x:ball.where;
    move(pavel,goal,me?2.45:max(2,3.34-.18*max(0,rally-3)),dt);
    buffer=max(0,buffer-dt);
    ball.age+=dt;ball.time-=dt;
    const prev=ball.y;
    ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
    ball.z+=ball.vz*dt-gravity*dt*dt/2;ball.vz-=gravity*dt;
    if((prev-10)*(ball.y-10)<=0&&ball.z<.94)return finish(me,'Мяч попал в сетку');
    if(ball.z<=0){
      if(++ball.bounces===2)return finish(!me,'Второй отскок');
      ball.z=0;ball.vz*=-.71;
      tone(216,.11,.08,94);flash('#abebff');
    }
    if(abs(ball.x)>5||ball.y<0||ball.y>20){
      if(!ball.bounces)return finish(me,'Сначала мяч должен коснуться корта');
      const rear=ball.y<0||ball.y>20;
      if(abs(ball.x)>5){ball.x=5*Math.sign(ball.x);ball.vx*=-restitution}
      if(rear){
        ball.y=clamp(ball.y,0,20);ball.vy*=-restitution;
        // Iskra can rescue a late ball on its way back from the rear glass.
        // Pavel commits to his first attempt and cannot cover both angles.
        if(me)intercept();
      }
      flash('#ffe27f');tone(935,.25,.06,791);
      note(rear&&me?'Ещё шанс!':'От стекла!',.45);
    }
    const body=ball.to;
    body.side=ball.x>=body.x?1:-1;
    const gap=abs(body.x-ball.x);
    if(ball.bounces&&ball.time<.045&&ball.time>(me?-.109:-.025)&&ball.z>.1){
      if(me){
        if(gap<=1.27&&(buffer>0||finger!=null))send(hero,buffer>0&&high);
      }else if(gap<1.09)send(pavel);
    }
  }
  function centerLine(label,y,size,color='#ffdf6e'){
    c.save();c.shadowColor='#081831';c.shadowBlur=6;c.shadowOffsetY=2;
    text(label,mid,y,size,color);c.restore();
  }
  function draw(){
    c.drawImage(backdrop,0,0,W,H);
    if(!reduced){
      for(let i=0;i<158;i++){
        const x=(i*173.62+sin(i+clock*.61)*11+W)%W;
        const y=(i*47.63+clock*(11+i%20)*scale)%H;
        if(y<top||y<bottom&&abs(x-mid)>unit*5*mix(depth(20),1,(y-top)/(bottom-top))+7)
          oval(x,y,(i%3+1)*.52*scale,(i%3+1)*.62*scale,'#f8fbffb0');
      }
    }
    const live=phase==='play',coming=live&&ball.to===hero;
    const label=phase==='serve'? (touch?'Веди Искру пальцем к метке':'← →  Движение   ·   Пробел  Удар   ·   ↑  Свеча'):
      phase==='point'?message:coming?(buffer?'Удар готов':touch?'Веди к метке':'К метке и бей!'):(touch?'Веди Искру пальцем':'← →  Движение   ·   Пробел  Удар');
    if(hint.textContent!==label)hint.textContent=label;
    if(coming&&ball.time>-.109){
      const x=X(clamp(ball.where-Math.sign(ball.where)*.66,-4.15,4.15),hero.y),y=Y(hero.y)+5*scale;
      const r=unit*.60,ready=abs(ball.where-hero.x)<1.27;
      c.beginPath();c.ellipse(x,y,r,.24*r,0,0,tau);
      c.fillStyle=ready?'#ffdc5277':'#10144973';c.fill();
      c.strokeStyle=ready?'#fffbd8':'#ffce44';c.lineWidth=3*scale;c.stroke();
      if(!ready){
        const d=Math.sign(ball.where-hero.x);
        poly([[x-d*.21*r,y-.16*r],[x+d*.16*r,y],[x-d*.21*r,y+.16*r]],null,'#ffec86',3*scale);
      }
    }
    player(pavel,false);
    net();player(hero,true);
    if(phase==='serve'||live){
      const x=X(ball.x,ball.y),foot=Y(ball.y),y=Y(ball.y,ball.z);
      const r=max(6,unit*.127)*depth(ball.y);
      oval(x,foot,r*1.12,r*.45,'#0a1a486c');
      if(live&&!reduced){
        trail.push({x,y,t:clock});
        while(trail.length&&clock-trail[0].t>.116)trail.shift();
        for(let i=1;i<trail.length;i++)line([trail[i-1].x,trail[i-1].y],[trail[i].x,trail[i].y],'#fff88e80',r*i/trail.length);
      }
      glow(x,y,r*2.7,'#ffd64b87');
      oval(x,y,r+1.5,r+1.5,'#4e370d');
      oval(x,y,r,r,grad(x,y-r,x,y+r,'#ffffe2','#fff22f','#ffa41e'));
      oval(x-.3*r,y-.35*r,r*.32,r*.22,'#fff');
    }
    while(ripples.length&&clock-ripples[0].t>.4)ripples.shift();
    for(const f of ripples){
      const t=(clock-f.t)/.4;
      c.globalAlpha=1-t;c.beginPath();c.arc(f.x,f.y,(7+t*36)*scale,0,tau);
      c.strokeStyle=f.color;c.lineWidth=3*scale;c.stroke();c.globalAlpha=1;
    }
    const size=clamp(min(W*.048,H*.031),14,30);
    if(phase==='serve')centerLine('Падел до 5 очков',Y(8),size,'#fff');
    else if(phase==='point'||phase==='over')centerLine(status,Y(7),size*1.45);
    else if(until>clock)centerLine(message,Y(8),size);
    else if(coming&&ball.time<.62&&ball.time>-.1&&!buffer&&finger==null)centerLine('Бей!',Y(8),size*1.13);
  }
  function frame(now){
    if(closed)return;
    const dt=min(.08,(now-last)/1000);last=now;
    if(shade.hidden){
      let left=dt*(reduced?.75:1);
      while(left>0){const t=min(left,1/120);step(t);left-=t}
      draw();
    }
    raf=requestAnimationFrame(frame);
  }
  function stop(){keys.clear();finger=null;buffer=0}
  function show(kind){
    stop();
    const result=kind==='result',teach=kind==='help';
    shade.hidden=false;el('header').inert=el('footer').inert=true;
    el('h2').textContent=result?(a>b?'Искра победила!':'Павел победил'):teach?'Падел в зимнем саду':'Пауза';
    el('p').textContent=result?a+' : '+b+'   ·   '+(a>b?'Павел зовёт на реванш.':'Попробуй направлять мяч в свободный угол.'):
      (touch?'Веди пальцем к золотой метке и удерживай до удара. Искра отобьёт мяч сама. Если мяч слева от неё, он полетит в левый угол, если справа — в правый.':
       'Стрелками ← и → или A и D веди Искру к метке. Когда появится «Бей!», нажми пробел. Удерживай направление, чтобы целиться в угол.')+
      '\n\n'+(touch?'Нажми «Свеча» перед ударом':'Нажми ↑ перед ударом')+', чтобы послать мяч по высокой дуге. После отскока от пола мяч можно сыграть от стекла. Успей до второго отскока!'+
      '\n\nПервый, кто наберёт 5 очков, побеждает.';
    again.textContent=result?'Реванш':phase==='serve'?'К подаче':'Продолжить';
    again.focus({preventScroll:true});
  }
  function resume(){
    if(phase==='over')ready();
    shade.hidden=true;el('header').inert=el('footer').inert=false;
    hit.focus({preventScroll:true});last=performance.now();
  }
  function toggle(){if(shade.hidden)show('pause');else if(phase!=='over')resume()}
  function down(e){
    if(e.ctrlKey||e.altKey||e.metaKey||e.key==='Tab')return;
    if(!['KeyP','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','Space','Enter','Escape'].includes(e.code))return;
    e.stopImmediatePropagation();
    if(e.code==='Enter'&&e.target.closest('button'))return;
    if(e.code==='Space'&&(!shade.hidden||e.target.matches('header button')))return;
    e.preventDefault();keys.add(e.code);if(e.repeat)return;
    if(e.code==='Escape'||e.code==='KeyP'){
      if(phase==='over')close();else toggle();
    }else if(e.code==='ArrowUp')action(true);
    else if(e.code==='Space'||e.code==='Enter')action(false);
  }
  function up(e){keys.delete(e.code)}
  function track(e){
    if(finger===e.pointerId)aim=(e.clientX-mid)/(unit*depth(hero.y));
  }
  canvas.onpointerdown=e=>{
    if(finger!=null||phase!=='play')return;
    canvas.setPointerCapture(e.pointerId);finger=e.pointerId;track(e);
  };
  canvas.onpointermove=track;
  canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{if(finger===e.pointerId)finger=null};
  function suspend(){if(shade.hidden&&phase==='play')show('pause')}
  function hidden(){if(document.hidden)suspend()}
  function resizeGame(){resize();draw()}
  function close(){
    if(closed)return;
    closed=true;cancelAnimationFrame(raf);
    window.removeEventListener('keydown',down,true);
    window.removeEventListener('keyup',up,true);
    window.removeEventListener('resize',resizeGame);
    window.removeEventListener('blur',suspend);
    document.removeEventListener('visibilitychange',hidden);
    audio?.close().catch(()=>{});
    root.close();root.remove();opts.close?.();
  }
  exit.onclick=leave.onclick=close;
  pause.onclick=toggle;help.onclick=()=>show('help');
  root.oncancel=e=>{e.preventDefault();toggle()};
  hit.onclick=()=>action(false);lob.onclick=()=>action(true);
  again.onclick=()=>{if(phase==='over')a=b=0;resume()};
  window.addEventListener('keydown',down,true);window.addEventListener('keyup',up,true);
  window.addEventListener('resize',resizeGame);document.addEventListener('visibilitychange',hidden);
  window.addEventListener('blur',suspend);
  ready();resizeGame();hit.focus({preventScroll:true});raf=requestAnimationFrame(frame);
}};
