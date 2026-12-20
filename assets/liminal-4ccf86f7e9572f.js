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
  let gallery;
  function maze(seed){
    const random=randomFrom(seed),doors=new Uint8Array(count);
    const stack=new Int32Array(count),distance=new Uint16Array(count),next=new Uint8Array(count);
    const within=(i,d)=>d===0?i>=N:d===1?i%N!==N-1:d===2?i<count-N:i%N!==0;
    function join(i,d){
      doors[i]|=1<<d;
      doors[i+step[d]]|=1<<(d^2);
    }
    // The dry corridor leads through a single flooded atrium. Keep the two
    // thresholds as the only openings, so no loop can bypass the submerged route.
    const reserved=i=>abs(cx(i))<gallery.span&&cz(i)>gallery.far&&cz(i)<gallery.near ||
      cx(i)===0&&cz(i)<=0&&cz(i)>gallery.near;
    for(let n=0;n<12;n++)join(start-n*N,0);
    for(let n=3;n<=11;n++)for(let x=-2;x<=2;x++){
      const i=start-n*N+x;
      if(x<2)join(i,1);
      if(n<11)join(i,0);
    }
    let top=1;
    stack[1]=start-12*N;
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
      if(reserved(i))continue;
      for(const d of [1,2])if(within(i,d)&&!reserved(i+step[d])&&random()<.147)join(i,d);
      if(!within(i,1)||!within(i,2)||random()>.063)continue;
      if(reserved(i+1)||reserved(i+N)||reserved(i+N+1))continue;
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
      if(gallery.blocked(a,b,p))return false;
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
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(73,1,.028,76);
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
        if(mesh.count>=n)return;
        obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz,'YXZ');obj.scale.set(w,h,d);obj.updateMatrix();
        mesh.setMatrixAt(mesh.count,obj.matrix);mesh.setColorAt(mesh.count++,color.setHex(c));
      };
    }
    const wall=batch(boxGeo,600,materials.wall),ground=batch(flat,165,materials.carpet);
    const ceiling=batch(flat,165,materials.tiles),shade=batch(flat,580,materials.ao,false,true);
    const glare=batch(flat,185,materials.halo,false,true),basic=batch(boxGeo,1550);
    const box=batch(boxGeo,8100,null,true),rod=batch(post,950,null,true);
    const shadow=0x594534,coal=0x292635,metal=0x8e8380;
    const H=3.08;
    // A continuous carcass disappears into the wall. Each side has its own working face.
    const furniture=(()=>{
      materials.veneer=art(T,384,128,(g,w,h)=>{
        const random=randomFrom(860);
        g.fillStyle='#ffefd7';g.fillRect(0,0,w,h);
        for(let i=0;i<180;i++){
          const x=-150+random()*w,y=random()*h;
          g.strokeStyle=i%3?'#57201414':'#fffde783';
          g.lineWidth=.25+random();g.beginPath();g.moveTo(x,y);
          g.bezierCurveTo(x+65,y-3,x+130,y+4,x+195,y);g.stroke();
        }
      });
      materials.contact=art(T,256,256,g=>{
        g.fillStyle='#1f110b';
        for(const [a,b] of [[.54,28],[.68,7]]){
          g.shadowColor='rgba(37,18,8,'+a+')';g.shadowBlur=b;g.fillRect(42,42,172,172);
        }
      });
      materials.crt=art(T,420,310,(g,w,h)=>{
        const bg=g.createRadialGradient(193,118,36,204,147,252);
        bg.addColorStop(0,'#2e4257');bg.addColorStop(1,'#080e18');
        g.fillStyle=bg;g.fillRect(0,0,w,h);
        g.font='bold 112px Consolas, monospace';g.textAlign='center';
        g.fillStyle='#a1e6ff';g.shadowColor='#69bcff';g.shadowBlur=23;
        g.fillText('23:59',210,185);g.shadowBlur=0;
        g.fillStyle='#08132347';
        for(let y=0;y<h;y+=4)g.fillRect(0,y,w,1.4);
        g.fillStyle='#d5efff1a';g.beginPath();g.moveTo(0,0);g.lineTo(375,0);
        g.quadraticCurveTo(86,39,0,180);g.fill();
      });
      materials.tag=art(T,240,64,(g,w,h)=>{
        g.fillStyle='#efe1bf';g.fillRect(0,0,w,h);
        g.fillStyle='#352a21';g.font='bold 46px Consolas, monospace';g.fillText('31.12',12,48);
        for(let i=0;i<17;i++)g.fillRect(164+i*4,11,i%3===0?3:1,40);
      });
      const label=batch(flat,490,materials.tag),mouse=batch(new T.SphereGeometry(1,14,9),80,null,true);
      const timber=batch(boxGeo,550,materials.veneer,true);
      const soft=batch(new T.RoundedBoxGeometry(1,1,1,1,.045),720,null,true);
      const contact=batch(flat,720,materials.contact,false,true),screen=batch(flat,120,materials.crt);
      const ebony=0x342929,brass=0xc59961,ivory=0xe6d6ba,steel=0x48515d;
      return (x,z,axis,r,kind)=>{
        const lift=.42+.17*r();
        if(hypot(x-cx(previous),z-cz(previous))>18)return;
        for(const face of [0,PI]){
          const a=axis+face,s=sin(a),c=cos(a);
          const part=(u,y,v,w,h,d,col,draw=box,rx=0)=>draw(x+c*u+s*v,y,z-s*u+c*v,w,h,d,col,a,rx);
          const ao=(x,y,w,h,v=.087)=>part(x,y,v,w*1.48,h*1.48,1,0xffffff,contact);
          const handle=(u,y,v,col)=>{
            for(const sign of [-1,1])part(u+sign*.076,y,v+.015,.014,.024,.038,col);
            part(u,y,v+.034,.166,.019,.016,col,soft);
          };
          if(!kind){
            // Desk, desk drawers and a paused CRT clock.
            const walnut=0x86563d;
            ao(0,.94,1.66,.102);ao(.532,.70,.505,.435);ao(-.307,1.24,.39,.395);
            part(0,.951,.283,1.655,.083,.46,walnut,timber);
            part(0,.977,.514,1.66,.012,.008,0xb48461);
            part(.531,.702,.264,.51,.427,.414,ebony,timber);
            for(const y of [.602,.803]){
              part(.531,y,.476,.485,.184,.032,0x9d6947,timber);
              part(.531,y+.061,.494,.449,.009,.005,0xcd9263);
              handle(.531,y,.492,brass);
            }
            part(-.739,.647,.445,.069,.535,.065,walnut,timber);
            part(-.739,.369,.445,.063,.039,.061,brass);
            part(-.739,.644,.254,.067,.054,.36,walnut,timber);
            part(-.32,.994,.201,.404,.268,1,0xffffff,contact,-PI/2);
            part(-.27,.994,.411,.715,.182,1,0xffffff,contact,-PI/2);
            part(.494,.994,.283,.469,.32,1,0xffffff,contact,-PI/2);
            part(-.315,1.019,.203,.302,.056,.195,0xb8a789,soft);
            part(-.315,1.242,.198,.506,.402,.211,ivory,soft);
            part(-.315,1.241,.301,.51,.412,.055,0xeeddbf,soft);
            part(-.315,1.269,.328,.446,.338,.024,0x504839,soft);
            part(-.315,1.269,.341,.415,.307,1,0xffffff,screen);
            for(let n=0;n<8;n++)part(-.491+n*.019,1.071,.329,.007,.031,.003,0x6a6155);
            part(-.151,1.071,.333,.019,.009,.004,0xff9638,basic);
            part(-.105,1.071,.332,.016,.009,.016,coal,rod,PI/2);
            part(-.272,1.006,.419,.51,.029,.134,0xab9d8a,soft);
            for(let row=0;row<4;row++)for(let k=0;k<13;k++){
              if(row===3 && k>3 && k<9)continue;
              const space=row===3&&k===3;
              part(-.489+(k+(space?2.5:0))*.036,1.025,.377+row*.028,space?.211:.032,.016,.024,
                k===0||k===12?0x918574:ivory);
            }
            part(.078,.994,.421,.075,.132,1,0xffffff,contact,-PI/2);
            part(.078,1.001,.421,.037,.031,.062,0xb5ab9a,mouse);
            part(.078,1.027,.399,.007,.008,.014,coal,mouse);
            part(.078,1.005,.227,.002,.297,.002,coal,rod,1.53);
            for(let n=0;n<5;n++){
              const u=.494+sin(n*2.7)*.036,y=1.006+n*.029,v=.29+cos(n)*.024;
              part(u,y,v,.33,.028,.231,[0x69352c,0x554039,0x475f7d,0x956140,0x923934][n]);
              part(u,y,v+.003,.322,.018,.23,ivory);
            }
            part(.752,1.054,.182,.046,.121,.046,0x405266,rod);
            for(let i=0;i<4;i++)part(.728+.016*i,1.117,.181,.006,.191+i*.012,.006,i===0?brass:ebony,rod);
          }else{
            // Metal card files. The open drawer exposes staggered index tabs.
            ao(0,lift+.624,1.06,1.249);
            part(0,lift+.624,.19,1.047,1.228,.271,steel,soft);
            part(0,lift+1.251,.204,1.081,.04,.298,0x858890,soft);
            part(0,lift+.021,.2,1.065,.044,.293,0x282a31);
            for(const col of [-1,1])for(let row=0;row<4;row++){
              const u=.254*col,y=lift+.191+.293*row,open=row===1&&col===1,v=open?.512:.348;
              part(u,y,.326,.494,.282,.008,0x191a25);
              if(open){
                for(const sign of [-1,1])part(u+.229*sign,y-.05,.42,.012,.152,.181,steel);
                part(u,y-.124,.425,.457,.01,.177,steel);
                for(let n=0;n<7;n++){
                  const t=.349+n*.023,k=sin(n)*.014;
                  const col=[0x9e4332,0xd3a160,0xb59974,0x6b7896][n%4];
                  part(u,y+.041+k,t,.42,.317,.016,col);
                  part(u+.127*(n%3-1),y+.209+k,t,.115,.029,.014,col);
                  part(u+.127*(n%3-1),y+.21+k,t+.008,.088,.012,.003,ivory);
                }
              }
              part(u,y,v,.476,.266,.028,0xa0a09b,soft);
              part(u,y+.056,v+.016,.188,.067,.009,steel);
              part(u,y+.055,v+.023,.166,.046,1,0xffffff,label);
              handle(u,y-.058,v+.014,steel);
              part(u+.177,y+.055,v+.016,.017,.009,.017,ebony,rod,PI/2);
            }
          }
        }
      };
    })();
    // Inverted oxblood chair. Loft one indexed mesh, then instance it across the maze.
    const invertedChair=(()=>{
      const pos=[],rgb=[],index=[],finish=[],pigment=new T.Color();
      const leather=0x9d4937,trim=0x592c27,shell=0x322c2e,rubber=0x242126,chrome=0xc8c6c3;
      const shape=(v,e=.52)=>Math.sign(v)*Math.pow(abs(v),e);
      function loft(col,kind,rows,point,n=16){
        const first=pos.length/3;
        pigment.setHex(col);
        rows.forEach((row,i)=>{
          for(let j=0;j<n;j++){
            const t=j*2*PI/n,[x,y,z,ambient=1]=point(row,cos(t),sin(t));
            pos.push(x,y,z);
            rgb.push(pigment.r*ambient,pigment.g*ambient,pigment.b*ambient);
            finish.push(kind);
            const a=first+i*n+j,b=j===n-1?a+1-n:a+1;
            if(i)index.push(a-n,a,b-n,b-n,a,b);
          }
        });
        const top=first+(rows.length-1)*n;
        for(let i=1;i<n-1;i++)index.push(first,first+i,first+i+1,top,top+i+1,top+i);
      }
      function post(x,z,col,kind,rows,n=16){
        loft(col,kind,rows,([y,r,ao],c,s)=>[x+c*r,y,z+s*r,ao],n);
      }
      function pad(x,y,z,w,h,d,col,kind=0){
        loft(col,kind,[[-1,.84,.62],[-.64,1,.94],[.56,1,1],[1,.85,1.08]],
          ([a,b,ao],c,s)=>[x+shape(c,.34)*w*b,y+a*h,z+shape(s,.34)*d*b,ao]);
      }
      const contacts=[];
      for(let i=0;i<5;i++){
        const a=i*2*PI/5+.28,u=cos(a),v=sin(a),ox=.343*v,oz=.343*u;
        // Tapered cast-aluminium spoke, paired tyres, recessed axle and pivot.
        loft(chrome,1,[[.036,.158,.037,.023],[.085,.155,.035,.022],[.25,.126,.024,.016],
          [.333,.102,.018,.016],[.356,.099,.016,.014],[.363,.099,.012,.008]],
          ([d,y,w,h],c,s)=>[v*d+u*w*shape(c),y-h*shape(s),u*d-v*w*shape(c)],10);
        post(ox,oz,shell,0,[[.034,.016],[.056,.022],[.075,.02],[.079,.012],[.099,.012]],10);
        const turn=a+.64+.97*i,C=cos(turn),S=sin(turn),x=ox+.021*S,z=oz+.021*C;
        contacts.push([x,z]);
        for(const sign of [-1,1]){
          const axle=(col,kind,rows)=>loft(col,kind,rows,([w,r,ao],c,s)=>
            [x+C*w+S*s*r,.033-c*r,z-S*w+C*s*r,ao],12);
          const roll=sign*.018;
          axle(rubber,0,[[roll-.01,.029,.55],[roll-.007,.034],[roll+.007,.034],[roll+.01,.029,.55]]);
          axle(chrome,1,[[roll-.012,.012],[roll-.011,.017],[roll+.011,.017],[roll+.012,.012]]);
        }
        post(ox,oz,chrome,1,[[.078,.014],[.082,.015],[.088,.014]],10);
      }
      post(0,0,chrome,1,[[.091,.034],[.104,.044],[.152,.067],[.177,.066],[.193,.046]]);
      post(0,0,shell,0,[[.158,.032],[.19,.041],[.243,.039],[.251,.036],[.257,.036],[.31,.033],[.316,.029]]);
      post(0,0,chrome,1,[[.308,.034],[.319,.035],[.322,.023],[.412,.023]]);
      pad(0,.394,-.025,.126,.032,.162,shell);
      post(0,.072,rubber,0,[[.323,.029],[.333,.046],[.372,.044],[.38,.032]]);
      pad(.133,.394,.007,.121,.008,.01,chrome,1);
      pad(.25,.39,.009,.047,.014,.028,rubber);
      for(const side of [-1,1]){
        // Curved support returns into the back shell, with a second channel for the armrest.
        loft(chrome,1,[[.401,.06,-.121],[.423,.101,-.207],[.446,.124,-.269],
            [.506,.133,-.318],[.614,.144,-.318],[.711,.152,-.291]],
          ([y,x,z],c,s)=>[side*x+.019*shape(c),y,z+.015*shape(s)],10);
        loft(chrome,1,[[.404,.11],[.405,.253],[.424,.312],[.45,.339],[.497,.344],[.624,.344]],
          ([y,x],c,s)=>[side*x+.016*shape(c),y,-.032+.042*shape(s)],12);
        pad(side*.344,.61,-.032,.024,.071,.047,shell);
        pad(side*.344,.694,-.021,.048,.026,.172,rubber);
        pad(side*.344,.711,-.021,.048,.02,.169,trim,2);
        pad(side*.367,.645,-.038,.004,.014,.022,chrome,1);
      }
      function seat(col,kind,rows){
        loft(col,kind,rows,([y,w,d,ao],c,s)=>{
          const dx=shape(c,.42),dz=shape(s,.42);
          return [w*dx,y+.024*dx*dx-.016*dz-.012*dz**4,.006+d*dz,ao*(1-.23*dx*dx)];
        },32);
      }
      seat(shell,0,[[.417,.174,.181,.35],[.435,.247,.241,.75],[.461,.287,.266,1],[.476,.288,.269,.8]]);
      seat(leather,2,[[.462,.274,.251,.5],[.47,.289,.268,.74],[.497,.295,.279,.84],[.501,.291,.275,.48],
        [.507,.295,.28,1],[.532,.285,.27,1],[.549,.257,.242,.97],[.555,.2,.187,.91],[.556,.07,.07,.75]]);
      seat(trim,2,[[.496,.294,.279,.85],[.5,.298,.282,1.2],[.504,.295,.28,1]]);
      function back(col,kind,rows){
        loft(col,kind,rows,([y,w,d,z,ao],c,s)=>{
          const dx=shape(c,.65),dz=shape(s,.65);
          return [w*dx,y-.016*dx*dx,z+dz*d+.069*dx*dx,ao*(1-.2*dx*dx)];
        },36);
      }
      back(shell,0,[[.571,.167,.008,-.301,.45],[.595,.217,.022,-.301,.73],[.684,.249,.029,-.299,1],
        [.797,.246,.027,-.316,.96],[1.016,.272,.024,-.36,1],[1.113,.247,.023,-.383,1],
        [1.143,.211,.018,-.391,.87],[1.152,.16,.011,-.393,.7]]);
      // Rolled edges and gathered seams in the three leather panels.
      back(leather,2,[[.58,.15,.014,-.252,.32],[.592,.216,.041,-.251,.47],[.621,.243,.059,-.247,.74],
        [.686,.256,.07,-.24,1],[.754,.253,.057,-.252,.91],[.765,.248,.049,-.26,.53],
        [.77,.243,.043,-.262,.35],[.777,.249,.053,-.263,.72],[.815,.256,.063,-.263,1],
        [.928,.273,.061,-.298,1],[.946,.272,.056,-.302,.74],[.952,.266,.048,-.305,.31],
        [.959,.273,.056,-.305,.81],[1.013,.276,.066,-.307,1],[1.103,.255,.057,-.33,1],
        [1.137,.234,.046,-.343,1.06],[1.157,.205,.034,-.349,.94],[1.164,.164,.015,-.354,.85]]);
      pad(0,.641,-.332,.079,.014,.009,chrome,1);
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      geo.setAttribute('albedo',new T.Float32BufferAttribute(rgb,3));
      geo.setAttribute('finish',new T.Float32BufferAttribute(finish,1));
      geo.setIndex(index);geo.computeVertexNormals();
      const mat=new T.ShaderMaterial({
        fog:true,uniforms:{fogNear:{value:0},fogFar:{value:0},fogColor:{value:new T.Color()},fogDensity:{value:0}},
        vertexShader:`
          attribute vec3 albedo;
          attribute float finish;
          varying vec3 base,N,P,local;
          varying float kind;
          #include <fog_pars_vertex>
          void main(){
            P=(instanceMatrix*vec4(position,1.)).xyz;
            vec4 mvPosition=viewMatrix*vec4(P,1.);
            gl_Position=projectionMatrix*mvPosition;
            base=albedo;N=mat3(instanceMatrix)*normal;kind=finish;local=position;
            #include <fog_vertex>
          }`,
        fragmentShader:`
          varying vec3 base,N,P,local;
          varying float kind;
          #include <fog_pars_fragment>
          void main(){
            vec3 n=normalize(N),v=normalize(cameraPosition-P),r=reflect(-v,n);
            float rim=pow(1.-clamp(dot(n,v),0.,1.),4.);
            float key=max(0.,dot(n,normalize(vec3(-1.,.48,.21))));
            float glow=pow(max(0.,dot(r,normalize(vec3(-1.,.54,.22)))),12.);
            vec3 c=base*vec3(1.,.90,.75)*(.51+.84*key+.11*n.y);
            if(kind>.5 && kind<1.5){
              float band=smoothstep(.02,.18,r.y)-smoothstep(.48,.63,r.y);
              c=base*(.14+.24*key+.66*band+rim*.36)+vec3(1.,.92,.8)*glow*.94;
            }else{
              if(kind>1.5){
                float grain=sin(local.x*1550.)*sin((local.y+local.z)*1490.);
                c*=1.+grain*.07*(1.-smoothstep(.0008,.003,length(fwidth(local))));
              }
              c+=vec3(1.,.88,.75)*(.048*rim+.075*glow);
            }
            gl_FragColor=vec4(c,1.);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
            #include <fog_fragment>
          }`
      });
      const mesh=new T.InstancedMesh(geo,mat,121);
      mesh.name='Перевёрнутые кресла';mesh.frustumCulled=false;mesh.count=0;scene.add(mesh);batches.push(mesh);
      materials.chairShadow=art(T,192,192,(g,w,h)=>{
        g.translate(w/2,h/2);g.scale(w/1.35,h/1.35);
        function shade(x,z,r,alpha){
          const fade=g.createRadialGradient(x,z,0,x,z,r);
          fade.addColorStop(0,'rgba(30,18,14,'+alpha+')');fade.addColorStop(1,'rgba(30,18,14,0)');
          g.fillStyle=fade;g.fillRect(x-r,z-r,r*2,r*2);
        }
        shade(0,0,.62,.47);
        for(const [x,z] of contacts){shade(-x,-z,.123,.36);shade(-x,-z,.051,.83)}
      });
      const shadow=batch(flat,121,materials.chairShadow,false,true);
      return (x,z,a)=>{
        if(hypot(x-cx(previous),z-cz(previous))>19)return;
        obj.position.set(x,H,z);obj.rotation.set(0,a,PI,'YXZ');obj.scale.setScalar(1.055);obj.updateMatrix();
        mesh.setMatrixAt(mesh.count++,obj.matrix);
        shadow(x,H-.003,z,1.424,1.424,1,0xffffff,a,PI/2);
      };
    })();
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
        if(abs(x)<gallery.span&&z<gallery.near&&z>gallery.far)continue;
        const marker=map.distance[id],zone=floor(marker/24)%4,lit=random()>.11||marker<2||abs(x)<1&&z<=0&&z>-24;
        const tint=zone===1?0xead8bd:zone===2?0xf8c282:zone===3?0xffde91:0xffe6bf;
        const rug=zone===1?0x90888c:zone===2?0xba855c:zone===3?0xbe995d:0x927966;
        ground(x,0,z,size+.003,size+.003,1,lit?rug:0x715946,0,-PI/2);
        ceiling(x,H,z,size+.003,size+.003,1,lit?0xefe2cd:0x89735d,0,PI/2);
        const dir=random()>.5?0:PI/2;
        if(id===start-2*N)glare(x,.009,z-half+.18,6.8,5.24,1,0xa9d7fe,0,-PI/2);
        if((id%6===1||id===start-N)&&hypot(x-cx(previous),z-cz(previous))<16){
          box(x-1.687,H-.022,z+.34,.637,.048,.637,0x2a211e);
          for(let k=0;k<11;k++)box(x-1.686,H-.057,z+.08+.051*k,.565,.019,.018,0xf0dfbb,0,.22);
          for(const s of [-1,1])box(x-1.687+s*.306,H-.052,z+.34,.042,.018,.634,0xbfb39c);
        }
        for(const s of [-1,1]){
          box(x+s*.337*cos(dir),H-.076,z-s*.337*sin(dir),.027,.049,1.523,0x958667,dir);
          box(x+s*.76*sin(dir),H-.076,z+s*.76*cos(dir),.674,.049,.025,0x958667,dir);
        }
        box(x,H-.031,z,.72,.066,1.58,0xb6ac9c,dir);
        basic(x,H-.07,z,.645,.01,1.487,lit?0xfffaeb:0x746c66,dir);
        for(let j=-4;j<=4;j++)box(x+j*.15*sin(dir),H-.082,z+j*.15*cos(dir),.62,.02,.014,0xd1c4aa,dir);
        if(lit)glare(x,H-.094,z,1.72,2.94,1,0xfff1ce,dir,PI/2);
        if((id===start-N||random()<.047&&abs(x)+abs(z)>16)&&id!==start&&id!==map.exit)
          invertedChair(x+1.24,z+.21,id===start-N?-.82:random()*2*PI);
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
          if(abs(cx(opposite))<gallery.span&&cz(opposite)<gallery.near&&cz(opposite)>gallery.far)continue;
          if(d===1&&id===start-N-1)furniture(xx,zz,a,random,0);
          else if(d===1&&id===start-2*N)furniture(xx,zz,a,random,1);
          else if(abs(xx)+abs(zz)>16&&random()<.128)furniture(xx,zz,a,random,floor(2*random()));
          else if(random()<.18){
            const u=xx-.117*dx[d],v=zz-.117*dz[d];
            box(u,.342,v,.217,.132,.029,0xdfd4b8,a);
            for(const sign of [-1,1]){
              const px=u+cos(a)*sign*.05-.015*dx[d],pz=v-sin(a)*sign*.05-.015*dz[d];
              rod(px,.342,pz,.042,.013,.042,0xa6987e,a,PI/2);
              for(const offset of [-.011,.011])rod(px+offset*cos(a)-.008*dx[d],.342,pz-offset*sin(a)-.008*dz[d],.005,.009,.005,coal,a,PI/2);
            }
          }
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
    function thread(i,on,p){
      route.count=0;
      if(!on)return;
      const aim=gallery.turn(p);
      if(aim){
        if(!gallery.steps(p.x,p.z)){
          const len=hypot(aim.x-p.x,aim.z-p.z);
          obj.position.set((p.x+aim.x)*.5,.015,(p.z+aim.z)*.5);
          obj.rotation.set(0,atan2(aim.x-p.x,aim.z-p.z),0);obj.scale.set(.038,.008,len);obj.updateMatrix();
          route.setMatrixAt(route.count++,obj.matrix);
        }
        route.instanceMatrix.needsUpdate=true;
        return;
      }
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
    function midnight(){
      const g=materials.crt.image.getContext('2d');
      g.fillStyle='#0c1525';g.fillRect(0,0,420,310);
      g.textAlign='center';g.fillStyle='#ffd994';g.shadowColor='#fb922b';g.shadowBlur=16;
      g.font='bold 112px Consolas, monospace';g.fillText('00:00',210,172);
      g.font='bold 30px Consolas, monospace';g.fillText('С НОВЫМ ГОДОМ',210,235);
      g.shadowBlur=0;g.fillStyle='#08132347';
      for(let y=0;y<310;y+=4)g.fillRect(0,y,420,1.4);
      materials.crt.needsUpdate=true;
    }
    return {scene,camera,build,thread,dispose,door,midnight};
  }
  function hum(sound){
    const enabled=()=>typeof sound==='function'?sound():sound;
    let ac,bus,air,send,noise,wet=0,mix=-1,dropAt=0;
    function unlock(){
      if(!enabled()||!window.AudioContext)return;
      if(ac){if(ac.state==='suspended')ac.resume().catch(()=>{});return}
      try{
        ac=new AudioContext();
        bus=ac.createGain();bus.connect(ac.destination);
        air=ac.createGain();air.gain.value=0;air.connect(bus);
        for(const hz of [99.87,100.16,200.3]){
          const tone=ac.createOscillator();tone.frequency.value=hz;
          tone.connect(air);tone.start();
        }
        // One stereo impulse for the tiled hall. Short reflections precede the diffuse tail.
        const rate=ac.sampleRate,ir=ac.createBuffer(2,Math.floor(rate*1.6),rate);
        for(let c=0;c<2;c++){
          const a=ir.getChannelData(c);
          for(let i=0;i<a.length;i++){
            const t=i/rate;
            if(t>.06)a[i]=(Math.random()-.5)*Math.exp(-4.3*t);
          }
          for(const t of [.032,.054,.083])a[Math.floor(rate*(t+.006*c))]=4;
        }
        const room=ac.createConvolver();room.buffer=ir;
        send=ac.createGain();send.gain.value=0;bus.connect(send).connect(room).connect(ac.destination);
        noise=ac.createBuffer(1,Math.floor(rate*.46),rate);
        const a=noise.getChannelData(0);
        for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
        water(wet);
      }catch{dispose()}
    }
    function strike(src,hz,end,volume,span,delay=0){
      const t=ac.currentTime+delay,level=ac.createGain();
      level.gain.setValueAtTime(0,t);
      level.gain.linearRampToValueAtTime(volume,t+.008);
      level.gain.exponentialRampToValueAtTime(.00001,t+span);
      if(hz){
        src.frequency.value=hz;src.frequency.exponentialRampToValueAtTime(end,t+span*.43);
        src.connect(level);
      }else{
        const filter=ac.createBiquadFilter();filter.type='bandpass';filter.frequency.value=end;
        src.buffer=noise;src.connect(filter).connect(level);
      }
      level.connect(bus);src.start(t);src.stop(t+span);
    }
    function water(amount){
      wet=amount;
      if(!ac)return;
      if(!enabled()){dispose();return}
      const now=ac.currentTime;
      if(Math.abs(mix-wet)>.01||mix!==wet&&(wet===0||wet===1)){
        air.gain.setTargetAtTime(.008*(1-.88*wet),now,.16);
        send.gain.setTargetAtTime(1.45*wet,now,.16);
        if(mix<.5&&wet>=.5)dropAt=now+1.6;
        mix=wet;
      }
      if(wet>.5&&now>=dropAt){
        const hz=720+Math.random()*620;
        strike(ac.createOscillator(),hz,1.8*hz,.021,.12);
        dropAt=now+3+Math.random()*6;
      }
    }
    function foot(){
      if(ac?.state!=='running')return;
      strike(ac.createOscillator(),129,51,.043-.021*wet,.15);
      strike(ac.createBufferSource(),0,430+wet*(840+Math.random()*730),.058+.094*wet,.18+.21*wet);
      if(wet>.23)strike(ac.createOscillator(),276+Math.random()*180,812,.018*wet,.09,.062);
    }
    function chime(index){
      if(ac?.state!=='running')return;
      const hz=[293.66,440,587.33][index];
      strike(ac.createOscillator(),hz,hz,.037,1.9);
      strike(ac.createOscillator(),2.01*hz,2*hz,.014,.85);
    }
    function dispose(){ac?.close().catch(()=>{});ac=null;mix=-1}
    return {unlock,water,foot,chime,hide:()=>ac?.suspend().catch(()=>{}),show:()=>ac?.resume().catch(()=>{}),dispose};
  }
  function open({done,reduce=false,sound}){
    if(document.getElementById('liminal'))return;
    gallery=window.iskraBaths;
    const T=window.iskraInteriorKit.T;
    const seed=Math.floor(Math.random()*4294967296),map=maze(seed);
    const touch=!!navigator.maxTouchPoints||matchMedia('(pointer:coarse)').matches;
    const view=environment(T,map,seed),{scene,camera}=view;
    const baths=gallery.open(T,scene,camera,reduce,touch);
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
#liminal[data-zone=water]:before{background:radial-gradient(ellipse at 50% 46%,transparent 42%,#04123020 83%,#02162e53),
  linear-gradient(#0717316e,transparent 23%,transparent 81%,#02173374)}
#liminal header,#liminal footer{position:absolute;left:var(--edge);right:var(--edge);display:flex;align-items:center;
  justify-content:space-between;pointer-events:none;gap:14px}
#liminal header{top:var(--top)}
#liminal footer{bottom:var(--foot);align-items:end}
#liminal p{font:inherit;margin:0;text-wrap:balance;max-width:37em}
#liminal button{pointer-events:auto;border:0;padding:0;background:none;color:white;margin:0;font:inherit;min-height:44px;
  min-width:44px;text-shadow:inherit;cursor:pointer;box-shadow:none;border-radius:0;touch-action:none}
