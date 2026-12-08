/* Hall, jantar e estar. Sistema local e marcenaria da revisão integrada de dezembro. */
function montarSocial(b) {
  const modelo = window.construirMarcenariaJantar(b.root, {portableSocial:true, tour:true});
  modelo.leftBackdrop.visible = false;
  const source = JSON.parse(document.getElementById('sala-asset').textContent);
  const sala = window.construirSalaLavabo({...modelo, scene:b.root, source, opening:()=>0});
  // O GLB da sala é uma vista de marcenaria com o topo aberto. No tour,
  // o lavabo recebe forro entre as paredes e na altura do painel medido.
  b.box('Forro do lavabo',-1.64,2.486,.85,1.36,.06,1.82,'ceiling');
  const grain = new THREE.TextureLoader().load(document.getElementById('wood-sample').textContent.trim());
  grain.encoding = THREE.sRGBEncoding;
  grain.wrapS = grain.wrapT = THREE.MirroredRepeatWrapping;
  modelo.wood.map = grain;
  modelo.wood.needsUpdate = true;

  function action(room, name, object, property, axis, closed, open) {
    object.userData.comodo = room;
    object.name = name;
    return b.action(name, object, property, axis, closed, open);
  }
  action('jantar','Corredor · porta de correr',modelo.leaf,'position','x',-.94,-.04);
  action('lavabo','Lavabo · porta pivotante',sala.swing,'rotation','y',0,sala.swingTurn);

  // Planta R02, p. 2. Móveis soltos e tecidos são aproximações para ambientação.
  const {group,mat,wood,round} = modelo;
  const chairFabric = mat(0xa99b86,{roughness:.95});
  const bronze = mat(0x514a3e,{roughness:.64,metalness:.24});
  function cushion(parent,x,y,z,w,h,d,r,material) {
    // Perfil arredondado no plano horizontal; chanfro curto suaviza a costura vertical.
    const path=new THREE.Shape();
    path.moveTo(r,0); path.lineTo(w-r,0); path.quadraticCurveTo(w,0,w,r);
    path.lineTo(w,d-r); path.quadraticCurveTo(w,d,w-r,d);
    path.lineTo(r,d); path.quadraticCurveTo(0,d,0,d-r);
    path.lineTo(0,r); path.quadraticCurveTo(0,0,r,0);
    const bevel=Math.min(.012,h*.18);
    const geo=new THREE.ExtrudeGeometry(path,{depth:h-2*bevel,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3,curveSegments:8});
    geo.rotateX(-Math.PI/2);
    const part=new THREE.Mesh(geo,material);
    part.position.set(x-w/2,y+bevel,z+d/2); parent.add(part);
    part.castShadow=part.receiveShadow=true; return part;
  }
  const coffeeTable=group(b.root,-3.75,0,3.30);
  const base=round(coffeeTable,0,.025,0,.132,.187,.318,bronze); base.scale.z=.78;
  const top=round(coffeeTable,0,.34,0,.43,.43,.024,wood); top.scale.z=.69;

  // Ambientação ilustrativa, fora das folgas dos apoios e do acesso à varanda.
  const rug=mat(0xbaac91,{roughness:.99});
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d'),tile=ctx.createImageData(256,256);
  let seed=631;
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const weave=9*Math.cos(Math.PI*x/2)+7*Math.cos(Math.PI*y/3.2)+12*Math.sin((x+y*.22)*Math.PI/6.4);
    const v=Math.min(255,Math.round(223+weave+18*(seed/4294967296-.5)));
    tile.data.set([v,v,v-3,255],(y*256+x)*4);
  }
  ctx.putImageData(tile,0,0);const rugTexture=new THREE.CanvasTexture(canvas);
  rugTexture.wrapS=rugTexture.wrapT=THREE.RepeatWrapping;rugTexture.repeat.set(9,5);
  rugTexture.encoding=THREE.sRGBEncoding;rugTexture.anisotropy=4;
  rug.map=rugTexture;rug.bumpMap=rugTexture;rug.bumpScale=.001;
  cushion(b.root,-3.75,.001,3.32,2.49,.011,1.59,.13,mat(0x9e8e73,{roughness:.98})).name='Tapete · debrum';
  const center=cushion(b.root,-3.75,.011,3.32,2.47,.006,1.57,.12,rug);
  center.name='Tapete · fibra natural';
  const book=group(coffeeTable,-.124,.366,-.026);book.rotation.y=-.19;
  const cover=mat(0x85806d,{roughness:.89});
  for(const y of [0,.028])modelo.box(book,-.106,y,-.071,.212,.003,.142,cover);
  modelo.box(book,-.103,.003,-.069,.204,.025,.138,mat(0xcabda8));
  function vessel(x,z,baseY,profile,color){
    const pts=profile.map(([r,h])=>new THREE.Vector2(r,h));
    const pot=modelo.shape(coffeeTable,new THREE.LatheGeometry(pts,40),mat(color,{roughness:.65}),x,baseY,z);
    pot.name='Cerâmica decorativa';return pot;
  }
  vessel(.109,-.039,.365,[[.001,0],[.042,0],[.063,.032],[.066,.068],[.050,.099],[.032,.115],[.031,.127],[.026,.128],[.026,.116],[.044,.10],[.050,.070],[.020,.023],[.001,.022]],0xd0b99b);
  vessel(.221,.041,.365,[[.001,0],[.031,0],[.055,.015],[.061,.032],[.057,.034],[.047,.021],[.001,.009]],0x916e54);

  const linen=mat(0xe2dacb,{roughness:.95,side:THREE.DoubleSide});
  linen.bumpMap=tourMaterials.fabric.bumpMap;linen.bumpScale=.00075;
  const curtainGeo=new THREE.PlaneGeometry(1,1,84,14),curtainPos=curtainGeo.attributes.position;
  for(let i=0;i<curtainPos.count;i++){
    const u=curtainPos.getX(i)+.5,v=curtainPos.getY(i)+.5;
    const phase=2*Math.PI*(7.5*u+.07*Math.sin(Math.PI*v)*Math.sin(8*u));
    const fold=(.034+.010*(1-v))*Math.cos(phase);
    curtainPos.setXYZ(i,-5.493+fold,.032+2.37*v+.010*(1-v)*Math.cos(phase),2.305+(.40-.064*v)*u);
  }
  curtainGeo.computeVertexNormals();
  const curtain=new THREE.Mesh(curtainGeo,linen);curtain.name='Cortina recolhida da sacada';
  curtain.castShadow=curtain.receiveShadow=true;b.root.add(curtain);

  const art=group(b.root,-3.75,1.70,5.289);
  modelo.box(art,-.76,-.295,.008,1.52,.59,.026,wood);
  modelo.box(art,-.749,-.284,-.001,1.498,.568,.013,mat(0xd9c9b3,{roughness:.96}));
  function relief(points,color,width){
    const curve=new THREE.CatmullRomCurve3(points.map(([x,y])=>new THREE.Vector3(x,y,-.001)));
    const line=modelo.shape(art,new THREE.TubeGeometry(curve,42,width,7,false),mat(color,{roughness:.90}),0,0,0);
    line.name='Relevo da composição abstrata';
  }
  for(let i=0;i<7;i++)relief([[-.642,-.186+i*.023],[-.44,.04+i*.019],[-.23,.119+i*.014],[.005,-.013+i*.016],[.15,-.14+i*.019]],0xb9aa92,.006);
  for(let i=0;i<5;i++)relief([[.16,.16-i*.02],[.28,.133-i*.021],[.41,-.003-i*.024],[.61,-.057-i*.025]],0xb5987e,.006);

  // Mesa de jantar encostada na ilha (pedido de 07/12, referência com tampo
  // colado na lateral da ilha). Tampo em Verde Guatemala a 75 cm, apoiado na
  // meia parede da ilha e num pé painel na ponta livre. A ilha ocupa z 1,30–3,00;
  // a borda do tampo dela fica em x 2,19 e a meia parede em x 2,44
  // (cozinha em tour-view.js e ilha em tour-servico.js).
  // Medidas da mesa são estudo: 1,80 × 0,90 m livres além do tampo da ilha.
  function verdeGuatemala() {
    const c=document.createElement('canvas');c.width=1024;c.height=512;
    const g=c.getContext('2d');
    let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
    g.fillStyle='#183326';g.fillRect(0,0,1024,512);
    for(let i=0;i<260;i++){
      const tone=[[38,78,55],[22,48,35],[52,96,70],[14,34,25]][i%4];
      g.fillStyle=`rgba(${tone},${.10+rnd()*.18})`;
      g.beginPath();g.ellipse(rnd()*1024,rnd()*512,20+rnd()*120,8+rnd()*50,rnd()*3.14,0,6.29);g.fill();
    }
    function vein(width,alpha,color){
      let x=rnd()*1024,y=rnd()*512,a=-.5+rnd()*.5;
      g.strokeStyle=`rgba(${color},${alpha})`;g.lineWidth=width;g.lineCap='round';
      g.beginPath();g.moveTo(x,y);
      for(let s=0;s<60;s++){a+=(rnd()-.5)*.55;x+=Math.cos(a)*18;y+=Math.sin(a)*18;g.lineTo(x,y);}
      g.stroke();
    }
    g.filter='blur(6px)';
    for(let i=0;i<14;i++)vein(8+rnd()*10,.10+rnd()*.10,'120,170,135');
    g.filter='blur(1.2px)';
    for(let i=0;i<14;i++)vein(1.5+rnd()*2,.30+rnd()*.25,'214,228,214');
    g.filter='none';
    for(let i=0;i<6;i++)vein(.8+rnd(),.45,'240,245,236');
    const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;
    return t;
  }
  const guatemala=mat(0xffffff,{roughness:.18,metalness:.02,map:verdeGuatemala()});
  guatemala.name='Verde Guatemala';
  const islandWall=2.44, islandEdge=2.19, freeLength=1.80, tableWidth=.90, tableZ=2.15;
  const tableLength=islandWall-islandEdge+freeLength, tableEnd=islandEdge-freeLength;
  const table=group(b.root,(islandWall+tableEnd)/2,0,tableZ);
  modelo.box(table,-tableLength/2,.72,-tableWidth/2,tableLength,.03,tableWidth,guatemala)
    .name='Mesa de jantar · tampo Verde Guatemala';
  modelo.box(table,-tableLength/2+.05,0,-.39,.03,.72,.78,guatemala)
    .name='Mesa de jantar · pé painel Verde Guatemala';
  function chair(x,z,angle) {
    const seat=group(table,x,0,z);
    seat.rotation.y=angle;
    for(const dx of [-.164,.164]) for(const dz of [-.136,.136]) {
      const leg=round(seat,dx,0,dz,.021,.016,.433,wood);
      leg.rotation.z=-Math.sign(dx)*.045;
    }
    cushion(seat,0,.43,0,.409,.075,.389,.065,chairFabric);
    for(const dx of [-.162,.162]) round(seat,dx,.472,.159,.017,.020,.25,wood);
    cushion(seat,0,.65,.167,.39,.174,.066,.022,chairFabric);
  }
  // Três cadeiras por lado no trecho livre, nenhuma sob o tampo da ilha.
  for(let i=0;i<3;i++){
    const x=tableEnd+freeLength*(i+.5)/3-(islandWall+tableEnd)/2;
    chair(x,.64,0);chair(x,-.64,Math.PI);
  }
  return sala.ready.then(()=>{
    for(const j of modelo.joints) {
      const room = j.name.startsWith('Rack')?'estar':
        /^(Cristaleira|Café)/.test(j.name)?'jantar':'cozinha';
      action(room,j.name,j.obj,j.axis?'rotation':'position',j.axis||'z',0,j.axis?j.turn:j.travel);
    }
    for(const [i,tray] of modelo.pantryDrawers.entries())
      action('cozinha','Despensa · gaveta interna '+(i+1),tray,'position','z',0,.405);
  });
}
