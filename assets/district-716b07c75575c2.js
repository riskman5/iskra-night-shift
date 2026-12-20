// Neighbouring buildings share a single draw call and one street atlas. A window is
// actual glazing: the same roof is visible round the corner of the room.
window.iskraDistrict = (T, scene, floor, river=false, garden=false) => {
  let seed=river ? 92341 : 7526;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const choose=a=>a[Math.floor(rand()*a.length)];
  // Window panes with transoms, a lintel, and an occasional half-closed blind.
  const canvas=document.createElement('canvas');
  canvas.width=1536;canvas.height=1024;
  const g=canvas.getContext('2d');
  const fill=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
  const warm=['#ffe9b0','#ffe2a5','#ffc178','#d68c5a','#ffe8d9'];
  const cool=['#6d8dba','#a5d7ee','#dceaff','#799acf','#c7ad9e'];
  for(let row=0;row<32;row++){
    const y=row*32;
    const stone=row>=16;
    const pale=rand()<.44;
    fill(stone?'#493f4a':'#25344a',0,y,512,32);
    fill(stone?'#676074':'#41536b',0,y,512,2);
    fill('#131f36',0,y+2,512,3);
    const litRow=rand()<.62;
    for(let i=0;i<32;i++){
      const x=i*16;
      const lit=rand()<(litRow?.57:.135);
      const c=lit?choose(stone||pale?warm:cool):choose(['#162238','#202a40','#182d42','#263b54']);
      fill('#0f1b30',x+1,y+5,15,24);
      fill(c,x+2,y+7,13,20);
      fill('#18233c70',x+2,y+7,13,lit&&rand()<.16 ? 12 : 4);
      fill('#192337cc',x+8,y+7,1,20);
      fill('#22304299',x+2,y+11,13,1);
      fill('#c4d6ed44',x+1,y+28,15,1);
      if(stone||i%4===0)fill(stone?'#5c5260':'#3e5a71',x,y+3,stone?4:2,29);
      if(lit){
        fill('#ffebc26b',x+3,y+12,4,2);
        fill('#16243580',x+3,y+20+rand()*5,4,5);
      }
    }
  }
  // The untextured roof, crown lights and street markings sample one swatch.
  fill('#fff',0,0,32,32);
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace='srgb'; texture.anisotropy=2;
  const vertices=[],colors=[],uvs=[],indices=[],color=new T.Color();
  const white=[.03125,.984375,0,0];
  function quad(a,b,c,d,hex,shade,uv=white){
    const base=vertices.length/3, [u,v,w,h]=uv;
    vertices.push(...a,...b,...c,...d);
    indices.push(base,base+1,base+2,base,base+2,base+3);
    uvs.push(u/3,v,(u+w)/3,v,(u+w)/3,v+h,u/3,v+h);
    color.setHex(hex).multiplyScalar(shade);
    for(let i=0;i<4;i++)colors.push(color.r,color.g,color.b);
  }
  function block(x,y,z,w,h,d,hex,shade=1,facade){
    const L=x-w/2,R=x+w/2,F=z+d/2,B=z-d/2,H=y+h;
    const face=(x1,z1,x2,z2,s)=>quad([x1,y,z1],[x2,y,z2],[x2,H,z2],[x1,H,z1],hex,s*shade,facade);
    face(L,F,R,F,.89);face(R,B,L,B,.56);
    face(L,B,L,F,.73);face(R,F,R,B,.44);
    quad([L,H,F],[R,H,F],[R,H,B],[L,H,B],facade?0x75849b:hex,shade*.88);
  }
  // A single continuous ground plane reaches past every camera's far clip.
  // Paint snow, wet tracks and pools of street light into the facade atlas.
  const high=floor===17;
  const ground=high?-31:floor===1?-1.35:-3.2*(floor-1);
  const roadX=high?17.6:river||floor===1?16.1:13.9;
  const north=high?-30:river?-18:-23,south=high?16:21;
  const sides=[-1,1],streets=[north,south];
  const moon=0x9caec9;
  const patch=(x,z,w,d,y,col,lum=1,uv=white)=>{
    const l=x-w/2,r=x+w/2,b=z+d/2,t=z-d/2;
    quad([l,y,b],[r,y,b],[r,y,t],[l,y,t],col,lum,uv);
  };
  const extent=54;
  g.save();
  g.beginPath();g.rect(512,0,1024,1024);g.clip();
  g.translate(1024,512);g.scale(512/extent,512/extent);
  function pool(x,z,r,d,col){
    g.save();g.translate(x,z);g.scale(r,d);
    const p=g.createRadialGradient(0,0,0,0,0,1);
    p.addColorStop(0,col);p.addColorStop(1,col.slice(0,7)+'00');
    g.fillStyle=p;g.fillRect(-1,-1,2,2);g.restore();
  }
  fill('#8898b4',-54,-54,108,108);
  for(let i=0;i<470;i++)pool(rand()*108-54,rand()*108-54,rand()*6+.6,rand()*3+.6,choose(['#31477369','#d2e3ff88']));
  for(let i=-54;i<55;i+=3){
    fill('#333f5e33',i,-54,.07,108);fill('#333f5e33',-54,i,108,.07);
  }
  function street(x,z,across){
    g.save();g.translate(x,z);if(across)g.rotate(Math.PI/2);
    if(high){
      const main=!across&&Math.abs(x)===roadX, end=across?sideRoad:45.5;
      g.beginPath();g.rect(-4,main?north:-end,8,main?south-north:2*end);g.clip();
    }
    fill('#475674',-3.1,-54,6.2,108);
    fill('#b4c6df',-2.25,-54,4.5,108);
    fill('#293548',-2.1,-54,4.2,108);
    for(const s of sides){
      fill('#6d7c97',s*1.94,-54,.08,108);
      for(const wheel of [-.36,.36])fill('#111e33ac',s+wheel-.11,-54,.22,108);
      for(let j=0;j<800;j++){
        fill(choose(['#f8f6e636','#14223b36','#a7b9d1a1']),s*(2.08+rand()**2*.63),rand()*108-54,.04+rand()*.16,.07+rand()*.53);
      }
    }
    for(let i=-26;i<=26;i++)fill('#e6dabb',-.035,i*2,.07,.87);
    g.restore();
  }
  // From the 17th floor the side road used to run under the nearest
  // buildings. Keep two clear lanes and end the links before the next row.
  const sideRoad=high?29.9:28;
  for(const s of sides){street(roadX*s,0,false);street(s*sideRoad,0,false)}
  for(const z of streets)street(0,z,true);
  for(const z of streets)for(const s of sides){
    const x=s*roadX;
    if(high)fill('#2b354b',s*sideRoad-2.1,z-2.1,4.2,4.2);
    fill('#2b354b',x-2.1,z-2.1,4.2,4.2);
    for(const t of sides)for(let i=-4;i<=4;i++){
      if(!high||z*t<0)fill('#afb9c5',x+i*.42-.11,z+t*2.85-.48,.22,.96);
      fill('#afb9c5',x+t*2.85-.48,z+i*.42-.11,.96,.22);
    }
  }
  for(let i=0;i<11000;i++)fill(i%2?'#ffffff19':'#050f2619',rand()*108-54,rand()*108-54,.08+rand()*.15,.1+rand()*.13);
  function lamp(x,z,y=ground){
    block(x,y,z,.072,2.38,.072,0x263654);
    block(x,y,z,.14,.27,.14,0x233349);
    block(x,y+2.36,z,.19,.28,.19,0xffdb94,1.64);
    block(x,y+2.64,z,.28,.058,.28,moon);
    pool(x,z,3.8,3.8,'#ffb25baa');pool(x,z,1.1,1.2,'#ffdfaa9d');
  }
  // Faceted spruces with uneven, snow-covered branches.
  function spruce(x,z,h){
    const y=ground+.06;
    pool(x-.23,z+.18,h*.53,h*.42,'#0e203ad6');
    block(x,y-.07,z,.17,h*.32,.17,0x403544);
    for(let level=0;level<3;level++){
      const r=h*(.25-.055*level),base=y+h*(.12+level*.24);
      const point=(a,k,b)=>[x+Math.sin(a)*k,base+b,z+Math.cos(a)*k];
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3+level,b=a+Math.PI/3,l=.66+.28*Math.cos(a-.8);
        quad(point(a,r,0),point(b,r,0),point(b,.86*r,.13*r),point(a,.86*r,.13*r),0x2a415a,l);
        quad(point(a,.86*r,.13*r),point(b,.86*r,.13*r),point(b,.01,1.92*r),point(a,.01,1.92*r),0xd8e6ff,l);
      }
    }
  }
  if(!garden){
    for(const s of sides){
      for(let z=north+5;z<south-2;z+=7){
        lamp((roadX+2.54)*s,z);
        spruce((roadX+3.45)*s,z+1.6,1.8+rand()*1.7);
        if(floor!==1)spruce((roadX-3.17)*s,z-.5,2+rand()*2);
      }
      for(const z of streets)for(let x=1;x<roadX-3;x+=5.8){
        lamp(x*s,z+(z<0?-2.48:2.48));
        if(!river||z>0)spruce((x+1.4)*s,z+(z<0?-3.4:3.4),2.6+rand()*1.52);
      }
    }
    // Side streets, paths and benches fill the gaps between blocks.
    for(const s of sides){
      const z=0,x=(roadX+(high?7.2:7.82))*s;
      fill('#475f83',x-3.43,z-1.6,6.86,3.2);
      fill('#9cacc6',x-3.32,z-1.46,6.64,2.92);
      for(let i=0;i<3;i++){
        block(x-1+i,ground+.04,z-.8,.92,.19,.3,0x75463a);
        block(x-1+i,ground+.23,z-.8,.96,.04,.32,moon);
      }
      lamp(x-2.58,z);spruce(x+1.87,z,3.7);
    }
    if(!river)for(const z of [north-8,south+8]){
      fill('#506481',-1.6,z-4.9,3.2,9.8);
      fill('#667b95',-4,z-1.72,8,3.44);
      for(const s of sides){
        lamp(s*2.7,z+.9);spruce(s*3,z-1.7,2.4);
        block(s*2.6,ground,z,.37,.31,1.3,0x765040);
      }
      block(0,ground,z,2.8,.18,2.8,0x273b56);
      block(0,ground+.18,z,2.85,.045,2.85,0xffcf81);
      spruce(0,z,5.9);
      for(let i=0;i<46;i++){
        const h=i/46,r=1.38*(1-h),a=i*2.4;
        block(Math.cos(a)*r,ground+1.22+h*3.93,z+Math.sin(a)*r,.119,.119,.119,i%3?0xffd074:0xe15836,1.55);
      }
    }
  }
  // The Neva is a lower level between two granite embankments. The bridge
  // has an actual deck, lit balustrades, piers and a pair of steel arches.
  if(river){
    fill('#132c49',-54,-39,108,17);
    for(let i=0;i<3900;i++)fill(choose(['#384c71a0','#112341a0','#7491b235']),rand()*108-54,-39+17*rand(),.22+rand()*.9,.04+rand()*.1);
    for(const z of [-38.9,-22.1]){
      block(0,ground,z,108,.52,.45,0x475976);
      block(0,ground+.52,z,108,.1,.54,moon);
      for(let i=-47;i<=47;i+=5){
        lamp(i,z,ground+.6);
        for(let j=0;j<30;j++){
          const a=rand(),u=a*6*(z<-30?1:-1);
          fill('#ffb05059',i+(rand()-.5)*a*1.5,z+u,.16+rand()*.42,.065);
        }
      }
    }
    const x=8.2;
    block(x,ground+.77,-30.5,3.15,.42,18,0x364865);
    for(const z of [-34.8,-26.2])block(x,ground,z,3.53,.84,.83,0x263a59);
    for(const s of sides){
      const X=x+s*1.52;
      block(X,ground+1.19,-30.5,.15,.22,18,0xffca72);
      for(let i=0;i<=24;i++){
        const z=-38.9+i*.7;
        const arc=n=>ground+1.4+2.85*Math.sin(n*Math.PI/24);
        if(i<24)for(const dx of sides){
          const x=X+.063*dx;
          const strip=[[x,arc(i),z],[x,arc(i+1),z+.7],[x,arc(i+1)+.14,z+.7],[x,arc(i)+.14,z]];
          quad(...(dx<0?strip:strip.reverse()),0xffe6a8,1.1);
        }
        block(X,ground+1.4,z,.055,arc(i)-ground-1.31,.055,0x8cabc7);
      }
    }
  }
  const rowHeight=high?2.36:2.06;
  function tower(x,z,w,d,stories,tier){
    const height=stories*rowHeight,top=ground+height;
    const floors=Math.min(15,stories),cols=Math.min(23,Math.round(w*(tier?1.54:1.04)));
    const offset=Math.floor(rand()*(32-cols));
    const stone=river||(!tier&&rand()<.48);
    const atlas=[offset/32,stone?0:.5,cols/32,floors/32];
    const value=[.94,.61,.41][tier];
    const trim=stone?0x736776:0x52667d;
    const rim=choose([0xa3dafa,0xffbd70,0xb7bdff]);
    const c=choose(stone?[0xe7cdba,0xfaebdc,0xcacfe2]:[0xbdddfa,0xd1e8ff,0xdedff2]);
    if(!tier)fill('#1322404f',x-w*.5-.5,z-d*.5-.16,w+.66,d+.88);
    block(x,ground,z,w,height,d,c,value,atlas);
    if(tier===2){
      if(rand()<.43)block(x,top,z,w*.83,1.5,d*.81,c,.29,[.11,.73,.47,.03]);
      return;
    }
    pool(x-.72,z+.38,w*.97,d*.87,'#0c182fe0');
    block(x,top,z,w+.14,.12,d+.14,0xb6cce3,value);
    const offsetX=rand()*.27-.135;
    block(x+offsetX*w,top+.12,z,w*.53,.43,d*.61,0x35455c,value);
    block(x+offsetX*w,top+.55,z,w*.56,.08,d*.64,moon,value);
    if(!tier){
      // Shopfronts, snow ledges and recessed balconies catch the sidelight.
      for(const s of sides){
        block(x+w*.47*s,ground,z,.19,height,d+.1,trim);
        block(x,ground,z+d*.47*s,w+.12,height,.2,trim);
        block(x,top+.12,z+d*.49*s,w,.16,.1,0x879bbb);
        block(x,top+.28,z+d*.49*s,w,.025,.12,0xcad7e7);
        for(let n=0;n<3;n++)block(x+w*.315*s,top+.12,z-.62+.62*n,.63,.24,.41,0x78899e);
        const bx=Math.abs(x)>Math.abs(z);
        for(let j=1;j<stories;j++){
          const ledge=stone||j%3===0;
          if(!ledge)continue;
          block(x+(bx?s*w*.51:0),ground+rowHeight*j-.08,z+(bx?0:s*d*.51),
                bx?.36:w*.91,.12,bx?d*.91:.36,stone?0xb7bfd2:0x7292aa);
        }
      }
      block(x,ground+.76,z,w+.06,.11,d+.06,0x69728a);
      block(x,ground+.88,z,w+.14,.12,d+.14,rim,1.3);
      if(!stone){
        block(x,top+.63,z,w*.31,.73,d*.42,0xd4e7ff,.72,[.5,.65,.25,.03]);
        block(x,top+1.36,z,w*.35,.09,d*.44,moon);
      }
    }
    if(rand()<.42){
      const crown=1.35+rand();
      block(x,top+.62,z,w*.27,crown,d*.3,0x51637c);
      block(x,top+.62+crown,z,.069,1.52,.069,0x66798e);
      block(x,top+2.15+crown,z,.1,.1,.1,0xff443a,1.8);
    }
    if(!river&&tier&&stories>=6){
      block(x,top-.24,z,w+.07,.11,d+.07,rim);
      const side=Math.abs(z)>=Math.abs(x);
      block(x-(side?0:Math.sign(x)*w*.5),ground,z-(side?Math.sign(z)*d*.5:0),.09,height,.09,rim);
    }
  }
  const height=n=>n+Math.floor(rand()*(high?6:river?3:4));
  for(const s of sides){
    for(let k=-4;k<=4;k++){
      const z=k*8;
      if(river&&z<north)continue;
      if(!garden&&Math.abs(z)<17&&k!==0&&!(high&&z>12))
        tower(s*(roadX+(high?6.85+.5*rand():7.82+rand())),z,high?4.4+.86*rand():4.72+rand(),5.3,height(high?5:2),0);
      if(garden&&Math.abs(k)<4&&k!==0)tower(s*20,z,5,5.3,height(2),0);
      tower(s*((high?35.4:34)+rand()*3),z,6.1,5.7,height(k%3===0?(high?5:2):(high?10:4)),1);
    }
    for(let k=-3;k<=3;k++){
      const x=k*8;
      const front=s<0?(river?-44:north-8):south+8;
      if(k%2||river) tower(x,front+(rand()-.5)*1.6,5.6+rand(),4.9,height(high?6:2),0);
      if(!(river&&s<0))tower(x+(high ? .12 : 1.3),front+s*(high&&s<0?6.4:8.6),6.3,5.8,height(k%2?(high?11:5):(high?5:2)),1);
    }
    for(let k=-6;k<=6;k++){
      const h=height((high?9:river?3:4)+(k%3===1?6:1));
      tower(k*7.7,s*((high&&s<0?50:49)+rand()*2),5.2+rand(),4.8,h,2);
      if(Math.abs(k)<6&&(!river||k>=-2))tower(s*(46+rand()*2),k*7.7,5.4,5.2,height((high?10:4)+(k%2?5:0)),2);
    }
  }
  g.restore();
  patch(0,0,320,320,ground-.12,0x314263);
  patch(0,0,108,108,ground,0xffffff,1,[1.001,0,1.998,1]);
  function geometry(){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
    geo.setIndex(indices.slice());
    vertices.length=colors.length=uvs.length=indices.length=0;
    return geo;
  }
  const mat=new T.MeshBasicMaterial({map:texture,vertexColors:true,fog:false});
  const city=new T.Mesh(geometry(),mat);
  city.name='Кварталы за окнами';
  scene.add(city);
  if(garden)return;
  // A second draw call covers the entire two-way traffic loop, with no
  // listeners or independent rendering loop to survive a floor change.
  patch(-.05,0,.97,1.83,.022,0x182439);
  block(0,.098,0,.75,.264,1.58,0xb1b5c2);
  block(0,.362,-.09,.65,.205,.74,0x1e2b43);
  block(0,.567,-.09,.67,.038,.74,0xcad6e6);
  for(const s of sides){
    const b=.37*s-.09,f=.61*s-.09;
    quad([-s*.33,.362,f],[s*.33,.362,f],[s*.32,.567,b],[-s*.32,.567,b],0x384766,1);
    block(s*.319,.36,-.16,.037,.21,.046,0x8794ac);
    block(s*.364,.058,.48,.082,.24,.27,0x18202d);
    block(s*.364,.058,-.48,.082,.24,.27,0x18202d);
    block(s*.24,.25,.809,.19,.115,.042,0xfff2c5,2.4);
    block(s*.24,.25,-.809,.19,.115,.042,0xff3332,2);
  }
  const traffic=new T.InstancedMesh(geometry(),mat,26),m=new T.Matrix4();
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  traffic.name='Вечерний поток';traffic.frustumCulled=false;
  scene.add(traffic);
  for(let i=0;i<traffic.count;i++)traffic.setColorAt(i,color.setHex(choose([0xe97755,0xffc448,0x92abd3,0x6983ad,0xd7e2fc,0xffffff])));
  function move(t){
    for(let i=0;i<traffic.count;i++){
      const dir=i%2?1:-1,w=roadX+dir,a=north-dir,b=south+dir;
      const d=b-a,l=2*w,perimeter=2*(d+l);
      const p=((t*(dir>0?3.4:-3.8)+perimeter*(Math.floor(i/2)+.32*Math.sin(i+3))/13)%perimeter+perimeter)%perimeter;
      let x,z,angle;
      if(p<d){x=w;z=a+p;angle=0}
      else if(p<d+l){x=w-p+d;z=b;angle=-Math.PI/2}
      else if(p<d+l+d){x=-w;z=b-p+d+l;angle=Math.PI}
      else{x=p-2*d-l-w;z=a;angle=Math.PI/2}
      const run=p%(d+l),u=run<d?run:run-d;
      angle+=Math.max(0,1-u)*Math.PI/4-Math.max(0,1-(run<d?d:l)+u)*Math.PI/4;
      m.makeRotationY(angle+(dir<0?Math.PI:0));m.setPosition(x,ground,z);
      traffic.setMatrixAt(i,m);
    }
    traffic.instanceMatrix.needsUpdate=true;
  }
  move(0);
  if(calm)return;
  if(river||high||floor===1)traffic.onBeforeRender=()=>move(performance.now()*.001);
  else return move;
};
