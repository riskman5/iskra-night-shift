// Shared by the 3D campaign and the short shift. Scene buffers only live during a close-up.
(()=>{
    function createBagScene(canvas){
     const {min,max,sin,cos,PI}=Math,view=canvas.getContext('2d');
     let c,seed,W,S,X,Y,B,desk,lights,room,front,gear,prev=-1;
     const rand=()=>((seed=seed*16807%2147483647)/2147483647);
     const start=(x,y,s=1,r=0)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,s)},end=()=>c.restore();
     function rect(x,y,w,h,f,r=0){c.fillStyle=f;if(!r)c.fillRect(x,y,w,h);else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}}
     function oval(x,y,w,h,f,r=0){c.beginPath();c.ellipse(x,y,w,h,r,0,PI*2);c.fillStyle=f;c.fill()}
     function path(d,f,s,w=1){let p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}return p}
     function line(x,y,b,d,f,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(b,d);c.strokeStyle=f;c.lineWidth=w;c.stroke()}
     function grad(x,y,b,d,...pal){let g=c.createLinearGradient(x,y,b,d);pal.forEach((v,i)=>g.addColorStop(i/(pal.length-1),v));return g}
     function glow(x,y,r,f){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,f);g.addColorStop(1,f.slice(0,7)+'00');oval(x,y,r,r,g)}
     function shade(x,y,w,h,a=.85){start(x,y);c.scale(w,h);c.globalAlpha=a;glow(0,0,1,'#080519');end()}
     function mark(x,y,s){
      start(x,y,s);path('M-34 -33H34V7Q34 25 0 39Q-34 25 -34 7Z','#ffcf33');
      path('M-22 -18H22V-4L16 -7H6V14L0 19L-6 14V-7H-16L-22 -4Z','#161924');end()
     }
     function tower(x,y,s){
      start(x,y,s);
      // Шпиль высотки и подсвеченные уступы.
      for(let j=0;j<4;j++){
       let w=128-j*34,h=72+j*38;
       rect(-w/2,-h,w,h,grad(-w/2,0,w/2,0,'#2d3554','#876c62','#46415c','#243453'));
       rect(-w/2,-h,w,4,'#f9ad69');
       rect(-w/2+6,-h-8,w-12,7,'#474060');
       for(let i=8;i<w-4;i+=10){
        line(i-w/2,-h+6,i-w/2,0,'#322c4a',6);
        for(let l=-h+7;l<0;l+=12)if(rand()>.26)rect(i-w/2-2,l,4,7,rand()>.42?'#ffc980':'#ffeba0')
       }
      }
      path('M-16 -187L-6 -208L-2 -241H2L6 -208L16 -187Z','#ffc893','#63495b',2);
      start(0,-249);glow(0,0,44,'#ff5533dd');path('M0 -12L3 -4H12L5 2L8 10L0 5L-8 10L-5 2L-12 -4H-3Z','#ffdd8f');end();
      end()
     }
     function office(){
      rect(0,0,W,desk,grad(0,0,0,desk,'#101e3c','#374a76','#c18184','#ffb16b'));
      glow(X-190*S,desk*.7,desk*.9,'#ffb07766');
      for(let i=0;i<100;i++)oval(rand()*W,rand()*desk*.64,rand()*1.5,1.1,'#e1edff85');
      for(let j=0;j<3;j++){
       for(let x=-55;x<W;){
        let w=24+rand()*66,y=desk*(.37+j*.17+rand()*.32);
        if(!j&&x>X-160*S&&x<X+60*S)y-=desk*.22;
        rect(x,y,w,desk-y,['#3d4163','#1c2a48','#0c1a32'][j]);
        rect(x,y,w*.18,desk-y,'#09183066');rect(x+w-2,y,2,desk-y,'#fbafb555');
        for(let l=y+5;l<desk;l+=8)for(let k=x+6;k<x+w-4;k+=7)if(rand()>.69)rect(k,l,4,3,rand()>.5?'#ffcd87ac':'#8adcff99');
        if(rand()>.39){rect(x+w*.16,y-7,w*.6,7,'#162443');line(x+w*.42,y-7,x+w*.42,y-21,'#242b4c',2);glow(x+w*.42,y-22,10,'#fb3636');oval(x+w*.42,y-22,1.8,1.8,'#ff8b67')}
        x+=w+4
       }
      }
      tower(X-(W>1030?292:221)*S,desk-16,desk*.0029);
      for(let x=X-387*S;x<W+desk*1.65;x+=desk*1.65){
       const post=x=>{rect(x,0,desk*.047,desk,'#0c1323');rect(x,0,1.8,desk,'#ab9eaa');rect(x+5,0,2,desk,'#33394c');path('M'+(x+20)+' 0l56 0 95 '+desk+'h-56Z','#cedfff0a')};
       post(x);if(x===X-387*S)for(let a=x-desk*1.65;a>-12;a-=desk*1.65)post(a)
      }
      rect(0,desk-27,W,27,'#0d1629');rect(0,desk-27,W,3,'#696579');
      let last;
      for(let i=0;i<=Math.ceil(W/35);i++){
       let x=i*35,y=33+38*sin(i*.36)+16*cos(i*.06);
       if(last)line(...last,x,y,'#120f1c',3);last=[x,y];line(x,y,x,y+12,'#271726',3);
       glow(x,y+15,37,'#ff9b37a0');oval(x,y+15,4,6,i%4===0?'#ff8655':'#fff3af');if(x>X-393*S||x<X-1048*S||y<desk-346*S)lights.push([x,y+15])
      }
      // Стол и отражения в лаке.
      rect(0,desk,W,1000,grad(0,desk,0,1000,'#c2865a','#805042','#603d39','#382738','#221c2f'));
      for(let i=0;i<750;i++){
       let x=rand()*W,y=desk+rand()*(1000-desk);
       line(x,y,x+W*rand()*.34,y+rand()*.6,i%2?'#25112730':'#ffc18424',rand()*2.2)
      }
      for(let y=desk+63;y<1000;y+=(y-desk)*.58){line(0,y,W,y,'#27192b80',2);line(0,y+2,W,y+2,'#ffbe752d')}
      line(0,desk,W,desk,'#ffdc96',4);
      glow(X+280*S,desk,412*S,'#ffad4699');
      start(X,B,S);
      glow(267,40,325,'#ffd69629');glow(-315,74,291,'#6caddc30');
      end();
      start(X-720*S,desk+103*S,S);
      shade(0,0,370,54);
      // Рабочее место, монитор с графиками и клавиатура.
      path('M-138 1L-101 -29H94L139 2V12H-138Z','#111624','#5b6275',2);
      rect(-29,-130,58,120,grad(-29,0,29,0,'#16202e','#333746','#0b0f1b'));
      start(-5,-235,.95,-.027);
      rect(-313,-183,626,368,'#0d101c',18);rect(-298,-168,596,327,grad(0,-168,0,159,'#142139','#17415c'),6);
      mark(-256,-129,.6);rect(-211,-135,143,12,'#a4d5e0',6);rect(250,-135,15,15,'#96ffc4',8);
      for(let j=0;j<2;j++){
       start(-276+284*j,-87);rect(0,0,268,217,'#0a1a34',8);
       for(let k=1;k<7;k++)line(8,24*k,257,24*k,'#42678a66');
       let last=90;
       for(let n=0;n<30;n++){let v=82+23*sin(n*.28+j*4)+13*cos(n*2)+rand()*12;line(10+8*n,last,18+8*n,v,j?'#f6c469':'#39e4e6',3);last=v;rect(11+8*n,185-32*rand(),5,26,'#95dce63b')}
       end()
      }
      rect(246,171,13,3,'#a4f6ff');end();
      start(-36,80,1,-.09);c.transform(1,0,-.52,.62,0,0);rect(-290,-20,580,164,'#17192a',13);
      for(let j=0;j<5;j++)for(let k=0;k<19;k++){if(j===4&&k>3&&k<10)continue;let w=k===3&&j===4?204:24;rect(k*30-284,j*30-12,w,26,'#566076',4);rect(k*30-284,j*30-10,w,25,'#232a3d',4);rect(k*30-275,j*30-4,5,3,'#a0bbcf')}
      end();end();
      start(X+409*S,desk+48*S,S*.84);
      shade(0,0,134,18);oval(0,0,88,11,'#23212b');
      rect(-14,-95,28,95,'#67352b');
      for(let i=0;i<5;i++){
       start(0,-39-i*55,1-i*.13);path('M-115 0Q-48 -31 0 -162Q46 -40 115 0L70 -7L87 6L20 -3L-9 10L0 0L-87 5L-71 -6Z',grad(0,-140,0,10,'#43806b','#195356','#102c3a'),'#84b389',2);
       for(let n=0;n<7;n++){let x=n*25-75,y=-28+.17*x+8*cos(n);glow(x,y,30,'#ffc752aa');oval(x,y,3,3,'#fff2bf');if(n%3===0){oval(x+11,y+9,9,10,grad(x,y,x+22,y+20,'#ffcf92','#da4538','#5a1026'));oval(x+8,y+5,2,2,'#ffdd9d')}}
       end()
      }
      start(0,-341);glow(0,0,88,'#ffaf3d');path('M0 -34L8 -10L33 -10L12 5L21 30L0 14L-21 30L-12 5L-33 -10L-8 -10Z','#ffe494');end();end();
     }
     const gold='#f5b52a',edge='#8c97ad';
     function bagBack(){
      shade(0,149,507,89);shade(-12,140,423,51);
      path('M-189 -96C-170 -191 -89 -220 0 -216S161 -200 191 -91',null,'#111528',36);
      path('M-197 -107C-175 -203 -84 -230 0 -225S165 -209 199 -101',null,edge,2);
      rect(-88,-242,176,50,grad(0,-242,0,-192,'#8d8490','#2c3041','#11131e'),17);
      for(let x=-71;x<=71;x+=9)line(x,-234,x,-200,'#12172188',4);
      path('M-350 81Q-360 -99 -272 -132Q-20 -156 262 -133Q350 -119 353 84Z',grad(0,-140,0,0,'#596071','#1d2336','#04091a'),edge,3);
      path('M-297 -48Q-295 -93 -242 -105Q-6 -127 246 -103Q293 -99 308 -38L303 68H-300Z','#05091b',gold,7);
      path('M-297 -44Q-295 -89 -242 -101Q-6 -123 246 -99Q293 -95 308 -34',null,'#89643a',3);
      path('M-202 -100Q-20 -121 206 -99L199 -47H-195Z',grad(0,-104,0,-59,'#17192e','#080c1a'));
      path('M-189 -73Q-18 -84 190 -73',null,'#262939',4);
      rect(136,-79,19,11,'#544132',4);
      for(let i=-1;i<=1;i++)line(i*109,-89,i*99,-43,'#212135',3)
     }
     function bagFront(){
      const body='M-349 -55Q-327 -95 -277 -53Q-253 -26 -201 -24Q0 -7 219 -28Q266 -36 299 -70Q339 -92 356 -36Q382 41 366 102Q358 143 315 148Q0 184 -325 145Q-380 135 -349 -55Z';
      path(body,grad(0,-60,0,161,'#55627a','#2e374f','#191e31','#0e101c'),edge,3);
      c.save();c.clip(new Path2D(body));
      for(let i=-500;i<400;i+=4)line(i,-90,i+141,175,'#acb8cb0c',1.8);
      for(let i=0;i<1600;i++)rect(rand()*720-360,rand()*236-73,2,1.3,'#c6def21c');
      for(let d of [-1,1]){
       start(0,0);c.scale(d,1);
       path('M252 -87Q296 28 273 164L398 150V-93Z',grad(255,0,363,0,'#101326','#364057','#171a2c'),edge,3);
       path('M284 131Q320 137 378 115L377 15Q326 30 277 27',grad(277,0,380,0,'#191d30','#353d51','#111724'),'#697487',3);
       line(292,39,352,32,gold,5);
       path('M159 -58L171 171H215L201 -53',grad(160,0,204,0,'#101323','#30394c','#0c0f1e'),'#74829b',2);
       c.setLineDash([6,6]);line(167,-28,178,158,'#c3cad67a',2);line(193,-28,205,158,'#c3cad67a',2);c.setLineDash([]);
       path('M163 24Q135 128 -1 127V109Q125 109 173 22','#0d1222','#46506b',2);
       end()
      }
      end();
      const zip='M-312 -71Q-269 -35 -215 -33Q0 -13 218 -36Q270 -44 303 -76';
      path(zip,null,gold,8);c.setLineDash([2,4]);path(zip,null,'#fff298',5);c.setLineDash([]);
      start(-229,-37,1,.29);rect(-7,0,14,39,'#ffdb6d',6);rect(-3,10,6,20,'#483340',3);end();
      rect(-55,104,110,28,grad(0,104,0,132,'#424b69','#1e2133','#151826'),8);
      for(let i=-43;i<=43;i+=7)line(i,109,i,126,'#5e688278',2);
      mark(0,47,1.12)
     }
     function shaker(){
      // Полупрозрачный пластик, деления, крышка на шарнире.
      const shape='M-81 -90L-64 129Q-64 156 0 157Q64 156 64 129L81 -90Z';
      path(shape,grad(-81,0,81,0,'#badaeecc','#a1b0c480','#4d9ac277','#2b4d6c9e','#264568af','#5ca1b47d','#def8ffdd'),'#b9dbe8',4);
      oval(0,131,62,18,'#8dc5db66');
      path('M-65 117 Q-8 145 65 117L61 141Q26 168 -61 141Z','#83e4f943','#eefaffaf',3);
      path('M-69 -62L-52 120L-43 121L-56 -61Z','#f4faff73');
      line(-48,-54,-40,70,'#ffffffaa',3);line(68,-70,53,108,'#fff5cd99',4);
      for(let j=0;j<=12;j++){let x=57-j*.9,y=-54+12*j;line(x-(j%3===0?17:9),y+3,x,y,'#e0f8ffed',2.4)}
      mark(-1,21,1.02);
      oval(0,-95,87,27,'#111a2b');
      path('M-86 -96L-86 -120Q-86 -143 0 -145Q85 -143 86 -120L86 -95Q67 -71 0 -72Q-66 -71 -86 -96Z',grad(-86,0,86,0,'#273142','#617186','#252f45','#14182d','#45455f'),'#b6bdd5',2);
      for(let n=-78;n<=78;n+=7){let y=-111-n*n*.002;line(n,y,n,y+22,'#171c2baa',3)}
      oval(0,-121,85,21,'#2c3546');
      path('M-86 -93Q-25 -60 86 -92L86 -84Q-8 -50 -86 -85Z','#ffc429');
      rect(-48,-158,75,31,'#151926',12);rect(-47,-164,75,26,grad(-47,0,26,0,'#fffa8a','#f7a319'),10);
      path('M-39 -150L24 -150L75 -127L61 -113L5 -132H-39Z','#ffcb2f','#ffe575',3);
      oval(57,-122,10,7,'#363348')
     }
     function protein(){
      const foil='M-122 -148Q0 -143 122 -148L121 -127L112 -124L121 -120L118 -87Q100 -2 124 117L121 142Q0 164 -121 142L-124 117Q-105 -4 -119 -90L-121 -121L-112 -124L-122 -127Z';
      path(foil,grad(-122,0,122,0,'#b97526','#ffce46','#ffe978','#ffd53f','#fcbd29','#c86e1e'),'#ffe8a6',3);
      for(let i=0;i<4;i++)line(-116,-140+i*4,116,-140+i*4,'#a3592088',1.8);
      path('M-119 -101Q-7 -94 119 -101',null,'#895329',5);
      path('M-119 -99Q-7 -92 119 -99',null,'#fff4c0',3);
      path('M-111 14L110 -52L121 115L108 131Q0 151 -110 132L-121 113Z',grad(-114,0,116,0,'#152237','#3e455d','#111327'));
      path('M-111 99L115 54L115 62L-113 121Z','#acbade24');
      path('M-103 -15L106 -30L104 24L-105 32Z','#181d2b');
      start(0,0,1,-.07);
      c.fillStyle='#fffbdd';c.font='900 38px Arial, sans-serif';c.textAlign='center';c.fillText('ПРОТЕИН',0,17,189);
      c.font='bold 15px Arial, sans-serif';c.fillStyle='#503423';c.fillText('С П О Р Т',0,-45);
      end();
      // Ломаные дольки шоколада на упаковке.
      for(let i=0;i<3;i++){
       let x=i===2?8:i===0?-33:34;
       start(x,i===2?62:95,.78,[.13,-.39,.33][i]);
       path('M-39 -15H39V17L21 26H-39Z','#532628','#c97643',2);
       path('M-39 -15L-29 -23H48L39 -15Z','#ffb667');
       path('M39 -15L48 -23V7L39 17Z','#914435');
       path('M-31 -8H28L20 9H-31Z','#853f2b','#df8651',2);
       end()
      }
      for(let d of [-1,1]){
       start(0,0);c.scale(d,1);
       path('M118 -94L78 -64L109 -75L101 12L117 119L109 135L121 140L124 117Q103 -10 118 -94Z','#6621164a');
       path('M120 115L60 99L109 118L93 131Z','#fff6bd32');
       path('M113 -90L86 -79L108 -83L99 -56Z','#fffbaf7d');
       end()
      }
     }
     function towel(){
      start(0,0,1,-.67);
      const shape='M-85 -98Q90 -110 122 -59C150 -19 142 44 117 67Q64 117 -90 97Z';
      path(shape,grad(0,-100,0,100,'#e6d9cd','#fffbee','#dad9dc','#b7b9cc','#77738a'),'#f7dfa8',2);
      c.save();c.clip(new Path2D(shape));
      for(let i=0;i<2500;i++)oval(rand()*217-76,rand()*207-102,rand()*2.2,1.5,rand()>.5?'#77698246':'#fffde178');
      for(let n=0;n<3;n++)path('M'+(80+6*n)+' -97q95 97 0 197',null,n===1?'#e4d4c3':'#d7a564',3);
      path('M30 -104Q107 -32 76 48Q69 85 34 106L-11 110Q38 77 41 6Q43 -58 -15 -105Z',grad(0,-100,0,100,'#ffcb5b','#ffd772','#db8e26','#70371a'));
      end();
      oval(-68,0,76,98,grad(-123,-73,-20,96,'#ffffef','#fff4da','#ceccd2','#827c95'));
      c.beginPath();
      for(let i=0;i<=17;i+=.12){let r=5+4*i;c.lineTo(-69+cos(i)*r,sin(i)*r*1.35)}
      c.strokeStyle='#a9a2a3';c.lineWidth=7;c.stroke();c.translate(-2,3);
      c.strokeStyle='#fff9ed';c.lineWidth=7;c.stroke();
      for(let i=0;i<1740;i++){let u=rand()*6.28,r=Math.sqrt(rand());oval(-68+cos(u)*r*75,sin(u)*r*98,rand()*2.2,1.5,rand()>.5?'#77698247':'#fffde17f')}
      end()
     }
     // Отдельные слои позволяют убрать вещи за передний край сумки.
     function layer(w,h,draw){
      const image=document.createElement('canvas');
      image.width=Math.ceil(w);image.height=Math.ceil(h);
      c=image.getContext('2d');c.lineJoin='round';c.lineCap='round';draw();return image
     }
     function setup(w,h){
      W=w/h*1000;seed=490;lights=[];
      const wide=W>1030;
      S=wide?min(1.06,W*.65/952):min(.675,W/936);
      X=wide?W*.678:W*.5;
      Y=wide?380:340-(S-.45)*243;
      B=wide?Y+max(318,354*S):min(625-169*S,Y+373*S);
      desk=Y-62*S;
      room=layer(w,h,()=>{c.scale(h/1000,h/1000);office();start(X,Y,S);bagBack();end()});
      const p=min(2.4,max(.85,h/1000*S));
      front=layer(800*p,300*p,()=>{start(400*p,100*p,p);bagFront();end()});
      gear=[shaker,protein,towel].map(fn=>layer(372*p,372*p,()=>{start(186*p,186*p,p);fn();end()}))
     }
     const moved=[-1,-1,-1];
     return function draw(t,mask,reduce){
      let {width:w,height:h}=canvas;
      if(!w||!h)return [null,null,null];
      if(!room||w!==room.width||h!==room.height)setup(w,h);
      c=view;c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(room,0,0);
      c.scale(h/1000,h/1000);
      let now=reduce?0:t;
      for(let i=0;i<lights.length;i++){let [x,y]=lights[i];c.globalAlpha=.5+.4*cos(i*4+now*2.7);glow(x,y,54,'#ffc05685')}
      c.globalAlpha=1;
      for(let i=0;i<104;i++){
       let x=(i*87.76+8*sin(now+i))%W,y=(i*51.5+now*(13+i%8*3))%desk;
       if(x<X-405*S&&y>desk-332*S||x>X+313*S||y>desk-35||Math.abs(x-X)<365*S&&y>Y-(Math.abs(x-X)<196*S?245:148)*S)continue;
       oval(x,y,1+i%3*.48,1+i%3*.48,'#ecf9ff8a')
      }
      const centers=[],air=[];
      for(let i=0;i<3;i++){
       const bit=1<<i,packed=mask&bit;
       if(packed&&prev!==-1&&!(prev&bit))moved[i]=t;
       if(!packed||reduce)moved[i]=-1;
       const u=packed?(moved[i]<0?1:min(1,max(0,(t-moved[i])/.67))):0;
       const q=u*u*(3-2*u),a=X+[-274,0,277][i]*S,b=B+[0,13,9][i]*S;
       const x=a+([ -174,-4,177][i]*S+X-a)*q,y=b+(Y-[27,33,23][i]*S-b)*q-278*S*sin(u*PI);
       centers.push(packed?null:[a/W,b/1000]);
       const paint=()=>{
        start(x,y,S*(1-.26*q+.08*sin(u*PI)),[-.02,.04,-.05][i]+(i-1)*.24*q+.19*sin(u*PI));
        c.drawImage(gear[i],-186,-186,372,372);end()
       };
       if(u>.69)paint();else{
        shade(a,b+[148,145,124][i]*S,[152,205,202][i]*S,48*S,max(0,.96-u*4));
        shade(a,b+[152,149,123][i]*S,[90,154,130][i]*S,18*S,max(0,.88-u*4));
        air.push(paint)
       }
      }
      start(X,Y,S);c.drawImage(front,-400,-100,800,300);end();
      for(let paint of air)paint();
      prev=mask;c.restore();return centers
     }
    }

