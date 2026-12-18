// Neighbouring buildings share one atlas and one draw call. A window is
// actual glazing: the same roof is visible round the corner of the room.
window.iskraDistrict = (T, scene, floor, river=false, garden=false) => {
  let seed=river ? 92341 : 7526;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const choose=a=>a[Math.floor(rand()*a.length)];
  // Window panes with transoms, a lintel, and an occasional half-closed blind.
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=1024;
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
    uvs.push(u,v,u+w,v,u+w,v+h,u,v+h);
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
  // The lower annex floors share the same street grid. Only eye height
  // changes. The high-rise overlooks the same lights from above the roofs.
  const high=floor===17;
  const rowHeight=high ? 2.45 : 1.86;
  const ground=high?-31 : floor===1?-1.35 : -3.2*(floor-1);
  function tower(x,z,w,d,stories,far){
    const height=stories*rowHeight,top=ground+height;
    const floors=Math.min(15,stories),cols=Math.min(17,Math.round(w*2.35));
    const offset=Math.floor(rand()*(32-cols));
    const stone=river||(!far&&rand()<.45);
    const atlas=[offset/32,stone?0:.5,cols/32,floors/32];
    const value=far?.51:.85;
    block(x,ground,z,w,height,d,0xffffff,value,atlas);
    block(x,top,z,w+.14,.12,d+.14,0x8997ad,.84);
    block(x,top+.12,z,w*.51,.43,d*.64,0x394659);
    // Louvres, facade pilasters and setback penthouses break up the roofs.
    block(x,top+.55,z,w*.54,.06,d*.67,0x637c94);
    if(stone){
      for(const edge of [-1,1])block(x+w*.39*edge,ground,z,.21,height,d+.12,0x554c57);
    }else if(!far&&stories>=4){
      block(x,top+.61,z,w*.41,.76,d*.47,0xd4e7ff,.72,[.5,.65,.25,.03]);
      block(x,top+1.37,z,w*.45,.09,d*.49,0x617188);
    }
    if(rand()<.4){
      const tier=.42+rand();
      block(x,top+.55,z,w*.27,tier,d*.31,0x51637c);
      block(x,top+.54+tier,z,.078,1.66,.078,0x66798e);
      block(x,top+2.2+tier,z,.14,.14,.14,0xff463f,1.4);
    }
    if(!river&&far&&stories>=6){
      const light=choose([0xa3dafa,0xffbd70,0x84b0ff]);
      block(x,top-.24,z,w+.07,.11,d+.07,light);
      const side=Math.abs(z)>=Math.abs(x);
      block(x-(side?0:Math.sign(x)*w*.5),ground,z-(side?Math.sign(z)*d*.5:0),.1,height,.1,light);
    }
  }
  // Keep the Neva and its bridge visible through the north-facing windows.
  for(const sign of [-1,1]){
    for(let k=-4;k<=4;k++){
      const low=high?8:2, steps=high?6:river?3:4;
      const h=low+Math.floor(rand()*steps);
      if(k%3!==0)tower(sign*(18+rand()*2),k*7,4.7+rand(),5.3,h,false);
      tower(sign*(33+rand()*4),k*8,6.1,5.6,h+(river?1:k%2?4:2),true);
    }
    if(garden&&sign<0){
      // Lower, staggered blocks leave a pocket of sky above the conservatory.
      for(let k=-6;k<=6;k++){
        const x=k*4.44+rand(),h=2+Math.floor(rand()*3);
        tower(x,-31-rand()*6,3+rand(),3,h,false);
        if(Math.abs(x)>3)tower(x+1.6,-40-rand()*6,3+rand(),4,h+1+Math.floor(rand()*2),true);
      }
    }else if(!river||sign>0)for(let k=-3;k<=3;k++){
      if(k%2)tower(k*8,sign*32,6,5,high?13:river?3:4,false);
      tower(k*8+1,sign*41,6.7,6,(high?12:river?2:5)+Math.floor(rand()*5),true);
    }
  }
  if(!river){
    quad([-49,ground,49],[49,ground,49],[49,ground,-49],[-49,ground,-49],0x29354a,.8);
    for(const sign of [-1,1]){
      const x=sign*(high?15.7:12.68);
      block(x,ground+.01,0,3.8,.02,82,0x141f32);
      for(let k=-19;k<20;k++){
        block(x,ground+.034,k*2,.045,.009,.65,0x998e7b);
        if(k%2)block(x+1.81,ground+.036,k*2,.1,.02,.22,0xffca79);
        if(rand()<.48){
          const lane=rand()<.5?1:-1,z=k*2;
          block(x+lane,ground+.04,z,.59,.35,1.23,choose([0x516583,0x777e84,0x3f495c]));
          for(const j of [-1,1])block(x+lane+j*.17,ground+.22,z+lane*.62,.12,.08,.08,lane>0?0xff5448:0xffdfac);
        }
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  geo.setIndex(indices);
  const city=new T.Mesh(geo,new T.MeshBasicMaterial({map:texture,vertexColors:true,fog:false}));
  city.name='Кварталы за окнами';
  scene.add(city);
};
