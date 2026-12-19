/* Winter extension. All fixed pieces are submitted to floor-view's material batches. */
window.iskraWing=function(a,floor){
  const {T,scene,box,rounded,shadow,cyl,ball,sky,polish,plane,sign}=a;
  const {PI,sin,cos,hypot}=Math,tau=2*PI,pay=floor===5;
  const dark=0x232739,frame=0x313344,oak=pay?0xb87a4f:0xcb996d,cream=0xffedd5;
  const accent=pay?0xffbe27:0x9472cd,sofa=pay?0x41496b:0xae5d4d,ink=0x1e1b31;
  const red=0xcc4148,bronze=0xb47c48,navy=0x30355d,blush=0xeab6a8;
  const light=color=>new T.MeshBasicMaterial({color});
  const glow=light(0xffe6a8),tube=light(pay?0xffd362:0xfff1de),white=light(0xfff6e5);
  let seed=2988;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function bitmap(w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    return c.getContext('2d');
  }
  function bead(x,y,z,r,color){return ball(x,y,z,r,r,r,color)}
  function link(x,y,z,u,v,w,r,color){
    const dx=u-x,dy=v-y,dz=w-z;
    const o=cyl((x+u)/2,(y+v)/2,(z+w)/2,r,r,hypot(dx,dy,dz),color,8);
    o.rotation.set(Math.atan2(hypot(dx,dz),dy),Math.atan2(dx,dz),0,'YXZ');
    return o;
  }
  function star(x,y,z,r,c){
    for(let i=0;i<5;i++){
      const b=tau*i/5;
      const arm=cyl(x+.46*r*sin(b),y+.46*r*cos(b),z,.002,r*.33,r,c,5);
      arm.rotation.z=-b;
    }
  }
  // An ash parquet in the studio and a brass-jointed terrazzo in the payment lab.
  const g=bitmap(1536,960);
  if(pay){
    g.fillStyle='#8c8890';g.fillRect(0,0,1536,960);
    for(let i=0;i<39000;i++){
      g.fillStyle=['#57516166','#e4dfd04f','#d3c7b155','#2225383d'][i%4];
      g.beginPath();g.ellipse(random()*1536,random()*960,.7+random()*2,.6+random(),random()*PI,0,tau);g.fill();
    }
    g.fillStyle='#dcb272';
    for(let x=0;x<1536;x+=192)g.fillRect(x,0,1.3,960);
    for(let y=0;y<960;y+=192)g.fillRect(0,y,1536,1.3);
  }else{
    for(let y=0;y<960;y+=24)for(let x=(y%48?-93:0);x<1536;x+=186){
      g.fillStyle='hsl('+(26+random()*5)+' 32% '+(45+random()*10)+'%)';g.fillRect(x,y,186,24);
      g.fillStyle='#4b33382f';g.fillRect(x,y,186,1);g.fillRect(x,y,1,24);
      for(let j=0;j<20;j++){
        g.fillStyle=j%2?'#ffffff11':'#4a1f2c19';
        g.fillRect(x+random()*85,y+random()*23,random()*94,.6+random());
      }
    }
  }
  const map=new T.CanvasTexture(g.canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=6;
  const ground=box(0,-.071,-14.095,16,.14,10.21,new T.MeshStandardMaterial({map,roughness:.7}));
  const glass=sky(0,1.97,-19.19,16,3.55);
  polish(ground,glass,.22);
  box(0,3.96,-14.095,16,.12,10.21,pay?0xd9d9e3:0xf0dfcd);
  for(const s of [-1,1]){
    sky(s*7.996,1.96,-14.1,10.2,3.58,-s*PI/2);
    for(const [y,h] of [[.14,.28],[3.77,.26]]){
      box(7.96*s,y,-14.1,.12,h,10.2,frame);
      box(4*s,y,-19.15,8,h,.12,frame);
    }
    for(let k=0;k<=5;k++)box(7.93*s,1.95,-9-k*2.02,.094,3.9,.088,frame);
    box(7.91*s,2.95,-14.1,.095,.044,10.2,frame);
    // Warm veneer and metal fins frame the two machines without covering the corner glazing.
    box(s*7.89,1.92,-13.44,.14,3.83,2.64,dark);
    for(let i=-9;i<=9;i++)box(s*7.78,1.93,-13.44+i*.136,.11,3.82,.095,pay?frame:oak);
    for(const sign of [-1,1])box(s*7.73,1.92,-13.44+sign*1.29,.035,3.77,.038,tube);
    box(s*7.8,.29,-17.36,.33,.06,3.35,oak);
  }
  for(let i=-4;i<=4;i++)box(i*1.98,1.94,-19.12,.083,3.88,.12,frame);
  box(0,2.96,-19.12,15.92,.048,.12,frame);
  box(0,.29,-19.01,15.84,.067,.37,oak);
  for(let j=0;j<4;j++){
    const z=-10.21-2.6*j;
    box(0,3.86,z,15.94,.07,.29,dark);
    for(const s of [-1,1])box(3.82*s,3.818,z,7.36,.023,.084,white);
  }
  if(!pay)for(let k=-13;k<=13;k++)box(k*.53,3.74,-11.28,.092,.146,4.38,oak);
  // Several shallow catenaries, with light cords well above the playing area.
  for(let j=0;j<4;j++){
    const x=-7.8+j*3.9;
    let lastY=3.46;
    for(let i=1;i<=16;i++){
      const t=i/16,y=3.46-1.49*t*(1-t),u=x+t*3.9;
      link(u-3.9/16,lastY,-18.68,u,y,-18.68,.008,bronze);
      bead(u,y-.023,-18.68,i%4?.032:.041,i%4?glow:white);
      if(i%8===4){
        const h=i===4?.31:.51;
        link(u,y,-18.68,u,y-h,-18.68,.006,bronze);
        star(u,y-h-.087,-18.68,.12,glow);
      }
      lastY=y;
    }
  }
  // Two banks of desks. The broad aisle in front doubles as the approach to the lift.
  const screen=new T.MeshBasicMaterial({color:pay?0x302d46:0x3e3a65});
  function workstation(x,j){
    const z=-9.66;
    box(x,.746,z,1.53,.072,.77,oak);
    for(const s of [-1,1]){
      box(x+.684*s,.355,z,.052,.71,.56,frame);
      box(x+.684*s,.034,z,.08,.048,.68,dark);
    }
    box(x,.61,z+.25,1.34,.19,.04,frame);
    const mx=x+.16;
    box(mx,.92,z+.05,.052,.26,.055,frame);
    box(mx,.79,z+.05,.31,.024,.15,dark);
    rounded(mx,1.15,z+.13,.675,.408,.043,dark,.02);
    box(mx,1.15,z+.104,.646,.36,.01,screen);
    box(mx,1.298,z+.096,.613,.023,.005,accent);
    for(let k=0;k<7;k++){
      const height=.042+random()*.114;
      box(mx-.081+.053*k,1.035+height/2,z+.096,.034,height,.006,k%3===0?accent:white);
    }
    for(let k=0;k<5;k++)box(mx-.208,1.251-k*.044,z+.096,k%2?.124:.082,.012,.006,k%2?accent:white);
    box(mx,.797,z-.17,.396,.023,.14,frame);
    for(let k=0;k<4;k++)box(mx,.812,z-.215+k*.03,.35,.006,.007,0x93929a);
    ball(mx-.32,.806,z-.18,.039,.022,.063,cream);
    for(let k=0;k<3;k++)box(x-.51,.795+.028*k,z+.084,.255,.027,.175,[red,navy,cream][k],.08*k);
    cyl(x+.543,.856,z-.094,.053,.044,.148,j%2?accent:cream);
    cyl(x+.543,.932,z-.094,.045,.045,.003,0x553532);
    const cz=-10.68;
    shadow(x,0,cz,.47,.47);
    cyl(x,.25,cz,.042,.042,.36,frame);
    for(let k=0;k<5;k++){
      const t=k*tau/5;
      link(x,.11,cz,x+sin(t)*.31,.064,cz+cos(t)*.31,.018,dark);
      bead(x+sin(t)*.31,.049,cz+cos(t)*.31,.047,dark);
    }
    rounded(x,.477,cz,.59,.109,.56,j%2?sofa:navy,.054);
    rounded(x,.862,cz-.23,.57,.642,.127,dark,.061).rotation.x=-.13;
    for(const s of [-1,1]){
      box(x+s*.311,.61,cz-.01,.036,.261,.053,frame);
      box(x+s*.311,.726,cz-.01,.063,.041,.271,dark);
    }
    if(j%2===0){
      const u=x-.63;
      link(u,.78,z-.08,u,1.2,z-.08,.016,bronze);
      link(u,1.2,z-.08,u+.165,1.34,z-.18,.016,bronze);
      cyl(u+.165,1.305,z-.18,.059,.109,.092,dark);
      cyl(u+.165,1.256,z-.18,.097,.097,.008,glow);
    }
  }
  [-6.91,-5.34,-3.77,-2.20,6.45].forEach(workstation);
  for(const x of [-6.91,-5.34,-3.77,-2.2,6.45]){
    box(x,1.764,-9.207,1.54,.064,.30,oak);
    box(x,1.722,-9.312,1.49,.018,.02,tube);
    for(let i=0;i<6;i++){
      const height=.20+random()*.118;
      box(x-.625+i*.072,1.797+height/2,-9.226,.064,height,.19,[navy,cream,sofa,cream,accent,navy][i]);
      box(x-.625+i*.072,1.866,-9.324,.046,.023,.005,bronze);
    }
    box(x+.368,1.955,-9.16,.464,.32,.052,oak);
    box(x+.368,1.955,-9.194,.426,.283,.02,cream);
    ball(x+.301,1.97,-9.213,.097,.097,.006,accent);
    box(x+.46,1.929,-9.214,.132,.131,.009,sofa,.02).rotation.z=.62;
  }
  function parcel(x,y,z,color,band){
    box(x,y+.13,z,.328,.26,.296,color);
    box(x,y+.246,z,.343,.066,.31,color);
    box(x,y+.143,z,.048,.289,.315,band);
    box(x,y+.143,z,.345,.289,.044,band);
    for(const s of [-1,1])ball(x+s*.043,y+.302,z,.058,.024,.024,band).rotation.z=s*.48;
  }
  function pine(x,z){
    shadow(x,0,z,1.02,.86);
    cyl(x,.171,z,.32,.26,.342,bronze);
    cyl(x,.36,z,.11,.11,.26,oak);
    for(let layer=0;layer<5;layer++){
      const r=.68-layer*.094,h=.83-layer*.036,y=.39+layer*.342;
      cyl(x,y+h/2,z,0,r,h,pay?0x354568:0x42536d,18);
      cyl(x,y+.05+h*.47,z,.001,r*.961,h*.94,pay?0xd9e4ee:0xe6e1d9,18);
      for(let i=0;i<13;i++){
        const t=tau*(i/13+layer*.083),lift=(i%2?.077:.162);
        const radial=r*(1-lift/h)+.024;
        bead(x+radial*cos(t),y+lift,z+radial*sin(t),i%2?.054:.026,i%2?i%3?accent:red:glow);
      }
    }
    star(x,2.452,z,.183,glow);
    parcel(x-.29,0,z+.483,accent,cream);parcel(x+.16,0,z+.62,red,cream);
  }
  for(const s of [-1,1]){
    const x=s*5.08,z=-18.11;
    pine(3.04*s,-17.92);
    box(x,.006,-17.42,3.64,.01,2.74,pay?0x434463:0x9a7361);
    shadow(x,.012,z,1.84,.82);
    box(x,.19,z,2.6,.234,.79,dark);
    rounded(x,.625,z-.345,2.75,.75,.286,sofa,.121);
    for(let k=-1;k<=1;k++)rounded(x+.779*k,.394,z+.086,.756,.266,.695,sofa,.085);
    for(const side of [-1,1]){
      rounded(x+1.27*side,.486,z,.274,.51,.934,sofa,.1);
      const cushion=rounded(x+side*.891,.748,z-.065,.426,.42,.196,(s*side>0)?cream:accent,.09);
      cushion.rotation.set(-.32,0,-.21*side);
    }
    shadow(x,.013,-16.76,.91,.67);
    cyl(x,.237,-16.76,.18,.26,.46,frame);
    cyl(x,.474,-16.76,.52,.52,.055,oak,32);
    box(x-.17,.519,-16.73,.26,.038,.29,navy,.16);
    box(x-.17,.544,-16.73,.251,.015,.27,cream,.21);
    for(const side of [-1,1])cyl(x+.15,.589,-16.74+side*.146,.066,.05,.172,side===1?cream:accent);
    const lx=s*7.11;
    cyl(lx,.047,z,.242,.252,.069,dark);
    cyl(lx,.971,z,.026,.026,1.923,bronze);
    cyl(lx,1.828,z,.245,.37,.467,glow,32);
    cyl(lx,1.587,z,.37,.37,.022,bronze,32);
    cyl(lx,2.063,z,.254,.254,.02,bronze,32);
  }
  // A sculpted fox courier in the design studio, a polar parcel runner upstairs.
  const z=-16.85;
  shadow(0,0,z,1.34,1.19);
  cyl(0,.068,z,.918,.94,.13,frame,56);
  cyl(0,.134,z,.902,.904,.026,tube,56);
  cyl(0,.158,z,.893,.903,.029,cream,56);
  const fur=pay?0xfff6e2:0xec6a27,scarf=pay?0xffbb1d:0x6844ad;
  const snow=0xffead1,coffee=0x432236;
  shadow(0,.174,z,.66,.5);
  for(const s of [-1,1]){
    const foot=ball(s*.197,.302,z+.084,.185,.126,.23,pay?0xe9dbcf:coffee);
    foot.rotation.y=.27*s;
    ball(.19*s,.414,z,.144,.186,.155,fur);
  }
  ball(0,.741,z,.421,.472,.337,pay?navy:fur);
  ball(0,.742,z+.167,.274,.332,.213,pay?0x465591:snow);
  if(!pay){
    // Sweep a series of elliptical sections along the raised brush.
    const points=[[.12,.49,.108],[.37,.439,.163],[.56,.471,.205],[.67,.556,.188],
      [.718,.67,.149],[.736,.764,.127],[.784,.859,.094],[.842,.928,.043],[.889,.951,.003]];
    function brush(start,end,color){
      const pos=[],tri=[],n=18;
      for(let j=start;j<=end;j++){
        const [x,y,r]=points[j],a=points[Math.max(0,j-1)],b=points[Math.min(points.length-1,j+1)];
        const t=Math.atan2(b[1]-a[1],b[0]-a[0]);
        for(let i=0;i<n;i++){
          const h=tau*i/n,q=r*cos(h),k=(j-start)*n+i,l=(j-start)*n+(i+1)%n;
          pos.push(x-q*sin(t),y+q*cos(t),z-.154+r*sin(h));
          if(j!==start)tri.push(k-n,l-n,l,l,k,k-n);
        }
      }
      const geo=new T.BufferGeometry();
      geo.setIndex(tri);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.computeVertexNormals();
      scene.add(new T.Mesh(geo,new T.MeshLambertMaterial({color})));
    }
    brush(0,5,fur);brush(5,8,cream);
    parcel(0,.561,z+.426,0xa389da,cream);
    for(const s of [-1,1]){
      ball(.336*s,.769,z+.184,.121,.211,.119,fur).rotation.z=s*.62;
      ball(.214*s,.695,z+.362,.106,.114,.117,coffee);
    }
  }else{
    // Padded jacket, cross-body parcel strap and a raised mitten.
    link(-.219,.956,z+.276,.011,.805,z+.392,.037,0x7d463a);
    link(.011,.805,z+.392,.236,.672,z+.337,.037,0x7d463a);
    box(.009,.801,z+.428,.074,.066,.007,bronze).rotation.z=-.57;
    rounded(.303,.558,z+.304,.35,.30,.182,accent,.056);
    box(.303,.593,z+.397,.327,.023,.014,cream);
    ball(.385,.746,z+.116,.147,.245,.14,navy).rotation.z=.28;
    ball(.428,.598,z+.243,.12,.124,.139,fur);
    ball(-.463,.859,z,.147,.277,.146,navy).rotation.z=.925;
    ball(-.636,1.07,z+.075,.141,.201,.106,fur).rotation.z=.25;
    ball(-.636,1.062,z+.173,.074,.071,.021,blush);
    for(let i=-1;i<=1;i++)ball(-.653+i*.058,1.164-.011*i*i,z+.157,.023,.03,.021,blush);
  }
  ball(0,1.014,z,.417,.128,.371,scarf);
  ball(0,.965,z,.388,.093,.355,scarf);
  rounded(-.228,.862,z+.323,.122,.278,.066,scarf,.028,-.22).rotation.z=-.42;
  const face=pay?0xfff4e3:fur;
  ball(0,1.336,z,.498,.409,.402,face);
  for(const s of [-1,1]){
    if(pay){
      ball(.348*s,1.61,z-.04,.155,.158,.099,fur);
      ball(.35*s,1.616,z+.025,.096,.102,.056,blush);
      ball(.474*s,1.342,z,.086,.173,.15,navy);
      ball(.502*s,1.341,z,.073,.133,.125,accent);
    }else{
      cyl(.32*s,1.676,z-.04,.019,.182,.443,fur,16).rotation.z=-s*.29;
      cyl(.321*s,1.689,z+.041,.012,.111,.285,coffee,16).rotation.z=-s*.29;
      ball(.246*s,1.221,z+.135,.254,.177,.263,snow).rotation.z=.42*s;
    }
    const ex=.191*s;
    ball(ex,1.349,z+.363,.055,.074,.035,ink).rotation.y=.34*s;
    bead(ex-.016,1.377,z+.395,.015,white);
    ball(.278*s,1.251,z+.355,.058,.024,.016,blush).rotation.y=s*.48;
    ball(.198*s,1.458,z+.339,.051,.019,.018,pay?0xad7359:cream).rotation.z=-s*.19;
  }
  ball(0,1.227,z+.349,.181,.126,.126,pay?0xe2c3a7:snow);
  ball(0,1.276,z+.466,.072,.054,.045,ink);
  for(const s of [-1,1])link(0,1.195,z+.473,s*.047,1.216,z+.464,.009,coffee);
  if(pay){
    // Headphone band and accent seam.
    for(let n=0;n<16;n++){
      const u=n*PI/16,v=(n+1)*PI/16;
      link(.489*cos(u),1.37+.419*sin(u),z,.489*cos(v),1.37+.419*sin(v),z,.042,navy);
    }
  }
  // The kiosk faces across the room. One emissive surface contains the whole attract screen.
  const x=-6.94,az=-13.44;
  shadow(x,0,az,.89,.76);
  rounded(x,.502,az,.83,.97,.94,dark,.061);
  box(x,.086,az,.883,.14,.983,frame);
  rounded(x-.076,1.379,az,.658,.862,.953,ink,.047);
  for(const s of [-1,1]){
    const side=az+.488*s;
    box(x-.074,1.382,side,.622,.895,.052,pay?accent:sofa);
    box(x,.545,side,.784,.833,.049,pay?accent:sofa);
    box(x+.297,1.39,side,.034,.858,.037,tube);
    box(x+.399,.528,side,.019,.79,.035,tube);
  }
  box(x-.032,1.889,az,.81,.229,1.05,navy);
  box(x+.379,1.889,az,.021,.19,1.032,dark);
  sign(x+.392,1.889,az,1.01,.128,pay?'Платёж на ходу':'Разбор по долям','#fff4d2',null,PI/2);
  const art=bitmap(384,302);
  art.fillStyle=pay?'#181c3b':'#39195b';art.fillRect(0,0,384,302);
  for(let i=0;i<100;i++){
    art.fillStyle='#fffbdd7a';art.fillRect(random()*384,random()*302,2,2);
  }
  if(pay){
    art.lineCap='round';
    art.lineWidth=7;art.strokeStyle='#ffdb63';
    for(let i=0;i<3;i++){art.beginPath();art.arc(171,149,51+23*i,-.98,.98);art.stroke()}
    art.translate(134,149);art.rotate(-.29);
    art.fillStyle='#ffc72b';art.beginPath();art.roundRect(-41,-70,82,140,12);art.fill();
    art.fillStyle='#30214b';art.fillRect(-28,-53,56,94);
  }else{
    for(let i=0;i<4;i++){
      const angle=i*PI/2;
      art.lineWidth=37;art.strokeStyle=['#ffd396','#fb6884','#bf8eff','#84cfff'][i];
      art.beginPath();art.arc(192,148,72,angle+.04,angle+PI/2-.04);art.stroke();
    }
  }
  plane(x+.257,1.406,az,.833,.658,art.canvas,PI/2);
  rounded(x+.272,.993,az,.52,.117,1.034,frame,.04);
  cyl(x+.369,1.117,az+.269,.018,.018,.157,bronze);
  bead(x+.369,1.193,az+.269,.056,red);
  for(let j=0;j<3;j++)cyl(x+.364,1.067,az-.12-.122*j,.048,.048,.048,[accent,cream,red][j]);
  box(x+.42,.613,az,.035,.157,.21,frame);
  box(x+.439,.636,az,.01,.021,.137,tube);
};
