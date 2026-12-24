// The backboard faces +Z. One unit = one metre; origins are under the rim.
window.iskraSports.basketball = {
  title:'Баскетбол', place:'Крыша · Москва',
  intro:'На 2-й и 4-й точках зови Никиту на заслон или после финта пасуй за дугу. На блоке отбей ему мяч, при промахе зови на добивание. На 3-й или 5-й поймай Павла в ловушку.',
  controls:touch=>(touch?'Зажми экран':'Зажми пробел или кнопку мыши')+
    ' и отпусти на жёлтом. При сближении попробуй финт'+(touch?'.':' (F).')+
    ' Для стенки дай пас'+(touch?'':' (R)')+'. Блок'+(touch?'':' (B)')+' на жёлтом, затем ← или → к Никите.'+
    (touch?'':' Q — заслон в атаке, ловушка в защите.'),
  create({T,scene,camera,canvas,ui,options,style,touch,reduce,eco,score,finish,tone,person,goat}){
    const {sin,cos,min,max,hypot,abs,PI}=Math, tau=2*PI;
    const clamp=n=>max(0,min(1,n));
    function smooth(n){n=clamp(n);return n*n*(3-2*n)}
    const mix=(a,b,t)=>a+(b-a)*t;
    let seed=1199;
    const rng=()=>(seed=seed*16807%2147483647)/2147483647;
    const hoopY=3.05, rim=.235, ballR=.12, boardZ=-.375, mouth=1.575;
    function texture(w,h,paint,anisotropy=1){
      const c=document.createElement('canvas');
      c.width=w;c.height=h;
      paint(c.getContext('2d'),w,h);
      const map=new T.CanvasTexture(c);
      map.colorSpace='srgb';map.anisotropy=anisotropy;
      return map;
    }
    function gradient(g,x,y,w,h,stops){
      const s=g.createLinearGradient(x,y,x+w,y+h);
      for(const [at,col] of stops)s.addColorStop(at,col);
      return s;
    }
    function add(geo,mat,x=0,y=0,z=0){
      const mesh=new T.Mesh(geo,mat);
      scene.add(mesh);mesh.position.set(x,y,z);
      return mesh;
    }
    const basic=opts=>new T.MeshBasicMaterial(opts);
    const lit=opts=>new T.MeshLambertMaterial(opts);
    // Geometry common to the railings, bench planks and basket is packed by finish.
    const groups=[[],[]],cube=new T.BoxGeometry(1,1,1);
    function solid(geo,color,x,y,z,rot=0,light=false,w=1,h=1,d=1){
      groups[+light].push({geo,color,x,y,z,rot,w,h,d});
    }
    function box(x,y,z,w,h,d,c,light=false,rot=0){
      solid(cube,c,x,y,z,rot,light,w,h,d);
    }
    function pack(){
      // Write directly into the two final meshes. Only axis-aligned box
      // faces are scaled, so their normals need just the X rotation.
      const tint=new T.Color();
      for(const [light,parts] of groups.entries()){
        const size=parts.reduce((n,p)=>n+p.geo.attributes.position.count,0);
        const mesh=new T.BufferGeometry(),indices=[];
        function attribute(name){
          const attr=new T.Float32BufferAttribute(size*3,3);
          mesh.setAttribute(name,attr);
          return attr;
        }
        const pos=attribute('position'),color=attribute('color'),normal=!light&&attribute('normal');
        let offset=0;
        for(const {geo,color:hex,x,y,z,rot,w,h,d} of parts){
          const {position:p,normal:n}=geo.attributes,s=sin(rot),c=cos(rot);
          tint.setHex(hex);
          for(const i of geo.index.array)indices.push(offset+i);
          for(let i=0;i<p.count;i++,offset++){
            const py=p.getY(i)*h,pz=p.getZ(i)*d;
            pos.setXYZ(offset,x+p.getX(i)*w,y+c*py-s*pz,z+s*py+c*pz);
            color.setXYZ(offset,tint.r,tint.g,tint.b);
            if(normal)normal.setXYZ(offset,n.getX(i),c*n.getY(i)-s*n.getZ(i),s*n.getY(i)+c*n.getZ(i));
          }
        }
        mesh.setIndex(indices);add(mesh,(light?basic:lit)({vertexColors:true}));
        parts.length=0;
      }
    }
    // A wide, continuous dusk gradient. Windows, rooftops and towers stand
    // in front of this sky as separate geometry, also visible on the wings.
    function sunset(){
      const sky=texture(eco?1024:1536,eco?384:576,(g,width,height)=>{
        const w=2048,h=768;
        g.scale(width/w,height/h);
        g.fillStyle=gradient(g,0,0,0,h,[[0,'#101531'],[.32,'#253262'],[.56,'#5d67a8'],
          [.69,'#bb82a4'],[.77,'#ffb381'],[.815,'#f57874'],[.92,'#653660'],[1,'#213251']]);
        g.fillRect(0,0,w,h);
        for(let i=0;i<620;i++){
          g.fillStyle='rgba(255,244,226,'+rng()*.7+')';
          g.fillRect(w*rng(),520*rng(),1.1,1.15);
        }
        const x=866,y=534;
        const glow=g.createRadialGradient(x,y,0,x,y,220);
        glow.addColorStop(0,'#fffada');glow.addColorStop(.14,'#ffd688c7');
        glow.addColorStop(.55,'#ff815550');glow.addColorStop(1,'#fc5c3500');
        g.fillStyle=glow;g.fillRect(0,0,w,h);
        g.fillStyle='#fffbda';
        g.beginPath();g.ellipse(x,y,11.8,20,0,0,tau);g.fill();
        for(let i=0;i<55;i++){
          const X=rng()*w,Y=300+rng()*260;
          for(let j=0;j<20;j++){
            const t=rng()*2-1;
            g.fillStyle=j<12?'#38275b10':'#ffc69513';
            g.beginPath();
            g.ellipse(X+t*60,Y+t*6+(j<12?-5:2)+rng()*8,3+40*rng(),1+5*rng(),.09,0,tau);
            g.fill();
          }
        }
        // Long, pale tails high over the river.
        for(const [u,v] of [[790,445],[1380,460],[420,405]]){
          g.strokeStyle=gradient(g,u,v,126,-30,[[0,'#fff3df00'],[1,'#fff3dfb2']]);
          g.lineWidth=1.5;g.beginPath();g.moveTo(u,v);g.lineTo(u+126,v-30);g.stroke();
        }
      });
      const p=[],uv=[],ix=[];
      for(let i=0;i<=80;i++){
        const a=i/80*4.8-2.4,x=116*sin(a),z=-116*cos(a);
        p.push(x,-27,z,x,101,z);uv.push(i/80,0,i/80,1);
        const j=i*2;if(i)ix.push(j-2,j,j+1,j-2,j+1,j-1);
      }
      const skyGeo=new T.BufferGeometry();
      skyGeo.setAttribute('position',new T.Float32BufferAttribute(p,3));
      skyGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      skyGeo.setIndex(ix);
      add(skyGeo,basic({map:sky}));
      scene.background=new T.Color(0x41385e);
    }
    function skyline(){
      const windows=texture(384,384,(g,w,h)=>{
        // Mirror the cold sky above a thin copper horizon. Broad streaks
        // stay visible even on the most distant towers.
        g.fillStyle=gradient(g,0,0,0,h,[[0,'#a6b8da'],[.23,'#6477ae'],[.47,'#bd819a'],
          [.54,'#ffab72'],[.58,'#665e88'],[.72,'#215071'],[1,'#101e43']]);
        g.fillRect(0,0,w,h);
        for(const x of [3,13,29,34,49,61]){
          g.fillStyle=gradient(g,x*6,0,36,0,[[0,'#c3faff90'],[.42,'#c3faff00'],[1,'#0a103764']]);
          g.fillRect(x*6,0,36,h);
        }
        // The unlit panes already reflect the sky. Keep the same random
        // sequence for the towers, maple floor and ball that follow.
        for(let y=0;y<h;y+=6){
          const evening=rng()*.41;
          g.fillStyle='#12163978';g.fillRect(0,y,w,1.5);
          for(let x=0;x<w;x+=6){
            const light=rng()<evening,warm=rng()<.66;
            if(!light)continue;
            g.fillStyle=rng()<.2?'#cbfaff':warm?'#ffe5af':'#ffad67';
            g.fillRect(x,y+2,6,3);
          }
        }
        for(let x=0;x<w;x+=6){
          g.fillStyle=x%36?'#16234655':'#111938bd';
          g.fillRect(x,0,x%36?1:2,h);
          if(!(x%36)){g.fillStyle='#a8ecff95';g.fillRect(x+2,0,1,h)}
        }
        for(let y=36;y<h;y+=48){
          g.fillStyle='#101b39d8';g.fillRect(0,y,w,5);
          g.fillStyle='#ffb489c0';g.fillRect(0,y+4,w,1);
        }
        g.fillStyle='#fff';g.fillRect(0,0,6,6);
      },2);
      const pos=[],uv=[],color=[],idx=[];
      function facade(a,b,c,d,shade,at=.006,side=0,u=.994,v=.994){
        const j=pos.length/3;
        pos.push(...a,...b,...c,...d);idx.push(j,j+1,j+2,j,j+2,j+3);
        uv.push(at,u,at+side,u,at+side,v,at,v);
        for(let k=0;k<4;k++)color.push(...shade);
      }
      function tower(x,z,top,w,d=w,angle=0,turn=0,slope=0){
        const height=top+9, n=turn?28:1;
        const tint=.36+rng()*.42, base=rng()*.34, span=min(.56,w*.05);
        let last;
        for(let i=0;i<=n;i++){
          const f=i/n,a=angle+f*turn,c=cos(a),s=sin(a);
          const corners=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([r,t])=>
            [x+(r*w*c-t*d*s)/2, -9+height*f+slope*r*f, z+(r*w*s+t*d*c)/2]);
          if(last)for(let k=0;k<4;k++){
            const k1=(k+1)%4,sun=max(0,sin(a+k*PI/2-.16)),l=tint*(.55+.45*sun);
            facade(last[k],last[k1],corners[k1],corners[k],
              [l*(1+.48*sun),l,.14+l*.82],base,span,
              .98-(1-f+1/n)*min(.96,height/26),.98-(1-f)*min(.96,height/26));
          }
          last=corners;
        }
        facade(...last,[.15,.13,.24]);
      }
      for(let i=0;i<125;i++){
        const a=4*(i/124-.5),r=57+36*rng();
        tower(sin(a)*r,-cos(a)*r,-1+6*rng(),2+rng()*3.8,3,a);
      }
      for(let i=0;i<42;i++){
        const a=4*(i/41-.5),r=24+27*rng();
        tower(sin(a)*r,-cos(a)*r,-3+rng()*4,2+rng()*3.4,3,a);
      }
      // City cluster, the inclined crowns and the twisting tower.
      tower(9,-37,10,3.8,4,.28);
      tower(14,-46,17.1,4.3,4.1,-.38,0,1.4);
      tower(17.6,-44,13,4,3.9,.26,0,.65);
      tower(15,-38,8.5,4,3,-.48);
      tower(21,-40,12.1,3.5,3.5,.4,1.78);
      tower(26,-49,14,4.2,4.1,.32,0,-1.4);
      tower(30,-44,11,5,4,.34);
      tower(32,-44,13,2.4,3,.34);
      for(const [x,z,h] of [[-33,-35,7],[-42,-37,9],[-52,-23,10],[52,-28,9]]){
        tower(x,z,h,4,3,.7);
        tower(x+4,z+3,h*.75,3,2,.6);
      }
      // A stepped silhouette with a needle and a beacon on the west bank.
      for(let i=-2;i<=2;i++)tower(-13+i*2.7,-49,4+(2-abs(i))*1.6,2.9,3);
      tower(-13,-49,9.3,1.7);tower(-13,-49,10,.92);
      solid(new T.CylinderGeometry(.035,.48,3.1,8),0xd39b93,-13,11.55,-49);
      solid(new T.SphereGeometry(.14,6,6),0xff8585,-13,13.2,-49,0,true);
      for(let j=0;j<pos.length;j+=3){
        const mist=.23*clamp((hypot(pos[j],pos[j+2])-31)/50);
        color[j]+=.37*mist;color[j+1]+=.15*mist;color[j+2]+=.26*mist;
      }
      const geo=new T.BufferGeometry();
      for(const [key,data,size] of [['position',pos,3],['uv',uv,2],['color',color,3]])
        geo.setAttribute(key,new T.Float32BufferAttribute(data,size));
      geo.setIndex(idx);
      add(geo,basic({map:windows,vertexColors:true}));
    }
    function court(){
      const floor=texture(eco?1024:1536,eco?896:1344,(g,w,h)=>{
        g.fillStyle='#234868';g.fillRect(0,0,w,h);
        g.translate(w/2,h/6);g.scale(w/18,h/18);
        g.fillStyle='#af664e';g.fillRect(-7.5,-mouth,15,14);
        g.beginPath();g.arc(0,0,6.75,0,PI);g.lineTo(-6.75,-mouth);g.lineTo(6.75,-mouth);g.closePath();
        g.fillStyle='#d59062';g.fill();
        g.fillStyle='#1f4059';g.fillRect(-2.45,-mouth,4.9,5.8);
        for(let i=0;i<106;i++){
          const x=i*.17-9;
          for(let y=-6+rng()*2;y<15;y+=2.6){
            g.fillStyle=rng()<.5?'rgba(234,209,182,'+rng()*.14+')':'rgba(24,16,42,'+rng()*.17+')';
            g.fillRect(x,y,.17,2.6);
            g.strokeStyle='#16173930';g.lineWidth=.009;g.strokeRect(x,y,.17,2.6);
            // Keep the board layout and the seed for the ball's leather,
            // but draw one streak in three at this resolution.
            g.fillStyle='#ffefd52a';
            for(let j=0;j<12;j++){
              const u=rng(),v=rng(),length=rng();
              if(j%3===0)g.fillRect(x+u*.15,y+v*2,.019,length*.6);
            }
          }
        }
        // Varnished maple. Narrow growth rings, knots and rubber scuffs
        // are painted once, using no extra maps or changes to the ball seed.
        g.save();
        for(let j=0;j<106;j++){
          const x=j*.17-9,z=3.7+4.9*sin(13.72*j);
          g.lineWidth=.012;
          g.strokeStyle='#ffedbf42';g.beginPath();g.moveTo(x+.013,-1.57);g.lineTo(x+.013,12.42);g.stroke();
          for(let k=1;k<5;k++){
            const u=x+.029*k;
            g.beginPath();
            g.moveTo(u,-1.57);
            g.bezierCurveTo(u-.055,z-1.1,u+.043,z-.76,u+.014,z);
            g.bezierCurveTo(u-.05,z+.92,u+.061,z+1.37,u,12.42);
            g.strokeStyle=k%2?'#5a251831':'#ffe2a92b';g.stroke();
          }
          if(j%3===1){
            g.beginPath();g.ellipse(x+.083,z,.021,.14,.017,0,tau);
            g.strokeStyle='#60221537';g.stroke();
          }
        }
        for(let j=1;j<=68;j++){
          const x=3.96*sin(j*17.13),z=4.22+2.89*cos(8.71*j);
          g.lineWidth=.019+j%4*.006;g.strokeStyle=j%3?'#4120382e':'#fff4c83d';
          g.beginPath();g.arc(x,z,.19+j%9*.068,j,j+.67);g.stroke();
        }
        // A narrow turquoise inlay around the lane and along the arc.
        g.lineWidth=.106;g.strokeStyle='#298694';
        g.strokeRect(-2.54,-mouth,5.08,5.89);
        g.beginPath();g.arc(0,0,6.84,0,PI);g.stroke();
        g.lineWidth=.024;g.strokeStyle='#ffe398';
        g.strokeRect(-2.64,-mouth,5.28,5.99);
        g.beginPath();g.arc(0,0,6.94,0,PI);g.stroke();
        g.restore();
        g.lineWidth=.052;g.strokeStyle='#ffedcd';
        g.strokeRect(-7.5,-mouth,15,14);g.strokeRect(-2.45,-mouth,4.9,5.8);
        g.beginPath();g.arc(0,4.225,1.8,0,tau);g.stroke();
        g.beginPath();g.moveTo(6.75,-mouth);g.arc(0,0,6.75,0,PI);g.lineTo(-6.75,-mouth);g.stroke();
        g.beginPath();g.arc(0,0,1.25,0,PI);g.stroke();
        for(const s of [-1,1])for(const y of [.22,1.07,1.92,2.77]){
          g.fillStyle='#ffecc7';g.fillRect(s*2.45,y,.25*s,.07);
        }
        g.fillStyle='#ffe371';g.textAlign='center';g.font='800 0.62px Onest, sans-serif';
        g.fillText('И С К Р А',0,2.55);
        g.fillStyle='#fff0c8';g.font='700 0.235px Onest, sans-serif';
        g.fillText('М О С К В А    /    1 7',0,2.98);
        // Long shadows from the far rail and warm pools under the floodlights.
        g.fillStyle=gradient(g,0,-2.8,0,7,[[0,'#161c40c0'],[.52,'#341d4717'],[1,'#1d224700']]);
        g.fillRect(-9,-3,18,7.2);
        for(const x of [-7,-2.4,7]){
          g.save();g.translate(x,-1);g.scale(2.4,10);
          const l=g.createRadialGradient(0,0,0,0,0,1);
          l.addColorStop(0,'#fff1c793');l.addColorStop(1,'#ffd59800');
          g.fillStyle=l;g.fillRect(-1,-1,2,2);g.restore();
        }
        // Soft occlusion under the seat rails and the hoop's counterweight.
        for(const [x,y,rx,ry] of [[0,-2.15,1.22,.96],[-5.2,-2,2.1,.77],[5.2,-2,2.1,.77],
          [-3.4,-2.1,1.03,.58],[3.4,-2.1,1.03,.58]]){
          g.save();g.translate(x,y);g.scale(rx,ry);
          const shade=g.createRadialGradient(0,0,.08,0,0,1);
          shade.addColorStop(0,'#070c21d9');shade.addColorStop(.45,'#071128a3');shade.addColorStop(1,'#0b183200');
          g.fillStyle=shade;g.fillRect(-1,-1,2,2);g.restore();
        }
        // Sunset from the left and two cool stripes of reflected roof light.
        // Stretch each highlight along the grain and break it at the seams.
        g.save();
        g.fillStyle=gradient(g,-7,0,14,0,[[0,'#612e5645'],[.28,'#ffb78018'],[.5,'#101b443a'],
          [.8,'#612d5b14'],[1,'#40265947']]);
        g.fillRect(-9,-3,18,18);
        for(const [x,z,rx,rz,tone] of [[-2.95,2.35,1.22,5.8,'#ffc871'],[-2.98,2,.34,4,'#fff1c7'],
          [-4.38,3.95,.61,5.5,'#fceacc'],[4.02,4.59,.75,5.92,'#f7f7fe'],
          [1.67,1.25,.48,4.3,'#8fceff'],[-1.5,3.34,.28,4,'#ffd2ab']]){
          g.save();g.translate(x,z);g.scale(rx,rz);
          const light=g.createRadialGradient(0,0,0,0,0,1);
          light.addColorStop(0,tone+'88');light.addColorStop(.36,tone+'39');light.addColorStop(1,tone+'00');
          g.fillStyle=light;g.fillRect(-1,-1,2,2);g.restore();
        }
        const glint=gradient(g,0,0,0,8,[[0,'#ffb79000'],[.42,'#ffebc7'],[1,'#ffd1a000']]);
        for(let j=0;j<66;j++){
          const x=-6.12+j*.17,t=Math.sin(j*12.81);
          const level=Math.exp(-((x+2.8)**2)/1.9)+.6*Math.exp(-((x-4)**2));
          if(level<.02)continue;
          g.globalAlpha=(.105+.088*t)*level+.008;
          g.fillStyle=glint;
          g.fillRect(x,-1.2+.34*t,.163,9.4);
          g.fillStyle='#ffe6ba';g.fillRect(x,.62+2*t*t,.012,.6+1.6*t*t);
        }
        g.restore();
        // Softening shadows of the uprights along the back rail.
        g.fillStyle=gradient(g,0,-2.7,.1,3.55,[[0,'#071536bb'],[.68,'#24133d43'],[1,'#21143700']]);
        for(let i=-9;i<=8;i++){
          g.beginPath();g.moveTo(i,-2.96);g.lineTo(i+.085,-2.96);
          g.lineTo(i+2.15,.91);g.lineTo(i+1.96,.91);g.fill();
        }
        g.fillStyle='#15224255';g.beginPath();g.moveTo(-.5,-2.5);
        g.lineTo(.46,-2.5);g.lineTo(2.55,1.4);g.lineTo(2,1.4);g.fill();
      },4);
      add(new T.PlaneGeometry(18,18),basic({map:floor}),0,0,6).rotation.x=-PI/2;
      const rail=0x294059;
      for(let n=0;n<3;n++){
        const side=n===0?0:n===1?-1:1;
        const beam=(x,y,w,h,d,c,light)=>box(side?side*8.92:x,y,side?x+6:-2.92,side?d:w,h,side?w:d,c,light);
        beam(0,.15,18,.30,.15,rail);beam(0,.31,18,.035,.16,0xffd385,true);
        beam(0,1.15,18,.068,.07,rail);
        for(let k=-8;k<=8;k++)beam(k,.7,.038,.87,.054,rail);
        for(let j=0;j<4;j++)beam(0,.47+j*.156,18,.011,.011,rail);
      }
      for(const s of [-1,1]){
        for(let j=0;j<4;j++)box(5.2*s,.5,-2.27+j*.105,2.3,.048,.095,0xf78e4c);
        for(const n of [-1,1])box(5.2*s+.91*n,.25,-2.1,.075,.49,.43,rail);
        for(let j=0;j<5;j++){
          const x=s*(4.36+.42*j);
          box(x,.65,-2.24,.038,.34,.06,rail);
          box(x,.78,-2.24,.37,.36,.078,0xd78b56,false,-.12);
          box(x,.87,-2.21,.2,.018,.032,0xffdb94);
          box(x,.53,-2.107,.37,.053,.39,0xf3a061);
        }
        // Spare balls in the return rack beside each bench.
        for(let j=0;j<3;j++){
          const x=s*(3.74-.31*j);
          solid(new T.SphereGeometry(.129,14,9),0xff772a,x,.47,-2.1);
          solid(new T.TorusGeometry(.129,.005,4,22),0x6a2d18,x,.47,-2.1,PI/2);
        }
        for(const f of [-1,1]){
          box(s*(3.43+f*.48),.23,-2.1,.04,.46,.31,rail);
          box(s*3.43,.414,-2.1+f*.108,1,.04,.04,rail);
        }
        for(const z of [-2.7,4.4]){
          const x=s*7.9;
          box(x,2.15,z,.089,4.3,.089,rail);
          box(x,4.3,z,1.15,.39,.115,rail);
          for(let i=0;i<6;i++)for(let j=0;j<2;j++)
            box(x-.46+i*.185,4.215+j*.17,z+.06,.164,.133,.079,0xfff1d3,true);
        }
      }
    }
    function basket(){
      const ink=0x203b55,white=0xfffbec,rust=0xff5423;
      box(0,.25,-2.16,1.04,.5,.92,ink);box(0,1.54,-2.16,.35,2.95,.36,ink);
      box(0,1.13,-1.932,.46,1.92,.17,0x20658b);box(0,1.65,-1.84,.255,.26,.02,0xffd24b,true);
      box(0,1.712,-1.825,.175,.038,.015,ink);
      box(0,1.646,-1.825,.038,.132,.015,ink);
      box(0,.94,-1.841,.018,.88,.015,0x68b4cc,true);
      for(const s of [-1,1])box(s*.205,1.13,-1.84,.01,1.92,.025,0x77bbc8);
      box(0,3,-1.34,.32,.19,1.87,ink,false,-.32);
      for(const s of [-1,1])box(s*.15,3.18,-1.32,.044,.061,1.84,ink,false,-.21);
      // Transparent board, a padded lower edge, steel support and sprung rim.
      const glass=texture(256,128,(g,w,h)=>{
        g.fillStyle=gradient(g,0,0,w,h,[[0,'#f8debd97'],[.24,'#6eacc252'],[.6,'#36507877'],[1,'#8787d338']]);
        g.fillRect(0,0,w,h);
        g.fillStyle=gradient(g,0,52,0,68,[[0,'#ffa36000'],[.72,'#ffba804d'],[1,'#37457422']]);
        g.fillRect(0,52,w,68);
        g.save();g.transform(1,0,-.6,1,0,0);
        for(const [x,b] of [[91,26],[121,4],[217,6],[228,12]]){
          g.fillStyle='#e2f4ff26';g.fillRect(x,0,b,h);
        }
        g.restore();
        for(const x of [15,w-15])for(const y of [13,h-13]){
          g.fillStyle='#17233c';g.beginPath();g.arc(x,y,3,0,tau);g.fill();
          g.fillStyle='#d7e2ed';g.beginPath();g.arc(x-.4,y-.6,2,0,tau);g.fill();
        }
      });
      add(new T.PlaneGeometry(1.8,1.05),basic({transparent:true,map:glass,depthWrite:false}),
        0,3.425,boardZ);
      for(const s of [-1,1]){
        box(s*.895,3.425,boardZ,.055,1.09,.06,ink);
        box(s*.848,3.425,boardZ+.008,.034,1,.022,white,true);
        box(0,3.425+s*.52,boardZ,1.82,.066,.08,ink);
        box(0,3.425+s*.475,boardZ+.018,1.73,.038,.019,white,true);
        box(s*.287,3.265,boardZ+.025,.04,.45,.026,white,true);
        box(0,3.265+s*.206,boardZ+.025,.608,.04,.026,white,true);
        box(s*.075,3.026,-.283,.017,.024,.17,rust,true,-.34);
      }
      box(0,3.008,boardZ+.052,.228,.15,.058,rust,true);
      box(0,3.045,-.296,.096,.029,.142,rust,true);
      solid(new T.TorusGeometry(rim,.012,8,56),rust,0,hoopY,0,PI/2,true);
      // Reuse the cross-section of one cord for all 120 segments. The
      // unlit net needs no UV seam, duplicated normals or per-cord meshes.
      const braid=new T.BufferGeometry(),ends=[],faces=[];
      const rod=new T.Object3D(),up=new T.Vector3(0,1,0),axis=new T.Vector3(),corner=new T.Vector3();
      for(let j=0;j<12;j++){
        const a=tau*j/12;
        for(const s of [-1,1]){
          let prev;
          for(let k=0;k<=5;k++){
            const t=k/5,r=.23-.089*Math.sin(t*2.15),theta=a+s*t*1.31;
            const p=new T.Vector3(sin(theta)*r,-.012-.46*t,cos(theta)*r);
            if(prev){
              const base=ends.length/3;
              rod.scale.y=prev.distanceTo(p)+.003;
              rod.quaternion.setFromUnitVectors(up,axis.subVectors(p,prev).normalize());
              rod.position.addVectors(p,prev).multiplyScalar(.5);rod.updateMatrix();
              for(let i=0;i<4;i++){
                const x=.0042*sin(i*PI/2),z=.0042*cos(i*PI/2);
                corner.set(x,.5,z).applyMatrix4(rod.matrix).toArray(ends,ends.length);
                corner.set(x,-.5,z).applyMatrix4(rod.matrix).toArray(ends,ends.length);
                const top=base+2*i,next=base+2*((i+1)%4);
                faces.push(top,top+1,next,top+1,next+1,next);
              }
            }
            prev=p;
          }
        }
      }
      braid.setAttribute('position',new T.Float32BufferAttribute(ends,3));braid.setIndex(faces);
      return add(braid,basic({color:white}),0,hoopY,0);
    }
    function makeBall(){
      const map=texture(512,256,(g,w,h)=>{
        // Pebbled leather. Stamp the relief once instead of painting each pit.
        const tile=document.createElement('canvas');
        tile.width=tile.height=48;
        const t=tile.getContext('2d');
        t.fillStyle='#dd531b';t.fillRect(0,0,48,48);
        for(let y=0;y<48;y+=3)for(let x=0;x<48;x+=3){
          const u=x+y%2;
          t.fillStyle=rng()>.5?'#ff832a':'#f97729';t.fillRect(u,y,2,2);
          t.fillStyle='#ffba634f';t.fillRect(u,y,1,1);
        }
        g.fillStyle=g.createPattern(tile,'repeat');g.fillRect(0,0,w,h);
        g.beginPath();
        for(let x=0;x<=w;x+=w/4){
          g.moveTo(x,0);g.lineTo(x,h);
          g.moveTo(x-w/8,h/2);g.lineTo(x+w/8,h/2);
        }
        for(const side of [-1,1]){
          g.moveTo(0,128+side*35);
          for(let x=0;x<=512;x++)g.lineTo(x,128+side*(35+50*sin(x/512*tau)**2));
        }
        g.lineWidth=7;g.strokeStyle='#ffac5c';g.stroke();
        g.lineWidth=5;g.strokeStyle='#391616';g.stroke();
        g.fillStyle='#572112';g.font='800 16px Onest,sans-serif';g.textAlign='center';
        g.fillText('ИСКРА',64,101);
      },2);
      // At phone size the ball can share the jersey shader and a lighter mesh.
      if(eco)return add(new T.SphereGeometry(ballR,24,16),lit({map}));
      return add(new T.SphereGeometry(ballR,32,24),new T.MeshStandardMaterial({map,roughness:.65}));
    }
    sunset();skyline();court();
    const net=basket(),ball=makeBall();pack();
    scene.add(new T.HemisphereLight(0xfff3ff,0xd4a0af,1.78));
    const keyLight=new T.DirectionalLight(0xffe6c6,1.95),rimLight=new T.DirectionalLight(0xff9871,2.3);
    keyLight.position.set(1,4,2);rimLight.position.set(-4,1.5,-5);
    scene.add(keyLight,rimLight);
    const shadowTex=texture(128,128,g=>{
      const s=g.createRadialGradient(64,64,0,64,64,64);
      s.addColorStop(0,'#1b142aac');s.addColorStop(.52,'#1b142a6c');s.addColorStop(1,'#1b142a00');
      g.fillStyle=s;g.fillRect(0,0,128,128);
    });
    function shadow(w,h){
      const o=add(new T.PlaneGeometry(w,h),basic({map:shadowTex,transparent:true,depthWrite:false}));
      o.rotation.x=-PI/2;return o;
    }
    const actors=[goat(0xffd633),person('Павел',0x127499),person('Никита',0xffd633)];
    // In economy mode the rooftop camera sees the coat at a distance.
    // Keep the textured body, sample whole hairs, and leave the face
    // and its animated mouth untouched when Iskra turns for a pass.
    const coats=[];
    if(eco)for(const part of actors[0].root.children[0].userData.torso.children){
      const src=part.geometry;
      if(part.renderOrder!==4||!src||src.index||src.morphAttributes.position)continue;
      const coat=new T.BufferGeometry();
      for(const [key,attr] of Object.entries(src.attributes)){
        const n=attr.itemSize,copy=new T.Float32BufferAttribute(3*Math.ceil(attr.count/9)*n,n);
        for(let i=0,j=0;i<copy.count;i+=3,j+=9){
          for(let k=0;k<3;k++)copy.copyAt(i+k,attr,j+k);
        }
        coat.setAttribute(key,copy);
      }
      coats.push([part,src]);part.geometry=coat;
    }
    function dispose(){
      for(const [part,src] of coats){part.geometry.dispose();part.geometry=src}
    }
    const shades=[shadow(1.1,1.64),shadow(1.35,.92),shadow(.4,.4),shadow(1.28,.84)];
    const mark=add(new T.TorusGeometry(.78,.018,6,64),basic({color:0xffe690}));
    mark.rotation.x=-PI/2;
    // The defender's ring tracks his approach. Match the button highlight
    // so the shooter can keep watching the court instead of the HUD.
    const arc=new T.BufferGeometry(),strip=[];
    for(let i=0;i<60;i++){
      const a=i*tau/60,b=(i+1)*tau/60;
      for(const [t,r] of [[a,.47],[a,.52],[b,.52],[a,.47],[b,.52],[b,.47]])
        strip.push(cos(t)*r,sin(t)*r,0);
    }
    arc.setAttribute('position',new T.Float32BufferAttribute(strip,3));
    const tell=add(arc,basic({color:0x91ffef}));
    tell.rotation.x=-PI/2;
    // Two lightweight effects in world space. A tapered tail follows the
    // release, and a single instanced spark wheel marks a swish or deflection.
    const sparkCount=14,contact=new T.Vector3(),piece=new T.Object3D();
    const sparks=new T.InstancedMesh(new T.BoxGeometry(.016,.09,.016),
      basic({color:0xffe684,transparent:true,depthWrite:false}),sparkCount);
    sparks.frustumCulled=false;scene.add(sparks);
    const streak=add(new T.CylinderGeometry(.036,0,1,8,1,true),
      basic({color:0xffdf7c,transparent:true,opacity:.76,depthWrite:false,side:T.DoubleSide}));
    const upAxis=new T.Vector3(0,1,0),aim=new T.Vector3();
    function effects(){
      const clean=!player&&!hitBoard&&!hitRim;
      const t=blocked?impactTime:netTime;
      sparks.visible=!reduce&&t>=0&&t<.53&&(blocked||clean);
      if(sparks.visible){
        const f=t/.53;
        sparks.material.opacity=1-f*f;
        sparks.material.color.setHex(blocked?0xa9faff:0xffe27a);
        for(let j=0;j<sparkCount;j++){
          const a=j*tau/sparkCount;
          const radius=(blocked?.14:.24)+(j%2?.35:.57)*f;
          piece.position.set(sin(a)*radius,cos(a)*radius+.38*f-.44*f*f,.07*sin(a*3));
          piece.position.add(contact);
          piece.rotation.z=-a;piece.scale.y=(j%2?1.38:.85)*(1-f);
          piece.updateMatrix();sparks.setMatrixAt(j,piece.matrix);
        }
        sparks.instanceMatrix.needsUpdate=true;
      }
      streak.visible=!reduce&&stage==='flight'&&!bounce&&!scored&&
        (blocked&&impactTime<.47||clean&&abs(release)<.46);
      if(streak.visible){
        const length=min(.88,velocity.length()*.09,(blocked?impactTime:shotTime)*5);
        streak.material.color.setHex(blocked?0x8bf6fc:0xffdf7c);
        streak.scale.y=length;
        aim.copy(velocity).normalize();
        streak.quaternion.setFromUnitVectors(upAxis,aim);
        streak.position.copy(ball.position).addScaledVector(aim,-.09-length/2);
      }
    }
    style.textContent=`
    #bbMeter{position:absolute;inset:auto 0 0;background:linear-gradient(transparent,#101726aa 58%,#070d1abb);text-align:center;pointer-events:none;padding:42px var(--edge) max(3.2vh,env(safe-area-inset-bottom),17px);user-select:none;text-shadow:0 2px 6px #101624}
    #bbMeter b{font:650 clamp(15px,2.3vh,21px)/1.2 Onest,sans-serif;display:block}
    #bbMeter span{display:block;color:#ffdf75;font:700 clamp(11px,1.72vh,15px)/1.6 Onest,sans-serif;letter-spacing:.085em;text-transform:uppercase}
    #bbTrack{position:relative;margin:15px auto 4px;max-width:390px;width:86%;height:7px;background:#d6e5f451;border-radius:4px;box-shadow:0 1px 5px #0815297d}
    #bbTrack i{position:absolute;left:0;top:0;height:100%;border-radius:4px;background:#e6f4ff99}
    #bbTrack #bbZone{height:11px;top:-2px;border-radius:2px;background:#ffcd32;box-shadow:0 0 10px #ffc85466}
    #bbZone:after{content:'';position:absolute;inset:0 auto 0 50%;width:2px;background:#81551575}
    #bbTrack #bbPin{height:23px;width:5px;top:-8px;margin-left:-2.5px;background:white;box-shadow:0 1px 3px #20152a}
    #bbMeter[data-hit] b{color:#fff3ba}
    #bbMeter[data-hit] #bbZone{background:#ffdf47;box-shadow:0 0 20px #ffcd3277}
    #bbDefense,#bbSecond{display:flex;align-items:center;justify-content:center;gap:14px;width:min(380px,100%);margin:7px auto 0}
    #bbClock,#bbSecond div{position:relative;height:7px;border-radius:4px;flex:1;background:#e1edf860}
    #bbClock i,#bbSecond i{position:absolute;top:-2px;bottom:-2px;border-radius:2px;background:#ffcd32}
    #bbClock em,#bbSecond em{position:absolute;top:-7px;bottom:-7px;margin-left:-2px;width:4px;border-radius:3px;background:white;box-shadow:0 1px 5px #10172a}
    #sports :is(#bbBlock,#bbTip){padding:0 16px;min-height:44px;font:700 15px/1 Onest,sans-serif;letter-spacing:.01em;color:white;background:#0d1b32ae;border:1px solid #ffdc65;border-radius:4px}
    #sports :is(#bbBlock,#bbTip)[data-hot]{background:#ffdb46;color:#0d1728;box-shadow:0 0 17px #ffcf4552}
    #bbOutlet{display:flex;align-items:center;gap:12px;max-width:370px;margin:6px auto 0}
    #bbOutlet i{flex:1;height:5px;background:#a3fbf3;transform-origin:center;border-radius:4px}
    #sports #bbOutlet button{display:flex;align-items:center;justify-content:center;gap:6px;min-width:87px;min-height:44px;
      color:white;background:#0d1b32cd;border:1px solid #86ffef;border-radius:5px;padding:0 9px;font:650 15px/1 Onest,sans-serif}
    #bbOutlet svg{width:21px;height:21px;stroke:#86ffef;stroke-linecap:round;stroke-linejoin:round;stroke-width:2;fill:none}
    #bbOutlet button:last-child svg{transform:rotate(180deg)}
    /* The next arrow appears under the same finger on pointerdown. */
    #sports :is(#bbOutlet,#bbDefense) button{transform:none;transition:none}
    #sports #bbTrap{min-height:44px;padding:0 11px;border:1px solid #84ffe7;border-radius:4px;
      font:700 15px/1 Onest,sans-serif;color:#b0fff3;background:#082835df;order:-1}
    #bbDefense:has(#bbTrap:not([hidden])){gap:9px}
    #sports #bbDefense:has(#bbTrap:not([hidden])) button{padding-inline:9px;white-space:nowrap}
    #bbOutlet[data-trap] i{position:relative;height:8px;background:linear-gradient(to right,#ccddee75 50%,#ffdc49 50% 82%,#ccddee75 82%)}
    #bbOutlet[data-trap] i:after{content:'';position:absolute;left:var(--pos);top:-7px;height:22px;width:4px;
      background:white;border-radius:3px;box-shadow:0 1px 5px #10172a;transform:translateX(-50%)}
    #sports #bbOutlet[data-trap] button[data-hot]{background:#ffdc49;color:#0e1928;border-color:#ffdc49}
    #bbOutlet button[data-hot] svg{stroke:currentColor}
    #bbMeter[data-stop] b,#bbMeter[data-open] span{color:#8fffff}
    #bbMeter[data-read] span{color:#ffb7a4}
    #bbAttack{display:flex;align-items:center;justify-content:center;gap:14px;max-width:390px;margin:6px auto 0}
    #bbAttack:has(button:not([hidden])) #bbTrack{margin:0;flex:1}
    #sports :is(#bbFake,#bbGive,#bbShoot,#bbPick){min-height:44px;padding:0 10px;font:700 15px/1 Onest,sans-serif;color:white;background:#0d1b32ae;border:1px solid #82fff3;border-radius:4px;white-space:nowrap}
    #sports :is(#bbGive,#bbShoot){border-color:#ffdd75}
    #sports #bbMeter[data-play=return] #bbGive,#sports #bbMeter[data-play=shoot] #bbShoot{color:#ffdd75}
    #sports #bbMeter[data-play=return][data-hit] #bbGive,#sports #bbMeter[data-play=shoot][data-hit] #bbShoot{color:#122036;background:#ffdd75}
    #sports #bbMeter[data-play] #bbGive{order:-1}
    #sports #bbMeter[data-play=kick] #bbShoot{order:-1;border-color:#89fff0}
    #sports #bbMeter[data-play=kick][data-hit] #bbShoot{background:#ffdc54;color:#0d1728}
    #bbAttack:has(#bbPick:not([hidden])),#bbMeter[data-play=pick] #bbAttack{flex-wrap:wrap;row-gap:12px}
    #bbAttack:has(#bbPick:not([hidden])) #bbTrack,#bbMeter[data-play=pick] #bbAttack #bbTrack{flex:0 0 100%;margin-top:5px;order:-2}
    #sports #bbMeter[data-play=pick] #bbGive{order:1;border-color:#84ffee}
    #bbMeter[data-play=pick] #bbTrack:before{content:'';position:absolute;top:-2px;height:11px;border-radius:2px;background:#7bffea;left:72%;width:17%}
    #sports #bbMeter[data-play=pick] #bbGive[data-hot]{background:#7bffea;color:#0d1728}
    #sports #bbMeter[data-play=pick] #bbShoot[data-hot]{background:#ffdc54;color:#0d1728}
    @media(max-width:470px){
      #bbAttack{gap:7px}
      #sports :is(#bbFake,#bbGive,#bbShoot,#bbPick){padding:0 7px;font-size:14px}
      #sports #bbMeter:not([data-play]) #bbFake:disabled{max-width:88px}
    }
    #sports #bbFake[data-hot]{color:#102a38;background:#86ffef;box-shadow:0 0 17px #68ffe84a}
    #sports #bbFake:disabled{opacity:1;color:#89ffed;border-color:#94fff44a;pointer-events:none}
    #sports #bbMeter:not([data-open]) #bbFake:disabled{color:#e4e6ed;border-color:#ffffff30}
    #sports #bbMeter[data-read] #bbFake:disabled{color:#ffc19d;border-color:#ffb49355}
    #sports #bbMeter[data-open] #bbZone{box-shadow:0 0 14px #87ffeeba}
    @media(max-height:500px){
      #bbDefense,#bbSecond,#bbAttack{margin-top:3px}
      #bbMeter:has(#bbAttack:not([hidden]) button:not([hidden])){padding-bottom:max(5px,env(safe-area-inset-bottom))}
      #bbMeter:has(:is(#bbDefense,#bbSecond):not([hidden])){padding-bottom:max(5px,env(safe-area-inset-bottom))}
      #bbMeter{padding-top:27px;padding-bottom:max(12px,env(safe-area-inset-bottom))}
      #bbTrack{margin-top:11px;height:6px}
      #bbMeter b{font-size:14px}
    }`;
    ui.innerHTML=`<div id="bbMeter"><span></span><b aria-live="polite"></b>
      <div id="bbAttack"><div id="bbTrack"><i></i><i id="bbZone"></i><i id="bbPin"></i></div>
        <button id="bbFake" type="button" aria-keyshortcuts="F" hidden></button>
        <button id="bbGive" type="button" aria-keyshortcuts="R" hidden></button>
        <button id="bbPick" type="button" aria-keyshortcuts="Q" hidden>${touch?'Заслон':'Q · Заслон'}</button>
        <button id="bbShoot" type="button" aria-keyshortcuts="Space" hidden></button></div>
      <div id="bbDefense" hidden><div id="bbClock"><i></i><em></em></div>
        <button id="bbBlock" type="button" aria-keyshortcuts="B"></button>
        <button id="bbTrap" type="button" aria-keyshortcuts="Q" hidden>${touch?'Ловушка':'Q · Ловушка'}</button></div>
      <div id="bbOutlet" hidden>
        <button type="button" aria-keyshortcuts="ArrowLeft"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12H3L10 5M3 12L10 19"/></svg>Влево</button>
        <i></i>
        <button type="button" aria-keyshortcuts="ArrowRight">Вправо<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12H3L10 5M3 12L10 19"/></svg></button>
      </div>
      <div id="bbSecond" hidden><div><i></i><em></em></div>
        <button id="bbTip" type="button" aria-keyshortcuts="E">${touch?'Добить':'E · Добить'}</button></div></div>`;
    const meter=ui.firstChild,tag=meter.querySelector('span'),cue=meter.querySelector('b');
    const [bar,zone,pin]=meter.querySelectorAll('#bbTrack i'),track=pin.parentElement;
    const fake=meter.querySelector('#bbFake'),attack=fake.parentElement;
    const passBtn=meter.querySelector('#bbGive'),shootBtn=meter.querySelector('#bbShoot');
    const pickBtn=meter.querySelector('#bbPick');
    const defense=meter.querySelector('#bbDefense'),blockBtn=defense.querySelector('button');
    const [opening,needle]=defense.firstElementChild.children;
    // Distance, azimuth, points, centre and half-width of the ideal release band.
    const marks=[
      [4.52,0,1,.43,.115],[5.3,-.47,2,.56,.102],[7.12,.41,3,.722,.084],
      [5.65,.55,2,.61,.094],[7.12,-.25,3,.765,.084]
    ];
    const pts=['','Штрафной · 1 очко','Средний · 2 очка','Дальний · 3 очка'];
    const names=['Искра','Павел'];
    let turn,points,made,swishes,clock,stage,timer,slot,player,dist,angle,value,ideal,width,holder;
    const velocity=new T.Vector3(),normal=new T.Vector3();
    let travel,spin,ratio,release,charge,shotTime;
    let netTime,hitRim,hitBoard,scored,bounce,flash,aiErrors;
    const G=9.81,hang=.26;
    let attempts,blocks,opens,shuts,wait,leap,attempt,blocked,impactTime;
    // Pavel closes in, then drops back. A fake at the end of his run
    // sends him past the ball. His following closeouts get a shorter tell.
    const windowTime=reduce?3.9:touch?2.9:2.5;
    let pressure,feint,fakeTime,fooled,baskets,swat;
    // Give and go. Keep both teammates outside the arc for a three. On
    // midrange turns Iskra cuts diagonally inside the closeout instead.
    let play,assists,lastFinisher,kickUsed,kickMade;
    // Nikita follows an unassisted shot. A loose ball must reach his hands
    // in front of the glass before he can redirect it. One call per match.
    const second=meter.querySelector('#bbSecond'),tipBtn=meter.querySelector('#bbTip');
    const [tipBand,tipPin]=second.firstElementChild.children;
    tipBand.style.left='42%';tipBand.style.width='43%';
    const tipWindow=reduce?2.15:touch?1.55:1.38,tipY=2.42;
    let follow,called,putbacks;
    function tipMeter(){
      const f=timer/tipWindow,hot=f>=.42&&f<=.85;
      tipPin.style.left=(100*f)+'%';
      if(hot&&!tipBtn.hasAttribute('data-hot'))tone(760,.1);
      tipBtn.toggleAttribute('data-hot',hot);
      caption('Никита · Подбор',hot?'Сейчас!':f>.85?'Поздно':'Жми на жёлтом · один шанс');
    }
    function tip(){
      if(stage!=='second'||ui.hidden||called)return;
      called=true;
      follow.good=tipBtn.hasAttribute('data-hot');
      second.hidden=true;canvas.focus({preventScroll:true});
      caption('Никита',follow.good?'Добиваю!':timer<tipWindow*.42?'Рано!':'Поздно!');
      tone(follow.good?620:170,.13,'triangle');
    }
    tipBtn.onpointerdown=e=>{if(e.button===0&&e.isPrimary)tip()};
    tipBtn.onclick=e=>{if(!e.detail)tip()};
    function chaseBall(dt){
      const p=ball.position,v=velocity;
      // Predict the descending intersection with the reach plane. Update
      // the prediction after contact with the rim or the backboard.
      const fall=(v.y+Math.sqrt(max(0,v.y*v.y+2*G*(p.y-tipY))))/G;
      const x=p.x+v.x*fall,z=p.z+v.z*fall,r=hypot(x,z);
      const u=x*cos(angle)-z*sin(angle),w=x*sin(angle)+z*cos(angle);
      const near=z>.16&&w>.2&&r>=.56&&r<=1.89;
      const dx=(near?u*(1+.24/r):-.53)-follow.x,dz=(near?w*(1+.24/r):1.05)-follow.z;
      const gap=hypot(dx,dz),step=min(1,dt*5.45/max(gap,.001));
      follow.x+=dx*step;follow.z+=dz*step;
      follow.run=smooth(gap/.73);
      if(p.y>2.88||v.y>=0)return;
      follow.checked=true;
      if(!near||gap>.31||fall<=0)return;
      follow.dx=dx*(1-step);follow.dz=dz*(1-step);
      follow.fall=fall;follow.lift=0;
      stage='second';timer=0;
      second.hidden=false;tipMeter();tone(410,.12);
    }
    function secondChance(dt){
      const f=clamp(timer/tipWindow);
      const step=min(dt,tipWindow-timer+dt)/tipWindow;
      const span=follow.fall*step;
      flight(span);shotTime+=span;
      follow.x+=follow.dx*step;follow.z+=follow.dz*step;
      follow.run=0;follow.lift=f;
      if(!called)tipMeter();
      if(f<1)return;
      stage='flight';second.hidden=true;
      if(document.activeElement===tipBtn)canvas.focus({preventScroll:true});
      if(!follow.good){
        if(!called)caption('Никита','Мяч ушёл');
        return;
      }
      // The new arc starts at the actual interception. Scoring still goes
      // through the same rim, glass and net as an ordinary two-pointer.
      const p=ball.position,spanToRim=.80;
      velocity.set(-p.x/spanToRim,(hoopY-p.y)/spanToRim+G*spanToRim/2,-p.z/spanToRim);
      hitRim=hitBoard=false;
      tone(350,.12,'triangle');
    }
    const passTime=.68,returnTime=.59;
    const readTime=reduce?3.65:touch?2.62:2.18;
    const wing=-1.72,cutX=1.76;
    function spread(x){
      return value===3?Math.sqrt(dist*dist-x*x):dist-(x<0?.72:1.68);
    }
    function give(){
      if(ui.hidden||stage!=='ready'||player||!slot||feint)return;
      // Pavel trails Iskra if he is already closing her down. Otherwise
      // he shades the last successful shooter, initially the receiver.
      play={mark:pressure>=.5?0:lastFinisher,shooter:null,
        startX:mix(1.38,.54,pressure),startZ:dist-mix(1.92,1.31,pressure)};
      stage='give';timer=0;attack.hidden=pickBtn.hidden=true;
      meter.dataset.play='give';fake.hidden=true;
      canvas.focus({preventScroll:true});
      caption('Стенка · '+value+' очка','Пас Никите · Искра открывается');
    }
    function readDefense(){
      stage='read';timer=0;
      meter.dataset.play=play.mark?'return':'shoot';
      attack.hidden=shootBtn.hidden=false;
      passBtn.textContent=touch?'Вернуть':'R · Вернуть';
      shootBtn.textContent=touch?'Бросок':'Пробел · Бросок';
      ideal=.64;width=reduce?.185:touch?.155:.14;
      band();gauge(0);
    }
    function choose(shooter){
      if(ui.hidden||stage!=='read')return;
      play.shooter=shooter;
      play.error=(ratio-ideal)/width;
      const x=shooter?wing:cutX,z=spread(x);
      play.range=hypot(x,z);
      play.axis=angle+Math.atan2(x,z);
      attack.hidden=true;meter.removeAttribute('data-hit');
      canvas.focus({preventScroll:true});
      if(shooter)prime(play.error);
      else{
        stage='return';timer=0;
        caption('Никита → Искра','Обратный пас!');
        tone(355,.08,'triangle');
      }
    }
    function pass(){
      if(buzzer)return decide(true);
      if(stage==='pick')return finishPick(true);
      if(stage==='ready'&&canKick())return kickOut();
      if(stage==='read')choose(0);
      else give();
    }
    function shoot(){
      if(buzzer)return decide(false);
      if(stage==='pick')return finishPick(false);
      if(stage!=='kick')return choose(1);
      if(ui.hidden||play.error!=null)return;
      play.error=(ratio-ideal)/width;
      canvas.focus({preventScroll:true});
      attack.hidden=true;meter.removeAttribute('data-hit');
      caption('Никита · 3 очка',Math.abs(play.error)<=1?'В ритм!':play.error<0?'Рановато!':'Поздно!');
      tone(420,.07);
    }
    for(const [btn,action] of [[passBtn,pass],[shootBtn,shoot],[pickBtn,pick]]){
      btn.onpointerdown=e=>{if(e.isPrimary&&e.button===0)action()};
      btn.onclick=e=>{if(!e.detail)action()};
    }
    function dribble(){
      const f=(clock%.8)/.8;
      return ballR+G*.8**2*f*(1-f)/2;
    }
    // Trade a free midrange shot for one catch-and-shoot three. Slow the
    // whole pass together so input never teleports the ball to the receiver.
    const catchTime=.96,feedTime=.54,skipAt=.19,catchWindow=reduce?3.2:touch?2.35:1.95;
    function canKick(){
      return !kickUsed&&feint==='open'&&value===2;
    }
    function kickOut(){
      if(ui.hidden)return;
      const range=marks[2][0],z=Math.sqrt(range*range-wing*wing);
      const from=ball.position;
      play={kick:true,shooter:1,range,axis:angle+Math.atan2(wing,z),z,
        startX:from.x*cos(angle)-from.z*sin(angle),startY:from.y,startZ:from.z*cos(angle)+from.x*sin(angle)};
      kickUsed=true;value=3;stage='kick';timer=0;
      meter.dataset.play='kick';fake.hidden=passBtn.hidden=true;shootBtn.hidden=false;
      shootBtn.textContent=touch?'Бросок':'Пробел · Бросок';
      canvas.focus({preventScroll:true});
      ideal=.77;width=reduce?.17:touch?.135:.115;
      band();gauge(0);tone(540,.1,'triangle');
    }
    function catchPass(dt){
      const bounceAt=catchTime-feedTime+skipAt;
      if(timer>=bounceAt&&timer-dt<bounceAt)tone(128,.13,'triangle');
      if(play.error==null)gauge(clamp(timer/catchTime));
      if(timer<catchTime)return;
      tone(185,.09,'triangle');
      if(play.error==null){
        stage='result';timer=0;attack.hidden=true;
        canvas.focus({preventScroll:true});
        caption('Потеря','Никита не успел бросить');
        return;
      }
      prime(play.error);
    }
    function drawKick(lift,shot,flying,after){
      const passing=stage==='kick',t=passing?timer:catchTime;
      const send=smooth(t/(catchTime-feedTime)),u=clamp(1-(catchTime-t)/feedTime);
      const run=smooth(t/(catchTime-.08)),win=scored?smooth(netTime/.2):0;
      const x=wing,z=mix(dist-.72,play.z,run);
      const catchYaw=Math.atan2(-x,dist-.42-play.z),rimYaw=PI+Math.atan2(x,play.z);
      const pivot=mix(mix(Math.atan2(-wing,.72),catchYaw,run),rimYaw,passing?0:stage==='jump'?lift:1);
      const passYaw=Math.atan2(x,play.z-dist)+tau;
      playPose(0,0,0,dist,mix(PI,passYaw,send*(1-u)),scored?'win':'throw',scored?win:send*(1-u));
      playPose(2,x,.23*lift,z,pivot,scored?'win':passing?'hold':stage==='jump'?'launch':'throw',
        scored?win:passing?.62+.38*run:shot,.9*sin(PI*run));
      // Pavel lands from the fake and turns to chase the pass.
      const bite=clamp((fakeTime-.11)/.66),step=smooth((fakeTime-.11)/.73);
      const pursue=smooth((t-.28)/.68);
      const px=mix(mix(1.38,.54,pressure),camera.aspect<.84?-.95:-1.5,step);
      const pz=dist-mix(mix(1.92,1.31,pressure),1.03,step);
      playPose(1,mix(px,-.56,pursue),.5*G*.66*.66*bite*(1-bite),mix(pz,dist+.18,pursue),
        mix(-Math.atan2(px,dist-pz),-.82,pursue),'block',max(.55,sin(PI*bite)),.8*sin(PI*pursue));
      mark.visible=passing;
      if(passing){
        placeAt(mark,x,.009,z);mark.material.color.setHex(0x7bffec);
        // Bounce the pass below Pavel's arms. Two parabolas meet at
        // floor contact, keeping horizontal velocity through the bounce.
        const elapsed=feedTime*u,up=elapsed>=skipAt;
        const span=up?feedTime-skipAt:skipAt,v=up?(elapsed-skipAt)/span:elapsed/span;
        const y=up?mix(ballR,1.29,v):mix(mix(play.startY,1.12,send),ballR,v);
        placeAt(ball,mix(mix(play.startX,.48*sin(passYaw),send),x+.43*sin(catchYaw),u),
          y+.5*G*span**2*v*(1-v),
          mix(mix(play.startZ,dist+.48*cos(passYaw),send),z+.43*cos(catchYaw),u));
      }else if(!flying&&!after){
        const reach=mix(.43,.27,lift);
        placeAt(ball,x+reach*sin(pivot),mix(1.29,2.29,lift),z+reach*cos(pivot));
      }
    }
    // Pick and pop. Nikita plants his feet between Pavel and the drive,
    // then retreats beyond the arc as Pavel rotates to cut off the lane.
    const pickTime=reduce?5:touch?4.1:3.55,popX=1.83,popZ=Math.sqrt(marks[2][0]**2-popX**2);
    const laneX=-1.21,laneZ=2.32,finishTime=.76;
    let pickPoints;
    function pick(){
      if(ui.hidden||stage!=='ready'||pickBtn.hidden)return;
      play={pick:true,progress:0,shooter:null,startX:mix(1.38,.54,pressure),startZ:dist-mix(1.92,1.31,pressure)};
      stage='pick';timer=0;
      meter.dataset.play='pick';
      pickBtn.hidden=fake.hidden=true;shootBtn.hidden=false;
      shootBtn.textContent=touch?'Проход +2':'Пробел · Проход +2';
      passBtn.textContent=touch?'Пас +3':'R · Пас +3';
      ideal=.44;width=.15;band();
      canvas.focus({preventScroll:true});
      pickMeter();
    }
    function pickMeter(){
      const u=play.progress=clamp(timer/pickTime);
      const lane=abs(u-ideal)<=width,pop=u>=.72&&u<=.89;
      pin.style.left=bar.style.width=100*u+'%';
      if(lane&&!shootBtn.hasAttribute('data-hot'))tone(560,.11);
      if(pop&&!passBtn.hasAttribute('data-hot'))tone(860,.11);
      shootBtn.toggleAttribute('data-hot',lane);passBtn.toggleAttribute('data-hot',pop);
      caption('Пик-н-поп · Никита',lane?'Проходи или жди Никиту':pop?'Пас Никите за дугу!':
        u<ideal?'Жёлтый — проход, бирюза — пас':u<.72?'Никита выходит за дугу':'Павел успел вернуться');
      if(u>=1)finishPick(null);
    }
    function finishPick(pop){
      if(ui.hidden||stage!=='pick')return;
      attack.hidden=true;timer=0;canvas.focus({preventScroll:true});
      if(pop===null||!(pop?passBtn:shootBtn).hasAttribute('data-hot')){
        stage='result';
        caption('Потеря',pop===null?'Время вышло':pop?
          play.progress<.72?'Никита ещё не открылся':'Павел перекрыл пас':
          play.progress<ideal?'Заслон ещё не готов':'Павел закрыл проход');
        tone(142,.2,'triangle');
        return;
      }
      play.shooter=pop?1:0;
      const x=pop?popX:laneX,z=pop?popZ:laneZ;
      play.range=hypot(x,z);play.axis=angle+Math.atan2(x,z);
      play.fromY=dribble();
      value=pop?3:2;stage='cut';
      caption(pop?'Никита · 3 очка':'Искра · 2 очка',pop?'Пас за дугу!':'Прорыв к кольцу!');
      tone(365,.11,'triangle');
    }
    function drawPick(lift,shot,flying,after){
      const u=play.progress,plant=smooth(u/.22),pop=smooth((u-.41)/.31);
      const drive=smooth((u-.11)/.24),go=smooth((u-.28)/.36),cover=smooth((u-.4)/.29);
      const finish=stage==='cut'?clamp(timer/finishTime):play.shooter===null?0:1;
      const hand=play.shooter===1,solo=play.shooter===0;
      const gather=smooth(finish/.32),send=hand?clamp((finish-.32)/.68):0;
      const goal=solo?smooth(finish):0,release=hand?smooth((finish-.72)/.28):0;
      const win=scored?smooth(netTime/.23):0;
      // The dribbler turns the corner only after the screener is set.
      const x=mix(-1.64*drive,laneX,goal),z=mix(dist-.62*drive-(dist-3.65)*go,laneZ,goal);
      const nx=mix(mix(wing,-.38,plant),popX,pop),nz=mix(dist-.72-.76*plant,popZ,pop);
      const target=PI+Math.atan2(x,z);
      const passYaw=Math.atan2(nx-x,nz-z),catchYaw=passYaw+PI;
      const turn=hand?gather*(1-smooth(send)):0;
      const pivot=mix(mix(Math.atan2(-wing,.72),1.53,plant),catchYaw,pop);
      const face=mix(pivot,PI+Math.atan2(nx,nz),hand?(stage==='jump'?lift:flying||after?1:0):0);
      playPose(0,x,solo?.32*lift:0,z,mix(target+.45*sin(PI*drive),passYaw,turn),
        scored?'win':'throw',scored?win:hand?turn:shot,max(sin(PI*drive),sin(PI*go),sin(PI*goal))*.87);
      playPose(2,nx,hand?.23*lift:0,nz,face,scored?'win':!hand||stage==='cut'?'hold':stage==='jump'?'launch':'throw',
        scored?win:hand&&stage!=='cut'?shot:.47+.53*release,max(sin(PI*plant),sin(PI*pop))*.82);
      const chase=smooth(u/.29);
      const px=mix(mix(play.startX,.44,chase),-.88,cover),pz=mix(mix(play.startZ,dist-1.5,chase),2.6,cover);
      playPose(1,px,0,pz,Math.atan2(x-px,z-pz),'block',.41+.37*cover,max(sin(PI*chase),sin(PI*cover))*.78);
      mark.visible=stage==='pick';
      if(mark.visible){
        const late=u>ideal+width;
        placeAt(mark,late?nx:x,.009,late?nz:z);
        mark.material.color.setHex(late?0x7bffea:0xffdf63);
      }
      if(flying||after)return;
      const ready=hand?gather:goal;
      const bx=x+mix(.46,.5*sin(hand?passYaw:target),ready);
      const bz=z+mix(-.58,.5*cos(hand?passYaw:target),ready);
      const by=mix(play.fromY??dribble(),1.13,ready);
      if(!hand)placeAt(ball,bx,by+.32*lift,bz);
      else{
        const reach=mix(.43,.27,lift);
        placeAt(ball,mix(bx,nx+reach*sin(face),send),
          mix(by,mix(1.29,2.29,lift),send)+G*(finishTime*.68)**2*send*(1-send)/2,
          mix(bz,nz+reach*cos(face),send));
      }
    }
    function setup(){
      if(stage==='give'){
        if(timer>=passTime){
          tone(175,.09,'triangle');
          readDefense();
        }
      }else if(stage==='read'){
        gauge(clamp(timer/readTime));
        if(timer>=readTime)choose(1);
      }else if(stage==='return'&&timer>=returnTime){
        tone(176,.09,'triangle');
        prime(play.error);
      }
    }
    function playPose(i,x,y,z,yaw,action,amount,run=0){
      const actor=actors[i],shade=shades[i===2?3:i];
      placeAt(actor.root,x,y,z);
      actor.root.rotation.set(0,angle+yaw,0,'YXZ');
      actor.pose({time:clock,action,amount,run});
      placeAt(shade,x,.006,z);
      shade.material.opacity=max(.26,1-y*.6);
    }
    function drawPlay(lift,shot,flying,after){
      const give=stage==='give',reading=stage==='read',returning=stage==='return';
      const receive=give?0:reading?smooth(timer/.44):1;
      const cut=give?smooth((timer-.18)/.98):reading?smooth((timer+passTime-.18)/.98):1;
      const x=cutX*cut,z=mix(dist,spread(cutX),cut);
      const wingZ=spread(wing);
      const aGoat=Math.atan2(cutX,spread(cutX));
      const taker=play.shooter,passer=taker===0;
      const action=stage==='jump'?'launch':flying||after?'throw':'hold';
      const feed=returning?smooth(timer/.14):passer?1:0;
      const toss=give?smooth(timer/.23):1;
      const passYaw=Math.atan2(x-wing,z-wingZ);
      const shootYaw=Math.atan2(-wing,-wingZ);
      // Stay side-on while reading the cut, square up only for a shot.
      const readyYaw=mix(passYaw,shootYaw,.27*receive*(1-feed));
      const pivot=taker?mix(readyYaw,shootYaw,stage==='jump'?lift:1):readyYaw;
      const tip=give?toss:reading?1-receive:0;
      const celebrate=scored?smooth(netTime/.18):0;
      const lookBack=reading?receive:returning?1-smooth(timer/returnTime):0;
      playPose(0,x,passer?.32*lift:0,z,PI+.92*tip-1.1*sin(PI*cut)+aGoat*cut+.6*lookBack,
        scored?'win':'throw',max(celebrate,tip,passer?shot:0),sin(PI*cut)*.91);
      playPose(2,wing,taker?.23*lift:0,wingZ,pivot,scored?'win':passer?'pass':action,
        scored?celebrate:passer?(returning?1-smooth((timer-.24)/.35):0):give?.62+.38*toss:reading?1:shot);
      const targetX=play.mark?wing:cutX,targetZ=spread(targetX);
      const a=Math.atan2(targetX,targetZ);
      const rotate=give?.5*smooth(timer/passTime):reading?.5+.5*smooth(timer/.5):1;
      const contest=swat?(stage==='jump'?lift:flying?1-smooth((shotTime-.17)/.37):0):0;
      const reach=play.mark?1.04:1.31;
      const px=mix(play.startX,targetX-sin(a)*reach,rotate);
      const pz=mix(play.startZ,targetZ-cos(a)*reach,rotate);
      playPose(1,px,(play.mark?.47:.11)*contest,pz,mix(-.44,a,rotate),
        'block',.55+.45*contest,sin(PI*rotate)*.79);
      if(!flying&&!after){
        if(give){
          // The receiver faces the incoming pass, then turns towards the rim.
          const u=clamp((timer-.2)/(passTime-.2));
          const fromX=mix(.46,-.44,toss),fromY=mix(dribble(),1.08,toss);
          placeAt(ball,mix(fromX,wing+.43*sin(passYaw),u),
            mix(fromY,1.29,u)+G*.48**2*u*(1-u)/2,mix(dist-.5,wingZ+.43*cos(passYaw),u));
        }else if(returning){
          const u=clamp((timer-.12)/(returnTime-.12));
          placeAt(ball,mix(wing+.43*sin(pivot),x-.5*sin(aGoat),u),
            mix(1.29,1.13,u)+G*.47**2*u*(1-u)/2,mix(wingZ+.43*cos(pivot),z-.5*cos(aGoat),u));
        }else if(reading){
          placeAt(ball,wing+.43*sin(pivot),1.29,wingZ+.43*cos(pivot));
        }else{
          if(taker){
            const reach=mix(.43,.27,lift);
            placeAt(ball,wing+reach*sin(pivot),mix(1.29,2.29,lift),wingZ+reach*cos(pivot));
          }else{
            placeAt(ball,x-.5*sin(aGoat),1.13+.32*lift,z-.5*cos(aGoat));
          }
        }
      }
      if(reading){
        placeAt(mark,play.mark?x:wing,.009,play.mark?z:wingZ);
        mark.material.color.setHex(0x7bffec);
      }
      mark.visible=reading;
    }
    function band(){
      if(!play)width=marks[slot][4]*(feint==='open'?1.68:feint==='read'?.66:1);
      zone.style.left=(100*(ideal-width))+'%';zone.style.width=(200*width)+'%';
      meter.toggleAttribute('data-open',feint==='open');
      meter.toggleAttribute('data-read',feint==='read');
    }
    function closeout(){
      const cycle=2.84+.13*slot;
      const t=timer%(cycle*(reduce?1.38:1));
      const peak=(.99+[0,.14,.42,.33,.06][slot])*(reduce?1.38:1);
      const span=(reduce?1.14:touch?.88:.76)-.055*fooled;
      const d=abs(t-peak)/span;
      pressure=smooth(1-d);
      const hot=d<=.5;
      if(hot&&!fake.hasAttribute('data-hot'))tone(570,.08,'sine',.032);
      fake.toggleAttribute('data-hot',hot);
      caption(pts[value],hot?'Павел идёт на блок · Финт!':touch?'Зажми для броска · Жди сближения':'Зажми пробел · Финт при сближении');
    }
    function pump(){
      if(stage!=='ready'||ui.hidden||!slot||player||feint)return;
      pickBtn.hidden=true;
      feint=fake.hasAttribute('data-hot')?'open':'read';
      fakeTime=0;
      if(feint==='open')fooled++;
      fake.removeAttribute('data-hot');
      passBtn.hidden=!canKick();fake.disabled=true;canvas.focus({preventScroll:true});
      if(canKick())passBtn.textContent=touch?'За дугу':'R · За дугу';
      band();gauge(0);
      tone(feint==='open'?912:172,.17,'triangle',.07);
    }
    fake.onpointerdown=e=>{if(e.isPrimary&&e.button===0)pump()};
    fake.onclick=e=>{if(e.detail===0)pump()};
    // An angled block can become a pass. There is time for one call on
    // the way up. Merely jumping still gives the original free rebound.
    const outletUI=meter.querySelector('#bbOutlet'),outletTime=reduce?2.8:touch?2.15:1.85;
    const [leftCall,remaining,rightCall]=outletUI.children;
    const catchAt=.65,receiverX=2.55,reachX=receiverX-.43;
    let outlet,recovered;
    function openLane(){
      outlet={side:Math.random()<.5?-1:1,choice:0,elapsed:0,caught:false};
      remaining.style.transform='scaleX(1)';
      outletUI.hidden=false;
      caption('Блок! · '+(outlet.side<0?'Никита слева':'Никита справа'),'Сбей мяч Никите');
    }
    function closeLane(){
      outletUI.hidden=true;
      if(outletUI.contains(document.activeElement))canvas.focus({preventScroll:true});
    }
    function direct(side){
      if(ui.hidden||outletUI.hidden)return;
      if(stage==='trap')return cutOff(side);
      outlet.choice=side;
      closeLane();
      caption('Искра · Блок!',side<0?'Отбиваю влево':'Отбиваю вправо');
    }
    for(const [button,side] of [[leftCall,-1],[rightCall,1]]){
      button.onpointerdown=e=>{if(e.isPrimary&&e.button===0)direct(side)};
      button.onclick=e=>{if(!e.detail)direct(side)};
    }
    function redirect(){
      // Start at the actual contact. The ball must descend into the
      // receiver's hands in the rotated court, not just cross his lane.
      const x=outlet.choice*reachX,z=dist-.63,p=ball.position;
      velocity.set((cos(angle)*x+sin(angle)*z-p.x)/catchAt,
        (1.29-p.y)/catchAt+G*catchAt/2,
        (cos(angle)*z-sin(angle)*x-p.z)/catchAt);
    }
    function secure(){
      const p=ball.position;
      const x=cos(angle)*p.x-sin(angle)*p.z,z=sin(angle)*p.x+cos(angle)*p.z;
      if(hypot(x-outlet.side*reachX,z-dist+.63,p.y-1.29)>ballR)return;
      outlet.caught=recovered=true;attempts++;
      stage='result';timer=0;
      caption('Никита · Подбор','Мяч наш! +1 блок');
      tone(784,.16);tone(1047,.25,'triangle');
    }
    function receiver(){
      const side=outlet.side;
      const run=smooth(outlet.elapsed/.63);
      const x=side*(receiverX+1.55*(1-run)),z=dist-.63-.78*(1-run);
      const hands=blocked&&outlet.choice===side?smooth(impactTime/.55):0;
      playPose(2,x,0,z,-side*PI/2+.39*side*(1-run),'hold',.35+.65*hands,1-run);
      placeAt(mark,x,.009,z);
      mark.material.color.setHex(0x79ffdf);
    }
    // One double-team against a three. Nikita closes the first lane,
    // forcing Pavel to cross over. The saved block is still available later.
    const trapBtn=meter.querySelector('#bbTrap'),trapTime=reduce?4.1:touch?3.45:2.95;
    let trap,trapUsed,stolen;
    function startTrap(){
      if(ui.hidden||stage!=='ready'||defense.hidden||trapBtn.hidden)return;
      trapUsed=true;
      trap={side:Math.random()<.5?-1:1,u:0,choice:0,good:false};
      stage='trap';timer=0;
      canvas.focus({preventScroll:true});
      defense.hidden=trapBtn.hidden=true;
      blockBtn.removeAttribute('data-hot');
      outletUI.hidden=false;outletUI.dataset.trap='';
      remaining.style.transform='';
      trapMeter();
    }
    trapBtn.onpointerdown=e=>{if(e.isPrimary&&e.button===0)startTrap()};
    trapBtn.onclick=e=>{if(!e.detail)startTrap()};
    function trapMeter(){
      const u=trap.u=clamp(timer/trapTime);
      const hot=u>=.50&&u<=.82;
      remaining.style.setProperty('--pos',100*u+'%');
      leftCall.toggleAttribute('data-hot',hot&&trap.side<0);
      rightCall.toggleAttribute('data-hot',hot&&trap.side>0);
      caption(u<.39?'Никита сближается':trap.side<0?'Мяч слева':'Мяч справа',
        hot?'Перекрой выход!':u>.82?'Павел уходит':'На жёлтом шагни к мячу');
      if(u>=1)cutOff(0);
    }
    function cutOff(side){
      trap.choice=side;
      trap.good=(side<0?leftCall:rightCall).hasAttribute('data-hot');
      stage='pounce';timer=0;
      closeLane();
      delete outletUI.dataset.trap;
      leftCall.removeAttribute('data-hot');rightCall.removeAttribute('data-hot');
      if(trap.good)caption('Искра · Ловушка','Мяч выбит!');
      else caption(!side?'Время вышло':trap.u<.5?'Слишком рано':trap.u>.82?'Опоздали':'Не та сторона','Павел открыт на три!');
    }
    function resolveTrap(){
      if(!trap.good){
        if(timer>=.76){
          trap=null;mark.material.color.setHex(0xffe690);
          prime(0);
        }
        return;
      }
      if(!stolen&&timer>=1.04){
        stolen=true;meter.setAttribute('data-stop','');
        caption('Никита · Перехват!','Павел остался без броска');
      }
      if(timer>=2.15)advance();
    }
    function drawTrap(){
      const {u,side,choice,good}=trap;
      const t=stage==='trap'?0:timer;
      const change=smooth((u-.21)/.27),press=smooth(u/.44);
      const slide=smooth(t/.32),recover=good?0:smooth((t-.24)/.52);
      const ix=mix(mix(-1.30,choice*1.08*slide,press),-1.30,recover);
      const iz=dist-mix(.42,2.06-.82*slide,press*(1-recover));
      playPose(0,ix,0,iz,mix(mix(PI-.37,0,press),PI-.37,recover),'throw',
        good?sin(PI*slide):0,.84*max(sin(PI*press),sin(PI*slide),sin(PI*recover)));
      const take=clamp((t-.32)/.72);
      // Nikita backs out if Iskra closes his lane instead of Pavel's.
      const back=choice===-side ? .74*slide : 0;
      const nx=-side*mix(3.14,1.32+back,press*(1-recover)),nz=dist-.59-.59*press;
      playPose(2,nx,0,nz,side*PI/2,good&&t>.32?'hold':'block',
        good&&t>.32?take:.41+.25*press,.88*sin(PI*press));
      const px=side*(.61*change-.24*sin(PI*change))*(1-recover);
      const pz=dist-.29*change*(1-recover);
      playPose(1,px,0,pz,PI-side*(change-.5*press)*.68*(1-recover),'hold',
        max(recover,1-.67*press),.56*max(sin(PI*change),sin(PI*recover)));
      // Two dribbles, then a deflection off Iskra and one floor bounce
      // into Nikita's hands. Keep the position continuous on an early call.
      const k=u<.24?u/.24:u<.56?(u-.24)/.32:(u-.56)/.44;
      const by=ballR+(u<.24?1.23*(1-k*k):u<.56?3.76*k*(1-k):1.06*k*(2-k));
      const bx=side*(1.08*change-.51*sin(PI*change)),bz=dist-.43-.26*change;
      if(good){
        const hit=smooth(t/.32);
        const down=take<.36,duration=.72*(down ? .36 : .64);
        const h=down?take/.36:(take-.36)/.64;
        const y=(down?mix(mix(by,1.04,hit),ballR,h):mix(ballR,1.29,h))
          +G*duration*duration*h*(1-h)/2;
        placeAt(ball,mix(bx,nx+side*.43,take),y,mix(bz,nz,take));
      }else placeAt(ball,mix(bx,0,recover),mix(by,1.35,recover),mix(bz,dist-.43,recover));
      const receiver=good&&t>.32||u<.39;
      placeAt(mark,receiver?nx:side*1.08,.009,receiver?nz:dist-1.24);
      mark.material.color.setHex(receiver?0x79ffdf:0xffdc49);
    }
    function defend(){
      // Free throws cannot be contested. A missed window costs nothing
      // unless Iskra actually left the floor.
      attempt='';blocked=false;leap=impactTime=-1;
      meter.removeAttribute('data-stop');
      blockBtn.removeAttribute('data-hot');
      trapBtn.hidden=!player||value!==3||trapUsed;
      blockBtn.hidden=opening.hidden=!attempts;
      defense.hidden=!player||!slot||!attempts&&trapBtn.hidden;
      wait=.72;
      if(defense.hidden)return;
      opens=.91+[0,.14,.31,.05,.22][slot];
      shuts=opens+(reduce?.91:touch?.59:.49);wait=shuts+.28;
      opening.style.left=100*opens/wait+'%';
      opening.style.width=100*(shuts-opens)/wait+'%';
      needle.style.left='0%';
      blockBtn.textContent=(touch?'':'B · ')+'Блок ×'+attempts;
      caption('Павел · '+value+' очка',attempts?'Блок в жёлтой зоне':'Зови Никиту в ловушку');
    }
    function blockClock(){
      const hot=timer>=opens&&timer<=shuts;
      needle.style.left=100*clamp(timer/wait)+'%';
      if(!attempts)return;
      if(hot&&!blockBtn.hasAttribute('data-hot'))tone(880,.12,'sine',.04);
      blockBtn.toggleAttribute('data-hot',hot);
      caption('Павел · '+value+' очка',hot?'Прыгай!':timer<opens?'Блок в жёлтой зоне':'Окно закрыто');
    }
    function block(){
      if(stage!=='ready'||ui.hidden||defense.hidden||!attempts)return;
      // Judge the interval painted on screen at pointerdown, not at release.
      attempts--;leap=0;defense.hidden=true;
      if(blockBtn.hasAttribute('data-hot')){
        attempt='meet';wait=timer+.14;
        if(!recovered&&slot<marks.length-1)openLane();
        else caption('Искра','Прыжок!');
      }else{
        attempt=timer<opens?'early':'late';
        caption('Искра',attempt==='early'?'Рано! Павел выждал':'Поздно! Павел уже бросает');
      }
      blockBtn.removeAttribute('data-hot');
      if(defense.contains(document.activeElement))canvas.focus({preventScroll:true});
      tone(270,.13,'triangle');
    }
    blockBtn.onpointerdown=e=>{if(e.isPrimary&&e.button===0)block()};
    blockBtn.onclick=e=>{if(e.detail===0)block()};
    function caption(top,bottom){
      if(tag.textContent!==top)tag.textContent=top;
      if(cue.textContent!==bottom)cue.textContent=bottom;
    }
    function updateScore(){
      score(...points,'Точка '+(slot+1)+' / 5');
    }
    function gauge(v){
      ratio=v;
      pin.style.left=bar.style.width=(100*v)+'%';
      const sweet=abs(ratio-ideal)<=width;
      if(sweet&&!meter.hasAttribute('data-hit'))tone(720,.09,'sine',.032);
      meter.toggleAttribute('data-hit',sweet);
      if(stage==='kick'){
        caption('Скидка за дугу · 3 очка',sweet?'Бросай с ходу!':ratio>ideal?'Павел догоняет!':'Нажми «Бросок» на жёлтом');
        return;
      }
      if(stage==='read'){
        caption(play.mark?'Павел у Никиты':'Павел за Искрой',
          sweet?(play.mark?'Верни Искре!':'Бросок Никиты!'):
          ratio>ideal?'Павел возвращается':play.mark?'На жёлтом верни Искре':'На жёлтом — бросок Никиты');
        return;
      }
      const open=feint==='open',read=feint==='read';
      if(feint){
        const label=open?(Math.ceil(10*(windowTime-fakeTime))/10).toFixed(1).replace('.',',')+' с':read?'Под опекой':'Время вышло';
        if(fake.textContent!==label)fake.textContent=label;
      }else if(!player&&slot&&stage==='ready'){closeout();return}
      if(stage==='ready'&&canKick()){
        caption('Финт · 2 или 3 очка','Зажми для броска или дай пас на три');
        return;
      }
      caption(open?'Свободный бросок · '+value+' очка':read?'Павел разгадал финт':feint==='late'?'Павел вернулся':pts[value],
        sweet?'Отпускай!':stage==='hold'?'Отпусти в жёлтой зоне':
        open?'Зажми сейчас для броска':read?'Зажми и брось точно в жёлтую зону':
        touch?'Зажми палец на площадке':'Зажми пробел или кнопку мыши');
    }
    function place(){
      slot=Math.floor(turn/2);player=turn%2;
      trap=null;
      outlet=null;closeLane();
      follow=null;second.hidden=true;tipBtn.removeAttribute('data-hot');
      [dist,angle,value,ideal,width]=marks[slot];
      holder=null;timer=0;charge=0;netTime=-1;stage='ready';
      hitRim=hitBoard=scored=bounce=flash=false;
      pressure=0;feint='';fakeTime=-1;swat=false;
      play=null;delete meter.dataset.play;mark.material.color.setHex(0xffe690);
      pickBtn.hidden=buzzer||!!player||value!==2;
      for(const b of [passBtn,shootBtn])b.removeAttribute('data-hot');
      passBtn.hidden=!!player||!slot;shootBtn.hidden=true;
      passBtn.textContent=touch?'Пас':'R · Пас';
      updateScore();attack.hidden=track.hidden=!!player;
      fake.hidden=!!player||!slot;fake.disabled=false;
      fake.textContent=(touch?'':'F · ')+'Финт';fake.removeAttribute('data-hot');
      band();
      if(!player)gauge(0);else caption('Павел',pts[value]);
      defend();
    }
    function reset(){
      trapUsed=stolen=false;
      pickPoints=0;
      recovered=false;called=false;kickUsed=kickMade=false;putbacks=0;
      if(buzzer)return resetBuzzer();
      assists=0;lastFinisher=1;fooled=baskets=0;turn=0;slot=0;attempts=2;blocks=0;points=[0,0];made=swishes=clock=spin=0;
      // Pavel's accuracy varies between matches. A close contest stays attainable
      // since one of his two long shots is deliberately ambitious.
      aiErrors=[.25,-.65,.44,-.5,.4].map((e,i)=>e+(Math.random()-.5)*(i===0?1:2.1));
      const long=Math.random()<.5?2:4;
      aiErrors[long]=-1.52-Math.random()*.54;
      place();
    }
    function begin(key){
      if(buzzer)return decide(false);
      if(stage==='kick'||stage==='pick')return shoot();
      if(stage==='read'){choose(1);return}
      if(player||stage!=='ready'||holder!==null)return;
      canvas.focus({preventScroll:true});
      holder=key;stage='hold';charge=0;
      passBtn.hidden=pickBtn.hidden=true;
      if(!feint&&slot){
        fake.disabled=true;fake.removeAttribute('data-hot');
        fake.textContent=pressure>=.5?'Под опекой':'Бросок';
      }
    }
    function prime(error){
      if(ui.contains(document.activeElement))canvas.focus({preventScroll:true});
      release=error;timer=0;stage='jump';attack.hidden=track.hidden=true;
      // A late or short contested attempt can meet Pavel's palm.
      // Centre releases and free throws always clear the challenge.
      swat=!player&&slot&&abs(error)>1.05&&(feint==='read'||!feint&&pressure>=.5);
      defense.hidden=true;
      if(play){
        swat=play.mark===play.shooter;
        caption(play.shooter?'Никита':'Искра',play.pick?(play.shooter?'Бросок за три!':'Бросок в проходе!'):
          swat?'Павел идёт на блок!':abs(error)>1?(error<0?'Поторопились':'Опоздали'):'Бросок с передачи!');
      }else if(!attempt)caption(names[player],feint==='open'?'Бросок после финта':pts[value]);
      meter.removeAttribute('data-hit');
    }
    function launch(){
      if(outlet&&!outlet.choice){
        closeLane();
        caption('Искра','Блок!');
      }
      timer=shotTime=0;stage='flight';
      if(attempt==='meet')leap=.4;
      const range=play?play.range:dist,axis=play?play.axis:angle;
      const startZ=range-(player?.28:play?.shooter ? .27 : .50);
      const startY=player?2.36:play?.shooter ? 2.29 : 1.45;
      ball.position.set(sin(axis)*startZ,startY,cos(axis)*startZ);
      // Choose the arc by its apex. The charge changes range, not gravity.
      // Even at low frame rates an in-band release clears the front iron.
      const peak=4.125+(range-4.52)*.196;
      const vSpeed=Math.sqrt(2*G*(peak-startY));
      travel=(vSpeed+Math.sqrt(2*G*(peak-hoopY)))/G;
      // Nikita's higher release flattens the entry angle on a three.
      const tolerance=play?.shooter ? .055 : .064;
      const miss=min(2.5,min(1,abs(release))*tolerance+max(0,abs(release)-1)*.52);
      // A closed buzzer window is a short shot, outside bank-shot range.
      const hSpeed=(startZ+(buzzer&&reason?-1.65:Math.sign(release)*miss))/travel;
      if(!buzzer&&!player&&slot&&!play&&!swat&&!called&&abs(release)>1)
        follow={x:wing,z:spread(wing),run:0,lift:0,checked:false,good:false};
      if(play&&swat){
        // Reach into the actual shooting plane, accounting for the different
        // release heights and ranges of a wing jumper and a cut to the hoop.
        const t=play.shooter?.096:.108;
        play.handZ=startZ-hSpeed*t;
        play.handY=startY+vSpeed*t-.5*G*t*t;
      }
      velocity.set(-sin(axis)*hSpeed,vSpeed,-cos(axis)*hSpeed);tone(240,.085,'triangle');
    }
    function releaseControl(key){
      if(stage!=='hold'||holder!==key)return;
      holder=null;prime((ratio-ideal)/width);
    }
    function cancel(){
      if(stage==='hold'){
        stage='ready';holder=null;charge=0;
        passBtn.hidden=!slot||!!feint&&!canKick();
        pickBtn.hidden=!!feint||value!==2;
        if(!feint){fake.disabled=false;fake.textContent=(touch?'':'F · ')+'Финт'}
        gauge(0);
      }
    }
    canvas.addEventListener('blur',()=>{if(typeof holder==='string')cancel()});
    canvas.addEventListener('contextmenu',e=>e.preventDefault());
    canvas.addEventListener('pointerdown',e=>{
      if(e.button!==0||!e.isPrimary||ui.hidden)return;
      begin(e.pointerId);
      if(holder===e.pointerId)canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointerup',e=>releaseControl(e.pointerId));
    for(const type of ['pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{
      if(holder===e.pointerId)cancel();
    });
    function key(code,down){
      if(!outletUI.hidden){
        if(down){
          const accept=code==='Space'||code==='Enter';
          if(code==='ArrowLeft'||accept&&document.activeElement===leftCall)direct(-1);
          if(code==='ArrowRight'||accept&&document.activeElement===rightCall)direct(1);
        }
        return;
      }
      if(stage==='second'){
        if(down&&(code==='KeyE'||document.activeElement===tipBtn&&(code==='Enter'||code==='Space')))tip();
        return;
      }
      if(buzzer){
        if(down&&code==='KeyR')decide(true);
        if(down&&(code==='Enter'||code==='Space'))decide(document.activeElement===passBtn);
        return;
      }
      if(down&&(code==='KeyQ'&&player||document.activeElement===trapBtn&&(code==='Enter'||code==='Space')))startTrap();
      else if(down&&(code==='KeyQ'||document.activeElement===pickBtn&&(code==='Enter'||code==='Space')))pick();
      else if(down&&(code==='KeyR'||document.activeElement===passBtn&&(code==='Enter'||code==='Space')))pass();
      else if(down&&(code==='KeyF'||document.activeElement===fake&&(code==='Enter'||code==='Space')))pump();
      else if(down&&(code==='KeyB'||document.activeElement===blockBtn&&(code==='Enter'||code==='Space')))block();
      else if(code==='Space'||code==='Enter')down?begin(code):releaseControl(code);
    }
    function point(){
      if(follow?.good)value=2;
      scored=true;netTime=0;points[player]+=value;contact.set(0,hoopY,0);
      if(!player&&!follow?.good){made++;if(!hitRim&&!hitBoard)swishes++;if(feint==='open')baskets++}
      if(follow?.good){
        putbacks++;updateScore();caption('Никита · +2','Добивание!');
      }else if(buzzer){
        score(...points,'Под сирену');
        caption(lob?'Никита · +2':'Искра · +3',lob?'В одно касание!':'Победная трёшка!');
      }else if(play?.pick){
        pickPoints+=value;
        if(play.shooter){assists++;lastFinisher=1}
        updateScore();caption(play.shooter?'Никита · +3':'Искра · +2',play.shooter?'Пик-н-поп!':'Проход после заслона!');
      }else if(play){
        updateScore();
        assists++;lastFinisher=play.shooter;
        if(play.kick)kickMade=true;
        caption((play.shooter?'Никита':'Искра')+' · +'+value,play.kick?'Скидка за дугу!':play.shooter?'С паса Искры!':'Стенка с Никитой!');
      }else{
        updateScore();
        caption(names[player]+' · +'+value,hitBoard?'От щита!':hitRim?'От дужки!':value===3?'Чистая трёшка!':'Чистое попадание!');
      }
      tone(660,.22);tone(988,.19,'sine',.027);
    }
    function collide(dx,dy,dz,radius,restitution){
      const distance=hypot(dx,dy,dz);
      if(distance>=radius||!distance)return false;
      normal.set(dx,dy,dz).multiplyScalar(1/distance);
      ball.position.addScaledVector(normal,radius-distance);
      const closing=velocity.dot(normal);
      if(closing>=0)return false;
      velocity.addScaledVector(normal,-(1+restitution)*closing).multiplyScalar(.95);
      return closing<-.25;
    }
    function flight(dt){
      const p=ball.position,oldY=p.y;
      p.addScaledVector(velocity,dt);p.y-=G*dt*dt/2;velocity.y-=G*dt;
      spin-=dt*8;
      if(leap>=0)leap+=dt;
      if(blocked)impactTime+=dt;
      if(!blocked&&attempt==='meet'&&leap<.65){
        // Iskra jumps into the rising ball's path just after release. Resolve
        // the contact before the rim, preserving the actual rebound in 3D.
        const x=-.09,z=dist-.755;
        const y=1.12+leapHeight();
        if(collide(p.x-(cos(angle)*x+sin(angle)*z),p.y-y,
          p.z-(cos(angle)*z-sin(angle)*x),ballR+.113,.66)){
          blocked=true;blocks++;impactTime=0;contact.copy(p);
          caption('Искра · Защита','Блок!');
          if(outlet?.choice){
            redirect();
            if(outlet.choice!==outlet.side)caption('Блок!','Никита на другом фланге');
          }
          meter.setAttribute('data-stop','');
          tone(170,.17,'triangle',.1);tone(950,.13);
        }
      }
      if(swat&&!blocked&&!bounce&&shotTime<.28){
        // Palm slightly to the left of the defender's sternum, facing
        // downcourt. The same contact point covers both long-shot wings.
        const axis=play?play.axis:angle;
        const x=-.09,z=play?play.handZ:dist-1.11;
        const y=play?.handY??2.36;
        if(collide(p.x-(cos(axis)*x+sin(axis)*z),p.y-y,
          p.z-(cos(axis)*z-sin(axis)*x),ballR+.117,.61)){
          blocked=true;impactTime=0;contact.copy(p);
          caption('Павел · Защита','Бросок накрыт!');
          tone(170,.17,'triangle',.1);
        }
      }
      if(!scored){
        // Nearest points on the glass rectangle and the centreline of the
        // torus. An angled bank shot really leaves the original shot plane.
        if(collide(p.x-max(-.9,min(.9,p.x)),p.y-max(2.90,min(3.95,p.y)),p.z-boardZ,ballR,.69)){
          hitBoard=true;tone(135,.12,'triangle',.072);
        }
        const radius=hypot(p.x,p.z);
        if(radius>0&&radius<rim+ballR+.012){
          const k=1-rim/radius;
          if(collide(p.x*k,p.y-hoopY,p.z*k,ballR+.012,.59)){
            tone(360,.12,'triangle',.054);hitRim=true;
          }
        }
        if(oldY>=hoopY&&p.y<hoopY&&hypot(p.x,p.z)<rim-ballR)point();
      }else if(p.y>hoopY-.5){
        const drag=Math.exp(-24*dt),flex=Math.exp(-14*dt);
        velocity.x*=drag;velocity.z*=drag;p.x*=flex;p.z*=flex;
        velocity.y*=Math.exp(-4.4*dt);
      }
      if(p.y<ballR&&velocity.y<0){
        p.y=ballR;velocity.y*=-.68;velocity.x*=.65;velocity.z*=.65;
        if(!bounce)tone(99,.12,'triangle',.07);
        bounce=true;
      }
    }
    function advance(){
      if(buzzer)return finishBuzzer();
      turn++;
      if(turn<2*marks.length){place();return}
      stage='done';
      const [a,b]=points;
      finish({won:a>b,title:a>b?'Победа Искры!':a===b?'Ничья':'Павел победил',
        detail:'Искра '+a+' · Павел '+b+'. Попадания '+(made+putbacks)+' из 5, чистых — '+swishes+'. Блоков — '+blocks+'. После финта — '+baskets+'. С передачи — '+assists+'.'+(kickMade?' Скидка за дугу · +3.':'')+(putbacks?' Добивание Никиты · +2.':'')+(recovered?' Подбор Никиты · +1 блок.':'')+(stolen?' Ловушка · перехват с Никитой.':'')+(pickPoints?' После заслона · +'+pickPoints+'.':''),
        value:a,unit:'очк.'});
    }
    function update(dt){
      if(stage==='kick')dt*=catchTime/catchWindow;
      if(outlet){
        outlet.elapsed+=dt;
        if(!outletUI.hidden){
          remaining.style.transform='scaleX('+clamp(1-outlet.elapsed/outletTime)+')';
          dt*=(.14+hang)/outletTime;
        }
      }
      clock+=dt;timer+=dt;
      if(stage==='trap'){spin+=dt*3.5;trapMeter();return}
      if(stage==='pounce'){if(!stolen)spin-=dt*4.5;resolveTrap();return}
      if(stage==='pick'){spin+=dt*2.1;pickMeter();return}
      if(stage==='cut'){
        spin-=dt*5.3;
        if(timer>=finishTime){tone(192,.09,'triangle');prime(0)}
        return;
      }
      if(stage==='second')return secondChance(dt);
      if(buzzer&&updateBuzzer(dt))return;
      if(stage==='give'||stage==='return')spin-=dt*5.3;
      else if(stage==='ready'&&!player)spin+=dt*2.1;
      if(netTime>=0)netTime+=dt;
      if(leap>=0&&stage!=='flight'&&stage!=='result')leap+=dt;
      if(stage==='give'||stage==='read'||stage==='return'){setup();return}
      if(stage==='kick'){spin-=dt*5.3;fakeTime+=dt;catchPass(dt);return}
      if(!buzzer&&!player&&slot){
        if(feint){
          fakeTime+=dt;
          if(feint==='open'&&fakeTime>=windowTime&&(stage==='ready'||stage==='hold')){
            feint='late';passBtn.hidden=true;band();tone(212,.1,'triangle');
          }
          if(stage==='ready')gauge(0);
        }else if(stage==='ready')closeout();
      }
      if(stage==='ready'&&player){
        if(!defense.hidden)blockClock();
        if(timer>=wait)prime(aiErrors[slot]);
      }
      else if(stage==='hold'){
        // An audible cue and a short easing window leave time to lift a
        // finger on a small display without changing the ballistic target.
        const inBand=abs(ratio-ideal)<=width;
        const speed=inBand?(reduce?.26:touch?.34:.46):(reduce?.51:.65);
        charge+=dt*speed;
        gauge(1-abs(1-charge%2));
      }else if(stage==='jump'&&timer>=hang)launch();
      else if(stage==='flight'){
        const close=!player&&!reduce&&!hitRim&&!hitBoard&&abs(release)<.75&&
          shotTime>=travel-.119&&shotTime<travel+.146;
        const stop=!reduce&&(attempt==='meet'||swat)&&shotTime<.18;
        const time=stop?dt*.32:close?dt*.42:dt;
        const steps=Math.max(1,Math.ceil(time*240));
        for(let i=0;i<steps;i++){
          flight(time/steps);
          // Check at the physics step, even if the rendered frame
          // straddles the catch by more than a ball diameter.
          if(blocked&&outlet&&outlet.choice===outlet.side&&impactTime>=catchAt){
            secure();
            if(outlet.caught)return;
          }
        }
        shotTime+=time;
        if(follow&&!scored&&!bounce){
          if(!follow.checked)chaseBall(time);
          else follow.lift=max(0,follow.lift-time/.34);
        }
        if(scored&&!flash&&netTime>.14){tone(1320,.21);flash=true}
        if((!scored&&(bounce||shotTime>travel+(follow?.good?2.7:1.6)))||(scored&&netTime>.64)){
          stage='result';timer=0;
          if(!buzzer&&!scored&&!blocked)caption(play?.shooter?'Никита':names[player],hitRim?'Чуть-чуть мимо':release<0?'Недолёт':'Перелёт');
        }
      }else if(stage==='result'){
        if(bounce||scored)flight(dt);
        if(timer>(outlet?.caught||play?.pick&&!scored?1.22:.56))advance();
      }
    }
    function placeAt(o,x,y,z){
      o.position.set(cos(angle)*x+sin(angle)*z,y,cos(angle)*z-sin(angle)*x);
    }
    function leapHeight(){
      if(leap<0||leap>=1.08)return 0;
      return .5*G*leap*(1.08-leap)*(attempt==='meet'?1.145:.45);
    }
    function draw(){
      const preparing=stage==='jump',flying=stage==='flight'||stage==='second',after=stage==='result'||stage==='done';
      const lift=preparing?smooth(timer/hang):flying?1-smooth(shotTime/.28):0;
      const shot=preparing?lift:flying?1-smooth(shotTime/.62):0;
      const setBack=after?smooth(timer/.56):0;
      const off=1.30;
      const reach=leapHeight();
      const cut=attempt==='meet'?smooth(reach/1.26):.35*smooth(reach/.7);
      const pumpLift=feint?smooth(fakeTime/.18)*(1-smooth((fakeTime-.18)/.21)):0;
      const bite=feint==='open'?clamp((fakeTime-.11)/.66):0;
      const chase=swat?(preparing?smooth(timer/hang):flying?1-smooth((shotTime-.18)/.28):0):0;
      const guard=!player&&slot?(flying?1-smooth((shotTime-.18)/.6):after?0:1):0;
      tell.visible=!!guard&&stage==='ready'&&!feint;
      mark.visible=true;
      actors[2].root.visible=shades[3].visible=!!slot&&!player||!!outlet||!!trap;
      if(buzzer)drawBuzzer(lift,shot,flying,after);
      else if(trap)drawTrap();
      else if(play?.pick)drawPick(lift,shot,flying,after);
      else if(play?.kick)drawKick(lift,shot,flying,after);
      else if(play)drawPlay(lift,shot,flying,after);
      else{
        if(follow){
          const {x,z,run}=follow,rise=sin(PI*.5*follow.lift);
          const yaw=Math.atan2(-x,-z);
          const facing=mix(Math.atan2(-wing,dist-spread(wing)),yaw<0?yaw+tau:yaw,smooth(shotTime/.36));
          const win=scored&&follow.good;
          playPose(2,x,.36*rise,z,facing,win?'win':'throw',win?smooth(netTime/.21):rise,run);
        }else if(actors[2].root.visible&&!outlet)playPose(2,wing,0,spread(wing),Math.atan2(-wing,dist-spread(wing)),'hold',.62);
        for(let i=0;i<2;i++){
          const active=player===i,actor=actors[i],awaiting=!active;
          const jumping=i===0&&reach>0;
          let liftY=jumping?reach:active?lift*(i?.23:.32):0;
          // Trade places as the camera comes back from Iskra's shot.
          const change=after&&!player&&!reduce?setBack:0;
          const waiting=awaiting?1-change:change;
          const approach=jumping?cut:0;
          let lateral=mix(waiting*(i?off:-off),-.24,approach);
          let z=dist-mix(waiting*.42,.86,approach);
          let yaw=mix(PI+waiting*(i?.37:-.37),.97,approach);
          if(jumping&&outlet?.choice)yaw+=outlet.choice*.42*approach*smooth((leap-.38)/.23);
          const holding=active&&!shot&&!after&&!flying;
          const winning=stage==='done'?points[i]>points[1-i]:active&&scored;
          let action=jumping?'throw':winning?'win':holding?'hold':active&&preparing&&i?'launch':'throw';
          let amount=jumping?approach*.86:winning?stage==='done'?1:smooth(netTime/.2):holding?1:active?shot:0;
          let run=jumping?approach*.43:sin(change*PI)*.7;
          if(i&&guard){
            const press=feint==='read'?mix(pressure,1,smooth(fakeTime/.4)):pressure;
            const past=smooth((fakeTime-.11)/.73)*(1-smooth((fakeTime-windowTime+.96)/.94));
            const cross=feint==='open'?past:0;
            const x=mix(mix(1.38,.54,press),camera.aspect<.84?-.95:-1.5,cross);
            const step=mix(mix(1.92,1.31,press),1.03,cross);
            lateral=mix(lateral,mix(x,.15,chase),guard);
            z-=guard*(mix(step,1.27,chase)-.42);
            yaw=mix(yaw,tau-Math.atan2(lateral,dist-z),guard);
            if(tell.visible){
              placeAt(tell,lateral,.015,z);
              tell.material.color.setHex(pressure>=.5?0x6affeb:0xcee2ff);
              tell.geometry.setDrawRange(0,6*Math.round(60*min(1,2*pressure)));
            }
            liftY=guard*(.5*G*.66*.66*bite*(1-bite)+.14*chase);
            action='block';amount=guard*max(.18+.45*press,sin(PI*bite),chase);
            const moving=feint==='read'?fakeTime<.4:!feint&&stage==='ready';
            run=guard*.38*((moving?sin(PI*press):0)+sin(PI*cross));
          }else if(!i&&pumpLift&&!flying&&!after){
            action='throw';amount=max(shot,.85*pumpLift);
          }
          placeAt(actor.root,lateral,liftY,z);
          actor.root.rotation.order='YXZ';
          actor.root.rotation.y=angle+yaw;
          actor.root.rotation.x=-.26*approach;
          actor.pose({time:clock,action,run,amount});
          placeAt(shades[i],lateral,.006,z);shades[i].rotation.order='YXZ';shades[i].rotation.y=angle;
          shades[i].material.opacity=max(.26,1-liftY*.6);
        }
        if(outlet)receiver();
        else placeAt(mark,0,.009,dist);
        const bringing=smooth(charge/.38);
        if(!flying&&!after){
          // Iskra pops the ball up off her horns, Pavel releases above his head.
          const ready=preparing?mix(bringing,1,smooth(timer/.14)):max(bringing,pumpLift);
          const lateral=player?0:.46*(1-ready);
          const z=dist-(player?mix(.43,.28,lift):mix(.58,.50,ready));
          const y=player?mix(1.35,2.36,lift):mix(dribble(),1.13,ready)+.32*max(lift,pumpLift*.77);
          placeAt(ball,lateral,y,z);
        }
      }
      shades[2].position.set(ball.position.x,.011,ball.position.z);
      shades[2].material.opacity=1-.78*clamp(ball.position.y/4);
      ball.rotation.order='YXZ';ball.rotation.set(spin,angle+.27,.22);
      const flex=netTime<0||netTime>.65?0:Math.sin(netTime*15)*Math.exp(-netTime*4.1);
      net.scale.set(1+.25*flex,1+.46*flex,1+.25*flex);
      net.rotation.x=.25*flex;
      // Start from behind the shooter. Follow long shots into the hoop, then pull
      // back to the same point before the other turn. Reduced motion keeps a fixed lens.
      effects();
      if(buzzer)return buzzerCamera();
      const dolly=reduce||blocked?0:flying?smooth((shotTime/travel-.2)/.8):after?1-setBack:0;
      const up=reduce||blocked?0:flying?sin(PI*clamp(shotTime/travel)):0;
      const pair=actors[2].root.visible||reduce&&player&&slot&&slot<marks.length-1&&!recovered;
      const sideView=pair&&camera.aspect>=1;
      const rear=max(pair?4.82:camera.aspect<.85?4.22:4.15,(pair?5.22:2.52)/camera.aspect),side=player?-.59:pair?.06:.59;
      const camSide=mix(after&&!player&&!reduce?mix(side,-.59,setBack):side,follow?1.76:.64,dolly);
      const retreat=play?.kick&&!reduce?(stage==='kick'?smooth(timer/catchTime):1):0;
      const camZ=mix(dist+rear+retreat*1.16,max(follow?4.86:3.55,2.23/camera.aspect),dolly);
      camera.position.set(cos(angle)*camSide+sin(angle)*camZ,
        mix(sideView?1.28:pair?1.82:1.28,2.61,dolly)+1.2*up,cos(angle)*camZ-sin(angle)*camSide);
      const angleY=mix(sideView?.76:1.16,3.04,dolly)+1.88*up;
      const stop=reduce||play||outlet?0:max(cut,.69*chase);
      if(stop){
        const x=-3.24,z=dist+rear*.76;
        camera.position.x=mix(camera.position.x,cos(angle)*x+sin(angle)*z,stop);
        camera.position.y=mix(camera.position.y,1.53,stop);
        camera.position.z=mix(camera.position.z,cos(angle)*z-sin(angle)*x,stop);
      }
      camera.lookAt((sin(angle)*(dist-.66)-cos(angle)*.18)*stop,
        mix(angleY,1.48,stop),(cos(angle)*(dist-.66)+sin(angle)*.18)*stop);
    }
    // Optional last possession. Nikita cuts to the rim and Pavel must
    // choose between following him and contesting Iskra at the arc.
    const challenge={id:'buzzer',title:'Под сирену · Серия побед'};
    const modeBtn=document.createElement('button');
    modeBtn.id='bbMode';modeBtn.textContent='Испытание «Под сирену»';
    options.append(modeBtn);
    let buzzer=false,tries=0,streakWins=0,stayBack,lob,decision,reason;
    const limit=5,gather=.2,lobTime=1.03,meeting=gather+lobTime;
    function help(){
      if(stage==='trap')return 'Никита закроет один фланг. Дождись перевода мяча и перекрой Павлу второй. Если ошибёшься, Павел бросит без опеки.';
      if(stage==='ready'&&!defense.hidden&&!trapBtn.hidden)return 'Против трёхочкового один раз за матч можно позвать Никиту в ловушку. Попытка блока сохранится.';
      if(stage==='pick')return 'Никита ставит заслон. Можно пройти к кольцу на два очка или подождать, пока Никита откроется за дугой на три.';
      if(stage==='kick')return 'Искра выманила Павла. Никита выходит за дугу на трёхочковый. Мяч уже в пути!';
      if(stage==='ready'&&canKick())return 'Павел в прыжке! Брось на два очка или отдай Никите на три. На скидку есть одна попытка за матч.';
      if(!outletUI.hidden)return 'Никита открылся '+(outlet.side<0?'слева':'справа')+'. Сбей мяч ему в руки. Удачный подбор вернёт одну попытку блока за матч.';
      if(stage==='second')return 'Никита под кольцом. В жёлтой зоне нажми '+(touch?'«Добить»':'E')+', чтобы добить мяч в прыжке. Одна попытка за матч. За попадание команда получит два очка.';
      if(!buzzer)return;
      return 'Вы с Никитой уступаете Павлу 9:10. До сирены пять секунд. Следи за Павлом и выбери свободного игрока. Сколько атак подряд вы выиграете?';
    }
    function controls(){
      if(stage==='trap')return 'В жёлтой зоне '+(touch?'коснись стрелки':'нажми ← или →')+' со стороны мяча.';
      if(stage==='ready'&&!defense.hidden&&!trapBtn.hidden)return (touch?'Нажми «Ловушка»':'Нажми Q')+' до броска Павла.';
      if(stage==='pick')return touch?'На жёлтом нажми «Проход +2» или на бирюзовом «Пас +3».':'На жёлтом нажми пробел или на бирюзовом R.';
      if(stage==='kick')return play.error==null?'На жёлтом нажми '+(touch?'«Бросок»':'пробел')+' один раз. Никита бросит сразу после приёма.':'Команда принята. Никита бросит сразу после приёма.';
      if(stage==='ready'&&canKick())return touch?'Зажми площадку для броска или нажми «За дугу».':'Зажми пробел для броска или нажми R для скидки.';
      if(!outletUI.hidden)return touch?'Коснись стрелки со стороны Никиты.':'Нажми ← или → в сторону Никиты.';
      if(!buzzer)return;
      return 'В жёлтой зоне нажми один раз. Павел вышел к Искре — '+(touch?'«Навес»':'R (навес Никите)')+
        '. Остался у кольца — '+(touch?'«Бросок»':'пробел (трёшка Искры)')+'.';
    }
    modeBtn.onclick=()=>{
      buzzer=!buzzer;
      modeBtn.textContent=buzzer?'Вернуться к пяти точкам':'Испытание «Под сирену»';
      reset();
    };
    function resetBuzzer(){
      turn=8;points=[9,10];attempts=0;clock=spin=shotTime=0;
      made=swishes=0;lob=null;decision=-1;reason='';
      stayBack=tries===1||tries>1&&Math.random()<.5;
      place();angle=0;
      // Teach both reads before varying the pace of Nikita's cut. Even
      // the last in-band lob leaves time for the finish before the horn.
      ideal=tries<2?.605:.52+.085*Math.random();
      width=reduce?.13:touch?.12:.105;
      zone.style.left=100*(ideal-width)+'%';zone.style.width=200*width+'%';
      fake.hidden=true;
      passBtn.hidden=shootBtn.hidden=false;
      passBtn.textContent=touch?'Навес':'R · Навес';
      shootBtn.textContent=touch?'Бросок':'Пробел · Бросок';
      mark.material.color.setHex(0x82fff3);
      decisionMeter();
    }
    function decisionMeter(){
      const visible=clock>=1.08;
      const target=!visible?'give':stayBack?'shoot':'return';
      if(meter.dataset.play!==target)meter.dataset.play=target;
      const v=clock/limit,hot=abs(v-ideal)<=width;
      if(hot&&!meter.hasAttribute('data-hit'))tone(890,.13);
      meter.toggleAttribute('data-hit',hot);
      pin.style.left=bar.style.width=100*v+'%';
      score(...points,'До сирены · '+(limit-clock).toFixed(1).replace('.',',')+' с');
      caption(!visible?'Одна атака':stayBack?'Павел под кольцом':'Павел вышел к Искре',
        !visible?'Следи за защитой':v>ideal+width?'Окно закрыто':
          (hot?'Сейчас! ':'На жёлтом · ')+(stayBack?'Бросок Искры':'Навес Никите'));
    }
    function decide(pass){
      if(stage!=='ready'||ui.hidden)return;
      decision=clock;
      const error=(clock/limit-ideal)/width;
      const late=clock+(pass?meeting:hang)>limit;
      reason=late?'Сирена до броска':abs(error)>1?(error<0?'Слишком рано':'Слишком поздно'):'';
      prime(error);
      score(...points,'Под сирену');
      if(pass){
        // The lob travels to a point above Nikita's forehead. A mistimed
        // pass sails wide and continues from exactly the same arc.
        stage='lob';swat=false;value=2;
        lob={wide:!!reason,fromY:dribble()};
        caption('Искра → Никита','Навес!');
        tone(328,.12,'triangle');
      }else{
        swat=!stayBack;
        caption('Искра · 3 очка',swat?'Павел идёт на блок!':'Бросок из-за дуги!');
      }
    }
    function updateBuzzer(dt){
      if(stage==='ready'){
        if(clock<limit){decisionMeter();return false}
        if(ui.contains(document.activeElement))canvas.focus({preventScroll:true});
        decision=limit;stage='result';timer=0;
        attack.hidden=true;reason='Время вышло';
        score(...points,'Сирена');caption('Искра',reason);
        tone(142,.34,'square',.022);return true;
      }
      if((stage==='lob'||stage==='jump')&&clock>=limit){
        stage='result';timer=0;reason='Сирена до броска';
        score(...points,'Сирена');caption('Время вышло',reason);
        tone(142,.34,'square',.022);return true;
      }
      if(stage!=='lob')return false;
      spin-=dt*5;
      if(timer<meeting)return true;
      const x=lob.wide?-1.54:-.48,y=2.78,z=.77;
      ball.position.set(x,y,z);
      shotTime=timer=0;stage='flight';
      if(lob.wide){
        velocity.set((x+.23)/lobTime,(y-1.3)/lobTime-G*lobTime/2,(z-dist+.5)/lobTime);
        travel=.36;caption('Мяч прошёл мимо',reason);
      }else if(stayBack){
        blocked=true;impactTime=0;contact.copy(ball.position);
        velocity.set(-2.14,-1.5,3.1);travel=.44;
        reason='Павел перехватил навес';
        caption('Павел · Защита','Перехват!');tone(150,.16,'triangle');
      }else{
        // Redirect in one touch. The ordinary rim, glass and net physics
        // decide the basket, including at a low frame rate.
        travel=.47;
        velocity.set(-x/travel,(hoopY-y)/travel+G*travel/2,-z/travel);
        caption('Никита · 2 очка','В одно касание!');tone(492,.11,'triangle');
      }
      return true;
    }
    function finishBuzzer(){
      stage='done';tries++;
      streakWins=scored?streakWins+1:0;
      const how=scored?(lob?'Никита замкнул навес Искры':'Искра попала из-за дуги'):
        reason||(blocked?'Павел накрыл бросок':'Промах');
      finish({title:scored?'Победный бросок!':'Павел выстоял',
        detail:points.join(':')+' · '+how+'. '+(scored?'Побед подряд — '+streakWins+'.':'Попробуйте ещё раз.'),
        value:streakWins,unit:n=>({one:'победа',few:'победы',many:'побед'})[new Intl.PluralRules('ru').select(n)]});
    }
    function drawBuzzer(lift,shot,flying,after){
      const waiting=stage==='ready',read=smooth((clock-.23)/1.26);
      const age=decision<0?0:clock-decision;
      const cut=smooth((clock-.24)/(ideal*limit-.67));
      const run=lob?smooth(age/meeting):0;
      const jump=lob&&!lob.wide?max(0,.74-G*(age-meeting)**2/2):0;
      const feed=lob?smooth(age/gather):0;
      const celebrate=scored?smooth(netTime/.22):0;
      const nx=mix(-2.73,-1.59,cut),nz=mix(5.1,2.51,cut);
      const close=stayBack&&lob&&!lob.wide;
      const step=swat?(flying?1-smooth(shotTime/.45):after?0:lift):0;
      const pressX=mix(-.86,stayBack?-.35:.16,read);
      const pressZ=mix(3.34,stayBack?.57:dist-1.27,read);
      const moving=sin(PI*read);
      playPose(0,0,lob?0:.32*lift,dist,PI,scored?'win':'throw',
        scored?celebrate:lob?feed*(1-smooth((age-gather)/.48)):shot);
      const pivot=lob&&!stayBack?-2.81*smooth((age-.23)/.68):0;
      playPose(1,pressX,close?jump*.89:.18*step,pressZ,stayBack?-.16:pivot,'block',
        .38+.62*(close?smooth((age-.75)/.46)*(1-smooth((age-meeting)/.54)):step),moving*.84);
      const x=mix(nx,close?-1.18:-.63,run),z=mix(nz,close?1.04:.96,run);
      playPose(2,x,jump,z,PI-.59,scored?'win':'throw',scored?celebrate:
        lob?smooth((age-.62)/.57)*(1-smooth((age-meeting)/.55)):.18,
        max(sin(PI*cut)*(1-run),sin(PI*run))*.87);
      mark.visible=waiting&&clock>=1.08;
      placeAt(mark,stayBack?0:x,.009,stayBack?dist:z);
      if(stage==='lob'){
        const u=clamp((timer-gather)/lobTime);
        ball.position.set(mix(mix(.46,-.23,feed),lob.wide?-1.54:-.48,u),
          mix(mix(lob.fromY,1.3,feed),2.78,u)+G*lobTime**2*u*(1-u)/2,mix(dist-.5,.77,u));
      }else if(!flying&&!after){
        ball.position.set(.46*(1-lift),mix(dribble(),1.45,lift),dist-.5);
      }
    }
    function buzzerCamera(){
      const wide=camera.aspect>=1;
      const approach=reduce||decision<0?0:smooth((clock-decision)/(lob?1.4:1.7));
      const rear=max(5.54,4.25/camera.aspect),rise=sin(PI*approach);
      camera.position.set(mix(-.2,2.27,approach)+.51*rise,mix(wide?1.64:2.17,2.45,approach)+.46*rise,
        mix(dist+rear,max(4.3,3.7/camera.aspect),approach));
      camera.lookAt(mix(-.61,-.23,approach),mix(1.08,2.65,approach)+(lob?.33:1.46)*rise,.55);
    }
    function resize(){
      camera.fov=reduce?60:camera.aspect<.85?54:51;
      camera.updateProjectionMatrix();
    }
    return {resize,reset,update,draw,cancel,key,help,controls,dispose,challenge:()=>buzzer?challenge:null};
  }
};
