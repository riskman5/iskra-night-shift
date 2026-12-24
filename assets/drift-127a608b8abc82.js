// Distances in metres, headings clockwise from -Z. Both renderers use the same car and track.
(() => {
  const {sin,cos,hypot,atan2,PI,min,max,abs,exp,round,floor} = Math;
  const clamp=(n,lo,hi)=>max(lo,min(hi,n));
  const mix=(a,b,t)=>a+(b-a)*t;
  const turn=a=>atan2(sin(a),cos(a));
  const layouts=[
    {name:'Подкова',color:'#ffd448',goal:1000,gates:[40, 78, 155],points:[[-18,12],[-18,-9],[-17,-24],[-11,-35],[0,-39],[11,-35],[17,-24],[18,-9],[18,10],[17,25],[11,35],[0,39],[-11,35],[-17,25]]},
    {name:'Змейка',color:'#69dfff',goal:1800,gates:[48, 97, 170],points:[[-29,15],[-29,-8],[-29,-25],[-23,-37],[-10,-40],[0,-32],[4,-17],[20,-10],[29,2],[29,21],[23,35],[10,39],[-2,33],[-14,34],[-25,30]]},
    {name:'Шпильки',color:'#ff8065',goal:2700,gates:[54, 100, 188],points:[[-39,18],[-39,-8],[-39,-25],[-34,-35],[-23,-39],[-11,-35],[-5,-22],[5,-16],[16,-22],[28,-20],[37,-11],[39,4],[33,14],[18,19],[7,32],[-4,37],[-19,33],[-34,31]]}
  ];
  // The pit and the selected circuit share a WebGL canvas. Honour the
  // office's Eco preset on both sides of the hand-off and after rotation.
  function eco(){
    try{return localStorage.getItem('iskra.visual.1')==='0'}catch{return false}
  }
  function scale(w,h,limit,pixels){
    if(eco()){
      limit=.88;
      pixels=min(pixels,navigator.maxTouchPoints?650000:1380000);
    }
    return min(devicePixelRatio,limit,Math.sqrt(pixels/(w*h)));
  }
  function circuit(level){
    const layout=layouts[level],nodes=layout.points,path=[];
    let length=0,last;
    for(let i=0;i<nodes.length;i++){
      const [a,b,c,d]=[-1,0,1,2].map(n=>nodes[(i+n+nodes.length)%nodes.length]);
      for(let j=0;j<52;j++){
        const t=j/52;
        function component(k){
          return b[k]+.5*t*(c[k]-a[k]+t*(2*a[k]-5*b[k]+4*c[k]-d[k]+t*(3*b[k]-3*c[k]+d[k]-a[k])));
        }
        const x=component(0),z=component(1);
        if(last)length+=hypot(x-last.x,z-last.z);
        path.push(last={x,z,s:length});
      }
    }
    length+=hypot(last.x-path[0].x,last.z-path[0].z);
    path.push({...path[0],s:length});
    // Index the original spline by whole metre, then refine within that
    // metre. No resampling, so even a replay from an earlier build agrees.
    const byMetre=new Uint16Array(Math.ceil(length));
    for(let m=0,i=0;m<byMetre.length;m++){
      while(path[i+1].s<=m)i++;
      byMetre[m]=i;
    }
    function pos(s){
      s=(s%length+length)%length;
      let a=byMetre[floor(s)];
      while(path[a+1].s<=s)a++;
      const p=path[a],q=path[a+1],f=(s-p.s)/(q.s-p.s);
      return {x:mix(p.x,q.x,f),z:mix(p.z,q.z,f)};
    }
    function yaw(s){
      const a=pos(s-.75),b=pos(s+.75);
      return atan2(b.x-a.x,a.z-b.z);
    }
    function at(s,lane=0){
      const p=pos(s),a=yaw(s);
      return {x:p.x+lane*cos(a),z:p.z+lane*sin(a),a};
    }
    return {...layout,level,path,length,at,curve:s=>turn(yaw(s+4)-yaw(s-4))/8};
  }
  const burst=1.2;
  function race(track,school){
    return {track,school,finish:track.length*(school?1:2),time:0,s:0,speed:0,lane:-1.6,steer:0,
      slip:0,heading:0,impact:0,drifting:false,chain:0,score:0,rival:2,passSide:1,clean:true,charge:1,boost:0,
      nextGate:track.gates[0],crossed:0,hits:0,streak:0,bonus:0,gateUntil:0,launchUntil:0,missed:''};
  }
  const gateValue=streak=>50*min(streak,3);
  // Score at the crossing in the fixed physics step, never while rendering or seeking.
  function crossGate(car){
    const {track,drifting}=car;
    car.gateUntil=car.time+1.05;
    car.streak=drifting?car.streak+1:0;
    if(drifting){
      car.hits++;
      const points=gateValue(car.streak);
      car.score+=points;
      car.bonus+=points;
      if(!car.boost)car.charge=min(1,car.charge+.33);
    }
    const n=++car.crossed;
    car.nextGate=track.gates[n%track.gates.length]+floor(n/track.gates.length)*track.length;
  }
  function drive(car,dt,steering,brake,slow){
    const {track,school,s,speed,lane}=car;
    car.time+=dt;
    const curve=track.curve(s+speed*.22),bend=clamp(curve*17,-1,1);
    car.steer=mix(car.steer,steering,1-exp(-11*dt));
    const hold=brake&&speed>6;
    car.slip=mix(car.slip,hold?car.steer*.66:car.steer*.07,1-exp(-(hold?6:4.7)*dt));
    // The front axle steers first. The rear slides outward while the handbrake is held.
    const grip=hold?.67:1;
    const lock=hold?(school?1:1.22):1.04;
    car.heading+=dt*(car.steer*lock-curve*speed*(school?.88:.90)-lane*(school?.17:.108)-car.heading*3.1*grip);
    car.heading=clamp(car.heading,-.67,.67);
    car.lane+=speed*sin(car.heading)*dt;
    car.impact=max(0,car.impact-dt);
    const edge=5.75-.88*abs(sin(car.slip+car.heading));
    if(abs(car.lane)>edge){
      const sign=Math.sign(car.lane);
      if(!car.impact){car.speed*=.54;car.clean=false}
      car.impact=.72;
      car.lane=sign*(edge-.17);
      car.heading=-sign*.24;
      car.slip*=.45;
    }
    car.drifting=abs(car.slip)>.28&&speed>7&&!car.impact&&car.slip*bend>.075;
    if(car.drifting){
      car.chain+=dt;
      car.score+=speed*abs(car.slip)*12*(1+min(2,car.chain*.66))*dt;
      if(!car.boost)car.charge=min(1,car.charge+dt*abs(car.slip));
    }else if(!hold || car.impact || abs(bend)<.12)car.chain=0;
    const pace=school?14:19+track.level*.95;
    const loss=car.drifting?.5:abs(bend)*5.5+(hold?4:0);
    if(slow||car.impact)car.boost=0;
    // A good release gets the car up to speed sooner, without raising
    // the speed limit or spending (or stacking with) the nitro charge.
    const launch=car.time<car.launchUntil&&!slow&&!car.impact;
    const target=slow?5:max(7,pace-loss)+(car.boost?8.8:0);
    car.speed+=clamp((target-car.speed)*(car.boost?5:launch?3.2:1.9),-13,car.boost?24:launch?20:9.6)*dt;
    car.boost=max(0,car.boost-dt);
    car.s+=car.speed*cos(car.heading)*dt;
    if(car.s>=car.nextGate)crossGate(car);
    // Compare at the instant the player crosses, even in a photo finish.
    const fraction=car.s>=car.finish?(car.finish-s)/(car.s-s):1;
    if(car.trial){
      if(car.s>=car.finish){car.time-=dt*(1-fraction);car.s=car.finish}
      return;
    }
    car.rival=min(car.finish+11,car.rival+min(car.time*9.5,15.8+track.level*.96)*dt*fraction);
    if(abs(car.rival-car.s)>12)car.passSide=car.lane>1.3?-1:1;
  }
  // Record positions, never inputs or video. Replaying a slide cannot drive
  // the car a second time, update a record or award progress.
  function raceFilm(){
    const frames=[];
    let next=0,highlight=-1,peak=0,angle=0,hits=0,arch=0;
    function take(c,braking=false){
      if(c.time<next&&c.s<c.finish)return;
      next+=1/30;
      const {time,s,speed,lane,heading,slip,steer,impact,boost,rival,passSide,chain,drifting,score}=c;
      frames.push({time,s,speed,lane,heading,slip,steer,impact,boost,rival,passSide,chain,drifting,score,braking});
      c.traces=frames;c.tick=frames.length-1;
      // A streak gets a replay centred on the crossing. With no successful
      // gates, keep the original best drift / top speed selection.
      const gate=c.hits>hits;
      hits=c.hits;
      const quality=gate?500+c.streak*50:
        drifting?100+chain*5+speed*abs(slip)+(!c.school&&!c.trial?max(0,8-abs(s-rival)):0):speed;
      if(quality>highlight){
        highlight=quality;peak=time-(drifting&&!gate?min(chain*.44,.82):0);
        arch=gate?c.streak:0;
        angle=drifting?Math.sign(slip):0;
      }
    }
    function clip(car){
      const end=car.time,from=clamp(peak-1.6,0,max(0,end-3.6)),to=min(from+3.6,end);
      let cursor=0;
      return {from,to,peak,angle,arch,
        at(t){
          while(cursor>0&&frames[cursor].time>t)cursor--;
          while(cursor+1<frames.length&&frames[cursor+1].time<=t)cursor++;
          const a=frames[cursor],b=frames[cursor+1],f={...car,...a,tick:cursor};
          if(b){
            const k=clamp((t-a.time)/(b.time-a.time),0,1);
            for(const p of ['s','lane','heading','slip','steer','rival','speed','time','score'])
              f[p]=mix(a[p],b[p],k);
          }
          return f;
        }};
    }
    return {take,clip};
  }
  // Personal bests are independent of the story and the two-lap score table.
  // Sample the existing film at ~15 Hz, in ms, mm and milliradians.
  const lapKey=track=>'iskra.drift.ghost.v1.'+track.level;
  const sessionLaps=new Map(),knownLaps=new Map();
  const pendingScores=new Map();
  const seconds=(ms,digits=3)=>(ms/1000).toFixed(digits).replace('.',',')+' с';
  const lapTime=path=>path[path.length-1][0];
  function parseLap(raw,track){
    if(!raw||raw.length>80000)return;
    try{
      const path=JSON.parse(raw);
      if(!Array.isArray(path)||path.length<2||path.length>1500||
          path[0][0]!==0||path[0][1]!==0||lapTime(path)>90000||
          path[path.length-1][1]!==round(track.length*1000))return;
      for(let i=0;i<path.length;i++){
        const f=path[i],prev=path[i-1];
        if(!Array.isArray(f)||f.length!==5||!f.every(Number.isSafeInteger)||
            abs(f[2])>5800||abs(f[3])>680||abs(f[4])>670||
            (prev&&(f[0]<=prev[0]||f[1]<=prev[1])))return;
      }
      return path;
    }catch{}
  }
  function writeLap(key,path){
    const raw=JSON.stringify(path);
    try{localStorage.setItem(key,raw)}
    catch{sessionLaps.set(key,path);return false}
    sessionLaps.delete(key);
    knownLaps.set(key,{raw,path});
    return true;
  }
  function readLap(track){
    const key=lapKey(track),local=sessionLaps.get(key),known=knownLaps.get(key);
    let raw;
    // Keep the last confirmed ghost across starts and finishes. A failed
    // read is not a deletion, and only pending laps should be retried.
    try{raw=localStorage.getItem(key)}catch{return {path:local||known?.path,unread:true}}
    const path=known&&known.raw===raw?known.path:parseLap(raw,track);
    if(!path)knownLaps.delete(key);
    else if(path!==known?.path)knownLaps.set(key,{raw,path});
    if(!local)return {path};
    // Retry a failed write when the track opens again. Another tab may
    // already have saved a faster ghost while storage was unavailable.
    if(path&&lapTime(path)<=lapTime(local)){
      sessionLaps.delete(key);
      return {path};
    }
    writeLap(key,local);
    return {path:local};
  }
  function saveLap(car,unread){
    const key=lapKey(car.track),path=[];
    for(const f of car.traces){
      const t=round(f.time*1000),mm=round(f.s*1000),last=path[path.length-1];
      if(last&&t-last[0]<55){
        if(f.s<car.finish)continue;
        // A fractional finish can round to the previous time OR position.
        if(t===last[0]||mm===last[1])path.pop();
      }
      path.push([t,mm,round(f.lane*1000),round(f.heading*1000),round(f.slip*1000)]);
    }
    if(unread){sessionLaps.set(key,path);return false}
    return writeLap(key,path);
  }
  // Interpolate by time for the car, by distance for the live split.
  function sampleLap(path,value,axis){
    let lo=0,hi=path.length-1;
    while(hi-lo>1){
      const m=(hi+lo)>>1;
      if(path[m][axis]>value)hi=m;else lo=m;
    }
    const a=path[lo],b=path[hi],k=clamp((value-a[axis])/(b[axis]-a[axis]),0,1);
    if(axis===1)return mix(a[0],b[0],k);
    return {s:mix(a[1],b[1],k)/1000,lane:mix(a[2],b[2],k)/1000,
      heading:mix(a[3],b[3],k)/1000,slip:mix(a[4],b[4],k)/1000};
  }
  function shadowAt(car){
    if(!car.best||car.time*1000>=lapTime(car.best))return;
    const f=sampleLap(car.best,car.time*1000,0);
    // Fade as the cars overlap so the player always sees the road.
    f.fade=clamp((hypot((f.s-car.s)*.6,f.lane-car.lane)-.55)/1.45,0,1);
    return f;
  }
  function surface(w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;return c;
  }
  function marker(map,caption,aspect){
    const material=map(Math.round(192*aspect),192,(c,w,h)=>window.iskraWayfinding(c,w,h,caption));
    material.alphaTest=.45;
    return material;
  }
  function vehicleKit(T,scene,sharedPlates){
    const plates=sharedPlates||T.trafficPlates();
    const materials=new Map();
    function solid(color,lit=false){
      const key=color+(lit?'glow':'');
      if(!materials.has(key))materials.set(key,lit?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.48,metalness:.18}));
      return materials.get(key);
    }
    function mesh(root,geo,mat,x,y,z){
      const part=new T.Mesh(geo,typeof mat==='number'?solid(mat):mat);
      part.position.set(x,y,z);root.add(part);return part;
    }
    function box(root,x,y,z,w,h,d,m,r){
      return mesh(root,r?new T.RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z);
    }
    function map(w,h,draw,alpha=false){
      const c=surface(w,h);draw(c.getContext('2d'),w,h);
      const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
      // These maps are flat quads. Rendering the back and front separately
      // would submit twice as many draws for every flare, decal and smoke puff.
      return new T.MeshBasicMaterial({map:texture,transparent:alpha,depthWrite:!alpha,side:T.DoubleSide,forceSinglePass:true});
    }
    function sign(text,bg='#172132',ink='#fff',size=100){
      return map(512,128,(c,w,h)=>{
        c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=ink;
        c.font='900 '+size+'px Arial';c.textAlign='center';c.textBaseline='middle';
        c.fillText(text,w/2,h/2+4,w-38);
      });
    }
    function panel(root,x,y,z,w,h,ang,m,flat=false){
      const a=mesh(root,new T.PlaneGeometry(w,h),m,x,y,z);
      a.rotation.set(flat?-PI/2:0,ang,0,'YXZ');
      return a;
    }
    function halo(color){
      return map(128,128,c=>{
        const g=c.createRadialGradient(64,64,0,64,64,64);
        g.addColorStop(0,color);g.addColorStop(.45,color.slice(0,7)+'44');g.addColorStop(1,color.slice(0,7)+'00');
        c.fillStyle=g;c.fillRect(0,0,128,128);
      },true);
    }
    // The airport cars and our two GTs share HT's paint / glass / lamp attributes.
    // Reflect the garage ceiling in world space, so light strips travel over the
    // body as the car (or the player walking around it) turns.
    function finish(shell,glass=false){
      const material=new T.ShaderMaterial({
        uniforms:{coat:{value:new T.Color(shell)},labels:{value:plates},brake:{value:0},
          mist:{value:scene.fog.color},startFog:{value:scene.fog.near},endFog:{value:scene.fog.far}},
        transparent:glass,depthWrite:!glass,side:T.DoubleSide,
        defines:glass?{WINDSCREEN:1}:{},
        vertexShader:`
          attribute vec3 paintColor;
          attribute float matId;
          uniform vec3 coat;
          varying vec3 base,side,point,local;
          varying vec2 stamp;
          flat varying float code;
          void main(){
            mat4 m=modelMatrix;
            vec3 tint=coat;
            #ifdef USE_INSTANCING
              m*=instanceMatrix;
            #endif
            #ifdef USE_INSTANCING_COLOR
              tint=instanceColor;
            #endif
            vec4 p=m*vec4(position,1.);
            point=p.xyz;side=mat3(m)*normal;local=position;
            code=matId;
            #ifdef USE_INSTANCING
              base=matId==1.?paintColor*tint:paintColor;
              float number=mod(floor(93.*m[3].x+37.*m[3].z),32.);
              stamp=(vec2(mod(number,4.),7.-floor(number*.25))+uv)*vec2(.25,.125);
            #else
              // The two race cars use solid white vertex tint and separate number plates.
              base=matId==1.?tint:vec3(1.);
              stamp=vec2(0.);
            #endif
            gl_Position=projectionMatrix*viewMatrix*p;
          }`,
        fragmentShader:`
          uniform sampler2D labels;
          uniform float brake,startFog,endFog;
          uniform vec3 mist;
          varying vec3 base,side,point,local;
          varying vec2 stamp;
          flat varying float code;
          void main(){
            vec3 V=normalize(cameraPosition-point),N=normalize(side);
            if(dot(V,N)<0.)N=-N;
            vec3 R=reflect(-V,N);
            float fres=pow(1.-clamp(dot(N,V),0.,1.),3.);
            float H=.5+.5*N.y;
            float lamp=max(0.,dot(N,normalize(vec3(-.48,.78,.42))));
            vec3 light=mix(vec3(.104,.105,.13),vec3(.69,.76,.98),H)+vec3(.61,.48,.36)*lamp;
            vec3 env=mix(vec3(.024,.031,.053),vec3(.29,.41,.69),smoothstep(-.4,.31,R.y));
            float horizon=exp(-abs(R.y-.19)*22.);
            float stripe=exp(-abs(R.y-.44)*58.);
            float rim=pow(max(0.,dot(R,normalize(vec3(.64,.36,-.66)))),40.);
            vec2 ceiling=point.xz+R.xz*(4.4-point.y)/max(.24,R.y);
            vec2 d=abs(fract(ceiling/vec2(8.,6.)+vec2(0.,.5))-.5);
            float tube=exp(-abs(d.y-.027)*79.)*(1.-smoothstep(.2,.34,d.x))*smoothstep(.12,.54,R.y);
            float pool=pow(.5+.5*sin(16.*R.x+8.*R.z+point.z*.54),18.)*smoothstep(.1,.45,R.y);
            env+=vec3(.77,.88,1.)*(stripe*.82+rim*2.7+tube*3.4+pool*.84);
            env+=vec3(1.,.73,.46)*(.72*horizon+.74*pow(max(0.,dot(R,normalize(vec3(-.54,.56,.52)))),34.));
            vec3 c=base*light+env*(.01+.047*fres);
            float alpha=1.;
            if(code==1.){
              float press=local.y-.036*local.z;
              c=base*light*(.57+.53*H)+env*(.088+.38*fres);
              c*=1.-.24*exp(-abs(press-.446)*14.)*abs(N.x)-.24*exp(-abs(local.y-.58)*28.)*abs(N.z);
              c+=vec3(.066,.081,.13)*exp(-abs(press-.628)*32.)*abs(N.x);
              c+=vec3(.16,.18,.21)*exp(-abs(press-.914)*76.)*abs(N.x);
            }else if(code==2.){
              c=vec3(.004,.012,.024)+env*(.158+.37*fres)+vec3(.08,.13,.21)*pow(.5+.5*sin(point.z*.64+7.*R.x+12.*R.z),15.);
              c*=.64+.36*smoothstep(.88,1.51,local.y);
              c+=vec3(.016,.01,.009)*smoothstep(.459,.5,abs(fract(local.y*23.)-.5))*max(0.,N.z);
              #ifdef WINDSCREEN
                alpha=.38+.55*fres;
              #endif
            }else if(code==3.)c=vec3(1.05,.006,.003)+brake*vec3(.7,.19,.09);
            else if(code==4.)c=vec3(.86,1.24,1.67);
            else if(code==5.)c=texture2D(labels,stamp).rgb*.91;
            else if(code==6.)c=vec3(.119,.001,.005)+brake*vec3(1.1,.053,.028);
            else if(code==7.)c=vec3(.53,.004,.008)+brake*vec3(.85,.08,.04);
            else if(code==9.)c=vec3(.177,.196,.23)*light+env*(.51+.31*fres);
            else if(code==10.)c=vec3(.006,.009,.016)*light+env*(.029+.11*fres);
            else if(code==11.)c=vec3(.009,.011,.016)*light+vec3(.021)*fres;
            else if(code==12.)c=vec3(.15,.021,.027)*light+env*(.047+.12*fres);
            else if(code==13.)c=vec3(1.3,.142,.037)+brake*vec3(.42,.17,.1);
            else if(code==14.)c=vec3(.004,.006,.011)+env*(.087+.17*fres);
            else if(code==15.)c=vec3(.45,.024,.004)*light;
            else if(code==16.)c=vec3(.02,.031,.044)*light+env*(.19+.23*fres);
            else if(code==17.)c=vec3(.002,.003,.006);
            c*=mix(.48,1.,smoothstep(.0,.48,point.y));
            c=mix(c,mist,smoothstep(startFog,endFog,length(cameraPosition-point)));
            gl_FragColor=vec4(c,alpha);
            #include <colorspace_fragment>
          }`
      });
      // Shared plates outlive a race or a single deck. Standalone cars
      // hand the texture to the usual scene disposal pass.
      if(!sharedPlates)material.map=plates;
      return material;
    }
    const traffic=[[],[],[],[]];
    function park(x,z,yaw,paint,style){
      traffic[style].push({x,z,yaw,paint});
    }
    function parked(cull=false){
      const mat=finish(0xffffff),obj=new T.Object3D(),batches=[];
      traffic.forEach((items,style)=>{
        if(!items.length)return;
        const [car,spill]=T.trafficCar(style);
        spill.dispose();
        // The traffic model has wheel-well masks extending 61 mm past the tyres.
        const vertices=car.attributes.position;
        for(let i=0;i<vertices.count;i++)if(vertices.getY(i)<0)vertices.setY(i,0);
        const cars=new T.InstancedMesh(car,mat,items.length);
        // Each batch spans the whole lap. Cache world-space bounds per car,
        // keeping a single draw per style even when just a few are in frame.
        if(cull)car.computeBoundingSphere();
        items.forEach((item,i)=>{
          const {x,z,yaw,paint}=item;
          obj.position.set(x,0,z);obj.rotation.y=yaw;obj.updateMatrix();
          item.color=new T.Color(paint);
          cars.setMatrixAt(i,obj.matrix);cars.setColorAt(i,item.color);
          if(cull){
            item.matrix=obj.matrix.clone();
            item.bounds=car.boundingSphere.clone().applyMatrix4(obj.matrix);
          }
        });
        scene.add(cars);
        if(cull){
          cars.frustumCulled=false;
          batches.push({cars,items,slots:items.slice()});
        }
      });
      return frustum=>{
        for(const {cars,items,slots} of batches){
          let count=0,dirty=false;
          for(const item of items)if(frustum.intersectsSphere(item.bounds)){
            if(slots[count]!==item){
              slots[count]=item;dirty=true;
              cars.setMatrixAt(count,item.matrix);cars.setColorAt(count,item.color);
            }
            count++;
          }
          cars.visible=count>0;cars.count=count;
          if(dirty)cars.instanceMatrix.needsUpdate=cars.instanceColor.needsUpdate=true;
        }
      };
    }
    // Parametric patches with shared normals inside one surface, sharp seams
    // between panels. One draw each for the body, glazing and spinning wheels.
    const paint=1,glass=2,red=3,white=4,darkRed=6,steel=9,carbon=10,tyre=11,
          leather=12,laser=13,black=14,caliper=15,gunmetal=16,hole=17;
    function panels(){
      const coords=[],id=[],faces=[];
      function patch(code,n,m,point){
        const start=id.length;
        for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
          coords.push(...point(i/n,j/m,i,j));id.push(code);
          if(!i||!j)continue;
          const a=start+j*(n+1)+i;
          faces.push(a-n-2,a-n-1,a,a-n-2,a,a-1);
        }
      }
      function cushion(code,x,y,z,w,h,d,r,rot=0){
        const g=new T.RoundedBoxGeometry(w,h,d,1,r);
        g.rotateX(rot).translate(x,y,z);
        const pos=g.attributes.position;
        for(let i=0;i<pos.count;i++){
          faces.push(id.length);id.push(code);coords.push(pos.getX(i),pos.getY(i),pos.getZ(i));
        }
        g.dispose();
      }
      function build(mat){
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.Float32BufferAttribute(coords,3));
        g.setAttribute('matId',new T.Float32BufferAttribute(id,1));
        g.setIndex(faces);g.computeVertexNormals();
        return new T.Mesh(g,mat);
      }
      return {patch,cushion,build};
    }
    // At Eco resolution even in the garage the circular rims are only
    // tens of pixels wide. Keep the spokes, tyre grooves and body seams.
    const rimSteps=eco()?28:48,archSteps=rimSteps===28?24:34;
    function alloy(mat,other){
      const {patch,build}=panels();
      function ring(code,rows,n=rimSteps){
        patch(code,n,rows.length-1,(u,v,i,j)=>{
          const [x,r]=rows[j],a=2*PI*u;
          return [x,r*cos(a),r*sin(a)];
        });
      }
      ring(tyre,[[-.156,.22],[-.161,.37],[-.152,.408],[-.128,.424],[-.107,.427],[-.05,.427],[-.04,.419],[-.03,.427],[.045,.427],[.055,.419],[.065,.427],[.122,.426],[.148,.415],[.164,.387],[.168,.348],[.156,.3]]);
      ring(carbon,[[.163,.375],[.168,.37],[.167,.362]]);
      ring(steel,[[.16,.33],[.169,.328],[.167,.316],[.104,.31]]);
      ring(carbon,[[.16,.315],[.084,.3],[.077,0]]);
      ring(gunmetal,[[.091,.251],[.104,.251],[.104,.09]]);
      ring(steel,[[.102,.241],[.105,.243],[.105,.237]]);
      for(let k=0;k<32;k++){
        const a=k*PI/16;
        patch(hole,1,1,(u,v)=>[.106,(.198+.017*u)*cos(a+.05*v),(.198+.017*u)*sin(a+.05*v)]);
      }
      const spokes=other?6:5;
      for(let k=0;k<spokes;k++){
        const a=2*PI*k/spokes;
        for(const s of [-1,1]){
          patch(steel,5,4,(u,v,i,j)=>{
            const r=.045+.277*u,b=a+s*(.134+.13*u)+(v-.5)*(.088+.224*(1-u))+.073*sin(PI*u);
            return [.126+.033*u+.019*sin(PI*v),r*cos(b),r*sin(b)];
          });
        }
        patch(steel,5,1,(u,v)=>[.184,(.049+.008*cos(2*PI*u)*v)*cos(a)+.008*sin(2*PI*u)*v*sin(a),
                              (.049+.008*cos(2*PI*u)*v)*sin(a)-.008*sin(2*PI*u)*v*cos(a)]);
      }
      ring(steel,[[.131,.071],[.171,.072],[.178,.064],[.178,.043]],24);
      ring(carbon,[[.179,.063],[.179,0]],24);
      ring(paint,[[.183,.03],[.183,0]],20);
      return build(mat);
    }
    function coupe(other){
      const root=new T.Group(),body=new T.Group(),wheels=[];
      scene.add(root);root.add(body);
      const shell=other?0x1352f8:0xffae05,mat=finish(shell);
      const {patch,cushion,build}=panels(),panes=panels();
      const alloyWheel=alloy(mat,other),axles=[-1.4,1.46];
      const jaw=panels();
      jaw.patch(caliper,9,2,(u,v)=>[.116,(.16+.115*v)*cos(-1.1+.84*u),(.16+.115*v)*sin(-1.1+.84*u)]);
      const fixedBrake=jaw.build(mat);
      const wave=(x,w)=>exp(-((x/w)**2));
      const smooth=x=>clamp(x,0,1)**2*(3-2*clamp(x,0,1));
      const arch=z=>min(abs(z-axles[0]),abs(z-axles[1]));
      const fender=z=>wave(arch(z),.66);
      function width(z){
        return 1.035+.119*fender(z)-.154*smooth((abs(z)-1.9)/.38)+.036*sin(z*1.1);
      }
      const top=z=>.982+.066*sin(z*.94)+.024*fender(z)-.174*smooth((-z-1.68)/.62)+.037*smooth((z-1.7)/.54);
      const shoulder=z=>top(z)+.055+.102*fender(z)-.049*smooth((abs(z)-1.92)/.38);
      function bottom(z){
        const d=arch(z);
        return d<.472?.427+Math.sqrt(.472*.472-d*d):.23+.197*(1-smooth((d-.472)/.071));
      }
      function flank(z,t){
        const inset=1-.92*wave(arch(z),.66);
        return width(z)+.017*sin(t*PI)-inset*(.019*wave(t-.38,.154)+.039*wave(t,.17))-.042*wave(t-1,.107);
      }
      const atSide=(s,z,t)=>[s*flank(z,t),mix(bottom(z),shoulder(z),t),z];
      const sideAtY=(s,z,y,d=.004)=>[s*(d+flank(z,(y-bottom(z))/(shoulder(z)-bottom(z)))),y,z];
      function lid(z,x){
        const f=abs(x)/flank(z,1);
        return top(z)+(shoulder(z)-top(z))*smooth((f-.52)/.48)+.018*wave(f-.63,.084);
      }
      const tread=halo('#000105f8');
      // Close contact along the sills keeps the car planted in low replay views.
      panel(root,0,.03,0,3.54,6.42,0,map(128,256,(c,w,h)=>{
        c.fillStyle='#020512e8';c.filter='blur(8px)';c.fillRect(26,41,76,174);
      },true),true);
      panel(root,0,.032,0,4.52,7.91,0,tread,true);
      panel(root,0,.036,0,3.98,6.43,0,tread,true);
      cushion(hole,0,.291,0,1.76,.18,4.19,.08);
      for(const s of [-1,1]){
        for(const z of axles){
          const wheel=alloyWheel.clone(),hub=new T.Group();
          hub.position.set(s*.963,.427,z);hub.scale.x=s;hub.add(fixedBrake.clone(),wheel);
          wheels.push(wheel);root.add(hub);
          panel(root,s*.99,.044,z,1.24,1.67,0,tread,true);
          patch(hole,42,1,(u,v)=>{
            const a=-.28+u*(PI+.56);
            return [s*(1.072-.33*v),.427+.457*sin(a),z+.457*cos(a)];
          });
          patch(carbon,44,2,(u,v)=>{
            const r=.461+.022*v,a=PI*u,b=z+r*cos(a);
            return [s*(flank(b,0)+.004),.427+r*sin(a),b];
          });
          patch(hole,30,1,(u,v)=>[s*.748,Math.max(.21,.427+.49*sin(2*PI*u)*v),z+.49*cos(2*PI*u)*v]);
        }
        // The entire lower body follows the cut-out for each wheel.
        const stations=[-2.28,-2.25,-2.19,-2.12,-2.02];
        for(const z of axles){
          stations.push(z-.55,z-.519,z-.49);
          for(let j=0;j<=archSteps;j++)stations.push(z-.472*cos(PI*j/archSteps));
          stations.push(z+.49,z+.519,z+.55);
          if(z<0)for(let k=-8;k<=8;k++)stations.push(k*.094);
        }
        stations.push(2.07,2.14,2.21,2.26,2.28);
        patch(paint,stations.length-1,15,(u,v,i)=>atSide(s,stations[i],v));
        patch(carbon,stations.length-1,2,(u,v,i)=>{
          const z=stations[i];
          return [s*(flank(z,0)-.157*v),bottom(z)-.013*sin(PI*v),z];
        });
        patch(paint,stations.length-1,7,(u,v,i)=>{
          const z=stations[i],x=s*mix(flank(z,1),.824,v);
          return [x,lid(z,x),z];
        });
        patch(black,34,2,(u,v)=>sideAtY(s,mix(-.83,.87,u),.267+.035*u+.066*v,.05));
        patch(paint,34,1,(u,v)=>sideAtY(s,mix(-.83,.87,u),.265+.035*u+.015*v,.056));
        patch(black,28,2,(u,v)=>sideAtY(s,mix(-.76,.78,u),.377+.096*u+.028*v,.009));
        // Flush door seams, handle and a flared air inlet in the rear haunch.
        for(const k of [-1,1]){
          patch(black,16,1,(u,v)=>{
            const z=k*(.739+.096*sin(u*1.75))+.011*v;
            return sideAtY(s,z,mix(.37,shoulder(z),u),.008);
          });
        }
        patch(black,12,1,(u,v)=>sideAtY(s,mix(-.738,.738,u),.364+.011*v));
        patch(black,12,1,(u,v)=>sideAtY(s,.35+.276*u,.825+.014*u+.049*v,.01));
        patch(steel,12,1,(u,v)=>sideAtY(s,.367+.239*u,.847+.014*u+.023*v,.015));
        patch(carbon,18,3,(u,v)=>sideAtY(s,.58+.19*u+.08*v,.477+.081*u+.22*v*(.1+.9*u),.015));
        for(const k of [0,1,2])patch(black,10,1,(u,v)=>sideAtY(s,-.79+.076*k+.073*u+.036*v,.606+.153*u,.009));
        // Framed glass, extending from the high cowl to the swept A-pillars.
        patch(carbon,21,3,(u,v)=>{
          const z=-1.071+2.01*u,x=s*(.807+.042*v);
          return [x,lid(z,x)+.018*sin(v*PI),z];
        });
        patch(carbon,21,1,(u,v)=>{
          const z=-1.071+2.01*u;
          return [s*.812,mix(.534,lid(z,.812)+.002,v),z];
        });
        cushion(carbon,s*.934,1.117,-.691,.301,.056,.117,.026);
        cushion(black,s*1.106,1.157,-.694,.317,.147,.186,.073);
        cushion(paint,s*1.106,1.192,-.712,.326,.105,.177,.048);
        cushion(steel,s*1.11,1.149,-.599,.241,.077,.022,.021);
        cushion(white,s*1.166,1.16,-.792,.158,.017,.022,.008);
      }
      for(const [a,b] of [[-2.28,-1.035],[.862,2.28]]){
        patch(paint,28,32,(u,v)=>{
          const x=(u-.5)*1.648,z=mix(a,b,v);
          return [x,lid(z,x),z];
        });
        // Paired satin rally stripes with pinstripes.
        for(const s of [-1,1])for(const [x0,x1] of [[.021,.17],[.193,.209]]){
          patch(carbon,4,26,(u,v)=>{
            const x=s*mix(x0,x1,u),z=mix(a,b,v);
            return [x,lid(z,x)+.005,z];
          });
        }
      }
      for(const s of [-1,1]){
        for(let i=0;i<5;i++){
          patch(carbon,8,2,(u,v)=>{
            const z=-1.53+.066*i+.037*v-.049*u,x=s*(.336+u*.247);
            return [x,lid(z,x)+.008,z];
          });
        }
      }
      const plate=map(512,128,(c,w,h)=>{
        c.fillStyle='#f7f6ec';c.fillRect(0,0,w,h);
        c.fillStyle='#161c28';c.font='900 93px Arial';c.textAlign='center';
        c.fillText(other?'НИКИТА':'ИСКРА',w*.45,96,374);
        c.fillRect(429,0,4,h);c.font='bold 34px Arial';c.fillText('77',473,56);
        c.fillStyle='#345ccb';c.fillRect(447,78,50,12);c.fillStyle='#d32637';c.fillRect(447,90,50,12);
        c.fillStyle='#626574';c.beginPath();c.arc(19,63,8,0,2*PI);c.fill();
      });
      for(const end of [-1,1]){
        const z=2.28*end;
        const face=(x,y,d=0)=>[x,y,z+end*(.068*(1-smooth((abs(x)-.27)/.57))*sin((y-.23)*PI/(top(z)-.23))+d)];
        patch(paint,36,13,(u,v)=>{
          const x=(u*2-1)*flank(z,v);
          return face(x,mix(.23,lid(z,x),v));
        });
        patch(carbon,24,1,(u,v)=>[mix(-.962,.962,u),.202+.079*v,z+end*(.081-.04*v-.088*(u*2-1)**6)]);
        patch(carbon,24,1,(u,v)=>[mix(-.962,.962,u),.202,z+end*(.081-.23*v-.088*(u*2-1)**6)]);
        if(end===1){
          // Recessed full-width rear lamp with twin scarlet blades and a light core.
          const tail=(s,p,y,d)=>{
            if(p<.827)return face(p*s,y,d);
            if(p<.992){
              const a=(p-.827)/.165*PI*.5;
              return [mix(.827*s,sideAtY(s,z,y,d)[0],sin(a)),y,z+d*cos(a)];
            }
            return sideAtY(s,z-(p-.992),y+.32*(p-.992),d);
          };
          patch(darkRed,28,2,(u,v)=>face(mix(-.786,.786,u),.808+.047*v,.024));
          patch(red,26,1,(u,v)=>face(mix(-.778,.778,u),.829+.013*v,.03));
          patch(black,22,1,(u,v)=>face(mix(-.81,.81,u),.256+.189*v,.022));
          patch(steel,22,1,(u,v)=>face(mix(-.817,.817,u),.436+.013*v,.031));
          for(let i=-3;i<=3;i++)cushion(carbon,.128*i,.304,2.334,.022,.184,.146,.008);
          for(const s of [-1,1]){
            patch(black,56,4,(u,v)=>tail(s,u*1.235,.708+.055*u+.207*v-.027*v*u,.013));
            for(const row of [0,1]){
              const line=(u,v)=>.743+.099*row+.049*u+v*(.028+.013*u);
              patch(red,52,2,(u,v)=>tail(s,.214+.994*u,line(u,v),.027));
              patch(laser,52,1,(u,v)=>tail(s,.23+.976*u,line(u,.41+.32*v),.031));
            }
            patch(carbon,30,1,(u,v)=>face(s*u*.796,.988+.026*u+.016*v,.008));
            for(let j=0;j<7;j++)patch(red,1,1,(u,v)=>face(s*(.498+j*.051+u*.026+v*.021),.813+.041*v,.052));
            patch(carbon,14,2,(u,v)=>face(s*(.602+.23*u-.031*v),.484+.147*v+.016*u,.023));
            for(let k=0;k<3;k++)patch(gunmetal,9,1,(u,v)=>face(s*(.598+.192*u-.007*k),.546+.029*k+.008*v+.018*u,.03));
            patch(red,14,1,(u,v)=>face(s*(.614+.19*u),.516+.017*v,.035));
            for(const x of [.592,.773]){
              patch(steel,22,3,(u,v)=>[s*x+(.085-.024*v)*cos(u*2*PI),.335+(.085-.024*v)*sin(u*2*PI),2.366+.027*sin(v*PI)]);
              patch(hole,22,1,(u,v)=>[s*x+.062*cos(u*2*PI)*v,.335+.062*sin(u*2*PI)*v,2.369]);
            }
          }
        }else{
          patch(black,26,4,(u,v)=>face((u*2-1)*(.533-.092*v),.303+.289*v,.017));
          for(let k=0;k<6;k++)patch(gunmetal,12,1,(u,v)=>face((u*2-1)*(.519-.018*k),.311+.05*k+.012*v,.029));
          for(const s of [-1,1]){
            patch(carbon,12,3,(u,v)=>face(s*(.57+.239*u-.05*v),.321+.167*v,.017));
            const lamp=(u,y,d)=>{
              const x=.437+.756*u;
              if(x<.795)return face(s*x,y,d);
              if(x<.934){
                const a=(x-.795)*PI/.278;
                return [mix(.795*s,sideAtY(s,z,y,d)[0],sin(a)),y,z-d*cos(a)];
              }
              return sideAtY(s,z+(x-.934),y+.38*(x-.934),d);
            };
            patch(black,38,5,(u,v)=>lamp(u,.521+.094*u+v*(.159-.044*u),.017));
            for(const k of [.551,.611]){
              patch(white,34,2,(u,v)=>lamp(.049+.919*u,k+.096*u+.028*v,.028));
            }
            for(const x of [.61,.764])cushion(white,s*x,.641,-2.347,.059,.046,.023,.013);
            for(let k=0;k<4;k++)patch(gunmetal,10,1,(u,v)=>face(s*(.595-.012*k+.176*u),.345+.037*k+.01*v,.031));
          }
        }
        const py=end>0?.555:.468;
        cushion(black,0,py,2.375*end,.646,.182,.037,.014);
        panel(body,0,py,2.397*end,.597,.147,end>0?0:PI,plate);
      }
      // A low aerofoil with raised tips clears the view of Iskra at chase-camera height.
      const blade=(x,t)=>[x,1.255+.039*t+.046*x**4+(other?.079:0),1.893+.266*t+.07*x*x];
      patch(carbon,32,8,(u,v)=>blade(mix(-1.073,1.073,u),v));
      patch(black,32,1,(u,v)=>{
        const [x,y,z]=blade(mix(-1.073,1.073,u),1);
        return [x,y-.036*v,z];
      });
      const backlit=halo('#ff281da4'),spill=halo('#ff190e9e'),beam=halo('#d5efffbb');
      for(const s of [-1,1]){
        cushion(carbon,s*.652,other?1.208:1.168,2.029,.056,other?.34:.24,.142,.019,.26);
        cushion(paint,s*1.061,other?1.408:1.329,2.122,.049,.142,.397,.021,-.11);
        patch(steel,16,1,(u,v)=>blade(s*(.081+.943*u),.909+.053*v));
        panel(body,s*.655,.813,2.391,1.24,.57,0,backlit);
        panel(root,s*.716,.052,2.442,1.47,3.54,0,spill,true);
        panel(root,s*.65,.042,-5.24,4.47,10,s*.11,beam,true);
      }
      panel(body,0,1.086,1.433,.597,.144,0,sign('Т-БАНК','#121926','#ffdb49'),true);
      cushion(steel,0,.846,2.355,.129,.026,.022,.006);
      cushion(steel,0,.806,2.354,.036,.087,.023,.005);
      cushion(carbon,0,.676,-2.327,.11,.08,.019,.009);
      cushion(steel,0,.696,-2.34,.073,.014,.011,.003);
      cushion(steel,0,.673,-2.34,.022,.043,.012,.003);
      // One-piece curved windscreen with painted A-pillars and a dark gasket.
      const screen=(x,t)=>[x*(.865-.093*t),.947+.596*t-.045*x*x,-1.082+.66*t+.158*x*x-.047*sin(t*PI)];
      panes.patch(glass,28,9,(u,t)=>screen(u*2-1,t));
      for(const y of [0,.935])patch(black,24,2,(u,t)=>screen(u*2-1,y+.067*t));
      for(const s of [-1,1]){
        patch(black,3,14,(u,t)=>screen(s*(.934+.087*u),t));
        patch(paint,3,14,(u,t)=>{
          const [x,y,z]=screen(s*(.958+.073*u),t);
          return [x+s*.009,y,z-.013];
        });
      }
      cushion(carbon,0,.782,-.899,1.633,.391,.493,.099);
      cushion(gunmetal,0,.932,-.761,1.497,.062,.27,.031);
      cushion(carbon,-.412,1.014,-.746,.471,.262,.312,.107);
      cushion(black,-.412,1.095,-.566,.096,.112,.326,.043,.55);
      cushion(gunmetal,0,1.039,-.671,.253,.137,.04,.021);
      cushion(black,0,1.039,-.641,.225,.109,.024,.016);
      cushion(carbon,0,.71,.136,.208,.47,1.46,.061);
      cushion(carbon,0,.748,.841,1.65,.611,.157,.056);
      for(const s of [-1,1]){
        const x=s*.417;
        cushion(carbon,x,.78,.111,.561,.204,.715,.088);
        cushion(black,x,1.021,.596,.526,.668,.172,.074,.204);
        cushion(leather,x,1.049,.521,.38,.536,.119,.052,.204);
        cushion(black,x,1.345,.659,.357,.257,.153,.063,.149);
        cushion(leather,x,1.341,.594,.213,.147,.05,.024,.149);
        cushion(steel,x,1.343,.571,.091,.022,.008,.003);
        patch(gunmetal,24,8,(u,v)=>{
          const a=PI*u,b=2*PI*v;
          return [x+(.259+.038*cos(b))*cos(a),1.063+(.338+.038*cos(b))*sin(a),.842+.038*sin(b)];
        });
        for(const k of [-1,1])cushion(carbon,x+.21*k,1.017,.428,.079,.436,.191,.036,.204);
      }
      if(other){
        const roof=(x,t)=>[x*(.778+.024*t),1.55+.089*sin(PI*t)-.059*x*x,-.438+1.21*t+.159*x*x];
        patch(paint,26,20,(u,t)=>roof(u*2-1,t));
        patch(glass,30,7,(u,t)=>{
          const x=u*2-1;
          return [x*(.796+t*.07),1.551-.485*t-.06*x*x,.77+.734*t+.154*x*x*(1-2*t)];
        });
        for(const s of [-1,1]){
          const windowLine=(u,v)=>[s*(.892-.097*v+.032*sin(PI*u)+.013*sin(PI*v)),.974+u*.068+v*(.516-.071*u+.073*sin(PI*u)),mix(-.903+.636*v,1.314-.391*v,u)];
          patch(glass,23,10,windowLine);
          patch(black,3,11,(u,v)=>{
            const [x,y,z]=windowLine(.704+.039*u,v);
            return [x+.009*s,y,z];
          });
          patch(gunmetal,24,2,(u,v)=>windowLine(u,.09+.041*v));
          patch(paint,6,12,(u,v)=>[s*(.804-.031*v+.066*sin(PI*u/2)),1.035+.463*v+.063*u,mix(.863+u*.57,.748+.177*u,v)]);
        }
      }else{
        const rim=mesh(body,new T.TorusGeometry(.164,.019,8,36),0x11151c,-.416,1.188,-.435);
        rim.rotation.x=-.44;
        cushion(gunmetal,-.416,1.188,-.435,.311,.043,.033,.014);
        cushion(black,-.416,1.179,-.427,.126,.101,.078,.031);
        cushion(paint,-.416,1.18,-.385,.045,.045,.008,.003);
      }
      const windows=finish(shell,true);
      body.add(build(mat),panes.build(windows));
      // These cars already have their paint and geometry on the GPU in
      // the parking garage. Only the fog parameters change between scenes.
      function moveTo(next){
        next.add(root);
        for(const {uniforms} of [mat,windows]){
          uniforms.mist.value=next.fog.color;
          uniforms.startFog.value=next.fog.near;
          uniforms.endFog.value=next.fog.far;
        }
      }
      return {root,body,wheels,brake:mat.uniforms.brake,moveTo};
    }
    return {solid,mesh,box,map,panel,halo,coupe,park,parked};
  }
  function stage3D(canvas,kit,skin,calm,garage){
    const T=kit.T,renderer=garage?.renderer||new T.WebGLRenderer({canvas,antialias:true,alpha:false});
    const camera=new T.PerspectiveCamera(60,1,.08,128);
    const runner=garage?.hero||kit.walker(),racers=garage?.racers;
    const plates=racers?.plates||T.trafficPlates();
    const passenger=garage?.passenger||new T.Group();
    if(!garage)passenger.add(runner);
    let scene,road,player,ghost,prints,smoke,trailIndex=0,previous,paint,exhaust,portrait;
    const strip=new T.Object3D(),frustum=new T.Frustum(),projection=new T.Matrix4();
    // In the car the individual fur fibres project to less than a pixel.
    // Draw the coloured undercoat, retaining the articulated driver and scarf.
    const fibres=[],fur=runner.userData.beard?.material;
    if(fur)runner.traverse(part=>{
      if(part.visible && part.material===fur)fibres.push(part);
    });
    // The blue GT is idle in solo trials. Borrow only its solid geometry
    // during the draw, leaving all garage materials and decals untouched.
    let filterTraffic,hologram;
    const parts=[];
    function projectShadow(fade){
      if(!hologram){
        ghost.root.traverse(obj=>{
          if(obj.isMesh)parts.push({obj,material:obj.material,visible:obj.visible});
        });
        hologram=new T.ShaderMaterial({
          transparent:true,depthWrite:false,uniforms:{fade:{value:0}},
          vertexShader:`
            varying float edge,height;
            void main(){
              vec4 p=modelViewMatrix*vec4(position,1.);
              edge=1.-abs(dot(normalize(normalMatrix*normal),normalize(p.xyz)));
              height=(modelMatrix*vec4(position,1.)).y;
              gl_Position=projectionMatrix*p;
            }`,
          fragmentShader:`
            uniform float fade;
            varying float edge,height;
            void main(){
              float rim=smoothstep(.35,1.,edge);
              float band=.5+.5*cos(34.*height);
              vec3 cyan=mix(vec3(.018,.33,.68),vec3(.4,1.,1.),rim);
              gl_FragColor=vec4(cyan,fade*(.19+.39*rim+.09*band));
              #include <colorspace_fragment>
            }`
        });
      }
      hologram.uniforms.fade.value=fade;
      for(const {obj,material} of parts){
        if(material.uniforms?.coat)obj.material=hologram;
        else obj.visible=false;
      }
    }
    function release(changingTrack=false){
      if(!scene)return;
      passenger.removeFromParent();
      // Keep both GTs (and their GPU buffers) between track selections.
      // On exit, loaned cars go back to the garage. Dispose our own pair
      // with the final track. The jets always belong to the outgoing track.
      if(exhaust)scene.add(exhaust);
      if(changingTrack){
        player.root.removeFromParent();
        ghost.root.removeFromParent();
      }else if(racers)racers.restore();
      const resources=new Set();
      scene.traverse(obj=>{
        if(obj.isInstancedMesh)obj.dispose();
        if(obj.geometry)resources.add(obj.geometry);
        if(obj.material){resources.add(obj.material);if(obj.material.map)resources.add(obj.material.map)}
      });
      resources.forEach(o=>o.dispose());
      exhaust=scene=null;
    }
    function build(track){
      release(true);
      road=track;scene=new T.Scene();scene.background=new T.Color(0x101c33);
      const {solid,box,map,panel,halo,coupe,park,parked}=vehicleKit(T,scene,plates);
      scene.fog=new T.Fog(0x182b46,17,68);
      scene.add(new T.HemisphereLight(0xfff6e8,0x8097cb,1.58));
      const key=new T.DirectionalLight(0xd8efff,2.38);key.position.set(6,11,-7);scene.add(key);
      const rim=new T.DirectionalLight(0xffe6bc,1.43);rim.position.set(-5,3,7);scene.add(rim);
      const lamp=new T.PointLight(0xffdda9,24,12);scene.add(lamp);
      paint=lamp;
      const accent=parseInt(track.color.slice(1),16);
      // Sample the centreline only once per station. The rubber trails,
      // lane edges and light spilling from both rails share its normal.
      const pavementPath=track.path.map(p=>{
        const angle=track.at(p.s).a;
        return {...p,nx:cos(angle),nz:sin(angle)};
      });
      // The floor bakes tyre wear, parking bays and reflected light into one texture.
      // Budget the road separately from the drawing buffer. The full-size
      // texture alone cost over 16 MiB with mipmaps on the Eco hairpins.
      // The apron hides the lower wall seam at grazing camera angles.
      const hw=[34,45,55][track.level],hd=56,span=2*(hw+1),depth=2*(hd+1);
      const density=eco()?12:16;
      const pavement=map(span*density,depth*density,(c,w,h)=>{
        let seed=127;
        const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
        // Tile only the asphalt grain. Rails, wear, skid marks and reflected
        // lights still follow the full resolution curve on every track.
        const grain=surface(32*density,32*density),g=grain.getContext('2d');
        g.fillStyle='#31394b';g.fillRect(0,0,grain.width,grain.height);
        for(let i=0;i<14*density*density;i++){
          g.fillStyle=rand()<.5?'#bac5dd19':'#050f201e';
          g.fillRect(rand()*grain.width,rand()*grain.height,rand()*3+1,rand()*3+1);
        }
        c.translate(w/2,h/2);
        c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(-w/2,-h/2,w,h);
        c.scale(density,density);
        c.strokeStyle='#11182c70';c.lineWidth=.043;
        for(let i=-64;i<=64;i+=8){c.strokeRect(i,-64,8,128);c.strokeRect(-64,i,128,8)}
        function stroke(offset,color,width){
          c.beginPath();
          for(const p of pavementPath){
            const shift=typeof offset==='number'?offset:offset(p.s);
            c.lineTo(p.x+p.nx*shift,p.z+p.nz*shift);
          }
          c.closePath();c.lineWidth=width;c.strokeStyle=color;c.stroke();
        }
        stroke(0,'#0c10216d',14.3);
        for(const k of [-1,1]){
          stroke(7.29*k,'#080e218a',1.45);
          // Worn, alternating kerb blocks and their recessed joint. Bake
          // them into the track atlas, including the tighter hairpins.
          stroke(6.04*k,'#111726cb',.68);
          stroke(6.04*k,track.color+'9e',.56);
          c.setLineDash([1.18,1.18]);
          stroke(6.04*k,'#f4f6f7c2',.56);
          c.setLineDash([]);
          stroke(6.25*k,'#10162d50',.12);
          stroke(5.81*k,'#ffffff80',.08);
          stroke(6.43*k,track.color,.16);
          for(let i=0;i<7;i++){
            stroke(s=>k*(.8+sin(s*.14+i*.79)*1.46+i*.24),'#060c1c50',.095+.18*rand());
          }
        }
        function pool(x,z,r,d,col){
          const g=c.createRadialGradient(0,0,0,0,0,1);
          g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
          c.save();c.translate(x,z);c.scale(r,d);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
        }
        for(let s=0;s<track.length;s+=4){
          const p=track.at(s);
          c.save();c.translate(p.x,p.z);c.rotate(p.a);
          c.fillStyle='#f9f8ed9c';
          for(const side of [-1,1])c.fillRect(side*7.5,0,side*5.7,.1);
          // Weak pools beyond the racing line still reveal the parked cars.
          if(s%8===0){
            pool(0,0,9,5.1,'#b7d5ff52');
            for(const side of [-1,1]){
              pool(side*10,0,4.2,6,'#5478c956');
              pool(side*6.86,0,1.12,8.5,track.color+'70');
            }
            c.fillStyle='#ffffffaa';c.beginPath();c.moveTo(0,-.8);c.lineTo(.9,.33);c.lineTo(0,.01);c.lineTo(-.9,.33);c.fill();
          }
          c.restore();
        }
        // Elongated, broken reflections baked into the existing map.
        const fixtures=round(track.length/4.6);
        for(let j=0;j<fixtures;j+=2){
          const p=track.at(track.length*j/fixtures);
          c.save();c.translate(p.x,p.z);c.rotate(p.a);
          pool(.4,0,4.4,1.28,'#b3d6ff3c');
          for(let i=0;i<56;i++){
            const offset=(rand()-.5)*(rand()+.32);
            c.fillStyle=i%2?'#e7f8ff20':'#d7f0ff16';
            c.fillRect(rand()*4-2,offset,rand()*.84+.08,.06+rand()*.062);
          }
          for(const side of [-1,1]){
            pool(side*4.85,0,1.3,4.8,'#5eafff39');
            c.fillStyle='#e6edfe37';c.fillRect(side*4.85,-.75,.066,1.5);
          }
          c.restore();
        }
        for(const s of track.gates){
          const p=track.at(s);
          c.save();c.translate(p.x,p.z);c.rotate(p.a);
          pool(0,0,9.3,5,'#00e7d63c');
          for(const side of [-1,1]){
            pool(side*6.42,0,3.8,5.8,'#04facf9a');
            pool(side*6.38,0,1.24,2.1,'#28ffecbf');
          }
          c.fillStyle='#46ffdfd4';c.fillRect(-7,-.09,14,.18);
          for(let j=0;j<160;j++){
            c.fillStyle=j%2?'#adfff632':'#15e1e428';
            c.fillRect(rand()*13.3-6.8,(rand()-.5)*rand()*3,.23+rand()*.55,.08);
          }
          for(let i=-4;i<=4;i++){
            c.fillStyle='#7dffebde';c.beginPath();c.moveTo(i*1.35,.24);
            c.lineTo(i*1.35+.59,.68);c.lineTo(i*1.35,.48);c.lineTo(i*1.35-.59,.68);c.fill();
          }
          c.restore();
        }
        const start=track.at(0);c.translate(start.x,start.z);c.rotate(start.a);
        // Match the two garage bays. The recessed light strips and paint
        // scuffs share the road atlas and stay in place in the replay.
        for(const side of [-1,1]){
          c.save();c.scale(side,1);
          pool(5.24,0,1.95,10,track.color+'55');
          c.fillStyle='#111927cf';c.fillRect(3.76,-5.5,1.9,11);
          c.fillStyle=track.color;c.fillRect(3.76,-5.5,.09,11);c.fillRect(5.57,-5.5,.09,11);
          for(const end of [-1,1])for(let i=0;i<3;i++){
            const z=end*3.85+i*.54-.54;
            c.beginPath();c.moveTo(3.94,z);c.lineTo(4.71,z-.34);c.lineTo(5.48,z);
            c.lineTo(5.48,z+.27);c.lineTo(4.71,z-.07);c.lineTo(3.94,z+.27);c.fill();
          }
          c.translate(4.71,-1.36);c.scale(side,1.55);
          c.fillStyle='#f0f6ff';c.textAlign='center';c.font='900 1.32px Arial';
          c.fillText(side<0?'01':'02',0,.46,1.57);
          c.restore();
          for(let i=0;i<110;i++){
            c.fillStyle=i%2?'#10152a42':'#acbbde2b';
            c.fillRect(side*(3.75+rand()*1.9),rand()*10.9-5.5,.065,rand()*.65);
          }
        }
        // Staggered grid boxes with broken tyre rub and a narrow timing strip.
        for(const side of [-1,1]){
          c.save();c.translate(side*2.24,side===1?-2.6:-.55);
          c.strokeStyle='#e7edfaac';c.lineWidth=.12;
          c.beginPath();c.moveTo(-1.43,-1.52);c.lineTo(-1.43,-2.58);
          c.lineTo(1.43,-2.58);c.lineTo(1.43,-1.52);c.stroke();
          c.fillStyle=track.color+'dd';c.fillRect(-.63,-2.31,1.26,.18);
          for(const x of [-1,1])for(let i=0;i<12;i++){
            c.fillStyle='#06091440';c.fillRect(x+rand()*.28-.14,-rand()*5-1,.06,2+rand()*3);
          }
          c.restore();
        }
        c.fillStyle='#eff8ffd4';c.fillRect(-6.6,-.18,13.2,.09);c.fillRect(-6.6,1.9,13.2,.09);
        for(let j=0;j<3;j++)for(let i=-11;i<11;i++){
          c.fillStyle=(j+i)%2?'#f7f5eb':'#121a27';c.fillRect(i*.6,j*.6,.601,.601);
        }
      });
      pavement.map.anisotropy=min(8,renderer.capabilities.getMaxAnisotropy());
      panel(scene,0,0,0,span,depth,0,pavement,true);
      const chevrons=[-1,1].map(side=>map(384,128,(c,w,h)=>{
        c.fillStyle='#0c1522';c.fillRect(0,0,w,h);c.fillStyle=track.color;
        if(side<0){c.translate(w,0);c.scale(-1,1)}
        for(let i=0;i<3;i++){
          c.beginPath();
          for(const [x,y] of [[11,10],[66,10],[112,64],[66,118],[11,118],[57,64]])c.lineTo(i*128+x,y);
          c.fill();
        }
      }));
      const stripe=map(256,64,(c,w,h)=>{
        c.fillStyle='#151a26';c.fillRect(0,0,w,h);c.fillStyle=track.color;
        c.save();c.transform(1,0,-.6,1,0,0);
        for(let i=0;i<5;i++)c.fillRect(i*64,0,30,h);
        c.restore();
        const coat=c.createLinearGradient(0,0,0,h);
        for(const [t,col] of [[0,'#0b1220c0'],[.1,'#fffaf056'],[.46,'#ffffff09'],[.88,'#040a2344'],[1,'#070b15da']])coat.addColorStop(t,col);
        c.fillStyle=coat;c.fillRect(0,0,w,h);
        for(const y of [6,54]){
          c.fillStyle='#101626a0';c.fillRect(0,y,w,2);
          c.fillStyle='#fff6ce99';c.fillRect(0,y+2,w,1);
        }
        for(const x of [6,w-6]){
          c.fillStyle='#161b24';c.fillRect(x-4,10,8,42);
          for(const y of [17,44]){
            c.fillStyle='#95a1ae';c.fillRect(x-2,y-2,4,5);
            c.fillStyle='#ffffff';c.fillRect(x-2,y-2,4,2);
          }
        }
      });
      const floorName=marker(map,'−'+(2+track.level),1);
      const lit=solid(0xe4f6ff,true),rails=solid(accent,true),glow=halo('#c9eeff78');
      const count=round(track.length/4.6),segment=track.length/count;
      const neon=solid(0x54ffda,true),haze=halo('#00e7bc9a');
      const badge=map(384,96,(ctx,w,h)=>{
        ctx.fillStyle='#071426';ctx.fillRect(0,0,w,h);
        ctx.fillStyle='#95fff1';ctx.font='bold 59px Arial';ctx.textAlign='center';
        ctx.fillText('ДРИФТ',w/2,69);
        for(const side of [-1,1]){
          ctx.save();ctx.translate(w/2,h/2);ctx.scale(side,1);ctx.fillStyle='#4effdb';
          for(let i=0;i<2;i++){
            const x=140+22*i;ctx.beginPath();ctx.moveTo(x,-24);ctx.lineTo(x-16,0);
            ctx.lineTo(x,24);ctx.lineTo(x+13,24);ctx.lineTo(x-3,0);ctx.lineTo(x+13,-24);ctx.fill();
          }
          ctx.restore();
        }
      });
      // A single repeated bay closes the distant garage. The shutter ribs,
      // concrete seams, conduit and downlights are painted once for all walls.
      const bay=map(512,256,(c,w,h)=>{
        c.fillStyle='#252f45';c.fillRect(0,0,w,h);
        for(let x=0;x<w;x+=64){
          c.fillStyle='#172033';c.fillRect(x,0,2,h);
          c.fillStyle='#414960';c.fillRect(x+2,0,1,h);
        }
        c.fillStyle=track.color+'73';c.fillRect(0,152,w,20);
        c.fillStyle='#111727';c.fillRect(0,237,w,19);
        c.fillRect(62,60,220,196);c.fillRect(348,116,55,134);
        c.fillStyle='#3d495b';c.fillRect(353,121,45,128);
        c.fillStyle='#f0da68';c.fillRect(387,185,10,3);
        for(let i=72;i<250;i+=7){
          c.fillStyle='#2e394d';c.fillRect(74,i,194,5);
          c.fillStyle='#435369';c.fillRect(74,i,194,1);
        }
        c.fillStyle='#101829';c.fillRect(0,21,w,6);c.fillRect(455,21,5,220);
        for(const x of [171,375]){
          const g=c.createRadialGradient(x,43,0,x,43,125);
          g.addColorStop(0,'#c7e9ffc7');g.addColorStop(.21,'#96ccff66');g.addColorStop(1,'#52baff00');
          c.fillStyle=g;c.fillRect(x-125,40,250,146);
          c.fillStyle='#e3f7ff';c.fillRect(x-23,38,46,5);
        }
      });
      const batches=new Map(),tmp=new T.Object3D();
      function place(m,x,y,z,w,h,d,a=0,flat=false,tilt=0){
        let key=m;
        if(typeof m==='number')key=solid(m);
        if(!batches.has(key))batches.set(key,[]);
        tmp.position.set(x,y,z);tmp.rotation.set(flat?-PI/2:0,a,tilt,'YXZ');
        tmp.scale.set(w,h,d);tmp.updateMatrix();batches.get(key).push(tmp.matrix.clone());
      }
      // One repeating cast concrete slab, with recessed service grilles,
      // narrow formwork joints and reflected strip lights above the track.
      const soffit=map(256,256,(ctx,w,h)=>{
        const shade=ctx.createLinearGradient(0,0,w,h);
        for(const [t,col] of [[0,'#172235'],[.39,'#40516a'],[.74,'#303d52'],[1,'#1d273d']])shade.addColorStop(t,col);
        ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
        for(let i=0;i<1900;i++){
          ctx.fillStyle=i%2?'#effbff0f':'#040d250f';
          ctx.fillRect((i*1013)%w,(i*i*19+i*71)%251,2+(i%5),1);
        }
        for(let i=0;i<2;i++){
          for(let x=0;x<w;x+=128){
            ctx.fillStyle='#101927';ctx.fillRect(x,0,2,h);
            ctx.fillStyle='#778aa4';ctx.fillRect(x+2,0,1,h);
            for(const y of [8,120,136,248]){
              ctx.fillStyle='#121829';ctx.fillRect(x+8,y,2,2);
            }
          }
          ctx.translate(w,0);ctx.rotate(PI/2);
        }
        ctx.fillStyle='#60728a';ctx.fillRect(29,21,73,58);
        ctx.fillStyle='#0e1521';ctx.fillRect(30,23,71,55);
        for(let y=27;y<75;y+=5){
          ctx.fillStyle='#39465b';ctx.fillRect(33,y,65,3);
          ctx.fillStyle='#768da5';ctx.fillRect(33,y,65,1);
        }
      });
      for(let x=-hw;x<hw;x+=8)for(let z=-hd;z<hd;z+=8){
        place(soffit,x+4,5.515,z+4,8,8,1,0,true);
      }
      for(const sign of [-1,1]){
        for(let i=-5;i<5;i++){
          place(bay,sign*hw,2.76,(i+.5)*hd/5,hd/5+.02,5.55,1,-sign*PI/2);
          place(bay,(i+.5)*hw/5,2.76,sign*hd,hw/5+.02,5.55,1,sign>0?PI:0);
        }
      }
      // Together the two rails, corner braces, LEDs and overhead gantry
      // occupy existing instance batches, apart from the sign, glow and mint.
      for(const s of track.gates){
        const p=track.at(s),dx=cos(p.a),dz=sin(p.a);
        function beam(lane,y,m,w,h,d,offset=0,tilt=0){
          place(m,p.x+lane*dx-offset*dz,y,p.z+lane*dz+offset*dx,w,h,d,-p.a,false,tilt);
        }
        beam(0,4.06,0x18202d,13.66,.25,.5);
        beam(0,3.94,neon,13.52,.11,.52);
        beam(0,3.89,haze,19,1.7,1,.28);
        beam(0,3.91,badge,3.12,.78,1,.32);
        for(const side of [-1,1]){
          beam(side*6.91,2.32,0x18202d,.40,3.64,.52);
          beam(side*6.69,2.29,neon,.12,3.48,.55);
          beam(side*6.74,2.23,haze,2.9,7.2,1,.3);
          beam(side*6.20,3.45,0x18202d,1.64,.28,.45,0,side*PI/4);
          beam(side*6.14,3.36,neon,1.58,.1,.5,0,side*PI/4);
          for(let n=0;n<5;n++)beam(side*6.95,1.13+n*.43,lit,.19,.084,.085,.275);
        }
      }
      for(let j=0;j<count;j++){
        const s=j*segment,p=track.at(s);
        const point=(lane,y,m,w,h,d,offset=0,ang=0,flat=false)=>{
          place(m,p.x+lane*cos(p.a)-offset*sin(p.a),y,p.z+lane*sin(p.a)+offset*cos(p.a),w,h,d,-p.a+ang,flat);
        };
        if(j%2===0){
          point(0,5.09,0x374458,25,.45,.52);
          point(.4,4.78,0x18202d,5.24,.19,.63);
          for(const row of [-1,1]){
            point(.4,4.66,lit,4.99,.052,.11,.17*row);
            point(row*4.8,4.6,0xb84329,.14,.15,segment*2.35);
            point(row*4.8,4.767,0x18202d,.072,.258,.081);
            point(row*4.55,4.49,0x18202d,.24,.14,segment*1.48);
            point(row*4.55,4.4,lit,.11,.054,segment*.92);
            point(row*9.5,4.73,lit,3.66,.08,.19);
            point(row*10,4.43,glow,6.6,2.03,1,.4);
          }
          point(.4,4.61,glow,10,2.2,1,.25);
        }
        for(const side of [-1,1]){
          const left=track.at(s-segment/2,side*7.25),right=track.at(s+segment/2,side*7.25);
          const x=(left.x+right.x)/2,z=(left.z+right.z)/2,yaw=-atan2(right.x-left.x,left.z-right.z),d=hypot(right.x-left.x,right.z-left.z);
          place(0x414856,x,.31,z,.55,.62,d+.05,yaw);
          place(rails,x,.649,z,.49,.068,d+.02,yaw);
          place(0x18202d,x,.09,z,.69,.18,d+.08,yaw);
          place(0x18202d,x,.582,z,.61,.082,d+.08,yaw);
          point(side*7.26,.621,lit,.57,.125,.23);
          place(stripe,x-side*cos(yaw)*.28,.39,z+side*sin(yaw)*.28,d,.29,1,yaw-side*PI/2);
          const outside=track.curve(s)*side<-.023;
          if(outside){
            point(side*7.62,.955,0x161b29,.17,1.91,.21);
            point(side*7.49,1.52,0x161b29,.3,.085,.085);
            point(side*7.34,1.52,chevrons[side<0?1:0],3.08,.96,1,0,-side*1.14);
          }
          if(j%3===0){
            point(side*8.3,2.58,0x616d80,.88,5.22,.93);
            point(side*8.3,1.08,accent,.91,1.51,.98);
            point(side*8.3,.22,0x192132,1.02,.41,1.07);
            point(side*8.3,2.3,floorName,.73,.73,1,.493);
            point(side*8.3,3.95,0x18202d,1.04,.22,1.02);
            point(side*8.3,3.93,rails,1.06,.08,1.04);
            point(side*8.3,3.8,glow,2.1,1.62,1,.58);
            for(const edge of [-1,1])point(side*8.3+edge*.415,1.12,0x18202d,.068,1.43,.09,.48);
            point(side*8.3,.73,0x18202d,.95,.12,1);
          }else if(j%3===1&&track.curve(s)*side<.028){
            const body=[0x495c84,0x904047,0xcec5c1,0x272e42][j%4];
            park(p.x+side*11*cos(p.a),p.z+side*11*sin(p.a),-p.a+side*PI/2+(j%2?PI:0),body,j%4);
            point(side*11,.023,0x151b26,4.35,.014,1.9);
          }
        }
      }
      for(const [mat,items] of batches){
        const all=new T.InstancedMesh(mat.map?new T.PlaneGeometry(1,1):new T.BoxGeometry(1,1,1),mat,items.length);
        items.forEach((v,i)=>all.setMatrixAt(i,v));all.instanceMatrix.needsUpdate=true;scene.add(all);
      }

      const flag=marker(map,'ФИНИШ',3.65);
      for(const side of [-1,1]){
        const b=track.at(0,side*6.95);
        box(scene,b.x,2,b.z,.47,4,.48,accent);
        panel(scene,b.x,2.52,b.z+.26,2.49,.68,-b.a,flag).rotation.z=side*PI/2;
      }
      filterTraffic=parked(true);
      if(!player && racers)({player,ghost}=racers);
      if(player){
        player.moveTo(scene);ghost.moveTo(scene);
      }else{
        player=coupe(false);ghost=coupe(true);
      }
      player.body.add(passenger);runner.position.set(-.42,.508,.055);runner.rotation.y=PI;runner.visible=true;
      // The four jets start at the actual pipe mouths, so they follow body roll in a slide.
      exhaust=new T.Group();player.body.add(exhaust);exhaust.position.set(0,.335,2.38);
      const fire=map(64,256,c=>{
        const flame=c.createLinearGradient(0,0,0,256);
        for(const [t,col] of [[0,'#efffff'],[.24,'#8effff'],[.52,'#34acff'],[1,'#6743ff00']])flame.addColorStop(t,col);
        c.fillStyle=flame;c.shadowBlur=14;c.shadowColor='#16aaff';
        c.beginPath();c.moveTo(20,0);c.bezierCurveTo(8,51,24,139,32,256);
        c.bezierCurveTo(40,158,56,48,44,0);c.fill();
      },true);
      const blue=halo('#189fffda');
      for(const side of [-1,1]){
        panel(exhaust,side*.682,-.278,.62,1.92,3.8,0,blue,true);
        for(const x of [.592,.773]){
          panel(exhaust,side*x,0,.62,.34,1.24,0,fire,true);
          panel(exhaust,side*x,0,.62,.34,1.24,0,fire).rotation.set(-PI/2,0,PI/2,'ZXY');
        }
      }
      const rubber=map(64,64,(ctx,w,h)=>{
        const grad=ctx.createLinearGradient(0,0,w,0);
        for(const [p,a] of [[0,0],[.1,.54],[.22,.47],[.24,.25],[.26,.55],[.55,.48],[.58,.26],[.62,.49],[.89,.52],[1,0]])
          grad.addColorStop(p,'rgba(9,12,23,'+a+')');
        ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
      },true);
      prints=new T.InstancedMesh(new T.PlaneGeometry(1,1),rubber,256);
      prints.count=0;prints.frustumCulled=false;scene.add(prints);trailIndex=0;previous=-1;
      const puff=calm?null:halo('#dce5f7bc');
      smoke=Array.from({length:calm?0:32},(_,i)=>panel(scene,0,-5,0,1,1,0,i?puff.clone():puff));
    }
    function rearWheels(f){
      const p=road.at(f.s,f.lane),a=p.a+f.heading+f.slip;
      return [-.963,.963].map(x=>[p.x+x*cos(a)-1.46*sin(a),p.z+x*sin(a)+1.46*cos(a)]);
    }
    // A ribbon runs from one tyre contact to the next, even at low frame
    // rates. A seek rebuilds the visible section from the same 30 Hz samples.
    function drawTracks(car){
      const {tick,traces,time}=car;
      const end=traces?tick:-1;
      if(end<previous||end-previous>30){
        previous=max(-1,end-150);trailIndex=prints.count=0;
        for(const puff of smoke)delete puff.userData.birth;
      }
      for(let j=max(1,previous+1);j<=end;j++){
        const f=traces[j];
        if(!f.drifting)continue;
        const before=rearWheels(traces[j-1]),after=rearWheels(f);
        for(let side=0;side<2;side++){
          const [x,z]=after[side],[x0,z0]=before[side];
          strip.position.set((x+x0)/2,.019,(z+z0)/2);
          strip.rotation.set(-PI/2,atan2(x-x0,z-z0),0,'YXZ');
          strip.scale.set(.32,hypot(x-x0,z-z0)+.022,1);strip.updateMatrix();
          prints.setMatrixAt(trailIndex++%256,strip.matrix);
          prints.count=min(256,trailIndex);prints.instanceMatrix.needsUpdate=true;
          if(smoke.length){
            const puff=smoke[trailIndex%smoke.length];
            puff.userData={birth:f.time,x,z,dx:(x-x0)*.62,dz:(z-z0)*.62,phase:sin(j*3.4+side*2.7)};
          }
        }
      }
      previous=end;
      for(const puff of smoke){
        const {birth,x,z,dx,dz,phase}=puff.userData;
        const age=(time-birth)*2;
        puff.visible=age>=0&&age<1;
        if(!puff.visible)continue;
        puff.position.set(x+(dx+.27*phase)*age,.28+age*(.66+.21*phase),z+(dz+.39*phase)*age);
        puff.quaternion.copy(camera.quaternion);
        puff.material.opacity=.62*(1-age);
        puff.scale.setScalar(.52+age*(1.72+.33*phase));
      }
    }
    function placeCar(car,s,lane,angle,lean,steer){
      const p=road.at(s,lane);
      car.root.position.set(p.x,0,p.z);car.root.rotation.y=-p.a-angle;
      car.body.rotation.z=lean*.058;
      for(const wheel of car.wheels){
        wheel.rotation.x=-s/.427;
        wheel.parent.rotation.y=wheel.parent.position.z<0?steer*.38:0;
      }
      return p;
    }
    function draw(car,menu,stopping=false){
      if(road!==car.track)build(car.track);
      const {s,lane,heading,slip,steer,rival}=car;
      const p=placeCar(player,s,lane,heading+slip,slip,slip*2-steer);
      player.brake.value=stopping||car.impact>0?1:0;
      exhaust.visible=car.boost>0;
      const thrust=clamp(min(car.boost*4,(burst-car.boost)*7),0,1);
      if(exhaust.visible)exhaust.scale.z=calm?1:thrust*(1.12+.09*sin(car.time*36));
      const shadow=shadowAt(car);
      if(car.trial){
        ghost.root.visible=!!shadow&&shadow.fade>0&&shadow.s>s-5&&shadow.s-s<55;
        if(ghost.root.visible)placeCar(ghost,shadow.s,shadow.lane,shadow.heading+shadow.slip,shadow.slip,shadow.slip);
      }else{
        const gap=abs(rival-s);
        const ghostLane=mix(2.33,clamp(lane+car.passSide*3.35,-5.7,5.7),clamp((12-gap)/6,0,1));
        ghost.root.visible=!menu&&!car.school&&rival<car.finish+11&&gap<55;
        if(ghost.root.visible)placeCar(ghost,rival,ghostLane,road.curve(rival)*4,road.curve(rival)*6,0);
      }
      kit.poseWalker(runner,calm?0:car.time,0,skin);
      // Sit low behind the wheel, with Iskra looking into the next corner.
      runner.userData.torso.rotation.x=-.44;
      runner.userData.head.rotation.x+=.44;
      runner.userData.head.rotation.y+=steer*.32;
      // Colour the existing moving light instead of adding dynamic light sources.
      const lapS=s%road.length;
      let spill=0;
      for(const gate of road.gates)spill=max(spill,1-abs(gate-lapS)/6);
      paint.color.setRGB(1-.93*spill,.72+.28*spill,.40+.48*spill);
      paint.intensity=24+25*spill;
      paint.position.set(p.x,3.24,p.z+1);
      const aim=road.at(s+(menu?0:4.7),lane*.85);
      const back=road.at(s-(menu?0:portrait?8.23:7.15),lane*.58);
      camera.fov=menu?(portrait?54:47):(portrait?73:63)+(calm?0:thrust*7);
      if(menu){
        camera.position.set(p.x-(portrait?5.64:4.68),portrait?3.34:2.25,p.z+(portrait?8.41:5.54));
        camera.lookAt(p.x,.92,p.z);
        camera.setViewOffset(canvas.width,canvas.height,portrait?0:-canvas.width*.199,portrait?canvas.height*.205:canvas.height*.025,canvas.width,canvas.height);
      }else if(car.camera){
        // Keep the lens over the track, on the player's side when neck and neck.
        camera.clearViewOffset();
        const lead=car.camera===1,front=lead?1:-1;
        const dist=portrait?8.35:5.7;
        const offset=clamp(lane+car.side*(lead?3.55:4.15),-5.3,5.3);
        const lens=road.at(s+front*dist,offset);
        camera.fov=portrait?69:lead?47:54;
        camera.position.set(lens.x,lead?1.32:1.04,lens.z);
        camera.lookAt(p.x,portrait?.91:.84,p.z);
      }else{
        camera.clearViewOffset();
        camera.position.set(back.x,portrait?3.5:3.18,back.z);
        camera.lookAt(aim.x,portrait?.69:.36,aim.z);
      }
      camera.updateProjectionMatrix();
      drawTracks(car);
      camera.updateMatrixWorld();
      frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      filterTraffic(frustum);
      for(const part of fibres)part.visible=false;
      const showing=shadow&&ghost.root.visible;
      try{
        if(showing)projectShadow(shadow.fade);
        renderer.render(scene,camera);
      }finally{
        if(showing)for(const {obj,material,visible} of parts){obj.material=material;obj.visible=visible}
        for(const part of fibres)part.visible=true;
      }
    }
    return {
      draw,
      size(w,h){
        const ratio=scale(w,h,1.6,1360000);
        if(renderer.getPixelRatio()!==ratio||canvas.width!==floor(w*ratio)||canvas.height!==floor(h*ratio))
          renderer.setDrawingBufferSize(w,h,ratio);
        // Match the inclusive CSS breakpoint even when setViewOffset
        // replaces the camera aspect with a rounded Eco buffer ratio.
        portrait=w*100<=h*82;
        camera.aspect=w/h;
      },
      dispose(){hologram?.dispose();release();if(!garage){plates.dispose();runner.removeFromParent();renderer.dispose()}}
    };
  }
  // Project the same centreline and lane offsets when WebGL is unavailable.
  function stage2D(canvas){
    const c=canvas.getContext('2d');
    // Paint the detailed parts and soft lights only once. The software renderer
    // then only has to put them into perspective, even in a slow-motion replay.
    function sprite(w,h,paint){
      const image=surface(w,h);
      paint(image.getContext('2d'),w,h);
      return image;
    }
    function fade(g,y,z,...tones){
      const brush=g.createLinearGradient(0,y,0,z);
      tones.forEach((v,i)=>brush.addColorStop(i/(tones.length-1),v));
      return brush;
    }
    function light(color){
      return sprite(96,96,g=>{
        const f=g.createRadialGradient(48,48,0,48,48,48);
        f.addColorStop(0,color);f.addColorStop(1,color.slice(0,7)+'00');
        g.fillStyle=f;g.fillRect(0,0,96,96);
      });
    }
    const pool=light('#d2ecff42'),beam=light('#b3e4ff91'),cyan=light('#43ffdccc');
    function racer(rival){
      return sprite(420,420,g=>{
        g.translate(210,308);g.scale(1.5,1.5);
        function shape(paint,path){g.fillStyle=paint;g.fill(new Path2D(path))}
        function rect(color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h)}
        const base=rival?'#3475ff':'#ffaf17',lit=rival?'#afdbff':'#fff7b2',dark=rival?'#10216e':'#913612';
        const shade=fade(g,-117,-10,base,lit,base,dark),carbon='#11192b';
        g.shadowBlur=23;g.shadowColor='#080c19';
        shape('#080b19ad','M-112 -35Q-152 26 0 15Q152 26 112 -35Z');
        g.shadowBlur=0;
        for(const x of [-102,76])rect('#0d101c',x,-53,26,52);
        // Windscreen with pillars, mirrors and the driver's seat.
        shape(base,'M-108 -87L-81 -145Q-78 -152 -67 -153Q0 -158 67 -153Q78 -152 81 -145L108 -87Z');
        shape(fade(g,-153,-95,'#202e45','#738eae','#182233'),'M-91 -97L-76 -144Q-72 -155 66 -149Q72 -149 75 -143L90 -97Z');
        if(!rival){
          shape('#fff2d6','M-55 -158Q-66 -159 -68 -171L-54 -167Q-46 -180 -38 -177Q-26 -178 -24 -166L-11 -170Q-14 -161 -24 -159Q-27 -140 -55 -147Z');
          shape('#6a482b','M-49 -172L-51 -193L-42 -174M-35 -174L-26 -193L-29 -172');
          shape('#f32838','M-57 -155Q-46 -146 -21 -155L-16 -138H-59Z');
          shape('#191e2f','M-10 -110V-130C-10 -155 -71 -151 -71 -129V-106M10 -110V-130C10 -155 71 -151 71 -129V-106');
          rect('#656e80',-84,-120,168,4);
        }else shape('#c9e6ff61','M-72 -145Q-48 -154 65 -145Q-15 -148 -84 -116Z');
        for(const d of [-1,1]){
          g.save();g.scale(d,1);
          shape(base,'M79 -130L105 -135Q120 -136 113 -124L85 -122Z');
          shape(carbon,'M88 -127L113 -130L111 -124L85 -122Z');
          g.restore();
        }
        shape(shade,'M-93 -118Q-105 -115 -112 -96L-108 -40L-94 -11Q0 -4 94 -11L108 -40L112 -96Q105 -115 93 -118Q0 -107 -93 -118');
        shape(fade(g,-113,-83,base,lit,base),'M-110 -94L-80 -117Q0 -106 80 -117L110 -94L98 -80H-98Z');
        for(const x of [-18,3])rect(carbon,x,-111,15,37);
        shape(carbon,'M-115 -110Q0 -100 115 -110V-102Q0 -92 -115 -102Z');
        rect('#556177',-110,-108,220,1);
        for(const x of [-75,69])rect('#292739',x,-102,6,18);
        shape(dark,'M-108 -84Q0 -71 108 -84L101 -55Q0 -48 -101 -55Z');
        shape(carbon,'M-108 -80L-99 -59Q0 -51 99 -59L108 -80Q0 -69 -108 -80');
        g.shadowColor='#ff0829';g.shadowBlur=19;
        for(const d of [-1,1]){
          g.save();g.scale(d,1);
          shape('#ff243e','M5 -69L97 -73L105 -78L101 -65L41 -60L34 -64L5 -65');
          rect('#ffc1a8',40,-69,55,2);g.restore();
        }
        g.shadowBlur=0;
        rect('#c2d4eb',-6,-71,12,4);rect('#c2d4eb',-2,-67,4,7);
        shape(carbon,'M-102 -30Q0 -38 102 -30L92 -5Q0 3 -92 -5Z');
        for(let x=-42;x<44;x+=12)rect('#383b46',x,-24,3,21);
        rect('#222539',-35,-49,70,21);rect('#fff8e4',-32,-47,64,16);
        g.fillStyle=carbon;g.textAlign='center';g.font='900 13px Arial';
        g.fillText(rival?'НИКИТА':'ИСКРА',0,-34);
        const tail=light('#ff191c99');
        for(const d of [-1,1]){
          g.drawImage(tail,d*73-49,-20,98,93);
          for(const j of [59,80]){
            g.strokeStyle='#c2d3e2';g.lineWidth=2;g.fillStyle='#0d1328';
            g.beginPath();g.arc(d*j,-16,8,0,2*PI);g.fill();g.stroke();
          }
        }
      });
    }
    const cars=[racer(false),racer(true)];
    const sign=sprite(320,72,g=>{
      g.fillStyle='#0c2431';g.fillRect(0,0,320,72);
      g.fillStyle='#91fff1';g.textAlign='center';g.font='bold 46px Arial';
      g.fillText('» ДРИФТ «',160,52);
    });
    let road,step,tiles,pier,backdrop;
    function build(track){
      road=track;
      // Match the join and the finish line at the lap boundary.
      const count=4*round(track.length/8);
      step=track.length/count;
      tiles=Array.from({length:count},(_,i)=>{
        const s=i*step,p=track.at(s);
        return {x:p.x,z:p.z,dx:cos(p.a),dz:sin(p.a),bend:track.curve(s)};
      });
      pier=sprite(72,320,g=>{
        g.fillStyle=fade(g,0,320,'#2c3548','#748398');g.fillRect(0,0,72,320);
        g.fillStyle=track.color;g.fillRect(0,189,72,104);
        g.fillStyle='#141b29';g.fillRect(0,293,72,27);
        g.fillStyle='#ffffff44';g.fillRect(0,0,5,320);
        g.fillStyle='#060b2159';g.fillRect(52,0,20,320);
        g.fillStyle='#f0f3f4';g.beginPath();g.arc(27,163,22,0,2*PI);g.fill();
        g.fillStyle='#141b29';g.textAlign='center';g.font='bold 27px Arial';g.fillText('−'+(2+track.level),27,172);
      });
    }
    function size(w,h){
      // Cap the pixel budget on large high-density displays.
      const f=min(devicePixelRatio,1.65,Math.sqrt(1050000/(w*h)));canvas.width=w*f;canvas.height=h*f;
      backdrop=null;
    }
    function draw(car,menu,stopping=false){
      const w=canvas.width,h=canvas.height,track=car.track;
      if(track!==road)build(track);
      const origin=track.at(car.s,car.lane*.58),ca=cos(origin.a),sa=sin(origin.a);
      const focus=min(w*1.04,h*.87),horizon=h*(menu&&w<h?.185:.394);
      const cx=w*(menu&&w>h?.74:menu?.575:.5);
      const eye=(menu&&w<h?.20:.30)*h*7.9/focus;
      if(!backdrop||backdrop.menu!==menu){
        const image=surface(2,h),ctx=image.getContext('2d',{alpha:false}),g=ctx.createLinearGradient(0,0,0,h);
        [[0,'#1f283c'],[horizon/h-.04,'#39445b'],[horizon/h-.037,'#11192e'],
         [horizon/h+.034,'#171f35'],[horizon/h+.036,'#343c51'],[horizon/h+.32,'#454e60'],[1,'#242c41']].forEach(([i,t])=>g.addColorStop(i,t));
        ctx.fillStyle=g;ctx.fillRect(0,0,2,h);backdrop={menu,image};
      }
      c.imageSmoothingEnabled=false;c.drawImage(backdrop.image,0,0,w,h);c.imageSmoothingEnabled=true;
      function poly(fill,...p){
        c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();
        c.fillStyle=fill;c.fill();
      }
      function camera(p){
        const x=p.x-origin.x,z=p.z-origin.z;
        return {u:x*ca+z*sa,v:7.9+x*sa-z*ca,dx:p.dx*ca+p.dz*sa,dz:p.dx*sa-p.dz*ca};
      }
      function at(r,lane,offset=0){
        const k=focus/max(.75,r.v+lane*r.dz+offset*r.dx);
        return {x:cx+(r.u+lane*r.dx-offset*r.dz)*k,y:horizon+eye*k,k};
      }
      function section(s){
        const p=track.at(s);
        return camera({...p,dx:cos(p.a),dz:sin(p.a)});
      }
      function stripe(tone,a,b,y,z){
        poly(tone,a.x,a.y-y*a.k,b.x,b.y-y*b.k,b.x,b.y-z*b.k,a.x,a.y-z*a.k);
      }
      function glow(img,{x,y,k},width,height,elevation=0){
        c.drawImage(img,x-width*k/2,y-(height/2+elevation)*k,width*k,height*k);
      }
      const first=floor(car.s/step)-3,count=tiles.length;
      const rows=[];
      for(let j=first;j<first+30;j++){
        const i=(j%count+count)%count,t=tiles[i],r=camera(t);
        if(j*step>car.s+4&&r.dx<-.35)break;
        rows.push({r,i,bend:t.bend,l:at(r,-7),m:at(r,0),b:at(r,7)});
      }
      const sides=[-1,1],range=(first+rows.length-1)*step-car.s;
      // A section covers the whole road. Use its basis for both guardrails,
      // the tyre wear, ceiling and arrows without resampling the spline.
      for(const d of sides){
        for(const lane of [6.45,2.24,1.72]){
          c.beginPath();
          for(const row of rows){
            const r=row.r,k=focus/max(.75,r.v+lane*d*r.dz);
            c.lineTo(cx+(r.u+lane*d*r.dx)*k,horizon+eye*k);
          }
          c.strokeStyle=lane>6?track.color:'#1418313f';c.lineWidth=lane>6?2:3;c.stroke();
        }
      }
      function checkers(r){
        for(let z=0;z<3;z++){
          const a=z*.6;
          for(let x=-11;x<11;x++){
            const l=x*.6,q=l+.6;
            const p=at(r,l,a),u=at(r,q,a),v=at(r,q,a+.6),t=at(r,l,a+.6);
            poly((x+z)%2?'#f0f2f7':'#121b2c',p.x,p.y,u.x,u.y,v.x,v.y,t.x,t.y);
          }
        }
      }
      function gate(r){
        const a=at(r,-7),b=at(r,7),m=at(r,0);
        const top=max(eye+1.4,4.2);
        stripe('#45ffd63c',a,b,-.32,.32);
        stripe('#50ffdf',a,b,-.083,.083);
        stripe('#45ffd636',a,b,top-.24,top+.24);
        stripe('#51ffdf',a,b,top-.070,top+.070);
        stripe('#d5fff9',a,b,top-.018,top+.018);
        for(const d of sides){
          const p=d<0?a:b;
          const {x,y,k}=p;
          if(x<-2*k||x>w+2*k)continue;
          glow(cyan,p,1.8,top*1.3,top*.5);
          c.fillStyle='#51ffdf';c.fillRect(x-.1*k,y-top*k,.2*k,top*k);
          c.fillStyle='#efffff';c.fillRect(x-.035*k,y-top*k,.07*k,top*k);
          const z=at(r,d*5.7);
          poly('#51ffdf',x,y-(top-.08)*k,x-d*.13*k,y-(top-.08)*k,z.x,z.y-(top-1.11)*z.k,z.x,z.y-(top-1.25)*z.k);
        }
        if(m.k*(top-eye-.4)<horizon&&r.dx>.46){
          c.save();c.translate(m.x,m.y-m.k*top);
          c.transform(r.dx,(top-eye)*r.dz/r.v,0,1,0,0);
          c.drawImage(sign,-1.7*m.k,-.39*m.k,3.4*m.k,.78*m.k);c.restore();
        }
      }
      for(let j=rows.length-1;j>0;j--){
        const {r,i,l,b,m,bend}=rows[j],next=rows[j-1];
        c.globalAlpha=clamp(min((r.dx+.35)*2.2,(rows.length-j)*.22),0,1);
        if(!i)checkers(r);
        if(i%4===0&&horizon>m.k*1.98){
          const a=at(r,-15),z=at(r,15),top=eye+2.7;
          stripe('#171d32',a,z,top+.38,top+.86);
          stripe('#404d61',a,z,top+.32,top+.65);
          const {x,k}=m;
          c.fillStyle='#11192a';c.fillRect(x-k*2.7,horizon-k*2.98,k*5.4,k*.42);
          glow(beam,m,7,.90,top);
          c.fillStyle='#f3feff';c.fillRect(x-k*2.55,horizon-k*2.75,k*5.1,max(1,k*.1));
        }
        if(i%4===0&&m.y-m.k<h){
          glow(pool,m,11,1.35);
          const {x,y,k}=m;
          poly('#fff1bdaf',x,y-k*.20,x+k*.85,y+k*.10,x,y-k*.02,x-k*.85,y+k*.10);
        }
        for(const d of sides){
          const a=d<0?l:b,n=d<0?next.l:next.b;
          if(i%4===0&&j>=4){
            const u=at(r,d*4.8),v=at(rows[j-4].r,d*4.8);
            stripe('#853938',u,v,eye+2.51,eye+2.62);
          }
          if((a.x>w&&n.x>w)||(a.x<0&&n.x<0))continue;
          if(i%4===0){
            const p=at(r,8*d);
            c.drawImage(pier,p.x-p.k*.6,p.y-(eye+3.1)*p.k,p.k*1.2,(eye+3.1)*p.k);
          }
          stripe('#151c2d',a,n,0,.7);
          stripe(track.color,a,n,.56,.675);
          const t=at(r,d*7,-step*.52);
          stripe(track.color,a,t,.13,.42);
          if(i%2===0&&d*bend<-.026&&r.dx>-.24){
            const {x,y,k}=a;
            c.fillStyle='#2a3648';c.fillRect(x-k*.065,y-k*1.37,k*.13,k*.95);
            c.fillStyle='#0a1527';c.fillRect(x-k*1.13,y-k*2.09,k*2.26,k*1.03);
            for(let u=-1;u<=1;u++){
              const v=x+u*k*.67;
              poly(track.color,v+.42*d*k,y-1.98*k,v+.02*d*k,y-1.98*k,v-.37*d*k,y-1.59*k,
                v+.02*d*k,y-1.18*k,v+.42*d*k,y-1.18*k,v+.07*d*k,y-1.59*k);
            }
          }
        }
      }
      c.globalAlpha=1;
      for(const s of track.gates){
        const delta=(s-car.s+track.length*3+5)%track.length-5;
        if(delta>min(50,range+1))continue;
        const r=section(car.s+delta);
        if(r.dx>-.24){
          c.globalAlpha=clamp(min((delta+4)/3,(r.dx+.24)*2.5,(range+1-delta)*.16),0,1);
          gate(r);c.globalAlpha=1;
        }
      }
      function vehicle(s,lane,angle,rival){
        const {x,y,k}=at(section(s),lane);
        const scale=k*(w<h?1.2:1.04);
        c.save();c.translate(x,y);
        c.transform(1,angle*.05,-angle*.37,1,0,0);
        c.scale(scale,scale);
        c.drawImage(cars[+rival],-1.4,-2.05,2.8,2.8);
        if(!rival){
          if(stopping||car.impact>0){
            c.fillStyle='#ffa48b';c.fillRect(-.96,-.70,1.92,.025);
            c.fillStyle='#ff3443';c.fillRect(-.4,-1.03,.8,.041);
          }
          if(car.boost){
            for(const x of [-.8,-.59,.59,.8]){
              c.drawImage(beam,x-.26,-.33,.52,1.7);
              poly('#39deff',x-.09,-.16,x+.09,-.16,x,.82);
              poly('#edffff',x-.06,-.16,x+.06,-.16,x,.37);
            }
          }
        }
        c.restore();
      }
      const gap=car.rival-car.s,shadow=shadowAt(car);
      if(shadow&&shadow.fade&&shadow.s>=car.s&&shadow.s-car.s<=min(50,range)&&section(shadow.s).dx>0){
        c.globalAlpha=shadow.fade*.58;
        vehicle(shadow.s,shadow.lane,shadow.slip+shadow.heading*.4,true);
        c.globalAlpha=1;
      }
      if(!car.trial&&!car.school&&!menu&&car.rival<car.finish+11&&gap>0&&gap<=min(50,range)&&section(car.rival).dx>0){
        const lane=mix(2.33,clamp(car.lane+car.passSide*3.35,-5.7,5.7),clamp((12-gap)/6,0,1));
        vehicle(car.rival,lane,0,true);
      }
      if(car.drifting)for(const d of sides){
        const a=at(section(car.s),car.lane+d*.9),b=at(section(car.s-5),car.lane+d*.9-4*car.heading);
        poly('#131927a8',a.x,a.y,b.x,b.y,b.x+.23*b.k,b.y,a.x+.23*a.k,a.y);
      }
      vehicle(car.s,car.lane,car.slip+car.heading*.4,false);
    }
    return {draw,size,dispose(){
      backdrop=tiles=road=pier=null;
      cars.length=0;
    }};
  }
  function motor(){
    const a=new AudioContext(),osc=a.createOscillator(),gain=a.createGain(),filter=a.createBiquadFilter();
    const noise=a.createBufferSource(),brake=a.createGain(),jet=a.createBiquadFilter(),air=a.createGain();
    osc.type='sawtooth';gain.gain.value=0;filter.frequency.value=220;
    osc.connect(filter).connect(gain).connect(a.destination);osc.start();
    const chime=a.createOscillator(),note=a.createGain();
    note.gain.value=0;chime.connect(note).connect(a.destination);chime.start();
    const b=a.createBuffer(1,a.sampleRate,a.sampleRate),data=b.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    noise.buffer=b;noise.loop=true;noise.connect(brake).connect(a.destination);brake.gain.value=0;noise.start();
    jet.type='bandpass';jet.Q.value=.85;air.gain.value=0;noise.connect(jet).connect(air).connect(a.destination);
    return {
      gate(streak){
        const t=a.currentTime;
        chime.frequency.setValueAtTime([523,659,784][min(streak,3)-1],t);
        note.gain.cancelScheduledValues(t);
        note.gain.setTargetAtTime(.065,t,.007);
        note.gain.setTargetAtTime(0,t+.05,.066);
      },
      update(car){
        const t=a.currentTime;
        if(!car){note.gain.cancelScheduledValues(t);note.gain.setTargetAtTime(0,t,.01)}
        gain.gain.setTargetAtTime(car?.058:0,t,.05);
        osc.frequency.setTargetAtTime(38+(car?.speed||0)*3.65+abs(car?.slip||0)*18,t,.06);
        brake.gain.setTargetAtTime(car?.impact>.68?.078:car?.drifting?.026:0,t,.04);
        air.gain.setTargetAtTime(car?.boost?.16:0,t,.055);
        jet.frequency.setTargetAtTime(420+(car?.boost||0)*1450,t,.045);
      },
      dispose(){a.close()}
    };
  }
  const markup=`
  <style>
#drift{
  --gold:#ffe16a;--shade:0 1px 3px #050917,0 1px 9px #060e22be;
  --pad:max(clamp(16px,3vw,52px),env(safe-area-inset-left));--end:max(var(--pad),env(safe-area-inset-right));
  --top:max(clamp(14px,2.4vh,32px),env(safe-area-inset-top));--bot:max(clamp(18px,3.8vh,44px),env(safe-area-inset-bottom));
  position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;overflow:hidden;
  padding:0;border:0;margin:0;color:white;touch-action:none;background:#171e30;
  font:500 17px/1.3 Onest,Arial,sans-serif;text-shadow:var(--shade)
}
#drift [hidden]{display:none!important}
#drift button{
  position:relative;font:530 16px/1.2 Onest,Arial,sans-serif;letter-spacing:.01em;
  min-height:46px;min-width:44px;padding:.62em .7em;border:0;border-radius:0;color:inherit;
  text-shadow:inherit;background:none;box-shadow:none;white-space:nowrap;touch-action:none;
  transition:color .16s
}
#drift :is(.dActions,.dLevels,.dPad) button:after{
  position:absolute;content:"";inset:auto 0 0;height:1px;background:currentColor;
  box-shadow:0 1px 4px #07122199;opacity:.5
}
#drift button:is(.primary,[aria-pressed=true],[data-input=drift]){color:var(--gold);font-weight:620}
#drift button:is(:hover,:focus-visible){color:var(--gold);filter:none}
#drift button:is(.primary,.down,:hover,[aria-pressed=true],[data-input=drift]):after{opacity:1}
#drift button:focus-visible{outline:1px solid currentColor;outline-offset:3px}
#drift :is(.dLevels,.dActions) button:focus-visible{outline:0}
#drift :is(.dLevels,.dActions) button:focus-visible:after{height:3px}
#drift button:is(:active,.down){color:white}
#drift :is(.dWorld,.dMenu,.dHud){position:absolute;inset:0;width:100%;height:100%;display:block}
#drift .dMenu{
  background:linear-gradient(90deg,#090e1b88,transparent 58%),linear-gradient(0deg,#070d1abb,transparent 37%)
}
#drift .dSpeaker{
  position:absolute;inset:auto auto 12% 1%;height:min(75vh,58vw);width:min(54vh,37vw);
  pointer-events:none;
  mask-image:linear-gradient(black 63%,transparent 96%),linear-gradient(90deg,transparent,black 10%,black 90%,transparent);
  mask-composite:intersect
}
#drift .dBrief{position:absolute;left:var(--pad);top:calc(var(--top) + 10px);max-width:54vw}
#drift .dEyebrow{
  display:inline-flex;align-items:center;gap:.8em;font-size:clamp(13px,1.15vw,18px);
  color:var(--gold);letter-spacing:.08em;font-weight:560
}
#drift .dEyebrow:before{
  content:"";width:1.55em;height:2px;display:inline-block;background:var(--gold);box-shadow:0 1px 5px #090e1faa
}
#drift h2{font:520 clamp(30px,min(5vw,7.3vh),68px)/1.08 Onest,Arial,sans-serif;letter-spacing:-.034em;margin:.42em 0 .26em}
#drift .dSpeak{
  position:absolute;left:var(--pad);bottom:calc(18vh + 22px);width:min(420px,34vw);
  font-size:clamp(15px,1.38vw,21px);line-height:1.36;text-wrap:pretty
}
#drift .dSpeak b{display:block;color:var(--gold);font-size:.87em;font-weight:580;letter-spacing:.032em;margin-bottom:.3em}
#drift .dGarage{
  position:absolute;bottom:var(--bot);right:var(--end);left:var(--pad);display:flex;
  align-items:flex-end;justify-content:space-between;gap:16px
}
#drift .dActions{display:flex;flex-wrap:wrap;gap:1.1em;justify-content:flex-end;align-items:center}
#drift .dActions button{font-size:clamp(15px,1.5vw,21px);min-height:50px}
#drift .dActions .primary:before{
  content:"";width:.47em;height:.47em;border:solid currentColor;border-width:1.5px 1.5px 0 0;
  transform:rotate(45deg);margin-right:.16em;filter:drop-shadow(0 1px 3px #091126)
}
#drift .dLevels{display:flex;gap:8px;margin:.45em 0 0}
#drift .dLevels button{padding:9px 16px;font-size:19px}
#drift .dLevels button[aria-pressed=true]:after{height:2px}
#drift .dTrack{font-weight:580;font-size:clamp(16px,1.5vw,23px)}
#drift .dRecord{font-size:clamp(14px,1.1vw,17px);color:#e2ebfb;margin-left:.85em}
#drift :is(.dClose,.dPause){
  position:absolute;right:var(--end);top:var(--top);width:46px;padding:0;
  font-size:26px;font-weight:360;z-index:2
}
#drift .dPause svg{width:24px;height:24px;filter:drop-shadow(0 1px 4px #030816)}
#drift .dHud{
  pointer-events:none;font-variant-numeric:tabular-nums;
  background:linear-gradient(0deg,#050c2096,transparent 20%,transparent 77%,#050c2087)
}
#drift .dHud button{pointer-events:auto}
#drift :is(.dScore,.dLap){position:absolute;top:var(--top);left:var(--pad);font-size:clamp(14px,1.38vw,19px)}
#drift .dScore strong{
  display:block;font-size:clamp(28px,4vw,55px);font-weight:560;letter-spacing:-.035em;color:var(--gold)
}
#drift .dLap{left:auto;right:calc(var(--end) + 60px);text-align:right}
#drift .dLap b{display:block;line-height:1.55;font-weight:600}
#drift .dLine{
  position:absolute;top:calc(var(--top) + 68px);left:auto;right:var(--end);
  width:min(13vw,164px);height:auto;filter:drop-shadow(0 1px 3px #070d1a)
}
#drift .dHint{
  position:absolute;top:var(--top);left:50%;transform:translateX(-50%);text-align:center;
  min-width:170px;font-size:clamp(16px,1.45vw,22px)
}
#drift .dHint b{display:block;font:570 clamp(22px,2.5vw,41px)/1.2 Onest,Arial,sans-serif;letter-spacing:-.021em}
#drift .dHint span{font-size:.89em;display:inline-block;color:var(--gold);margin-top:.4em;text-shadow:var(--shade),0 0 3px #010817}
#drift .dHint span[data-gate],#drift .dGain[data-gate]{color:#79ffdf}
#drift .dLights{
  display:block;width:13px;height:13px;margin:7px auto 0;border-radius:50%;
  background:currentColor;color:#ff6658;box-shadow:-22px 0 currentColor,22px 0 currentColor;
  filter:drop-shadow(0 1px 2px #071127) drop-shadow(0 0 5px currentColor)
}
#drift .dLights[data-armed]{color:var(--gold)}
#drift .dLights[data-go],#drift .dLights[data-go]:not([hidden])+span{color:#79ffdf}
#drift .dGain{
  position:absolute;top:calc(var(--top) + clamp(63px,6.8vw,98px));left:var(--pad);font:580 clamp(16px,1.56vw,29px)/1.12 Onest,Arial,sans-serif;
  color:var(--gold);white-space:nowrap;text-shadow:var(--shade),0 0 3px #010817
}
#drift .dGear{position:absolute;left:50%;bottom:var(--bot);transform:translateX(-50%);text-align:center}
#drift .dGear strong{font:540 clamp(25px,2.9vw,42px)/1.08 Onest,Arial,sans-serif;letter-spacing:-.035em}
#drift .dGear small{display:block;font-size:13px;letter-spacing:.08em}
#drift .dPad{
  position:absolute;left:var(--pad);right:var(--end);bottom:var(--bot);
  display:flex;align-items:end;gap:14px
}
#drift .dPad button{width:clamp(60px,8vw,100px);height:clamp(60px,8vw,96px);font-weight:420;font-size:33px;padding:2px}
#drift .dPad [data-input=drift]{margin-left:auto;font-size:clamp(17px,1.6vw,23px);width:clamp(104px,15vw,175px)}
#drift .dPad button.down{color:var(--gold);text-shadow:var(--shade),0 0 14px #ffe16aaa}
#drift .dPad button.down:after{height:3px;box-shadow:0 0 12px #ffe16a9c}
#drift .dPad [data-input=nitro]{
  color:#90ecff;font-size:clamp(16px,1.6vw,23px);font-weight:620;width:clamp(92px,11vw,146px);
  display:flex;flex-direction:column;justify-content:center;align-items:center;gap:2px
}
#drift .dPad [data-input=nitro] small{display:block;font:550 12px/1.3 Onest,Arial,sans-serif}
#drift .dPad [data-input=nitro]:disabled{color:#e4ebf7;opacity:1}
#drift .dPad [data-input=nitro]:before{
  content:"";position:absolute;inset:auto 0 0;height:3px;transform-origin:left;transform:scaleX(var(--charge));
  background:#74e9ff;box-shadow:0 0 9px #0fbcff
}
#drift .dPad [data-input=nitro][data-active]{color:#fff;text-shadow:var(--shade),0 0 8px #2abaff}
@media(max-width:680px){
  #drift .dPad{gap:clamp(6px,2vw,12px)}
  #drift .dPad button{width:clamp(44px,14vw,60px)}
  #drift .dPad :is([data-input=nitro],[data-input=drift]){width:clamp(68px,21vw,95px)}
}
#drift .dModal{
  position:absolute;inset:0;display:grid;align-content:center;justify-items:start;
  padding:max(20px,4vh) max(6vw,var(--pad));overflow:auto;
  background:linear-gradient(90deg,#050c20ca,#050c2087 41%,#050c2021 81%);touch-action:pan-y
}
#drift .dModal .dActions{justify-content:flex-start;margin-top:1.35em}
#drift .dModal p{margin:8px 0 0;max-width:23em;font-size:clamp(16px,1.4vw,21px);text-wrap:pretty;line-height:1.45}
@media(max-aspect-ratio:82/100){
  #drift .dMenu{background:linear-gradient(0deg,#080e1fd6,#0b122482 37%,transparent 61%,#0b122469)}
  #drift .dBrief{max-width:calc(100% - 85px)}
  #drift .dSpeaker{left:-13%;height:49%;bottom:14%;width:73%}
  #drift .dSpeak{left:auto;right:var(--end);bottom:31%;width:47%;font-size:clamp(14px,1.9vh,18px)}
  #drift .dGarage{flex-direction:column;align-items:stretch;gap:9px}
  #drift .dLevels button{flex:1}
  #drift .dActions{flex-wrap:nowrap;gap:14px}
  #drift .dActions button{flex:1;padding:9px 4px;font-size:15px;min-height:48px}
  #drift .dActions .primary{flex:1.26}
  #drift .dHint{top:calc(var(--top) + 71px);width:64%;min-width:0}
  #drift .dGain{top:calc(var(--top) + 143px);left:50%;transform:translateX(-50%)}
  #drift .dLine{top:calc(var(--top) + 65px);width:19vw}
  #drift .dGear{bottom:calc(var(--bot) + 74px)}
  #drift .dModal{background:linear-gradient(90deg,#050c20b8,#050c208f)}
  #drift .dModal .dActions{display:grid;grid-template-columns:1fr;gap:3px}
  #drift .dModal .dActions button{justify-content:flex-start;min-width:11em}
}
@media(aspect-ratio > 82/100) and (max-height:560px){
  #drift .dBrief{display:none}
  #drift .dSpeak{font-size:14px;bottom:106px;width:40vw}
  #drift .dSpeaker{height:72vh;bottom:18%}
  #drift .dGarage button{min-height:44px;padding:7px 12px}
  #drift .dRecord{font-size:13px}
  #drift .dTrack{font-size:15px}
  #drift .dHint{font-size:14px}
  #drift .dHint b{font-size:20px}
  #drift .dActions{gap:6px}
}
@media(max-height:450px){
  #drift{--top:max(5px,env(safe-area-inset-top));--bot:max(10px,env(safe-area-inset-bottom))}
  #drift .dMenu{background:linear-gradient(90deg,#090e1baf,transparent 56%),linear-gradient(0deg,#070d1a96,transparent 42%)}
  #drift .dSpeaker{height:68vh;bottom:24%}
  #drift .dSpeak{bottom:89px;font-size:13px}
  #drift .dSpeaker{left:0}
  #drift .dModal .dActions{margin-top:9px}
  #drift .dPad button{height:50px}
}
#drift .dFilm{
  position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;
  padding:var(--top) var(--end) var(--bot) var(--pad);
  background:linear-gradient(180deg,#040817ad,transparent 23%,transparent 71%,#040817ca);
  font-variant-numeric:tabular-nums
}
#drift .dFilmTop,#drift .dFilmBar{display:flex;gap:clamp(6px,1.8vw,22px);align-items:center}
#drift .dFilmTop{justify-content:space-between}
#drift .dFilmTitle{display:grid;gap:4px;font-size:clamp(16px,1.8vw,25px);font-weight:600;letter-spacing:-.02em}
#drift .dFilmTitle small{font-size:.77em;font-weight:500;letter-spacing:.02em;color:var(--gold)}
#drift .dFilm .dFilmDone{font-size:30px;padding:0}
#drift .dFilmBar{width:min(100%,900px);margin:0 auto}
#drift .dFilmBar input{width:0;min-width:40px;flex:auto;accent-color:var(--gold);cursor:pointer;height:44px;margin:0;touch-action:none}
#drift .dFilmBar button{padding:0 6px;font-size:clamp(14px,1.45vw,18px)}
#drift .dFilmBar .dFilmPlay{color:var(--gold)}
#drift .dFilmPlay svg{display:block;width:24px;height:24px;fill:currentColor}
#drift .dFilmBar .dFilmSave{color:var(--gold)}
#drift .dFilmBar .dFilmSpeed{min-width:3.4em}
#drift .dModal{align-content:safe center}
@media(max-width:600px){
  #drift .dFilmBar{display:grid;grid-template-columns:repeat(4,auto);justify-content:space-between;gap:0}
  #drift[data-renderer="2d"] .dFilmBar{grid-template-columns:repeat(3,auto)}
  #drift .dFilmBar input{grid-column:1/-1;grid-row:1;width:100%}
  #drift .dModal .dActions{display:grid;grid-template-columns:auto auto;gap:3px 13px;width:100%}
  #drift .dModal .dActions button{min-width:0;font-size:14px}
  #drift .dModal .dActions #driftContinue{grid-column:1/-1;grid-row:1}
  #drift .dModal .dActions .dReplay:not([hidden]){grid-column:1/-1;grid-row:2}
}
@media(max-width:500px){
  #drift .dHint{top:calc(var(--top) + 67px);width:60%;min-width:0}
  #drift .dHint span{margin-top:.18em}
  #drift .dLine{width:18vw}
  #drift .dGear{bottom:calc(var(--bot) + 68px)}
  #drift .dGain{top:calc(var(--top) + 129px);left:50%;transform:translateX(-50%);font-size:17px}
}
@media(min-width:501px) and (max-width:760px) and (aspect-ratio > 82/100){
  #drift .dHint{width:34%;min-width:0}
  #drift .dLap{font-size:13px;right:calc(var(--end) + 49px)}
}
@media(max-width:375px) and (max-height:490px){
  #drift .dHint{top:calc(var(--top) + 54px);font-size:14px}
  #drift .dHint b{font-size:18px}
  #drift .dGain{top:calc(var(--top) + 104px);font-size:15px}
}
/* On short landscape screens keep the launch lights above the road and
   leave room for the speedometer between steering and the wider pedals. */
@media(min-width:360px) and (max-width:500px) and (orientation:landscape){
  #drift .dHint{top:var(--top);left:46%;width:35%}
  #drift .dHint b{font-size:clamp(16px,4vw,20px)}
  #drift .dLap{right:calc(var(--end) + 46px);max-width:calc(36% - var(--end) - 46px)}
  #drift .dGain{top:calc(var(--top) + 65px);left:var(--pad);transform:none;font-size:14px}
  #drift .dGear{bottom:var(--bot);left:46%}
  #drift .dPad :is([data-input=nitro],[data-input=drift]){width:18vw}
}
@media(max-height:400px){
  #drift .dModal .dActions button{padding:6px;min-height:44px}
  #drift .dFilm{padding-block:8px}
}
#drift #driftTrial{display:flex;flex-direction:column;gap:2px;color:#90ecff}
#drift #driftTrial small{font-size:12px;font-variant-numeric:tabular-nums}
#drift .dLap span[data-ahead]{color:#79ffdf}
#drift .dLap span[data-behind]{color:#ffb59e}
@media(max-width:800px){
  #drift .dGarage .dActions{gap:6px}
  #drift .dGarage .dActions button{padding:6px 3px;font-size:14px}
}
@media(max-width:640px) and (aspect-ratio > 82/100){
  #drift .dGarage{gap:7px}
  #drift .dGarage .dActions{display:grid;grid-template-columns:1fr 1fr}
  #drift .dGarage .primary{grid-column:1/-1}
  #drift .dSpeak{bottom:94px;width:calc(100% - 240px)}
  #drift .dLap{font-size:12px}
}
@media(max-width:380px) and (aspect-ratio > 82/100){
  #drift .dGarage .dLevels{gap:2px}
  #drift .dGarage .dLevels button{padding-inline:4px}
  #drift .dGarage .dRecord{display:block;margin-left:0}
  #drift .dGarage .dActions{grid-template-columns:auto auto;gap:4px}
  #drift .dGarage .dActions button{padding-inline:0;font-size:13px}
}
@media(max-width:640px) and (aspect-ratio > 82/100) and (min-height:480px){
  #drift .dSpeak{left:43%;right:var(--end);bottom:calc(var(--bot) + 120px);width:auto}
}
@media(max-aspect-ratio:82/100) and (max-width:420px){
  #drift .dGarage .dActions button{font-size:clamp(13px,3.8vw,15px);padding-inline:0}
  #drift .dGarage .primary{white-space:normal;text-wrap:balance}
}
@media(max-aspect-ratio:82/100){
  #drift .dSpeak{bottom:max(31%,calc(var(--bot) + 143px))}
}
@media(aspect-ratio > 82/100) and (max-width:420px) and (max-height:479px){
  #drift .dSpeak{left:auto;right:var(--end);width:max(49%,155px);bottom:calc(var(--bot) + 112px)}
}
</style>
  <canvas class="dWorld" aria-label="Закрытая подземная парковка"></canvas>
  <div class="dMenu">
    <canvas class="dSpeaker" aria-label="Никита"></canvas>
    <div class="dBrief"><div class="dEyebrow">Подземная парковка</div></div>
    <div class="dSpeak"><b>Никита · дрифт-мастер</b><span></span></div>
    <div class="dGarage">
      <div><span class="dTrack"></span><span class="dRecord"></span><div class="dLevels" aria-label="Этаж парковки">
      <button data-level="0">−2</button><button data-level="1">−3</button><button data-level="2">−4</button></div></div>
      <div class="dActions"><button id="driftLearn">Тренировка</button><button id="driftTrial">На время<small></small></button><button id="driftRace" class="primary">Гонка с Никитой</button></div>
    </div>
    <button class="dClose" aria-label="Выйти с парковки">×</button>
  </div>
  <div class="dHud" hidden>
    <div class="dScore"><span></span><strong>0</strong></div>
    <div class="dLap"><b></b><span></span></div>
    <canvas class="dLine" width="300" height="300" aria-label="Схема трассы"></canvas>
    <div class="dHint"><b></b><i class="dLights" aria-hidden="true" hidden></i><span></span></div>
    <div class="dGain"></div>
    <button class="dPause" aria-label="Пауза"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 4h2v16H7zM15 4h2v16h-2z"/></svg></button>
    <div class="dGear"><strong></strong><small>км/ч</small></div>
    <div class="dPad"><button data-input="left" aria-label="Руль влево">←</button><button data-input="right" aria-label="Руль вправо">→</button><button data-input="drift">Занос</button><button data-input="nitro" aria-keyshortcuts="Shift">Нитро<small></small></button></div>
  </div>
  <div class="dFilm" hidden>
    <div class="dFilmTop">
      <div class="dFilmTitle"><span></span><small></small></div>
      <button class="dFilmDone" aria-label="Вернуться к результату">×</button>
    </div>
    <div class="dFilmBar">
      <button class="dFilmPlay" aria-label="Воспроизвести"><svg aria-hidden="true" viewBox="0 0 24 24"><path/></svg></button>
      <input type="range" min="0" step="0.01" value="0" aria-label="Момент повтора">
      <button class="dFilmSpeed" aria-label="Скорость повтора">0,5×</button>
      <button class="dFilmAngle">Ракурс</button>
      <button class="dFilmSave">Снимок</button>
    </div>
  </div>
  <div class="dModal" hidden><div class="dEyebrow"></div><h2></h2><p></p><div class="dActions">
    <button class="dExit">Выйти</button><button class="dBack">К трассам</button><button class="dReplay" hidden>Повтор</button><button id="driftContinue" class="primary">Продолжить</button>
  </div></div>`;
  function open(opts={}){
    if(document.getElementById('drift'))return;
    const dialog=document.createElement('dialog');
    dialog.id='drift';dialog.setAttribute('aria-label','Дрифт с Никитой');dialog.innerHTML=markup;
    document.body.append(dialog);dialog.showModal();
    const el=sel=>dialog.querySelector(sel),group=sel=>[...dialog.querySelectorAll(sel)];
    const menu=el('.dMenu'),hud=el('.dHud'),modal=el('.dModal'),go=el('#driftContinue');
    const map=el('.dLine').getContext('2d'),coach=el('.dSpeaker'),buttons=group('[data-input]');
    const nitro=el('[data-input=nitro]'),charge=nitro.firstElementChild;
    const hint=el('.dHint b'),sub=el('.dHint span'),gain=el('.dGain');
    const lights=el('.dLights');
    const dial=el('.dGear strong'),points=el('.dScore strong'),lap=el('.dLap b'),gap=el('.dLap span');
    const route=surface(map.canvas.width,map.canvas.height);
    let mapped;
    function traceRoute(track){
      // Rasterize the stationary course once per track. Only the two dots move.
      const c=route.getContext('2d');
      c.clearRect(0,0,300,300);c.save();c.translate(150,150);c.scale(3.1,3.1);c.beginPath();
      for(const p of track.path)c.lineTo(p.x,p.z);
      c.strokeStyle='#071123c7';c.lineWidth=7;c.stroke();
      c.strokeStyle='#f6fbffee';c.lineWidth=2;c.stroke();
      for(const s of track.gates){
        const p=track.at(s);
        c.save();c.translate(p.x,p.z);c.rotate(Math.PI/4);c.fillStyle='#51ffdf';
        c.strokeStyle='#072231';c.lineWidth=1.2;c.fillRect(-3,-3,6,6);c.strokeRect(-3,-3,6,6);c.restore();
      }
      c.restore();mapped=track;
    }
    function text(node,value){if(node.textContent!==value)node.textContent=value}
    function flag(node,key,value){if(node.hasAttribute(key)!==value)node.toggleAttribute(key,value)}
    const film=el('.dFilm'),replay=el('.dReplay'),seek=el('.dFilmBar input');
    const roll=el('.dFilmPlay'),angle=el('.dFilmAngle'),rate=el('.dFilmSpeed'),save=el('.dFilmSave');
    const filmInfo=el('.dFilmTitle small'),rollIcon=roll.querySelector('path');
    let record,take,playing=false,clock=0,cam=1,tempo=.5,side=-1;
    const ruPoints=new Intl.PluralRules('ru');
    function racePoints(n){
      const form=ruPoints.select(n);
      return n+' '+(form==='one'?'очко':form==='few'?'очка':'очков');
    }
    function project(){
      const sample=take.at(clock);
      sample.camera=cam;sample.side=side;
      view.draw(sample,false,sample.braking);
      seek.value=String(clock-take.from);
      const position=(clock-take.from).toFixed(1).replace('.',',')+' с';
      if(seek.getAttribute('aria-valuetext')!==position)seek.setAttribute('aria-valuetext',position);
      text(filmInfo,round(sample.speed*3.6)+' км/ч   ·   '+(car.trial?seconds(sample.time*1000):racePoints(floor(sample.score))));
      if(playing&&sound())audio?.update({...sample,speed:sample.speed*tempo});
    }
    function runFilm(on){
      if(playing!==on||!rollIcon.hasAttribute('d')){
        playing=on;last=performance.now();
        animate(on);
        if(on&&clock>=take.to)clock=take.from;
        rollIcon.setAttribute('d',on?'M5 4h5v16H5zM14 4h5v16h-5z':'M6 3l15 9-15 9z');
        if(!on)audio?.update(null);
      }
      const label=on?'Пауза повтора':clock>=take.to?'Ещё раз':'Воспроизвести';
      if(roll.getAttribute('aria-label')!==label)roll.setAttribute('aria-label',label);
    }
    function watchFilm(){
      if(status!=='finish')return;
      take=record.clip(car);clock=calm?take.peak:take.from;
      seek.max=(take.to-take.from).toFixed(5);
      const hero=take.at(take.peak);
      side=!car.trial&&!car.school&&abs(hero.rival-hero.s)<11?-hero.passSide:-(take.angle||1);
      angle.hidden=dialog.dataset.renderer!=='3d';
      cam=take.arch?2:1;tempo=.5;rate.textContent='0,5×';save.textContent='Снимок';
      el('.dFilmTitle span').textContent=car.track.name+'  ·  '+(take.arch?(car.trial?'Арка в заносе':'Арка +'+gateValue(take.arch)):take.angle?'Лучший занос':'Разгон');
      mode('film');runFilm(!calm);project();roll.focus({preventScroll:true});
    }
    function closeFilm(){
      runFilm(false);
      mode('finish');view.draw(car,false);
      replay.focus({preventScroll:true});
    }
    replay.onclick=watchFilm;
    el('.dFilmDone').onclick=closeFilm;
    roll.onclick=()=>runFilm(!playing);
    // Grabbing the moving thumb need not fire input until the first drag.
    seek.onpointerdown=e=>{if(e.button===0&&playing)runFilm(false)};
    seek.oninput=()=>{
      clock=min(take.to,take.from+Number(seek.value));
      runFilm(false);project();
    };
    rate.onclick=()=>{
      tempo=tempo===.5?1:.5;rate.textContent=tempo===1?'1×':'0,5×';
    };
    angle.onclick=()=>{cam=(cam+1)%3;project()};
    save.onclick=()=>{
      runFilm(false);
      try{
        // Read before WebGL discards the frame. Only the scene is in the image.
        project();
        const link=document.createElement('a');
        link.href=world.toDataURL('image/png');link.download='Искра — '+car.track.name+'.png';
        if(!link.href.startsWith('data:image/png'))throw Error();
        link.click();
      }catch{save.textContent='Не удалось'}
    };

    const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const touch=navigator.maxTouchPoints>0 || matchMedia('(pointer:coarse)').matches;
    const brakeLabel=touch?'«Занос»':'пробел';
    const controller=new AbortController(),signal=controller.signal;
    let world=el('.dWorld'),view,portrait,audio,frame,last,car,level=clamp(-opts.floor-2||0,0,2);
    const shared=opts.world?.renderer.domElement,previous=shared?.parentElement;
    if(shared){
      world.replaceWith(shared);world=shared;world.classList.add('dWorld');
    }
    function returnCanvas(){
      if(!previous||shared.parentElement===previous)return;
      shared.classList.remove('dWorld');previous.prepend(shared);
    }
    let status='garage',countdown=0,records={},pending=0,brakeLights=false;
    const gripMs=200;
    let greenAt=0,greenShown=0,heldSince=null,signalLeft=0;
    const saveKey='iskra.drift.v1';
    // Keep unsaved records across garage visits, like personal best laps.
    // Merge other tabs' scores before retrying a write.
    function syncRecords(score=0){
      let raw,saved;
      try{raw=localStorage.getItem(saveKey);saved=JSON.parse(raw)}catch{}
      // A successful read replaces the old snapshot, including deletions.
      // Only scores still waiting for a write can outlive a cleared record.
      if(raw!==undefined)records={};
      for(let i=0;i<layouts.length;i++){
        const value=saved?.[i],queued=pendingScores.get(i)||0;
        const stored=Number.isSafeInteger(value)?value:0;
        if(queued&&stored>=queued)pendingScores.delete(i);
        if(stored>0||queued)records[i]=max(records[i]||0,stored,queued);
      }
      const best=score>(records[level]||0);
      if(best){records[level]=score;pendingScores.set(level,score)}
      if(raw!==undefined&&pendingScores.size)try{
        localStorage.setItem(saveKey,JSON.stringify(records));pendingScores.clear();
      }catch{}
      return best;
    }
    // Remember a press until physics has sampled it, even if it was
    // released between frames. Key codes and numeric pointer IDs are distinct.
    const keys=new Set(),pointers=new Map(),taps=new Map();
    function listen(target,name,fn){target.addEventListener(name,fn,{capture:true,signal})}
    function sound(){return typeof opts.sound==='function'?opts.sound():opts.sound}
    function reset(){
      greenAt=greenShown=0;heldSince=null;lights.hidden=true;
      keys.clear();pointers.clear();taps.clear();buttons.forEach(b=>b.classList.remove('down'));audio?.update(null);
    }
    function mode(s){
      status=dialog.dataset.mode=s;
      animate(s==='race');
      replay.hidden=s!=='finish';film.hidden=s!=='film';
      menu.hidden=s!=='garage';hud.hidden=s!=='race';modal.hidden=!['paused','finish'].includes(s);
      if(menu.hidden&&portrait){portrait();portrait=null}
      reset();
    }
    function flat(){
      view?.dispose();
      const c=document.createElement('canvas');c.className='dWorld';world.replaceWith(c);world=c;
      returnCanvas();
      view=stage2D(c);dialog.dataset.renderer='2d';
    }
    let width=0,height=0,density=0;
    function resize(force=false){
      const w=dialog.clientWidth,h=dialog.clientHeight;
      // The initial ResizeObserver delivery used to issue a second full
      // render and reset the just-created drawing buffer on the same frame.
      if(!w||!h||(!force&&width===w&&height===h&&density===devicePixelRatio))return;
      width=w;height=h;density=devicePixelRatio;
      view.size(w,h);
      if(status==='film')project();else if(car)view.draw(car,status==='garage');
    }
    function introduce(){
      // Give the track and its controls the first frame. Use Nikita's
      // existing still while the browser is busy painting the starting grid.
      coach.style.background='center top / cover no-repeat url("'+window.iskraNikitaPortrait+'")';
      let mount,waiting;
      if(!calm&&dialog.dataset.renderer==='3d')waiting=requestAnimationFrame(()=>{
        const start=performance.now();
        waiting=requestAnimationFrame(()=>{
          if(performance.now()-start<140&&dialog.dataset.renderer==='3d')
            mount=window.iskraNikita?.mount(coach,{sound:!!sound(),line:el('.dSpeak span')});
        });
      });
      return ()=>{cancelAnimationFrame(waiting);mount?.();coach.style.background=''};
    }
    function garage(index){
      level=index;
      syncRecords();
      const track=car?.track.level===level?car.track:circuit(level);
      mode('garage');dialog.dataset.floor=String(-2-level);
      car=race(track,false);record=take=null;
      for(const b of group('[data-level]'))b.setAttribute('aria-pressed',String(+b.dataset.level===level));
      el('.dTrack').textContent=track.name;
      const best=readLap(track).path;
      el('#driftTrial small').textContent=best?seconds(lapTime(best)):'1 круг';
      el('.dRecord').textContent=records[level]?'Рекорд '+racePoints(records[level]):'Цель '+track.goal+' очков';
      el('.dSpeak span').textContent=[
        'Газ автоматический. Зажми '+brakeLabel+' и отпусти на зелёный. Под аркой держи для заноса.',
        'Здесь два поворота подряд. Перед вторым отпусти ручник и переложи руль.',
        'В шпильках держись ближе к центру. Удар о борт замедлит машину. Арка без заноса прервёт серию.'
      ][level];
      try{resize(true)}catch(err){
        if(dialog.dataset.renderer==='2d')throw err;
        console.warn('Запасной вид парковки',err);flat();resize(true);
      }
      if(!portrait)portrait=introduce();
      el('#driftRace').focus({preventScroll:true});
    }
    function start(school,trial=false){
      if(sound()&&!audio&&window.AudioContext)try{audio=motor()}catch{}
      car=race(car.track,school);
      if(trial){
        car.trial=true;car.finish=car.track.length;
        car.best=readLap(car.track).path;
      }
      record=raceFilm();record.take(car);take=null;
      mode('race');countdown=calm?0:1.4;pending=0;brakeLights=false;
      el('.dScore span').textContent=trial?'На время':school?'За занос':'Цель '+car.track.goal;
      view.draw(car,false);audio?.update(sound()?car:null);
      // Start the lights after preparing the grid, even on a cold GPU.
      last=performance.now();
      if(!school&&!trial)greenAt=last+(calm?520:1000);
      show();
    }
    function pause(){
      if(status==='film'){runFilm(false);return}
      if(status!=='race')return;
      // The lights also run without a countdown in reduced motion. Freeze
      // the time left at the last frame, but require a fresh handbrake press.
      // A late grip can keep red visible past the countdown. Pausing clears
      // the grip, so leave a fresh hold window if it was still arming.
      signalLeft=max(heldSince!==null&&!greenShown?gripMs:0,greenAt-last);
      mode('paused');
      el('.dModal .dEyebrow').textContent='Этаж −'+(level+2)+' · '+car.track.name;
      el('.dModal h2').textContent='Пауза';
      el('.dModal p').textContent=(touch?'Рули стрелками и держи «Занос» в повороте. На прямой нажми «Нитро».':'Руль — A и D или стрелки. Пробел — занос. S или ↓ — тормоз. Shift — нитро.')+' Занос заряжает нитро.';
      el('.dModal p').textContent+=car.trial?
        (car.best?' Голубая тень повторяет твой рекорд. Минус означает, что ты впереди.':
          ' Задай время круга. В следующем заезде появится тень твоей машины.'):
        ' Пройди арки в заносе подряд. Первая даст 50 очков, вторая — 100, дальше — по 150.';
      go.textContent='Продолжить';go.focus();
    }
    function resume(){
      if(status!=='paused')return;
      mode('race');last=performance.now();
      if(signalLeft)greenAt=last+signalLeft;
      show();audio?.update(sound()?car:null);
    }
    function finish(){
      mode('finish');
      if(car.trial){
        const ms=round(car.time*1000),{path:best,unread}=readLap(car.track);
        const delta=best?ms-lapTime(best):0;
        const faster=!best||delta<0;
        const saved=faster&&saveLap(car,unread);
        el('.dModal .dEyebrow').textContent=car.track.name+'  ·  На время';
        el('.dModal h2').textContent=seconds(ms);
        const result=!best?'Первый круг!':delta<0?'Новый рекорд! Быстрее на '+seconds(-delta)+'.':
          delta===0?'Рекорд повторён!':'До рекорда не хватило '+seconds(delta)+'.';
        el('.dModal p').textContent=result+(faster&&!saved?' Рекорд доступен до перезагрузки.':
          faster?' В следующем заезде обгони свою голубую тень.':' Лучший круг — '+seconds(lapTime(best))+'.');
        go.textContent='Ещё круг';go.focus();
        return;
      }
      const score=floor(car.score),won=car.rival<car.finish&&score>=car.track.goal;
      if(!car.school&&won)window.iskraMilestone?.('drift');
      const best=!car.school&&syncRecords(score);
      const badge=best?'  ·  Новый рекорд'+(pendingScores.has(level)?' до перезагрузки':''):'';
      el('.dModal .dEyebrow').textContent=car.track.name+'  ·  '+car.time.toFixed(1).replace('.',',')+' с  ·  '+racePoints(score)+badge;
      el('.dModal .dEyebrow').textContent+='  ·  Арки '+car.hits+'/'+car.crossed+(car.bonus?' (+'+car.bonus+')':'');
      el('.dModal h2').textContent=car.school?'Круг пройден':won?'Искра победила!':car.rival>=car.finish?'Никита быстрее':'Искра впереди!';
      el('.dModal p').textContent='Никита: «'+(car.school?
        (score?'Теперь попробуй обогнать меня за два круга.':'Попробуй войти в поворот с ручником. Очки дают за занос по дуге.'):
        won?(car.clean?'И ни одной царапины! Вот это чистый заезд.':'Отлично держишь угол, Искра! В следующий раз попробуем без касаний?'):
        score<car.track.goal?'Для победы обгони меня и набери '+car.track.goal+' очков. Держи занос подольше.':
        'Очков хватило! На прямой отпускай ручник, чтобы сохранить скорость.')+'»';
      go.textContent=car.school?'Гонка с Никитой':'Реванш';go.focus();
    }
    function exit(){
      if(status==='closed')return;
      status='closed';controller.abort();watch.disconnect();animate(false);
      portrait?.();audio?.dispose();view.dispose();returnCanvas();dialog.close();dialog.remove();opts.close?.();
    }
    // Use the input event time against the lights, independently of the
    // capped physics step. Only a deliberate release can win the start.
    function startTime(e){
      // Queued input can arrive after green. Older browsers may use epoch time.
      const now=performance.now(),at=e.timeStamp;
      return at>0&&at<=now?at:now;
    }
    function gripStart(e){
      // A slow frame can leave the red lights on past the nominal deadline.
      // Accept a grip until startLights actually turns them green or off.
      if(greenAt&&!greenShown&&heldSince===null){
        heldSince=startTime(e);
        paintLights();
      }
    }
    function cancelGrip(){
      // Rotating the screen or losing a pointer only releases that input.
      // A held Space or another thumb can still launch the car.
      if(heldSince===null||pressed('drift',false))return;
      heldSince=null;
      show(false);
    }
    function releaseStart(e){
      if(heldSince===null||pressed('drift',false))return;
      const now=startTime(e);
      if(greenShown&&now>=greenShown&&now<=greenShown+600&&!pressed('slow')){
        car.launchUntil=car.time+1.15;
      }else car.missed=now<greenAt?'Рано':now-heldSince<gripMs?'Держи дольше':
        !greenShown||now<greenShown?'Рано':now>greenShown+600?'Поздно':'Отпусти тормоз';
      heldSince=null;greenAt=greenShown=0;
      // A slow 3D frame must not leave "Отпусти!" on screen after release.
      // Refresh just the HUD, without advancing the car or drawing the map.
      show(false);
    }
    function startLights(now){
      // A slow frame can span the entire signal. Give the player 600 ms
      // from the first green frame without delaying either car.
      const armed=heldSince!==null;
      if(greenAt&&armed&&!greenShown&&now>=greenAt&&now-heldSince>=gripMs)greenShown=now;
      if(greenAt&&(greenShown&&now>greenShown+600||now>=greenAt&&!armed)){
        if(heldSince!==null)car.missed='Поздно';
        heldSince=null;greenAt=greenShown=0;
      }
      paintLights();
    }
    function paintLights(){
      flag(lights,'hidden',!greenAt);
      if(greenAt){
        const go=!!greenShown,armed=heldSince!==null;
        flag(lights,'data-armed',armed);flag(lights,'data-go',go);
        text(hint,go?'Отпусти!':armed?'Жди зелёный':'Быстрый старт');
        text(sub,(go?'':armed?'Держи ':'Зажми ')+brakeLabel);flag(sub,'hidden',false);
      }else if(countdown>0){
        text(hint,'Старт через '+Math.ceil(countdown));
        text(sub,car.trial?(car.best?'Обгони свою тень':'Задай время круга'):car.school?'Один круг':
          car.launchUntil?'Быстрый старт!':car.missed||'Обгони Никиту и набери '+car.track.goal+' очков');
        flag(sub,'hidden',false);
      }
    }
    function show(drawMap=true){
      const {s,speed,track,school,impact,drifting,chain,rival,score}=car;
      const curve=track.curve(s+speed*.28),side=curve>0?'→':'←';
      const bend=abs(curve)>.0165;
      const distance=car.nextGate-s,gate=distance>0&&distance<=24,feedback=car.gateUntil>car.time;
      const braking=pressed('slow'),disabled=!canBoost(braking);
      const startResult=!countdown&&!impact&&!drifting&&car.time<1.5&&(car.launchUntil||car.missed);
      if(nitro.disabled!==disabled)nitro.disabled=disabled;
      flag(nitro,'data-active',car.boost>0);
      const power=String(round((car.boost?car.boost/burst:car.charge)*100)/100);
      if(nitro.style.getPropertyValue('--charge')!==power)nitro.style.setProperty('--charge',power);
      text(charge,car.boost?'Разгон':car.charge<1?(drifting?'↑ ':'')+floor(car.charge*100)+'%':
        countdown>0?'Старт…':impact>0?'Борт!':braking?'Тормоз':touch?'Готово':'Shift');
      text(dial,String(round(speed*3.6)));
      let delta=0;
      if(car.trial){
        const ms=car.time*1000;
        if(car.best){
          const diff=ms-sampleLap(car.best,s*1000,1);
          // Suppress interpolation noise on identical runs. Finish uses full ms.
          if(abs(diff)>=15)delta=round(diff/10)*10;
        }
        text(points,seconds(ms,2));
        text(lap,car.best?'Лучший '+seconds(lapTime(car.best),2):'Первый круг');
        text(gap,car.best?(delta<0?'−':delta>0?'+':'±')+seconds(abs(delta),2):Math.ceil(track.length-s)+' м до финиша');
      }else{
        text(points,String(floor(score)));
        text(lap,school?'Тренировка':'Круг '+min(2,1+floor(s/track.length))+' из 2');
        text(gap,school?track.name:rival>=car.finish?'Никита на финише':abs(s-rival)<.5?'Бок о бок':(s>rival?'Впереди ':'До Никиты ')+round(abs(s-rival))+' м');
      }
      flag(gap,'data-ahead',delta<0);flag(gap,'data-behind',delta>0);
      // With reduced motion the car is moving while the lights are on.
      // Don't replace both launch prompts with driving hints every frame.
      if(countdown||greenAt||!lights.hidden)startLights(last);
      flag(sub,'data-gate',gate);
      if(!greenAt&&!countdown){
        text(hint,bend?(curve>0?'Направо  →':'←  Налево'):speed<5?'Старт!':'Прямо');
        text(sub,gate?(touch?'Занос':'Пробел')+' под аркой · '+Math.ceil(distance)+' м':
          bend?(touch?'Руль '+side+' и «Занос»':side+' и пробел'):braking?'Отпусти тормоз':
          pressed('drift')?'Отпусти ручник':impact>0?'Вернись на трассу':
          !disabled?(touch?'Нажми «Нитро»':'Нитро · Shift'):'Занос заряжает нитро');
        flag(sub,'hidden',!gate&&!bend&&(car.boost>0||disabled&&!school||!!startResult));
      }
      flag(gain,'data-gate',startResult?!!car.launchUntil:feedback&&car.streak>0&&!impact);
      if(startResult)text(gain,car.launchUntil?'Быстрый старт!':car.missed+' · обычный старт');
      else text(gain,impact>0?'Борт!':car.trial?(feedback&&car.streak?'Арка в заносе':drifting?'Занос':''):feedback?(car.streak?'Арка +'+gateValue(car.streak)+(car.streak>1?'  ·  Серия '+car.streak:''):'Мимо · нужен занос'):
        drifting?'Занос ×'+(1+min(2,chain*.66)).toFixed(1).replace('.',','):'');
      if(!drawMap)return;
      if(mapped!==track)traceRoute(track);
      map.clearRect(0,0,300,300);map.drawImage(route,0,0);map.save();map.translate(150,150);map.scale(3.1,3.1);
      function marker(d,color){
        const p=track.at(d);
        map.beginPath();map.arc(p.x,p.z,3.85,0,PI*2);map.fillStyle=color;map.fill();map.lineWidth=1.2;map.strokeStyle='#10182c';map.stroke();
      }
      if(car.trial){
        const shadow=shadowAt(car);
        if(shadow)marker(shadow.s,'#64edff');
      }else if(!school&&rival<car.finish)marker(rival,'#60bfff');
      marker(s,'#ffde47');map.restore();
    }
    const input={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'drift',KeyS:'slow',ArrowDown:'slow'};
    function pressed(key,includeTaps=true){
      for(const code of keys)if(input[code]===key)return true;
      for(const action of pointers.values())if(action===key)return true;
      if(includeTaps&&taps.size)for(const action of taps.values())if(action===key)return true;
      return false;
    }
    function canBoost(braking){
      return car.charge>=1&&car.impact<=0&&countdown<=0&&car.boost<=0&&!braking;
    }
    function boost(){
      // Keyup and Shift can both arrive before the next HUD refresh.
      if(status!=='race'||!canBoost(pressed('slow')))return;
      car.charge=0;car.boost=burst;show(false);
    }
    // Only driving and playing a replay need a continuous frame loop.
    function animate(active){
      if(frame!=null)cancelAnimationFrame(frame);
      frame=active?requestAnimationFrame(loop):null;
    }
    function loop(now){
      frame=requestAnimationFrame(loop);
      if(status==='film'&&playing){
        clock=min(take.to,clock+clamp((now-last)/1000,0,.135)*tempo);
        last=now;project();if(clock>=take.to)runFilm(false);
      }
      if(status!=='race')return;
      // The start lights use real elapsed time. Only the moving car uses
      // capped simulation time, so one slow frame cannot skip a corner.
      const stamp=performance.now(),elapsed=(stamp-last)/1000;
      last=stamp;
      for(const b of buttons)b.classList.toggle('down',pressed(b.dataset.input));
      if(countdown>elapsed){
        countdown-=elapsed;
        startLights(stamp);
        return; // The stationary grid doesn't need another WebGL draw.
      }
      const stopping=pressed('drift')||pressed('slow'),hits=car.hits;
      pending+=clamp(elapsed-countdown,0,.135);countdown=0;
      const moved=pending>=1/90;
      while(pending>=1/90&&car.s<car.finish){
        const steer=Number(pressed('right'))-Number(pressed('left'));
        const handbrake=pressed('drift'),slow=pressed('slow');
        drive(car,1/90,steer,handbrake,slow);pending-=1/90;
        if(taps.size)taps.clear();
        record.take(car,handbrake||slow);
      }
      if(hits!==car.hits&&sound())audio?.gate(car.streak);
      // On 120/144 Hz screens the 90 Hz simulation sometimes has no new
      // pose. Keep the signals and controls live without drawing it twice.
      audio?.update(sound()?car:null);show(moved);
      if(moved||stopping!==brakeLights){
        brakeLights=stopping;
        view.draw(car,false,stopping);
      }
      if(car.s>=car.finish)finish();
    }
    el('#driftLearn').onclick=()=>start(true);el('#driftRace').onclick=()=>start(false);
    el('#driftTrial').onclick=()=>start(false,true);
    // A steering thumb can stay down across the finish, replay and garage.
    // Secondary touches don't produce a click. Require release on the same
    // button so dragging off cancels Exit. Driving controls handle their own taps.
    listen(dialog,'pointerup',e=>{
      if(status==='race'||e.isPrimary||e.button!==0||e.pointerType!=='touch')return;
      const button=e.target.closest('button');
      if(button?.contains(document.elementFromPoint(e.clientX,e.clientY))){
        e.preventDefault();button.click();
      }
    });
    go.onclick=()=>{
      if(status==='paused')resume();
      else if(status==='finish')start(false,!!car.trial);
    };
    el('.dBack').onclick=()=>garage(level);
    el('.dClose').onclick=el('.dExit').onclick=exit;
    el('.dPause').onclick=pause;
    // A second finger gets no click while the first is steering or drifting.
    listen(el('.dPause'),'pointerdown',e=>{
      if(e.button===0&&!e.isPrimary){e.preventDefault();pause()}
    });
    // Pointerdown spends the charge immediately. Ignore the follow-up click
    // even if a drift refills it before release. Keep assistive activation.
    nitro.onclick=e=>{if(!window.PointerEvent||!e.detail)boost()};
    group('[data-level]').forEach(b=>b.onclick=()=>{
      if(+b.dataset.level!==level)garage(+b.dataset.level);
    });
    for(const b of buttons){
      b.onpointerdown=e=>{
        if(status!=='race'||e.button!==0)return;
        if(b===nitro){boost();return}
        e.preventDefault();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,b.dataset.input);
        if(b.dataset.input==='drift')gripStart(e);
        if(!countdown)taps.set(e.pointerId,b.dataset.input);
      };
      b.onpointerup=e=>{
        if(pointers.delete(e.pointerId)&&b.dataset.input==='drift')releaseStart(e);
      };
      b.onlostpointercapture=b.onpointercancel=e=>{
        // Normal pointerup also causes lostpointercapture. Keep completed taps.
        if(pointers.delete(e.pointerId)){
          taps.delete(e.pointerId);
          if(b.dataset.input==='drift')cancelGrip();
        }
      };
    }
    listen(window,'blur',e=>{if(e.target===window)pause()});
    listen(matchMedia('(orientation: landscape)'),'change',()=>{
      pointers.clear();
      for(const id of taps.keys())if(typeof id==='number')taps.delete(id);
      cancelGrip();
    });
    listen(document,'visibilitychange',()=>{if(document.hidden)pause()});
    function escape(){
      if(status==='film')closeFilm();else if(status==='race')pause();else if(status==='paused')resume();else if(status==='finish')garage(level);else exit();
    }
    dialog.oncancel=e=>{e.preventDefault();escape()};
    listen(window,'keydown',e=>{
      e.stopImmediatePropagation();
      // A held start key or handbrake must not activate a newly focused modal button.
      if(e.repeat&&(e.code==='Space'||e.code==='Enter'||e.code==='NumpadEnter')){e.preventDefault();return}
      if(e.code==='Escape'||e.code==='KeyP'&&(status==='race'||status==='paused')){
        e.preventDefault();if(!e.repeat)escape();return;
      }
      if(status==='film'&&e.code==='Space'&&e.target.tagName!=='BUTTON'){
        e.preventDefault();if(!e.repeat)runFilm(!playing);return;
      }
      if(status==='race'){
        e.preventDefault();
        if(e.key==='Shift'&&!e.repeat)boost();
        if(input[e.code]){
          keys.add(e.code);
          if(e.code==='Space'&&!e.repeat)gripStart(e);
          if(!countdown&&!e.repeat)taps.set(e.code,input[e.code]);
        }
      }
    });
    listen(window,'keyup',e=>{
      e.stopImmediatePropagation();
      if(keys.delete(e.code)&&e.code==='Space')releaseStart(e);
    });
    if(!opts.flat&&window.iskraInteriorKit&&world.getContext('webgl2',{antialias:true})){
      try{
        view=stage3D(world,window.iskraInteriorKit,opts.skin||0,calm,opts.world);
        dialog.dataset.renderer='3d';
        listen(world,'webglcontextlost',e=>{
          if(e.target!==world)return;
          e.preventDefault();pause();flat();angle.hidden=true;resize(true);
        });
      }catch(err){console.warn('Запасной вид парковки',err);flat()}
    }else flat();
    const watch=new ResizeObserver(()=>resize());watch.observe(dialog);
    garage(level);
  }
  function parking({T,scene,level,fleet}){
    const deck=level+2,track=circuit(level),accent=parseInt(track.color.slice(1),16);
    const labels=fleet?.labels||T.trafficPlates();
    const {solid,mesh,box,map,panel,halo,coupe,park,parked}=vehicleKit(T,scene,labels);
    const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const steel=0x5c6879,ink=0x181e2e,black=0x0d111a,pearl=0xb3bdd2,red=0xc7342e;
    const white=solid(0xe4f6ff,true),amber=solid(accent,true);
    const plates=marker(map,'−'+deck,1);
    const stripes=map(256,64,(c,w,h)=>{
      c.fillStyle='#242938';c.fillRect(0,0,w,h);c.fillStyle=track.color;
      c.transform(1,0,-.6,1,0,0);for(let i=0;i<5;i++)c.fillRect(i*64,0,30,h);
    });
    const blocks=new T.Group(),walls=[];
    scene.add(blocks);
    const slab=(...args)=>box(blocks,...args);
    const wall=(x,z,w,d)=>walls.push([x-w/2,x+w/2,z-d/2,z+d/2]);
    function tube(x,y,z,r,h,m,axis='y'){
      const geo=new T.CylinderGeometry(r,r,h,18);
      if(axis==='x')geo.rotateZ(PI/2);
      if(axis==='z')geo.rotateX(PI/2);
      return mesh(blocks,geo,m,x,y,z);
    }
    function label(x,y,z,w,h,m,rot=0){return panel(blocks,x,y,z,w,h,rot,m)}
    const bulbs=halo('#d5e8ff7a'),shade=halo('#010714f8');
    function shadow(x,z,w,d){panel(blocks,x,.018,z,w,d,0,shade,true)}
    scene.background=new T.Color(0x171e32);scene.fog=new T.Fog(0x243451,10,42);
    scene.add(new T.HemisphereLight(0xfff6e8,0x8097cb,1.58));
    const key=new T.DirectionalLight(0xd8efff,2.38);key.position.set(6,11,-7);scene.add(key);
    const rim=new T.DirectionalLight(0xffe6bc,1.43);rim.position.set(-5,3,7);scene.add(rim);
    function light(x,y,z,color,intensity,distance){
      const o=new T.PointLight(color,intensity,distance);o.position.set(x,y,z);scene.add(o);return o;
    }
    light(-2,3.54,8.7,0xffd5a5,12,8);
    light(2,3.8,4,0xecf6ff,14,9);
    light(-4,3.67,2.34,0x7ca8ff,21,10);
    light(0,3,-11,accent,35,12);
    // 48 texels per metre (32 in Eco). Tile only the resin
    // grain, so tyre tracks and light pools stay fixed in world space.
    const sideLength=eco()?1024:1536;
    const paint=map(sideLength,sideLength,(c,w,h)=>{
      let seed=127;
      const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      c.fillStyle='#343e50';c.fillRect(0,0,w,h);
      c.save();c.translate(w/2,h/2);c.scale(w/32,h/32);
      function pool(x,z,r,d,col){
        c.save();c.translate(x,z);c.scale(r,d);
        const g=c.createRadialGradient(0,0,0,0,0,1);
        g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
        c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
      }
      for(let x=-16;x<16;x+=4)for(let z=-16;z<16;z+=4){
        c.fillStyle=rand()<.5?'#b8c2c509':'#090e150c';c.fillRect(x,z,4,4);
        c.strokeStyle='#131b29b0';c.lineWidth=.022;c.strokeRect(x,z,4,4);
        c.strokeStyle='#a9bbcf3e';c.lineWidth=.012;c.strokeRect(x+.031,z+.031,3.94,3.94);
        pool(x+4*rand(),z+4*rand(),1.4,1.25,'#0d132121');
      }
      c.fillStyle='#c2cfdb';
      for(const side of [-1,1]){
        for(let z=-13.6;z<14;z+=3.4)c.fillRect(10*side,z,5.67*side,.083);
        for(let i=0;i<8;i++){
          c.save();c.translate(side*10.54,-11.9+i*3.4);c.rotate(-side*PI/2);
          c.fillStyle='#b8c7d7ac';c.font='bold .42px Arial';c.textAlign='center';c.fillText(String(deck*100+(side+1)*4+i+1),0,0);
          c.restore();
        }
        c.fillStyle='#c2cfdb';c.fillRect(side*9.96,-13.6,.083,27.28);
        for(let z=-13.5;z<14;z+=2)c.fillRect(side*5.96,z,.089,1.13);
      }
      // Painted staging bays. Paired rubber traces follow each car's
      // steering angle as it pulls out towards the gate.
      for(const [x,z,number] of [[2.28,5,'01'],[-4.25,4.59,'02']]){
        c.fillStyle='#0a152766';c.fillRect(x-1.64,z-3.1,3.28,6.2);
        c.lineWidth=.086;c.strokeStyle=track.color;c.strokeRect(x-1.64,z-3.1,3.28,6.2);
        c.fillStyle=track.color;
        for(const side of [-1,1]){
          c.fillRect(x+side*1.64,z+2.92,-side*.46,.18);
          for(let k=-2;k<=2;k++){
            const lane=side*1.02+.047*k;
            c.strokeStyle=k%2?'#0a111a40':'#14192675';c.lineWidth=.038;
            c.beginPath();c.moveTo(x+lane,z+1.54);
            c.bezierCurveTo(x+lane+.25*Math.sign(x),z-6,lane-Math.sign(x)*.2,-4,lane,-14);c.stroke();
          }
        }
        c.save();c.translate(x,z+3.7);
        c.fillStyle='#192234ea';c.fillRect(-1.68,-.56,3.36,1.05);
        for(const side of [-1,1]){
          c.fillStyle=track.color;c.fillRect(1.68*side,-.56,-.06*side,1.05);
          for(let i=0;i<4;i++)for(let j=0;j<3;j++)if((i+j)%2===0){
            c.fillStyle=i===3?track.color:'#e2ecf3d9';
            c.fillRect((.72+i*.2)*side,-.32+j*.2,.204*side,.204);
          }
        }
        c.fillStyle='#f4f7fb';c.font='900 .73px Arial';c.textAlign='center';
        c.transform(1,0,-.19,1,0,0);c.fillText(number,.01,.23);
        c.restore();
      }
      // The protected pedestrian path leads from the lift to the driver.
      c.fillStyle='#172338a6';c.fillRect(-.65,4.84,1.2,7.16);
      for(const x of [-.66,.53]){
        c.fillStyle=track.color+'ac';c.fillRect(x,4.84,.041,7.16);
        c.fillStyle='#e9f6ffba';
        for(let i=0;i<7;i++)c.fillRect(x-.024,5+i*1.09,.089,.16);
      }
      for(const z of [5.75,7.43,9.14,10.85]){
        for(const side of [-1,1]){
          c.save();c.translate(-.04,z);c.transform(side,.62,0,1,0,0);
          c.fillStyle=track.color;c.fillRect(0,-.24,.38,.13);
          c.fillStyle='#e7eff7';c.fillRect(0,-.017,.38,.067);c.restore();
        }
      }
      for(let z=-10;z<2;z+=3){
        c.fillStyle=track.color+'d4';c.beginPath();c.moveTo(0,z-.9);c.lineTo(.9,z);c.lineTo(0,z-.3);c.lineTo(-.9,z);c.fill();
      }
      c.fillStyle='#1d2437';c.fillRect(-3.37,11.92,6.66,1.79);
      c.fillStyle=track.color;for(const z of [11.89,13.71])c.fillRect(-3.37,z,6.66,.058);
      c.fillStyle='#cbd8e1';for(let j=0;j<16;j++)c.fillRect(-3.24+j*.41,12.02,.216,1.58);
      for(const x of [-12,-4,4,12])for(const z of [-12,-6,0,6,12]){
        pool(x,z,6,4.4,'#cfeaff7f');pool(x,z,3.3,.46,'#cfeaff4f');
        for(const k of [-.11,.11]){
          c.fillStyle='#d5efff24';c.fillRect(x-1.4,z+k,2.8,.076);
        }
      }
      for(const side of [-1,1]){
        pool(side*16,0,5,45,'#0c1423c9');pool(0,side*16,45,5,'#0c1423ca');
      }
      pool(0,-13,6.3,3.9,track.color+'94');pool(0,14.6,3,.97,'#edfbff9c');
      c.restore();
      const tile=surface(256,256),grain=tile.getContext('2d');
      const noise=grain.createImageData(256,256),rgba=noise.data;
      for(let i=0;i<rgba.length;i+=4){
        const n=rand();
        rgba[i]=rgba[i+1]=rgba[i+2]=n<.6?8:235;
        rgba[i+3]=rand()*(n<.02?96:n<.6?43:21);
      }
      grain.putImageData(noise,0,0);
      for(let i=0;i<135;i++){
        grain.fillStyle=i%3?'#101a2b34':'#ecf5fd23';
        grain.fillRect(rand()*256,rand()*256,.75+rand()*4,.6+rand());
      }
      c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(0,0,w,h);
    });
    paint.map.anisotropy=4;
    const floorMat=new T.MeshStandardMaterial({map:paint.map,metalness:.18,roughness:.55});
    // Draw the shell last among opaque surfaces. Parked cars, beams
    // and signs already occlude much of it by then.
    panel(blocks,0,0,0,32,32,0,floorMat,true).renderOrder=1;
    slab(0,4.56,0,32,.21,32,0x434d5e).renderOrder=1;
    const concrete=solid(0x586579);
    for(const side of [-1,1]){
      slab(side*16,2.3,0,.24,4.6,32,concrete);
      const span=side<0?[0]:[-8.7,8.7];
      for(const x of span)slab(x,2.3,side*16,x?14.6:32,4.6,.24,concrete);
      for(const [y,h,material] of [[.66,1.32,0x323d53],[1.35,.17,accent],[2.43,.67,0x253147]]){
        slab(side*15.862,y,0,.05,h,32,material);
        for(const x of span)slab(x,y,side*15.862,x?14.6:32,h,.05,material);
      }
      for(let i=0;i<5;i++)tube(side*(6.37+i*.19),3.76,0,i===0?.092:.051,31.76,i<2?red:steel,'z');
      for(const row of [-12,0,12]){
        slab(side*6.72,3.655,row,1.08,.047,.09,ink);
        for(const k of [-1,1])slab(side*6.72+.514*k,3.865,row,.042,.38,.09,ink);
      }
      for(const z of [-12,-5.5,1.2,9.43]){
        const x=side*8.46;
        slab(x,2.2275,z,.88,4.455,.88,0x80889a);
        slab(x,.81,z,.91,1.43,.91,accent);slab(x,.142,z,1.01,.285,1.01,ink);
        for(const k of [-1,1]){
          label(x,2.16,z+k*.443,.617,.617,plates,k===1?0:PI);
          label(x,.51,z+k*.46,.91,.26,stripes,k===1?0:PI);
          label(x+k*.443,2.16,z,.617,.617,plates,k*PI/2);
          tube(x+side*.49,1.2475,z+k*.47,.065,2.495,black);
        }
        shadow(x,z,3.6,3.6);wall(x,z,1.1,1.1);
      }
    }
    for(const z of [-12,-6,0,6,12]){
      slab(0,4.24,z,32,.47,.69,0x515f74);
      for(const x of [-12,-4,4,12]){
        slab(x,3.98,z,3.47,.173,.43,ink);
        for(const k of [-1,1])slab(x,3.882,z+k*.12,3.39,.062,.1,white);
        label(x,3.87,z+.233,5.8,1.24,bulbs);
        panel(blocks,x,3.837,z,6,2.6,0,bulbs,true);
      }
    }
    for(const x of [-10.45,10.45]){
      slab(x,4.13,0,1.24,.52,32,steel);
      for(let z=-15;z<16;z+=1.75)slab(x,4.13,z,1.29,.57,.046,pearl);
    }
    // The rolling gate at the far end opens onto this deck's closed course.
    slab(0,1.78,-15.65,7.88,3.56,.38,ink);
    for(const side of [-1,1]){
      slab(side*3.724,1.67,-15.35,.078,3.34,.16,steel);
      slab(side*3.643,1.67,-15.32,.085,3.34,.105,black);
    }
    for(const k of [-1,1]){
      slab(3.88*k,1.74,-15.37,.19,3.48,.21,amber);
      slab(4.34*k,1.15,-15.48,.43,2.3,.4,black);
      label(4.34*k,.85,-15.25,.42,.29,stripes);
      label(4.34*k,1.5,-15.25,.42,.29,stripes);
      tube(k*3.76,.49,-14.5,.14,.98,accent);
      tube(k*3.76,.79,-14.5,.145,.12,black);wall(k*3.76,-14.5,.34,.34);
    }
    slab(0,3.45,-15.36,8.1,.13,.21,amber);
    // One atlas for the shutter and both pit boards. Draw the slats,
    // fasteners and light strips in the same pass as the route graphics.
    const front=map(1024,768,c=>{
      const accent=track.color,night='#101b2b',ice='#eef7ff';
      function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
      const steel=c.createLinearGradient(0,0,1024,0);
      for(const [t,color] of [[0,'#141c26'],[.05,accent],[.13,'#546274'],[.37,'#27364a'],
        [.73,'#3a4b60'],[.89,'#657285'],[.95,accent],[1,'#162032']])steel.addColorStop(t,color);
      rect(steel,0,0,1024,448);
      rect('#0f172a83',0,0,1024,448);
      for(let i=0;i<16;i++){
        const y=i*28;
        rect('#0b121ec7',0,y,1024,3);
        rect('#e4f1ff41',0,y+3,1024,2);
        rect('#bbd4e712',0,y+9,1024,6);
        rect('#07122442',0,y+24,1024,4);
        for(const x of [35,154,868,987]){
          rect('#101829c9',x,y+11,5,6);
          rect('#b5c6d5',x,y+11,4,3);
        }
      }
      // Reflected task lighting above the door.
      const wash=c.createLinearGradient(0,0,0,448);
      wash.addColorStop(0,night);wash.addColorStop(.11,'#c7e6ff28');
      wash.addColorStop(.55,'#22385700');wash.addColorStop(1,'#080f1ce6');
      rect(wash,0,0,1024,448);
      for(const x of [192,676]){
        rect('#071629a9',x-8,23,172,16);rect(ice,x,23,156,7);
      }
      // Flank the name with mirrored chevrons and a chequered flag.
      rect('#05081379',163,93,698,138);
      rect(night,152,76,720,136);rect(accent,152,76,720,5);
      rect('#637287',152,207,720,5);
      c.textAlign='center';
      c.save();c.translate(512,173);c.transform(1,0,-.12,1,0,0);
      c.font='900 83px Onest,Arial';c.fillStyle=ice;
      c.fillText(track.name.toUpperCase(),0,0,472);c.restore();
      for(const side of [-1,1]){
        c.save();c.translate(512,0);c.scale(side,1);
        for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2===0)
          rect(i%2?accent:ice,265+18*i,108+18*j,18,18);
        for(const x of [372,405,438]){
          c.beginPath();c.moveTo(x+25,244);c.lineTo(x,281);c.lineTo(x+25,318);
          c.lineWidth=12;c.strokeStyle=accent;c.stroke();
        }
        for(const y of [246,258])rect('#050a13aa',198,y,69,7);
        c.restore();
      }
      rect(night,0,394,1024,54);
      c.save();c.transform(1,0,-.64,1,0,0);
      for(let i=3;i<23;i++)rect(accent,i*64,397,32,26);
      c.restore();
      for(const x of [73,828])rect('#fff7cc',x,372,123,7);

      // Actual circuit, turquoise gates and start, all in track coordinates.
      c.save();c.translate(0,448);
      rect(night,0,0,1024,320);
      for(const x of [0,512]){
        rect(accent,x,0,512,8);rect('#36495d',x+24,64,464,2);
      }
      c.font='bold 28px Onest,Arial';c.fillStyle=ice;
      c.fillText('Трасса «'+track.name+'»',256,47,450);
      c.fillText('ПАРКОВКА',768,47);
      c.fillStyle=accent;c.font='bold 224px Onest,Arial';c.fillText('−'+deck,768,263,422);
      c.translate(256,194);
      const route=new Path2D();
      for(const p of track.path)route.lineTo(p.z*5.27,p.x*2.67);
      c.strokeStyle='#465e77';c.lineWidth=21;c.stroke(route);
      c.strokeStyle=ice;c.lineWidth=3;c.stroke(route);
      c.fillStyle='#60fff3';c.strokeStyle=night;
      for(const s of track.gates){
        const p=track.at(s);
        c.beginPath();c.arc(p.z*5.27,p.x*2.67,11,0,2*PI);c.fill();c.stroke();
      }
      // A distinct shape keeps the start readable even on the blue track.
      const start=track.at(0);
      c.translate(start.z*5.27,start.x*2.67);
      c.rotate(atan2(sin(start.a)*2.67,-cos(start.a)*5.27));
      c.beginPath();c.moveTo(21,0);c.lineTo(-13,-15);c.lineTo(-13,15);c.closePath();
      c.fillStyle=accent;c.fill();c.stroke();
      c.restore();
    });
    function board(x,y,z,w,h,u,v,width,height){
      const uv=label(x,y,z,w,h,front).geometry.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,(u+1+(width-2)*uv.getX(i))/1024,
        1-(v+1+(height-2)*(1-uv.getY(i)))/768);
    }
    board(0,1.68,-15.36,7.5,3.36,0,0,1024,448);
    for(const side of [-1,1]){
      slab(side*7.3,2.23,-15.83,4.39,2.88,.112,ink);
      board(side*7.3,2.23,-15.771,4.31,2.8,side<0?0:512,448,512,320);
    }
    wall(0,-15.51,9.35,.56);
    // Side bays, wheel stops and backed-in cars. Leave some empty to explore.
    for(const side of [-1,1]){
      for(let j=0;j<8;j++){
        const z=-11.9+j*3.4;
        if(j===0 || j===7 || (j+level+side+2)%4===0)continue;
        const x=side*13.26;
        const paint=[0x903737,0xb7bdca,0x293d54,0x565960,0xad6d45][(j+level+side+2)%5];
        park(x,z,side*PI/2+(j%3===0?PI:0),paint,[0,3,1][(j+level)%3]);
        shadow(x,z,7.36,3.98);wall(x,z,4.59,2.04);
      }
    }
    // Nearest cars share the exact bodywork, rims and number plates used in the race.
    const filterTraffic=parked(true),frustum=new T.Frustum(),projection=new T.Matrix4();
    function beforeDraw(camera){
      frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      filterTraffic(frustum);
    }
    const player=fleet?.player||coupe(false),ghost=fleet?.ghost||coupe(true),hero=player.root;
    const bays=[[player,2.28,5,-.15],[ghost,-4.25,4.59,.195]];
    const racers={player,ghost,plates:labels,restore(){
      for(const [car,x,z,yaw] of bays){
        if(car.root.parent!==scene)car.moveTo(scene);
        car.root.position.set(x,0,z);car.root.rotation.y=yaw;car.root.visible=true;
        car.body.rotation.z=car.brake.value=0;
        for(const wheel of car.wheels)wheel.rotation.x=wheel.parent.rotation.y=0;
      }
    }};
    racers.restore();
    for(const [,x,z,yaw] of bays){
      shadow(x,z,4.75,8.7);
      for(let k=-1;k<=1;k++){
        wall(x+1.5*k*sin(yaw),z+1.5*k*cos(yaw),2.56,1.63);
      }
    }
    const cone=(x,z)=>{
      slab(x,.04,z,.405,.08,.405,black,.032);
      mesh(blocks,new T.CylinderGeometry(.036,.172,.56,16),0xe85427,x,.34,z);
      mesh(blocks,new T.CylinderGeometry(.074,.10,.098,16),pearl,x,.434,z);
      shadow(x,z,.81,.81);wall(x,z,.36,.36);
    };
    for(const side of [-1,1]){
      for(let j=0;j<4;j++)cone(side*(2.94+j*.48)+sin(j*1.6)*level*.72,-10.72+1.52*j);
      slab(side*6.39,.51,-10.65,2.2,1.02,1.18,ink,.054);wall(side*6.39,-10.65,2.2,1.18);
      for(let n=0;n<6;n++)slab(side*6.39,.155+n*.147,-10.046,1.99,.118,.03,red);
      slab(side*6.39,1.065,-10.65,2.35,.122,1.19,steel);
      for(let n=0;n<4;n++){
        const x=side*(5.635+n*.364);
        slab(x,1.356,-10.65,.24,.46,.206,n===1?red:0x355d8c,.032);
        tube(x,1.609,-10.65,.077,.09,black);
        slab(x,1.367,-10.544,.21,.157,.008,pearl);
      }
      shadow(side*6.39,-10.65,4.98,2.64);
      for(const x of [6.9,5.92]){
        const count=2+((side>0?1:0)+level+(x>6?1:0))%3;
        for(let i=0;i<count;i++){
          const thickness=.273,y=thickness*(i+.5);
          tube(x*side,y,3.64,.45,thickness,black);
          for(const j of [-1,1])tube(x*side,y+j*.061,3.64,.454,.037,0x232730);
          if(i!==count-1)continue;
          tube(x*side,y+.14,3.64,.284,.017,steel);
          tube(x*side,y+.153,3.64,.228,.018,black);
        }
        shadow(side*x,3.64,1.72,1.72);wall(side*x,3.64,.891,.891);
      }
    }
    // The lift faces the race gate. Its call button and position indicator are physical objects.
    const doors=[];
    // One brushed-metal sheet across both sliding leaves. Each half
    // carries its own markings and keeps them when the doors open.
    const steelPrint=map(640,640,(c,w,h)=>{
      const steel=c.createLinearGradient(0,0,w,.16*h);
      for(const [p,col] of [[0,'#2c3648'],[.13,'#77889b'],[.29,'#b1c1cd'],[.4,'#637489'],
          [.54,'#3d4d62'],[.69,'#64758c'],[.88,'#b9c5ca'],[1,'#64748b']])steel.addColorStop(p,col);
      c.fillStyle=steel;c.fillRect(0,0,w,h);
      const shade=c.createLinearGradient(0,0,0,h);
      for(const [p,col] of [[0,'#070e1bc4'],[.09,'#0913261a'],[.14,'#ffffff24'],[.46,'#10243c4d'],
          [.79,'#091325ac'],[.92,'#56708833'],[1,'#11182bcd']])shade.addColorStop(p,col);
      c.fillStyle=shade;c.fillRect(0,0,w,h);
      let seed=41;
      for(let y=0;y<h;y++){
        seed=Math.imul(seed,48271)>>>0;
        c.fillStyle=y%2?'#f5fcff10':'#0415271e';c.fillRect((seed%500)-320,y,480+(seed%320),1);
      }
      for(const x of [0,320]){
        c.fillStyle='#0c182d';c.fillRect(x,0,6,h);c.fillRect(x+314,0,6,h);
        c.fillStyle='#ffffff63';c.fillRect(x+6,0,2,h);c.fillRect(x+311,0,2,h);
        c.fillStyle='#0f1a2aeb';c.fillRect(x+6,158,308,110);
        c.fillStyle=track.color;c.fillRect(x+6,268,308,6);c.fillRect(x+6,556,308,5);
        c.fillStyle='#142137b5';c.fillRect(x+6,561,308,24);
        c.save();c.beginPath();c.rect(x+6,561,308,24);c.clip();
        c.transform(1,0,-.72,1,410,0);c.fillStyle=track.color;
        for(let j=-1;j<=9;j++)c.fillRect(x+36*j,561,16,24);
        c.restore();
      }
      c.textAlign='center';c.fillStyle='#f2f7fd';
      c.font='bold 54px Arial';c.fillText('ЛИФТ',166,233);
      c.fillStyle=track.color;c.font='bold 75px Arial';c.fillText('−'+deck,474,240);
      for(const x of [23,604]){
        c.fillStyle='#131d2b';c.fillRect(x-4,30,21,483);
        c.fillStyle='#e5f6ff';c.fillRect(x,34,13,474);
      }
    });
    slab(0,3.55,15.63,5.82,1.62,.76,ink);
    slab(0,1.4,17.73,2.9,2.8,.12,steel);
    slab(0,1.48,17.645,2.56,2.54,.06,0x8c98a7);
    label(0,1.66,17.61,.54,.54,plates,PI);
    slab(0,.042,16.56,2.88,.085,2.36,0x2d3b52);
    slab(0,2.73,16.56,2.88,.1,2.36,white);
    tube(0,1.07,17.5,.04,2.78,pearl,'x');
    for(const s of [-1,1]){
      slab(s*2.15,1.38,15.17,1.52,2.76,.18,ink);
      slab(s*1.45,1.42,16.63,.118,2.84,2.21,steel);
      slab(s*1.34,1.48,17.61,.048,2.52,.124,white);
      for(const z of [15.86,17.31])tube(s*1.31,1.07,z,.027,.19,pearl,'x');
      tube(s*1.22,1.07,16.58,.04,1.91,pearl,'z');
      const door=new T.Group();scene.add(door);doors.push(door);
      door.position.set(s*.676,0,15.39);
      box(door,0,1.36,0,1.34,2.72,.113,steel);
      const leaf=panel(door,0,1.35,-.061,1.32,2.68,PI,steelPrint);
      const uv=leaf.geometry.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*.5+(s<0?.5:0));
      box(door,-s*.627,1.35,-.078,.016,2.61,.031,pearl);
      slab(1.48*s,1.42,15.285,.16,2.84,.32,pearl);
      slab(1.595*s,1.48,15.27,.048,2.96,.122,white);
      label(s*2.236,2.02,15.076,.61,.61,plates,PI);
    }
    slab(0,2.8,15.291,3.05,.172,.313,pearl);
    slab(0,.026,15.15,3.04,.052,.75,steel);
    for(let i=0;i<4;i++)slab(0,.054,14.89+.098*i,2.74,.005,.022,black);
    for(let i=-9;i<=9;i++)for(let j=0;j<3;j++)
      tube(i*.147,.009,14.34+.137*j,.035,.018,accent);
    const indicator=new T.MeshBasicMaterial({color:0x5a677b});
    slab(0,2.792,15.126,2.58,.045,.029,indicator);
    slab(1.867,1.239,15.038,.313,.712,.088,steel,.036);
    tube(1.867,1.29,14.986,.112,.057,black,'z');
    tube(1.867,1.29,14.971,.087,.078,amber,'z');
    tube(1.867,1.29,14.937,.067,.028,indicator,'z');
    for(const s of [-1,1])slab(1.867+s*.016,1.29,14.919,.049,.011,.007,white).rotation.z=-s*.78;
    for(const [x,y] of [[0,0],[0,1],[1,1],[0,2]])
      tube(1.855+x*.026,1.055+y*.026,14.992,.008,.015,pearl,'z');
    slab(0,3.09,15.243,2.94,.051,.021,white);
    wall(0,15.55,5.99,.79);
    const man=fleet?.man||window.iskraNikita.actor(T);
    const face=.33;
    man.root.position.set(-1.52,0,6.6);
    man.root.rotation.y=face;
    scene.add(man.root);
    shadow(-1.52,6.6,1.6,1.11);
    for(const s of [-1,1])shadow(-1.52+s*.153,6.62-s*.05,.48,.61);
    wall(-1.52,6.6,.47,.47);
    // Merge by material before the first frame. Doors and the actor stay articulated.
    function bake(root){
      root.updateMatrixWorld(true);
      const groups=new Map();
      root.traverse(o=>{
        if(!o.isMesh)return;
        if(!groups.has(o.material))groups.set(o.material,[]);
        groups.get(o.material).push(o);
      });
      for(const [material,parts] of groups){
        if(parts.length<2)continue;
        // Preserve indexed vertices for repeated rails, pipes and quads.
        // The geometry merger only needs expansion in a mixed group.
        const indexed=parts.every(p=>p.geometry.index);
        const pieces=parts.map(p=>{
          const g=p.geometry;
          return (!indexed&&g.index?g.toNonIndexed():g).applyMatrix4(p.matrixWorld);
        });
        const merged=mesh(scene,T.mergeGeometries(pieces),material,0,0,0);
        if(material===concrete)merged.renderOrder=1;
        parts.forEach((p,i)=>{
          p.removeFromParent();
          if(pieces[i]!==p.geometry)pieces[i].dispose();
          p.geometry.dispose();
        });
      }
    }
    bake(blocks);
    const spots=[
      {id:'car',label:'Сесть за руль',x:.55,z:5.09,r:1.75,y:1.39,anchor:hero.position},
      {id:'coach',label:'Никита',x:-1.22,z:7.23,r:1.88,y:2.05,eye:[-1.52,1.66,6.6],face,
       lines:['Искра, жёлтая машина твоя. Я на синей.',
         ['В «Подкове» держи ручник всю дугу. На прямой отпусти.',
          'В «Змейке» отпусти ручник между поворотами и переложи руль.',
          'На «Шпильках» сбрасывай скорость перед крутым поворотом.'][level],
         'Обгони меня и набери '+track.goal+' очков за два круга. Попробуем?']},
      {id:'lift',label:'Вызвать лифт',x:0,z:14.42,r:1.82,y:1.65}
    ];
    const speech=spots.find(s=>s.id==='coach').lines.join(' ');
    let doorOpen=0,last=0,called=false;
    function tick(t,player,talking){
      const x=player.x+1.52,z=player.z-6.6;
      const near=clamp((4-hypot(x,z))*.5,0,1);
      const angle=turn(atan2(x,z)-face);
      man.update(t,talking?speech:'',angle*near,near);
      if(!called)doorOpen=calm?0:doorOpen*exp(-5*clamp(t-last,0,.1));
      doors.forEach((door,i)=>door.position.x=(i?1:-1)*(.676+doorOpen*1.24));
      last=t;
    }
    return {spawn:[0,11.1,0],bounds:[-15.78,15.78,-15.73,15.75],walls,spots,tick,racers,beforeDraw,
      // Keep the two detailed cars and Nikita on the GPU during a lift
      // trip. Their parking spots and speech are still set on each deck.
      takeFleet(){
        for(const o of [player.root,ghost.root,man.root])o.removeFromParent();
        return {player,ghost,labels,man};
      },
      dispose(){labels.dispose()},
      setLift(open,amount=1){
        called=open;
        if(open)doorOpen=max(doorOpen,amount);
        indicator.color.setHex(open?accent:0x5a677b);
      }};
  }
  function roadCar(T,scene){
    const group=new T.Group();
    group.fog=new T.Fog(scene.fog.color,9,83);
    const car=vehicleKit(T,group).coupe(true);
    scene.add(car.root);
    return car;
  }
  window.iskraDrift={open,parking,roadCar,scale};
})();