#liminal button:focus-visible{outline:2px solid #fff9da;outline-offset:3px}
#liminal button:hover{color:#ffdc94;filter:none}
#liminal .lAbort{white-space:nowrap;margin-left:auto}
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
    const audio=hum(sound),held=new Set(),p={x:0,z:location.hash==='#poolrooms'?-15.7:0};
    let chapter=false,returned=!!window.iskraLife?.found('aftertime');
    if(returned)view.midnight();
    let frame,last=0,age=0,travel=0,closed=false,escaped=false,fade=0,where=-1,show=false;
    let yaw=0,pitch=gallery.depthZone(p)?.113:0,look=null,stick=null,ax=0,ay=0,aligning=false,pace=0;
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
      closed=true;events.abort();cancelAnimationFrame(frame);audio.dispose();baths.dispose();view.dispose();
      renderer.dispose();renderer.forceContextLoss();root.close();root.remove();done(escaped);
    }
    function destination(){
      const turn=gallery.turn(p);
      if(turn)return atan2(turn.x-p.x,p.z-turn.z);
      if(where===map.exit)return atan2(cx(where)+dx[map.wall]*half-p.x,p.z-cz(where)-dz[map.wall]*half);
      const d=map.next[where],j=where+step[d];
      return atan2(cx(j)-p.x,p.z-cz(j));
    }
    function update(){
      const exit=where===map.exit;
      root.dataset.zone=gallery.depthZone(p)?'water':'office';
      root.dataset.phase=exit?'exit':'walk';
      path.setAttribute('aria-pressed',String(show));
      path.textContent=(show?'Скрыть путь':'Показать путь')+(touch?'':' · F');
      leave.hidden=!exit;path.hidden=exit;turn.hidden=guide.hidden=!show||exit;
      view.thread(where,show,p);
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
    const atClock=()=>hypot(p.x+2.35,p.z+5.085)<2.78;
    async function readClock(){
      chapter=true;reset();audio.hide();cancelAnimationFrame(frame);
      leave.hidden=true;tip.hidden=false;tip.textContent='Подключение к ночной смене…';
      function resume(won,privateLine,error){
        if(closed)return;
        if(won){
          returned=true;view.midnight();window.iskraMilestone?.('aftertime');
          yaw=atan2(-2.35-p.x,p.z+5.085);pitch=-.095;
        }
        chapter=false;reset();fit();
        if(!document.hidden)audio.show();
        tip.hidden=false;
        tip.textContent=error?'Связь прервалась. Попробуй ещё раз.':!won?'Найди освещённую дверь.':
          privateLine?'«Спасибо, что остался на линии». Теперь на часах полночь.':'«Слышно на всех этажах!» Теперь на часах полночь.';
        age=0;
        frame=requestAnimationFrame(loop);
      }
      try{
        await window.iskraFloors.load(window.iskraFloorFiles.aftertime);
        if(closed)return;
        window.iskraAftertime.open({shared:renderer,sound,reduce,done:resume});
      }catch(e){console.warn('23:59',e);resume(false,false,true)}
    }
    function exit(){
      if(escaped||chapter)return;
      if(atClock())return readClock();
      if(gallery.landing(p)){
        // The stair at the far end of this doorway is on the ceiling.
        reset();p.x=7.21;p.z=-33.3;yaw=0;pitch=.47;place();
        audio.chime(1);baths.ripple(p);
        if(!reduce)root.style.setProperty('--fade',1);
        return;
      }
      if(where!==map.exit)return;
      escaped=true;root.dataset.phase='opening';leave.hidden=true;abort.hidden=true;
      reset();if(reduce)close();
    }
    function place(){
      const id=cell(p.x,p.z);
      if(where!==id){
        where=id;view.build(id);update();
        if(id===map.exit){
          // Do not turn a held strafe into a step back out of the doorway.
          reset();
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
      if(root.style.getPropertyValue('--fade')){
        const alpha=Number(root.style.getPropertyValue('--fade'))-dt*1.52;
        if(alpha<=0)root.style.removeProperty('--fade');else root.style.setProperty('--fade',alpha);
      }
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
      baths.update(p,age,dt,audio);
      if(floor(travel/1.49)>oldStep){
        audio.foot();
        if(baths.depth(p)>0&&!gallery.steps(p.x,p.z))baths.ripple(p);
      }
      place();
      const sway=reduce?0:pace;
      const height=gallery.steps(p.x,p.z);
      const above=height+.41*min(1,height/.33);
      camera.position.set(p.x,1.42+above-.41*baths.depth(p)+.024*sway*sin(travel*4.2),p.z);
      const landing=gallery.landing(p);
      const monitor=atClock();
      leave.hidden=!landing&&!monitor&&where!==map.exit;
      if(!leave.hidden){
        const left=sin(atan2(-2.35-p.x,p.z+5.085)-yaw);
        const arrow=!monitor||abs(left)<.45?'':left<0?'← ':'→ ';
        const label=arrow+(monitor?(returned?'Повторить · 23:59':'Монитор · 23:59'):landing?'Шагнуть в свет':'Выйти')+(touch?'':' · E');
        if(leave.textContent!==label)leave.textContent=label;
      }
      camera.rotation.set(pitch,-yaw,sway*.009*sin(travel*2.1),'YXZ');
      if(show&&where!==map.exit){
        if(gallery.depthZone(p))view.thread(where,true,p);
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
      renderer.setSize(w,h,false);baths.fit(w,h);camera.aspect=w/h;
      camera.fov=clamp(74+19*(1-camera.aspect),65,87);
      camera.updateProjectionMatrix();
    }
    function loop(now){
      const dt=last?min(.085,(now-last)/1000):0;last=now;
      if(!document.hidden)advance(dt);
      if(closed||chapter)return;
      baths.render(renderer);
      renderer.render(scene,camera);
      frame=requestAnimationFrame(loop);
    }
    on(window,'keydown',e=>{
      if(chapter||e.altKey||e.ctrlKey||e.metaKey||e.code==='Tab')return;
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
    on(window,'keyup',e=>{if(chapter)return;e.stopImmediatePropagation();held.delete(e.code)});
    on(window,'blur',e=>{if(e.target===window)reset()});
    on(document,'visibilitychange',()=>{if(chapter)return;reset();if(document.hidden)audio.hide();else audio.show()});
    on(window,'resize',()=>{if(!chapter)fit()});
    on(root,'cancel',e=>{e.preventDefault();close()});
    on(root,'pointerdown',audio.unlock);
    on(abort,'click',close);on(path,'click',toggle);on(turn,'click',orient);on(leave,'click',exit);
    on(canvas,'pointerdown',e=>{
      if(chapter||look||escaped)return;
      canvas.setPointerCapture(e.pointerId);look={id:e.pointerId,x:e.clientX,y:e.clientY};aligning=false;
    });
    on(canvas,'pointermove',e=>{
      if(chapter||e.pointerId!==look?.id)return;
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
    if(location.hash==='#poolrooms')tip.textContent='За водой снова коридоры. Найди освещённую дверь.';
    root.prepend(canvas);document.body.append(root);root.showModal();root.focus({preventScroll:true});
    fit();place();frame=requestAnimationFrame(loop);
  }
  return {open};
})();