function createShakeScene(canvas) {
  const view=canvas.getContext('2d'), background=document.createElement('canvas');
  let c=view, seed=41,ready=false;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const grad=(g,colors)=>{colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
  const hor=(x,w,...colors)=>grad(c.createLinearGradient(x,0,x+w,0),colors);
  const ver=(y,h,...colors)=>grad(c.createLinearGradient(0,y,0,y+h),colors);
  const glow=(x,y,r,color)=>oval(x,y,r,r,grad(c.createRadialGradient(x,y,0,x,y,r),[color,color.slice(0,7)+'00']));
  function path(d,col,line=0){const p=new Path2D(d);if(line){c.lineWidth=line;c.strokeStyle=col;c.stroke(p)}else{c.fillStyle=col;c.fill(p)}}
  function box(x,y,w,h,col,r=0){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()}
  function oval(x,y,rx,ry,col){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill()}
  function mark(x,y,size){
    c.save();c.translate(x,y);c.scale(size/100,size/100);
    path('M-50 -43H50V3 Q50 36 0 52 Q-50 36 -50 3Z','#ffdc25');
    path('M-31 -22H31V-4L10 -6V24H-10V-6L-31 -4Z','#13161a');c.restore()
  }
  function backdrop(w,h,s,cx,cy){
    background.width=w;background.height=h;c=background.getContext('2d');seed=41;
    const u=h/900,W=w/u;
    c.scale(u,u);
    box(0,0,W,900,ver(0,700,'#09162d','#527391','#e09d87','#204768'));
    for(let i=0;i<42;i++)glow(W*rand(),130+rand()*300,130,'#ffa18712');
    for(let i=-1;i<Math.ceil(W/72);i++){
      const x=i*72,y=180+rand()*160;
      box(x,y,71,440,ver(y,300,'#314361','#19334e'));
      box(x+6,y-4,63,5,'#c6daea');
      for(let j=0;j<20;j++)for(let k=0;k<6;k++)box(x+k*11+5,y+7+j*15,7,9,rand()<.22?(rand()<.6?'#ffcd85':'#ffaf58'):'#5ba3ca55');
    }
    for(let i=0;i<600;i++)oval(W*rand(),rand()*505,rand()*3,2,'#b5e3ffad');
    for(let x=-15;x<W;x+=187){box(x,0,19,540,hor(x,19,'#101d2f','#132537','#6297ae'))}
    for(const y of [162,440])box(0,y,W,14,'#182c41');
    box(0,500,W,400,ver(500,350,'#213349','#080d1a'));
    path('M0 0H'+W+'V50L0 179Z','#091323');
    for(let x=-90;x<W;x+=332){
      const y=114-88*x/W;
      c.save();c.translate(x,y);c.rotate(-.08);box(0,0,272,18,'#45566a',8);box(6,7,260,9,'#ffdea6',5);
      glow(135,15,145,'#ffbc5f55');c.restore();
    }
    // Perspective rack, individual cast plates and knurled handles
    c.save();c.translate(W*.64,378);c.transform(1,-.078,0,1,0,0);
    for(let x=-128;x<W*.45;x+=390)box(x,-186,24,515,hor(x,24,'#0e2031','#7aaabd','#1b3341','#081529'),5);
    for(let x=-90;x<W*.45;x+=390){
      box(x-88,-111,375,13,'#b6d5de');
      for(const [j,r] of [[0,85],[21,79],[41,73]]){
        oval(x+j,-105,r*.68,r,'#0a1422');oval(x+j+9,-105,r*.67,r,hor(x-50+j,110,'#49647c','#202c45','#11203a'));
        oval(x+j+10,-105,r*.55,r*.87,'#0f2030');
      }
      oval(x+53,-105,19,26,'#445069');box(x+54,-111,91,14,ver(-111,14,'#e1e9fa','#667790','#151a23'));
    }
    for(let k=0;k<2;k++){
      c.save();c.translate(26*k,80+114*k);box(-333,7,W+480,32,ver(7,32,'#69839c','#102236','#060c19'));
      for(let i=-2;i<W*.45/148+1;i++){
        c.save();c.translate(i*148,0);c.rotate(.13);
        box(-47,-11,94,14,ver(-11,14,'#ebf2ff','#7692a5','#162835'));
        for(const x of [-44,44]){
          box(x-21,-53,43,86,ver(-53,86,'#7395ac','#122535','#060f22'),12);
          oval(x+15,-10,19,43,'#09141f');oval(x+15,-10,14,31,'#334353');oval(x+16,-10,11,26,'#0d1923');oval(x+16,-10,5,10,'#b8a06c');
        }c.restore()
      }c.restore()
    }c.restore();
    glow(W*.77,203,260,'#ffb26646');
    box(0,0,W,900,hor(0,W,'#020a1bcc','#06173650','#0b18313a'));
    // Holiday garland reflected in windows
    c.lineWidth=2;c.strokeStyle='#191a28';c.beginPath();
    for(let i=0;i<W+32;i+=16)c.lineTo(i,142-82*i/W+47*Math.sin(i/120)**2);
    c.stroke();
    for(let i=0;i<W;i+=32){
      const y=147-82*i/W+47*Math.sin(i/120)**2;
      glow(i,y,44,'#ffaa44a8');glow(i,y,12,'#ffc752aa');oval(i,y,3.8,5,'#ffefad')
    }
    // Draw the far field slightly out of focus once, also on low-DPI screens.
    const soft=document.createElement('canvas');
    soft.width=Math.max(1,Math.round(W/4));soft.height=225;
    soft.getContext('2d').drawImage(background,0,0,soft.width,soft.height);
    c.drawImage(soft,0,0,W,900);

    c.setTransform(s,0,0,s,cx,cy);
    const L=-cx/s-10,R=w/s+20,H=(h-cy)/s;
    box(L,-92,R,H+110,ver(-92,320,'#9b6951','#583b36','#141523'));
    for(let y=-85;y<H;y+=64){
      box(L,y,R,63,ver(y,64,'#ffd7a36e','#c38e6044','#53362e77','#231821aa'),1);
      for(let i=0;i<95;i++)box(L+R*rand(),y+rand()*61,rand()*185,.4+rand(),'#38161a42');
      box(L,y+61,R,4,'#200f18');
    }
    // Chilled water dispenser
    oval(-335,-11,185,26,'#120f1b91');c.save();c.translate(-340,0);
    const steel=hor(-142,284,'#30445b','#97bbcf','#668399','#334759','#111d32');
    box(-120,-970,240,454,ver(-940,430,'#529abb','#81d8ea','#1c5384'),80);
    for(let y=-895;y<-587;y+=71){box(-124,y,248,27,ver(y,27,'#1c5275','#87dfff','#2678a4'),12)}
    box(-94,-940,20,343,'#ffffff2a',10);box(-143,-560,286,539,steel,28);
    box(-143,-551,286,60,'#192535',19);box(-126,-483,248,87,steel,10);
    for(let i=0;i<3;i++){oval(-43+i*44,-441,13,13,'#17263a');oval(-43+i*44,-441,7,7,i?'#74d4ec':'#ffbc62')}
    box(-120,-382,240,321,'#121f2b',18);box(-111,-376,222,286,ver(-376,286,'#061322','#395265'),15);
    for(let i=-88;i<=88;i+=22)box(i,-83,9,18,'#68889d',5);
    for(let i of [-52,52]){
      box(i-19,-378,38,61,hor(i-19,38,'#1a2c39','#9eb7c5','#132132'),7);
      box(i-18,-324,36,64,i>0?'#3385b4':'#ac534d',8);
    }
    c.restore();
    // Rolled cotton towel
    oval(286,45,200,26,'#130e1da0');
    c.save();c.translate(287,16);c.rotate(-.115);
    for(let j=0;j<2;j++){
      const y=-78*j;
      box(-129,y-50,288,92,ver(y-50,93,'#fff2dc','#a8b7c8','#5c758d','#253349'),34);
      oval(-111,y-4,28,44,'#8397ac');oval(-109,y-3,20,31,'#344e68');oval(-111,y-6,16,24,'#9badb4');
      for(let i=0;i<500;i++)box(-109+rand()*243,y-48+rand()*84,2,2,'#fffffe24');
      for(const x of [68,83,89])box(x,y-48,x===68?10:3,85,'#172c4999');
    }
    c.restore();
    box(L,-110,R,H+114,ver(-110,H+110,'#09132400','#09132424','#030916c9'));
    c=view
  }

  function pouch(move,small){
    const scale=small?.76:1,rest=-114-298*scale;
    c.save();
    if(move===0)oval(140+110*scale,-114,109*scale,9,'#17101c87');
    c.translate(140-126*move,rest+(-488-rest)*move-56*Math.sin(move*Math.PI));c.rotate(-move*2.22);c.scale(scale,scale);
    path('M7 0H212L204 30Q198 113 225 263L211 292Q116 314 1 292L-7 265Q21 110 9 32Z',hor(-5,225,'#916006','#ffdd67','#ffb414','#fff172','#ffcb1e','#af6c04'));
    path('M4 13H210M6 22H207M13 38H204','#8c5300',2);
    path('M0 204L205 83L213 174L-3 282Z',hor(0,218,'#0f1b32','#29354c','#0c182b'));
    path('M4 188L203 72M8 293L214 192','#1a2437',4);
    c.textAlign='center';c.font='bold 17px Arial,sans-serif';c.fillStyle='#322115';c.fillText('С П О Р Т',99,88);
    c.textAlign='center';c.font='900 30px Arial,sans-serif';c.fillStyle='#fffced';
    c.save();c.translate(102,185);c.rotate(-.459);c.fillText('ПРОТЕИН',0,0);c.restore();
    c.font='700 14px Arial,sans-serif';c.fillStyle='#2b2838';c.fillText('ШОКОЛАД',131,259);
    path('M19 48L42 57L7 245ZM199 43L172 83L208 198ZM71 278L97 272L112 302Z','#fffce42c');
    path('M21 21L11 126M9 273Q94 297 218 272','#faf7e526',4);c.restore()
  }
  function cap(x,y,scale){
    c.save();c.translate(x,y);c.scale(scale,scale);
    path('M-87 -26Q-195 -43 -130 -97Q-104 -122 -85 -77L-56 -43','#cc8610',15);
    const paint=hor(-133,266,'#bd7607','#ffcf1b','#fff56d','#ffdc25','#faae03','#b9660a');
    box(-134,-36,268,63,paint,17);oval(0,20,133,17,'#a4670f');
    oval(0,15,134,17,paint);
    for(let i=0;i<43;i++){const a=i*Math.PI/42;box(Math.cos(a)*130,-26+14*Math.sin(a),2,39,'#6e380041',1)}
    oval(0,-29,133,22,'#fff180');
    path('M-123 -34Q-104 -87 -15 -73L58 -67L100 -58L121 -33Q0 -7 -123 -34',paint);
    box(46,-101,57,60,hor(46,57,'#252938','#485261','#1b1e2b','#090b14'),14);
    box(-17,-104,128,26,ver(-104,26,'#575b62','#272935','#0d0f18'),12);oval(74,-101,32,6,'#65656b');
    oval(-18,-87,23,21,'#111923');oval(-18,-87,12,11,'#ffce17');c.restore()
  }
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  return function draw(t,state,reduce){
    if(reduce)t=0;
    const {phase,progress,level}=state,w=canvas.width,h=canvas.height,portrait=w<h,
      open=phase==='water'||phase==='pour',mix=phase==='mix'||phase==='serve',
      shake=mix&&!reduce?(state.kick||0):0,s=Math.min(w/(portrait?625:928),h/(portrait?1290:865)),
      cx=w*(portrait?.49:.66),cy=h*(portrait?.595:.84);
    if(background.width!==w||background.height!==h||!ready){
      backdrop(w,h,s,cx,cy);ready=true
    }
    c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(background,0,0);
    c.setTransform(s,0,0,s,cx,cy);
    const powder=phase==='powder',a=powder?progress:0,
      move=powder?(reduce?1:smooth(Math.min(a/.18,(.75-a)/.19))):0,
      lid=reduce?0:smooth((a-.72)/.28);
    pouch(move,w/s<1100);
    if(!mix&&lid<1)oval(247,58,150*(1-lid),22*(1-lid),'#120e1c90');
    if(open||powder&&!reduce&&a<.09){
      c.save();c.translate(-203,0);c.scale(1-.94*smooth(a/.09),1);c.translate(203,0);
      path('M-202 -508V-552Q-201 -610 -155 -610H-39Q0 -610 0 -573V-549','#142335',37);
      path('M-203 -508V-552Q-201 -610 -155 -610H-39Q0 -610 0 -573V-549',ver(-624,84,'#c7e9f4','#536476','#9cb0bc','#415461'),26);
      box(-24,-565,48,46,hor(-24,48,'#415361','#dbf3f8','#8995a2','#283848'),7);oval(0,-521,23,5,'#132436');
      if(phase==='water')oval(0,-509+3*Math.sin(t*5),5,7,'#96def4');
      c.restore();
    }
    const Y=-23-393*level,wave=t*7,bob=shake*48;
    oval(0,7,125,24,'#1b1524aa');
    c.save();c.translate(bob,-Math.abs(bob)*1.75);c.translate(0,-209);c.rotate(shake*.29);c.translate(0,209);
    const vessel='M-121 -425Q-130 -394 -124 -346L-99 -23Q-97 17 0 16Q97 17 99 -23L124 -346Q130 -394 121 -425Z';
    path(vessel,hor(-127,254,'#94c9d6cb','#e2f6ffa6','#cdedfa61','#bfdff567','#97c0d3ab','#4a6b80c9'));
    path(vessel,'#ebffffda',4);
    oval(0,-426,121,15,'#354354c4');oval(0,-426,120,14,'#5b839783');
    c.save();c.clip(new Path2D(vessel));
    if(open){
      // Water level range 56–74% of the usable volume
      box(-120,-314,240,71,'#ffd21e4d');
    }
    const fill=powder?smooth((a-.25)/.43):mix?1:0;
    if(phase==='pour'){
      path('M-12 -530L-7 '+Y+'H9L12 -530Z',hor(-12,24,'#c2fffea6','#55c4efcc','#a9eeff7e','#eeeeffcd'));
      for(let j=0;j<9;j++)box(j%3*5-6,-419+(j*81+t*497)%(416+Y+16),1.6,15,'#f3fcffcd',1)
    }
    if(level>0){
      c.save();c.translate(0,Y);c.rotate(-shake*.19+.027*Math.sin(wave)*(open?1:0));
      const water=ver(-5,300,'#b1fdffeb','#45bbd9cc','#177695d9','#0d4c6ec7');
      const cream=ver(0,319,'#fff7dd','#f4e3bf','#d7b18b','#b58d68');
      const liquid='M-172 0Q-130 -8 -71 0T55 0T168 0V492H-172Z';
      path(liquid,water);
      if(fill){c.save();c.globalAlpha=fill*(mix?.68+progress*.32:.68);path(liquid,cream);c.restore()}
      oval(0,0,119,10,fill>.2?'#ffebc5':'#c3fcff');
      seed=37;
      const bubbles=fill?75:33;
      for(let i=0;i<bubbles;i++){
        const x=rand()*217-109,y=(rand()*390+450-t*33%390)%390,r=rand()*3+.7;
        if(y<-Y)oval(x,y,r,r,'#ffffff8e')
      }
      if(phase==='pour'){
        for(let i=0;i<32;i++){
          const f=(t*2.8+rand())%1;oval((rand()-.5)*122*f,-Math.sin(f*Math.PI)*rand()*41,rand()*3+1,3,'#d7faffc2')
        }
        oval(0,-3,31+7*Math.sin(wave),7,'#f5fffbe7');
      }
      if(fill){
        const clouds=fill*(mix?1-progress:1);
        c.save();c.globalAlpha=.7*clouds;
        for(let i=0;i<7;i++){
          const x=35*Math.sin(i*3+t*2),y=23+16*i;
          glow(x,y,58,'#fff6dccb')
        }
        c.restore();
        const foam=mix?.18+progress*.82:0;
        for(let i=0;i<123;i++){
          const x=(rand()-.5)*(mix?222:145),r=rand()*(mix?6:5)+2;
          const y=mix?-rand()*foam*31+Math.sin(x*.064+t*3)*4:-(66-Math.abs(x))*.46*fill*rand();
          oval(x,y,r,r,i%4?'#fff5dc':'#e4ca98');
        }
      }
      c.restore()
    }
    c.restore();
    path(vessel,hor(-127,254,'#ffffff55','#edfaff08','#ffffff22','#ffffff04','#030f201a','#deffff4f'));
    path('M-110 -383L-82 -30Q-77 -19 -65 -16L-86 -373Z','#ffffff59');
    path('M-62 -398L-41 -215L-40 -397Z','#ffffff26');
    path('M111 -374L88 -44M102 -172L91 -54','#ffffffab',3);
    // Match the 500 ml graduations in the 3D room to the actual liquid height.
    c.save();c.textAlign='right';c.textBaseline='middle';c.font='bold 19px Arial,sans-serif';
    for(let i=1;i<=19;i++){
      const x=79+i,y=-23-i*393/20,long=i%4===0;
      const len=long?19:9;
      box(x-len,y-2,len,5,'#112b4185',2);
      box(x-len,y-2,len,2.5,'#fdfaf2',1);
      if(long){
        const value=String(i*25);
        c.fillStyle='#132335bf';c.fillText(value,x-23,y+2);
        c.fillStyle='#fffdf4';c.fillText(value,x-23,y);
      }
    }
    c.restore();
    if(open){
      c.save();c.clip(new Path2D(vessel));
      const hit=level>=.56&&level<=.74;
      const tape=hor(-123,246,'#ca8812','#fff29d',hit?'#fffa99':'#ffda27','#fff7a4','#d99508');
      for(const y of [-314,-243]){
        path('M-125 '+(y-5)+'q125 10 250 0','#6736088a',8);
        path('M-125 '+(y-6)+'q125 10 250 0',tape,5);
      }
      for(const x of [-115,115])box(x-7,-318,14,71,tape);
      if(hit)path('M-111 -299L-89 -282L-111 -265Z','#ffed57');
      c.restore()
    }
    mark(-25,-142,96);
    path('M-96 -23Q-70 14 71 -7Q91 -12 97 -26','#d2eef5b3',5);
    for(let j=0;j<3;j++){
      const y=-427+j*11;
      path('M-123 '+y+'q123 26 246 0','#4c7284',7);
      path('M-123 '+(y-2)+'q123 26 246 0','#ecffffcf',4)
    }
    if(open&&phase==='pour'){
      const stream=hor(-12,24,'#c2fffea6','#55c4efcc','#a9eeff7e','#eeeeffcd');
      box(-11,-519,22,101,stream);box(-7,-506+(t*420)%55,3,28,'#ffffffbd',2);
    }
    if(powder&&(reduce||a>=.18&&a<.69)){
      seed=47;
      for(let i=0;i<302;i++){
        const f=(rand()+t*5.7)%1;
        if(!reduce&&(a<.18+.13*f||a>.56+.13*f))continue;
        const x=17+(rand()-.5)*(16+f*62)-f*11;
        oval(x,-491+f*(485+Y),1+rand()*2.2,2,i%5?'#fff6db':'#e8c588')
      }
    }
    if(mix)cap(0,-421,1);
    else{
      const swing=Math.sin(lid*Math.PI);
      c.save();c.translate(245*(1-lid)+61*swing,30-451*lid-198*swing);
      c.rotate(.23*swing);cap(0,0,.89+.11*lid);c.restore();
    }
    c.restore();c.restore()
  }
}

function createSaunaScene(canvas){
 const c=canvas.getContext('2d'),{sin,cos,min,max,PI}=Math,tau=PI*2;
 let backdrop,previous='',start=0;
 const pose=(x=0,y=0,s=1,a=0)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)};
 const end=()=>c.restore();
 function path(d,f,col,w=1){let p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(col){c.lineWidth=w;c.strokeStyle=col;c.stroke(p)}}
 function line(x,y,u,v,col,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function oval(x,y,w,h,col,a=0){c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=col;c.fill()}
 function grad(x,y,u,v,...pal){let g=c.createLinearGradient(x,y,u,v);pal.forEach((v,i)=>g.addColorStop(i/(pal.length-1),v));return g}
 function glow(x,y,r,f){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,f);g.addColorStop(1,f.slice(0,7)+'00');oval(x,y,r,r,g)}
 function ease(a,b,t){const u=min(1,max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
 // Coordinates relative to the pair on the bench. Render wood grain and the skyline once per size.
 function room(L,R,T,B,win){
  let seed=23171;
  const rand=()=>(seed=seed*16807%2147483647)/2147483647;
  rect(L,T,R-L,B-T,'#201221');
  function plank(y,h,a,b,shine){
   rect(L,y,R-L,h-3,grad(0,y,0,y+h,a,b));
   rect(L,y,R-L,2,shine);
   for(let i=0;i<75;i++){
    const x=L+(R-L)*rand(),v=y+3+(h-7)*rand(),l=20+rand()*245,off=(rand()-.5)*8;
    path('M'+x+' '+v+'q'+l*.6+' '+off+' '+l+' 0',null,rand()>.4?'#40142136':'#ffb46929',rand()*2+.28)
   }
   for(let i=0;i<3;i++){
    const x=L+(R-L)*rand(),v=y+h*.52+(rand()-.5)*h*.45;
    oval(x,v,44,4,'#60242133');oval(x,v,23,3,'#fdac6934');oval(x,v,13,2.7,'#56232475')
   }
  }
  for(let y=546;y>T-78;y-=78)plank(y,78,'#a14926','#60252a','#f1904d');
  // Frosted picture window, lit office towers and snow.
  let edge=win.r;
  rect(L,T,edge-L,win.b-T,grad(0,T,0,win.b,'#0e1330','#1b4770','#b88785'));
  glow(edge-261,win.b*.35+T*.65,150,'#8bdcff4a');
  oval(edge-261,win.b*.35+T*.65,28,28,'#f6edd1');
  for(let i=0;i<80;i++)oval(edge-(edge-L)*rand(),T+rand()*(win.b-T),.6+rand(),1,'#e1f4fe99');
  for(let j=0;j<2;j++)for(let x=edge;x>L;){
   const b=38+rand()*70,top=win.b-38-rand()*135-(j?0:115);
   const tint=j?'#0c1a34':'#1c3556';
   rect(x-b,top,b,win.b-top,tint);rect(x-b,top-3,b,3,'#aecce1');
   rect(x-b,top,9,win.b-top,'#95c4f023');
   for(let i=x-11;i>x-b+9;i-=10)for(let y=top+11;y<win.b-7;y+=14)if(rand()>.74)rect(i,y,6,6,rand()>.49?'#ffc487b5':'#88cee377');
   if(rand()>.58){
    line(x-17,top,x-17,top-38,tint,3);
    glow(x-17,top-38,10,'#ee526594');oval(x-17,top-38,2,2,'#fc9e83')
   }
   x-=b+rand()*16
  }
  for(let x=edge;x>L;x-=399){
   pose(x,win.b);
   path('M-28 0L-179 -800H-93L0 -211V0M-198 -800L-50 0H-71L-220 -800','#d6eaff09');
   rect(-17,T-win.b,17,win.b-T,'#1c1b2b');rect(-17,T-win.b,3,win.b-T,'#7597a5');end()
  }
  rect(L,win.b-8,edge-L,40,grad(0,win.b-8,0,win.b+32,'#df9f70','#743c33','#281321'));
  rect(L,win.b-8,edge-L,3,'#ffe5be');
  rect(edge-14,T,38,win.b+32-T,grad(edge-14,0,edge+24,0,'#1f1721','#83452c','#43232a'));
  rect(edge+24,T,4,win.b+32-T,'#ffb55e');
  glow(edge+29,239,283,'#ff983e60');
  // Brass thermometer and a slatted wall lamp.
  pose(edge+132,edge>-150?56:108,edge>-150?.81:1);
  oval(0,8,66,64,'#20111d72');oval(0,0,65,65,grad(-42,-39,31,42,'#ffe5a1','#b36738','#5e2422'));
  oval(0,0,58,58,'#442027');oval(0,0,55,55,grad(0,-55,0,51,'#cf8548','#ffce82'));
  for(let i=-12;i<=12;i++){
   pose(0,0,1,i*.19);
   line(0,-47,0,i%3?-42:-35,i>5?'#b9282c':'#793627',i%3?2:4);end()
  }
  line(-7,8,24,-29,'#ac2725',5);oval(0,0,7,7,'#51282a');oval(-1,-1,3,3,'#ffbf6f');
  c.font='bold 14px sans-serif';c.fillStyle='#622829';c.fillText('°C',-7,31);end();
  pose(min(R-38,380),207,R<419?.75:1);
  glow(0,0,335,'#ff962dcd');glow(0,0,185,'#ffd250ad');
  rect(-42,-99,84,198,grad(-42,0,42,0,'#ff9413','#fff8a0','#fffde3','#ffa322'));
  for(let i=-4;i<=4;i++)rect(-46,i*22-6,92,12,grad(-46,0,46,0,'#70321e','#c26d33','#613032'));
  glow(0,0,121,'#ffc03866');end();
  for(let i=0;i<4;i++){
   const y=380+i*59;
   rect(L,y+9,R-L,61,'#28141f9c');plank(y,56,'#db873c','#8b4329','#ffe299');
   for(let x=-395;x<R;x+=390)oval(x,y+21,4,4,'#411d22a1')
  }
  for(let i=0;i<4;i++)plank(612+i*21,21,'#ffa653','#c06835','#ffc77a');
  plank(696,61,'#9b4628','#66312e','#ffcb75');
  rect(L,758,R-L,161,grad(0,758,0,819,'#ff9329','#552229','#281625'));
  rect(L,758,R-L,6,'#ffe283');
  for(let i=0;i<3;i++)plank(823+27*i,27,'#c7733b','#894128','#ffb573');
  for(let y=905;y<B;y+=59)plank(y,59,'#5e2828','#321825','#b96532');
  oval(0,660,341,24,'#42162184');
  oval(128,671,206,25,'#270f2299');oval(-167,662,114,25,'#270f228f');
  if(L<-791){
   // Birch whisk in its coopered pail.
   pose(-682,650);
   oval(0,0,119,19,'#3414269c');
   path('M-87 -117L-72 -2Q-9 24 72 -2L87 -117',grad(-84,0,88,0,'#5b2224','#a94e2c','#fcae51','#b46333','#7d3029'));
   for(let i=-4;i<=4;i++)line(i*19,-117,i*16,-2,'#43242b8a',3);
   for(let j of [-85,-36]){
    pose(0,j);
    path('M-83 -7Q0 21 83 -7L82 6Q2 33 -82 6Z',grad(-84,0,79,0,'#21152a','#b58b69','#423140','#7b5348','#211329'));
    path('M-83 -7Q0 21 83 -7',null,'#f7b76c',1.8);end()
   }
   oval(0,-117,86,18,'#ffb963');oval(0,-117,79,14,'#5f2223');oval(0,-113,75,10,'#74453e');
   path('M-82 -91C-112 -246 99 -246 79 -90',null,'#3a2231',7);
   for(let i=0;i<5;i++){
    pose(-2,-111,1,-.38+rand()*.65);
    const h=140+rand()*74;
    line(0,0,0,-h,'#a37c49',5);
    for(let j=0;j<15;j++){
     let side=j%2?1:-1,y=-h+j*7;
     pose(0,y,.76+rand()*.35,side*(.4+rand()*.86));
     path('M0 0Q-28 -16 0 -49Q27 -17 0 0',grad(0,-49,0,0,rand()>.5?'#b3af52':'#73954d','#344635','#2a2825'));
     line(0,0,0,-39,'#e3bf6b92',1.8);end()
    }
    end()
   }
   end()
  }
 }

 function pavel(t,steam,rest,nod){
  const breath=5*sin(2.2*t),ink='#331e28',edge='#ffc481';
  pose(148,250);
  const towel=grad(-120,149,112,408,'#fffada','#edd9b8','#c39e8d','#916e70');
  const shadow='#7c362f93';
  // Legs, slippers, bench casts.
  for(const s of [-1,1]){
   pose(s*88,377,1,s*.11);
   path('M-42 56Q-54 -12 -3 -12Q48 -8 42 46Q39 117 21 164L19 210H-21Q-17 150 -35 111Z',grad(-45,0,45,0,'#a74e42','#e29461','#a5493c','#713433'));
   path('M-42 51Q-7 70 40 55L36 89Q6 76 -40 95Z','#5d1b2788');
   oval(0,227,54,10,'#25132178');
   c.scale(s,1);
   path('M-23 181L-32 216Q4 231 68 221Q82 209 76 200L27 182Z','#27202d');
   path('M-26 196Q-27 169 -17 156L22 160Q24 179 56 185Q74 189 69 202Q4 215 -26 196','#b76648');
   path('M-5 207Q-4 178 29 173L60 184Q40 189 35 210Z','#383342');path('M6 203Q12 184 40 179M15 204Q21 184 48 182',null,'#f8c87e',4);end()
  }
  pose(0,362);c.scale(1,1-breath/376);c.translate(0,-362);
  // Broad shoulders, chest and lower ribs above the folded towel.
  const skin=grad(-169,70,158,196,'#ffb56f','#f3ab72','#d77b55','#ac503e','#f79851');
  path('M-58 24Q-43 70 -88 86C-113 94 -158 87 -171 142Q-182 169 -177 200L-118 202L-101 294L117 289L132 173L180 183Q183 94 118 92Q64 82 44 58L39 26Z',skin,edge,2);
  path('M-59 29L44 45Q22 78 20 101L-9 135L-59 92Z',shadow);
  path('M-124 127Q-93 109 -66 120Q-38 131 -24 138Q-61 126 -124 127M96 124Q66 109 10 137Q58 131 96 124',shadow);
  path('M-146 111Q-126 96 -104 95M47 64Q74 89 116 93M-98 116Q-82 112 -68 117M49 117L70 113',null,'#ffda86',4);
  path('M-153 126Q-106 101 -104 176L-101 243L-140 311Q-175 345 -190 300Q-199 242 -187 215Q-186 155 -153 126Z',grad(-182,169,-105,194,'#ffd191','#e08b55','#a13f34','#592737'));
  path('M-167 133Q-145 105 -124 128M-182 200Q-182 222 -182 234',null,'#ffdda0',3);
  path('M-122 169Q-143 193 -171 176Q-152 195 -164 214Q-141 186 -122 169M-178 217Q-186 235 -177 251Q-180 224 -159 201Z','#9b493553');
  path('M-114 165Q-123 245 -167 271Q-131 262 -126 248L-99 211Z',shadow);
  path('M-126 135Q-97 149 -99 175Q-104 214 -117 229L-113 273L105 271L124 188L101 118Q44 118 -6 141Q-75 121 -126 135Z',grad(-106,154,95,214,'#af4d37','#e99159','#f6a866','#bd553c','#77322b'));
  path('M-116 134Q-71 116 -19 142C-14 145 -12 184 -19 202Q-28 213 -73 209Q-106 199 -107 174Q-107 150 -116 134Z',grad(-55,120,-58,219,'#ffb16d','#fda566','#e78a57','#ba543d'));
  path('M-10 146Q30 119 95 120Q103 136 101 166Q85 207 65 208Q2 216 -6 201Q-14 183 -10 146Z',grad(61,124,39,224,'#ffbe75','#ffab6a','#ed8a50','#bd5438'));
  path('M-99 198Q-78 217 -19 202Q-30 215 -74 218L-98 213L-111 229Z M-6 201Q16 220 84 201Q71 215 26 219L8 217Q-4 213 -6 201Z','#7831339f');
  path('M-17 163L-16 196L-14 191L-10 168L-8 187L-7 154Q-14 178 -17 163M-97 209L-101 239L-89 247L-90 231L-65 240L-99 218M98 193Q95 224 66 242L90 236L75 251L103 237L107 209Z','#7c302f7a');
  path('M-8 229Q19 222 44 231L38 239L5 235L-10 244M-18 229L-25 247Q-48 233 -63 238Q-54 226 -18 229Z','#ffb46c');
  path('M-92 144Q-67 130 -32 147M10 151Q44 127 80 136M24 148Q40 142 47 144',null,'#ffc6878a',5);
  path('M-114 244Q-43 265 111 238L105 310Q135 357 125 391L-121 384L-110 274Z',towel,'#78483f',2);
  path('M-114 244Q-43 265 111 238L109 272Q-19 293 -114 274Z',grad(-80,240,110,285,'#d7ad8b','#fff7cc','#ffc983'));
  path('M-114 251Q-40 272 110 247M-114 263Q-37 284 109 258',null,'#84564b',3);
  path('M-115 276Q-16 294 81 277Q-49 315 -108 284L-106 297L-64 308L-106 302L-103 336L-116 342M72 282Q47 305 -10 310Q61 309 92 281Z','#9a675c8f');
  path('M-83 298Q-28 315 41 288M-26 322L22 310',null,'#fff0c47c',4);
  // Fold over the knees, weighted hem and double woven trim.
  path('M-113 311C-164 310 -164 367 -153 432C-88 470 71 457 153 431C164 307 109 297 53 315L-23 343Q-74 309 -113 311Z',grad(-17,311,-3,461,'#fff4c9','#f8e1b4','#d4aa91','#976f70'),'#745050',2);
  path('M-153 372Q-104 415 -54 374Q-89 416 -135 402M-44 438Q-74 409 -64 368Q-36 418 44 402Q5 421 -47 406L-36 430M-27 359Q-6 361 76 329Q22 342 -21 333Z','#b87d6670');
  path('M-151 414Q-64 467 153 415M-151 425Q-50 473 153 424',null,'#68414d',4);
  path('M-151 420Q-63 468 153 420',null,'#efbd76',2);
  // Left hand resting over the knee.
  path('M-191 270Q-184 240 -159 253Q-139 255 -122 312L-103 334Q-135 348 -159 345Q-200 308 -191 270',grad(-194,283,-124,315,'#e89357','#b95942','#f59d61'));
  path('M-147 324Q-123 308 -97 323L-72 342Q-69 351 -82 348L-93 342L-79 369Q-74 379 -88 378Q-92 386 -103 381Q-113 387 -121 375Q-143 370 -151 344Z',skin,'#a75039',2);
  path('M-115 347L-103 381M-104 345L-88 378M-130 350L-121 375',null,'#963e36',3);
  path('M-146 326Q-123 310 -101 322',null,edge,3);
  // The hand comes up to his chest as he laughs.
  path('M107 101C152 80 192 123 180 193C202 223 194 320 159 330Q122 339 115 308Q93 251 108 212Q72 159 107 101Z',grad(103,173,189,173,'#a74b37','#ef9559','#ffc578','#d95f37'));
  path('M107 112Q153 88 176 144M180 190Q203 257 168 306',null,'#ffde87',4);
  path('M94 167Q99 208 144 202Q124 214 121 236Q108 208 139 254Q110 236 114 275L121 297Q86 256 106 209Q91 189 94 167M175 178Q170 198 151 200Q175 201 175 178',shadow);
  path('M126 119Q158 116 165 159Q151 129 126 119M164 222Q179 251 166 271Q167 247 164 222','#ffcc7b');
  const up=steam;
  pose(151,290,1,1.66*up);
  path('M25 -12C55 41 9 81 -13 97L-43 80Q-38 33 -29 -4Q-4 -32 25 -12',grad(-32,26,26,48,'#a74a37','#f7a868','#e47c51','#a64438'));
  path('M24 -13Q49 21 14 66',null,edge,4);
  path('M-40 56L0 75L-9 88L-45 69Z','#392838');line(-37,63,-7,77,'#f0b24d',3);
  pose(-32,89,1,.43+.5*up);
  path('M-17 -12Q-29 -2 -32 15Q-45 31 -37 36Q-33 41 -24 31L-20 27L-20 60Q-17 67 -8 63Q0 75 7 62Q20 61 19 52Q30 49 24 24Q23 3 19 -13Z',grad(-22,19,24,16,'#bd6044','#ffb56e','#de774a'),'#a54d37',2);
  path('M-9 63L-8 32M6 62L6 36M18 53L16 32M-21 27Q-20 21 -10 17',null,'#9b443a',2.4);
  end();end();
  pose(-19,0,.98,-.10-.13*rest+nod*.11+sin(1.63*t)*.018);
  c.translate(0,nod*8);
  for(const s of [-1,1]){
   oval(s*69,2,14,24,'#ed8758',s*.29);oval(s*70,3,7,15,'#af4b3b',s*.24)
  }
  path('M-70 -28Q-65 -96 -1 -91Q68 -90 70 -30L61 29Q46 66 5 78Q-19 83 -38 72Q-66 46 -68 20Z',grad(-46,-48,32,63,'#e99159','#ffbf80','#ea885e','#cb6747'));
  path('M-69 1C-78 -33 -78 -61 -58 -80Q-42 -104 -1 -101Q67 -103 72 -49Q77 -15 64 4L54 -23L48 -48Q35 -68 26 -68Q-5 -43 -50 -51L-57 -39Z',grad(-25,-109,24,-19,'#9b5535','#603429','#43252a','#67362c'),'#f7b467',2);
  path('M-60 -49Q-29 -48 4 -78Q-30 -54 -53 -62Q-44 -99 -9 -98Q31 -109 54 -73Q16 -67 13 -59Q-27 -40 -60 -49Z','#482629');
  path('M-67 -62Q-55 -88 -27 -94M-48 -69Q-31 -78 -23 -85M-7 -94Q22 -104 47 -79M40 -88Q54 -77 61 -64',null,'#ac6541',3);
  path('M-40 -58Q-10 -59 19 -85Q7 -66 -40 -58M-55 -77L-60 -61L-33 -67M8 -96Q28 -92 32 -80','#824637');
  path('M-63 -15Q-42 -37 -24 -20Q-34 2 -57 -1M-1 -16Q17 -39 46 -20Q29 3 3 -5','#b55d4288');
  const shut=max(rest,steam*.95,max(0,1-Math.abs((t+1)%4.4-2)*11));
  for(let s of [-1,1]){
   const x=-12+s*30;
   pose(x,-3+3*steam);
   pose(0,-18-5*steam,1,s*(-.042+.07*rest));
   path('M-16 3Q-7 -7 14 -4L18 2Q-4 -1 -16 6','#472228');end();
   oval(0,14,16,7,'#e4523c62');
   if(shut<.73){
    pose(0,1);c.scale(1,1-shut);
    path('M-13 0Q-1 -15 13 -2Q1 13 -13 0','#ffefd7');oval(-3,0,6.8,7.6,ink);oval(-6,-3,2,2,'#fff');end()
   }
   path('M-13 1Q0 '+(-12+22*shut)+' 13 -2',null,ink,3);end()
  }
  path('M-13 -6L-25 16L-17 20L-2 17L-11 14Z','#b75641');
  path('M-12 -4L-18 12L-11 13','#ffd897');
  // Warm reflected light through short brown stubble.
  const beard='M-67 2Q-53 40 -32 43Q-6 49 25 36Q52 26 64 -4L61 29Q46 66 5 78Q-19 83 -38 72Q-66 46 -67 2Z';
  path(beard,grad(-54,36,37,44,'#52232f68','#793d2b45','#66383652','#4b263080'));
  path('M60 29Q46 66 5 78Q-19 83 -38 72Q-66 46 -67 12',null,'#7a3d3387',2.4);
  pose();c.clip(new Path2D(beard));
  for(let i=0;i<100;i++){
   const x=61*sin(i*7.52),y=8+69*((i*.39)%1);
   line(x,y,x-.046*x,y+3.4,'#50302b82',1.45)
  }
  end();
  path('M-49 39Q-31 23 -16 25Q-1 22 17 36L8 34L4 33L-16 29L-38 34Z','#783e2f');
  path('M-27 53Q-15 58 -3 53L-10 58L-18 58Z','#834033b0');
  path('M-35 38Q-17 46 12 35Q-5 '+(56+24*steam)+' -35 38',steam>.4?'#4a1f22':'#f9dfbb',ink,2.1);
  if(steam>.4)path('M-34 38Q-17 46 11 35Q-6 '+(53+8*steam)+' -34 38','#fff5df');
  end();end();end()
 }

 function iskra(t,lift,steam,rest){
  const wool=grad(-65,-65,65,57,'#fff2bf','#fffce8','#f2d6ad','#bb8674');
  const hoof=grad(-15,0,15,0,'#805143','#452634','#362333');
  const stripe=grad(-67,0,71,0,'#a91429','#f2372a','#bc1a28');
  pose(-177,400);
  for(const s of [-1,1]){
   pose(s*47,256,1,s*.14+sin(2.2*t+s)*.105);
   path('M-25 0Q-25 43 -14 87L13 89L23 0Z',grad(-25,0,20,0,'#cb9272','#fff7cc','#cf9574'));
   path('M-16 71L-23 96Q-14 106 18 98L21 89L16 72L0 76Z',hoof);
   line(-12,80,-14,91,'#feaf6f',2);line(1,92,3,101,'#1f1426',3);end()
  }
  pose(0,262);c.scale(1,1+sin(2.1*t)*.018);c.translate(0,-262);
  const cloth=grad(-78,90,81,192,'#f8cb88','#fff1b1','#fad786','#ca7442');
  path('M-47 61Q-95 78 -85 193L-102 240Q-95 292 0 287Q84 282 102 241Q95 188 79 168Q76 74 46 64Z',cloth,'#984637',2);
  path('M-87 178Q-20 216 27 168Q-14 234 -93 210M85 148Q51 173 -7 176Q50 171 74 133M-65 239Q-33 255 -22 244Q-37 268 -74 254','#b7643b87');
  path('M-96 241Q-21 291 98 234M-96 253Q-16 308 97 247',null,stripe,6);
  path('M-77 108Q-16 145 77 103L69 66L-71 65Z',stripe);
  path('M-73 98Q-16 135 73 95M-69 84Q-6 124 72 83',null,'#ffb256',4);
  path('M2 122Q4 139 20 142Q4 145 2 163Q0 146 -16 142Q0 139 2 122Z',stripe);
  path('M54 111Q91 123 90 170Q89 191 49 203L33 180L57 162Q47 141 54 111Z',grad(40,105,66,201,'#fff5c8','#f4e0b0','#d2997b'),'#b88860',2);
  pose(43,193,1,.87);path('M-17 -11Q2 -6 16 -14L22 12L4 18L0 10L-6 19L-22 14Z',hoof);end();
  // Ladle rotates about the hoof. The trickle follows the lip of the cup.
  let a=.08-.72*lift,dx=-100-12*lift,dy=143-53*lift;
  path('M-64 110Q-107 128 -84 180L-56 159L-48 114Z',wool);
  line(-76,159,dx,dy,'#bc7a4f',32);line(-76,156,dx,dy,wool,29);
  pose(dx,dy,1,a);
  line(15,0,-94,0,'#692d26',15);line(15,-2,-103,-2,'#d7843a',11);
  line(15,-6,-86,-6,'#ffd991',3);
  path('M-151 -12Q-145 39 -80 18L-72 -12Z',grad(-152,0,-72,0,'#7f3324','#cf8240','#ffc564','#aa4826'),'#693423',2);
  oval(-112,-12,40,9,'#ffe297');oval(-112,-12,36,6,'#713826');
  if(lift<.68&&steam<.28)oval(-112,-10,34,4,'#a6d7dc');
  path('M-147 5Q-123 15 -75 5',null,'#874431',3);
  path('M-16 -13Q-7 -26 8 -22L16 -9L10 15L-3 19L-18 10L-11 0Z',hoof);
  path('M-13 -13L-7 -16M-14 6L-12 9',null,'#fdac67',2);end();
  if(lift>.61){
   const x=dx-151*cos(a)+12*sin(a),y=dy-151*sin(a)-12*cos(a);
   pose(x,y);c.scale(1,(251-y)/148);c.globalAlpha=ease(.61,.91,lift);
   path('M0 0Q-22 1 -12 97Q-5 126 -15 148Q-2 113 -6 86Q-13 10 1 4Z','#b7edffee');
   path('M0 0Q-19 2 -12 60',null,'#fff7c0',3);end()
  }
  pose(0,3+rest*9,2.18,-.16+lift*.28+rest*.26+.026*sin(2*t));
  for(let s of [-1,1]){
   pose();c.scale(s,1);
   pose(28,-17,1,.07*sin(5*t+s)+rest*.32-.14*steam);
   path('M-5 -2Q27 -30 43 -23Q31 6 1 11Z',wool,'#875849',1);
   path('M3 -2Q22 -17 36 -20Q25 -1 3 2Z',grad(6,-5,35,-19,'#9b4e47','#e99a7c'));
   path('M4 3Q19 3 29 -10M5 -4Q21 -17 32 -17',null,'#ffc794',1.1);end();
   const horn='M11 -34Q10 -60 36 -90Q22 -58 30 -28Z';
   path(horn,grad(12,-54,31,-48,'#553330','#c68e56','#745139','#3c2832'),'#402632',1.2);
   c.clip(new Path2D(horn));
   for(let i=0;i<9;i++){
    pose(0,-36-i*6);path('M6 -3Q19 2 38 3',null,'#31151b9e',1.65);path('M6 -4Q19 1 38 2',null,'#fff3be8c',.75);end()
   }
   end()
  }
  path('M-31 -29Q-20 -47 -9 -39L-15 -49L0 -43L3 -54L11 -42Q23 -45 34 -30L43 -3L38 -7Q49 23 25 36L25 40L14 38Q-17 49 -38 21L-34 20L-45 14Q-41 7 -39 1L-44 2Z',grad(-31,-39,28,40,'#ffe8ae','#fffbe9','#fff1cd','#c7906f'),'#926854',.9);
  path('M-40 -8Q-29 -42 -10 -37L-14 -47L1 -40L3 -51L10 -39Q25 -44 32 -30Q22 -37 14 -33L14 -29Q4 -34 -7 -30L-4 -34Q-28 -29 -40 -8','#fff9da');
  pose(6-8*lift,0);
  for(let s of [-1,1]){
   pose(17*s,-1);
   const close=max(rest,min(1,steam*1.9),1-Math.abs((t+.2)%3.6-2)*9);
   if(close<.78){
    pose(0,0);c.scale(1,1-close);
    oval(0,0,8,11,'#e6bb85');oval(0,1,7.8,10,'#fff');
    const x=1.6-lift*4;
    oval(x,0,6,9,'#462630');oval(x,-2,4.4,6.6,'#261626');oval(x+2,-4,2.3,2.5,'#fff');oval(x-3,3,1.3,1.1,'#ffda88');end();
    path('M-8 -3Q-7 -11 1 -10Q8 -10 8 -6',null,'#593039',1.4)
   }else path('M-7 1Q0 '+(steam?-8:8)+' 7 0',null,'#482232',2.4);
   oval(4*s,12,8,3.8,'#ff806981');path('M-5 -15Q0 '+(-19-3*steam)+' 5 -15',null,'#a96a4b',1.8);end()
  }
  oval(0,19,17,14,grad(0,5,0,33,'#fff3d3','#f1c496'));
  path('M-7 9Q0 5 7 9Q7 12 0 15Q-7 13 -7 9','#59312f');
  path('M-3 9Q0 8 2 9',null,'#ffb09c',1);
  path('M0 14V18M-9 20Q-5 23 0 18Q4 22 9 19',null,'#613435',1.3);
  if(steam>.4)path('M-7 21L0 19L8 21Q0 33 -7 21','#67182d');
  end();end();end();end()
 }

 function heater(t,power){
  pose(-454,673);
  const metal=grad(-150,0,150,0,'#1d1926','#53414a','#161a2b','#43333b','#7c4c36');
  path('M-150 0H149L125 284H-125Z',metal);
  for(let i=0;i<11;i++){
   const x=i*26-130;
   line(x,14,x*.875,273,'#12101b',13);
   line(x+6,21,x*.875+6,273,'#c48551',3)
  }
  for(let y of [83,217]){
   rect(-147+y*.07,y,294-y*.14,25,metal);rect(-147+y*.07,y,294-y*.14,3,'#ea9057')
  }
  oval(0,0,150,33,'#271828');
  glow(0,-37,198,'#ff912a88');
  for(let j=0;j<3;j++)for(let i=0;i<6;i++){
   const x=(i-2.5)*45+sin(i*j+1)*9,y=-54+23*j+cos(i*j+1)*8;
   pose(x,y,.82+.18*cos(i),sin(i+j)*.41);
   path('M-38 4Q-39 -18 -21 -24L1 -28Q31 -27 36 -3L30 14Q13 24 -19 20Z',grad(0,-29,0,26,'#9b7c73','#483848','#161526','#a35034'),'#291822',2);
   path('M-32 -9L-19 -22L2 -24L17 -16L-19 -16Z','#ffd4ae55');end()
  }
  path('M-150 0Q0 57 150 0L150 12Q0 69 -150 12Z',metal,'#b66438',2);
  // Fine vapour trails and a backlit cloud after the splash.
  for(let i=0;i<23;i++){
   const u=(t*(.24+i%3*.045)+i*.381)%1;
   let x=sin(i*4.21)*68+32*sin(7*u+i)+u*27;
   const amp=i<6?.41:.52*power;
   if(amp<.005)continue;
   pose(x,-57-u*(231+164*power));c.globalAlpha=sin(u*PI)*amp;
   glow(0,0,(39+u*71)*(1+.56*power),'#fff4d499');
   if(i<5)path('M0 50Q-39 24 -4 -21Q11 -34 4 -78Q16 -54 10 -32Q-23 23 0 50','#fff8e777');
   end()
  }
  end()
 }
 return function draw(t,choice,reduce){
  const w=canvas.width,h=canvas.height;
  if(!w||!h)return;
  if(previous!==choice){previous=choice;start=t}
  const elapsed=reduce?.96:max(0,t-start),clock=reduce?0:t;
  const water=choice==='steam',rest=choice==='quiet'?ease(0,.82,elapsed):0;
  const pour=water?ease(.05,.52,elapsed)*(1-ease(1.05,1.65,elapsed)):0;
  const power=water?ease(.42,.91,elapsed)*(1-.66*ease(1.63,3.8,elapsed)):0;
  const laugh=water?ease(.55,.95,elapsed)*(1-ease(1.58,2.38,elapsed)):0;
  const nod=reduce?0:choice?sin(7*elapsed)*sin(min(PI,elapsed*3)):0;
  const portrait=w/h<1.12,scale=portrait?min(w/854,h/1270):min(w/1110,h/900);
  const W=w/scale,H=h/scale,L=portrait?-.555*W:-max(W*.69,W-502);
  const R=L+W,T=portrait?-max(0,H*.29-376):0,B=T+H;
  const win={r:portrait?-89:-312,b:portrait?296:376};
  pose();c.setTransform(scale,0,0,scale,-L*scale,-T*scale);c.lineCap=c.lineJoin='round';
  if(!backdrop||backdrop.width!==w||backdrop.height!==h){
   room(L,R,T,B,win);
   backdrop=document.createElement('canvas');backdrop.width=w;backdrop.height=h;
   backdrop.getContext('2d').drawImage(canvas,0,0)
  }
  c.drawImage(backdrop,L,T,W,H);
  for(let i=0;i<86;i++){
   const y=T+((i*.399+clock*(.076+(i%6)*.012))%1)*(win.b-T-14);
   const x=L+(win.r-L-33)*(.5+.5*sin(i*7.31))+sin(i+clock*.7)*11;
   if(x<win.r-18)oval(x,y,1+i%3*.4,1+i%3*.5,'#fffefd98')
  }
  pavel(clock,laugh,rest,nod);
  iskra(clock,pour,laugh,rest);
  heater(clock,power);
  if(portrait)rect(L,T+H*.55,W,H*.45,grad(0,T+H*.55,0,B,'#100d1c00','#0a0a1bc4','#090a18f3'));
  else rect(L,T,W*.48,H,grad(L,0,L+W*.48,0,'#070d1dba','#0b0a1900'));
  rect(L,T,W,112,grad(0,T,0,T+112,'#0e071785','#170d2300'));end()
 }
}

window.iskraTraining=function(env){
      const {x,Bi,N0,zi,oa,Yt,Vr,pe,be,Xi,de,f0,makeTrainingRoom}=env;
      const locker="iskra.gym.round.1";
      let lastRound=null,pendingRound=false;
      const stations=[
        ["curl","Сгибания с гантелями",3,1.04,.65,"Начнём с гантелей. Ты считай, а я буду делать вид, что мне легко."],
        ["press","Жим лёжа · 80 кг",3,0,0,"Восемьдесят килограммов. Искра, давай на выдохе вместе!"],
        ["squat","Присед со штангой",3,0,0,"Командуй, когда опускаться и когда вставать. Внизу я без тебя останусь до корпоратива."],
        ["split","Болгарские выпады",4,0,0,"По два выпада на ногу. Если качнусь в сторону, помоги мне выровняться."]
      ];
      const banter=[
        ["Раз!","Два. Дышим!","Гантели на место!"],
        ["Есть контакт!","Ещё один!","Скамья свободна!"],
        ["Встал!","Ещё присед!","Все три!"],
        ["Ещё один!","Смена ноги!","Последний!","Финиш!"]
      ];
      const state={mode:"sip",t:0,side:1,item:0,hop:0};
      const root=x("gym"),act=x("gymAct"),meter=x("gymGauge"),pin=x("gymPin");
      let moscow=false,room=null,source="play",phase="off",stage=-1,rep=0,perfect=0,seq=0,miss=0,
        paid=!!zi.gymMedal,prior=load(readRound()),owner=null,paused=false,offerTime=0,early=false,
        elapsed=0,rise=0,level=0,target=.66,ok=false,prize=false,fx=0;
      // Values 5–18 still count completed reps in old saves. Only store stable steps.
      const canvas=x("workScene"),choices=x("workChoices");
      const items=["Шейкер","Протеин","Полотенце"];
      const glass={phase:"water",level:0,progress:0,kick:0};
      let mixed=false,ending="",mask=0,shakes=0,stopAt=0,spotted=false,rest="",missedSpot=false,waterMiss=0;
      let taps=0,pressTime=0,needed=0,descent=0,sipWait=0;
      let scene="",draw=null,clock=0,centres=[],shakeAt=null,dirty=true;
      const reduced=matchMedia("(prefers-reduced-motion: reduce)");
      const calm=()=>window.iskraDisco?.calm||reduced.matches;
      // A failed read can conceal a new checkpoint from the other tab.
      // Only a successful read can authorise a write, including retries.
      function readRound(){
        try{return localStorage.getItem(locker)}catch{return undefined}
      }
      function load(raw){
        lastRound=raw??null;pendingRound=false;
        try{
          const data=JSON.parse(lastRound);
          if(Number.isInteger(data?.seq)&&data.seq>=0&&data.seq<=18){
            const n=data.seq;
            return {
              seq:n,perfect:Number.isInteger(data.perfect)?Math.min(Math.max(0,data.perfect),Math.max(0,n-5)):0,
              mask:n<3?(Number.isInteger(data.mask)?data.mask&7:[0,2,3][n]):7,
              level:data.level>=.56&&data.level<=.74?Number(data.level):0,
              shakes:Number.isInteger(data.shakes)?Math.max(0,Math.min(4,data.shakes)):0,
              mixed:data.mixed===true,spotted:data.spotted===true,rest:["invite","sauna","steam","quiet"].includes(data.rest)?data.rest:""
            };
          }
        }catch{}
        return {seq:0,perfect:0,mask:0};
      }
      // A newer tab may be partway through a repeat workout, so comparing
      // only seq would also discard legitimate restarts and shaker steps.
      function refreshRound(){
        const raw=readRound();
        if(raw===undefined)return false;
        if(raw!==lastRound){prior=load(raw);return true}
        if(pendingRound)writeRound();
        return false;
      }
      function persist(){
        if(practice)return;
        const current=readRound();
        if(current!==undefined&&current!==lastRound){pauseForUpdate();return}
        prior={seq,perfect,mask,level:stopAt,shakes,mixed,spotted,rest};
        pendingRound=true;
        if(current!==undefined)writeRound();
      }
      function writeRound(){
        try{
          const raw=JSON.stringify(prior);
          if(raw!==lastRound)localStorage.setItem(locker,raw);
          lastRound=raw;pendingRound=false;
        }catch{}
      }
      function label(){
        return prior.seq===18&&!prior.rest?"Повторить тренировку":prior.seq?"Продолжить тренировку":"В зал с Павлом";
      }
      function refresh(){
        const title=prior.seq===18&&!prior.rest?"Зал · Ещё раз":prior.seq?"Зал · Продолжить":"Тренажёрный зал";
        // Changes to shaker progress and rep counts rarely change the menu.
        for(const city of [true,false]){
          const button=x(city?"gymMoscow":"gymMap"),disabled=!env.canTrain(city);
          if(button.textContent!==title)button.textContent=title;
          if(button.disabled!==disabled)button.disabled=disabled;
        }
        const talk=x("gymTalk"),caption=label();
        if(talk.textContent!==caption)talk.textContent=caption;
      }
      function progress(){
        x("gymStatus").textContent=stage>=4?"Квест пройден":"Зал  /  "+(stage+1)+" из 4";
        x("gymProgress").style.transform="scaleX("+((seq-5)/13)+")";
      }
      function say(speaker,line){
        x("gymWho").textContent=speaker;
        x("gymText").textContent=line;
      }
      function control(caption,key=true){
        x("gymAction").textContent=caption;
        x("gymKey").hidden=Bi||!key;
      }
      function lower(caption,disable=false){
        act.disabled=disable;control(caption,!disable);
        root.classList.toggle("isWorking",false);
        meter.hidden=true;
      }
      function change(name){
        phase=root.dataset.phase=name;elapsed=0;owner=null;early=false;
        root.style.touchAction=name==="squat"?"none":"";
      }
      function cut(){
        if(!calm())x("gymCurtain").animate?.([{opacity:.68},{opacity:0}],{duration:230,easing:"ease-out"});
      }
      function focusAction(){
        if(phase==="walk"){root.focus({preventScroll:true});return}
        (choices.querySelector("button:enabled")||(!act.disabled&&!act.hidden?act:root)).focus({preventScroll:true});
      }
      function options(...actions){
        dirty=true;
        choices.replaceChildren();
        for(const [text,run] of actions){
          const b=document.createElement("button");
          b.type="button";b.textContent=text;b.disabled=!run;
          // Timed actions count on contact. Ignore the subsequent physical click
          // but keep keyboard, assistive clicks and older browsers working.
          const timed=window.PointerEvent&&(phase==="pour"||phase==="spot");
          let pressed=false;
          b.onpointerdown=ev=>{
            if(ev.button!==0||!ev.isPrimary)return;
            if(timed){ev.preventDefault();b.click()}
            else pressed=true;
          };
          b.onpointercancel=()=>{pressed=false};
          b.onclick=ev=>{
            // Touchend can send a click to a replacement button at the same spot.
            if(ev.detail&&window.PointerEvent&&!pressed)return;
            pressed=false;
            if(paused||env.mode!=="gym"||!b.isConnected)return;
            Vr();Yt("click");run();focusAction();
          };
          choices.append(b);
        }
        act.hidden=actions.length>0;
      }
      function closeUp(name,factory){
        if(name!==scene){
          // The saved count survives a visit. A shake belongs to this scene's clock only.
          clock=0;shakeAt=null;scene=name;
          // In WebGL the shared office renderer draws the close-up. Keep the
          // transparent canvas above it as the same swipe/tap target in both modes.
          if(room.detail)canvas.width=canvas.height=1;
          draw=room.detail?room.detail(name):factory(canvas);
          dirty=true;
          canvas.hidden=false;root.classList.add("closeUp");cut();
        }
        root.classList.remove("inZone","isWorking","tooSoon");
        meter.hidden=true;x("gymCounter").textContent="";
      }
      function dismiss(){
        scene="";draw=null;centres=[];canvas.hidden=true;canvas.width=canvas.height=1;
        root.classList.remove("closeUp","isWorking","tooSoon","inZone");
        options();meter.hidden=true;
      }
      function slate(where,title,fraction){
        x("gymStatus").textContent=where;x("gymHeading").textContent=title;
        x("gymProgress").style.transform="scaleX("+fraction+")";
      }
      function pack(line){
        closeUp("bag",createBagScene);
        const left=items.map((name,i)=>[name,()=>take(i)]).filter((_,i)=>!(mask&(1<<i)));
        change(left.length?"bag":"travel");
        slate(moscow?"2 этаж":"Спортзал",left.length?"Сумка Павла":"Всё на месте",1-left.length/3);
        if(left.length){
          say(line?"Искра":"Павел",line||"Искра, я за формой. Соберёшь мои вещи для тренировки?");
          options(...left);
        }else{
          say("Павел",walk?"Всё взяли. Вон кулер у окна, встретимся там.":"Всё взяли. Теперь к кулеру!");
          options(["К кулеру",()=>{seq=4;persist();if(walk)roam();else water()}]);
        }
      }
      function take(i){
        if(mask&(1<<i))return;
        mask|=1<<i;seq++;persist();
        pack(["Шейкер есть. А крышка… Ага, на месте.","Шоколадный. Я бы на твоём месте взяла с сеном.","Полотенце беру. После зала идём в сауну!"][i]);
      }
      function water(retry=""){
        closeUp("shaker",createShakeScene);change("water");
        Object.assign(glass,{phase:"water",progress:0,kick:0,level:0});
        slate(moscow?"2 этаж":"Спортзал","У кулера",0);
        say("Павел",retry||"Налей воды до жёлтой полоски. Я пока займу скамью.");
        options(["Открыть кран",()=>{
          change("pour");glass.phase="pour";
          say("Искра","Нужно закрыть кран у жёлтой полоски.");
          options(["Закрыть кран",()=>{
            if(glass.level>=.56&&glass.level<=.74){
              stopAt=glass.level;persist();powder();
            }else{
              waterMiss++;
              water(glass.level<.56?"Маловато. Давай ещё раз, до полоски.":"Перелили! Давай ещё раз, я придержу стакан.");
            }
          }]);
        }]);
      }
      function powder(){
        closeUp("shaker",createShakeScene);change("powder");
        Object.assign(glass,{phase:"water",level:stopAt,progress:0,kick:0});
        slate("Спортзал","Шоколадный шейк",.33);
        say("Искра","Вода есть. Теперь тот самый пакет со стола.");
        options(["Добавить протеин",()=>{
          glass.phase="powder";elapsed=0;options(["Высыпаю…"]);
        }]);
      }
      function mix(){
        closeUp("shaker",createShakeScene);
        change(shakes===4?"serve":"mix");
        room.prepare?.("sip");
        Object.assign(glass,{phase,level:stopAt,progress:shakes/4,kick:0});
        slate("Спортзал",shakes===4?"Готово!":"Встряхни шейкер",.5+shakes/8);
        if(shakes<4){
          say("Павел",shakes?"Ещё "+["","три раза!","два раза!","раз!"][shakes]:"Крышка защёлкнулась. Проведи по шейкеру или жми на стрелку.");
          options([shakes%2?"Встряхнуть вправо":"Встряхнуть влево",()=>{
            shakes++;shakeAt=clock;persist();mix();
          }]);
        }else{
          say("Искра","Ни одного комочка. Теперь твоя очередь работать!");
          options(["Передать Павлу",()=>{
            dismiss();change("drink");sipWait=0;state.mode="sip";state.item=0;state.t=0;
            slate("Спортзал","Перерыв перед стартом",1);
            say("Павел","М-м. Вот теперь можно начинать.");lower("Павел пьёт…",true);cut();
          }]);
        }
      }
      // Bench press: the bar settles on the safeties if we run out of time.
      // Only a completed lockout advances the saved workout.
      function spot(){
        change("spot");root.classList.remove("isWorking","inZone","tooSoon");meter.hidden=true;
        descent=calm()?0:.42;
        missedSpot=false;taps=0;needed=4+rep;state.t=descent?1:0;state.effort=0;
        pressTime=2.55+rep*.22+Math.min(miss,3)*.65;
        root.style.setProperty("--spot",1);
        x("gymProgress").style.transform="scaleX(0)";
        x("gymCounter").textContent="0 / "+needed;
        const button=Bi?"«Жать»":"«Жать» или пробел";
        say(stance(),(calm()?"Нажми ":"Быстро нажми ")+button+" "+needed+(needed===4?" раза.":" раз."));
        options(["Жать",()=>{
          if(missedSpot){spot();return;}
          if(!taps)elapsed=0;
          taps++;fx=.19;
          x("gymCounter").textContent=taps+" / "+needed;
          x("gymProgress").style.transform="scaleX("+(taps/needed)+")";
          if(taps===needed){
            ok=true;rise=calm()||elapsed<pressTime*.7?1:.8;
            change("lockout");choices.firstChild.disabled=true;
            choices.firstChild.textContent="Есть!";
            say("Искра",banter[1][rep]);
            Yt("gift",rep+1);fx=.35;
          }
        }]);
      }
      function bench(dt){
        const reduce=calm();
        const part=!taps||reduce?0:Math.min(1,elapsed/pressTime);
        // Keep the full stroke visible even when the last input arrives
        // before Pavel has lowered the bar. Early taps still count.
        descent=reduce?0:Math.max(0,descent-dt);
        if(descent)state.t=N0(descent/.42);
        if(phase==="lockout"){
          if(!descent)state.t=Math.min(1,state.t+dt*3.5);
          state.effort=0;
          if(elapsed>=.64&&state.t===1){
            spotted=true;options();checkpoint();focusAction();
          }
          return;
        }
        root.style.setProperty("--spot",missedSpot?0:1-part);
        if(!missedSpot&&part>=1){
          missedSpot=true;miss++;
          say("Павел","Гриф на упорах. Всё хорошо. Давай ещё раз, чуть медленнее.");
          choices.firstChild.textContent="Повторить страховку";
        }
        const target=missedSpot?0:taps/needed;
        state.effort=reduce||missedSpot||!taps?0:.46+.54*part;
        if(!descent)state.t+=(target-state.t)*(1-Math.exp(-dt*13));
      }
      function drawStory(dt){
        if(!draw)return false;
        clock+=dt;
        const w=root.clientWidth,h=root.clientHeight;
        if(!w||!h)return true;
        if(!room.detail){
          const ratio=Math.min(devicePixelRatio||1,2,Math.sqrt(1900000/(w*h)));
          const width=Math.round(w*ratio),height=Math.round(h*ratio);
          if(canvas.width!==width||canvas.height!==height){
            canvas.width=width;canvas.height=height;dirty=true;
          }
        }
        const reduce=calm();
        if(phase==="pour"){
          const limit=(reduce||waterMiss>=2) ? .65 : 1;
          const waterLevel=Math.min(limit,elapsed/(3.1+Math.min(2,waterMiss)));
          if(waterLevel!==glass.level){glass.level=waterLevel;dirty=true}
          root.classList.toggle("inZone",glass.level>=.56&&glass.level<=.74);
          if(glass.level>=1){waterMiss++;water("До краёв! Попробуй снова. Я убавлю напор.");focusAction();}
        }else if(phase==="powder"&&glass.phase==="powder"){
          glass.progress=reduce?1:Math.min(1,elapsed/1.4);
          if(glass.progress>=1){mixed=true;persist();mix();focusAction();}
          dirty=true;
        }else if(phase==="mix"||phase==="serve"){
          if(shakeAt!==null&&clock-shakeAt>=.39)shakeAt=null;
          glass.kick=shakeAt===null?0:(shakes%2?-1:1)*Math.sin((clock-shakeAt)/.39*Math.PI);
        }
        if(!reduce||dirty||room.detail)paintStory(reduce);
        return true;
      }
      function paintStory(reduce){
        dirty=false;
        if(scene==="bag")centres=draw(clock,mask,reduce);
        if(scene==="shaker")draw(clock,glass,reduce);
        if(scene==="sauna")draw(clock,rest==="sauna"?"":ending||rest,reduce);
      }
      // A horizontal stroke over the shaker and a tap on its action are equivalent.
      let stroke=null;
      canvas.onpointerdown=ev=>{
        if(phase==="pour"&&!paused&&ev.button===0&&ev.isPrimary){
          ev.preventDefault();choices.firstChild.click();return;
        }
        stroke=phase==="mix"&&!paused&&ev.isPrimary?{x:ev.clientX,y:ev.clientY,id:ev.pointerId}:null;
      };
      canvas.onpointercancel=()=>{stroke=null};
      canvas.onpointerup=ev=>{
        if(!stroke||stroke.id!==ev.pointerId)return;
        const dx=ev.clientX-stroke.x,dy=ev.clientY-stroke.y;stroke=null;
        if(!paused&&phase==="mix"&&Math.abs(dx)>Math.max(28,Math.abs(dy))){
          if((dx<0)===(shakes%2===0))choices.firstChild.click();
          else say("Искра",dx<0?"Теперь вправо!":"Теперь влево!");
        }
      };
      canvas.onclick=ev=>{
        if(paused||env.mode!=="gym")return;
        if(phase==="bag"){
          const r=canvas.getBoundingClientRect();
          let nearest=-1,distance=Math.max(36,Math.min(r.width*.16,r.height*.19));
          centres.forEach((v,i)=>{
            if(!v||mask&(1<<i))return;
            const d=Math.hypot(ev.clientX-r.left-v[0]*r.width,ev.clientY-r.top-v[1]*r.height);
            if(d<distance){nearest=i;distance=d;}
          });
          if(nearest>=0){Vr();Yt("click");take(nearest);focusAction();}
        }else if(phase==="pour"&&(!window.PointerEvent||!ev.detail))choices.firstChild.click();
      };
      function station(){
        stage=seq<8?0:seq<11?1:seq<14?2:3;
        rep=seq-[5,8,11,14][stage];
        const [mode,title,count,,,line]=stations[stage];
        state.mode=mode;state.t=stage===1?1:0;state.effort=state.balance=0;state.side=rep<2||stage!==3?1:-1;
        miss=0;change("intro");cut();
        x("gymHeading").textContent=title;
        x("gymCounter").textContent=rep+" / "+count;
        say("Павел",stage===0&&rep===0?"За шейкер спасибо! Теперь гантели. Искра, считай повторы!":line);
        lower(rep?"Продолжить":"К подходу");
        progress();
      }
      function stance(){
        return stage===3?(rep<2?"Первая нога":"Другая нога"):"Повтор "+(rep+1)+" из "+stations[stage][2];
      }
      // Each stop is a pose, not a timing window. The next command can wait.
      const depths=[[1,0],[1,.5,1,0],[.5,1,0]];
      let fromDepth=0,swipe=null;
      function squat(){
        change("squat");
        const depth=depths[rep][taps],down=depth>state.t;
        const cue=(down?"↓ ":"↑ ")+(depth===.5?"До середины":down?"Присесть":"Встать");
        lower(cue);say(stance(),Bi?"Проведи по экрану "+(down?"вниз":"вверх")+" или нажми кнопку.":"Повтори стрелку на кнопке.");
        focusAction();
      }
      function bend(dir){
        if(phase!=="squat"||paused)return;
        if(dir&&dir!==Math.sign(depths[rep][taps]-state.t)){
          miss++;say(stance(),dir>0?"Сейчас вверх ↑":"Сейчас вниз ↓");return;
        }
        fromDepth=state.t;change("squatMove");act.disabled=true;Yt("move");
      }
      root.addEventListener("pointerdown",e=>{
        if(phase!=="squat"||paused||!e.isPrimary||e.target.closest("button"))return;
        swipe={x:e.clientX,y:e.clientY,id:e.pointerId};
        root.setPointerCapture(e.pointerId);
      });
      root.addEventListener("pointerup",e=>{
        if(swipe?.id!==e.pointerId)return;
        const dy=e.clientY-swipe.y,dx=e.clientX-swipe.x;swipe=null;
        if(Math.abs(dy)>Math.max(28,Math.abs(dx)))bend(Math.sign(dy));
      });
      root.addEventListener("lostpointercapture",e=>{if(swipe?.id===e.pointerId)swipe=null});
      // Each correction transfers a little more weight to the leading leg.
      const shifts=[[-1,1],[1,-1,1],[1,-1],[-1,1,1,-1]];
      function cueBalance(){
        const dir=shifts[rep][taps];
        say(stance(),dir<0?"Павла клонит вправо. Нажми «Влево» ←":"Павла клонит влево. Нажми «Вправо» →");
        for(const [i,b] of [...choices.children].entries())b.style.color=(i?1:-1)===dir?"var(--gold)":"";
      }
      function correct(dir){
        if(dir!==shifts[rep][taps]){
          miss++;Yt("land");say(stance(),dir<0?"В другую сторону! Вправо →":"В другую сторону! Влево ←");return;
        }
        if(++taps===shifts[rep].length){
          fromDepth=state.t;options();lower("Встаём",true);change("steady");
        }else cueBalance();
      }
      function straighten(){
        ok=true;rise=miss?.8:1;target=rise;state.balance=0;
        change("return");lower("+1",true);say(miss?"Зачёт!":"Идеально!",banter[stage][rep]);
        Yt("gift",rep+1);fx=.35;
      }
      function ready(){
        if(stage===1){spot();return;}
        change("ready");level=0;state.t=state.balance=taps=0;
        state.side=stage===3&&rep>=2?-1:1;
        if(stage===2){squat();return;}
        if(stage===3){
          change("balance");
          options(["← Влево",()=>correct(-1)],["Вправо →",()=>correct(1)]);
          cueBalance();focusAction();return;
        }
        root.classList.add("isWorking");meter.hidden=false;
        root.classList.remove("inZone","tooSoon");
        act.disabled=false;
        target=Math.max(.46,stations[stage][4]-.10*Math.min(miss,3));
        x("gymZone").style.left=(100*target)+"%";
        x("gymZone").style.setProperty("--perfect",(13/(1-target))+"%");
        pin.style.left="0%";
        say(stance(),miss?"Попробуй ещё раз. Отпусти в жёлтой зоне.":"Зажми и отпусти в жёлтой зоне.");
        control("Удерживать");
        x("gymCounter").textContent=rep+" / "+stations[stage][2];
        progress();
      }
      function inviteSauna(){
        change("invite");rest="invite";persist();
        meter.hidden=true;root.classList.remove("isWorking","inZone");
        state.mode="idle";state.t=0;
        slate("13 из 13","Пять минут спустя",1);
        x("gymCounter").textContent="";
        say("Павел","Ноги дрожат, руки тоже. Скажи, что ты захватила полотенце?");
        options([walk?"Подойти к сауне":"Вместе в сауну",()=>walk?roam():sauna("sauna")]);cut();Yt("gold");
      }
      function sauna(answer){
        closeUp("sauna",createSaunaScene);
        rest=answer||rest||"sauna";change(rest);persist();
        slate(practice?"Отдых":"После зала","Сауна",1);
        if(rest==="sauna"){
          say("Павел",practice?"Оставим телефоны за дверью. Как насчёт пара?":"Помнишь, как у меня руки дрогнули на жиме? Спасибо, что была рядом. Поддадим пару?");
          options(["Плеснуть на камни",()=>sauna("steam")],["Посидеть в тишине",()=>sauna("quiet")]);
        }else{
          say("Павел",rest==="steam"?"Ух! Вот это облако. И впервые за смену от меня не ждут, что я его починю.":"Слышишь? Ни одного звонка. Давай такие пять минут каждый четверг?");
          options([rest==="steam"?"За лёгкий пар!":"Договорились",practice?()=>roam():finish]);
        }
      }
      function finish(){
        ending=rest;const steam=ending==="steam";
        rest="";change("done");stage=4;state.mode="idle";state.t=0;state.hop=0;
        env.syncWallet?.();
        prize=!paid&&!zi.gymMedal;
        if(prize){zi.gymMedal=1;paid=true;oa(500,13);}
        persist();refresh();progress();options();
        x("gymHeading").textContent="Железные рога";
        x("gymCounter").textContent=prize?"+500 ₽":"13 / 13";
        say("Искра",steam?"Следующий раз я считаю минуты. А то твои пять по длине уже как вся смена.":"Четверг за нами. Я уже поставила в календарь «Встреча без связи».");
        x("gymStatus").textContent="13 / 13  ·  Идеальных "+perfect;
        lower(walk?"Вернуться в зал":source==="home"?"В меню":source==="win"?"К итогам":"Вернуться");
        Yt("clear");fx=.52;
      }
      function checkpoint(){
        // A held repetition counts only when the weights are back at rest.
        if(ok){
          rep++;seq++;miss=0;if(rise>=.87)perfect++;
          if(seq!==18)persist();
          progress();
          x("gymCounter").textContent=rep+" / "+stations[stage][2];
          if(practice&&rep===stations[stage][2]){Yt("gold");roam();return;}
          if(seq===18){inviteSauna();return;}
          if(rep===stations[stage][2]){
            change("next");
            say("Подход выполнен",stations[stage+1][5]);
            lower(walk?"Вернуться в зал":"Дальше");Yt("gold");return;
          }
          if(stage===3&&rep===2){
            change("switch");say("Искра","Теперь меняем ногу. Нет, Паш, у меня запасных нет.");
            lower("Сменить ногу");Yt("gold");return;
          }
        }
        ready();
      }
      function closeOffer(){
        offerTime=0;x("gymInvite").hidden=true;
      }
      function invite(){
        if(!paid){offerTime=11;x("gymInvite").hidden=false;x("gymJoin").textContent=label();}
      }
      // Only a completed set, rep or packing step can move the quest cursor.
      // Visiting other equipment is independent of the saved workout.
      let walk=null,practice=false,lift=null,liftPhase="";
      const backToFloor=x("gymRoam");
      function currentGoal(){
        if(seq<4)return "bag";
        if(seq===4)return "water";
        if(seq===18)return rest?"sauna":"";
        return seq<8?"curl":seq<11?"press":seq<14?"squat":"split";
      }
      function restoreWorkout(){
        const current=prior.seq===18&&!prior.rest?{}:prior;
        seq=current.seq||0;perfect=current.perfect||0;mask=current.mask||0;
        stopAt=current.level||0;shakes=current.shakes||0;spotted=!!current.spotted;
        ending="";mixed=current.mixed||shakes>0;rest=current.rest||"";missedSpot=false;waterMiss=0;stage=-1;
      }
      function roam(first=false){
        if(practice){practice=false;restoreWorkout()}
        dismiss();change("walk");state.hop=fx=0;
        x("gymStatus").textContent=moscow?"2 этаж":"Зал";
        root.dataset.goal=currentGoal();
        walk.p.mask=mask;walk.start(currentGoal(),moscow,first);
        root.focus({preventScroll:true});cut();
      }
      function visit(id){
        if(phase!=="walk"||paused)return;
        if(id==="lift"){x("gymLift").click();return}
        if(id==="pool"){exit();env.pool(()=>open(true,true));return}
        const goal=currentGoal();
        if(id!==goal&&(id==="bag"&&goal||id==="water"))return;
        walk.enable(false);Vr();Yt("click");root.dataset.station="";
        if(id==="bag"){
          if(!goal)restoreWorkout();
          pack();
        }else if(id==="water"){
          if(!stopAt)water();else if(!mixed)powder();else mix();
        }else if(id==="sauna"){
          practice=id!==goal;
          sauna(practice||rest==="invite"?"sauna":rest);
        }else{
          practice=id!==goal;
          if(practice)seq={curl:5,press:8,squat:11,split:14}[id];
          station();
          if(stage===1)spot();
          else if(practice)say("Павел","Свободный подход. Можем размяться, а потом вернуться к тренировке.");
        }
        focusAction();env.resetClock();
      }
      function open(city,samePlace=false){
        if(!["lift","play","home","win"].includes(env.mode))return;
        const from=env.mode==="lift"?env.from:env.mode;
        if(!["play","home","win"].includes(from))return;
        source=from;closeOffer();Vr();pe();
        // No change of floor, career save or side-job clock.
        moscow=typeof city==="boolean"?city:env.inMoscow();
        room??=makeTrainingRoom(moscow);room.enter(moscow);
        x("gymCity").textContent=moscow?"Москва":"Петербург";
        be("gym");root.hidden=false;x("gymBoard").hidden=x("gymPause").hidden=false;
        x("gymRest").hidden=true;
        x("gymLift").hidden=!env.canTrain(moscow);
        paused=false;state.hop=fx=0;state.side=1;
        document.body.classList.add("isTraining");
        refreshRound();
        startWorkout(!samePlace);
      }
      function startWorkout(first){
        practice=false;restoreWorkout();
        if(room.explore){
          walk??=window.iskraGymFloor.controller(root,Bi,calm,visit,Yt);
          roam(first);
        }else if(seq<4)pack();
        else if(seq===4){
          if(!stopAt)water();else if(!mixed)powder();else mix();
        }else if(seq===18)rest==="invite"?inviteSauna():sauna();
        else{
          station();
          if(stage===1)spot();
        }
        env.resetClock();focusAction();
      }
      function exit(){
        if(env.mode!=="gym")return;
        lift?.dispose();lift=null;
        if(pendingRound)refreshRound();
        walk?.enable(false);practice=false;
        change("off");paused=false;root.hidden=true;x("gymRest").hidden=true;
        dismiss();room.leave();document.body.classList.remove("isTraining");
        refresh();be(source);env.resetClock();
        if(source==="play"){Xi(0,true);de(prior.seq===18&&!prior.rest?"Железные рога · Тренировка завершена":"Продолжить можно на карте или у Павла",2.8);}
        f0(0);
      }
      const pauseNote=x("gymRest").querySelector("span"),usualNote=pauseNote.textContent;
      function pauseForUpdate(){
        pause(true);
        pauseNote.textContent="Тренировка продолжилась в другой вкладке. Загрузим последний шаг.";
      }
      window.addEventListener("storage",event=>{
        if(event.key!==locker&&event.key!==null)return;
        if(env.mode==="gym"){
          const raw=readRound();
          if(raw!==undefined&&raw!==lastRound)pauseForUpdate();
        }else if(refreshRound())refresh();
      });
      window.addEventListener("pagehide",()=>{
        if(pendingRound&&readRound()===lastRound)writeRound();
      });
      function pause(value=true){
        if(env.mode!=="gym"||value===paused)return;
        if(value&&phase==="charge")ready();
        walk?.reset();backToFloor.hidden=!walk||phase==="walk";
        paused=value;owner=swipe=stroke=null;x("gymRest").hidden=!value;
        x("gymRest").querySelector("strong").textContent="Передышка";
        x("gymBoard").hidden=value;x("gymPause").hidden=value;
        pauseNote.textContent=usualNote;
        if(!value&&refreshRound()){
          dismiss();startWorkout(false);return;
        }
        if(value)x("gymResume").focus({preventScroll:true});else focusAction();env.resetClock();
      }
      function down(who){
        if(env.mode!=="gym"||paused||owner!==null||act.disabled)return;
        Vr();
        switch(phase){
          case "intro":ready();Yt("click");break;
          case "squat":bend();break;
          case "ready":
            change("charge");owner=who;level=0;control("Держи…",false);Yt("move");break;
          case "charge":release();break;
          case "next":if(walk)roam();else{station();ready()}Yt("click");break;
          case "switch":cut();ready();break;
          case "done":if(walk)roam();else exit();break;
        }
      }
      function release(){
        if(phase!=="charge")return;
        ok=level>=target;
        rise=level;
        change("return");
        if(ok){
          say(rise>=.87?"Идеально!":"Зачёт!",banter[stage][rep]);
          control("+1",false);Yt("gift",rep+1);fx=.35;
        }else{
          miss++;
          say("Ещё раз",level<.1?"Ориентир — жёлтая зона.":"Почти! Лови жёлтую зону.");
          control("Ещё раз",false);Yt("land");root.classList.add("tooSoon");
        }
        act.disabled=true;
      }
      function up(who){
        if(phase!=="charge"||who!==owner)return;
        if(elapsed<.18){
          early=true;owner=null;control("Стоп",false);say(stance(),"Нажми ещё раз в жёлтой зоне.");
        }else release();
      }
      function tick(dt){
        if(lift){tickLift(dt);return}
        if(paused)return;
        const prev=elapsed;elapsed+=dt;
        if(phase==="walk"){walk.update(dt);room.explore(walk.p,dt);return}
        if(drawStory(dt))return;
        if(phase==="spot"||phase==="lockout")bench(dt);
        else if(phase==="drink"){
          // Don't play the entire sip behind the loading message on a slow
          // connection. Cap the grace period so a stalled image cannot block play.
          if(!prev&&room.ready&&sipWait<1.65&&!room.ready("sip")){
            sipWait+=dt;elapsed=0;return;
          }
          state.t=Math.min(1,elapsed/1.65);
          if(prev<.62&&elapsed>=.62)Yt("sip");
          if(state.t>=1){seq=5;persist();if(walk)roam();else station();focusAction();Yt("gold");}
        }else if(phase==="squatMove"){
          const to=depths[rep][taps],span=calm()?.12:.18+.43*Math.abs(to-fromDepth);
          state.t=fromDepth+(to-fromDepth)*N0(elapsed/span);
          if(elapsed>=span){
            state.t=to;
            if(++taps===depths[rep].length){ok=true;rise=miss?.8:1;Yt("gift",rep+1);fx=.35;checkpoint();focusAction();}
            else squat();
          }
        }else if(phase==="balance"){
          const shift=shifts[rep],k=calm()?1:1-Math.exp(-dt*9);
          state.t+=((taps+1)/shift.length-state.t)*k;
          state.balance+=(shift[taps]-state.balance)*k;
        }else if(phase==="steady"){
          const u=N0(elapsed/(calm()?.1:.36));
          state.t=fromDepth+(1-fromDepth)*u;state.balance*=1-u;
          if(u===1)straighten();
        }else if(phase==="charge"){
          const at=elapsed/stations[stage][3];
          level=Math.max(0,1-Math.abs(1-at));
          state.t=N0(level/target);
          pin.style.left=(level*100)+"%";
          if(root.classList.contains("inZone")!==(level>=target)){
            root.classList.toggle("inZone",level>=target);
            if(level>=target){Yt("callButton");control(early?"Стоп!":"Отпусти!",false);}
            else control(early?"Стоп":"Держи…",false);
          }
          if(at>=2)release();
        }else if(phase==="return"){
          const span=ok?.54:.41;
          state.t=N0(rise/target)*(1-N0(elapsed/span));
          if(elapsed>=span){checkpoint();focusAction();}
        }
        fx=Math.max(0,fx-dt);
        state.hop=fx>0?Math.sin(Math.PI*Math.min(1,fx/.35)):0;
        if(!draw)room.render(state,dt);
      }
      // Wait for the click when a new set of buttons replaces this one.
      // Otherwise the same tap also hits the new balance or press control.
      const opensChoices=()=>phase==="next"||phase==="switch"||phase==="intro"&&stage===3;
      act.onpointerdown=ev=>{
        if(ev.button>0||!ev.isPrimary&&ev.isPrimary!==undefined||env.mode!=="gym")return;
        if(opensChoices())return;
        ev.preventDefault();act.setPointerCapture?.(ev.pointerId);down(ev.pointerId);
      };
      act.onpointerup=ev=>up(ev.pointerId);
      act.onpointercancel=act.onlostpointercapture=ev=>{if(owner===ev.pointerId&&phase==="charge")ready()};
      act.onclick=ev=>{if(opensChoices()||!ev.detail){down("assist");up("assist")}};
      act.oncontextmenu=ev=>ev.preventDefault();
      function tickLift(dt){
        if(lift.paused)return;
        const still=calm(),doors=still?1:N0((lift.elapsed-.12)/.5);
        const step=liftPhase==="enter"?(still?1:N0(lift.entered/.65)):liftPhase==="select"?1:0;
        if(walk)room.explore(walk.liftPose(doors,step),dt);
        if(liftPhase==="call"&&doors===1){
          liftPhase="ready";Yt("arrival");lift.ready();
        }else if(liftPhase==="enter"&&step===1){
          liftPhase="select";lift.choose();
        }
      }
      x("gymLift").onclick=()=>{
        if(lift||env.mode!=="gym"||!env.canTrain(moscow))return;
        const wasPaused=paused;
        pause(true);root.hidden=true;
        liftPhase="call";Vr();Yt("callButton");
        lift=window.iskraLift.panel({
          // In Petersburg number 2 belongs to the games room, not the gym.
          from:moscow?2:null,north:!moscow,
          onEnter(){liftPhase="enter"},
          onCancel(){
            lift=null;root.hidden=false;
            // The shaker and sauna share their actors with the hall.
            if(scene&&room.detail)draw=room.detail(scene);
            if(wasPaused){
              if(phase==="walk")room.explore(walk.p,0);
              else if(draw)paintStory(calm());
              else room.render(state,0);
              x("gymResume").focus({preventScroll:true});
            }else pause(false);
            env.resetClock();
          },
          onBackrooms:after=>env.backrooms(after),
          onSelect(stop){lift=null;exit();env.takeLift(stop,moscow)},
          extra:moscow&&env.pool?{label:"Бассейн рядом с залом",run(){lift=null;exit();env.pool()}}:null
        });
      };
      x("gymPause").onclick=()=>pause(true);
      x("gymResume").onclick=()=>pause(false);
      // A second thumb gets pointer events but no click while the first
      // holds the weights or steers. Sliding off the button cancels the tap.
      for(const button of [x("gymPause"),x("gymResume"),x("gymExit")]){
        button.onpointerup=e=>{
          if(e.pointerType==="touch"&&!e.isPrimary&&button.contains(document.elementFromPoint(e.clientX,e.clientY)))button.click();
        };
      }
      backToFloor.onclick=()=>{if(paused&&walk){pause(false);restoreWorkout();roam()}};
      x("gymExit").onclick=exit;
      x("gymTalk").onclick=()=>{if(env.mode==="chat"&&env.contact?.id===23)env.talk?.(open)};
      x("gymMap").onclick=()=>{if(env.mode==="lift")open(false)};
      x("gymMoscow").onclick=()=>{if(env.mode==="lift")open(true)};
      x("gymJoin").onclick=()=>{if(env.mode==="play"&&env.floor===2&&offerTime)open(false)};
      x("gymLater").onclick=closeOffer;
      document.addEventListener("visibilitychange",()=>{if(document.hidden)pause(true)});
      window.addEventListener("blur",()=>pause(true));
      window.addEventListener("keydown",ev=>{
        if(lift||env.mode!=="gym"||window.iskraFloors?.active||ev.ctrlKey||ev.altKey||ev.metaKey)return;
        ev.stopImmediatePropagation();
        if(ev.code==="Tab"){
          ev.preventDefault();
          const buttons=(paused?[x("gymResume"),backToFloor,x("gymLift"),x("gymExit")]:
            [...root.querySelectorAll("#gymWalk button"),...choices.children,act,x("gymLift"),x("gymPause"),x("gymExit")]).filter(btn=>!btn.disabled&&!btn.closest("[hidden]"));
          const n=buttons.indexOf(document.activeElement);
          buttons[(n+(ev.shiftKey?-1:1)+buttons.length)%buttons.length].focus({preventScroll:true});return;
        }
        if(ev.code==="KeyL"&&!x("gymLift").hidden){
          ev.preventDefault();if(!ev.repeat)x("gymLift").click();return;
        }
        if(["KeyP","Escape"].includes(ev.code)){
          ev.preventDefault();if(!ev.repeat)pause(!paused);return;
        }
        if(!paused&&phase==="walk"){
          ev.preventDefault();if(ev.repeat)return;
          if(["Enter","NumpadEnter","Space"].includes(ev.code)&&ev.target.tagName==="BUTTON")ev.target.click();
          else walk.key(ev.code,true);
          return;
        }
        if(!paused&&phase==="squat"&&["ArrowDown","ArrowUp"].includes(ev.code)){
          ev.preventDefault();if(!ev.repeat)bend(ev.code==="ArrowDown"?1:-1);return;
        }
        if(!paused&&phase==="balance"&&["ArrowLeft","ArrowRight"].includes(ev.code)){
          ev.preventDefault();if(!ev.repeat)choices.children[ev.code==="ArrowLeft"?0:1].click();return;
        }
        const slot=/^(?:Digit|Numpad)([1-3])$/.exec(ev.code);
        if(!paused&&slot&&choices.childElementCount){
          ev.preventDefault();if(!ev.repeat)choices.children[slot[1]-1]?.click();return;
        }
        if(!["KeyE","Enter","NumpadEnter","Space"].includes(ev.code))return;
        ev.preventDefault();if(ev.repeat)return;
        if(ev.target===x("gymLift")){ev.target.click();return;}
        if(paused){if(ev.target===backToFloor)backToFloor.click();else if(ev.target===x("gymExit"))exit();else pause(false);return;}
        if(ev.target===x("gymExit")||ev.target===x("gymPause")){ev.target.click();return;}
        if(choices.childElementCount){
          (choices.contains(ev.target)?ev.target:choices.firstElementChild).click();return;
        }
        down(ev.code);
      },true);
      window.addEventListener("keyup",ev=>{
        if(lift||window.iskraFloors?.active)return;
        if(env.mode==="gym"&&phase==="walk"){
          ev.stopImmediatePropagation();walk.key(ev.code,false);return;
        }
        if(env.mode==="gym"&&["KeyE","Enter","Space","NumpadEnter"].includes(ev.code)){
          ev.preventDefault();ev.stopImmediatePropagation();up(ev.code);
        }
      },true);
      function updateOffer(dt){
        if(!offerTime)return;
        offerTime-=dt;
        if(offerTime<=0||env.floor!==2||env.mode!=="play")closeOffer();
      }
      return {open,tick,exit,refresh,invite,updateOffer,state,get moscow(){return moscow},get phase(){return phase},get progress(){return seq}};
};
})();
