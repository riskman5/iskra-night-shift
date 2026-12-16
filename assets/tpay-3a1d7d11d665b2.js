/* Moscow, level 5. The acquiring team's two demonstration shops share
   one settlement board. All surfaces and screens are drawn locally. */
window.iskraTPay = function(a) {
  'use strict';
  const {T,scene,box,cyl,ball,rounded,shadow,sky,plane,sign}=a;
  const pi=Math.PI,tau=2*pi;
  const onyx=0x191e27, slate=0x333e4b, nickel=0x818994, brass=0xb48f53;
  const oat=0xeee4d4, milk=0xfff9eb, lemon=0xffd12d, tan=0xbb8556;
  const filament=new T.MeshBasicMaterial({color:0xfff0cc});
  const yellow=new T.MeshBasicMaterial({color:0xffda30});
  const ink='#151924', gold='#ffdd2d', mint='#68e4b5';
  let seed=339;
  const rng=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  function sheet(w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    return c.getContext('2d');
  }
  function rect(g,x,y,w,h,r,color){
    g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();
  }
  function type(g,text,x,y,size,color,align='left',weight=660){
    g.font=weight+' '+size+'px Onest, sans-serif';
    g.textBaseline='middle';g.textAlign=align;g.fillStyle=color;
    g.fillText(text,x,y);
  }
  function shield(g,x,y,s){
    g.save();g.translate(x-s/2,y-s/2);g.scale(s/100,s/100);
    g.fillStyle=gold;g.beginPath();g.moveTo(0,0);g.lineTo(100,0);g.lineTo(100,48);
    g.bezierCurveTo(100,75,77,82,50,100);g.bezierCurveTo(23,82,0,75,0,48);g.fill();
    g.fillStyle=ink;g.beginPath();g.moveTo(22,21);g.lineTo(78,21);g.lineTo(78,38);
    g.quadraticCurveTo(75,35,69,35);g.lineTo(58,35);g.lineTo(58,60);g.quadraticCurveTo(58,65,61,69);
    g.lineTo(39,69);g.quadraticCurveTo(42,65,42,60);g.lineTo(42,35);g.lineTo(31,35);
    g.quadraticCurveTo(25,35,22,38);g.fill();g.restore();
  }
  function waves(g,x,y,r,color){
    g.save();g.translate(x,y);g.lineCap='round';g.lineWidth=r*.11;g.strokeStyle=color;
    for(let i=1;i<=4;i++){
      g.beginPath();g.arc(-r*.34,0,r*(.27+i*.24),-.55,.55);g.stroke();
    }
    g.restore();
  }
  function material(g){
    const map=new T.CanvasTexture(g.canvas);
    map.colorSpace='srgb';map.anisotropy=4;
    return new T.MeshStandardMaterial({map,roughness:.72});
  }
  function glow(g,x,y,r,color){
    const v=g.createRadialGradient(x,y,0,x,y,r);
    v.addColorStop(0,color);v.addColorStop(1,'#00000000');
    g.fillStyle=v;g.fillRect(x-r,y-r,2*r,2*r);
  }

  // Warm terrazzo aggregate, brass wayfinding inlays and pools of window light.
  const floor=sheet(1536,1536);
  floor.fillStyle='#938e86';floor.fillRect(0,0,1536,1536);
  for(let i=0;i<16;i++)for(let j=0;j<16;j++){
    const lum=71+rng()*2;
    floor.fillStyle='hsl(35 15% '+lum+'%)';floor.fillRect(96*i+1,96*j+1,95.3,95.3);
  }
  for(let i=0;i<110000;i++){
    const x=rng()*1536,y=rng()*1536,r=.4+rng()**4*2;
    floor.fillStyle=['#ffffff63','#78604d57','#37363539','#ecba6936'][i%4];
    floor.beginPath();floor.moveTo(x,y);floor.lineTo(x+r,y+.5);floor.lineTo(x+.6*r,y+r);floor.fill();
  }
  for(const s of [-1,1]){
    glow(floor,768+s*690,580,420,'#a8cdff9e');
    glow(floor,768+s*365,923,280,'#fff0bbbd');
    for(const dy of [-1,1]){
      const x=768+s*450;
      floor.strokeStyle=dy===-1?'#8f6e45':'#fff4c6';floor.lineWidth=2;
      floor.beginPath();floor.roundRect(x-216+dy,787+dy,432,315,120);floor.stroke();
    }
  }
  glow(floor,768,147,420,'#6e91b077');
  // Brass inlay on the terrazzo, leading from the central rosette to both tills.
  floor.save();
  floor.translate(768,903);
  for(const s of [-1,1]){
    floor.strokeStyle='#966b35';floor.lineWidth=4;
    floor.beginPath();floor.moveTo(s*116,0);floor.lineTo(s*204,0);
    floor.lineTo(s*243,-39);floor.lineTo(s*272,-39);floor.stroke();
    for(let i=0;i<3;i++){
      floor.fillStyle='#ffdc59';floor.beginPath();floor.arc(s*(157+18*i),0,4.3,0,tau);floor.fill();
    }
  }
  for(const [r,c] of [[125,'#966f43'],[122,'#ffecaf'],[119,'#183446'],[105,'#cb9f5d'],[103,'#193d4a']]){
    floor.fillStyle=c;floor.beginPath();floor.arc(0,0,r,0,tau);floor.fill();
  }
  for(let i=0;i<60;i++){
    floor.rotate(tau/60);
    rect(floor,-1.5,109,3,i%5?3:7,1.3,'#f6df9f');
  }
  shield(floor,0,3,121);
  floor.restore();
  // Keep the tiles small enough for close, near-plane clipping on mobile.
  const terrazzo=new T.Mesh(new T.PlaneGeometry(16.76,17.64,16,16),material(floor));
  terrazzo.rotation.x=-pi/2;scene.add(terrazzo);
  box(0,4.35,0,17,.15,18,onyx);
  for(let i=-16;i<=16;i++)box(.5*i,4.21,0,.048,.12,17.45,slate);
  sky(0,2.01,-8.71,16.9,5.4,0);
  for(let i=-5;i<=5;i++)box(i*1.53,2.1,-8.51,.074,4.25,.126,onyx);
  for(const s of [-1,1]){
    sky(8.27*s,2.01,0,17.8,5.4,-s*pi/2);
    for(let i=-5;i<=5;i++)box(8.17*s,2.1,i*1.55,.137,4.25,.074,onyx);
    for(const y of [.12,.78,3.8]){
      box(8.15*s,y,0,.162,.065,17.4,nickel);
      box(0,y,-8.51,16.4,.065,.142,nickel);
    }
    box(s*8.01,.07,0,.29,.135,17.2,slate);
    box(s*7.86,.13,0,.02,.018,17.1,filament);
    box(s*5.2,4.06,0,.13,.21,17.2,onyx);
    for(let j=-4;j<=4;j++){
      box(5.2*s,3.95,j*1.76,.062,.025,1.31,filament);
      cyl(5.44*s,3.938,j*1.76,.104,.104,.13,onyx);
      cyl(5.44*s,3.869,j*1.76,.079,.079,.01,filament);
    }
  }
  // Three concentric light arcs suspended on wires trace the tap symbol.
  const brassTrim=new T.MeshStandardMaterial({color:brass,metalness:.35,roughness:.43});
  for(let i=0;i<3;i++){
    const r=2.7+.64*i;
    for(const [offset,width,m] of [[.039,.061,brassTrim],[0,.042,filament]]){
      const o=new T.Mesh(new T.TorusGeometry(r,width,6,56,1.86),m);
      o.position.set(0,3.67+i*.092+offset,.12);o.rotation.set(-pi/2,0,pi/2-.93);
      scene.add(o);
    }
    for(const t of [-.922,-.32,.32,.922]){
      const gap=.59-i*.092;
      cyl(Math.sin(t)*r,4.27-gap/2,.12-Math.cos(t)*r,.008,.008,gap,slate,6);
    }
  }

  // Return to the lift, ribbed stone reveal and floor indicator.
  box(0,2.1,8.65,16.76,4.24,.15,slate);
  for(let i=-52;i<=52;i++)if(Math.abs(i)>8)box(i*.156,2.12,8.55,.083,4.23,.145,i%2?0x655041:0x735a48);
  for(const s of [-1,1]){
    box(s*.487,1.265,8.526,.967,2.53,.1,0x939297);
    box(s*1.062,1.42,8.43,.17,2.84,.22,onyx);
    box(s*.993,1.335,8.301,.014,2.67,.019,filament);
    box(s*.738,.091,8.423,.461,.089,.08,0x656571);
  }
  box(0,2.695,8.431,2.27,.31,.22,onyx);
  sign(0,2.697,8.315,.73,.208,'↑   05   ↓','#ffda30','transparent',pi);
  rounded(-1.314,1.17,8.411,.157,.41,.136,onyx,.025);
  for(const y of [1.12,1.25])cyl(-1.314,y,8.333,.047,.047,.02,y>1.2?yellow:nickel).rotation.x=pi/2;
  sign(3.21,1.89,8.422,2.49,.554,'T-Pay','#ffdc28','transparent',pi);
  sign(-3.21,1.89,8.422,2.49,.337,'Эквайринг','#fff3dc','transparent',pi);

  // The teller stands against the gap between the two transaction tracks.
  const panel=sheet(1536,648);
  rounded(0,2.074,-8.21,6.43,2.81,.26,slate,.123);
  rounded(0,2.074,-8.074,6.316,2.71,.05,brass,.037);
  const scoreboard=plane(0,2.074,-8.045,6.244,2.634,panel.canvas);
  shadow(0,.001,-5.7,.58,.52,.52);
  for(const s of [-1,1]){
    for(let i=0;i<10;i++){
      const x=s*(3.28+.085*i),bottom=.426+.12*i;
      box(x,2.09,-8.23,.049,4.1,.145,0x9c6d42);
      box(x,2.13,-8.147,.016,4.08-2*bottom,.024,i%3?filament:yellow);
    }
    box(s*1.87,.372,-8.21,.13,.75,.212,onyx);
  }
  function board(state){
    const g=panel,W=g.canvas.width,H=g.canvas.height;
    const bg=g.createLinearGradient(0,0,W,H);
    bg.addColorStop(0,'#2c3545');bg.addColorStop(.52,'#101722');bg.addColorStop(1,'#1f2839');
    g.fillStyle=bg;g.fillRect(0,0,W,H);
    glow(g,270,5,446,'#6f83a462');glow(g,1380,H,467,state.done?'#218d8266':'#ae8b403f');
    for(let i=0;i<65;i++)for(let j=0;j<26;j++)rect(g,9+i*24,9+j*25,2,2,1,'#ffffff25');
    if(state.done)for(let i=0;i<108;i++){
      const x=(i*173)%W,y=(i*67)%H;
      if(x>420&&x<1116&&y<270)continue;
      g.save();g.translate(x,y);g.rotate(i*2);rect(g,0,0,7,18,2,[gold,mint,'#fe9567','#9ea8ff'][i%4]);g.restore();
    }
    shield(g,553,124,145);type(g,'T-Pay',665,122,142,'#fff','left',760);
    type(g,state.done?'Ярмарка открыта':'Эквайринг',768,252,61,state.done?mint:gold,'center');
    for(const s of [-1,1]){
      const x=768+s*432,ok=s<0?state.web:state.pos;
      rect(g,x-287,341,574,218,36,ok?'#1a4546':'#334051');
      const c=ok?mint:gold;
      rect(g,x-254,380,14,14,7,c);
      type(g,s<0?'Интернет-магазин':'Кофейня',x-218,388,37,'#fafafa');
      type(g,s<0?'980 ₽':'260 ₽',x-249,485,65,'#fff');
      type(g,ok?'Оплачено':'В работе',x+249,490,40,c,'right');
      for(let j=0;j<6;j++)rect(g,x-s*(308+j*13),444,7,7,3,c);
    }
    scoreboard.material.map.needsUpdate=true;
  }

  // The convex endcaps meet the parallel slats on a tangent.
  function island(side){
    const x=side*3.46;
    shadow(x,0,2,.97,1.94,.56);
    shadow(4.65*side,0,2,.53,.44,.51);
    function capsule(y,r,h,c){
      box(x,y,2,2*r,h,1.55,c);
      for(const z of [1.225,2.775])cyl(x,y,z,r,r,h,c,32);
    }
    capsule(.064,.418,.128,onyx);
    capsule(.125,.438,.018,yellow);
    capsule(.484,.434,.695,side===1?0x674832:0x263344);
    // Fluted oak and charcoal aluminium.
    for(let i=0;i<72;i++){
      const n=i<24?-1:i<48?0:1;
      const t=(i%24)/24;
      const u=n?(1-Math.cos(t*pi))*.45-.45:.45;
      const z=2+(n?n*(.775+.45*Math.sin(t*pi)):(t-.5)*1.55);
      cyl(x-side*u,.482,z,.023,.023,.687,side>0?(i%4?tan:0xae7647):(i%4?0x566373:0x626e80),8);
    }
    capsule(.845,.467,.041,brass);
    capsule(.872,.502,.019,filament);
    capsule(.921,.526,.078,side===1?oat:onyx);
    capsule(.967,.53,.014,side===1?milk:0x374151);
    const brand=sheet(640,212);
    rect(brand,0,0,640,212,105,ink);shield(brand,123,110,115);
    type(brand,'T-Pay',219,109,122,'#ffffff');
    plane(x-side*.486,.49,2,.808,.268,brand.canvas,-side*pi/2);
    // A graduated hanging blade sign identifies each bay from the lift.
    const center=3.74*side;
    for(const dx of [-1.14,1.14])cyl(center+dx,3.41,.89,.011,.011,1.73,slate);
    rounded(center,2.32,.89,2.86,.527,.114,onyx,.054);
    rounded(center,2.32,.951,2.834,.504,.023,side===1?lemon:milk,.011);
    sign(center,2.32,.968,2.54,.339,side===1?'Кофейня':'Интернет-магазин',ink,'transparent',0);
    // Worktop and bank of drawers behind each shopkeeper.
    const back=side*6.28;
    shadow(back,0,2,1.06,1.77,.5);
    rounded(back,.486,2,1.02,.831,2.35,slate,.042);
    rounded(back,.923,2,1.106,.084,2.433,tan,.029);
    for(let j=0;j<4;j++)for(const dz of [-.57,.57]){
      const y=.18+.197*j;
      rounded(back-side*.526,y,2+dz,.052,.18,1.121,0x444c57,.015);
      box(back-side*.567,y+.034,2+dz,.044,.027,.29,brass);
    }
    for(let i=-16;i<=16;i++)box(side*8.01,2.09,2+i*.097,.16,4.16,.071,i%2?0x806449:tan);
    for(let j=0;j<2;j++){
      const y=1.392+j*.554;
      box(side*7.727,y,2,.47,.054,3.19,onyx);box(side*7.51,y-.025,2,.032,.02,3.12,filament);
      for(let i=0;i<14;i++){
        const z=.727+i*.189;
        if(side>0){
          const h=.214+(i%3)*.035;
          rounded(side*7.672,y+.026+h/2,z,.177,h,.137,[oat,slate,0x945743,0x355954][(i+j)%4],.014);
          box(side*7.581,y+.149,z,.01,.063,.078,milk);
          box(side*7.661,y+.033+h,z,.158,.016,.136,brass);
        }else{
          cyl(side*7.735,y+.14,z,.068,.063,.23,[slate,lemon,milk][(i+j)%3]);
          cyl(side*7.735,y+.276,z,.072,.072,.04,onyx);
          cyl(side*7.735,y+.256,z,.071,.071,.009,nickel);
        }
      }
    }
    sign(side*7.925,2.789,2,2.91,.37,side>0?'Торговый эквайринг':'Интернет-эквайринг','#fff4dd',ink,-side*pi/2);
  }
  island(-1);island(1);

  function tumbler(x,y,z,c){
    shadow(x,y,z,.114,.094,.36);
    cyl(x,y+.012,z,.058,.056,.023,onyx);
    cyl(x,y+.119,z,.066,.059,.204,c,22);
    cyl(x,y+.222,z,.067,.067,.012,nickel);
    cyl(x,y+.244,z,.071,.071,.033,onyx);
    cyl(x,y+.266,z,.062,.066,.015,slate);
    rounded(x+.021,y+.278,z,.065,.016,.035,onyx,.008);
    for(let i=0;i<3;i++)cyl(x,y+.054+i*.017,z,.061+i*.0006,.061+i*.0006,.003,brass);
  }
  function parcel(x,y,z,w,h,d){
    shadow(x,y,z,w*.76,d*.78,.31);
    rounded(x,y+h/2,z,w,h,d,0xc58b50,.012);
    box(x,y+h/2,z,w+.004,h+.005,d*.159,lemon);
    box(x,y+h/2,z,w*.14,h+.004,d+.006,lemon);
    box(x+w/2+.005,y+h*.63,z-d*.27,.009,h*.364,d*.281,milk);
    for(let i=0;i<12;i++)
      box(x+w/2+.011,y+h*.64,z-d*.163-i*.018*d,.006,h*.153,d*(i%3?.006:.012),onyx);
  }
  for(const z of [1.374,2.39,2.97]){
    const h=z<2?.269:.211;
    for(let j=0;j<(z===2.39?3:2);j++)parcel(-6.19,.966+j*h,z,.48,h,.476);
  }
  parcel(-3.597,.975,2.804,.357,.133,.344);
  tumbler(-3.604,1.109,2.83,lemon);tumbler(-3.401,.975,2.536,oat);

  // The shop display sits to the right of the employee in camera space.
  const shop=sheet(864,526);
  shadow(-3.592,.975,1.37,.37,.45,.38);
  rounded(-3.606,.992,1.37,.332,.034,.45,nickel,.014);
  rounded(-3.687,1.192,1.37,.071,.393,.135,nickel,.024);
  rounded(-3.633,1.333,1.37,.112,.23,.321,slate,.031);
  rounded(-3.559,1.338,1.37,.063,.661,1.048,onyx,.031);
  box(-3.525,1.039,1.37,.011,.036,1.019,nickel);
  ball(-3.518,1.038,1.807,.004,.006,.006,filament);
  const monitor=plane(-3.525,1.349,1.37,.995,.608,shop.canvas,pi/2);
  rounded(-3.201,.991,1.404,.166,.027,.48,slate,.012);
  for(let i=0;i<12;i++)for(let j=0;j<4;j++)
    box(-3.257+.038*j,1.011,1.193+.038*i,.031,.013,.031,j===3&&i===0?lemon:milk);
  ball(-3.202,.999,1.808,.054,.03,.037,nickel);
  function webScreen(ok){
    const g=shop;
    g.fillStyle='#f6f7fa';g.fillRect(0,0,864,526);
    rect(g,0,0,864,73,0,ink);shield(g,57,38,44);
    type(g,'Магазин подарков',101,38,32,'#fff');
    type(g,'Заказ № 17',820,38,27,'#aaaebd','right');
    rect(g,38,114,264,362,31,'#e1e6ee');
    for(let i=0;i<2;i++){
      g.save();g.translate(108+124*i,238+i*28);g.rotate(i?.15:-.11);
      const grad=g.createLinearGradient(-46,0,46,0);
      grad.addColorStop(0,i?'#b8b2a7':'#ce8800');grad.addColorStop(.37,i?'#fff':'#ffe55a');
      grad.addColorStop(1,i?'#e4d8c8':'#e5a817');
      rect(g,-42,-75,84,157,14,grad);
      rect(g,-46,-94,92,32,8,ink);rect(g,-38,-100,76,11,4,'#434956');
      rect(g,-39,70,78,11,5,ink);g.restore();
    }
    type(g,'Термокружки',347,151,53,ink);
    type(g,'2 шт.  ×  490 ₽',349,223,38,'#626877');
    rect(g,348,271,463,2,0,'#cdd1d7');
    type(g,'Итого',347,339,39,ink);type(g,'980 ₽',818,339,61,ink,'right');
    rect(g,344,411,474,86,24,ok?mint:gold);
    type(g,ok?'Оплачено':'Оплатить T-Pay',581,456,44,ink,'center');
    monitor.material.map.needsUpdate=true;
  }

  // A tilted pin pad with a real column, hood and four rows of raised keys.
  const pad=sheet(304,258), slip=sheet(228,352), tap=sheet(256,126);
  waves(tap,125,62,81,ink);
  function pinPad(x,y,z,ry){
    const pitch=-.71,sy=Math.sin(ry),cy=Math.cos(ry),sp=Math.sin(pitch),cp=Math.cos(pitch);
    function place(o,u,v,d){
      const forward=v*sp+d*cp;
      o.position.set(x+u*cy+forward*sy,y+v*cp-d*sp,z-u*sy+forward*cy);
      o.rotation.set(pitch,ry,0,'YXZ');
      return o;
    }
    const key=(u,v,d,w,h,b,c,r)=>place(rounded(0,0,0,w,h,b,c,r),u,v,d);
    const face=(g,v,d,w,h)=>place(plane(0,0,0,w,h,g.canvas),0,v,d);
    key(0,0,0,.285,.506,.139,lemon,.044);
    key(0,0,-.048,.281,.484,.063,onyx,.026);
    key(0,.058,.068,.254,.266,.013,onyx,.006);
    key(0,-.167,.073,.255,.145,.014,onyx,.006);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const c=i<3?slate:[0xe43a3a,0xffd12d,0x1eaf72,0x1eaf72][j];
      const u=(i-1.5)*.058,v=-.116-.034*j;
      key(u,v,.084,.049,.028,.017,c,.005);
      if(i<3)key(u,v,.093,.01,.006,.003,milk,0);
    }
    face(tap,.22,.07,.111,.055);
    return face(pad,.062,.076,.226,.194);
  }
  shadow(3.287,.975,2,.284,.24,.53);
  rounded(3.322,.995,2,.286,.041,.308,slate,.019);
  cyl(3.344,1.08,2,.054,.084,.174,onyx);
  const terminal=pinPad(3.297,1.267,2,-pi/2);
  // A small receipt curls out of the printer after payment.
  rounded(3.454,1.092,2.426,.251,.237,.309,onyx,.043);
  rounded(3.445,1.198,2.426,.235,.047,.299,slate,.021);
  box(3.408,1.221,2.426,.024,.007,.226,onyx);
  const receipt=plane(3.398,1.356,2.426,.187,.286,slip.canvas,-pi/2);
  receipt.rotation.set(-.08,-pi/2,-.026,'YXZ');
  slip.fillStyle='#fffbec';slip.fillRect(0,0,228,352);
  type(slip,'ЧЕК',114,44,32,ink,'center');type(slip,'Кофе',20,120,23,ink);
  type(slip,'260 ₽',209,120,25,ink,'right');type(slip,'Оплачено',114,192,31,ink,'center');
  for(let i=0;i<48;i++)rect(slip,18+i*4,248,rng()*2+1,60,0,ink);

  const price=sheet(512,339);
  rounded(3.638,1.222,2.912,.054,.416,.633,onyx,.023);
  cyl(3.636,1.009,2.912,.094,.157,.071,brass);
  const label=plane(3.609,1.222,2.912,.577,.382,price.canvas,-pi/2);
  function posScreen(ok){
    pad.fillStyle=ok?'#116950':'#1f2940';pad.fillRect(0,0,304,258);
    type(pad,ok?'Оплачено':'К оплате',152,52,36,'#fff','center');
    type(pad,'260 ₽',152,134,74,'#fff','center');
    if(ok)type(pad,'T-Pay',152,214,36,mint,'center');else waves(pad,144,211,41,gold);
    terminal.material.map.needsUpdate=true;
    price.fillStyle=ink;price.fillRect(0,0,512,339);
    type(price,'Кофе',28,70,62,'#fff');type(price,'260 ₽',479,70,64,gold,'right');
    rect(price,28,133,454,2,1,'#676e77');
    shield(price,86,227,110);type(price,ok?'Оплачено':'T-Pay',162,229,ok?59:82,ok?mint:'#fff');
    label.material.map.needsUpdate=true;
    receipt.visible=ok;
  }

  function coffee(x,y,z){
    shadow(x,y,z,.127,.121,.46);
    cyl(x,y+.105,z,.081,.063,.21,milk,22);
    cyl(x,y+.093,z,.078,.073,.083,0xc68041,22);
    cyl(x,y+.207,z,.089,.089,.018,onyx,22);
    cyl(x,y+.224,z,.076,.085,.023,slate,22);
    box(x-.056,y+.237,z,.009,.004,.039,onyx);
  }
  coffee(3.304,.975,1.489);coffee(3.49,.975,1.323);
  // Stainless espresso machine with steam wand and twin portafilters.
  rounded(6.26,1.032,2,.682,.126,1.37,slate,.05);
  rounded(6.421,1.304,2,.334,.513,1.28,nickel,.047);
  rounded(6.251,1.616,2,.691,.225,1.354,0x39584e,.053);
  rounded(5.901,1.618,2,.051,.157,1.218,onyx,.022);
  for(let i=0;i<21;i++)box(6.086,1.098,1.439+i*.055,.277,.008,.019,nickel);
  for(const z of [1.71,2.29]){
    cyl(6.043,1.481,z,.104,.079,.087,nickel);
    cyl(6.041,1.417,z,.072,.062,.044,onyx);
    cyl(5.93,1.432,z,.019,.019,.187,onyx).rotation.z=pi/2;
    cyl(6.044,1.38,z,.014,.014,.068,brass);
    coffee(6.039,1.101,z);
    for(let j=0;j<4;j++)cyl(5.858,1.619,z-.144+j*.096,.027,.027,.027,j===1?yellow:nickel).rotation.z=pi/2;
  }
  for(const z of [1.435,2.565]){
    cyl(6.001,1.325,z,.014,.014,.396,nickel).rotation.z=-.42;
    cyl(6.25,1.789,z,.032,.032,.167,brass);
  }
  for(let i=0;i<5;i++){
    const z=1.54+i*.225;
    for(let j=0;j<3;j++)cyl(6.2,1.778+j*.065,z,.056,.076,.094,i%2?milk:oat);
  }
  cyl(6.265,1.344,2.945,.181,.178,.712,onyx);
  cyl(6.265,1.839,2.945,.203,.093,.279,0x714734);
  cyl(6.265,1.998,2.945,.213,.213,.04,onyx);

  // The cutaway gallery on the left puts a phone, terminal and payment card
  // on three plinths under an embroidered-looking field of copper traces.
  const demo=sheet(1024,691);
  demo.fillStyle='#243043';demo.fillRect(0,0,1024,691);
  for(let i=0;i<22;i++){
    demo.strokeStyle=i%4?'#485364':'#ae8447';demo.lineWidth=3;
    demo.beginPath();demo.moveTo(20+i*44,691);demo.lineTo(20+i*44,470);
    demo.lineTo(280+i*24,210);demo.lineTo(280+i*24,0);demo.stroke();
  }
  rect(demo,58,66,908,153,67,ink);waves(demo,154,139,71,gold);
  type(demo,'Бесконтактная оплата',245,144,56,'#fff');
  for(let i=0;i<3;i++){
    const x=-6.22+i*1.164;
    shadow(x,0,-5.013,.746,.771,.44);
    cyl(x,.094,-5.013,.438,.433,.188,onyx,32);
    cyl(x,.528,-5.013,.401,.404,.728,oat,32);
    cyl(x,.866,-5.013,.411,.411,.041,yellow,32);
    cyl(x,.918,-5.013,.43,.43,.071,slate,32);
    cyl(x,1.106,-5.013,.043,.043,.313,brass);
    sign(x,.698,-4.593,.402,.095,['Телефон','Терминал','Карта'][i],ink,'transparent',0);
  }
  rounded(-5.07,1.599,-5.739,3.988,2.78,.212,onyx,.081);
  plane(-5.07,1.599,-5.63,3.904,2.634,demo.canvas);
  const sample=pinPad(-5.056,1.336,-5,0);
  rounded(-6.22,1.406,-5,.326,.623,.037,onyx,.061);
  const phone=sheet(196,392);
  rect(phone,0,0,196,392,25,'#25304b');shield(phone,98,133,119);
  type(phone,'T-Pay',98,241,50,'#ffffff','center');
  waves(phone,88,316,51,gold);rect(phone,65,11,67,12,6,ink);
  plane(-6.22,1.406,-4.979,.303,.588,phone.canvas);
  const card=sheet(411,260);
  rect(card,0,0,411,260,20,gold);
  rect(card,29,116,72,61,14,'#b4843e');waves(card,345,121,49,ink);
  type(card,'Т-Банк',27,51,43,ink);type(card,'••••  0000',26,211,30,ink);
  rounded(-3.892,1.356,-5,.561,.36,.025,lemon,.012);
  plane(-3.892,1.356,-4.985,.549,.349,card.canvas);

  // Foliage and seating sit outside the navigation mesh.
  function planter(x,z){
    shadow(x,0,z,.75,.66,.47);
    cyl(x,.264,z,.321,.251,.528,0x585954,22);
    cyl(x,.506,z,.33,.33,.057,brass,22);
    cyl(x,.534,z,.306,.306,.011,0x453123);
    for(let i=0;i<19;i++){
      const t=i*2.399,r=.118+rng()*.164,h=.299+rng()*.368;
      const leaf=ball(x+r*Math.sin(t),.51+h,z+r*Math.cos(t),.093,h*1.13,.052,
        [0x296250,0x447155,0x6a873e,0x46673f][i%4]);
      leaf.rotation.set(.219+r*.996,t,.131,'YXZ');
    }
  }
  for(const x of [-7.429,7.429])for(const z of [-6.951,-2.262,4.399,7.327])planter(x,z);
  for(const s of [-1,1]){
    const x=s*7.529;
    shadow(x,0,5.871,.773,1.618,.444);
    rounded(x,.242,5.871,.986,.362,2.301,onyx,.106);
    rounded(x+s*.36,.632,5.871,.24,.935,2.311,0x355553,.119);
    for(let j=0;j<8;j++){
      const z=4.889+j*.281;
      rounded(x+s*.264,.79,z,.184,.619,.279,0x46726b,.079);
      rounded(x-s*.091,.462,z,.809,.137,.279,0x59827a,.054);
    }
    rounded(x,.672,5.099,.409,.409,.328,lemon,.16).rotation.x=.39;
  }

  function update(state={}){
    board(state);webScreen(state.web);posScreen(state.pos);
    sample.material.map.needsUpdate=true;
    a.repaint?.();
  }
  update();
  return update;
};
