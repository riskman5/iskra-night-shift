/* The empty floor. Four door bits per bay, in clockwise order from north. */
window.iskraLiminal=(()=>{
  const {PI,sin,cos,hypot,min,max,abs,round,floor,atan2,exp}=Math;
  const N=161,count=N*N,start=(count-1)/2,step=[-N,1,N,-1],dx=[0,1,0,-1],dz=[-1,0,1,0];
  const size=5.4,half=size/2,speed=3.55;
  const cx=i=>(i%N-(N>>1))*size,cz=i=>(floor(i/N)-(N>>1))*size;
  const cell=(x,z)=>start+round(x/size)+N*round(z/size);
  const clamp=(n,lo,hi)=>max(lo,min(hi,n));
  function randomFrom(seed){
    return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  }
  function maze(seed){
    const random=randomFrom(seed),doors=new Uint8Array(count);
    const stack=new Int32Array(count),distance=new Uint16Array(count),next=new Uint8Array(count);
    const within=(i,d)=>d===0?i>=N:d===1?i%N!==N-1:d===2?i<count-N:i%N!==0;
    function join(i,d){
      doors[i]|=1<<d;
      doors[i+step[d]]|=1<<(d^2);
    }
    // A single northbound landing, then a depth-first maze with extra loops and open suites.
    let top=0;
    stack[0]=start;
    for(let i=0;i<4;i++){join(stack[top],0);stack[top+1]=stack[top]-N;top++}
    while(top>0){
      const i=stack[top];
      let choice=-1,options=0;
      for(let d=0;d<4;d++){
        if(within(i,d)&&!doors[i+step[d]]&&random()*++options<1)choice=d;
      }
      if(choice<0){top--;continue}
      join(i,choice);stack[++top]=i+step[choice];
    }
    for(let i=0;i<count;i++){
      if(i===start)continue;
      for(const d of [1,2])if(i+step[d]!==start&&within(i,d)&&random()<.147)join(i,d);
      if(!within(i,1)||!within(i,2)||random()>.063)continue;
      if(abs(cx(i))<=size&&abs(cz(i))<=size)continue;
      join(i,1);join(i,2);join(i+1,2);join(i+N,1);
    }
    function measure(from){
      distance.fill(65535);distance[from]=0;
      stack[0]=from;
      let end=1;
      for(let k=0;k<end;k++){
        const i=stack[k];
        for(let d=0;d<4;d++){
          const j=i+step[d];
          if(!(doors[i]&(1<<d))||distance[j]!==65535)continue;
          distance[j]=distance[i]+1;next[j]=d^2;stack[end++]=j;
        }
      }
      if(end!==count)throw Error('Disconnected floor');
    }
    // Choose by walkable distance, never by straight-line distance through walls.
    measure(start);
    let exit=-1,score=Infinity,wall=0;
    for(let i=0;i<count;i++){
      if(doors[i]===15)continue;
      const weight=abs(distance[i]-98)+random();
      if(weight<score){exit=i;score=weight}
    }
    wall=next[exit]^2;
    while(doors[exit]&(1<<wall))wall=(wall+1)%4;
    measure(exit);
    return {doors,distance,next,exit,wall};
  }
  // Sliding collision against partitions, including the ends of walls in the adjacent bay.
  function move(map,p,x,z){
    const r=.58,limit=half-r;
    function free(a,b){
      const i=cell(a,b),u=a-cx(i),v=b-cz(i),h=u>0?1:3,k=v>0?2:0;
      const side=abs(u)>limit,end=abs(v)>limit;
      if(side&&!(map.doors[i]&(1<<h))||end&&!(map.doors[i]&(1<<k)))return false;
      if(side&&end&&(!(map.doors[i+step[h]]&(1<<k))||!(map.doors[i+step[k]]&(1<<h))))return false;
      return true;
    }
    const parts=max(1,Math.ceil(hypot(x,z)/.16));
    for(let j=0;j<parts;j++){
      if(free(p.x+x/parts,p.z))p.x+=x/parts;
      if(free(p.x,p.z+z/parts))p.z+=z/parts;
    }
  }
  function art(T,w,h,paint){
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    paint(canvas.getContext('2d'),w,h);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    return map;
  }
  function surfaces(T){
    const random=randomFrom(1877);
    function grain(g,w,h,amount){
      const image=g.getImageData(0,0,w,h),a=image.data;
      for(let i=0;i<a.length;i+=4){
        const d=(random()-.5)*amount;
        a[i]+=d;a[i+1]+=d;a[i+2]+=d;
      }
      g.putImageData(image,0,0);
    }
    const wall=art(T,768,448,(g,w,h)=>{
      const gradient=g.createLinearGradient(0,0,0,h);
      for(const [p,c] of [[0,'#897361'],[.065,'#f1e4c4'],[.24,'#fff8df'],[.81,'#e1d2b1'],[1,'#866e50']])gradient.addColorStop(p,c);
      g.fillStyle=gradient;g.fillRect(0,0,w,h);
      for(let x=0;x<w;x+=48){
        g.fillStyle='#885c3115';g.fillRect(x,0,1,h);g.fillRect(x+4,0,1,h);
        g.strokeStyle='#81542a1d';g.lineWidth=1.2;
        for(let y=-10;y<h;y+=94){
          g.beginPath();g.moveTo(x+24,y);
          g.quadraticCurveTo(x+51,y+42,x+24,y+80);
          g.quadraticCurveTo(x-3,y+42,x+24,y);g.stroke();
          g.beginPath();g.ellipse(x+24,y+43,3.8,12,0,0,2*PI);g.stroke();
        }
      }
      const edge=g.createLinearGradient(0,0,w,0);
      for(const [p,c] of [[0,'#51280030'],[.17,'#51280001'],[.5,'#fffbd622'],[.83,'#51280001'],[1,'#51280030']])edge.addColorStop(p,c);
      g.fillStyle=edge;g.fillRect(0,0,w,h);
      for(let i=0;i<160;i++){
        g.fillStyle='#6b45130a';g.fillRect(random()*w,random()*h,.5+random(),random()*90);
      }
      g.fillStyle='#684e34';g.fillRect(0,h-2,w,2);
      grain(g,w,h,12);
    });
    const carpet=art(T,512,512,(g,w,h)=>{
      const glow=g.createRadialGradient(w/2,h/2,24,w/2,h/2,365);
      glow.addColorStop(0,'#fff8df');glow.addColorStop(.42,'#e7d5b6');glow.addColorStop(1,'#998266');
      g.fillStyle=glow;g.fillRect(0,0,w,h);
      for(let y=0;y<512;y+=64)for(let x=0;x<512;x+=64){
        g.fillStyle='#7545220a';g.fillRect(x,y,64,1);g.fillRect(x,y,1,64);
        for(let j=0;j<64;j+=3){
          g.fillStyle=j%2?'#512c180d':'#fff6b70f';
          if((x+y)%128)g.fillRect(x,y+j,64,1);else g.fillRect(x+j,y,1,64);
        }
      }
      for(let j=0;j<480;j++){
        g.fillStyle='#6a483113';
        g.beginPath();g.ellipse(random()*w,random()*h,random()*18,random()*8,random()*PI,0,2*PI);g.fill();
      }
      grain(g,w,h,62);
    });
    const tiles=art(T,512,512,(g,w,h)=>{
      const glow=g.createRadialGradient(256,256,12,256,256,348);
      glow.addColorStop(0,'#fffffd');glow.addColorStop(1,'#a99d87');
      g.fillStyle=glow;g.fillRect(0,0,w,h);
      for(let a=0;a<512;a+=64){
        g.fillStyle='#5e5346ab';g.fillRect(a,0,2,h);g.fillRect(0,a,w,2);
        g.fillStyle='#fff9ea7b';g.fillRect(a+2,0,1,h);g.fillRect(0,a+2,w,1);
      }
      for(let i=0;i<5200;i++){
        g.fillStyle='#241f1226';g.fillRect(random()*w,random()*h,random()*2,random()*2);
      }
      grain(g,w,h,14);
    });
    const halo=art(T,128,128,g=>{
      const glow=g.createRadialGradient(64,64,0,64,64,64);
      glow.addColorStop(0,'#fff9e186');glow.addColorStop(.39,'#fff3d934');glow.addColorStop(1,'#fff4c100');
      g.fillStyle=glow;g.fillRect(0,0,128,128);
    });
    const ao=art(T,8,128,g=>{
      const shadow=g.createLinearGradient(0,0,0,128);
      shadow.addColorStop(0,'#23170fb0');shadow.addColorStop(.19,'#41261566');shadow.addColorStop(1,'#54332600');
      g.fillStyle=shadow;g.fillRect(0,0,8,128);
    });
    const sign=art(T,384,100,g=>{
      g.fillStyle='#af2b1c';g.fillRect(0,0,384,100);
      g.fillStyle='#fff3c6';g.font='bold 72px Arial';g.textAlign='center';g.fillText('ВЫХОД',192,76);
    });
    return {wall,carpet,tiles,halo,ao,sign};
  }
  function environment(T,map,seed){
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(73,1,.028,40);
    scene.background=new T.Color(0xa38868);scene.fog=new T.Fog(0xaa8e68,7,24);
    const materials=surfaces(T),batches=[],obj=new T.Object3D(),color=new T.Color();
    const boxGeo=new T.BoxGeometry(),flat=new T.PlaneGeometry(),post=new T.CylinderGeometry(1,1,1,10);
    const light=new T.DirectionalLight(0xffebd0,1.66);
    light.position.set(-1.6,4,1.7);
    scene.add(light,new T.HemisphereLight(0xfff4e3,0xe7bd89,1.36));
    function batch(geometry,n,map,shaded=false,transparent=false){
      const params=map?{map}:{};
      if(transparent)Object.assign(params,{transparent:true,depthWrite:false});
      const mat=shaded?new T.MeshLambertMaterial(params):new T.MeshBasicMaterial(params);
      const mesh=new T.InstancedMesh(geometry,mat,n);
      mesh.frustumCulled=false;scene.add(mesh);mesh.count=0;batches.push(mesh);
      return (x,y,z,w,h,d,c,ry=0,rx=0,rz=0)=>{
        obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz,'YXZ');obj.scale.set(w,h,d);obj.updateMatrix();
        mesh.setMatrixAt(mesh.count,obj.matrix);mesh.setColorAt(mesh.count++,color.setHex(c));
      };
    }
    const wall=batch(boxGeo,600,materials.wall),ground=batch(flat,165,materials.carpet);
    const ceiling=batch(flat,165,materials.tiles),shade=batch(flat,580,materials.ao,false,true);
    const glare=batch(flat,185,materials.halo,false,true),basic=batch(boxGeo,1550);
    const box=batch(boxGeo,5200,null,true),rod=batch(post,570,null,true);
    const shadow=0x594534,coal=0x292635,wood=0x9e6643,metal=0x8e8380;
    const H=3.08;
    function furniture(x,z,axis,r,kind){
      const s=sin(axis),c=cos(axis);
      const part=(u,y,v,w,h,d,col,rz=0)=>box(x+c*u+s*v,y,z-s*u+c*v,w,h,d,col,axis,0,rz);
      // The room cuts through these objects. Both halves reappear either side of the partition.
      if(kind===0){
        part(.14,1.19,.02,1.68,.087,1.01,wood);
        for(const side of [-1,1]){
          part(.14+side*.71,.81,side*.389,.059,.76,.063,coal);
          part(.14+side*.67,1.07,side*.312,.433,.14,.296,wood);
          part(.14+side*.67,1.074,side*.468,.13,.021,.015,metal);
        }
        part(.1,1.28,.302,.385,.052,.223,0xbfb4a6);
        for(let i=0;i<7;i++)part(.1+i*.014,1.313+.022*i,.294,.311,.019,.201,i%3?0xffebcb:0xbd593f);
        part(-.33,1.408,-.308,.061,.41,.069,coal);part(-.33,1.66,-.28,.69,.403,.045,coal);
      }else if(kind===1){
        for(const d of [-1,1]){
          part(-.47*d,1.74,0,.61,1.52,.766,0x897566);
          for(let k=0;k<4;k++){
            const y=1.198+.364*k;
            part(-.47*d,y,d*.388,.548,.319,.028,0xb8a797);
            part(-.47*d,y,d*.412,.143,.05,.024,coal);
            part(-.47*d,y+.094,d*.414,.109,.041,.018,0xfff0d7);
          }
        }
      }else{
        const y=.39+1.6*r();
        part(.38,y,0,.095,1.58,.95,wood);
        for(const sign of [-1,1]){
          part(0,y+.61*sign,0,.716,.062,.77,wood);
          part(-.33,y+.61*sign,.317*sign,.065,.66,.058,wood);
          part(-.29,y+.61*sign,.317*sign,.062,.21,.057,coal);
        }
        part(-.12,y+.23,.156,.52,.279,.377,0x673c33);
      }
    }
    function invertedChair(x,z,a){
      const s=sin(a),c=cos(a);
      box(x,2.573,z,.609,.129,.563,0x674441,a);
      box(x-s*.237,2.32,z-c*.237,.584,.526,.103,0x674441,a,.14);
      rod(x,2.81,z,.042,.4,.042,metal);
      for(let j=0;j<5;j++){
        const yaw=a+j*2*PI/5;
        box(x+sin(yaw)*.17,2.98,z+cos(yaw)*.17,.029,.039,.368,coal,yaw);
        rod(x+sin(yaw)*.327,3.027,z+cos(yaw)*.327,.049,.048,.049,coal,yaw,PI/2);
      }
    }
    const door=new T.Group();
    function terminal(i,d,exit){
      const x=cx(i)+dx[d]*(half-.125),z=cz(i)+dz[d]*(half-.125),angle=-d*PI/2;
      const s=sin(angle),c=cos(angle);
      const frame=(u,y,v,w,h,t,col,on=false)=>(on?basic:box)(x+c*u+s*v,y,z-s*u+c*v,w,h,t,col,angle);
      frame(0,1.194,.01,1.79,2.388,.075,0x47372c);
      for(const sign of [-1,1]){
        frame(sign*.829,1.18,.076,.083,2.36,.137,exit?0xc65631:metal);
        if(!exit){
          frame(sign*.386,1.126,.065,.758,2.252,.045,0x9d8e82);
          frame(sign*.386,1.127,.091,.66,2.201,.014,0x82766c);
        }
      }
      frame(0,2.294,.112,1.574,.086,.102,exit?0xffc26e:metal,exit);
      if(exit){
        frame(0,1.125,.065,1.59,2.25,.04,0xfffcde,true);
        door.position.set(x-.765*c+.101*s,.02,z+.765*s+.101*c);
        door.rotation.y=angle;scene.add(door);
        function leaf(u,y,v,w,h,d,color,lit=false){
          const m=lit?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color});
          const part=new T.Mesh(boxGeo,m);part.scale.set(w,h,d);part.position.set(u,y,v);door.add(part);
        }
        leaf(.729,1.086,0,1.462,2.164,.064,0x9a361f);
        leaf(.73,1.56,.036,.476,.636,.042,0x451610);
        leaf(.73,1.56,.062,.395,.551,.015,0xffedb5,true);
        leaf(.73,.923,.074,1.23,.131,.105,0x472d28);
        leaf(.73,.923,.138,1.14,.067,.039,0xf5c684);
        leaf(.73,.167,.041,1.283,.251,.012,0xc58263);
        glare(x+s*1.04,.011,z+c*1.04,3.8,3.8,1,0xffc371,angle, -PI/2);
        const sign=new T.Mesh(flat,new T.MeshBasicMaterial({map:materials.sign}));
        sign.position.set(x+s*.11,2.598,z+c*.11);sign.rotation.y=angle;
        sign.scale.set(1.184,.307,1);scene.add(sign);
        const lit=new T.PointLight(0xffb653,5.6,4.7);
        lit.position.set(x+s*.74,1.7,z+c*.74);scene.add(lit);
      }else{
        frame(1.04,1.23,.04,.173,.331,.059,coal);
        frame(1.04,1.23,.078,.115,.019,.015,0xff6945,true);
        frame(0,2.56,.04,.442,.17,.035,coal);
        frame(0,2.56,.066,.235,.027,.02,0xff6247,true);
      }
    }
    terminal(start,2,false);terminal(map.exit,map.wall,true);
    const reserved=batches.map(o=>o.count);
    let previous=-1;
    function build(i){
      if(previous===i)return;
      previous=i;
      batches.forEach((o,j)=>o.count=reserved[j]);
      for(let v=-5;v<=5;v++)for(let u=-5;u<=5;u++){
        if(i%N+u<0||i%N+u>=N||floor(i/N)+v<0||floor(i/N)+v>=N)continue;
        const id=i+u+N*v,x=cx(id),z=cz(id),random=randomFrom(seed+Math.imul(id,163819));
        const marker=map.distance[id],zone=floor(marker/24)%4,lit=random()>.11||marker<2||abs(x)<1&&z<=0&&z>-24;
        const tint=zone===1?0xead8bd:zone===2?0xf8c282:zone===3?0xffde91:0xffe6bf;
        const rug=zone===1?0x90888c:zone===2?0xba855c:zone===3?0xbe995d:0x927966;
        ground(x,0,z,size+.003,size+.003,1,lit?rug:0x715946,0,-PI/2);
        ceiling(x,H,z,size+.003,size+.003,1,lit?0xefe2cd:0x89735d,0,PI/2);
        const dir=random()>.5?0:PI/2;
        box(x,H-.031,z,.72,.066,1.58,0xb6ac9c,dir);
        basic(x,H-.07,z,.645,.01,1.487,lit?0xfffaeb:0x746c66,dir);
        for(let j=-4;j<=4;j++)box(x+j*.15*sin(dir),H-.082,z+j*.15*cos(dir),.62,.02,.014,0xd1c4aa,dir);
        if(lit)glare(x,H-.094,z,1.6,2.75,1,0xfff1ce,dir,PI/2);
        if((random()<.071||id===start-N)&&id!==start&&id!==map.exit)
          invertedChair(x+1.28,z+.21,random()*PI);
        for(let d=0;d<4;d++){
          if(map.doors[id]&(1<<d))continue;
          if(d===2&&id<count-N||d===3&&id%N>0)continue;
          const a=-d*PI/2,xx=x+dx[d]*half,zz=z+dz[d]*half;
          wall(xx,H/2,zz,size+.16,H,.17,lit?tint:0xd9ae79,a);
          box(xx,.069,zz,size+.191,.138,.212,shadow,a);
          box(xx,H-.029,zz,size+.171,.058,.191,0xb19d7f,a);
          for(const s of [-1,1])shade(xx+dx[d]*s*.314,.001,zz+dz[d]*s*.314,size,.451,1,0xffffff,a+(s>0?PI:0),-PI/2);
          const opposite=id+step[d];
          if(id===map.exit||opposite===map.exit||id===start||opposite===start)continue;
          if(random()<.18||id===start-N&&d===1)furniture(xx,zz,a,random,floor(3*random()));
        }
      }
      for(const mesh of batches){
        mesh.instanceMatrix.needsUpdate=true;
        if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
      }
    }
    const stripe=new T.MeshBasicMaterial({color:0xff9b54});
    const route=new T.InstancedMesh(boxGeo,stripe,42);
    route.frustumCulled=false;scene.add(route);
    function thread(i,on){
      route.count=0;
      if(!on)return;
      for(let j=0;j<6;j++){
        const d=i===map.exit?map.wall:map.next[i],length=i===map.exit?half-.38:size;
        const x=cx(i),z=cz(i),angle=-d*PI/2;
        function line(dist,lateral,a,w,h){
          obj.position.set(x+dx[d]*dist+cos(angle)*lateral,.006,z+dz[d]*dist-sin(angle)*lateral);
          obj.rotation.set(0,a,0);obj.scale.set(w,.005,h);obj.updateMatrix();
          route.setMatrixAt(route.count++,obj.matrix);
        }
        line(length/2,0,angle,.036,length+.03);
        for(const s of [-1,1])line(length*.43,.089*s,angle+s*.68,.052,.319);
        if(i===map.exit)break;
        i+=step[d];
      }
      route.instanceMatrix.needsUpdate=true;
    }
    function dispose(){
      const all=new Set(Object.values(materials));
      scene.traverse(o=>{
        if(o.geometry)all.add(o.geometry);
        if(o.material)all.add(o.material);
        if(o.isInstancedMesh)all.add(o);
      });
      all.forEach(o=>o.dispose());
      scene.clear();
    }
    return {scene,camera,build,thread,dispose,door};
  }
  function hum(sound){
    let audio,gain;
    function unlock(){
      if(audio||!window.AudioContext||!(typeof sound==='function'?sound():sound))return;
      try{
        audio=new AudioContext();gain=audio.createGain();gain.gain.value=.015;gain.connect(audio.destination);
        for(const hz of [99.85,100.27,200.3]){
          const tone=audio.createOscillator();tone.frequency.value=hz;
          tone.connect(gain);tone.start();
        }
      }catch{}
    }
    function foot(){
      if(!audio||audio.state!=='running')return;
      const at=audio.currentTime,osc=audio.createOscillator(),level=audio.createGain();
      osc.frequency.setValueAtTime(131,at);osc.frequency.exponentialRampToValueAtTime(55,at+.09);
      level.gain.setValueAtTime(.034,at);level.gain.exponentialRampToValueAtTime(.0001,at+.135);
      osc.connect(level);level.connect(audio.destination);osc.start();osc.stop(at+.14);
    }
    return {unlock,foot,hide:()=>audio?.suspend().catch(()=>{}),show:()=>audio?.resume().catch(()=>{}),
            dispose:()=>audio?.close().catch(()=>{})};
  }
  function open({done,reduce=false,sound}){
    if(document.getElementById('liminal'))return;
    const T=window.iskraInteriorKit.T;
    const seed=Math.floor(Math.random()*4294967296),map=maze(seed);
    const touch=!!navigator.maxTouchPoints||matchMedia('(pointer:coarse)').matches;
    const view=environment(T,map,seed),{scene,camera}=view;
    const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
    const root=document.createElement('dialog'),canvas=renderer.domElement;
    root.id='liminal';root.setAttribute('aria-label','Пустой этаж');root.dataset.phase='walk';
    root.innerHTML=`<style>
#liminal[open]{
  --edge:max(17px,3vw,env(safe-area-inset-left),env(safe-area-inset-right));
  --top:max(10px,2.4vh,env(safe-area-inset-top));--foot:max(20px,4vh,env(safe-area-inset-bottom));
  position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;overflow:hidden;
  margin:0;padding:0;border:0;background:#352317;color:white;touch-action:none;user-select:none;
  font:500 clamp(15px,1.3vw,19px)/1.35 Onest,Arial,sans-serif;
  text-shadow:0 1px 3px #1c0c06,0 1px 7px #150705
}
#liminal [hidden]{display:none!important}
#liminal canvas{position:static;display:block;width:100%;height:100%;touch-action:none;cursor:grab}
#liminal canvas:active{cursor:grabbing}
#liminal:before,#liminal:after{content:"";position:absolute;inset:0;pointer-events:none}
#liminal:before{background:radial-gradient(ellipse at 50% 43%,transparent 38%,#2d110330 85%,#160d074d),
  linear-gradient(#1f100e82,transparent 23%,transparent 75%,#21151192)}
#liminal:after{background:#ffefd6;opacity:var(--fade,0)}
#liminal header,#liminal footer{position:absolute;left:var(--edge);right:var(--edge);display:flex;align-items:center;
  justify-content:space-between;pointer-events:none;gap:14px}
#liminal header{top:var(--top)}
#liminal footer{bottom:var(--foot);align-items:end}
#liminal p{font:inherit;margin:0;text-wrap:balance;max-width:37em}
#liminal button{pointer-events:auto;border:0;padding:0;background:none;color:white;margin:0;font:inherit;min-height:44px;
  min-width:44px;text-shadow:inherit;cursor:pointer;box-shadow:none;border-radius:0;touch-action:none}
#liminal button:focus-visible{outline:2px solid #fff9da;outline-offset:3px}
#liminal button:hover{color:#ffdc94;filter:none}
#liminal .lAbort{white-space:nowrap}
#liminal nav{margin-left:auto;display:flex;gap:1.55em}
#liminal .lPath[aria-pressed=true]{color:#ffe49d}
#liminal .lGuide{position:absolute;top:calc(var(--top) + 52px);left:50%;transform:translateX(-50%);
  text-align:center;pointer-events:none;font-variant-numeric:tabular-nums}
#liminal .lArrow{display:inline-block;width:25px;height:25px;background:#ffdd98;clip-path:polygon(50% 0,95% 90%,50% 68%,5% 90%)}
#liminal .lStick{position:absolute;width:118px;height:118px;border-radius:50%;border:1px solid #fffa;
  background:#190e0419;bottom:var(--foot);left:var(--edge);touch-action:none}
#liminal .lStick b{position:absolute;inset:31%;border-radius:50%;background:#fffaddb8;pointer-events:none}
#liminal .lExit{position:absolute;bottom:17%;left:50%;transform:translateX(-50%);white-space:nowrap;
  font-size:1.22em;font-weight:650;border-bottom:2px solid #fff3c9}
@media(max-width:700px){#liminal header p{font-size:14px}#liminal nav{flex-direction:column;align-items:end;gap:5px}}
@media(max-height:430px){#liminal .lGuide{top:var(--top)}#liminal header p{max-width:36vw}}
</style>
<header><p role="status">Лифт не отвечает. Найди освещённую дверь.</p>
<button class="lAbort">Прервать</button></header>
<div class="lGuide" hidden><span class="lArrow"></span><p></p></div>
<div class="lStick" hidden><b></b></div>
<footer><p></p><nav><button class="lTurn" hidden>К пути</button>
<button class="lPath" aria-pressed="false">Показать путь</button></nav></footer>
<button class="lExit" hidden>Выйти</button>`;
    const q=s=>root.querySelector(s),abort=q('.lAbort'),tip=q('header p'),help=q('footer p'),leave=q('.lExit');
    const guide=q('.lGuide'),pointer=q('.lArrow'),length=q('.lGuide p'),path=q('.lPath'),turn=q('.lTurn'),pad=q('.lStick');
    const events=new AbortController(),on=(el,name,fn)=>el.addEventListener(name,fn,{capture:true,signal:events.signal});
    const audio=hum(sound),held=new Set(),p={x:0,z:0};
    let frame,last=0,age=0,travel=0,closed=false,escaped=false,fade=0,where=-1,show=false;
    let yaw=0,pitch=0,look=null,stick=null,ax=0,ay=0,aligning=false,pace=0;
    pad.hidden=!touch;
    help.textContent=touch?'':'WASD · Идти     Мышь · Обзор';
    if(!touch){
      abort.textContent+=' · Esc';turn.textContent+=' · Пробел';path.textContent+=' · F';
      leave.textContent+=' · E';
    }
    function reset(){
      held.clear();look=stick=null;ax=ay=0;pad.firstChild.style.transform='';aligning=false;last=0;
    }
    function close(){
      if(closed)return;
      closed=true;events.abort();cancelAnimationFrame(frame);audio.dispose();view.dispose();
      renderer.dispose();renderer.forceContextLoss();root.close();root.remove();done(escaped);
    }
    function destination(){
      if(where===map.exit)return atan2(cx(where)+dx[map.wall]*half-p.x,p.z-cz(where)-dz[map.wall]*half);
      const d=map.next[where],j=where+step[d];
      return atan2(cx(j)-p.x,p.z-cz(j));
    }
    function update(){
      const exit=where===map.exit;
      root.dataset.phase=exit?'exit':'walk';
      path.setAttribute('aria-pressed',String(show));
      path.textContent=(show?'Скрыть путь':'Показать путь')+(touch?'':' · F');
      leave.hidden=!exit;path.hidden=exit;turn.hidden=guide.hidden=!show||exit;
      view.thread(where,show);
    }
    function toggle(){
      if(escaped||where===map.exit)return;
      show=!show;update();
      if(!show)aligning=false;
    }
    function orient(){
      if(!show||where===map.exit||escaped)return;
      if(reduce){yaw=destination();pitch=0}
      else aligning=true;
    }
    function exit(){
      if(where!==map.exit||escaped)return;
      escaped=true;root.dataset.phase='opening';leave.hidden=true;abort.hidden=true;
      reset();if(reduce)close();
    }
    function place(){
      const id=cell(p.x,p.z);
      if(where!==id){
        where=id;view.build(id);update();
        if(id===map.exit){
          if(reduce){yaw=destination();pitch=0}
          else aligning=true;
        }
      }
    }
    function advance(dt){
      if(escaped){
        fade=min(1,fade+dt*1.35);root.style.setProperty('--fade',fade*fade);
        view.door.rotation.y=-map.wall*PI/2-1.42*fade*(2-fade);
        if(fade>=1)close();
        return;
      }
      age+=dt;
      const key=(a,b)=>Number(held.has(a)||held.has(b));
      const rotate=key('ArrowRight')-key('ArrowLeft');
      if(rotate){yaw+=2.1*rotate*dt;aligning=false}
      if(aligning){
        const diff=destination()-yaw,t=atan2(sin(diff),cos(diff));
        yaw+=clamp(t,-5*dt,5*dt);pitch*=exp(-10*dt);
        if(abs(t)<.005)aligning=false;
      }
      const forward=key('KeyW','ArrowUp')-key('KeyS','ArrowDown')+ay;
      const right=key('KeyD')-key('KeyA')+ax,v=speed*dt/max(1,hypot(forward,right));
      const oldX=p.x,oldZ=p.z,oldStep=floor(travel/1.49);
      move(map,p,v*(forward*sin(yaw)+right*cos(yaw)),v*(right*sin(yaw)-forward*cos(yaw)));
      const d=hypot(oldX-p.x,oldZ-p.z);
      travel+=d;pace+=((d>.001?1:0)-pace)*(1-exp(-11*dt));
      if(floor(travel/1.49)>oldStep)audio.foot();
      place();
      const sway=reduce?0:pace;
      camera.position.set(p.x,1.39+.024*sway*sin(travel*4.2),p.z);
      camera.rotation.set(pitch,-yaw,sway*.009*sin(travel*2.1),'YXZ');
      if(show&&where!==map.exit){
        pointer.style.transform='rotate('+(destination()-yaw)+'rad)';
        const j=where+step[map.next[where]];
        const meters=round(hypot(p.x-cx(j),p.z-cz(j))+map.distance[j]*size);
        if(length.textContent!==meters+' м')length.textContent=meters+' м';
      }
      if(where===map.exit){tip.hidden=false;tip.textContent='Нашлась дверь!'}
      else if(age>6)tip.hidden=true;
      help.hidden=age>8||show;
    }
    function fit(){
      const w=root.clientWidth,h=root.clientHeight;if(!w||!h)return;
      renderer.setPixelRatio(min(devicePixelRatio,1.65,Math.sqrt(1760000/(w*h))));
      renderer.setSize(w,h,false);camera.aspect=w/h;
      camera.fov=clamp(74+19*(1-camera.aspect),65,87);
      camera.updateProjectionMatrix();
    }
    function loop(now){
      const dt=last?min(.085,(now-last)/1000):0;last=now;
      if(!document.hidden)advance(dt);
      if(closed)return;
      renderer.render(scene,camera);
      frame=requestAnimationFrame(loop);
    }
    on(window,'keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||e.code==='Tab')return;
      e.stopImmediatePropagation();audio.unlock();
      if(e.code==='Enter'&&e.target.tagName==='BUTTON')return;
      e.preventDefault();
      if(e.repeat||escaped)return;
      if(e.code==='Escape')close();
      else if(e.code==='KeyF')toggle();
      else if(e.code==='Space')orient();
      else if(e.code==='KeyE'||e.code==='Enter')exit();
      else held.add(e.code);
    });
    on(window,'keyup',e=>{e.stopImmediatePropagation();held.delete(e.code)});
    on(window,'blur',e=>{if(e.target===window)reset()});
    on(document,'visibilitychange',()=>{reset();if(document.hidden)audio.hide();else audio.show()});
    on(window,'resize',fit);
    on(root,'cancel',e=>{e.preventDefault();close()});
    on(root,'pointerdown',audio.unlock);
    on(abort,'click',close);on(path,'click',toggle);on(turn,'click',orient);on(leave,'click',exit);
    on(canvas,'pointerdown',e=>{
      if(look||escaped)return;
      canvas.setPointerCapture(e.pointerId);look={id:e.pointerId,x:e.clientX,y:e.clientY};aligning=false;
    });
    on(canvas,'pointermove',e=>{
      if(e.pointerId!==look?.id)return;
      yaw+=(e.clientX-look.x)*4.3/max(360,root.clientWidth);
      pitch=clamp(pitch-(e.clientY-look.y)*2.1/root.clientHeight,-1.1,1.1);
      look.x=e.clientX;look.y=e.clientY;
    });
    on(canvas,'lostpointercapture',e=>{if(e.pointerId===look?.id)look=null});
    function slide(e){
      if(e.pointerId!==stick)return;
      const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
      const d=max(38,hypot(x,y));
      ax=x/d;ay=-y/d;pad.firstChild.style.transform='translate('+38*ax+'px,'+-38*ay+'px)';
    }
    on(pad,'pointerdown',e=>{
      if(stick!==null||escaped)return;
      pad.setPointerCapture(e.pointerId);stick=e.pointerId;slide(e);
    });
    on(pad,'pointermove',slide);
    on(pad,'lostpointercapture',e=>{
      if(e.pointerId===stick){stick=null;ax=ay=0;pad.firstChild.style.transform=''}
    });
    on(canvas,'webglcontextlost',close);
    root.prepend(canvas);document.body.append(root);root.showModal();root.focus({preventScroll:true});
    fit();place();frame=requestAnimationFrame(loop);
  }
  return {open};
})();
