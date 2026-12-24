// The sand court is 8 × 16 metres. Positive Z is Iskra's half.
window.iskraSports.volleyball={
  title:'Волейбол',
  place:'Пляж · 2 на 2',
  intro:'Вы с Машей против Павла и Лены. Побеждает команда, которая первой наберёт пять очков.',
  controls:touch=>touch?'Выбери сторону и жми на жёлтом. Сразу после «Подать» зови Машу на «Мягкий блок». Подача «В стык» для перехвата. После приёма выбери «Обманку» или «За спину». Для блок-аута жми «От рук» на белой полоске.':'← → выбирают сторону. Пробел на жёлтом. После подачи F — мягкий блок. R на подаче — в стык. F на приёме — пас Маше. После приёма Q — обманка. Для блок-аута жми R после приёма, затем Q в сторону блока на белой полоске.',
  create({T,scene,camera,canvas,ui,style,options,touch,reduce,eco,score,finish,tone,person,goat}){
    const {PI,sin,cos,min,max,abs,hypot}=Math,tau=PI*2;
    const clamp=(n,lo=0,hi=1)=>max(lo,min(hi,n)),mix=(a,b,t)=>a+(b-a)*t;
    let seed=5029;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const vector=(...v)=>new T.Vector3(...v);
    const mango=0xffbb29,navy=0x203357,foam=0xfff5dc,red=0xe14c4d,reef=0x058c99;
    function mesh(geo,mat,x=0,y=0,z=0){
      const o=new T.Mesh(geo,mat);
      scene.add(o);o.position.set(x,y,z);
      return o;
    }
    function texture(w,h,paint){
      const c=document.createElement('canvas');
      c.width=w;c.height=h;
      paint(c.getContext('2d'),w,h);
      const map=new T.CanvasTexture(c);
      map.colorSpace='srgb';map.anisotropy=eco?1:4;
      return map;
    }
    function basic(parameters){return new T.MeshBasicMaterial(parameters)}
    function patch(map,w,h,x,y,z,opacity=1){
      const p=mesh(new T.PlaneGeometry(w,h),basic({map,transparent:true,opacity,depthWrite:false}),x,y,z);
      p.rotation.x=-PI/2;return p;
    }
    function gradient(g,h,stops){
      const f=g.createLinearGradient(0,0,0,h);
      for(const [at,color] of stops)f.addColorStop(at,color);
      g.fillStyle=f;
    }
    function ellipse(g,x,y,w,h,angle,c){
      g.beginPath();g.ellipse(x,y,w,h,angle,0,tau);g.fillStyle=c;g.fill();
    }
    scene.background=new T.Color(0x9bdbec);
    scene.add(new T.HemisphereLight(0xfff3e5,0xffddb4,1.77));
    const keyLight=new T.DirectionalLight(0xffe6bd,2.1);
    keyLight.position.set(6,7,-5);scene.add(keyLight);
    const rim=new T.DirectionalLight(0xc9e7ff,.72);
    rim.position.set(-5,3,6);scene.add(rim);

    // Low sun, clouds and distant headlands, projected behind the dynamic water.
    // Crop unused upper sky while retaining texel density and horizon alignment.
    const sky=texture(eco?1024:1536,eco?160:240,(g,width,height)=>{
      const w=2048,h=512;
      g.scale(width/w,height/320);g.translate(0,-192);
      gradient(g,h,[[0,'#2b65b4'],[.46,'#49afdc'],[.69,'#9bdbeb'],[.89,'#ffdea3'],[1,'#ffae84']]);
      g.fillRect(0,0,w,h);
      const sx=1118,sy=459;
      // Low bands of warm haze beneath the cool cloud tops.
      gradient(g,h,[[0,'#d281f000'],[.68,'#e789ff00'],[.82,'#e993af59'],[.94,'#ffb86ca2'],[1,'#ffaf7d00']]);
      g.fillRect(0,0,w,h);
      const shine=g.createRadialGradient(sx,sy,19,sx,sy,300);
      shine.addColorStop(0,'#fffcd7');shine.addColorStop(.24,'#ffe99399');shine.addColorStop(1,'#ffd7bc00');
      g.fillStyle=shine;g.fillRect(0,0,w,h);
      const disk=g.createRadialGradient(sx,sy,20,sx,sy,73);
      disk.addColorStop(0,'#fff9c7');disk.addColorStop(.33,'#ffe594a3');disk.addColorStop(1,'#ffcf7a00');
      g.fillStyle=disk;g.fillRect(sx-74,sy-74,148,148);
      ellipse(g,sx,sy,21,21,0,'#fffef1');
      for(let i=0;i<36;i++){
        const x=370+random()*1300,y=220+random()*258,s=.26+random();
        for(let j=0;j<20;j++){
          const a=random()-.5;
          ellipse(g,x+a*130*s,y-15*s*random()*(1-2*abs(a)),(6+45*random())*s,(1+7*random())*s,0,'#fffaff2b');
        }
      }
      // Backlit banks just above the water. Leave clear sky around the sun.
      for(const [cx,cy,r] of [[833,452,71],[987,482,79],[1062,475,29],[1193,468,42],[1272,454,83]]){
        g.save();g.translate(cx,cy);
        const cloud=g.createLinearGradient((sx>cx?1:-1)*r*.056,-r*.35,0,1);
        cloud.addColorStop(0,'#fffde3');cloud.addColorStop(.42,'#ffdca1');
        cloud.addColorStop(.77,'#d78d97');cloud.addColorStop(.94,'#a3709499');
        cloud.addColorStop(1,'#ffc98f00');
        g.fillStyle=cloud;g.beginPath();
        for(let j=-8;j<=8;j++){
          const x=r*j/9,f=1-abs(j)/9;
          const y=r*(.032+f*(.08+.1*sin(j*7+cx)**2));
          g.moveTo(x+r*.22,-y);g.ellipse(x,-y,r*.22,y,0,0,tau);
        }
        g.fill();g.restore();
      }
      for(const edge of [1,-1])for(let layer=0;layer<3;layer++){
        // Haze warms the valleys below the cool silhouettes.
        const bank=g.createLinearGradient(0,h-50,0,h);
        bank.addColorStop(0,['#ab8da5','#776d91','#415873'][layer]);
        bank.addColorStop(1,['#ffc794','#dc9a91','#8d8193'][layer]);
        g.fillStyle=bank;g.beginPath();g.moveTo(1024,h);
        let y=0;
        for(let j=0;j<1024;j++){
          y=.87*y+.13*random();
          if((j&1)===0)continue;
          const p=j*(.018+layer*.006)+edge*2;
          const scale=clamp((j-(edge===1?150:60)-54*layer)*.008);
          g.lineTo(1024+j*edge,h-scale*(22+14*sin(p)+6*sin(p*2.7)+18*y));
        }
        g.lineTo(1024+1024*edge,h);g.fill();
      }
      for(let i=0;i<11;i++){
        const x=905+random()*135,y=367+random()*60,s=1+3.5*random();
        g.strokeStyle='#4b6685aa';g.lineWidth=.9;
        g.beginPath();g.moveTo(x-2*s,y-s);g.quadraticCurveTo(x-s,y-s,x,y);g.quadraticCurveTo(x+s,y-s,x+2*s,y-s);g.stroke();
      }
    });
    sky.repeat.y=512/320;
    mesh(new T.PlaneGeometry(340,85),basic({map:sky}),0,42.5,-100);
    const clock={value:0};
    const sea=new T.ShaderMaterial({
      uniforms:{clock},
      vertexShader:`
        varying vec3 world;
        void main(){
          world=(modelMatrix*vec4(position,1.)).xyz;
          gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
        }`,
      fragmentShader:`
        varying vec3 world;
        uniform float clock;
        void main(){
          vec2 p=world.xz;
          float d=-p.y-9.85;
          float a=sin(dot(p,vec2(.84,7.1))+clock*2.1);
          float b=sin(dot(p,vec2(-1.3,14.2))+clock*2.9+a);
          float c=sin(dot(p,vec2(4.5,26.1))-clock*1.7+b);
          float ripple=a*.38+b*.31+c*.31;
          float swell=d+.22*sin(p.x*1.35)+.25*sin(clock*1.33+p.x*.18);
          float foam=1.-smoothstep(.08,.27,abs(swell-.47+.09*c));
          foam+=.65*max(0.,ripple)*smoothstep(.5,.8,swell)*(1.-smoothstep(1.,2.,swell));
          vec3 sea=mix(vec3(.26,.86,.81),vec3(.035,.57,.73),smoothstep(.4,12.,d));
          sea=mix(sea,vec3(.11,.38,.61),smoothstep(10.,70.,d));
          sea+=ripple*.09*(1.-smoothstep(3.,35.,d));
          sea=mix(vec3(.91,.73,.51),sea,smoothstep(.15,1.8,swell));
          // Match the horizon glow to the actual solar disk, even when
          // the camera slides to follow the player along the baseline.
          vec3 sun=vec3(15.61,8.8,-100.);
          float glint=normalize(world-cameraPosition).x-normalize(sun-cameraPosition).x;
          float glare=exp(-85.*glint*glint);
          sea=mix(sea,vec3(1.,.92,.68),glare*(.38+.58*smoothstep(.28,.65,ripple)));
          // Broad sun path with sharper broken facets in the foreground.
          float crest=sin(47.*p.y+1.82*p.x+clock*3.75+b*1.5);
          float broken=smoothstep(.63,.94,.53*c+.34*b+.32*crest);
          sea+=vec3(.95,.82,.55)*broken*glare*(1.-smoothstep(9.,52.,d));
          sea+=.57*foam+.23*(1.-smoothstep(.03,.12,abs(swell-.23-.05*c)));
          sea=mix(sea,vec3(.92,.79,.61),.38*smoothstep(35.,86.,d));
          // Broken sail reflections below the hulls, rippled by the
          // same waves as the sun path. The boats sit several metres apart.
          if(d>23.){
            vec2 hull=p.x>0.?vec2(12.,-54.):p.x< -12.?vec2(-19.,-65.):vec2(-8.,-46.);
            float depth=p.y-hull.y;
            float scale=depth/(cameraPosition.z-p.y);
            float u=p.x-hull.x+(p.x-cameraPosition.x)*scale+1.6*ripple;
            float tail=smoothstep(-.5,1.,depth)*(1.-smoothstep(3.,19.,depth));
            float band=tail*(1.-smoothstep(1.2,2.6,abs(u)+.18*scale*cameraPosition.y));
            vec3 tint=hull.x>0.?vec3(.01,.32,.35):hull.x< -12.?vec3(.9,.3,.28):vec3(1.,.57,.09);
            sea=mix(sea,mix(tint,vec3(.99,.92,.75),smoothstep(-.2,.2,u)),band*(.42+.35*b));
          }
          gl_FragColor=vec4(sea,smoothstep(.0,.2,swell));
        }`,
      transparent:true
    });
    mesh(new T.PlaneGeometry(320,90),sea,0,.019,-54.78).rotation.x=-PI/2;

    const sand=texture(eco?1024:1536,eco?768:1152,(g,w,h)=>{
      const pixels=g.createImageData(w,h);
      // Wind ripples on a 4 × 2 grid. Keep full horizontal detail for the
      // lines and emblem, foreshorten the beach along the viewing axis.
      const step=4,count=w/step;
      function columns(n){
        const s=new Float32Array(count+1),c=new Float32Array(count+1);
        for(let i=0;i<=count;i++){s[i]=sin(n*i/count);c[i]=cos(n*i/count)}
        return [s,c];
      }
      const [s27,c27]=columns(27),[s47,c47]=columns(47),[s19,c19]=columns(19),[s31,c31]=columns(31);
      const rows=new Float32Array(4*(count+1));
      const stride=count+1;
      // RGBA at half-step luminance and 32 steps of wetness. Read and
      // write through the same format so the byte order stays portable.
      const ramp=new Uint8ClampedArray(256*32*4);
      for(let n=0;n<256*32;n++){
        const v=((n&255)-128)*.5,damp=(n>>8)/31;
        ramp[n*4]=239+.72*v-55*damp;ramp[n*4+1]=198+.95*v-35*damp;
        ramp[n*4+2]=141+v-12*damp;ramp[n*4+3]=255;
      }
      const data=new Uint32Array(pixels.data.buffer),colors=new Uint32Array(ramp.buffer);
      const wind=new Float32Array(count+1);
      for(let i=0;i<=count;i++)wind[i]=clamp((abs(i/count-.5)-.14)*13);
      let salt=seed|0;
      function shadeRow(y,offset){
        const v=y/h,b=sin(v*20)+12*v,coast=clamp((abs(v-.5)-.32)*15);
        const s8=sin(8*v),c8=cos(8*v),s32=sin(32*v),c32=cos(32*v);
        const s65=sin(65*v),c65=cos(65*v),sb=sin(b),cb=cos(b);
        for(let i=0;i<=count;i++){
          const dune=c31[i]*cb-s31[i]*sb,fold=s27[i]*c8+c27[i]*s8;
          const gust=c47[i]*c32+s47[i]*s32,breaks=s19[i]*c65-c19[i]*s65;
          const wave=sin(v*415+3*fold+2.5*gust+1.5*breaks-52*i/count);
          // Sharper shadow on the lee side, soft highlights on the crest.
          const relief=(wave-.53*wave*wave+.26)*(5+12*max(coast,wind[i])+3*breaks);
          rows[offset+i]=128.5+2*(relief+6*dune+4*gust-15.75);
          rows[offset+stride+i]=.5+31*clamp((.139-v)*23+.15*wave);
        }
      }
      shadeRow(0,0);
      let pos=0;
      for(let y=0;y<h;y++){
        const top=(y&2)*stride,bottom=2*stride-top;
        if(!(y&1))shadeRow(y+2,bottom);
        const a=top,b=y&1?bottom:top;
        let nextLight=(rows[a]+rows[b])*.5,nextWet=(rows[a+stride]+rows[b+stride])*.5;
        for(let i=0;i<count;i++){
          let value=nextLight,water=nextWet;
          nextLight=(rows[a+i+1]+rows[b+i+1])*.5;
          nextWet=(rows[a+stride+i+1]+rows[b+stride+i+1])*.5;
          const dx=(nextLight-value)/step,dw=(nextWet-water)/step;
          // Four six-bit samples per word, ignoring the lowest LCG bits.
          salt=Math.imul(salt,1664525)+1013904223|0;
          let grain=salt>>>8;
          for(let k=0;k<step;k++){
            data[pos++]=colors[(water<<8)|(value+(grain&63))];
            grain>>>=6;
            value+=dx;water+=dw;
          }
        }
      }
      g.putImageData(pixels,0,0);
      g.translate(w/2,h/2);g.scale(w/24,h/24);
      // Shallow hollows and kicked-up lips where the players change direction.
      for(const [x,z,a] of [[-2,1,.34],[1.35,2,-.39],[-2.3,5.64,-.68],[2.45,5.47,.44],
                              [-1.42,8.67,.47],[1.72,8.48,-.86],[2.4,-5.3,.5],[-1,-1,.7]]){
        g.save();g.translate(x,z);g.rotate(a);
        for(let j=0;j<12;j++){
          const u=(random()-.5)*1.14,v=(random()-.5)*.59,r=.10+.2*random(),angle=.32*sin(j*3+a);
          ellipse(g,u,v,.169,r*1.3,angle,'#ac592314');
          ellipse(g,u-.025,v+.04,.086,r,angle,'#fff1bb80');
          ellipse(g,u,v,.083,r,angle,'#87422240');
          ellipse(g,u-.018,v+.028,.061,r*.83,angle,'#df9d5782');
          for(let k=0;k<5;k++){
            const px=u+(random()-.5)*.33,pz=v+(random()-.5)*r*2.3;
            ellipse(g,px,pz,.012,.023,angle,k%2?'#924e3460':'#fff8bf99');
          }
        }
        g.restore();
      }
      // Footprints crossing the baseline on the way back to the sun loungers.
      for(let i=0;i<14;i++){
        g.save();
        g.translate(-2.36-i*.28-.33*sin(i*.46),8.7-i*.42+.22*(i%2));
        g.rotate(-.62-.31*cos(i*.46));g.scale(i%2?1:-1,1);
        for(const lip of [1,0]){
          const c=lip?'#fff5bc96':'#8f452461';
          const dz=lip*.036;
          ellipse(g,0,.084+dz,.062,.076,-.04,c);
          ellipse(g,.032,.006+dz,.037,.085,-.1,c);
          ellipse(g,0,-.055+dz,.086,.068,.17,c);
          for(let j=0;j<5;j++)ellipse(g,j*.035-.062,-.15+j*.009+dz,.021-j*.002,.027-j*.002,.1,c);
        }
        g.restore();
      }
      // Keep palm silhouettes and shadows independent of sand resolution.
      seed=eco?0x6506e6e0:0x57eae6e0;
      g.save();g.translate(0,3.9);g.scale(1,1.23);
      // Sand heaped along the carved edge catches the setting sun.
      const bevel=g.createRadialGradient(0,0,1.19,0,0,1.58);
      for(const [at,colour] of [[0,'#ae602900'],[.43,'#9d451f45'],[.72,'#fff6baac'],[1,'#fff6ba00']])
        bevel.addColorStop(at,colour);
      g.fillStyle=bevel;g.fillRect(-1.6,-1.6,3.2,3.2);
      // One recessed print with a warm rim. Batch each colour so the
      // canvas need not blend a full-size layer for every ray or wave.
      const sun=new Path2D();
      sun.arc(0,0,1.43,0,tau);
      sun.moveTo(-.53,-.085);sun.arc(0,-.085,.53,PI,tau);
      for(let n=0;n<=8;n++){
        const a=PI+n*PI/8,r=n%2?.94:1.08;
        sun.moveTo(.73*cos(a),-.085+.73*sin(a));sun.lineTo(r*cos(a),-.085+r*sin(a));
      }
      for(let n=0;n<3;n++){
        const w=1.08-.16*n,y=.17+n*.245;
        sun.moveTo(-w,y);
        for(let j=0;j<3;j++){
          const x=2*w*j/3-w;
          sun.bezierCurveTo(x+.2*w,y-.21,x+.47*w,y+.21,x+2*w/3,y);
        }
      }
      g.lineCap='round';
      g.lineWidth=.03;g.strokeStyle='#98502388';
      g.beginPath();g.arc(0,0,1.32,0,tau);g.stroke();
      g.lineWidth=.105;g.strokeStyle='#9c55254d';g.stroke(sun);
      g.translate(-.018,.047);g.lineWidth=.086;g.strokeStyle='#fff9ccdc';g.stroke(sun);
      g.translate(.018,-.047);g.lineWidth=.074;g.strokeStyle='#843918b6';g.stroke(sun);
      g.restore();
      // Tape sunk into the sand with a lit seam and corner fasteners.
      g.lineWidth=.17;g.strokeStyle='#77492c61';g.strokeRect(-4.025,-7.952,8,16);
      g.lineWidth=.092;g.strokeStyle='#193969';g.strokeRect(-4,-8,8,16);
      g.lineWidth=.035;g.strokeStyle='#2377b6';g.strokeRect(-4.012,-8.012,8.024,16.024);
      g.lineWidth=.022;g.strokeStyle='#fffae4';g.strokeRect(-4.05,-8.05,8.1,16.1);
      for(const x of [-4,4])for(const z of [-8,8]){
        ellipse(g,x-.04,z+.06,.17,.15,0,'#72432970');
        ellipse(g,x,z,.13,.13,0,'#143358');
        ellipse(g,x,z,.081,.081,0,'#ffcd45');
        ellipse(g,x,z,.039,.039,0,'#463c30');
      }
      for(const s of [-1,1]){
        for(let j=0;j<15;j++){
          const x=s*(4.42+random()*.25+.17*j);
          ellipse(g,x,j*.56-4,.068,.15,.13,'#94552b27');
        }
        // Cast each parasol and chair onto the same sand texture. No
        // shadow-map passes or extra textures on the small-screen path.
        for(const z of [-6.6,4.7]){
          const x=s*6.65;
          for(const dx of [-.68,.68]){
            ellipse(g,x+dx-.23,z+.16,.47,1.04,.15,'#653d3542');
            g.fillStyle='#61374046';g.fillRect(x+dx-.57,z-.54,.66,1.52);
            g.beginPath();g.moveTo(x+dx-.57,z-.54);g.lineTo(x+dx+.09,z-.54);
            g.lineTo(x+dx-.39,z-.8);g.lineTo(x+dx-1.05,z-.8);g.fill();
          }
          for(const blur of [0,.046,.092]){
            g.beginPath();
            for(let i=0;i<24;i++){
              const a=i*PI/12,r=1.52+blur,zLift=i%2?1.77:1.93;
              g.lineTo(x+r*cos(a)-.86*zLift,z+r*sin(a)+.69*zLift);
            }
            g.fillStyle='#47345328';g.fill();
          }
          for(const dx of [-.68,.68])for(const dz of [-.56,.56]){
            ellipse(g,x+dx,dz+z,.42,.07,0,'#653d3575');
          }
        }
        // The board tails are buried in the sand, the tips are lit from the right.
        for(let j=0;j<2;j++){
          const x=(6.71+j*.82)*s,z=-1.85-j*.28,slope=s*(j?.13:-.11);
          ellipse(g,x+sin(slope),z,.42,.115,0,'#61374085');
          g.save();g.translate(x+sin(slope),z);
          g.transform(1,0,-.86-sin(slope),.69,0,0);
          ellipse(g,0,1.12,.365,1.35,0,'#47345351');
          g.restore();
        }
        g.strokeStyle='#92482d63';g.lineWidth=.12;
        g.beginPath();g.moveTo(4.52*s,0);g.lineTo(4.52*s-2.22,1.78);g.stroke();
        ellipse(g,s*4.52,0,.31,.29,0,'#73403469');
      }
      for(let i=0;i<=8;i++){
        const y=1.28+i/8;
        g.beginPath();g.moveTo(-4.5-.86*y,.69*y);g.lineTo(4.5-.86*y,.69*y);
        g.lineWidth=i===8?.066:i?.016:.036;g.strokeStyle=i===8?'#61425064':'#61425139';g.stroke();
      }
      g.lineWidth=.018;
      for(let i=-4;i<=4;i+=.125){
        g.beginPath();g.moveTo(i-.86*1.28,.69*1.28);g.lineTo(i-.86*2.28,.69*2.28);g.stroke();
      }
    });
    mesh(new T.PlaneGeometry(24,24),basic({map:sand}),0,0,0).rotation.x=-PI/2;
    // Extend the beach beyond the court on tablets in ultrawide landscape.
    mesh(new T.PlaneGeometry(180,35),basic({color:0xefcc92}),0,-.013,5.5).rotation.x=-PI/2;
    // Merge static opaque set dressing by vertex colour. No per-frond draw calls.
    const vertices=[],colors=[],tint=new T.Color();
    function face(color,a,b,c){
      tint.setHex(color);
      vertices.push(...a,...b,...c);
      for(let i=0;i<3;i++)colors.push(tint.r,tint.g,tint.b);
    }
    function solid(geometry,color,x,y,z){
      geometry.translate(x,y,z);
      const a=geometry.getAttribute('position'),index=geometry.index;
      tint.setHex(color);
      for(let i=0,n=index?index.count:a.count;i<n;i++){
        const j=index?index.getX(i):i;
        vertices.push(a.getX(j),a.getY(j),a.getZ(j));colors.push(tint.r,tint.g,tint.b);
      }
    }
    const box=(x,y,z,w,h,d,c)=>solid(new T.BoxGeometry(w,h,d),c,x,y,z);
    // Reuse unit cylinders for the many thin stays and sunshade ribs.
    const rods=new Map(),up=vector(0,1,0),axis=vector(),rod=new T.Object3D();
    function pole(a,b,r,color,r2=r,sides=8){
      if(eco&&r<=.025)sides=5;
      if(!rods.has(sides))rods.set(sides,new T.CylinderGeometry(1,1,1,sides));
      axis.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
      rod.scale.y=axis.length();rod.quaternion.setFromUnitVectors(up,axis.normalize());
      rod.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
      rod.updateMatrix();
      const geo=rods.get(sides),v=geo.attributes.position;
      tint.setHex(color);
      // The fine stays, sunshade ribs and trunk sections meet other
      // surfaces at their ends. Skip both circular fans in those joins.
      const open=r<=.025||r!==r2;
      const count=open?sides*6:geo.index.count;
      for(let i=0;i<count;i++){
        const j=geo.index.array[i];
        axis.fromBufferAttribute(v,j);
        const radius=axis.y>0?r2:r;
        axis.x*=radius;axis.z*=radius;axis.applyMatrix4(rod.matrix);
        vertices.push(axis.x,axis.y,axis.z);colors.push(tint.r,tint.g,tint.b);
      }
    }
    function palm(x,z,h,lean){
      const point=t=>[x+lean*t*t,h*t,z+.3*t];
      // Use the actual tips of the fronds so the light between the leaves
      // reaches the sand. The canvas is still in court metres.
      const ground=sand.image.getContext('2d');
      const project=([x,y,z])=>ground.lineTo(x-.86*y,z+.69*y);
      ground.beginPath();
      for(let i=0;i<=9;i++)project(point(i/9));
      ground.lineWidth=.21;ground.strokeStyle='#52334262';ground.stroke();
      ground.fillStyle='#452f4b3d';
      for(let i=0;i<18;i++)pole(point(i/18),point((i+1)/18),.145-i*.003,i%2?0x926545:0xad7951,.133-i*.003);
      const [cx,cy,cz]=point(1);
      for(let n=0;n<14;n++){
        const a=n*2.4,r=1.7+random()*1.7,lift=random()*1.6;
        const blade=(u,v)=>[cx+r*u*cos(a)+v*sin(a),cy+1.9*u+lift*u-3.5*u*u-abs(v),cz+r*u*sin(a)-v*cos(a)];
        const leaf=[0x287650,0x49833e,0x3e965c,0x669549][n%4];
        for(let i=0;i<13;i++){
          const u=i/14,w=.34*sin(PI*(u+.04))**.61;
          for(const s of [-1,1]){
            const a=blade(u,0),b=blade(u+.08,0),c=blade(u+.17,w*s),d=blade(u+.108,w*s);
            const light=(s<0?.7:.9)+.25*u+.08*sin(n*13+i);
            const green=tint.setHex(leaf).multiplyScalar(light).getHex();
            face(green,a,b,c);face(green,a,c,d);
            ground.beginPath();project(a);project(b);project(c);project(d);ground.fill();
          }
        }
      }
      for(let i=0;i<3;i++)solid(new T.SphereGeometry(.15,7,5),0x935e33,cx+sin(i*2)*.14,h-.16,cz+cos(i*2)*.14);
    }
    function umbrella(x,z,c){
      pole([x,0,z],[x,2.35,z],.04,0xa76236);
      for(let i=0;i<12;i++){
        const rim=(a,y)=>[x+1.52*cos(a*PI/6),y,z+1.52*sin(a*PI/6)];
        const color=i%2?c:foam,apex=[x,2.47,z];
        const left=rim(i,1.93),right=rim(i+1,1.93),mid=rim(i+.5,1.89);
        face(color,apex,left,mid);face(color,apex,mid,right);
        // Contrasting canvas binding just above each scalloped hem.
        const band=(a,t)=>[x+1.52*t*cos(a*PI/6),2.481-t*(.54+.04*sin((a-i)*PI)),z+1.52*t*sin(a*PI/6)];
        for(const a of [i,i+.5]){
          const b=band(a,.84),d=band(a,.9),e=band(a+.5,.84),f=band(a+.5,.9);
          const ink=i%2?foam:c;
          face(ink,b,d,f);face(ink,b,f,e);
        }
        // Curved canvas valance, cream piping and a shaded fold under each rib.
        const lower=i%2?(c===red?0xba3346:0x087885):0xf2dabb;
        let a=left,b=rim(i,1.85),d=rim(i,1.82);
        for(let k=1;k<=4;k++){
          const u=k/4,fold=sin(u*PI);
          const next=rim(i+u,1.93-.04*fold);
          const hem=rim(i+u,1.85-.12*fold),edge=rim(i+u,1.82-.12*fold);
          face(lower,a,b,hem);face(lower,a,hem,next);
          face(foam,b,d,edge);face(foam,b,edge,hem);
          a=next;b=hem;d=edge;
        }
        pole([x,1.62,z],[(left[0]+x)*.5,2.191,(left[2]+z)*.5],.012,0xaf8056);
        pole(apex,left,.012,0xecc285);
      }
      for(const side of [-.68,.68]){
        const xx=x+side;
        box(xx,.29,z,.64,.06,1.52,foam);
        solid(new T.BoxGeometry(.64,.06,.88).rotateX(.72),c,xx,.58,z-.95);
        for(let j=-2;j<=2;j++){
          const stripe=(u,v)=>[xx+j*.124+u,.58+.032*cos(.72)-v*sin(.72),z-.95+.032*sin(.72)+v*cos(.72)];
          const a=stripe(-.026,-.44),b=stripe(.026,-.44),d=stripe(.026,.44),e=stripe(-.026,.44);
          face(foam,a,e,b);face(foam,b,e,d);
        }
        for(const sx of [-.34,.34]){
          for(const d of [-1,1])pole([xx+sx,.01,z-.56*d],[xx+sx,.28,z+.54*d],.031,0x966340);
          pole([xx+sx,.27,z-.59],[xx+sx,.894,z-1.28],.022,foam);
          pole([xx+sx,.27,z-.59],[xx+sx,.28,z+.79],.025,foam);
        }
        for(const dz of [.44,.56])box(xx,.326,z+dz,.62,.01,.051,c);
        solid(new T.CylinderGeometry(.098,.098,.56,10).rotateZ(PI/2),foam,xx,.885,z-1.158);
      }
    }
    for(const s of [-1,1]){
      umbrella(s*6.65,-6.6,s>0?reef:red);umbrella(s*6.65,4.7,s>0?red:reef);
      palm(s*8.15,-7.95,5.1,-s*1.37);palm(s*9.15,-7.3,3.8,s*.22);palm(s*7.9,1.45,5.42,s*.6);
      // A sand-caked pair of boards propped beside the shade.
      for(let j=0;j<2;j++){
        const color=j===0?red:mango;
        const x=(6.71+j*.82)*s,z=-1.85-j*.28;
        const slope=s*(j?.13:-.11);
        const board=new T.SphereGeometry(1,14,10).scale(.365,1.4,.09).rotateZ(slope);
        solid(board,color,x,1.09,z);
        pole([x+sin(slope),.09,z+.085],[x-1.16*sin(slope),2.25,z+.085],.018,foam);
        for(let band=0;band<3;band++)
          solid(new T.BoxGeometry(.61,.069,.018).rotateZ(.27*s),band===0?navy:foam,x-.43*sin(slope),1.52+band*.12,z+.09);
      }
      for(const z of [-6.6,4.7]){
        const x=s*6.65;
        pole([x,.03,z+.79],[x,.48,z+.79],.048,0xa9744d);
        pole([x,.48,z+.79],[x,.52,z+.79],.29,0xc69054,.29,15);
        for(const dx of [-.13,.14]){
          pole([x+dx,.52,z+.79],[x+dx,.7,z+.79],.055,dx>0?reef:red,.069);
          pole([x+dx,.697,z+.79],[x+dx,.712,z+.79],.071,foam);
          pole([x+dx,.711,z+.79],[x+dx+.046,.823,z+.79],.01,foam);
        }
      }
      const x=4.52*s;
      pole([x,0,0],[x,2.58,0],.045,foam);
      pole([x,0,0],[x,1.77,0],.135,reef,.135,18);
      for(const y of [.21,1.56,1.66])pole([x,y,0],[x,y+.054,0],.138,mango,.138,18);
      for(const dz of [-1,1])pole([x,2.42,0],[s*5.45,0,dz*.97],.011,foam);
      for(let i=0;i<8;i++)pole([4*s,2.25+i*.115,0],[4*s,2.365+i*.115,0],.018,i%2?red:foam);
    }
    box(0,2.29,0,9.05,.075,.025,foam);
    box(0,1.28,0,9.05,.029,.016,foam);
    for(const [x,z,c] of [[-8,-46,mango],[12,-54,reef],[-19,-65,red]]){
      pole([x,0,z],[x,5.48,z],.041,navy);
      solid(new T.SphereGeometry(1,12,8).scale(2.65,.55,.63),foam,x,.055,z);
      box(x,.23,z+.56,4.28,.116,.02,navy);
      box(x-.49,.54,z,1.61,.3,.81,foam);
      box(x-.49,.56,z+.426,1.35,.17,.011,navy);
      // Taut panels bow out between the mast and the trailing edge.
      for(const s of [-1,1]){
        const panel=(u,v)=>[x+(s>0?.18:0)+s*(s>0?2.49:2.25)*u*(1-v),
          .97+(s>0?4.11:4.44)*v,z+.67*sin(PI*u)*(1-v)];
        for(let i=0;i<3;i++)for(const [v,w,ink] of [[0,.17,c],[.17,.26,foam],[.26,.35,c],[.35,1,s>0?foam:c]]){
          const a=panel(i/3,v),b=panel((i+1)/3,v),d=panel(i/3,w);
          face(ink,a,b,d);
          if(w<1)face(ink,d,b,panel((i+1)/3,w));
        }
      }
      pole([x-2.28,.89,z],[x+.17,.89,z],.043,navy);
    }
    const set=new T.BufferGeometry();
    set.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    // Static scenery uses linear colours. Normalized bytes are enough
    // for both tint and the short, flat normals, even on the larger court.
    set.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    set.computeVertexNormals();
    const {color,normal}=set.attributes;
    const rgb=new Uint8Array(color.array.length),directions=new Int8Array(normal.array.length);
    for(let i=0;i<rgb.length;i++){
      rgb[i]=Math.round(color.array[i]*255);
      directions[i]=Math.round(normal.array[i]*127);
    }
    color.array=rgb;normal.array=directions;
    color.normalized=normal.normalized=true;
    mesh(set,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
    const netMap=texture(1024,128,(g,w,h)=>{
      g.fillStyle='#061d34a9';
      for(let x=0;x<w;x+=16)g.fillRect(x,0,1.47,h);
      for(let y=0;y<h;y+=16)g.fillRect(0,y,w,1.47);
      // Reinforced side seams and a folded, stitched top binding. Leave
      // the centre of the net open so the opposing hands stay readable.
      g.fillStyle='#143965';g.fillRect(0,0,7,h);g.fillRect(w-7,0,7,h);
      g.fillStyle='#0c5267';g.fillRect(0,0,w,11);
      g.fillStyle='#9ac5bc';g.fillRect(0,3,w,2);
      g.fillStyle='#ffe485';
      for(let x=0;x<w;x+=128){
        for(let j=0;j<3;j++){
          const u=x+44+9*j;
          g.beginPath();g.moveTo(u,4);g.lineTo(u+6,4);
          g.lineTo(u+11,11);g.lineTo(u+5,11);g.fill();
        }
      }
    });
    mesh(new T.PlaneGeometry(8,1),basic({map:netMap,transparent:true,depthWrite:false}),0,1.78,0);
    const ballMap=texture(512,256,(g,w,h)=>{
      g.fillStyle='#ffffe9';g.fillRect(0,0,w,h);
      g.lineWidth=1.5;
      for(let j=-1;j<3;j++)for(let i=0;i<6;i++){
        const x=(j+i/6)*w/2;
        g.beginPath();g.moveTo(x,-2);
        g.bezierCurveTo(x+98,74,x-79,167,x+21,258);
        g.lineTo(x+21+w/12,258);g.bezierCurveTo(x-79+w/12,167,x+98+w/12,74,x+w/12,-2);
        g.fillStyle=['#ffbd12','#ffce21','#1876b7','#143b8b','#fffcec','#fffcec'][i];g.fill();
        // The seam is pressed into the panel, with a narrow light edge.
        g.strokeStyle='#2b224dbd';g.stroke();
        g.beginPath();g.moveTo(x+2,-2);g.bezierCurveTo(x+100,74,x-77,167,x+23,258);
        g.strokeStyle='#fffff9a2';g.stroke();
      }
    });
    // The matte ball and cloth jerseys can share a compiled shader.
    const ball=mesh(new T.SphereGeometry(.166,24,16),new T.MeshLambertMaterial({map:ballMap}));
    const sandSplash=new T.InstancedMesh(new T.SphereGeometry(1,5,4),basic({color:0xfff0cc}),35);
    sandSplash.frustumCulled=false;sandSplash.visible=false;scene.add(sandSplash);
    const grain=new T.Object3D();
    function spray(){
      sandSplash.visible=!reduce&&phase==='point'&&t<.53;
      if(!sandSplash.visible)return;
      for(let i=0;i<35;i++){
        const angle=i*2.399,r=(.48+i%7*.19)*t;
        const depth=t*(1.24+i%11*.17-5.8*t);
        grain.position.set(origin.x+cos(angle)*r+drift.x*t*.46,depth,origin.z+sin(angle)*r+drift.z*t*.46);
        grain.scale.setScalar((.032+i%5*.007)*(1-t/.53));grain.updateMatrix();
        sandSplash.setMatrixAt(i,grain.matrix);
      }
      sandSplash.instanceMatrix.needsUpdate=true;
    }
    // Fixed-size pools keep old rallies visible without allocating a new
    // mesh for each footprint. A new match resets both pools.
    function impressions(capacity,width,height){
      const map=texture(64,64,g=>{
        for(let i=0;i<88;i++){
          const a=i*2.4,r=22+3*cos(i*7.9);
          ellipse(g,32+r*cos(a),32+r*sin(a),2.3,1.9,0,i%3?'#9964355b':'#ffeeb250');
        }
        ellipse(g,32,34,22,22,0,'#ffecbba6');
        ellipse(g,32,30,22,21,0,'#94522d99');
        ellipse(g,31,34,18,17,0,'#c38d51b0');
      });
      const marks=new T.InstancedMesh(new T.PlaneGeometry(width,height).rotateX(-PI/2),
        basic({map,transparent:true,opacity:.76,depthWrite:false}),capacity);
      marks.frustumCulled=false;marks.count=0;scene.add(marks);
      const mark=new T.Object3D();
      let next=0;
      return {
        reset(){next=marks.count=0},
        place(x,z,a,scale=1){
          mark.position.set(x,.004,z);mark.rotation.y=a;
          mark.scale.setScalar(scale);mark.updateMatrix();
          marks.setMatrixAt(next,mark.matrix);next=(next+1)%capacity;
          marks.count=min(capacity,marks.count+1);
          marks.instanceMatrix.needsUpdate=true;
        }
      };
    }
    const prints=impressions(96,.18,.32),pits=impressions(9,.56,.57);
    // Use the actual simulated arc for the fading wake. A dotted guide
    // before contact marks the uncovered short or deep target.
    const path=new T.InstancedMesh(new T.SphereGeometry(1,6,5),basic({color:mango,transparent:true,opacity:.9}),11);
    path.frustumCulled=false;scene.add(path);
    const marker=new T.Object3D(),guide=vector(),hand=vector();
    const bankPreview=()=>phase==='slide'&&!training&&readBlock&&chosen===cover&&(!playerHit||offHands&&edgeHit);
    function interceptionTarget(at){
      if(chosen===cover)return at.set(cover*2.28,1.09,-5.62);
      return at.set(chosen*killWidth,.16,killDepth);
    }
    function trajectory(){
      const relay=phase==='relay',fast=phase==='quick'||phase==='poach',running=phase==='slide',feint=phase==='feint';
      const preview=phase==='spike'||fast||running||feint||relay;
      path.visible=preview||!reduce&&phase!=='point'&&phase!=='serve'&&phase!=='letServe';
      if(!path.visible)return;
      const tip=phase==='spike'&&(playerHit?soft:cover===chosen);
      const target=feint?dumpTarget(playerHit?chosen:-cover):null;
      const lane=lanes[chosen],flight=relay?setTime:feint?target.span:phase==='poach'?(chosen===cover?1.14:.86):running?lane.flight:fast?quickFlight:tip?1.12:.94;
      const bank=bankPreview();
      if(bank){
        hand.set(lane.edgeX,lane.stopY,-.45);
        guide.set(outX*chosen,.16,outZ);
      }
      else if(running&&offHands&&chosen!==cover)guide.set(wideX*chosen,.16,lane.z);
      else if(relay)guide.set(antenna*chosen,smashY,wingZ);
      else if(feint)guide.set(dumpX,.16,target.z);
      else if(phase==='poach')interceptionTarget(guide);
      else if(running)guide.set(lane.x,.16,lane.z);
      else guide.set((fast?quickWidth:tip?2.78:3.26)*chosen,.16,fast?quickDepth:tip?-2.25:-5.68);
      let pathColor=tip?0x3ee6ea:preview?0xffbe1e:0xfff6d5;
      if(fast||running||relay)pathColor=chosen===cover||offHands?0xff5d54:0x3ee6ea;
      if(feint)pathColor=playerHit&&chosen===cover?0xff5d54:0x3ee6ea;
      if(bank||running&&!readBlock)pathColor=0xfff6d5;
      path.material.color.setHex(pathColor);
      const n=preview?11:7;
      path.count=n;
      for(let j=0;j<n;j++){
        const f=(j+1)/n;
        if(bank){
          if(j<4)arc(marker.position,dest,hand,lane.stopTime,(j+1)/4);
          else arc(marker.position,hand,guide,outFlight,(j-3)/7);
        }else if(preview)arc(marker.position,dest,guide,flight,f);
        else arc(marker.position,origin,dest,duration,max(0,(t-f*.17)/duration));
        marker.scale.setScalar(bank&&j===3?.116:preview?.047+.039*f:.078*(1-f)+.016);
        marker.updateMatrix();path.setMatrixAt(j,marker.matrix);
      }
      path.instanceMatrix.needsUpdate=true;
    }
    const shade=texture(128,128,g=>{
      const v=g.createRadialGradient(64,64,0,64,64,64);
      v.addColorStop(0,'#492341bd');v.addColorStop(.58,'#502f585e');v.addColorStop(1,'#55335100');
      g.fillStyle=v;g.fillRect(0,0,128,128);
    });
    const ballShadow=patch(shade,.53,.42,0,.011,0);
    const ringMap=texture(128,128,g=>{
      for(const [size,color] of [[11,'#172a4ebb'],[6,'white']]){
        g.beginPath();g.arc(64,64,53,0,tau);g.strokeStyle=color;g.lineWidth=size;g.stroke();
      }
      ellipse(g,64,64,12,12,0,'white');
    });
    const rings=[-1,1].map(s=>patch(ringMap,1.6,1.6,s*2.45,.017,-5));

    style.textContent=`
      .vb-controls{position:absolute;inset:auto 0 0;padding:40px var(--edge) max(16px,env(safe-area-inset-bottom));background:linear-gradient(transparent,#071529aa 46%,#071529d9);font:600 clamp(14px,1.75vw,18px)/1.3 Onest,sans-serif}
      .vb-row{display:flex;align-items:center;justify-content:center;gap:12px;width:min(100%,520px);margin:auto}
      .vb-aim{display:flex;gap:3px}
      #sports .vb-aim button{width:clamp(44px,6.6vw,65px);height:48px;color:white;font:600 23px/1 Onest;border-bottom:2px solid #fff4}
      #sports .vb-aim button[aria-pressed=true]{color:var(--gold);background:linear-gradient(transparent,#ffdc543d);border-color:var(--gold)}
      .vb-info{flex:1;min-width:0;text-align:center;white-space:nowrap;letter-spacing:-.02em}
      .vb-rail{position:relative;background:#fffc;height:4px;margin:9px auto;width:90%}
      .vb-rail:before{content:'';position:absolute;inset:-3px 0 -3px 54%;background:var(--gold);border-radius:1px}
      .vb-rail:after{content:'';position:absolute;inset:-3px 13.5% -3px 77.5%;background:#fffadd}
      .vb-edge .vb-rail:after{left:72%;right:8%;top:-5px;bottom:-5px;background:white;box-shadow:0 0 0 1px #192744aa}
      .vb-dot{position:absolute;z-index:1;left:0;top:-7px;background:white;height:18px;width:5px;border-radius:4px;box-shadow:0 0 0 2px #0e213b}
      #sports .vb-hit{height:48px;padding-inline:12px;min-width:clamp(90px,18vw,140px);text-align:center;background:#0c1a31aa;border:1px solid #ffffff67;border-radius:3px;color:white;font:680 clamp(14px,1.8vw,18px) Onest}
      #sports .vb-hit.vb-ready{background:var(--gold);border-color:var(--gold);color:#152236}
      #sports .vb-hit:disabled{opacity:.55}
      #sports .vb-row.vb-air .vb-aim button,#sports .vb-row.vb-air .vb-hit{visibility:hidden}
      #sports .vb-air .vb-info{text-shadow:0 1px 5px #182f4b}
      .vb-coach{margin:0 auto 7px;text-align:center;text-shadow:0 1px 5px #182f4b;font-size:clamp(13px,1.45vw,16px);color:#e6fcff}
      .vb-row.vb-attack{width:min(100%,650px);gap:8px}
      #sports .vb-attack .vb-hit,#sports .vb-alt{min-width:clamp(85px,16vw,132px);height:48px;padding-inline:8px}
      #sports .vb-alt{border:1px solid #a7f9ffbc;background:#0d3345c9;border-radius:3px;color:#c6ffff;font:680 clamp(14px,1.8vw,18px) Onest}
      #sports .vb-alt.vb-ready{background:#75edf1;color:#102637}
      #sports .vb-tool.vb-ready{background:white;color:#102637}
      #sports .vb-edge .vb-hit.vb-ready:not(.vb-open){background:#0c1a31aa;color:white;border-color:#ffffff67}
      #sports .vb-attack .vb-tip:not([hidden])~.vb-hit.vb-ready:not(.vb-open),#sports .vb-tip.vb-ready:not(.vb-open){background:transparent;color:#fff}
      #sports .vb-alt:disabled{opacity:.55}
      #sports .vb-attack .vb-info{min-width:114px}
      #sports .vb-row.vb-call{justify-content:center}
      #sports .vb-call :is(.vb-aim,.vb-info,.vb-hit){display:none}
      #sports .vb-rescue .vb-aim{display:none}
      #sports .vb-rescue .vb-hit{margin-left:auto}
      #sports .vb-call .vb-alt{width:auto;min-width:160px;padding-inline:16px}
      #sports .vb-feint .vb-aim{display:none}
      #sports .vb-feint .vb-hit,#sports .vb-feint .vb-alt{min-width:132px}
      .vb-msg{font:670 clamp(18px,2.4vw,25px)/1.1 Unbounded,sans-serif;text-align:center;padding:15px 0 12px;color:var(--gold)}
      .vb-trio{position:absolute;z-index:3;top:calc(var(--top) + clamp(46px,4vw,56px));inset-inline:0;display:flex;justify-content:center;gap:clamp(9px,2vw,22px);font:650 clamp(12px,1.4vw,16px)/1.4 Onest;text-shadow:0 1px 3px #09152a,0 0 7px #09152abd}
      .vb-trio span:before{content:'○';margin-right:4px}
      .vb-trio .done{color:var(--gold)}
      .vb-trio .done:before{content:'✓'}
      @media(max-height:430px){.vb-trio{top:calc(var(--top) + 40px)}}
      @media(max-width:545px){
        .vb-row{flex-wrap:wrap;justify-content:space-between;gap:6px 10px}
        .vb-info{order:-1;flex:0 0 100%;display:flex;align-items:center;gap:13px;font-size:15px}
        .vb-rail{flex:1}
        #sports .vb-hit{min-width:128px}
        #sports .vb-aim button{width:54px}
        #sports .vb-attack .vb-aim button{width:44px}
        #sports .vb-attack .vb-hit,#sports .vb-alt{min-width:0;width:29%;padding:0}
        .vb-row.vb-attack{gap:6px}
        #sports .vb-call .vb-alt,#sports .vb-feint .vb-hit,#sports .vb-feint .vb-alt{width:47%;min-width:0;padding:0}
        #sports .vb-call .vb-cushion{width:60%}
      }
      @media(max-height:500px){
        .vb-controls{padding-bottom:max(6px,env(safe-area-inset-bottom));padding-top:18px}
        #sports .vb-aim button,#sports .vb-hit,#sports .vb-attack .vb-hit,#sports .vb-alt{height:43px}
        .vb-coach{margin-bottom:3px}
      }
    `;
    ui.innerHTML=`<div class="vb-trio" hidden><span>Смеш Маши</span><span>За спину</span><span>Сброс</span></div>
      <div class="vb-controls">
      <div class="vb-coach" hidden></div>
      <div class="vb-row">
        <div class="vb-aim"><button aria-label="Влево">←</button><button aria-label="Вправо">→</button></div>
        <div class="vb-info"><span></span><div class="vb-rail"><i class="vb-dot"></i></div></div>
        <button class="vb-seam vb-alt" aria-label="В стык" hidden>${touch?'В стык':'R · В стык'}</button>
        <button class="vb-cushion vb-alt" aria-label="Мягкий блок" hidden>${touch?'Мягкий блок':'F · Мягкий блок'}</button>
        <button class="vb-quick vb-alt" aria-label="На Машу" hidden>${touch?'На Машу':'F · На Машу'}</button>
        <button class="vb-tip vb-alt" aria-label="Сброс" hidden>${touch?'Сброс':'Q · Сброс'}</button>
        <button class="vb-backset vb-alt" aria-label="За спину" hidden>${touch?'За спину':'R · За спину'}</button>
        <button class="vb-fake vb-alt" aria-label="Обманка" hidden>${touch?'Обманка':'Q · Обманка'}</button>
        <button class="vb-deep vb-alt" aria-label="За Лену" hidden>${touch?'За Лену':'F · За Лену'}</button>
        <button class="vb-tool vb-alt" aria-label="От рук" hidden>${touch?'От рук':'Q · От рук'}</button>
        <button class="vb-hit"></button>
      </div>
      <div class="vb-msg" role="status" hidden></div></div>`;
    const el=s=>ui.querySelector('.vb-'+s),hit=el('hit'),info=el('info span'),rail=el('rail'),
      dot=el('dot'),buttons=el('aim').children,msg=el('msg'),row=el('row');
    const seam=el('seam'),tip=el('tip'),quick=el('quick'),coach=el('coach'),backset=el('backset');
    const tool=el('tool'),fake=el('fake'),deep=el('deep');
    const cushion=el('cushion');
    const actions={serve:'Подать',poach:'Перехват',dig:'Принять',block:'Блок',relay:'Пас Маше',spike:'Ударить',quick:'Смеш Маши',slide:'Ударить',rescue:'Страховка',feint:'К сетке'};
    let phase,t,duration,time,ours,theirs,perfect,blocks,serve,chosen,cover,shot,cleared;
    let message,earliest,playerHit,pointWon,side,cinematic;
    const origin=vector(),dest=vector(),drift=vector();
    let soft,tips,bounce,previousTime,spin,setting,combos;
    // The blocker meets the driven ball on the same parabola as an
    // unopposed smash. Compute the interception right above his hands.
    const quickWidth=3.22,quickDepth=-5.15,quickFlight=.78;
    const blockAt=(1.14+.49)/(1.14-quickDepth);
    const blockX=quickWidth*blockAt,blockTime=quickFlight*blockAt;
    const contactY=mix(2.78,.16,blockAt)+4.905*blockAt*(1-blockAt)*quickFlight**2;
    let lastStrike,dolly,focusLane,reverse,readBlock,slides,lastSlide;
    // A wide swing clips the outside hand. Unopposed it will land
    // beyond the touchline, on the very same arc as the hand contact.
    let offHands,edgeHit,blockOuts;
    const wideX=4.85,outX=4.78,outZ=-3.33,outFlight=.91;
    const onWhite=p=>p>=.72&&p<=.92;
    let rescuer,rescued,rescueWins;
    // Serve between both receivers. The overpass is still live if Masha
    // lets it through, so use the same arc before and after her reach.
    let seamServe,poaches;
    const overpass=vector(),overReach=.76,overTime=1.51,killDepth=-6.21,killWidth=3.3;
    // Five serves from Lena. Only the shot that actually wins the rally
    // counts, including after a rescue or a return from Pavel.
    const trio={id:'trio',title:'Три комбинации',start:'Начать серию',again:'Ещё серия',
      record:n=>'Рекорд · '+n+' из 3'};
    const checklist=el('trio'),plays=new Set(),mode=document.createElement('button');
    let training=false;
    mode.id='vbMode';mode.textContent='Испытание «Три комбинации»';
    options.append(mode);
    mode.onclick=()=>{
      training=!training;
      mode.textContent=training?'Вернуться к матчу':'Испытание «Три комбинации»';
      reset();
    };
    function progress(attempt){
      score(plays.size,3,'Подача '+attempt+' из 5',' / ');
    }
    function nextPlay(){
      if(!plays.has(0))return touch?'Маша · Жми «На Машу», я ударю!':'Маша · Жми F, я ударю!';
      if(!plays.has(1))return touch?'Прими и жми «За спину»':'Прими и жми R для забегания';
      return 'Прими и дождись паса на сброс';
    }
    function markPlay(){
      const id=phase==='drive'?0:phase==='cut'?1:phase==='shot'&&soft?2:-1;
      if(id<0)return 'Нужна комбинация';
      const mark=checklist.children[id];
      if(plays.has(id))return 'Уже есть · смени атаку';
      plays.add(id);mark.classList.add('done');
      return '✓ '+mark.textContent;
    }
    const landing=vector(),intercept=vector(),reach=.8;
    // A disguised second touch. The defender can run in for the short
    // ball or guard the end line. Both trajectories clear even a 2.43 m net.
    const shortDump={z:-2.28,span:1.1,reach:.87},lob={z:-6.45,span:1.49,reach:.92},dumpX=-2.72;
    const dumpTarget=s=>s<0?shortDump:lob;
    let feints;
    // Iskra cuts behind the setter to the left antenna. Each lane has its
    // own flight time. Pavel's hands must meet the ball on that same arc.
    const takeoffX=-2.93,takeoffZ=1.29,smashY=2.77;
    // In beach volleyball the block counts as touch one. Iskra sets
    // the rebound to either antenna and Masha finishes on touch three.
    let gentle,counters;
    const reboundTime=1.34,pickup=.905,antenna=2.85,wingZ=1.12,setTime=1.38;
    const lineX=3.39,lineZ=-6.16,lineTime=.84,handAt=(wingZ+.45)/(wingZ-lineZ);
    const handTime=lineTime*handAt,handX=mix(antenna,lineX,handAt);
    const handY=mix(smashY,.16,handAt)+4.905*handAt*(1-handAt)*lineTime**2;
    const lanes={
      '-1':{x:-3.43,z:-6.28,flight:.83},
      '1':{x:3.36,z:-4.68,flight:.89}
    };
    for(const lane of Object.values(lanes)){
      const f=(takeoffZ+.45)/(takeoffZ-lane.z);
      lane.stopX=mix(takeoffX,lane.x,f);
      lane.edgeX=mix(takeoffX,Math.sign(lane.x)*wideX,f);
      lane.stopY=mix(smashY,.16,f)+4.905*f*(1-f)*lane.flight**2;
      lane.stopTime=f*lane.flight;
    }
    const shortLane=()=>cover===1?'вправо':'влево';
    const hero=goat(mango),mate=person('Маша',mango),back=person('Лена',reef),front=person('Павел',reef);
    const players=[hero,mate,back,front];
    // From the end line the scarf is only a few pixels thick. Sample
    // its existing rings and the outer coat over the textured torso.
    // The office and the next match must get the full walker back.
    const originalIndices=new Map(),coats=[];
    const {torso,head,beard}=hero.root.children[0].userData;
    // A hair is an independent triangle. An index alone still uploads
    // every strand and every animated jaw pose. Pack whole strands for
    // this distant camera and keep the shared walker intact on exit.
    const step=eco?4:2;
    function sparse(a){
      const copy=new a.constructor(undefined,a.itemSize,a.normalized);
      copy.count=3*Math.ceil(a.count/(step*3));
      const stride=a.itemSize*3,src=a.array;
      const dst=copy.array=new src.constructor(copy.count*a.itemSize);
      for(let i=0,j=0;i<dst.length;i+=stride,j+=step*stride){
        for(let k=0;k<stride;k++)dst[i+k]=src[j+k];
      }
      return copy;
    }
    for(const part of [...torso.children,...head.children]){
      const src=part.geometry;
      if(!src||src.index||part.renderOrder!==4||part===beard)continue;
      const reduced=new T.BufferGeometry();
      for(const [k,a] of Object.entries(src.attributes))reduced.setAttribute(k,sparse(a));
      for(const [k,poses] of Object.entries(src.morphAttributes))reduced.morphAttributes[k]=poses.map(sparse);
      reduced.morphTargetsRelative=src.morphTargetsRelative;
      coats.push([part,src]);part.geometry=reduced;
    }
    for(const part of torso.children){
      const g=part.geometry;
      if(!g||originalIndices.has(g))continue;
      const ix=[];
      if(g.type==='TorusGeometry'){
        const {radialSegments:r,tubularSegments:n}=g.parameters;
        if(r%2||n%4)continue;
        const stride=n+1;
        for(let j=2;j<=r;j+=2)for(let i=0;i<n;i+=4){
          const a=(j-2)*stride+i,b=j*stride+i;
          ix.push(b,a,b+4,a,a+4,b+4);
        }
      }else continue;
      originalIndices.set(g,g.index);g.setIndex(ix);
    }
    function dispose(){
      for(const [geo,ix] of originalIndices)geo.setIndex(ix);
      for(const [part,src] of coats){part.geometry.dispose();part.geometry=src}
    }
    for(const p of players)p.shadow=patch(shade,1.27,.85,0,.01,0);
    function move(p,x,z){
      p.tx=x;p.tz=z;
    }
    function team(){
      if(phase==='point'){
        // Regroup for a quick celebration on their own side of the net.
        if(pointWon){move(hero,.47,3.54);move(mate,-.52,3.44)}
        else{move(back,-.55,-3.66);move(front,.51,-3.58)}
        return;
      }
      move(hero,phase==='serve'||phase==='toss'?-.68:2.36*chosen,phase==='serve'||phase==='toss'?8.41:5.74);
      move(mate,phase==='block'||phase==='stuff'?1.99*chosen:-1.64,.72);
      move(front,phase==='block'||phase==='stuff'?1.99*side+.25:cover*.77,-.91);
      move(back,2.36*cover,-5.78);
      if(phase==='letServe')move(back,1.65,-8.38);
      if(phase==='serve'||phase==='toss')move(front,-.93*cover,-3.15);
      if(gentle&&phase!=='toss'){
        if(phase==='serveFlight'){move(mate,0,.82);move(hero,0,5.11)}
        else move(hero,side*1.04,5.11);
      }
      if(phase==='relay'||phase==='flank'||phase==='winner'||phase==='stopped'){
        move(hero,side*1.04,5.11);
        move(mate,phase==='relay'&&!playerHit?0:antenna*chosen-.16,phase==='relay'?2.18:wingZ+.34);
        move(front,handX*cover,-.72);
        move(back,phase==='winner'?chosen*1.61:0,-5.42);
      }
      if(phase==='seam'){
        move(hero,.9*chosen,5.59);move(mate,-.24,1.1);
        move(front,-.93*cover,-4.34);move(back,.24*cover,-4.86);
      }
      if(phase==='poach'||phase==='kill'||phase==='over'){
        move(hero,.93,5.59);move(mate,-.24,1.1);
        move(back,cover*2.28,-6.23);move(front,-cover*1.2,-1.09);
      }
      if(phase==='spike'||phase==='pass'||phase==='tipBlock'||phase==='shot'){
        // Lena protects the back corner, Pavel the opposite front corner.
        move(front,-cover*1.86,-.87);
      }
      if(phase==='shot'||phase==='serveFlight'){
        move(back,2.36*(cleared?cover:chosen),-5.78);
        if(phase==='shot'&&soft)move(back,1.86*cover,-3.68);
      }
      if(phase==='pass'||phase==='spike'||phase==='drop')move(hero,1.16,1.92);
      if(phase==='pass'&&reverse){
        // Show the usual attack on the right until the setter releases.
        move(hero,.35,3.04);move(front,-1.35,-.72);
      }
      if(phase==='feint'||phase==='dump'){
        move(hero,1.16,1.92);move(front,1.16,-.72);
        const target=dumpTarget(cover);
        move(back,mix(-1.42,dumpX,target.reach),mix(.78,target.z,target.reach)-.55);
      }
      if(phase==='slide'||phase==='cut'||phase==='caught'||phase==='denySlide'||phase==='graze'||phase==='out'||phase==='wide'){
        move(hero,takeoffX,takeoffZ+.54);
        move(front,readBlock?lanes[cover].stopX:-1.35,-.72);
        if(phase==='out')move(back,chosen*3.18,-4.45);
        else move(back,phase==='cut'?chosen*1.22:0,-5.05);
      }
      if(phase==='quick'||phase==='drive'||phase==='wall'||phase==='denied'){
        move(hero,1.55*side,3.54);move(mate,-.24,1.41);
        move(front,(blockX-.21)*cover,-.71);
        if(phase==='drive')move(back,1.49*chosen,-5.58);
      }
      if(phase==='wall'&&!rescued)move(hero,chosen*2.38,2.51);
      if(phase==='caught'&&!rescued)move(mate,-1.68,2.76);
      if(phase==='rescue'){
        move(rescuer,dest.x,dest.z+.56);
        if(rescuer===hero)move(mate,-.24,1.41);
        else move(hero,takeoffX,takeoffZ+.54);
        move(front,origin.x,-.72);
      }
    }
    function aim(s){
      if(playerHit||!actions[phase]||phase==='rescue'||phase==='feint')return;
      chosen=s;
      team();
      for(let j=0;j<2;j++)buttons[j].setAttribute('aria-pressed',String((j?1:-1)===chosen));
    }
    function bind(button,fn){
      button.onpointerdown=e=>{if(e.button===0)fn()};
      button.onclick=e=>{if(e.detail===0)fn()};
    }
    // Hiding or disabling a focused button otherwise sends the next
    // keystroke to the document body, outside the match dialog.
    function keepKeys(){
      if(ui.contains(document.activeElement))canvas.focus({preventScroll:true});
    }
    bind(buttons[0],()=>aim(-1));bind(buttons[1],()=>aim(1));bind(hit,()=>act());
    bind(tip,()=>act('spike'));bind(quick,()=>act('dig'));
    function callBackset(){
      if(phase!=='pass'||reverse)return;
      keepKeys();
      reverse=true;
      fake.hidden=backset.hidden=true;row.classList.remove('vb-call');
      coach.textContent='Маша · Заходи слева!';
      message='Забегание';team();tone(590,.11);
    }
    bind(backset,callBackset);bind(seam,()=>act('serve'));
    const ace=()=>chosen!==cover&&shot>.93&&ours+theirs>0;
    function callCushion(){
      if(cushion.hidden)return;
      keepKeys();
      gentle=cushion.hidden=true;
      row.classList.remove('vb-call');
      coach.textContent='Маша · Иду на блок!';
      team();
    }
    bind(cushion,callCushion);
    function callFeint(){
      if(phase!=='pass'||reverse||training||fake.disabled)return;
      // Keep the entire incoming parabola and the time already flown.
      // The jump and the block start before Masha touches the ball.
      keepKeys();
      phase='feint';focusLane=-1;
      showPhase(phase);
    }
    bind(fake,callFeint);bind(deep,()=>act('feint'));
    bind(tool,()=>act('slide'));
    const pick=()=>Math.random()<.5?-1:1;
    const percent=()=>phase==='serve'?.5-.5*cos(t*3.82):clamp(t/duration);
    function hint(){
      const lane=side===1?'Вправо':'Влево',open=cover===1?'Слева':'Справа';
      if(phase==='dig')return lane+' · приём';
      if(phase==='feint')return cover<0?'Лена у сетки':'Лена в глубине';
      if(phase==='block')return lane+' · Маша';
      if(phase==='relay')return open+' · пас';
      if(phase==='spike'&&training&&!plays.has(2))return (cover===1?'Вправо':'Влево')+' · сброс';
      if(phase==='spike')return open+' · смеш';
      if(phase==='quick')return open+' свободно';
      if(phase==='slide')return !readBlock?'Жди блок':cover<0?'Блок слева':'Блок справа';
      if(phase==='poach'||phase==='serve')return open+' свободно';
      return '';
    }
    // Every airborne interval is an exact ballistic arc, including contact
    // endpoints. Use a longer hang time on passes than on direct attacks.
    function enter(name,span,x,y,z,text=''){
      keepKeys();
      phase=name;t=0;duration=span;
      origin.copy(ball.position);dest.set(x,y,z);
      showPhase(name,text);
    }
    function showPhase(name,text){
      playerHit=false;earliest=0;
      row.hidden=phase==='point';msg.hidden=!row.hidden;
      hit.disabled=!actions[name];hit.textContent=actions[name]||'· · ·';
      if(name==='block'&&gentle)hit.textContent='Смягчить';
      const edge=name==='slide'&&!training;
      tool.hidden=tool.disabled=!edge;
      row.classList.toggle('vb-edge',edge);
      row.classList.toggle('vb-air',hit.disabled);row.classList.toggle('vb-attack',name==='spike'||name==='dig'||name==='serve'||edge);
      seam.hidden=name!=='serve';
      tip.hidden=name!=='spike';tip.disabled=tip.hidden;
      quick.hidden=name!=='dig';quick.disabled=quick.hidden;
      backset.hidden=name!=='pass';
      fake.hidden=fake.disabled=backset.hidden||training;
      deep.hidden=deep.disabled=name!=='feint';
      row.classList.toggle('vb-feint',name==='feint');
      cushion.hidden=gentle||training||seamServe||!(name==='toss'||name==='serveFlight')||ace();
      row.classList.toggle('vb-call',name==='pass'||!cushion.hidden);
      row.classList.toggle('vb-rescue',name==='rescue');
      if(name==='pass')reverse=false;
      if(name==='quick'||name==='slide')focusLane=name==='slide'?-1:cover;
      if(name==='dig')setting=false;
      coach.textContent=name==='serve'&&ours+theirs===0?
        (touch?'«Подать» → «Мягкий блок»':'Пробел → F для мягкого блока'):
        name==='serve'?'Маша · Подай в стык, я у сетки!':
        !cushion.hidden?'Маша · Сыграем от блока?':
        name==='serveFlight'&&gentle?'Маша · Иду на блок!':
        name==='block'&&gentle?'Веди Машу к Павлу и жми на жёлтом':
        name==='relay'?(cover<0?'Павел слева · пас направо →':'Павел справа · ← пас налево'):
        name==='poach'?'Маша · Куда бить?':
        name==='rescue'?(rescuer===hero?'Искра, подстрахуй Машу!':'Маша · Я подстрахую!'):
        name==='quick'?(lastStrike?'Павел прикрыл прошлый угол':'Маша у сетки · обойди блок Павла'):
        name==='dig'?(training?nextPlay():'На Машу · атака вторым касанием'):
        name==='pass'?(!training?'Маша · Как сыграем?':plays.has(1)&&!plays.has(2)?'Маша · Дождись паса на сброс':'Маша · Забежишь под пас слева?'):
        name==='feint'?(cover<0?(touch?'Маша · Бросаю за Лену?':'Маша · F, чтобы перебросить Лену!'):(touch?'Маша · Коротко к сетке?':'Маша · Пробел, сыграю к сетке!')):
        name==='slide'?(edge?'Маша · Ищи руки Павла!':'← По линии　·　По диагонали →'):
        name==='spike'?'Сброс '+shortLane()+' перед Леной':'';
      coach.hidden=!coach.textContent;
      if(name==='spike')soft=false;
      message=text||hint();info.textContent=message;
      rail.style.visibility=hit.disabled?'hidden':'visible';
      team();
      if(actions[name])aim(chosen);
    }
    function arc(at,a,b,span,u){
      at.lerpVectors(a,b,u);
      at.y+=4.905*u*(1-u)*span*span;
    }
    function arrange(){
      if(training)progress(ours+theirs+1);
      else score(ours,theirs,max(ours,theirs)===4?'Матчбол':'До 5 очков');
      cover=pick();side=pick();chosen=-cover;
      cinematic=dolly=focusLane=0;offHands=soft=rescued=seamServe=gentle=false;
      if(serve){
        ball.position.set(-.68,1.35,7.83);
        enter('serve',1,-.68,1.35,7.83);
      }else{
        ball.position.set(1.65,1.18,-7.95);
        enter('letServe',1.25,1.4,2.3,-8.07,'Подаёт Лена');
      }
      for(const p of players){
        p.x=p.tx;p.z=p.tz;p.run=0;p.jump=p.velocity=0;p.bend=0;p.action='';p.yaw=0;p.stride=0;p.leg=1;
      }
    }
    function reset(){
      counters=feints=blockOuts=poaches=ours=theirs=perfect=blocks=tips=combos=lastStrike=slides=lastSlide=rescueWins=time=0;soft=reverse=readBlock=false;
      pits.reset();prints.reset();
      plays.clear();checklist.hidden=!training;
      for(const mark of checklist.children)mark.classList.remove('done');
      serve=!training;camX=0;cleared=false;pointWon=false;spin=1;
      arrange();
    }
    function act(alternate){
      if(alternate&&alternate!==phase||alternate==='slide'&&training)return;
      if(playerHit||!actions[phase])return;
      const p=percent();
      if(p<.54&&(phase!=='serve'||alternate==='serve')){
        earliest=t+.25;tone(176,.08);return;
      }
      shot=clamp(1-abs(p-.82)*2.65);
      if(phase==='serve'){
        seamServe=alternate==='serve';
        enter('toss',.52,-.68,1.57,7.83,seamServe?'Подача в стык':'Подача Искры');
        tone(395,.08);return;
      }
      keepKeys();
      soft=alternate==='spike';setting=alternate==='dig';
      if(phase==='feint'){
        chosen=alternate?1:-1;
        deep.disabled=true;
        coach.textContent=chosen===cover?'Лена успевает!':chosen<0?'Маша · Коротко!':'Маша · Через Лену!';
      }
      offHands=alternate==='slide';edgeHit=offHands&&onWhite(p);
      playerHit=true;hit.disabled=tip.disabled=quick.disabled=tool.disabled=true;
      if(offHands)coach.textContent=chosen!==cover?'Здесь нет блока!':edgeHit?'По краю ладони!':'В центр блока!';
      if(setting)coach.textContent='Маша · Давай мне!';
      if(phase==='relay'){
        coach.textContent=chosen===cover?'Павел успевает!':'Маша · Бегу на край!';
        team();
      }
      tone(375,.077);
    }
    function contact(){
      tone(129,.17,'triangle',.15);tone(325,.06,'sine',.04);
    }
    function quality(){
      if(shot>.88){perfect++;tone(879,.14)}
    }
    function ground(won,text){
      pointWon=won;
      const previous=plays.size;
      if(won)ours++;else theirs++;
      if(training){
        if(won)text=markPlay();
        progress(ours+theirs);
      }else score(ours,theirs,max(ours,theirs)===5?'Матч окончен':'До 5 очков');
      // Retain tangential motion from the incoming ball, with the low
      // restitution and strong drag of a soft landing on sand.
      const p=ball.position;
      pits.place(p.x,p.z,time,soft?.84:1);
      drift.subVectors(dest,origin).multiplyScalar(.53/duration);
      bounce=clamp(.39*(4.905*duration+(origin.y-dest.y)/duration),1.25,3.35);
      enter('point',1.57,p.x,.16,p.z);
      if(won&&rescued)rescueWins++;
      msg.textContent=!training&&won&&rescued?'Страховка!  +20 к рейтингу':text;
      const success=training?plays.size>previous:won;
      tone(success?659:234,.37);tone(success?988:196,.45,'triangle');
    }
    function returnBall(){
      side=pick();
      enter('dig',1.68,2.36*side,1.05,5.19);
    }
    // Meet the blocked ball on its original parabola. A missed save
    // continues along the final segment, with no jump in velocity.
    function deflect(player,span,x,z){
      contact();
      if(rescued)return enter(player===hero?'denied':'denySlide',span,x,.16,z,'От блока');
      rescuer=player;
      landing.set(x,.16,z);
      arc(intercept,ball.position,landing,span,reach);
      enter('rescue',span*reach,intercept.x,intercept.y,intercept.z,touch?'На жёлтом':'Пробел на жёлтом');
    }
    function advance(){
      switch(phase){
        case 'toss':
          contact();quality();
          if(seamServe){
            enter('seam',1.35,.24*cover,1.09,-4.25,'Между игроками');
            break;
          }
          cleared=ace();
          enter('serveFlight',1.42,2.36*chosen,cleared?.16:1.21,-5.15,cleared?'Мимо защиты':'Мяч в игре');
          break;
        case 'seam':
          contact();
          overpass.set(-.24*cover*(1-overReach)/overReach,.16,2.45);
          arc(intercept,ball.position,overpass,overTime,overReach);
          cover=pick();
          enter('poach',overTime*overReach,intercept.x,intercept.y,intercept.z);
          break;
        case 'poach':
          if(!playerHit)return enter('over',overTime*(1-overReach),overpass.x,.16,overpass.z,'Поздно');
          contact();quality();
          cleared=chosen!==cover;
          interceptionTarget(guide);
          enter('kill',cleared?.86:1.14,guide.x,guide.y,guide.z,cleared?'Перехват!':'Лена успела');
          break;
        case 'kill':
          if(!cleared){contact();return returnBall()}
          poaches++;ground(true,'Перехват Маши!  +10 к рейтингу');
          break;
        case 'over':ground(false,'Мяч за спиной Маши');break;
        case 'letServe':
          contact();returnBall();
          break;
        case 'serveFlight':case 'shot':
          if(cleared){
            if(phase==='shot'&&soft){tips++;return ground(true,'За блоком пусто!')}
            return ground(true,phase==='shot'?'Точный удар!':'Эйс!');
          }
          contact();
          if(phase==='serveFlight'&&!gentle&&(ours+theirs)%2===0)return returnBall();
          side=pick();
          enter('block',1.62,1.99*side,2.77,-.7);
          break;
        case 'tipBlock':
          // Pavel meets a short ball on his side of the net and sends
          // it back. A late read is recoverable with a good dig.
          contact();returnBall();
          break;
        case 'block':
          contact();
          if(playerHit&&side===chosen&&(gentle||shot>=.47)&&abs(mate.x-mate.tx)<.45){
            quality();blocks++;enter('stuff',.15,1.99*side,2.64,.51,gentle?'Мягкий блок':'Блок Маши');
          }else{
            const missed=gentle;
            gentle=false;returnBall();
            if(missed)coach.textContent='Мимо блока · прими мяч Искрой!';
          }
          break;
        case 'stuff':
          if(gentle){
            gentle=false;contact();cover=pick();
            // Keep the same trajectory through the forearm contact if
            // Iskra lets the ball fall instead of setting it to the wing.
            landing.set(.94*side,.16,4.99);
            arc(intercept,ball.position,landing,reboundTime,pickup);
            return enter('relay',reboundTime*pickup,intercept.x,intercept.y,intercept.z);
          }
          contact();enter('rebound',.85,-.46,.16,-2.61,'Блок Маши');
          break;
        case 'relay':
          if(!playerHit)return enter('loose',reboundTime*(1-pickup),landing.x,.16,landing.z,'Поздно');
          contact();quality();
          enter('flank',setTime,chosen*antenna,smashY,wingZ,chosen<0?'Пас налево':'Пас направо');
          break;
        case 'loose':ground(false,'Не успели дать пас');break;
        case 'flank':
          contact();
          if(chosen===cover)enter('stopped',handTime,chosen*handX,handY,-.45,'Блок Павла');
          else enter('winner',lineTime,chosen*lineX,.16,lineZ,'Маша по линии!');
          break;
        case 'stopped':deflect(hero,.77,chosen*2.54,3.18);break;
        case 'winner':
          counters++;ground(true,'Контратака!  +25 к рейтингу');
          break;
        case 'rebound':
          ground(true,'Маша закрыла сетку!');
          break;
        case 'dig':
          if(!playerHit||chosen!==side||abs(hero.x-hero.tx)>.47){
            return enter('miss',.14,side*2.56,.16,6.17,'Мяч в песке');
          }
          quality();contact();cover=pick();
          if(setting){
            // After a winner, Pavel reads the repeat. A new match resets
            // this memory. It never changes the ordinary three-touch play.
            if(lastStrike)cover=lastStrike;
            enter('quick',1.35,0,2.78,1.14);
            break;
          }
          enter('pass',1.25,-1.42,2.15,.78,'Пас Маше');
          break;
        case 'quick':
          if(!playerHit)return enter('drop',.72,.24,.16,.71,'Поздно');
          contact();quality();
          if(chosen===cover)enter('wall',blockTime,chosen*blockX,contactY,-.49,'Павел на блоке');
          else enter('drive',quickFlight,chosen*quickWidth,.16,quickDepth,'Смеш Маши!');
          break;
        case 'wall':deflect(hero,.66,chosen*2.76,2.55);break;
        case 'caught':deflect(mate,.71,-1.68,2.8);break;
        case 'rescue':
          if(!playerHit||hypot(rescuer.tx-rescuer.x,rescuer.tz-rescuer.z)>.4){
            return enter(rescuer===hero?'denied':'denySlide',duration*(1-reach)/reach,landing.x,.16,landing.z,'От блока');
          }
          rescued=true;contact();quality();
          // The other player gets the next attack. Only one rescue per rally.
          if(rescuer===hero){
            cover=lastStrike||pick();
            enter('quick',1.35,0,2.78,1.14);
          }else{
            cover=pick();
            enter('spike',1.61,1.16,2.75,1.43);
          }
          break;
        case 'denied':ground(false,'Павел закрыл угол');break;
        case 'drive':lastStrike=chosen;combos++;ground(true,'Смеш Маши!  +10 к рейтингу');break;
        case 'feint':{
          contact();
          // With no signal Masha still sets to Iskra for a third touch.
          if(!playerHit)return enter('spike',1.61,1.16,2.75,1.43);
          quality();cleared=chosen!==cover;
          const target=dumpTarget(chosen),u=cleared?1:target.reach;
          landing.set(dumpX,.16,target.z);
          arc(intercept,ball.position,landing,target.span,u);
          enter('dump',target.span*u,intercept.x,intercept.y,intercept.z,cleared?'Обманка!':'Лена на мяче');
          break;
        }
        case 'dump':
          if(!cleared){contact();return returnBall()}
          feints++;ground(true,'Обманка Маши!  +20 к рейтингу');
          break;
        case 'pass':
          contact();
          if(reverse){
            // The first touch was Iskra's reception. Masha uses the second
            // to set behind her shoulder, leaving Iskra the final contact.
            if(lastSlide)cover=lastSlide;
            readBlock=false;
            enter('slide',1.52,takeoffX,smashY,takeoffZ);
          }else enter('spike',1.61,1.16,2.75,1.43);
          break;
        case 'slide':{
          if(!playerHit)return enter('drop',.44,-3.26,.16,1.07,'Поздно');
          contact();quality();
          const lane=lanes[chosen];
          if(offHands){
            if(chosen!==cover)return enter('wide',lane.flight,chosen*wideX,.16,lane.z,'Без касания');
            if(edgeHit)return enter('graze',lane.stopTime,lane.edgeX,lane.stopY,-.45,'По рукам');
            // An imprecise swing hits the middle of the block. Masha
            // can still pick up the rebound just like a normal attack.
          }
          if(chosen===cover)enter('caught',lane.stopTime,lane.stopX,lane.stopY,-.45,'Блок Павла');
          else enter('cut',lane.flight,lane.x,.16,lane.z,chosen<0?'По линии!':'Диагональ!');
          break;
        }
        case 'graze':
          contact();enter('out',outFlight,outX*chosen,.16,outZ,'Касание Павла!');
          break;
        case 'out':
          blockOuts++;lastSlide=chosen;ground(true,'Блок-аут!  +25 к рейтингу');
          break;
        case 'wide':ground(false,'Аут без касания');break;
        case 'denySlide':ground(false,'Павел прочитал удар');break;
        case 'cut':
          lastSlide=chosen;slides++;
          ground(true,'За спину!  +15 к рейтингу');
          break;
        case 'spike':
          if(!playerHit)return enter('drop',.39,1.66,.16,.53,'Поздно');
          contact();quality();
          if(soft){
            cleared=chosen===cover;
            if(cleared)enter('shot',1.12,2.78*chosen,.16,-2.25,'Мягкий сброс');
            else enter('tipBlock',.54,1.86*chosen,2.54,-.66,'Павел закрыл угол');
          }else{
            cleared=chosen!==cover||shot>.88;
            enter('shot',cleared?.94:1.29,(cleared?3.26:2.36)*chosen,cleared?.16:1.21,cleared?-5.68:-5.15,cleared?'Смеш!':'Лена на мяче');
          }
          break;
        case 'miss':ground(false,'Не успели принять');break;
        case 'drop':ground(false,'Мяч упал у сетки');break;
        case 'point':
          if(training){
            const complete=plays.size===3,attempts=ours+theirs;
            if(!complete&&attempts<5)return arrange();
            const missing=Array.from(checklist.children).filter((_,i)=>!plays.has(i)).map(m=>m.textContent);
            return finish({title:complete?'Сыгрались!':'Серия завершена',
              detail:complete?'Все три комбинации с Машей удались! Подач сыграно · '+attempts+' из 5.':
                'Выполнено '+plays.size+' из 3. Ещё в плане · '+missing.join(' · ')+'.',
              value:plays.size,unit:'из 3'});
          }
          if(max(ours,theirs)<5){serve=pointWon;arrange();return}
          finish({won:ours>theirs,title:ours>theirs?'Победа на пляже!':'Павел и Лена победили',
            detail:'Искра и Маша  '+ours+' : '+theirs+'  Павел и Лена. Точных касаний — '+perfect+', блоков — '+blocks+', удачных сбросов — '+tips+'.'+(combos?' Смешей Маши — '+combos+'.':'')+(slides?' Забеганий — '+slides+'.':'')+(blockOuts?' Блок-аутов — '+blockOuts+'.':'')+(poaches?' Перехватов Маши — '+poaches+'.':'')+(rescueWins?' Побед со страховкой — '+rescueWins+'.':'')+(feints?' Обманок Маши — '+feints+'.':'')+(counters?' Контратак после мягкого блока — '+counters+'.':''),
            value:100*ours+10*poaches+10*perfect+5*blocks+5*tips+10*combos+15*slides+20*rescueWins+25*blockOuts+20*feints+25*counters,unit:'очк.'});
          break;
      }
    }
    function jump(p,height,contactTime){
      const ascent=height-4.905*contactTime*contactTime;
      if(ascent>0){
        p.jump=ascent;p.velocity=9.81*contactTime;
      }
    }
    function athletes(dt){
      const remaining=duration-t;
      for(const p of players){
        const dx=p.tx-p.x,dz=p.tz-p.z,d=hypot(dx,dz);
        // Keep the landing close to the take-off point. The next target
        // changes at contact, before a jumper has feet on the sand.
        const step=min(d,dt*(p.jump>.03?.62:p===hero?7.2:5.75));
        if(d>0){p.x+=dx*step/d;p.z+=dz*step/d}
        p.run=mix(p.run,p.jump>.03?0:clamp(d*3),min(1,dt*13));
        if(!p.jump){
          p.stride+=step;
          if(p.stride>.65&&d>0){
            p.stride-=.65;p.leg*=-1;
            prints.place(p.x+.12*p.leg*dz/d,p.z-.12*p.leg*dx/d,Math.atan2(dx,dz),p===hero?.78:1);
          }
        }
        p.jump=max(0,p.jump+p.velocity*dt-4.905*dt*dt);
        p.velocity=p.jump>0?p.velocity-9.81*dt:0;
        const facing=p===hero||p===mate?-1:1;
        const open=phase==='point'?clamp(-p.x*facing*2,-1.23,1.23):clamp((ball.position.x-p.x)*facing*.16,-.57,.57);
        let facingAngle=d>.45&&p!==hero?clamp(dx*facing*.39,-.61,.61):open;
        if((phase==='pass'||phase==='feint')&&p===mate)facingAngle=-1.72;
        if(phase==='poach'&&p===mate)facingAngle=-chosen*.32*clamp(t/duration);
        if(phase==='slide'&&p===hero)facingAngle=t<.63?1.2:chosen<0?.07:-.68;
        p.yaw=mix(p.yaw,facingAngle,min(1,dt*7));
        let action='',amount=0;
        if(phase==='point'&&pointWon===(p===hero||p===mate)){
          action='win';amount=clamp(t*4);
          if(!reduce&&d<.47&&t>.68&&t<1.17)p.jump=.31*sin(PI*(t-.68)/.49);
        }else if(phase==='rescue'&&p===rescuer){
          action=p===hero?'throw':'pass';amount=clamp(1-remaining*3.2);
        }else if(p===mate){
          if(phase==='pass'||phase==='feint'){
            action='throw';amount=clamp(1.16-remaining*2.1);jump(p,.12,remaining);
          }
          if(phase==='slide'&&t<.27){action='throw';amount=1-t*.97}
          if(phase==='poach'&&playerHit){
            action='smash';amount=clamp(1.36-remaining*2.7);
            jump(p,dest.y-2.1,remaining);
          }
          if(phase==='quick'||phase==='flank'){
            action='smash';amount=clamp(1.3-remaining*2.6);
            jump(p,.69,remaining);
          }
          if(phase==='block'&&playerHit){
            action='block';amount=clamp(1.4-remaining*2.45);jump(p,.64,remaining);
          }
          if(phase==='stuff'&&gentle||phase==='relay'&&t<.24){
            action='block';amount=phase==='stuff'?1:1-t/.24;
          }
        }else if(p===back){
          if(phase==='seam'||((phase==='kill'||phase==='dump')&&!cleared)){action='pass';amount=clamp(1.2-remaining*2.7)}
          if(phase==='letServe'){action='smash';amount=clamp(1-remaining*1.6);jump(p,.32,remaining)}
          if((phase==='serveFlight'||phase==='shot')&&!cleared){action='pass';amount=clamp(1.3-remaining*2.6)}
        }else if(p===front){
          if(phase==='feint'||phase==='dump'){
            const meet=phase==='feint'?remaining+.22:.22-t;
            action='block';amount=clamp(1.36-abs(meet)*2.64);jump(p,.55,meet);
          }
          if(phase==='quick'||phase==='drive'||phase==='wall'){
            const meet=phase==='quick'?remaining+blockTime:blockTime-t;
            action='block';amount=clamp(1.4-abs(meet)*2.65);
            jump(p,.41,meet);
          }
          if(phase==='slide'||phase==='cut'||phase==='caught'||phase==='graze'||phase==='wide'){
            const lane=lanes[cover],meet=phase==='slide'?remaining+lane.stopTime:lane.stopTime-t;
            action='block';amount=clamp(1.36-abs(meet)*2.64);jump(p,lane.stopY-2.19,meet);
          }
          if(phase==='tipBlock'||phase==='shot'&&soft){
            action='block';amount=clamp(1.24-abs(t-.49)*2.8);
            jump(p,.42,.49-t);
          }
          if(phase==='block'){action='smash';amount=clamp(1.26-remaining*2.8);jump(p,.56,remaining)}
          if(phase==='flank'||phase==='winner'||phase==='stopped'){
            const meet=phase==='flank'?remaining+handTime:handTime-t;
            action='block';amount=clamp(1.36-abs(meet)*2.64);jump(p,handY-2.19,meet);
          }
        }else if(p===hero){
          if(phase==='feint'||phase==='dump'){
            const meet=phase==='feint'?remaining+.18:.18-t;
            jump(p,1.5,meet);action='smash';amount=clamp(1-abs(meet)*2.4);
          }
          if(phase==='toss'){jump(p,.55,remaining);action='throw';amount=.56}
          if(phase==='relay'&&playerHit){action='throw';amount=clamp(1.1-remaining*3.2)}
          if(phase==='spike'||phase==='slide'){jump(p,1.7,remaining);action='smash';amount=playerHit?(soft?.33:.86):.22}
        }
        if(!action&&p!==hero&&phase!=='point'){action='pass';amount=.19+.05*sin(time*4)}
        if(p.action!==action&&p.bend>.01)p.bend=max(0,p.bend-dt*3.65);
        else{p.action=action;p.bend=amount}
      }
    }
    let narrow,camX,camZ,eyeY,pitch;
    function resize(w,h){
      narrow=clamp((1.13-w/h)*1.8);
      camera.fov=42+10*narrow;camera.updateProjectionMatrix();
      camZ=mix(15.7,18.05,narrow);eyeY=mix(4.76,6.02,narrow);
      pitch=mix(.271,.279,narrow);
    }
    function update(dt){
      // The rebound is too fast to react to at full speed. Give both
      // inputs about 0.6 seconds in the yellow zone, including on mobile.
      if(phase==='rescue')dt*=.4;
      if(phase==='poach')dt*=.78;
      if(phase==='relay')dt*=.74;
      if(phase==='feint')dt*=.44;
      if(!reduce&&(ours===4&&(phase==='drive'||phase==='cut'||phase==='rebound'||cleared&&(phase==='shot'||phase==='serveFlight'||phase==='kill'))||
         theirs===4&&(phase==='denied'||phase==='denySlide'||phase==='drop'||phase==='miss')))dt*=.57;
      dt=min(dt,phase==='serve'?dt:duration-t);
      previousTime=t;t+=dt;time+=dt;
      if(phase==='serve')ball.position.y=1.34+.08*sin(time*4);
      else if(phase==='point'){
        const first=2*bounce/9.81;
        const elapsed=t<first?t:t-first,velocity=t<first?bounce:.34*bounce;
        ball.position.copy(origin).addScaledVector(drift,(1-Math.exp(-4.1*t))/4.1);
        ball.position.y=.166+max(0,elapsed*(velocity-4.905*elapsed));
        if(t>=first&&previousTime<first)tone(114,.11,'triangle',.043);
        if(pointWon&&previousTime<.62&&t>=.62)tone(1174,.26);
      }else arc(ball.position,origin,dest,duration,t/duration);
      const spinRate=phase==='serve'?.83:phase==='point'?drift.z*4*Math.exp(-4.1*t):
        (dest.z-origin.z)/duration*(phase==='shot'&&soft?.34:1.26);
      spin+=spinRate*dt;
      // Leave the back-set button in place when the decoy window closes.
      if(phase==='pass'&&!reverse&&!fake.disabled&&t>=.75){
        if(document.activeElement===fake)keepKeys();
        fake.disabled=true;
      }
      if(phase==='slide'&&!readBlock&&t>=.42){
        readBlock=true;message=hint();team();
        coach.textContent=training?(cover<0?'Павел на линии · диагональ →':'Павел в центре · ← по линии'):
          (cover<0?'← От рук в белой зоне   ·   Удар →':'← Удар   ·   От рук в белой зоне →');
        tone(483,.09);
      }
      athletes(dt);
      if(phase!=='serve'&&t>=duration-.000001)advance();
      // Follow the new attacker for the quick set without changing input speed.
      const closeUp=phase==='flank'||phase==='winner'||phase==='stopped'||phase==='feint'||phase==='dump'||phase==='poach'||phase==='kill'||phase==='quick'||phase==='drive'||phase==='wall'||phase==='denied'||
        phase==='slide'||phase==='caught'||phase==='cut'||phase==='denySlide'||phase==='graze'||phase==='out'||phase==='wide';
      if(!reduce)dolly=mix(dolly,closeUp?1:0,clamp(dt*3.9));
      const shotMoment=(phase==='shot'||phase==='rebound'||phase==='spike'||phase==='serveFlight'&&cleared)&&max(ours,theirs)===4&&!reduce;
      cinematic=mix(cinematic,shotMoment?1:0,clamp(dt*3.35));
      if(!reduce)camX=mix(camX,hero.x*.27+ball.position.x*.19,clamp(dt*2.1));
    }
    function draw(){
      if(!reduce)clock.value=time;
      spray();trajectory();
      const mark=percent(),active=!!actions[phase];
      const ready=active&&!playerHit&&mark>=.54;
      hit.classList.toggle('vb-ready',ready);
      tip.classList.toggle('vb-ready',ready);
      quick.classList.toggle('vb-ready',ready);
      if(!deep.hidden)deep.classList.toggle('vb-ready',ready);
      seam.classList.toggle('vb-ready',ready);
      tool.classList.toggle('vb-ready',ready&&!tool.hidden&&chosen===cover&&onWhite(mark));
      tip.classList.toggle('vb-open',chosen===cover);
      hit.classList.toggle('vb-open',chosen!==cover);
      dot.style.left='calc('+100*mark+'% - 2px)';
      const text=playerHit?(offHands?'От рук':shot>.88?'Точно!':'Есть!'):t<earliest&&!ready?'Рано · ещё раз':message;
      if(info.textContent!==text)info.textContent=text;
      const incoming=phase==='dig'||phase==='block',fast=phase==='quick'||phase==='poach',running=phase==='slide';
      for(const [j,o] of rings.entries()){
        if(phase==='relay'||phase==='flank'||phase==='winner'||phase==='stopped'){
          const s=j===0?-1:1;
          o.visible=phase==='relay'&&!playerHit||s===chosen;
          o.position.set(s*(phase==='winner'?lineX:antenna),.017,phase==='winner'?lineZ:wingZ);
          o.material.color.setHex(s===cover?0xff5d54:0x10e4fa);
          o.material.opacity=s===chosen?1:.64;o.scale.setScalar(1);
          continue;
        }
        if(phase==='feint'||phase==='dump'){
          const s=j===0?-1:1;
          o.visible=phase==='feint'&&!playerHit||s===chosen;
          o.position.set(dumpX,.017,dumpTarget(s).z);
          o.material.color.setHex(s===cover?0xff5d54:0x10e4fa);
          o.material.opacity=1;o.scale.setScalar(1);
          continue;
        }
        if(phase==='rescue'){
          o.visible=j===0;o.position.set(dest.x,.017,dest.z);
          o.material.color.setHex(ready||playerHit?0xffcc00:0x10e4fa);
          o.material.opacity=1;o.scale.setScalar(1);
          continue;
        }
        const s=j===0?-1:1;
        const attack=phase==='spike'||phase==='pass'&&!reverse,near=attack&&s===cover;
        const flying=phase==='out'||phase==='wide'||phase==='kill'||phase==='cut'||phase==='denySlide'||phase==='drive'||phase==='denied'||phase==='shot'||phase==='serveFlight'||phase==='tipBlock';
        const bank=bankPreview()&&s===chosen;
        o.visible=(active||attack)&&(!incoming||side===s)||flying&&s===chosen;
        if(flying)o.position.set(dest.x,.017,dest.z);
        else if(bank)o.position.set(s*outX,.017,outZ);
        else if(running&&offHands&&s===chosen&&s!==cover)o.position.set(s*wideX,.017,lanes[s].z);
        else if(running)o.position.set(lanes[s].x,.017,lanes[s].z);
        else if(phase==='poach')o.position.set(s===cover?s*2.28:s*killWidth,.017,s===cover?-5.62:killDepth);
        else if(fast)o.position.set(s*quickWidth,.017,quickDepth);
        else o.position.set(s*(phase==='block'?1.99:near?2.78:attack?3.26:2.36),.017,
          phase==='block'?.72:phase==='dig'?5.19:near?-2.25:attack?-5.68:-5.15);
        let ringColor=near||flying&&soft?0x10e4fa:chosen===s||attack?0xffcc00:0xffffff;
        if(running||fast)ringColor=s===cover?0xff5d54:0x10e4fa;
        if(phase==='wide'||running&&offHands&&s===chosen)ringColor=0xff5d54;
        if(bank||running&&!readBlock)ringColor=0xffffff;
        o.material.color.setHex(ringColor);
        o.material.opacity=chosen===s||incoming?1:.61;
        o.scale.setScalar(reduce?1:1+.059*sin(time*5));
      }
      const b=ball.position;
      ball.rotation.set(spin,spin*.37,.37);
      ballShadow.position.set(b.x,.012,b.z);
      ballShadow.scale.setScalar(1+min(.93,b.y*.18));
      ballShadow.material.opacity=clamp(1-b.y*.105,.48,1);
      for(const p of players){
        p.root.position.set(p.x,p.jump,p.z);
        p.root.rotation.y=p.yaw+(p===hero||p===mate?PI:0);
        p.pose({time,run:p.run,action:p.action,amount:p.bend});
        p.shadow.position.set(p.x,.011,p.z);p.shadow.material.opacity=clamp(1-p.jump*.4);
      }
      const distance=reduce?1:clamp((hero.z-5.8)/2.59);
      camera.position.set(camX+cinematic*(2.5-narrow*1.5),eyeY-cinematic*.71-.24*distance,camZ-cinematic*1.53+distance*(1.55-.77*narrow));
      camera.position.x+=focusLane*dolly*1.22;
      camera.position.y-=dolly*.55;
      camera.position.z-=dolly*2.24;
      camera.rotation.set(-pitch+cinematic*.03+.067*dolly,camera.position.x*(.027+.038*cinematic+.036*dolly),0,'YXZ');
    }
    function key(code,down){
      if(!down)return;
      if(code==='ArrowLeft'||code==='KeyA')aim(-1);
      if(code==='ArrowRight'||code==='KeyD')aim(1);
      if(code==='Space'||code==='Enter'||code==='KeyE')act();
      if(code==='KeyQ'){
        if(phase==='pass')callFeint();
        else act(phase==='slide'?'slide':'spike');
      }
      if(code==='KeyF'){
        if(!cushion.hidden)callCushion();
        else act(phase==='feint'?'feint':'dig');
      }
      if(code==='KeyR'){
        if(phase==='serve')act('serve');
        else callBackset();
      }
    }
    function help(){
      if(phase==='serve'&&ui.closest('dialog').dataset.mode==='intro')return;
      if(!cushion.hidden)return 'Пока мяч летит к Лене, жми '+(touch?'«Мягкий блок»':'F')+'. Маша смягчит удар Павла, а ты сможешь дать ей пас на свободный край.';
      if(gentle)return 'Мягкий блок. Веди Машу стрелками на сторону Павла. Нажми '+(touch?'«Смягчить»':'пробел')+' в жёлтой зоне, чтобы направить отскок Искре.';
      if(phase==='relay')return 'После мягкого блока у вас два касания. Выбери свободный край стрелкой и жми '+(touch?'«Пас Маше»':'пробел')+' на жёлтом. Маша ударит по линии. За контратаку ещё 25 очков рейтинга.';
      if(phase==='seam'||phase==='poach'||(phase==='toss'&&seamServe))return 'Мяч идёт через сетку к Маше. Выбери свободный угол по бирюзовой дуге и нажми '+(touch?'«Перехват»':'пробел')+' в жёлтой зоне. Если ударить в Лену, игра продолжится.';
      if(training&&phase==='letServe')return 'Лена подаёт пять раз. Выиграйте с Машей тремя способами в любом порядке. Повторы не считаются.';
      if(phase==='rescue')return 'Павел поставил блок. Нажми '+(touch?'«Страховка»':'пробел')+' в жёлтой зоне. Напарница поднимет мяч для повторной атаки. Один шанс за розыгрыш. Выиграйте его вместе и получите ещё 20 очков рейтинга.';
      if(!training&&(phase==='slide'||phase==='pass'&&reverse))return 'Искра забегает за спину Маше. Выбери сторону блока и нажми '+(touch?'«От рук»':'Q')+' на белой полоске. От рук Павла мяч уйдёт в аут и принесёт ещё 25 очков рейтинга. Без касания вы проиграете мяч. Можно просто ударить в свободный угол.';
      if(phase==='slide'||phase==='pass'&&reverse)return 'Искра забегает за спину Маше. Следи за Павлом. Если он закрывает линию, бей по диагонали вправо. Если смещается к центру, бей по линии влево.';
      if(phase==='feint')return 'Искра уводит Павла. Если Лена бежит вперёд, жми '+(touch?'«За Лену»':'F')+'. Если осталась в глубине, жми '+(touch?'«К сетке»':'пробел')+' в жёлтой зоне. Удачная обманка даёт ещё 20 очков рейтинга. Без команды Маша даст пас.';
      if(phase==='pass')return (!fake.disabled?'Для обманки жми '+(touch?'«Обманка»':'Q')+' сразу после приёма. ':'')+'Для забегания слева нажми '+(touch?'«За спину»':'R')+' до касания Маши. Без команды она даст обычный пас в центр.';
      if(phase==='spike')return 'Лена в глубине. Выбери её сторону и нажми '+(touch?'«Сброс»':'Q')+', чтобы мяч упал перед ней. Для сильного удара выбирай противоположный угол.';
      if(phase==='dig')return 'Подойди под мяч. Прими его для своей атаки или сыграй на Машу. Она ударит сразу после твоего паса.';
      if(phase==='quick')return 'Бирюзовая дуга ведёт в свободный угол. Выбери его и ударь Машей в жёлтой зоне. Красную дугу перекроет Павел.';
      if(phase==='block')return 'Помоги Маше поставить блок на стороне Павла. Если мяч перелетит через сетку, успей принять его Искрой.';
      return 'Направь мяч в свободный угол. Светлая полоска в жёлтой зоне даёт самый точный удар.';
    }
    function controls(){
      if(training)return touch?'В жёлтой зоне жми «На Машу» для её смеша. После «Принять» выбери «За спину» или дождись паса и нажми «Сброс».':
        'Стрелки выбирают сторону. На приёме F для смеша Маши или пробел для паса. После паса жми R для забегания или дождись атаки и жми Q для сброса.';
    }
    return {resize,reset,update,draw,key,help,controls,dispose,challenge:()=>training?trio:null};
  }
};
