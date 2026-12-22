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
  function sheet(w,h,readable=false){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    return c.getContext('2d',readable?{willReadFrequently:true}:undefined);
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
  function snowflake(g,x,y,r,c){
    g.save();g.translate(x,y);g.lineWidth=Math.max(2,r*.079);
    g.strokeStyle=c;g.lineCap='round';
    for(let j=0;j<6;j++){
      g.rotate(pi/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,r);
      g.moveTo(-r*.26,r*.81);g.lineTo(0,r*.57);g.lineTo(r*.26,r*.81);g.stroke();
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
  const floor=sheet(1536,1536,true);
  floor.fillStyle='#938e86';floor.fillRect(0,0,1536,1536);
  for(let i=0;i<16;i++)for(let j=0;j<16;j++){
    const lum=71+rng()*2;
    floor.fillStyle='hsl(35 15% '+lum+'%)';floor.fillRect(96*i+1,96*j+1,95.3,95.3);
  }
  // Bake chip coverage at 1/8 px instead of filling 110,000 separate
  // paths. Keep the RGBA palette and blend in order over the opaque tiles.
  function aggregate(){
    const inks=[[255,255,255,99],[120,96,77,87],[55,54,53,57],[236,186,105,54]];
    const steps=8,sizes=32,cell=4; // largest chip extends 2.4 px + its subpixel offset
    const width=steps*cell*sizes,height=steps*cell,atlas=sheet(width,height,true);
    for(let n=0;n<sizes;n++)for(let j=0;j<steps;j++)for(let k=0;k<steps;k++){
      const x=(n*steps+j)*cell+(j+.5)/steps,y=k*cell+(k+.5)/steps,r=.4+(n+.5)*2/sizes;
      atlas.beginPath();atlas.moveTo(x,y);atlas.lineTo(x+r,y+.5);atlas.lineTo(x+.6*r,y+r);atlas.fill();
    }
    const mask=atlas.getImageData(0,0,width,height).data;
    const size=floor.canvas.width,tiles=floor.getImageData(0,0,size,size),pixels=tiles.data;
    for(let i=0;i<110000;i++){
      const x=Math.floor(rng()*size*steps),y=Math.floor(rng()*size*steps),n=Math.floor(rng()**4*sizes);
      const left=Math.floor(x/steps),top=Math.floor(y/steps),ink=inks[i%4];
      const origin=((y%steps)*width+n*steps+x%steps)*cell;
      for(let dy=0;dy<cell&&top+dy<size;dy++)for(let dx=0;dx<cell&&left+dx<size;dx++){
        const a=mask[(origin+dy*width+dx)*4+3]*ink[3]/(255*255);
        if(!a)continue;
        const p=((top+dy)*size+left+dx)*4;
        for(let c=0;c<3;c++)pixels[p+c]+=(ink[c]-pixels[p+c])*a;
      }
    }
    floor.putImageData(tiles,0,0);
  }
  aggregate();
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
  // Only extend the last row of tiles to the partition, keeping the
  // payment lines and central shield aligned with the two counters.
  const edge=terrazzo.geometry.attributes.position;
  for(let i=0;i<edge.count;i++)if(edge.getY(i)>8.8)edge.setY(i,9.02);
  terrazzo.rotation.x=-pi/2;scene.add(terrazzo);
  box(0,4.35,0,17,.15,18,onyx);
  for(let i=-16;i<=16;i++)box(.5*i,4.21,0,.048,.12,17.45,slate);
  for(const s of [-1,1]){
    const glass=sky(8.27*s,2.01,0,17.8,5.4,-s*pi/2);
    if(s===1)a.polish(terrazzo,glass,.31,true);
    for(let i=-5;i<=5;i++)box(8.17*s,2.1,i*1.55,.137,4.25,.074,onyx);
    for(const y of [.12,.78,3.8]){
      box(8.15*s,y,0,.162,.065,17.4,nickel);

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

  // One needle atlas and one mesh for all the evergreen sprays. The outer
  // edge of each spray curls down, leaving the inner stem in deep shade.
  const pine=sheet(256,300);
  pine.lineCap='round';
  function twig(x,y,length,angle){
    pine.save();pine.translate(x,y);pine.rotate(angle);
    pine.strokeStyle='#79654c';pine.lineWidth=3;
    pine.beginPath();pine.moveTo(0,0);pine.lineTo(0,length);pine.stroke();
    for(let i=0;i<74;i++){
      const f=i/74,l=(.6+rng()*.45)*(1-f**3);
      pine.strokeStyle=['#254d40','#43765e','#679272','#88aa85','#315c4c'][i%5];
      pine.lineWidth=2+rng()*2;
      pine.beginPath();pine.moveTo(0,f*length);
      pine.lineTo((i%2?-1:1)*19*l,f*length+15+11*rng());pine.stroke();
    }
    pine.restore();
  }
  for(let i=0;i<13;i++)for(const s of [-1,1])
    twig(128,4+i*16,126-i*5,s*(.78+rng()*.33));
  twig(128,2,267,0);
  const sprays=[],texels=[],tints=[],indices=[];
  function spray(x,y,z,angle,w,length,drop,light){
    const si=Math.sin(angle),co=Math.cos(angle),start=sprays.length/3;
    for(let i=0;i<3;i++)for(const s of [-1,1]){
      const f=i*.5,r=length*f,l=light*(.35+.65*f);
      sprays.push(x+si*r+co*s*w,y-drop*f*f,z+co*r-si*s*w);
      tints.push(l,l,l);texels.push((1+s)*.5,1-f);
    }
    for(let j=start;j<start+4;j+=2)indices.push(j,j+2,j+1,j+1,j+2,j+3);
  }
  const lights=[],ornaments=[],stars=[];
  function ornament(x,y,z,r,color){
    ornaments.push({x,y,z,r,color});
  }
  function fairy(x,y,z,r){
    lights.push({x,y,z,r,color:0xfff2c0});
  }
  function trim(){
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(sprays,3));
    geom.setAttribute('uv',new T.Float32BufferAttribute(texels,2));
    geom.setAttribute('color',new T.Float32BufferAttribute(tints,3));
    geom.setIndex(indices);geom.computeVertexNormals();
    const map=new T.CanvasTexture(pine.canvas);map.colorSpace='srgb';
    const fir=new T.MeshLambertMaterial({map,side:2,alphaTest:.28,vertexColors:true});
    scene.add(new T.Mesh(geom,fir));

    // Instanced baubles, warm bulbs and crossed glints need no point lights.
    function instances(parts,geometry,mat,flare=false){
      const batch=new T.InstancedMesh(geometry,mat,parts.length*(flare?2:1));
      const pose=new T.Group();
      parts.forEach(({x,y,z,r,color,yaw=0},i)=>{
        pose.position.set(x,y,z);pose.scale.setScalar(flare?r*9:r);
        pose.rotation.y=yaw;pose.updateMatrix();
        batch.setMatrixAt(i,pose.matrix);
        if(flare){
          pose.rotation.y=pi/2;pose.updateMatrix();
          batch.setMatrixAt(i+parts.length,pose.matrix);
        }else batch.setColorAt(i,new T.Color(color));
      });
      scene.add(batch);
    }
    instances(ornaments,new T.SphereGeometry(1,8,6),new T.MeshStandardMaterial({roughness:.24,metalness:.18}));
    instances(lights,new T.SphereGeometry(1,6,4),new T.MeshBasicMaterial());
    // Faceted five-point star with a raised centre.
    const xyz=[];
    for(let i=0;i<10;i++){
      xyz.push(0,0,.041);
      for(const j of [i,i+1]){
        const r=j%2?.049:.116;
        xyz.push(Math.sin(j*pi/5)*r,Math.cos(j*pi/5)*r,0);
      }
    }
    const star=new T.BufferGeometry();
    star.setAttribute('position',new T.Float32BufferAttribute(xyz,3));star.computeVertexNormals();
    instances(stars,star,new T.MeshStandardMaterial({emissive:0x985411,side:2}));

    const flare=sheet(64,64);
    glow(flare,32,32,32,'#ff942088');glow(flare,32,32,15,'#ffdb68de');
    const glowMap=new T.CanvasTexture(flare.canvas);glowMap.colorSpace='srgb';
    instances(lights,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
      map:glowMap,transparent:true,blending:2,side:2,depthWrite:false,forceSinglePass:true
    }),true);
  }

  function firTree(x,y,z,size){
    cyl(x,y+.154*size,z,.235*size,.18*size,.308*size,0x274440,22);
    for(const h of [.027,.266,.306]){
      const r=(.187+.18*h)*size;
      cyl(x,y+h*size,z,r,r,.019*size,brassTrim,22);
    }
    cyl(x,y+.311*size,z,.222*size,.222*size,.008*size,0x49362a,16);
    cyl(x,y+.957*size,z,.013*size,.055*size,1.295*size,0x533e2d,10);
    const radius=f=>size*(.421-.384*f);
    for(let i=0;i<16;i++){
      const f=i/16,r=radius(f),n=17-Math.floor(f*10);
      for(let j=0;j<n;j++){
        const t=tau*j/n+i*2.399;
        spray(x,y+(.624+1.005*f+rng()*.057)*size,z,t,
          .044*size+r*.33,r*(.96+rng()*.16),(.194+rng()*.065)*size,.68+rng()*.53);
      }
    }
    for(let i=0;i<64;i++){
      const f=i/64,t=f*tau*4.37,r=radius(f)*.987;
      const bx=x+Math.sin(t)*r,bz=z+Math.cos(t)*r,by=y+(.461+1.057*f)*size;
      if(i%4)fairy(bx,by,bz,.016*size);
      else ornament(bx,by,bz,.041*size,[0xe9ad4a,0xb82536,0xffe0af][i%3]);
    }
    stars.push({x,y:y+size*1.658,z,r:size,color:lemon,yaw:-Math.sign(x)*.38});
    fairy(x,y+size*1.658,z+size*.046,.024*size);
  }
  function gift(x,y,z,w,color){
    const h=.84*w;
    box(x,y+h*.5,z,w,h,w,color);
    box(x,y+h*.94,z,1.04*w,h*.21,1.04*w,color);
    box(x,y+h*.53,z,w*.18,h*1.071,w*1.06,brassTrim);
    box(x,y+h*.53,z,w*1.06,h*1.064,w*.18,brassTrim);
    for(const s of [-1,1])
      ball(x+s*w*.147,y+1.151*h,z,.187*w,.066*w,.089*w,brassTrim).rotation.z=s*.37;
  }

  // A shared vertical oak grain on the staves and the wall battens.
  const wood=sheet(128,512);
  const grain=wood.createLinearGradient(0,0,128,0);
  grain.addColorStop(0,'#7a492c');grain.addColorStop(.13,'#b07646');
  grain.addColorStop(.67,'#c28c5d');grain.addColorStop(1,'#93562e');
  wood.fillStyle=grain;wood.fillRect(0,0,128,512);
  for(let i=0;i<182;i++){
    const x=rng()*128,k=rng()*19,y=rng()*711-210;
    wood.lineWidth=.5+rng()*2;wood.strokeStyle=i%2?'#62280839':'#ffe5b847';
    wood.beginPath();wood.moveTo(x,y);
    wood.bezierCurveTo(x-k,y+123,x+k,y+164,x+1,y+272);wood.stroke();
  }
  const oak=material(wood);
  // Printed sleeves are tiled around tapered paper cups and flasks.
  function printSleeve(background,foreground){
    const g=sheet(512,128);
    g.fillStyle=background;g.fillRect(0,0,512,128);
    for(let j=0;j<4;j++){
      snowflake(g,j*128+64,64,36,foreground);
      for(const y of [14,110])for(let i=0;i<8;i++)rect(g,j*128+i*16,y,8,4,2,foreground);
    }
    return material(g);
  }
  const sleeve=printSleeve('#a72d34','#fff3cc');
  const thermos=printSleeve('#26414c','#f8d682');

  // Return to the lift, ribbed stone reveal and floor indicator.
  a.shaft(0,2.1,8.65,16.76,4.24,.15,slate);
  for(let i=-52;i<=52;i++)if(Math.abs(i)>8)box(i*.156,2.12,8.55,.083,4.23,.145,i%2?0x655041:oak);
  for(const s of [-1,1]){

    box(s*1.062,1.42,8.43,.17,2.84,.22,onyx);
    box(s*.993,1.335,8.301,.014,2.67,.019,filament);

  }
  box(0,2.695,8.431,2.27,.31,.22,onyx);
  sign(0,2.697,8.315,.73,.208,'↑   05   ↓','#ffda30','transparent',pi);
  box(-1.314,1.17,8.521,.13,.373,.12,slate);
  rounded(-1.314,1.17,8.411,.157,.41,.136,onyx,.025);
  for(const y of [1.12,1.25])cyl(-1.314,y,8.333,.047,.047,.02,y>1.2?yellow:nickel).rotation.x=pi/2;
  sign(3.21,1.89,8.422,2.49,.554,'T-Pay','#ffdc28','transparent',pi);
  sign(-3.21,1.89,8.422,2.49,.337,'Эквайринг','#fff3dc','transparent',pi);

  // The teller stands against the gap between the two transaction tracks.
  const boardStart=scene.children.length,shelves=[];
  const panel=sheet(1536,648);
  rounded(0,2.074,-8.21,6.43,2.81,.26,slate,.123);
  rounded(0,2.074,-8.074,6.316,2.71,.05,brass,.037);
  const scoreboard=plane(0,2.074,-8.045,6.244,2.634,panel.canvas);
  for(const s of [-1,1]){
    for(let i=0;i<10;i++){
      const x=s*(3.28+.085*i),bottom=.426+.12*i;
      box(x,2.05,-8.23,.049,4.1,.145,oak);
      box(x,2.13,-8.147,.016,4.08-2*bottom,.024,i%3?filament:yellow);
    }
    // Small lantern shelves fixed to the slats, clear of the walkway.
    const x=3.69*s;
    shelves.push(rounded(x,1.498,-7.956,.949,.082,.391,onyx,.032));
    box(x,1.492,-7.757,.875,.024,.016,filament);
    gift(x+s*.318,1.54,-7.863,.194,0xb52532);
    gift(x-s*.302,1.54,-7.887,.159,0xe69f39);
    box(s*1.87,.372,-8.21,.13,.75,.212,onyx);
  }
  a.compress(boardStart);
  // Vera stands in the aisle, outside the scaled scoreboard group.
  shadow(0,.001,-5.7,.58,.52,.52);
  // Needles and lights are batched later in world space. Build the whole
  // tree on its final shelf, including the pot and trunk.
  for(const shelf of shelves)firTree(shelf.position.x,1.539,-7.947,.60);
  function board(state){
    const g=panel,W=g.canvas.width,H=g.canvas.height;
    const bg=g.createLinearGradient(0,0,W,H);
    bg.addColorStop(0,'#2c3545');bg.addColorStop(.52,'#101722');bg.addColorStop(1,'#1f2839');
    g.fillStyle=bg;g.fillRect(0,0,W,H);
    glow(g,270,5,446,'#6f83a462');glow(g,1380,H,467,state.done?'#218d8266':'#ae8b403f');
    for(let i=0;i<65;i++)for(let j=0;j<26;j++)rect(g,9+i*24,9+j*25,2,2,1,'#ffffff25');
    // String ornaments at the upper corners of the board.
    for(const s of [-1,1])for(let j=0;j<5;j++){
      const x=768+s*(386+74*j),y=[81,169,102,203,62][j],r=[19,31,22,39,22][j];
      const color=j%2?gold:'#badbe5';
      rect(g,x-1,0,2,y-r*.9,1,'#fbe3a69c');
      glow(g,x,y,2.06*r,j%2?'#ffd44b4d':'#aacfe33d');
      snowflake(g,x,y,r,color);
    }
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

  // Both counters carry the same print. The plane helper shares its GPU texture.
  const brand=sheet(640,212);
  rect(brand,0,0,640,212,105,ink);shield(brand,123,110,115);
  type(brand,'T-Pay',219,109,122,'#ffffff');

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
      cyl(x-side*u,.482,z,.023,.023,.687,side>0?(i%4?oak:0xae7647):(i%4?0x566373:0x626e80),8);
    }
    capsule(.845,.467,.041,brass);
    capsule(.872,.502,.019,filament);
    capsule(.921,.526,.078,side===1?oat:onyx);
    capsule(.967,.53,.014,side===1?milk:0x374151);
    // A single cut slab spans both end caps to avoid a visible seam.
    const stone=sheet(256,628);
    rect(stone,0,0,256,628,128,side>0?'#f8eedb':'#333c4a');stone.clip();
    for(let i=0;i<8900;i++){
      stone.fillStyle=i%3?'#98806734':'#fffefa40';
      stone.fillRect(rng()*256,rng()*628,rng()*2,1+rng()**4*2);
    }
    for(let i=0;i<38;i++){
      const y=rng()*790-90;
      stone.strokeStyle=i%2?'#e5bc782b':'#FFFFFF20';stone.lineWidth=.5+rng();
      stone.beginPath();stone.moveTo(0,y);
      stone.bezierCurveTo(61,y-28,55+rng()*59,y-91,256,y-130);stone.stroke();
    }
    const slab=new T.Mesh(new T.PlaneGeometry(1.06,2.61),material(stone));
    slab.material.alphaTest=.5;slab.rotation.x=-pi/2;
    slab.position.set(x,.9744,2);scene.add(slab);
    plane(x-side*.486,.49,2,.808,.268,brand.canvas,-side*pi/2);
    // Evergreen swags on the worktop edge; the brass badge stays legible.
    for(let j=0;j<=34;j++){
      const f=j/34,z=1.18+1.64*f,y=.824-.108*Math.sin(f*tau)**2;
      const px=x-side*.489;
      spray(px,y,z,-side*pi/2,.092,.046,.105+rng()*.045,.97+rng()*.32);
      if(j%2)fairy(px-side*.047,y-.051,z,.015);
      if(j%8===1)ornament(px-side*.05,y-.099,z,.038,j%16===1?0xbf2839:0xeaa539);
    }
    // A graduated hanging blade sign identifies each bay from the lift.
    const center=3.74*side;
    for(const dx of [-1.14,1.14])cyl(center+dx,3.41,.89,.011,.011,1.73,slate);
    rounded(center,2.32,.89,2.86,.527,.114,onyx,.054);
    rounded(center,2.32,.951,2.834,.504,.023,side===1?lemon:milk,.011);
    sign(center,2.32,.968,2.54,.339,side===1?'Кофейня':'Интернет-магазин',ink,'transparent',0);
    for(let j=0;j<=52;j++){
      const f=j/52,px=center+2.78*(f-.5),y=2.686-.061*Math.sin(3*pi*f)**2;
      spray(px,y,.896,.45*Math.cos(4*pi*f),.093,.135,.117+rng()*.035,.82+rng()*.49);
      if(j%2===0)fairy(px,y-.073,1.008,.018);
      if(j%8===2)ornament(px,y-.108,1.033,.044,j%16===2?0xb22139:0xe6ac43);
    }
    // Worktop and bank of drawers behind each shopkeeper.
    const back=side*6.28;
    shadow(back,0,2,1.06,1.77,.5);
    box(back,.04,2,.935,.08,2.24,onyx);
    rounded(back,.486,2,1.02,.831,2.35,slate,.042);
    rounded(back,.923,2,1.106,.084,2.433,tan,.029);
    for(let j=0;j<4;j++)for(const dz of [-.57,.57]){
      const y=.18+.197*j;
      rounded(back-side*.526,y,2+dz,.052,.18,1.121,0x444c57,.015);
      box(back-side*.567,y+.034,2+dz,.044,.027,.29,brass);
    }
    for(let i=-16;i<=16;i++)box(side*8.01,2.09,2+i*.097,.16,4.16,.071,i%2?0x806449:oak);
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
    cyl(x,y+.134,z,.066,.063,.087,thermos,22);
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
  rounded(-3.201,.987,1.404,.166,.027,.48,slate,.012);
  for(let i=0;i<12;i++)for(let j=0;j<4;j++)
    box(-3.257+.038*j,1.007,1.193+.038*i,.031,.013,.031,j===3&&i===0?lemon:milk);
  ball(-3.202,.999,1.808,.054,.03,.037,nickel);
  function webScreen(ok){
    const g=shop;
    g.fillStyle='#f6f7fa';g.fillRect(0,0,864,526);
    rect(g,0,0,864,73,0,ink);shield(g,57,38,44);
    type(g,'Магазин подарков',101,38,32,'#fff');
    type(g,'Заказ № 17',820,38,27,'#aaaebd','right');
    const sky=g.createLinearGradient(0,114,0,467);
    sky.addColorStop(0,'#193249');sky.addColorStop(1,'#7fb8bb');
    g.save();rect(g,38,114,264,362,31,sky);g.clip();
    for(let j=0;j<38;j++)rect(g,46+(j*61)%246,123+(j*101)%264,j%3+2,j%3+2,2,'#e8fcff');
    for(let i=0;i<3;i++){
      g.fillStyle=['#abccdc','#d2e6f4','#eef8ff'][i];g.beginPath();g.moveTo(38,314+i*37);
      g.bezierCurveTo(140,274+i*81,186,448-i*41,302,294+i*50);
      g.lineTo(302,476);g.lineTo(38,476);g.fill();
    }
    snowflake(g,86,386,21,'#83a4bc');snowflake(g,255,169,14,'#fff');
    g.restore();
    for(let i=0;i<2;i++){
      g.save();g.translate(108+124*i,238+i*28);g.rotate(i?.15:-.11);
      const grad=g.createLinearGradient(-46,0,46,0);
      grad.addColorStop(0,i?'#b8b2a7':'#ce8800');grad.addColorStop(.37,i?'#fff':'#ffe55a');
      grad.addColorStop(1,i?'#e4d8c8':'#e5a817');
      rect(g,-42,-75,84,157,14,grad);
      rect(g,-46,-94,92,32,8,ink);rect(g,-38,-100,76,11,4,'#434956');
      snowflake(g,0,-6,25,'#536577');rect(g,-39,70,78,11,5,ink);g.restore();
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
  const keypad=sheet(464,272);
  for(let j=0;j<4;j++)for(let i=0;i<4;i++)
    type(keypad,['123×','456←','789✓','•0•✓'][j][i],58+116*i,34+68*j,43,
      i===3&&j===1?ink:'#fff','center');
  function pinPad(x,y,z,ry,screen){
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
    }
    face(tap,.22,.07,.111,.055);
    face(keypad,-.167,.0935,.232,.136);
    return face(screen,.062,.076,.226,.194);
  }
  shadow(3.287,.975,2,.284,.24,.53);
  rounded(3.322,.995,2,.286,.041,.308,slate,.019);
  cyl(3.344,1.08,2,.054,.084,.174,onyx);
  const terminal=pinPad(3.297,1.267,2,-pi/2,pad);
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
    cyl(x,y+.106,z,.08,.071,.093,sleeve,22);
    cyl(x,y+.207,z,.089,.089,.018,onyx,22);
    cyl(x,y+.224,z,.076,.085,.023,slate,22);
    box(x-.056,y+.237,z,.009,.004,.039,onyx);
  }
  coffee(3.304,.975,1.489);coffee(3.49,.975,1.323);
  // Stainless espresso machine with steam wand and twin portafilters.
  rounded(6.26,1.03,2,.682,.13,1.37,slate,.05);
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
  cyl(6.265,.977,2.945,.188,.19,.024,nickel);
  cyl(6.265,1.344,2.945,.181,.178,.712,onyx);
  cyl(6.265,1.839,2.945,.203,.093,.279,0x714734);
  cyl(6.265,1.998,2.945,.213,.213,.04,onyx);

  // The three halos share a single print. Light up the traces and the
  // skyline on a win without adding lights or animating the idle floor.
  const demo=sheet(1024,691);
  const display=plane(-5.07,1.599,-5.63,3.904,2.634,demo.canvas);
  let bright;
  function gallery(lit){
    bright=lit;
    const sky=demo.createLinearGradient(0,0,0,691);
    sky.addColorStop(0,'#0b1531');sky.addColorStop(.47,lit?'#104659':'#2b3859');
    sky.addColorStop(.81,lit?'#47cfba':'#996073');sky.addColorStop(1,'#142746');
    rect(demo,0,0,1024,691,0,sky);
    for(let i=0;i<122;i++){
      const r=i%4+1;
      rect(demo,i*337%1024,i*i*23%557,r,r,2,'#fff6d288');
    }
    for(let i=0;i<29;i++){
      const x=i*36,y=475+(i*83%116);
      rect(demo,x,y,34,691-y,1,i%3?'#162441':'#203458');
      rect(demo,x,y,34,3,1,'#97bdd1');
      for(let j=0;j<4;j++)for(let yy=y+9;yy<690;yy+=13)
        rect(demo,x+4+j*7,yy,4,7,0,(i+j+yy)%5<2?(lit?'#ffe798':'#a99074'):'#34486c');
    }
    // Gilded circuit traces link the three instruments.
    const trace=lit?'#b5ffeb':'#e5b475';
    for(let j=0;j<3;j++){
      const y=265-16*j;
      demo.lineWidth=j===1?5:2;demo.strokeStyle=trace;
      demo.beginPath();demo.moveTo(0,y+75);demo.lineTo(74,y);
      demo.lineTo(950,y);demo.lineTo(1024,y+75);demo.stroke();
    }
    for(let i=0;i<3;i++){
      const x=512+(i-1)*305;
      glow(demo,x,388,204,lit?'#4bfffec4':'#50bbe37d');
      for(const [r,w,c] of [[128,3,trace],[113,6,lit?'#eafffc':'#a2bcd7'],[99,2,trace]]){
        demo.beginPath();demo.lineWidth=w;demo.strokeStyle=c;
        demo.arc(x,392,r,pi*.73,pi*2.27);demo.stroke();
      }
      for(let j=-5;j<=5;j++){
        const a=j*.361;
        rect(demo,x+Math.sin(a)*119-4,388-Math.cos(a)*119,8,8,4,trace);
      }
      glow(demo,x,249,67,lit?'#fff8b9ff':'#ffbf4d9f');
      rect(demo,x-14,235,28,28,14,'#1e2d46');
      rect(demo,x-10,239,20,20,10,lit?'#fffde8':gold);
      if(lit&&i<2)snowflake(demo,x+152,318,23,'#edfffa');
    }
    rect(demo,36,44,952,143,34,trace);
    rect(demo,39,47,946,137,32,lit?'#0c4347':'#101932');
    if(lit)snowflake(demo,143,115,48,'#cffff6');else waves(demo,139,117,72,gold);
    type(demo,lit?'Искра в цепи  •  3 / 3':'Бесконтактная оплата',571,118,lit?65:58,'#fff','center');
    display.material.map.needsUpdate=true;
  }
  for(let i=0;i<3;i++){
    const x=-6.22+i*1.164;
    shadow(x,0,-5.013,.746,.771,.44);
    cyl(x,.094,-5.013,.438,.433,.188,onyx,32);
    cyl(x,.528,-5.013,.401,.404,.728,oat,32);
    cyl(x,.866,-5.013,.411,.411,.041,yellow,32);
    cyl(x,.918,-5.013,.43,.43,.071,slate,32);
    // Mount the devices from the back, clear of the phone screen and card.
    // On Eco, share the existing painted cylinders and brackets.
    const trimMetal=a.eco?brass:brassTrim;
    cyl(x,1.123,-5.065,.026,.026,.35,trimMetal);
    cyl(x,.965,-5.065,a.eco?.115:.096,.115,.026,trimMetal,16);
    cyl(x,.248,-5.013,.404,.404,.032,trimMetal,32);
    cyl(x,.294,-5.013,.404,.404,.009,trimMetal,32);
    cyl(x,.834,-5.013,.403,.403,.019,trimMetal,32);
    box(x,1.27,-5.04,.074,.054,.059,trimMetal);
    sign(x,.698,-4.593,.402,.095,['Телефон','Терминал','Карта'][i],ink,'transparent',0);
  }
  shadow(-5.07,0,-5.739,2.55,.47,.42);
  box(-5.07,.111,-5.739,3.75,.222,.29,slate);
  box(-5.07,.168,-5.739,3.76,.023,.294,brass);
  rounded(-5.07,1.599,-5.739,3.988,2.78,.212,onyx,.081);

  // Museum hardware has its own idle screen, independent of the live till.
  const idle=sheet(304,258);
  rect(idle,0,0,304,258,0,ink);shield(idle,152,80,102);
  type(idle,'T-Pay',152,186,65,'#fff','center');
  pinPad(-5.056,1.336,-5,0,idle);
  rounded(-6.22,1.406,-5,.326,.623,.037,onyx,.061);
  const phone=sheet(196,392);
  rect(phone,0,0,196,392,25,'#25304b');shield(phone,98,133,119);
  type(phone,'T-Pay',98,241,50,'#ffffff','center');
  waves(phone,88,316,51,gold);rect(phone,65,11,67,12,6,ink);
  plane(-6.22,1.406,-4.979,.303,.588,phone.canvas);
  const card=sheet(411,260);
  const foil=card.createLinearGradient(0,0,411,260);
  foil.addColorStop(0,'#f7b900');foil.addColorStop(.46,'#fff16a');foil.addColorStop(1,gold);
  rect(card,0,0,411,260,20,foil);
  for(let j=0;j<11;j++){
    card.strokeStyle='#b3762466';card.lineWidth=1.5;
    card.beginPath();card.arc(304,216,49+j*12,pi*.77,pi*1.59);card.stroke();
  }
  rect(card,29,116,72,61,14,'#b4843e');waves(card,345,121,49,ink);
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)
    rect(card,33+i*22,120+j*18,20,16,4,'#f5cf82');
  type(card,'Т-Банк',27,51,43,ink);type(card,'••••  0000',26,211,30,ink);
  rounded(-3.892,1.356,-5,.561,.36,.025,lemon,.012);
  plane(-3.892,1.356,-4.985,.549,.349,card.canvas);

  // Foliage and seating sit outside the navigation mesh.
  function planter(x,z){
    shadow(x,0,z,.75,.66,.47);
    if(z===-2.262||z===4.17){
      firTree(x,0,z,1.354);
      shadow(x-.404*Math.sign(x),0,z+.066,.314,.528,.47);
      gift(x-.442*Math.sign(x),0,z+.19,.297,0xb62c36);
      gift(x-.42*Math.sign(x),0,z-.162,.223,0xe8c597);
      return;
    }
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
  for(const x of [-7.429,7.429])for(const z of [-6.951,-2.262,4.17,7.57])planter(x,z);
  for(const s of [-1,1]){
    const x=s*7.41;
    shadow(x,0,5.871,.773,1.618,.444);
    for(const dx of [-.32,.32])for(const dz of [-.92,.92])box(x+dx,.041,5.871+dz,.106,.082,.106,brass);
    rounded(x,.242,5.871,.986,.362,2.301,onyx,.106);
    rounded(x+s*.36,.632,5.871,.24,.935,2.311,0x355553,.119);
    for(let j=0;j<8;j++){
      const z=4.889+j*.281;
      rounded(x+s*.264,.79,z,.184,.619,.279,0x46726b,.079);
      rounded(x-s*.091,.462,z,.809,.137,.279,0x59827a,.054);
    }
    rounded(x,.672,5.099,.409,.409,.328,lemon,.16).rotation.x=.39;
  }

  trim();

  // The controller reuses its mutable shift object. Compare the values
  // actually displayed, including the initial refresh on leaving the lift.
  let lastWeb,lastPos,lastDone;
  function update(state={}){
    const {web=false,pos=false,done=false}=state;
    const lit=!!state.lit;
    const tillChanged=web!==lastWeb||pos!==lastPos||done!==lastDone;
    if(!tillChanged&&bright===lit)return;
    if(bright!==lit)gallery(lit);
    if(tillChanged)board(state);
    if(web!==lastWeb)webScreen(web);
    if(pos!==lastPos)posScreen(pos);
    lastWeb=web;lastPos=pos;lastDone=done;
    a.repaint?.();
  }
  // floors.enter passes the live shift before the first rendered frame.
  return update;
};
