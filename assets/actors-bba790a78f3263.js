// The same articulated teammates travel to all three grounds. Coordinates
// in the modeller are millimetres. At the match boundary, +Z is forward.
window.iskraSports.actors = ({T,scene,kit,skin,id,eco})=>{
  const {sin,cos,hypot,atan2,acos,min,max,PI}=Math;
  const paint=id==='paintball',ink=0x172536,sole=0xf6f7ed,slate=0x344961;
  const matte=new T.MeshLambertMaterial({vertexColors:true});
  const group=(parent,x=0,y=0,z=0)=>{
    const g=new T.Group(); parent.add(g);g.position.set(x,y,z);return g;
  };
  // Weld the rings of each seam, then combine the colours, clothing,
  // hair and trims of a rigid part into a single indexed draw.
  function part(){
    const pos=[],tint=[],index=[],color=new T.Color();
    function profile(c,rows,n=12,transform){
      color.setHex(c.base??c);
      const base=pos.length/3;
      rows.forEach(([y,w,d,z=0,x=0],r)=>{
        // An oval pole or a closed end cap has only one triangle per sector.
        const lower=r&&(rows[r-1][1]>1e-8||rows[r-1][2]>1e-8),upper=w>1e-8||d>1e-8;
        for(let j=0;j<n;j++){
          const a=j*2*PI/n,xx=x+w*sin(a),zz=z+d*cos(a);
          if(transform)pos.push(...transform(xx,y,zz));
          else pos.push(xx,y,zz);
          const value=c.light?c.light(y,j):1;
          tint.push(color.r*value,color.g*value,color.b*value);
          if(!r)continue;
          const i=base+(r-1)*n,b=i+j,f=i+(j+1)%n;
          if(lower)index.push(b,f,b+n);
          if(upper)index.push(f,f+n,b+n);
        }
      });
    }
    function oval(c,x,y,z,w,h,d,roll=0,pitch=0,n=8){
      const rows=[];
      for(let j=0;j<=6;j++){
        const a=PI*(j/6-.5);rows.push([sin(a)*h,w*cos(a),d*cos(a)]);
      }
      const cr=cos(roll),sr=sin(roll),cp=cos(pitch),sp=sin(pitch);
      profile(c,rows,n,(u,v,k)=>[x+u*cr-v*sr,y+(u*sr+v*cr)*cp-k*sp,z+(u*sr+v*cr)*sp+k*cp]);
    }
    function stripe(c,y,w,d,h,z=0,x=0,n=12){
      profile(c,[[y-h/2,w,d,z,x],[y+h/2,w,d,z,x]],n);
    }
    function build(parent){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(tint,3));
      geo.setIndex(index);geo.computeVertexNormals();
      const mesh=new T.Mesh(geo,matte);parent.add(mesh);mesh.scale.setScalar(.001);
      return mesh;
    }
    return {profile,oval,stripe,build};
  }
  function goggles(b,c,animal=false){
    // A broad wraparound visor, foam headband and slotted chin guard.
    const k=animal?2.54:1;
    b.stripe(ink,0,99*k,115*k,32*k,0,0,20);
    b.stripe(c,0,101*k,118*k,14*k,0,0,20);
    const y=animal?18:0,z=animal?199:70;
    b.oval(ink,0,y,z,107*k,49*k,74*k,0,0,18);
    b.oval(c,0,y+3*k,z+6*k,109*k,45*k,74*k,0,0,18);
    b.oval(graded(0x205678,(h,j)=>.65+.5*sin(h/(27*k))+.17*cos(j*1.3)),0,y+2*k,z+13*k,104*k,38*k,73*k,0,0,24);
    for(const s of [-1,1]){
      b.oval(0x55adc6,s*47*k,y+17*k,z+74*k,24*k,6*k,5*k,-s*.19,0,10);
      b.oval(sole,s*46*k,y+21*k,z+76*k,15*k,2*k,5*k,-s*.19);
    }
    if(!animal){
      b.profile(slate,[[-123,12,10,89],[-111,58,51,84],[-51,94,64,81],[-18,100,60,78]],16);
      for(const s of [-1,1])for(let n=0;n<3;n++)b.oval(ink,s*34,-60-n*16,139-n*3,22,4,5,s*.16);
    }
  }
  function marker(parent,c,x,y,z){
    // Bright pod, jelly-bean hopper, short rounded orange nozzle.
    const mount=group(parent,x,y,z),b=part();
    b.oval(c,0,0,80,54,56,150,0,0,12);
    b.oval(sole,0,-6,32,55,32,69);
    b.oval(ink,0,-81,0,30,82,28,0,-.12);
    b.oval(c,0,-52,147,32,64,31);
    b.oval(slate,0,58,57,23,41,23);
    for(const [a,d,r,hue] of [[167,230,38,ink],[230,338,32,sole],[248,274,34,c],[335,385,43,0xff6821],[384,388,26,ink]]){
      b.profile(hue,[[a,0,0],[a,r,r],[d,r,r],[d,0,0]],12,(x,y,z)=>[x,-z,y]);
    }
    for(let i=0;i<14;i++){
      const a=i*2.4,r=i<9?41:22;
      b.oval([c,0xfe5983,0x57f7db,0xffec23][i%4],r*cos(a),114+(i<9?-7:20),62+1.6*r*sin(a),22,22,22,0,0,6);
    }
    b.oval(c,0,162,36,49,12,68);
    b.build(mount);
    const pod=new T.Mesh(new T.SphereGeometry(1,12,8),new T.MeshStandardMaterial({
      color:0xbce7ff,transparent:true,opacity:.32,depthWrite:false,roughness:.18
    }));
    pod.position.set(0,.122,.057);pod.scale.set(.075,.061,.126);mount.add(pod);
    return group(mount,0,0,.39);
  }
  const specs={
    Павел:[1.87,0xdeb19b,0x76513b,0x49302a],
    Никита:[1.82,0xdbab8c,0x33231e,0x221916],
    Лена:[1.74,0xf5c1a8,0xffdb94,0x9e734a],
    Маша:[1.70,0xf2c5ad,0xecc88d,0x9a6845],
    Вера:[1.71,0xe0aa8c,0x493028,0x241d1c]
  };
  function graded(base,light){return {base,light}}
  function face(node,name,c,tone,hair,shade,male){
    const b=part(),long=name==='Лена',bob=name==='Маша',beard=name==='Павел';
    const n=eco?20:28;
    const faceTone=graded(tone,(y,j)=>{
      const front=cos(j*2*PI/n),side=Math.abs(sin(j*2*PI/n));
      const beardLine=-82+44*side*side;
      const jaw=beard?.27+.73*min(1,max(0,(y-beardLine+9)/23)):y< -95?.75:1;
      const cheek=y===-26?1.06:y===0?.86:1;
      return jaw*cheek*(.84+.16*front);
    });
    b.profile(faceTone,[[-117,8,7,53],[-112,male?37:28,44,41],[-101,male?57:44,63,26],
      [-91,male?68:53,73,16],[-80,male?74:62,80,12],[-68,male?77:69,87,8],
      [-51,81,92,4],[-38,84,96,2],[-26,87,100,0],[-17,87,101,-3],
      [0,86,100,-7],[14,87,103,-6],[56,84,96,-5],[97,65,68,-7],[119,16,27,0]],n);
    for(const s of [-1,1]){
      b.oval(tone,s*85,-14,-7,15,31,17,-s*.23);
      if(paint)continue;
      const brow=male?shade:0x7e5139;
      b.oval(0xf4eae0,s*34,-5,87,17,7.6,5,s*.07);
      b.oval(bob?0x747041:0x475765,s*34,-5,91,6.2,6.6,2);
      b.oval(0x261e20,s*34,-5,92.8,3.2,4.3,1.4);
      b.oval(sole,s*34-2,-2,94,1.5,1.4,1);
      b.oval(shade,s*30,1,92,12,1.25,2,s*.09);
      b.oval(shade,s*45,0,86,9,1.45,2,-s*.19);
      b.oval(brow,s*28,15,93,15,male?4.2:2.8,4,s*.16);
      b.oval(brow,s*46,16,83,13,male?3.2:2.2,4,-s*.23);
      b.oval(tone,s*9,-44,101,8,5.6,7,0,0,10);
      b.oval(0x8f5747,s*8,-48,106,3.7,1.5,2);
    }
    if(paint)goggles(b,c);
    else{
      b.profile(graded(tone,(y,j)=>y< -43?.75:.98+.09*cos(j*.52)),
        [[-50,5,6,102],[-45,11,10,106],[-40,12,10,108],[-33,10,10,105],[-17,8,8,96],[0,8,7,89],[13,11,6,87]],12);
      const lip=bob?0x9c2041:male?0xb16b59:0xc65c65;
      b.oval(lip,0,-73,95,20,4.5,4);
      for(const s of [-1,1]){
        b.oval(lip,s*9,-68,95,12,3.7,4,s*.085);
        b.oval(0x652e30,s*11,-70,98,12,1.25,2,s*.14);
        if(beard)b.oval(shade,s*13,-61,95,15,3.2,4,-s*.24);
      }
    }
    // A fitted hair cap, a darker underlayer and strands following the part.
    b.oval(male?shade:hair,0,16,-53,93,110,71,0,0,14);
    const locks=graded(hair,(y,j)=>.72+.18*cos(j*2.7)+.18*sin(y*.025));
    b.oval(locks,0,80,-16,93,60,106,0,0,18);
    if(male){
      const lift=beard?22:34;
      for(let j=-3;j<=3;j++)b.oval(j===-3?shade:locks,j*18,95-2*j,51,25,lift-j*1.7,55,-.72,-.27,10);
      for(let s of [-1,1])b.oval(shade,s*78,43,-5,16,51,68,-s*.11);
    }else{
      const length=bob?104:long?209:135;
      b.oval(locks,0,-length*.45,-69,106,length*.90,74,0,0,16);
      for(let j=-3;j<=3;j++){
        const w=Math.abs(j);
        b.oval(locks,27*j,-length*.40,-117+w*w*2.7,34,length*(.81+.039*sin(4*j)),30,.042*sin(j),-.075);
      }
      for(const s of [-1,1]){
        for(let j=0;j<4;j++){
          b.oval(j===0?shade:locks,s*(80+j*3),65-length*.84,-70+32*j,24,length*.97,34,
            -s*.06,.15-j*.05,10);
          b.oval(locks,s*(44+j*7)+4,90-2*j,48-j*11,32,64,44,s*.89,-.5,10);
        }
        if(long&&!paint){
          b.oval(hair,s*104,-149,35,38,196,38,s*.085,-.36,10);
          b.oval(0xf8e2b9,s*110,-255,105,24,112,25,-s*.14,-.27);
        }
      }
    }
    b.build(node);
  }
  // A low sun projects the moving rig onto the playing surface. Soft
  // capsules share one dynamic buffer and one draw, with no shadow maps.
  const beach=id==='volleyball';
  const casters=[],capacity=6*14;
  const xy=new T.Float32BufferAttribute(capacity*12,3);
  const uv=new T.Float32BufferAttribute(capacity*16,4);
  const ground=new T.BufferGeometry(),ix=[];
  ground.setAttribute('position',xy);ground.setAttribute('penumbra',uv);
  for(let i=0;i<capacity*4;i+=4)ix.push(i,i+1,i+2,i+2,i+1,i+3);
  ground.setIndex(ix);
  const cast=new T.Mesh(ground,new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`attribute vec4 penumbra;
      varying vec4 shape;
      void main(){
        shape=penumbra;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying vec4 shape;
      void main(){
        vec2 d=vec2(shape.x-clamp(shape.x,0.,shape.z),shape.y);
        float shadow=1.-smoothstep(.07,1.,dot(d,d));
        gl_FragColor=vec4(.065,.053,.134,shadow*shape.w);
      }`
  }));
  cast.frustumCulled=false;cast.renderOrder=-2;scene.add(cast);
  const sx=paint?.52:beach?-.86:.68,sz=paint?.89:beach?.69:1.03;
  const plane=paint?.016:.004;
  const p0=new T.Vector3(),p1=new T.Vector3(),p2=new T.Vector3();
  let cursor=0;
  function project(o,v,x=0,y=0,z=0){
    o.updateWorldMatrix(true,false);
    v.set(x,y,z).applyMatrix4(o.matrixWorld);
    v.x+=sx*v.y;v.z+=sz*v.y;
    return v;
  }
  function castPart(a,b,width,density){
    let dx=b.x-a.x,dz=b.z-a.z,len=hypot(dx,dz);
    if(len<.00001){dx=.00001;dz=0;len=.00001}
    const h=max(0,(a.y+b.y)*.5),r=width+.047*h,opacity=density*width/r;
    const x=dx*r/len,z=dz*r/len,i=cursor;
    // The upward face is wound clockwise in XZ.
    xy.setXYZ(i,a.x-x+z,plane,a.z-z-x);
    xy.setXYZ(i+1,a.x-x-z,plane,a.z-z+x);
    xy.setXYZ(i+2,b.x+x+z,plane,b.z+z-x);
    xy.setXYZ(i+3,b.x+x-z,plane,b.z+z+x);
    const extent=len/r;
    uv.setXYZW(i,-1,-1,extent,opacity);
    uv.setXYZW(i+1,-1,1,extent,opacity);
    uv.setXYZW(i+2,extent+1,-1,extent,opacity);
    uv.setXYZW(i+3,extent+1,1,extent,opacity);
    cursor+=4;
  }
  function castShadows(){
    cursor=0;
    for(const {root,body,head,limbs,legs} of casters){
      if(!root.visible)continue;
      if(legs){
        project(body,p0,0,0,-.54);project(body,p1,0,0,.45);
        castPart(p0,p1,.323,.4);
        project(head,p2,0,0,.06);castPart(p1,p2,.18,.29);
        for(const {joints} of legs){
          project(joints[0],p0);project(joints[3],p1);
          castPart(p0,p1,.076,.34);castPart(p1,p1,.088,.48);
        }
      }else{
        project(body,p0);project(body,p1,0,.49);
        castPart(p0,p1,.26,.32);
        project(head,p2);castPart(p1,p2,.153,.3);
        for(const {thigh,shin,shoe,upper,lower} of limbs){
          project(thigh,p0);project(shin,p1);project(shoe,p2);
          castPart(p0,p1,.123,.31);castPart(p1,p2,.083,.34);
          project(shoe,p0,0,-.078,.12);castPart(p2,p0,.093,.48);
          project(upper,p0);project(lower,p1);project(lower,p2,0,-.34);
          castPart(p0,p1,.078,.27);castPart(p1,p2,.064,.3);
        }
      }
    }
    ground.setDrawRange(0,cursor/4*6);xy.needsUpdate=uv.needsUpdate=true;
  }
  function jersey(parent,name,shoulder,waist,c){
    // Wrap one woven print around the chest and back. In the port the
    // fabric is neutral and gets its team dye from the roster's vertex tint.
    const patch=document.createElement('canvas'),g=patch.getContext('2d');
    patch.width=eco?256:512;patch.height=patch.width/2;
    g.scale(patch.width/512,patch.height/256);
    const {r,g:green,b}=new T.Color(c);
    const light=paint||.21*r+.72*green+.07*b>.24;
    const trim=light?'#152438':'#f9f4e5';
    const number=String(Object.keys(specs).indexOf(name)+2).padStart(2,'0');
    g.fillStyle=paint?'#fff':'#'+c.toString(16).padStart(6,'0');g.fillRect(0,0,512,256);
    for(let i=-260;i<512;i+=28){
      g.fillStyle='#00143312';g.beginPath();g.moveTo(i,0);g.lineTo(i+12,0);
      g.lineTo(i+268,256);g.lineTo(i+256,256);g.fill();
    }
    for(const x of [0,256,512]){
      g.fillStyle='#13203ad0';g.beginPath();g.moveTo(x-36,0);g.lineTo(x+36,0);
      g.lineTo(x+10,104);g.lineTo(x+21,256);g.lineTo(x-21,256);g.lineTo(x-10,104);g.fill();
      g.strokeStyle=trim;g.lineWidth=2;
      for(const side of [-1,1]){
        g.beginPath();g.moveTo(x+side*51,0);g.quadraticCurveTo(x,127,x+side*26,246);g.stroke();
      }
    }
    const shadow=g.createLinearGradient(0,0,0,256);
    for(const [p,col] of [[0,'#14192c88'],[.24,'#ffffff06'],[.62,'#14121c15'],[.91,'#141b322d'],[1,'#0712298f']])
      shadow.addColorStop(p,col);
    g.fillStyle=shadow;g.fillRect(0,0,512,256);
    g.fillStyle=trim;g.textAlign='center';
    g.font='900 24px sans-serif';g.fillText(name.toUpperCase(),384,61,117);
    g.font='900 94px sans-serif';g.fillText(number,384,149,116);
    g.font='900 30px sans-serif';g.fillText(number,93,87);
    g.font='bold 16px sans-serif';g.fillText('ИСКРА',128,136);
    g.fillRect(91,146,74,2);
    for(let y=178;y<250;y+=14){
      g.strokeStyle='#14203b2a';g.lineWidth=2.5;
      for(const x of [36,292]){
        g.beginPath();g.moveTo(x,y+6);g.quadraticCurveTo(x+42,y-6,x+73,y);g.stroke();
        g.beginPath();g.moveTo(x+184,y-4);g.quadraticCurveTo(x+157,y+13,x+121,y+4);g.stroke();
      }
    }
    if(!eco){
      g.fillStyle='#080f2716';
      for(let y=0;y<256;y+=3)for(let x=y%6;x<512;x+=6)g.fillRect(x,y,2,1);
    }
    const map=new T.CanvasTexture(patch);map.colorSpace='srgb';map.anisotropy=eco?1:4;
    const n=eco?20:32,xyz=[],uv=[],colors=[],indices=[];
    const rows=[[-21,158,104],[-2,waist+11,128],[50,waist+6,132],[67,waist+9,133],[84,waist+1,126],
      [121,waist+5,129],[145,waist-3,121],[174,waist-4,120],[234,waist+4,127,5],
      [305,shoulder-26,147,14],[385,shoulder-17,141,12],[465,shoulder+5,119],
      [507,shoulder+1,108],[540,150,91],[581,71,77]];
    rows.forEach(([y,w,d,z=0],j)=>{
      for(let i=0;i<=n;i++){
        const u=i/n,a=(u-.25)*2*PI,l=sin(a*5+.042*y),fold=y>20&&y<212;
        const k=fold?l*4+3*cos(a*9-.014*y):0;
        xyz.push(.001*(w+k)*sin(a),.001*(y+(fold?l*8:0)),.001*(z+(d+k)*cos(a)));
        uv.push(u,(y+21)/602);
        if(paint)colors.push(r,green,b);
        if(j&&i){
          const q=j*(n+1)+i;
          indices.push(q-n-2,q-n-1,q-1,q-n-1,q,q-1);
        }
      }
    });
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    if(paint)geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setIndex(indices);geo.computeVertexNormals();
    parent.add(new T.Mesh(geo,new T.MeshLambertMaterial({map,vertexColors:paint})));
  }
  function person(name,c){
    const [height,tone,hair,shade]=specs[name]||specs.Вера;
    const male=name==='Павел'||name==='Никита',bulk=name==='Павел';
    const root=group(scene),body=group(root),head=group(body,0,.745,0);
    root.name=name;body.scale.setScalar(height/1.82);
    face(head,name,c,tone,hair,shade,male);
    const b=part(),shoulder=bulk?212:male?201:178,waist=male?161:139;
    b.profile(graded(tone,(y,j)=>(y>626?.67:.84)+.11*sin(2.1*j)),
      [[542,70,77],[587,56,62],[615,male?51:46,58],[678,male?53:48,61]]);
    b.profile(ink,[[564,123,95],[582,92,91],[587,64,76]]);
    b.oval(ink,0,-13,0,189,129,130,0,0,14);
    b.stripe(slate,13,waist+22,140,51);
    b.stripe(ink,34,waist+22,142,24);
    b.oval(sole,78,401,138,33,38,19);
    b.oval(ink,78,410,156,22,6,6);
    b.oval(ink,78,395,156,6,20,6);
    jersey(body,name,shoulder,waist,c);
    for(const s of [-1,1]){
      b.oval(c,s*(shoulder-56),486,0,93,62,78,-s*.25,0,14);
    }
    b.build(body);
    // Shots start at the tip. Keep the marker level as shoulders twist,
    // and solve both arms towards the grips in the moving torso frame.
    const gear=paint?group(root):null;
    if(gear)gear.scale.copy(body.scale);
    const muzzle=paint?marker(gear,c,-.095,.42,.382):null;
    const limbs=[];
    casters.push({root,body,head,limbs});
    for(const s of [-1,1]){
      const thigh=group(body,s*.102),shin=group(thigh,0,-.426),shoe=group(shin,0,-.427);
      const upper=group(body,s*shoulder*.001,.51),lower=group(body);
      const a=part(),f=part(),t=part(),l=part(),boot=part(),k=bulk?1.09:male?.96:.84;
      const skinArm=graded(tone,(y,j)=>(y< -272?.84:y> -128?.79:.92)+.09*cos(j*1.04));
      const sleeve=graded(c,(y,j)=>.83+.10*cos(j*1.6+y*.048)+.11*s*sin(j*.52));
      t.profile(graded(ink,(y,j)=>y>0?.53:.86+.14*cos(j*1.14+y*.024)),[[-331,90,90],[-294,92,98],[-125,99,112],[-18,100,123],[43,86,88]]);
      t.stripe(c,-308,94,101,21);
      t.oval(c,s*95,-154,0,9,147,21);
      t.profile(paint?slate:tone,[[-466,14,20],[-450,55,59],[-408,64,68],[-281,83,81]]);
      l.profile(paint?ink:tone,[[-424,40,44],[-370,41,46],[-235,57,62,-8],
        [-142,68,75,-14],[-29,60,61],[22,57,57]]);
      l.oval(paint?c:tone,0,0,27,64,67,48);
      l.stripe(paint?slate:sole,-328,54,61,195);
      l.stripe(c,-244,56,63,17);
      boot.oval(ink,0,-69,50,68,25,142);
      boot.oval(sole,0,-54,56,69,34,141);
      boot.oval(sole,0,-20,8,64,76,88);
      boot.oval(c,0,-17,77,64,54,95,0,.31);
      for(let j=0;j<3;j++)boot.oval(sole,0,16-j*10,74+j*22,54,9,10);
      a.oval(sleeve,0,-24,0,k*72,68,84,0,0,12);
      a.profile(paint?sleeve:skinArm,[[-338,44*k,49],[-304,50*k,53],[-244,54*k,64],
        [-195,61*k,71,5],[-164,65*k,72,4],[-81,68*k,74],[-16,58*k,65]]);
      a.profile(sleeve,[[-125,74*k,82],[-88,75*k,86],[-60,76*k,87],[-23,72*k,84]]);
      a.stripe(ink,-119,74*k,84,17);
      a.stripe(sole,-104,75*k,85,5);
      t.stripe(sole,-287,95,102,6);
      f.profile(paint?ink:skinArm,[[-300,32*k,35],[-220,36*k,38],[-178,42*k,45],[-86,55*k,58],[-46,54*k,56],[11,49*k,50]]);
      f.oval(paint?slate:skinArm,0,0,0,k*54,55,54);
      f.stripe(paint?c:ink,-244,46*k,47,45);
      const hand=paint?ink:tone;
      f.oval(hand,0,-319,0,33,paint?62:55,47);
      f.oval(hand,s*4,-323,42,19,45,21,.14,.12);
      if(!paint)for(let j=0;j<4;j++)f.oval(hand,0,-368+3*j,-30+j*19,15,37,12,-.22*s,0,6);
      a.build(upper); f.build(lower);t.build(thigh);l.build(shin);boot.build(shoe);
      limbs.push({s,thigh,shin,shoe,upper,lower});
    }
    const unitRotation=body.quaternion.clone();
    const pole=new T.Vector3(),elbow=new T.Vector3(),reach=new T.Vector3(),unit=new T.Vector3(),down=new T.Vector3(0,-1,0);
    // Two-bone solve. Project the outside/back elbow preference onto the
    // plane perpendicular to the wrist. The hand stays on the grip in motion.
    function arm({s,upper,lower},x,y,z){
      reach.set(x,y,z).sub(upper.position);
      const length=min(.652,reach.length());
      reach.normalize();pole.set(s*.44,-.86,min(.045,1.4*(y-.52)));
      pole.addScaledVector(reach,-pole.dot(reach)).normalize();
      const mid=length*.5;
      elbow.copy(reach).multiplyScalar(mid).addScaledVector(pole,Math.sqrt(max(0,.326**2-mid**2)));
      upper.quaternion.setFromUnitVectors(down,unit.copy(elbow).normalize());
      lower.position.copy(upper.position).add(elbow);
      lower.quaternion.setFromUnitVectors(down,unit.copy(reach).multiplyScalar(length).sub(elbow).normalize());
    }
    const offset=name.charCodeAt(0)*.087;
    function pose({time=0,run=0,action='',amount=0}={}){
      const t=time*11.7+offset,bounce=cos(2*t);
      const airborne=min(1,max(0,root.position.y*5));
      const wipe=action==='wipe'?sin(PI*amount):0;
      const guard=action==='wipe'?.64+.36*wipe:action==='block'?(1-amount)*.8:action==='pass'?.82:
        paint&&(action==='aim'||action==='relay')?.64:0;
      const crouch=(1-airborne)*guard*(1-run*.7);
      const pelvis=.927-run*(.061-.024*bounce)-.083*crouch+.004*sin(time*3+offset)*(1-run);
      const focus=action==='aim'||action==='pass'||action==='hold';
      body.position.y=pelvis*body.scale.y;
      body.rotation.x=.145*crouch+.126*run+.47*wipe;
      body.rotation.z=.025*run*sin(t);
      body.rotation.y=.096*run*cos(t);
      if(gear){
        gear.position.y=(.929-run*(.059-.022*bounce))*gear.scale.y;
        unitRotation.copy(body.quaternion).conjugate();
      }
      head.rotation.set(.02*sin(time*2.7+offset)-(focus?.085:.14)*amount-body.rotation.x*.82,
        .09*sin(time*1.23+offset)*(1-amount),.017*sin(time*2.41));
      for(const limb of limbs){
        const {s,thigh,shin,shoe}=limb;
        // Resolve the stance in the ground frame. The planted shoe stays
        // flat even when the upper body leans into a pass or a sprint.
        const stride=s*sin(t),lift=max(0,s*cos(t)),advance=.337*stride*run+s*.074*crouch-airborne*.105;
        const spread=.105*crouch+.056*(1-run);
        const drop=pelvis-.094-run*(.20*lift+.046*stride**2)-airborne*(.064+.028*s);
        const bend=acos(min(1,hypot(drop,advance,spread)/.853));
        thigh.rotation.set(-atan2(advance,drop)-bend-body.rotation.x,0,s*atan2(spread,drop)-body.rotation.z,'ZXY');
        shin.rotation.x=2*bend;
        shoe.rotation.set(atan2(advance,drop)-bend+run*lift*.59+.29*airborne,s*.10,-s*atan2(spread,drop));
        const swing=run*stride;
        const ox=s*(shoulder*.001+.061),oy=-.087+run*(.258-.067*swing),oz=.119-.42*swing;
        let x=ox,y=oy,z=oz,w=amount;
        if(paint){
          const dy=(gear.position.y-body.position.y)/body.scale.y;
          reach.set(s<0?-.098:-.069,.349+dy,s<0?.38:.527).applyQuaternion(unitRotation);
          w=1;x=reach.x;y=reach.y;z=reach.z;
          // Reach down to the teammate's vest with the free hand.
          if(wipe&&s>0){
            x+=((.11+.12*cos(PI*amount))-x)*wipe;y-=(y+.21)*wipe;z+=(.4-z)*wipe;
          }
          if(action==='relay'&&s>0){
            // Keep the other hand on the marker. The flag staff is in
            // player space, so undo the torso lean and the player scale.
            reach.set(.38,1.25-body.position.y,.28).divideScalar(body.scale.y);
            reach.applyQuaternion(unitRotation);
            x+=(reach.x-x)*amount;y+=(reach.y-y)*amount;z+=(reach.z-z)*amount;
          }
        }
        if(action==='hold'){x=s*.102;y=.354;z=.413}
        if(action==='launch'){
          // Keep the palms on the ball as it passes above the forehead.
          w=1;x=s*.102;y=.354+.756*amount;z=.413-.175*amount;
        }
        if(action==='throw'){x=s*.102;y=1.11;z=.238}
        if(action==='pass'){x=s*.035;y=.306;z=.608}
        if(action==='block'){x=s*.23;y=1.152;z=.14}
        if(action==='smash'){
          if(s<0){x=-.25;y=1.145;z=.196}
          else{x=.51;y=.42;z=-.31}
        }
        if(action==='win'||action==='out'&&s>0){
          x=s*(.448+.07*sin(8*time));y=1.115;z=.11;
        }
        arm(limb,ox+(x-ox)*w,oy+(y-oy)*w,oz+(z-oz)*w);
      }
    }
    pose();
    return {root,pose,muzzle};
  }
  let visitor,mask,jacket,prepareGoat,restore;
  function goat(c){
    const root=group(scene),walker=visitor=kit.walker();
    walker.scale.setScalar(.54);walker.rotation.set(0,0,0);walker.position.set(0,0,0);root.add(walker);
    root.name='Искра';
    const {head,torso,eyes,bell,legs}=walker.userData;
    casters.push({root,body:torso,head,legs});
    // The shared visitor's animated coat does not use Three's static frustum
    // test. Enclose the whole rig, including the marker, in match-local space.
    const view=new T.Frustum(),vp=new T.Matrix4(),eye=new T.Vector3();
    const bounds={center:new T.Vector3(),radius:1.16};
    const front=[...eyes,bell],original=[walker,...front].map(o=>[o,o.visible]);
    const reduced=[];
    if(eco){
      // Keep every visible fibre. Only omit the far side of the muzzle when
      // looking straight at the back of the head, using the posed head frame.
      for(const m of head.children){
        const g=m.geometry;
        if(!g?.morphAttributes.position||m===walker.userData.beard)continue;
        const v=g.attributes.position,ix=g.index?.array,list=[];
        const hidden=i=>Math.abs(v.getX(i))<.126&&v.getZ(i)>.12&&v.getY(i)<.06&&v.getY(i)>-.25;
        for(let i=0;i<(ix?.length??v.count);i+=3){
          const a=ix?ix[i]:i,b=ix?ix[i+1]:i+1,c=ix?ix[i+2]:i+2;
          if(hidden(a)&&hidden(b)&&hidden(c))continue;
          list.push(a,b,c);
        }
        const full=g.index;
        g.setIndex(list);
        reduced.push({geo:g,full,low:g.index});
        g.setIndex(full);
      }
    }
    let wasRear=false;
    prepareGoat=camera=>{
      camera.updateMatrixWorld();
      vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      view.setFromProjectionMatrix(vp);
      root.localToWorld(bounds.center.set(0,.62,0));
      walker.visible=view.intersectsSphere(bounds);
      if(!walker.visible||!eco)return;
      head.worldToLocal(eye.copy(camera.position));
      const rear=eye.z< -3&&Math.abs(eye.x)<-.24*eye.z&&eye.y>=0&&eye.y<-.50*eye.z;
      if(rear===wasRear)return;
      wasRear=rear;
      for(const part of front)part.visible=!rear;
      for(const {geo,full,low} of reduced)geo.setIndex(rear?low:full);
    };
    restore=()=>{
      for(const [o,visible] of original)o.visible=visible;
      for(const {geo,full} of reduced)geo.setIndex(full);
    };
    let muzzle;
    if(paint){
      mask=group(head);jacket=group(torso);
      const face=part(),suit=part();
      goggles(face,c,true);face.build(mask);
      const saddle=(x,y,z)=>[x,58-z,y];
      suit.profile(c,[[-438,298,306],[-413,395,382],[-367,409,409],
        [-188,412,417],[128,404,411],[209,375,392],[248,302,325]],20,saddle);
      for(const z of [-371,127]){
        suit.profile(ink,[[z-31,411,416],[z+31,417,424]],20,saddle);
        suit.profile(sole,[[z-7,418,425],[z+7,419,425]],20,saddle);
      }
      suit.oval(ink,0,467,-132,44,21,124);
      suit.oval(ink,0,467,-22,141,21,39);
      // The marker is fixed to a visible side harness, not to the mouth.
      suit.oval(slate,-394,70,-58,88,125,227);
      suit.oval(c,-433,70,-58,63,92,177);
      suit.oval(ink,-489,82,255,48,54,403,.04,.06);
      suit.oval(slate,-510,84,451,58,65,191);
      suit.oval(c,-521,86,430,54,68,85);
      suit.build(jacket);
      const mount=group(jacket,-.537,.18,.254);mount.scale.setScalar(1/.54);
      muzzle=marker(mount,c,0,0,.19);
    }
    function pose({time=0,run=0,action='',amount=0}={}){
      kit.poseWalker(walker,time,run,skin||0);
      if(action==='aim')head.rotation.y*=1-.8*amount;
      if(action==='throw'||action==='smash'||action==='win')head.rotation.x-=.4*amount;
      if(action==='out')head.rotation.x+=.35*amount;
    }
    pose();
    return {root,pose,muzzle};
  }
  function dispose(){
    restore?.();
    mask?.removeFromParent();jacket?.removeFromParent();visitor?.removeFromParent();
  }
  return {person,goat,dispose,prepare(camera){prepareGoat?.(camera);castShadows()}};
};
