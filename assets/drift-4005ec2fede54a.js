// Distances in metres, headings clockwise from -Z. Both renderers use the same car and track.
(() => {
  const {sin,cos,hypot,atan2,PI,min,max,abs,exp,round,floor} = Math;
  const clamp=(n,lo,hi)=>max(lo,min(hi,n));
  const mix=(a,b,t)=>a+(b-a)*t;
  const turn=a=>atan2(sin(a),cos(a));
  const layouts=[
    {name:'Подкова',color:'#ffd448',goal:1000,points:[[-18,12],[-18,-9],[-17,-24],[-11,-35],[0,-39],[11,-35],[17,-24],[18,-9],[18,10],[17,25],[11,35],[0,39],[-11,35],[-17,25]]},
    {name:'Змейка',color:'#69dfff',goal:1800,points:[[-29,15],[-29,-8],[-29,-25],[-23,-37],[-10,-40],[0,-32],[4,-17],[20,-10],[29,2],[29,21],[23,35],[10,39],[-2,33],[-14,34],[-25,30]]},
    {name:'Шпильки',color:'#ff8065',goal:2700,points:[[-39,18],[-39,-8],[-39,-25],[-34,-35],[-23,-39],[-11,-35],[-5,-22],[5,-16],[16,-22],[28,-20],[37,-11],[39,4],[33,14],[18,19],[7,32],[-4,37],[-19,33],[-34,31]]}
  ];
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
    function pos(s){
      s=(s%length+length)%length;
      let a=0,b=path.length-1;
      while(b-a>1){
        const m=(a+b)>>1;
        if(path[m].s>s)b=m;else a=m;
      }
      const p=path[a],q=path[b],f=(s-p.s)/(q.s-p.s);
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
  function race(track,school){
    return {track,school,finish:track.length*(school?1:2),time:0,s:0,speed:0,lane:-1.6,steer:0,
      slip:0,heading:0,impact:0,drifting:false,chain:0,score:0,rival:2,clean:true};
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
    car.heading+=dt*(car.steer*(hold?1.22:1.04)-curve*speed*(school?.72:.90)-lane*.108-car.heading*3.1*grip);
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
    }else if(!hold || car.impact || abs(bend)<.12)car.chain=0;
    const pace=(school?12.5:17.2+track.level*.85);
    const loss=car.drifting?.5:abs(bend)*5.5+(hold?4:0);
    const target=slow?5:max(7,pace-loss);
    car.speed+=clamp((target-car.speed)*1.8,-13,7.8)*dt;
    car.s+=car.speed*cos(car.heading)*dt;
    car.rival+=min(car.time*7.7,13.9+track.level*.88)*dt;
  }
  function surface(w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;return c;
  }
  function stage3D(canvas,kit,skin,calm){
    const T=kit.T,renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
    const camera=new T.PerspectiveCamera(60,1,.08,128);
    const runner=kit.walker();
    let scene,road,player,ghost,prints,smoke,trailIndex=0,previous,paint;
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
      return new T.MeshBasicMaterial({map:texture,transparent:alpha,depthWrite:!alpha,side:T.DoubleSide});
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
    function coupe(other){
      const root=new T.Group(),body=new T.Group(),wheels=[];
      scene.add(root);root.add(body);
      const shell=other?0x2868de:0xffae0d,trim=0x141b27,glass=0x223448,rim=0xb9c7d7;
      const light=solid(0xff2440,true),white=solid(0xeeffff,true);
      // Low stance, enough room above the rear axle for Iskra's scarf.
      panel(root,0,.033,.11,4.7,7.7,0,halo('#020207fd'),true);
      panel(root,0,.041,0,3.8,5.9,0,halo('#010410fe'),true);
      box(body,0,.48,0,2.14,.47,4.52,trim,.17);
      box(body,0,.73,0,2.18,.62,4.49,shell,.21);
      box(body,0,.96,-1.27,1.98,.29,1.83,shell,.16).rotation.x=-.06;
      box(body,0,1.025,-1.39,.46,.12,1.4,trim,.04).rotation.x=-.08;
      box(body,0,.98,1.53,2.15,.26,1.44,shell,.11);
      box(body,0,1.04,.04,1.79,.22,1.96,trim,.08);
      box(body,0,1.295,-.74,1.81,.07,1.01,glass,.028).rotation.x=-.57;
      box(body,0,1.56,-.34,1.83,.06,.12,trim,.025);
      if(other){
        box(body,0,1.24,.083,1.76,.49,1.42,glass,.119);
        box(body,0,1.52,.12,1.83,.105,1.16,trim,.04);
        box(body,0,1.265,.83,1.83,.084,.96,glass,.04).rotation.x=.6;
      }else{
        for(const x of [-.42,.42]){
          box(body,x,1.2,.65,.68,.39,.2,trim,.096).rotation.x=.11;
          box(body,x,1.41,.7,.41,.19,.175,trim,.072);
        }
      }
      box(body,0,.78,2.202,2.07,.33,.13,trim,.06);
      box(body,0,.38,2.22,1.98,.17,.22,0x080f1c,.05);
      box(body,0,1.32,1.9,2.3,.085,.34,trim,.036);
      panel(body,0,.624,2.29,.71,.18,0,sign(other?'НИКИТА':'ИСКРА','#f8f6e8','#151927'));
      panel(body,0,1.113,1.406,.85,.23,0,sign('Т-БАНК','#151c29','#ffdb49'),true);
      for(const side of [-1,1]){
        box(body,side*.77,1.17,1.87,.072,.3,.2,trim);
        box(body,side*1.09,1.32,1.91,.067,.2,.4,shell,.028);
        box(body,side*.94,1.055,.035,.12,.17,2.24,shell,.056);
        box(body,side*.876,1.29,-.73,.082,.084,.95,shell,.039).rotation.x=-.57;
        box(body,side*1.085,.84,.13,.033,.17,1.58,trim);
        box(body,side*1.1,1.118,-.72,.34,.15,.25,shell,.069);
        box(body,side*.76,.78,-2.208,.48,.12,.097,white,.039);
        box(body,side*.66,.827,2.28,.73,.081,.05,light,.026);
        box(body,side*.81,.744,2.28,.41,.035,.047,light,.016);
        box(body,side*.79,.491,2.206,.31,.05,.106,light);
        mesh(body,new T.CylinderGeometry(.097,.097,.22,14),rim,side*.64,.365,2.28).rotation.x=PI/2;
        mesh(body,new T.CylinderGeometry(.074,.074,.23,14),trim,side*.64,.365,2.28).rotation.x=PI/2;
        panel(body,side*.7,.804,2.33,1.24,.54,0,halo('#ff281db9'));
        panel(root,side*.72,.049,2.51,1.45,3.1,0,halo('#ff190ea7'),true);
        panel(root,side*.65,.036,-5.24,4.47,10,side*.11,halo('#d5efffbb'),true);
        for(const z of [-1.4,1.46]){
          box(body,side*.988,.88,z,.37,.45,1.13,shell,.15);
          const wheel=new T.Group();
          root.add(wheel);wheel.position.set(side*1.052,.426,z);
          wheels.push(wheel);
          mesh(wheel,new T.CylinderGeometry(.428,.428,.30,24),0x11151c,0,0,0).rotation.z=PI/2;
          mesh(wheel,new T.CylinderGeometry(.307,.307,.32,24),trim,0,0,0).rotation.z=PI/2;
          mesh(wheel,new T.TorusGeometry(.298,.024,6,26),rim,side*.168,0,0).rotation.y=PI/2;
          for(let j=0;j<5;j++)box(wheel,.17*side,0,0,.028,.565,.046,rim).rotation.x=PI*j/5;
        }
      }
      if(!other){
        body.add(runner);
        const wheel=mesh(body,new T.TorusGeometry(.181,.024,8,24),trim,-.42,1.297,-.414);
        wheel.rotation.x=-.44;
        box(body,-.42,1.294,-.417,.33,.041,.046,rim);
        runner.position.set(-.42,.573,.19);
        runner.rotation.y=PI;
      }
      return {root,body,wheels};
    }
    function release(){
      if(!scene)return;
      runner.removeFromParent();
      const resources=new Set();
      scene.traverse(obj=>{
        if(obj.isInstancedMesh)obj.dispose();
        if(obj.geometry)resources.add(obj.geometry);
        if(obj.material){resources.add(obj.material);if(obj.material.map)resources.add(obj.material.map)}
      });
      resources.forEach(o=>o.dispose());
      materials.clear();
    }
    function build(track){
      release();
      road=track;scene=new T.Scene();scene.background=new T.Color(0x171f34);
      scene.fog=new T.Fog(0x273148,14,68);
      scene.add(new T.HemisphereLight(0xfff6e8,0x8097cb,1.58));
      const key=new T.DirectionalLight(0xd8efff,2.38);key.position.set(6,11,-7);scene.add(key);
      const rim=new T.DirectionalLight(0xffe6bc,1.43);rim.position.set(-5,3,7);scene.add(rim);
      const lamp=new T.PointLight(0xffdda9,24,12);scene.add(lamp);
      paint=lamp;
      const accent=parseInt(track.color.slice(1),16);
      // The floor bakes tyre wear, parking bays and reflected light into one texture.
      const pavement=map(2048,2048,(c,w,h)=>{
        let seed=127;
        const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
        c.fillStyle='#414754';c.fillRect(0,0,w,h);
        for(let i=0;i<56000;i++){
          c.fillStyle=rand()<.5?'#becce719':'#071d311c';
          c.fillRect(rand()*w,rand()*h,rand()*3+1,rand()*3+1);
        }
        c.translate(w/2,h/2);c.scale(16,16);
        c.strokeStyle='#11182c70';c.lineWidth=.043;
        for(let i=-64;i<=64;i+=8){c.strokeRect(i,-64,8,128);c.strokeRect(-64,i,128,8)}
        function stroke(points,color,width,shift=0){
          c.beginPath();
          for(const p of points)c.lineTo(p.x+shift,p.z);
          c.closePath();c.lineWidth=width;c.strokeStyle=color;c.stroke();
        }
        stroke(track.path,'#161b286d',14.3);
        for(const k of [-1,1]){
          const lane=track.path.map(p=>track.at(p.s,6.43*k));
          stroke(lane,track.color,.16);
          for(let i=0;i<7;i++){
            const l=track.path.map(p=>track.at(p.s,k*(.8+sin(p.s*.14+i*.79)*1.46+i*.24)));
            stroke(l,'#10162247',.095+.18*rand());
          }
        }
        for(let s=0;s<track.length;s+=4){
          const p=track.at(s);
          c.save();c.translate(p.x,p.z);c.rotate(p.a);
          c.fillStyle='#f9f8ed9c';
          for(const side of [-1,1])c.fillRect(side*7.5,0,side*5.7,.1);
          if(s%8===0){
            const glow=c.createRadialGradient(0,0,0,0,0,9);
            glow.addColorStop(0,'#e7f2ff4c');glow.addColorStop(1,'#b1c7ff00');
            c.fillStyle=glow;c.fillRect(-10,-10,20,20);
            c.fillStyle='#c9dded2c';c.fillRect(-2,-.54,4,.85);
            c.fillStyle='#ffffff87';c.beginPath();c.moveTo(0,-.8);c.lineTo(.9,.33);c.lineTo(0,.01);c.lineTo(-.9,.33);c.fill();
          }
          c.restore();
        }
        const start=track.at(0);c.translate(start.x,start.z);c.rotate(start.a);
        for(let j=0;j<3;j++)for(let i=-11;i<11;i++){
          c.fillStyle=(j+i)%2?'#f7f5eb':'#121a27';c.fillRect(i*.6,j*.6,.601,.601);
        }
      });
      pavement.map.anisotropy=min(8,renderer.capabilities.getMaxAnisotropy());
      panel(scene,0,0,0,128,128,0,pavement,true);
      box(scene,0,5.64,0,128,.25,128,0x202838);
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
        c.fillStyle='#252733';c.fillRect(0,0,w,h);c.fillStyle=track.color;
        c.transform(1,0,-.6,1,0,0);for(let i=0;i<5;i++)c.fillRect(i*64,0,30,h);
      });
      const floorName=sign('P  −'+(2+track.level),track.color,'#101827',110);
      const lit=solid(0xe4f6ff,true),rails=solid(accent,true),glow=halo('#c9eeff78');
      const count=round(track.length/4.6),segment=track.length/count;
      const batches=new Map(),tmp=new T.Object3D();
      function place(m,x,y,z,w,h,d,a=0,flat=false){
        let key=m;
        if(typeof m==='number')key=solid(m);
        if(!batches.has(key))batches.set(key,[]);
        tmp.position.set(x,y,z);tmp.rotation.set(flat?-PI/2:0,a,0,'YXZ');
        tmp.scale.set(w,h,d);tmp.updateMatrix();batches.get(key).push(tmp.matrix.clone());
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
          }
          point(.4,4.61,glow,10,2.2,1,.25);
        }
        for(const side of [-1,1]){
          const left=track.at(s-segment/2,side*7.25),right=track.at(s+segment/2,side*7.25);
          const x=(left.x+right.x)/2,z=(left.z+right.z)/2,yaw=-atan2(right.x-left.x,left.z-right.z),d=hypot(right.x-left.x,right.z-left.z);
          place(0x414856,x,.31,z,.55,.62,d+.05,yaw);
          place(rails,x,.649,z,.49,.068,d+.02,yaw);
          place(stripe,x-side*cos(yaw)*.28,.39,z+side*sin(yaw)*.28,d,.29,1,yaw-side*PI/2);
          const outside=track.curve(s)*side<-.023;
          if(outside){
            point(side*7.62,1.17,0x161b29,.17,1.48,.21);
            point(side*7.34,1.52,chevrons[side<0?1:0],3.08,.96,1,0,-side*1.14);
          }
          if(j%3===0){
            point(side*8.3,2.58,0x616d80,.88,5.22,.93);
            point(side*8.3,1.08,accent,.91,1.51,.98);
            point(side*8.3,.22,0x192132,1.02,.41,1.07);
            point(side*8.3,2.3,floorName,1.13,.52,1,.493);
          }else if(j%3===1&&track.curve(s)*side<.028){
            const body=[0x495c84,0x904047,0xcec5c1,0x272e42][j%4];
            point(side*11,.62,body,4.28,.71,2.09);
            point(side*11,1.14,0x172339,2.46,.65,1.97);
            point(side*11,1.45,body,2.28,.105,1.97);
            point(side*11,.19,0x11151c,3.9,.26,1.98);
            point(side*8.83,.56,0x151b26,.075,.31,1.94);
            point(side*8.78,.44,0xaab8cf,.065,.17,.55);
            point(side*11,1.23,body,.094,.43,1.99);
            for(const k of [-1,1]){
              point(side*8.76,.79,j%2?solid(0xe14e4d,true):0xc0c6d3,.11,.14,.4,k*.7);
              point(side*11,.37,0x0c101c,3.73,.63,.24,k*.994);
              point(side*11,.43,body,2.08,.46,.28,k);
              point(side*11,.82,0x293449,3.99,.065,.2,k);
            }
          }
        }
      }
      for(const [mat,items] of batches){
        const all=new T.InstancedMesh(mat.map?new T.PlaneGeometry(1,1):new T.BoxGeometry(1,1,1),mat,items.length);
        items.forEach((v,i)=>all.setMatrixAt(i,v));all.instanceMatrix.needsUpdate=true;scene.add(all);
      }

      const flag=sign('ФИНИШ',track.color,'#191a26',110);
      for(const side of [-1,1]){
        const b=track.at(0,side*6.95);
        box(scene,b.x,2,b.z,.47,4,.48,accent);
        panel(scene,b.x,2.52,b.z+.26,2.92,.68,-b.a,flag).rotation.z=side*PI/2;
      }
      player=coupe(false);ghost=coupe(true);
      const rubber=solid(0x151b26);
      prints=new T.InstancedMesh(new T.BoxGeometry(.213,.004,.8),rubber,256);
      prints.count=0;scene.add(prints);trailIndex=0;previous=null;
      smoke=Array.from({length:calm?0:24},()=>panel(scene,0,-5,0,1,1,0,halo('#dce5f7bc')));
    }
    function placeCar(car,s,lane,angle,lean,steer){
      const p=road.at(s,lane);
      car.root.position.set(p.x,0,p.z);car.root.rotation.y=-p.a-angle;
      car.body.rotation.z=lean*.058;
      for(const wheel of car.wheels){
        wheel.rotation.set(-s/.427,wheel.position.z<0?steer*.38:0,0,'YXZ');
      }
      return p;
    }
    function draw(car,menu){
      if(road!==car.track)build(car.track);
      const {s,lane,heading,slip,steer,rival}=car;
      const p=placeCar(player,s,lane,heading+slip,slip,slip*2-steer);
      const gap=abs(rival-s);
      if(gap>12 || !car.passSide)car.passSide=lane>1.3?-1:1;
      const ghostLane=mix(2.33,clamp(lane+car.passSide*3.35,-5.7,5.7),clamp((12-gap)/6,0,1));
      ghost.root.visible=!menu&&!car.school&&rival<car.finish+11&&abs(s-rival)<55;
      if(ghost.root.visible)placeCar(ghost,rival,ghostLane,road.curve(rival)*4,road.curve(rival)*6,0);
      kit.poseWalker(runner,calm?0:car.time,0,skin);
      // Sit low behind the wheel, with Iskra looking into the next corner.
      runner.userData.torso.rotation.x=-.44;
      runner.userData.head.rotation.x+=.44;
      runner.userData.head.rotation.y+=steer*.32;
      const portrait=camera.aspect<.82;
      paint.position.set(p.x,3.24,p.z+1);
      const aim=road.at(s+(menu?0:4.7),lane*.85);
      const back=road.at(s-(menu?0:portrait?8.23:7.15),lane*.58);
      camera.fov=menu?(portrait?54:47):portrait?73:63;
      if(menu){
        camera.position.set(p.x-(portrait?5.64:4.68),portrait?3.34:2.25,p.z+(portrait?8.41:5.54));
        camera.lookAt(p.x,.92,p.z);
        camera.setViewOffset(canvas.width,canvas.height,portrait?0:-canvas.width*.199,portrait?canvas.height*.205:canvas.height*.025,canvas.width,canvas.height);
      }else{
        camera.clearViewOffset();
        camera.position.set(back.x,portrait?3.5:3.18,back.z);
        camera.lookAt(aim.x,portrait?.69:.36,aim.z);
      }
      camera.updateProjectionMatrix();
      if(previous!==null && s<previous){prints.count=0;trailIndex=0;previous=null}
      if(previous===null || s-previous>.48){
        previous=s;
        if(car.drifting)for(const side of [-1,1]){
          const a=p.a+heading+slip;
          const x=p.x+side*.97*cos(a)-1.51*sin(a),z=p.z+side*.97*sin(a)+1.51*cos(a);
          const m=prints.matrix;m.makeRotationY(-p.a-heading);m.setPosition(x,.02,z);
          prints.setMatrixAt(trailIndex++%256,m);
          prints.count=min(256,trailIndex);prints.instanceMatrix.needsUpdate=true;
          if(smoke.length){
            const puff=smoke[trailIndex%smoke.length];puff.userData.birth=s;puff.position.set(x,.35,z);
          }
        }
      }
      for(const puff of smoke){
        const age=(s-puff.userData.birth)/6;
        puff.visible=age>=0&&age<1&&!menu;
        if(puff.visible){puff.quaternion.copy(camera.quaternion);puff.position.y=.35+age*.64;puff.material.opacity=.64*(1-age);puff.scale.setScalar(.51+age*1.4)}
      }
      renderer.render(scene,camera);
    }
    return {
      draw,
      size(w,h){renderer.setPixelRatio(min(devicePixelRatio,1.6,Math.sqrt(1360000/(w*h))));renderer.setSize(w,h,false);camera.aspect=w/h},
      dispose(){release();renderer.dispose()}
    };
  }
  // Project the same centreline and lane offsets when WebGL is unavailable.
  function stage2D(canvas){
    const c=canvas.getContext('2d');
    function size(w,h){
      const f=min(devicePixelRatio,1.65);canvas.width=w*f;canvas.height=h*f;
    }
    function draw(car,menu){
      const w=canvas.width,h=canvas.height,track=car.track;
      const origin=track.at(car.s,car.lane*.58);
      const focus=min(w*1.04,h*.87),horizon=h*(menu&&w<h?.185:.394);
      const cx=w*(menu&&w>h?.74:menu?.575:.5);
      const scale=focus/7.9;
      const eye=(menu&&w<h?.20:.30)*h/scale;
      const bg=c.createLinearGradient(0,0,0,h);
      bg.addColorStop(0,'#2d3647');bg.addColorStop(.4,'#101523');bg.addColorStop(.44,'#4e5565');bg.addColorStop(1,'#202737');
      c.fillStyle=bg;c.fillRect(0,0,w,h);
      function poly(fill,...p){
        c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();
        c.fillStyle=fill;c.fill();
      }
      function proj(s,lane){
        const p=track.at(s,lane),x=p.x-origin.x,z=p.z-origin.z,a=origin.a;
        const d=7.9+x*sin(a)-z*cos(a),k=focus/max(1,d);
        return {x:cx+(x*cos(a)+z*sin(a))*k,y:horizon+eye*k,k,d};
      }
      function vehicle(s,lane,slip,rival){
        const {x,y,k}=proj(s,lane);
        c.save();c.translate(x,y);c.scale(k,k);c.rotate(slip*.1);
        c.fillStyle='#0a0c17aa';c.beginPath();c.ellipse(0,.12,1.65,.32,0,0,2*PI);c.fill();
        const color=rival?'#4278f7':'#ffc129',u=slip*1.2;
        c.fillStyle='#141824';c.fillRect(-1.1,-.58,.42,.67);c.fillRect(.68,-.58,.42,.67);
        poly(color,-1.16,-.16,-1.2,-1,u-.72,-1.64,u+.75,-1.64,1.2,-1,1.16,-.16);
        poly('#29384c',-.86,-1.11,u-.66,-1.55,u+.65,-1.55,.89,-1.11);
        if(!rival){
          c.fillStyle='#d5b17d';
          for(const j of [-1,1])poly('#b08455',u+j*.12,-1.6,u+j*.20,-1.91,u+j*.26,-1.6);
        }
        c.fillStyle='#141925';c.fillRect(-1.18,-1.14,2.36,.1);c.fillRect(-1.11,-.86,2.22,.39);c.fillRect(-1.15,-.29,2.3,.19);
        c.fillStyle='#ff2739';c.shadowColor='#ff3340';c.shadowBlur=14;
        for(const j of [-1,1])c.fillRect(j*.69-.33,-.74,.66,.097);
        c.shadowBlur=0;c.fillStyle='#ffffeb';c.fillRect(-.38,-.58,.76,.236);
        c.scale(.002,.002);c.font='900 83px Arial';c.fillStyle='#1b1b2c';c.textAlign='center';c.fillText(rival?'НИКИТА':'ИСКРА',0,-200,340);
        c.restore();
      }
      let far=car.s+4;
      while(far<car.s+50 && proj(far+1,0).d>proj(far,0).d)far++;
      for(let j=floor(far);j>car.s-7;j--){
        const l=proj(j,-7),r=proj(j,7),n=proj(j-1,-7),m=proj(j-1,7);
        poly(j%7?'#434957':'#515768',l.x,l.y,r.x,r.y,m.x,m.y,n.x,n.y);
        for(const [a,b] of [[l,n],[r,m]]){
          poly(j%2?track.color:'#202436',a.x,a.y,b.x,b.y,b.x,b.y-b.k*.64,a.x,a.y-a.k*.64);
          if(j%8===0){
            c.fillStyle='#586174';c.fillRect(a.x-a.k*.4,a.y-a.k*6,a.k*.8,a.k*6);
            c.fillStyle=track.color;c.fillRect(a.x-a.k*.4,a.y-a.k*2,a.k*.8,a.k*1.3);
          }
        }
        if(j%8===0){
          const p=proj(j,0);c.fillStyle='#dfedff';c.shadowColor='#cceaff';c.shadowBlur=14;
          c.fillRect(p.x-p.k*2.7,p.y-p.k*(eye+2.7),p.k*5.4,p.k*.11);c.shadowBlur=0;
          poly('#ffe68f',p.x,p.y-.5*p.k,p.x+p.k*.68,p.y,p.x,p.y-.15*p.k,p.x-p.k*.68,p.y);
        }
      }
      if(!car.school&&!menu&&car.rival>car.s&&car.rival<far)vehicle(car.rival,2,0,true);
      if(car.drifting)for(const side of [-.9,.9]){
        const a=proj(car.s,car.lane+side),b=proj(car.s-5,car.lane+side);
        poly('#161b25',a.x,a.y,b.x,b.y,b.x+.23*b.k,b.y,a.x+.23*a.k,a.y);
      }
      vehicle(car.s,car.lane,car.slip,false);
    }
    return {draw,size,dispose(){}};
  }
  function motor(){
    const a=new AudioContext(),osc=a.createOscillator(),gain=a.createGain(),filter=a.createBiquadFilter();
    const noise=a.createBufferSource(),brake=a.createGain();
    osc.type='sawtooth';gain.gain.value=0;filter.frequency.value=220;
    osc.connect(filter).connect(gain).connect(a.destination);osc.start();
    const b=a.createBuffer(1,a.sampleRate,a.sampleRate),data=b.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    noise.buffer=b;noise.loop=true;noise.connect(brake).connect(a.destination);brake.gain.value=0;noise.start();
    return {
      update(car){
        const t=a.currentTime;
        gain.gain.setTargetAtTime(car?.058:0,t,.05);
        osc.frequency.setTargetAtTime(38+(car?.speed||0)*3.65+abs(car?.slip||0)*18,t,.06);
        brake.gain.setTargetAtTime(car?.impact>.68?.078:car?.drifting?.026:0,t,.04);
      },
      dispose(){a.close()}
    };
  }
  const markup=`
  <style>
  #drift{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;overflow:hidden;padding:0;border:0;margin:0;color:#fffbf4;touch-action:none;background:#171e30;font:520 17px/1.26 Onest,Arial,sans-serif;--pad:clamp(16px,3vw,52px);--top:max(18px,env(safe-area-inset-top));--bot:max(17px,env(safe-area-inset-bottom))}
  #drift [hidden]{display:none!important}
  #drift button{font:650 16px/1.15 Onest,Arial,sans-serif;border:1px solid #fff3;border-radius:14px;min-height:46px;color:#fff;padding:.7em 1.15em;background:#151d2dcc;box-shadow:none;white-space:nowrap;touch-action:none}
  #drift button:active,#drift button.down,#drift button.primary{background:#ffda42;color:#1c1926;border-color:transparent}
  #drift .dWorld,#drift .dMenu,#drift .dHud{position:absolute;inset:0;width:100%;height:100%;display:block}
  #drift .dMenu{background:linear-gradient(90deg,#090e1bed, #090e1b77 42%,transparent 69%),linear-gradient(0deg,#070d1add,transparent 35%)}
  #drift .dSpeaker{position:absolute;inset:auto auto 12% 1%;height:min(75vh,58vw);width:min(54vh,37vw);pointer-events:none;mask-image:linear-gradient(black 63%,transparent 98%)}
  #drift .dBrief{position:absolute;left:var(--pad);top:var(--top);max-width:54vw;text-shadow:0 2px 8px #000b}
  #drift .dEyebrow{font-weight:620;font-size:clamp(13px,1.2vw,17px);color:#ffe27d;letter-spacing:.04em}
  #drift h2{font:720 clamp(24px,4.2vw,68px)/1.07 Unbounded,Onest,sans-serif;letter-spacing:-.043em;margin:.23em 0;white-space:normal;color:inherit}
  #drift .dSpeak{position:absolute;left:var(--pad);bottom:calc(18vh + 18px);width:min(380px,34vw);background:linear-gradient(0deg,#0b1222ed,#0b12227d);box-shadow:0 8px 55px #0b122279;padding:14px 18px;border-radius:15px;font-size:clamp(15px,1.4vw,20px)}
  #drift .dSpeak b{display:block;color:#ffdc5a;font-size:.86em;margin-bottom:5px}
  #drift .dActions{display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-end;align-items:center}
  #drift .dActions button{font-size:clamp(15px,1.5vw,20px);min-height:54px}
  #drift .dGarage{position:absolute;bottom:calc(var(--bot) + 1vh);right:var(--pad);left:var(--pad);display:flex;align-items:flex-end;justify-content:space-between;gap:16px}
  #drift .dLevels{display:flex;gap:8px;margin:9px 0 0}
  #drift .dLevels button{padding:10px 19px;font-size:19px}
  #drift button[aria-pressed=true]{background:#faf9f2;color:#1b2030}
  #drift .dTrack{font-weight:650;font-size:18px}
  #drift .dRecord{font-size:14px;color:#d9e3f2;padding-left:9px}
  #drift .dClose,#drift .dPause{position:absolute;right:var(--pad);top:var(--top);width:46px;padding:0;font-size:24px;z-index:2}
  #drift .dHud{pointer-events:none;background:linear-gradient(0deg,#101422ba,transparent 20%,transparent 77%,#101422b9);font-variant-numeric:tabular-nums;text-shadow:0 2px 8px #0b1021}
  #drift .dHud button{pointer-events:auto}
  #drift .dScore,#drift .dLap{position:absolute;top:var(--top);left:var(--pad);font-size:clamp(13px,1.5vw,18px)}
  #drift .dScore strong{display:block;font:800 clamp(22px,3.8vw,52px)/1.2 Unbounded,sans-serif;color:#ffdc59}
  #drift .dLap{left:auto;right:calc(var(--pad) + 65px);text-align:right}
  #drift .dLap b{display:block;line-height:1.55}
  #drift .dLine{position:absolute;top:calc(var(--top) + 74px);left:auto;right:var(--pad);width:min(14vw,165px);height:auto}
  #drift .dHint{position:absolute;top:calc(var(--top) + 5px);left:50%;transform:translateX(-50%);text-align:center;min-width:170px;font-size:clamp(16px,1.5vw,23px)}
  #drift .dHint b{display:block;font:650 clamp(20px,2.5vw,40px)/1.25 Unbounded,sans-serif;color:#fff9eb}
  #drift .dHint span{font-size:.92em;display:inline-block;background:#0a1226ce;border-radius:9px;padding:5px 12px;margin-top:5px}
  #drift .dGain{position:absolute;top:34%;left:50%;transform:translateX(-50%);font:730 clamp(19px,2.1vw,36px)/1 Unbounded,sans-serif;color:#ffdc59;white-space:nowrap}
  #drift .dGear{position:absolute;left:50%;bottom:var(--bot);transform:translateX(-50%);text-align:center}
  #drift .dGear strong{font:720 clamp(20px,2.7vw,38px)/1.2 Unbounded,sans-serif}
  #drift .dGear small{display:block;font-size:13px}
  #drift .dPad{position:absolute;left:var(--pad);right:var(--pad);bottom:var(--bot);display:flex;align-items:end;gap:9px}
  #drift .dPad button{width:clamp(60px,8vw,100px);height:clamp(60px,8vw,100px);font-size:31px;padding:2px;border-radius:22px;border-width:2px}
  #drift .dPad [data-input=drift]{margin-left:auto;background:#ffdc4a;color:#181928;font-size:clamp(15px,1.6vw,22px);width:clamp(103px,15vw,180px)}
  #drift .dPad [data-input=drift].down{background:#ff982e}
  #drift .dModal{position:absolute;inset:0;display:grid;place-content:center;background:#080e1dbd;text-align:center;padding:20px}
  #drift .dModal .dActions{justify-content:center;margin-top:25px}
  #drift .dModal p{margin:8px auto 0;max-width:510px}
  @media(max-aspect-ratio: 82/100){
    #drift .dMenu{background:linear-gradient(0deg,#0b1224 3%,#0b1224b9 42%,transparent 68%,#0b1224a8)}
    #drift .dBrief{max-width:calc(100% - 85px)}
    #drift h2{font-size:clamp(22px,6.6vw,40px)}
    #drift .dSpeaker{left:-13%;height:49%;bottom:14%;width:73%}
    #drift .dSpeak{left:auto;right:var(--pad);bottom:calc(33% - 2vh);width:47%;box-shadow:none;background:#0c1323bf;font-size:clamp(14px,1.9vh,18px);padding:11px 12px}
    #drift .dGarage{flex-direction:column;align-items:stretch;gap:12px}
    #drift .dLevels button{flex:1;min-height:42px}
    #drift .dActions{flex-wrap:nowrap}
    #drift .dActions button{flex:1;padding:9px 6px;font-size:15px;min-height:48px}
    #drift .dHint{top:calc(var(--top) + 85px);width:72%}
    #drift .dLine{top:calc(var(--top) + 65px);width:19vw}
    #drift .dGear{bottom:calc(var(--bot) + 80px)}
    #drift .dModal .dActions{flex-wrap:wrap}
  }
  @media(min-aspect-ratio:82/100) and (max-height:560px){
    #drift .dBrief{display:none}
    #drift .dGarage{bottom:var(--bot)}
    #drift .dSpeak{font-size:13px;bottom:108px;padding:8px 10px;width:40vw}
    #drift .dSpeaker{height:72vh;bottom:18%}
    #drift .dGarage button{min-height:40px;padding:7px 12px}
    #drift .dRecord{font-size:12px}
    #drift .dTrack{font-size:15px}
    #drift .dHint{top:var(--top);font-size:13px}
    #drift .dHint b{font-size:17px}
    #drift .dActions{gap:6px}
  }
  </style>
  <canvas class="dWorld" aria-label="Закрытая подземная парковка"></canvas>
  <div class="dMenu">
    <canvas class="dSpeaker" aria-label="Никита"></canvas>
    <div class="dBrief"><div class="dEyebrow">ПОДЗЕМНАЯ ПАРКОВКА</div></div>
    <div class="dSpeak"><b>Никита · дрифт-мастер</b><span></span></div>
    <div class="dGarage">
      <div><span class="dTrack"></span><span class="dRecord"></span><div class="dLevels" aria-label="Этаж парковки">
      <button data-level="0">−2</button><button data-level="1">−3</button><button data-level="2">−4</button></div></div>
      <div class="dActions"><button id="driftLearn">Тренировка</button><button id="driftRace" class="primary">Гонка с Никитой</button></div>
    </div>
    <button class="dClose" aria-label="Выйти с парковки">×</button>
  </div>
  <div class="dHud" hidden>
    <div class="dScore"><span></span><strong>0</strong></div>
    <div class="dLap"><b></b><span></span></div>
    <canvas class="dLine" width="300" height="300" aria-label="Схема трассы"></canvas>
    <div class="dHint"><b></b><span></span></div>
    <div class="dGain"></div>
    <button class="dPause" aria-label="Пауза">Ⅱ</button>
    <div class="dGear"><strong></strong><small>км/ч</small></div>
    <div class="dPad"><button data-input="left" aria-label="Руль влево">←</button><button data-input="right" aria-label="Руль вправо">→</button><button data-input="drift">Занос</button></div>
  </div>
  <div class="dModal" hidden><div class="dEyebrow"></div><h2></h2><p></p><div class="dActions">
    <button class="dExit">Выйти</button><button class="dBack">К трассам</button><button id="driftContinue" class="primary">Продолжить</button>
  </div></div>`;
  function open(opts={}){
    if(document.getElementById('drift'))return;
    const dialog=document.createElement('dialog');
    dialog.id='drift';dialog.setAttribute('aria-label','Дрифт с Никитой');dialog.innerHTML=markup;
    document.body.append(dialog);dialog.showModal();
    const el=sel=>dialog.querySelector(sel),group=sel=>[...dialog.querySelectorAll(sel)];
    const menu=el('.dMenu'),hud=el('.dHud'),modal=el('.dModal'),go=el('#driftContinue');
    const map=el('.dLine').getContext('2d'),coach=el('.dSpeaker'),buttons=group('[data-input]');
    const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const touch=navigator.maxTouchPoints>0 || matchMedia('(pointer:coarse)').matches;
    const controller=new AbortController(),signal=controller.signal;
    let world=el('.dWorld'),view,portrait,audio,frame,last,car,level=clamp(-opts.floor-2||0,0,2);
    let status='garage',countdown=0,records={},pending=0;
    const saveKey='iskra.drift.v1';
    try{const saved=JSON.parse(localStorage.getItem(saveKey));if(saved&&typeof saved==='object')records=saved}catch{}
    const keys=new Set(),pointers=new Map();
    function listen(target,name,fn){target.addEventListener(name,fn,{capture:true,signal})}
    function sound(){return typeof opts.sound==='function'?opts.sound():opts.sound}
    function reset(){
      keys.clear();pointers.clear();buttons.forEach(b=>b.classList.remove('down'));audio?.update(null);
    }
    function mode(s){
      status=dialog.dataset.mode=s;
      menu.hidden=s!=='garage';hud.hidden=s!=='race';modal.hidden=!['paused','finish'].includes(s);
      if(menu.hidden&&portrait){portrait();portrait=null}
      reset();
    }
    function flat(){
      view?.dispose();
      const c=document.createElement('canvas');c.className='dWorld';world.replaceWith(c);world=c;
      view=stage2D(c);dialog.dataset.renderer='2d';
    }
    function resize(){
      view.size(dialog.clientWidth,dialog.clientHeight);
      if(car)view.draw(car,status==='garage');
    }
    function garage(index){
      level=index;
      const track=circuit(level);
      mode('garage');dialog.dataset.floor=String(-2-level);
      car=race(track,false);
      for(const b of group('[data-level]'))b.setAttribute('aria-pressed',String(+b.dataset.level===level));
      el('.dTrack').textContent=track.name;
      el('.dRecord').textContent=records[level]?'Рекорд '+records[level]+' очков':'Цель '+track.goal+' очков';
      el('.dSpeak span').textContent=[
        'Искра, газ автоматический. На повороте рули и зажми '+(touch?'«Занос»':'пробел')+'. На прямой отпусти.',
        'Здесь два поворота подряд. Перед вторым отпусти ручник и переложи руль.',
        'В шпильках держись ближе к центру. Заденешь борт — потеряешь скорость и серию.'
      ][level];
      if(!portrait)portrait=window.iskraNikita?.mount(coach,{sound:!!sound(),line:el('.dSpeak span')});
      try{resize()}catch(err){
        if(dialog.dataset.renderer==='2d')throw err;
        console.warn('Запасной вид парковки',err);flat();resize();
      }
      el('#driftRace').focus({preventScroll:true});
    }
    function start(school){
      if(sound()&&!audio&&window.AudioContext)try{audio=motor()}catch{}
      car=race(car.track,school);
      mode('race');countdown=calm?0:1.75;pending=0;last=performance.now();
      el('.dScore span').textContent=school?'За занос':'Цель '+car.track.goal;
      show();view.draw(car,false);
    }
    function pause(){
      if(status!=='race')return;
      mode('paused');
      el('.dModal .dEyebrow').textContent='Этаж −'+(level+2)+' · '+car.track.name;
      el('.dModal h2').textContent='Пауза';
      el('.dModal p').textContent=touch?'Рули стрелками и удерживай «Занос» в повороте.':'Руль — A и D или стрелки. Пробел — занос. S или ↓ — тормоз.';
      go.textContent='Продолжить';go.focus();
    }
    function resume(){
      if(status!=='paused')return;
      mode('race');last=performance.now();
    }
    function finish(){
      mode('finish');
      const score=floor(car.score),won=car.rival<car.finish&&score>=car.track.goal;
      const best=score>(records[level]||0);
      if(!car.school&&best){
        records[level]=score;
        try{localStorage.setItem(saveKey,JSON.stringify(records))}catch{}
      }
      el('.dModal .dEyebrow').textContent=car.track.name+'  ·  '+car.time.toFixed(1).replace('.',',')+' с  ·  '+score+' очков'+(!car.school&&best?'  ·  Новый рекорд':'');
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
      status='closed';controller.abort();watch.disconnect();cancelAnimationFrame(frame);
      portrait?.();audio?.dispose();view.dispose();dialog.close();dialog.remove();opts.close?.();
    }
    function show(){
      const {s,speed,track,school,impact,drifting,chain,rival,score}=car;
      const curve=track.curve(s+speed*.28),side=curve>0?'→':'←';
      const bend=abs(curve)>.0165;
      const hint=el('.dHint b'),sub=el('.dHint span');
      el('.dGear strong').textContent=round(speed*3.6);
      el('.dScore strong').textContent=floor(score);
      el('.dLap b').textContent=school?'Тренировка':'Круг '+min(2,1+floor(s/track.length))+' из 2';
      el('.dLap span').textContent=school?track.name:(s>=rival?'Впереди ':'До Никиты ')+round(abs(s-rival))+' м';
      hint.textContent=countdown>0?'Старт через '+Math.ceil(countdown):bend?(curve>0?'Направо  →':'←  Налево'):speed<5?'Старт!':'Прямо';
      sub.textContent=countdown>0?(school?'Один круг':'Обгони Никиту и набери '+track.goal+' очков'):
        bend?(touch?'Руль '+side+' и «Занос»':side+' и пробел'):car.time<2?(touch?'Газ автоматически':'Руль ← → · Занос — пробел'):'Отпусти ручник';
      sub.hidden=!school&&!bend&&car.time>2.6;
      el('.dGain').textContent=impact>0?'Борт!':drifting?'Занос ×'+(1+min(2,chain*.66)).toFixed(1).replace('.',','):'';
      map.clearRect(0,0,300,300);map.save();map.translate(150,150);map.scale(3.1,3.1);map.beginPath();
      for(const p of track.path)map.lineTo(p.x,p.z);
      map.strokeStyle='#071123c7';map.lineWidth=7;map.stroke();
      map.strokeStyle='#f6fbffee';map.lineWidth=2;map.stroke();
      function marker(d,color){
        const p=track.at(d);
        map.beginPath();map.arc(p.x,p.z,3.85,0,PI*2);map.fillStyle=color;map.fill();map.lineWidth=1.2;map.strokeStyle='#10182c';map.stroke();
      }
      if(!school)marker(rival,'#60bfff');
      marker(s,'#ffde47');map.restore();
    }
    const input={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'drift',KeyS:'slow',ArrowDown:'slow'};
    function pressed(key){return keys.has(key)||Array.from(pointers.values()).includes(key)}
    function loop(now){
      frame=requestAnimationFrame(loop);
      if(status!=='race')return;
      const dt=clamp((now-last)/1000,0,.135);
      last=now;
      if(countdown>0)countdown-=dt;
      else{
        const steer=Number(pressed('right'))-Number(pressed('left'));
        pending+=dt;
        while(pending>=1/90&&car.s<car.finish){
          drive(car,1/90,steer,pressed('drift'),pressed('slow'));pending-=1/90;
        }
      }
      for(const b of buttons)b.classList.toggle('down',pressed(b.dataset.input));
      audio?.update(sound()?car:null);show();view.draw(car,false);
      if(car.s>=car.finish)finish();
    }
    el('#driftLearn').onclick=()=>start(true);el('#driftRace').onclick=()=>start(false);
    go.onclick=()=>status==='paused'?resume():start(false);
    el('.dBack').onclick=()=>garage(level);
    el('.dClose').onclick=el('.dExit').onclick=exit;
    el('.dPause').onclick=pause;
    group('[data-level]').forEach(b=>b.onclick=()=>garage(+b.dataset.level));
    for(const b of buttons){
      b.onpointerdown=e=>{
        if(status!=='race')return;
        e.preventDefault();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,b.dataset.input);
      };
      b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>pointers.delete(e.pointerId);
    }
    listen(window,'blur',e=>{if(e.target===window)pause()});
    listen(document,'visibilitychange',()=>{if(document.hidden)pause()});
    function escape(){
      if(status==='race')pause();else if(status==='paused')resume();else if(status==='finish')garage(level);else exit();
    }
    dialog.oncancel=e=>{e.preventDefault();escape()};
    listen(window,'keydown',e=>{
      e.stopImmediatePropagation();
      if(e.code==='Escape'||e.code==='KeyP'&&(status==='race'||status==='paused')){
        e.preventDefault();if(!e.repeat)escape();return;
      }
      if(status==='race'){
        e.preventDefault();if(input[e.code])keys.add(input[e.code]);
      }
    });
    listen(window,'keyup',e=>{e.stopImmediatePropagation();keys.delete(input[e.code])});
    if(window.iskraInteriorKit&&world.getContext('webgl2',{antialias:true})){
      try{
        view=stage3D(world,window.iskraInteriorKit,opts.skin||0,calm);
        dialog.dataset.renderer='3d';
        listen(world,'webglcontextlost',e=>{e.preventDefault();pause();flat();resize()});
      }catch(err){console.warn('Запасной вид парковки',err);flat()}
    }else flat();
    const watch=new ResizeObserver(resize);watch.observe(dialog);
    garage(level);frame=requestAnimationFrame(loop);
  }
  window.iskraDrift={open};
})();
