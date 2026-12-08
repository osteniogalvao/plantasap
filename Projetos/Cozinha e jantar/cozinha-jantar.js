/* Unidades em metros. Origem de cada móvel no canto inferior esquerdo junto à parede. */
let materialPorcelanatoBerlin;
function pisoBerlinMaterial(redesenhar){
  if(!materialPorcelanatoBerlin){
    const src=document.getElementById('berlin-sample').textContent.trim();
    const map=new THREE.TextureLoader().load(src,redesenhar);
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.encoding=THREE.sRGBEncoding;map.anisotropy=8;
    materialPorcelanatoBerlin=new THREE.MeshStandardMaterial({
      name:'Ceusa Berlin Bege · 90 × 90 cm',map,roughness:.80,metalness:0,
      color:new THREE.Color(0xc3bbb1).convertSRGBToLinear()
    });
  }
  return materialPorcelanatoBerlin;
}
function adicionarPisoBerlin(parent,x,y,z,w,d,redesenhar){
  const geo=new THREE.PlaneGeometry(w,d);
  geo.rotateX(-Math.PI/2);
  const floor=new THREE.Mesh(geo,pisoBerlinMaterial(redesenhar));
  floor.position.set(x,y,z);floor.name='Piso acabado · Ceusa Berlin Bege';floor.receiveShadow=true;
  parent.add(floor);floor.updateWorldMatrix(true,false);
  const pos=geo.attributes.position,uv=geo.attributes.uv,v=new THREE.Vector3();
  for(let i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos,i).applyMatrix4(floor.matrixWorld);
    // A imagem contém quatro placas. A origem comum alinha as juntas nas passagens.
    uv.setXY(i,v.x/1.80,-v.z/1.80);
  }
  return floor;
}
// Coordenadas dos quatro cantos da frente nas fotos, em pixels, no sentido horário.
const facesMidea={
  forno:['forno',420,317,[[61,9],[358,9],[358,301],[61,301]]],
  micro:['micro',447,447,[[30,97],[418,97],[418,350],[30,350]]],
  freezer:['geladeira',667,1200,[[122,55],[353,68],[349,1148],[126,1177]]],
  refrigerador:['geladeira',667,1200,[[391,70],[633,83],[624,1118],[368,1147]]],
  lavaLoucas:['lavaLoucas',201,251,[[54,23],[187,37],[187,207],[54,212]]]
};
const acabamentosMidea=new Map();
function frenteMidea(parent,nome,x,y,z,w,h,recorte=[0,0,1,1]){
  const [foto,iw,ih,c]=facesMidea[nome];
  if(!acabamentosMidea.has(foto)){
    const map=new THREE.TextureLoader().load(fotosMidea[foto],()=>window.requestTourDraw?.());
    map.encoding=THREE.sRGBEncoding;map.anisotropy=4;
    acabamentosMidea.set(foto,new THREE.MeshStandardMaterial({map,roughness:.46,metalness:.12}));
  }
  const geo=new THREE.PlaneGeometry(w,h,8,16),uv=geo.attributes.uv;
  const [l,t,r,b]=recorte;
  for(let i=0;i<uv.count;i++){
    const u=l+(r-l)*uv.getX(i),v=t+(b-t)*(1-uv.getY(i));
    const coord=j=>(1-v)*((1-u)*c[0][j]+u*c[1][j])+v*((1-u)*c[3][j]+u*c[2][j]);
    uv.setXY(i,coord(0)/iw,1-coord(1)/ih);
  }
  const face=new THREE.Mesh(geo,acabamentosMidea.get(foto));
  face.position.set(x,y,z);face.name='Midea · '+nome;parent.add(face);return face;
}
window.construirMarcenariaJantar=function(scene,{portableSocial=false,tour=false}={}) {
  const mat = (color, options = {}) => new THREE.MeshStandardMaterial({color:new THREE.Color(color).convertSRGBToLinear(), roughness:.66, ...options});
  const wood = mat(0xffffff), inside = mat(0xe2dbca), dark = mat(0x272827), metal = mat(0xa2a7a5, {metalness:.55});
  const porcelain = mat(0xf2ebe0), stone = mat(0xf0e9dc), blackGlass = mat(0x172129, {roughness:.18, metalness:.24});
  const glass = mat(0x9abbb6, {transparent:true, opacity:.14, depthWrite:false, roughness:.15, side:THREE.DoubleSide});
  const led = mat(0xffe8bb, {emissive:0xffc77d, emissiveIntensity:.9});
  // Pedra clara com veios finos para tornar legíveis as faces do nicho.
  const tile=document.createElement('canvas');
  tile.width=768; tile.height=384;
  const ctx=tile.getContext('2d'), pixels=ctx.createImageData(tile.width,tile.height);
  for(let y=0;y<tile.height;y++) for(let x=0;x<tile.width;x++) {
    const bend=x*.38+y+14*Math.sin(x*.024+y*.009)+8*Math.sin(x*.055+y*.021)+3*Math.sin(y*.17);
    const band=Math.max(0,1-Math.abs(Math.sin(bend*.032))/.087);
    const cloud=Math.sin(.018*x+.009*y)*Math.sin(.029*y)+Math.sin(.042*x-.026*y)*.38;
    const v=234+cloud*3-band*(6+9*Math.pow(Math.sin(y*.010+x*.005),2));
    const i=(y*tile.width+x)*4;
    pixels.data.set([v,v-3,v-8,255],i);
  }
  ctx.putImageData(pixels,0,0);
  stone.map=new THREE.CanvasTexture(tile); stone.map.encoding=THREE.sRGBEncoding;
  const unitBox = new THREE.BoxGeometry(1,1,1);
  function group(parent,x=0,y=0,z=0) {
    const g = new THREE.Group();
    parent.add(g); g.position.set(x,y,z); return g;
  }
  function shape(parent, geometry, material, x,y,z) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x,y,z); parent.add(mesh);
    mesh.castShadow = !material.transparent; mesh.receiveShadow = !material.transparent;
    return mesh;
  }
  function box(parent,x,y,z,w,h,d,material=wood) {
    const geometry=material===wood?unitBox.clone():unitBox;
    if(material===wood) {
      const uv=geometry.attributes.uv;
      const widths=[d,d,w,w,w,w], heights=[h,h,d,d,h,h];
      for(let i=0;i<uv.count;i++) {
        const face=Math.floor(i/4);
        uv.setXY(i,uv.getX(i)*widths[face]/.94+x*.85+y*.48,uv.getY(i)*heights[face]/.59+y+.14*x);
      }
    }
    const mesh = shape(parent,geometry,material,x+w/2,y+h/2,z+d/2);
    mesh.scale.set(w,h,d); return mesh;
  }
  function round(parent,x,y,z,rTop,rBase,h,material) {
    return shape(parent,new THREE.CylinderGeometry(rTop,rBase,h,32),material,x,y+h/2,z);
  }
  const lights = [], joints = [];
  function strip(parent,x,y,z,w,h,d,px,py,pz,intensity) {
    box(parent,x,y,z,w,h,d,led);
    if (tour && parent!==crystal) return;
    const lamp = new THREE.PointLight(0xffdc9e,intensity,1.25,1.5);
    lamp.position.set(px,py,pz); parent.add(lamp); lights.push({lamp,intensity});
  }
  function casework(g,w,base,h,d,material=wood,{sharedLeft=false,sharedRight=false}={}) {
    if(!sharedLeft) box(g,0,base,0,.018,h,d,material);
    if(!sharedRight) box(g,w-.018,base,0,.018,h,d,material);
    const innerWidth=w-.018-(sharedRight?0:.018);
    box(g,.018,base,0,innerWidth,.018,d,material); box(g,.018,base+h-.018,0,innerWidth,.018,d,material);
    box(g,.018,base+.018,0,innerWidth,h-.036,.009,material);
  }
  function plinth(g,w,d) { box(g,.018,0,0,w-.036,.10,d-.05); }
  function hinged(g,x,y,z,w,h,right,framed=false,finish=wood) {
    const door = group(g,x+(right?w:0),y,z);
    const left = right?-w:0;
    if (framed) {
      const profile=.018;
      box(door,left,0,0,profile,h,.019,dark); box(door,left+w-profile,0,0,profile,h,.019,dark);
      for(const yy of [0,h-profile]) box(door,left+profile,yy,0,w-2*profile,profile,.019,dark);
      box(door,left+profile,.018,.008,w-2*profile,h-2*profile,.004,glass);
    } else box(door,left,0,0,w,h,.018,finish);
    const label=g===crystal?'Cristaleira':g===cafe?'Café':g===pantry?'Despensa':'Torre quente';
    const front=g===pantry?'porta':label==='Torre quente'?'armário junto à viga':(right?'porta direita':'porta esquerda');
    joints.push({name:label+' · '+front,obj:door,axis:'y',turn:(right?1:-1)*1.46});
  }
  function shelfCup(g,x,y,z,scale=1) {
    const c = group(g,x,y,z); c.scale.setScalar(scale);
    round(c,0,0,0,.062,.052,.007,porcelain);
    const profile = [[.001,.009],[.029,.009],[.043,.071],[.039,.073],[.026,.018],[.001,.018]];
    shape(c,new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),36),porcelain,0,0,0);
    const handle = shape(c,new THREE.TorusGeometry(.022,.004,8,24),porcelain,.044,.044,0);
    handle.scale.x=.8;
  }
  function bowl(g,x,y,z,r) {
    const profile = [[.001,.002],[r*.48,.002],[r,.06],[r-.004,.062],[r*.45,.009],[.001,.009]];
    shape(g,new THREE.LatheGeometry(profile.map(([a,b])=>new THREE.Vector2(a,b)),36),porcelain,x,y,z);
  }
  const crystalWidth=.94, coffeeWidth=1.20, bodyDepth=.68, rearGap=.11, shelfDepth=.40;
  const towerStart=crystalWidth+coffeeWidth, towerWallWidth=1.35, ovenWidth=.67, pantryWidth=towerWallWidth-ovenWidth;
  const counterTop=.895, kitchenCeiling=2.426, diningCeiling=2.452;
  const towerHeight=kitchenCeiling-.20-.02, crystalHeight=diningCeiling-.02;
  const passage=group(scene), crystal=group(passage,0,0,rearGap);
  const cafe=group(scene,crystalWidth,0,rearGap);
  const commonFront=rearGap+bodyDepth, towerDepth=bodyDepth;
  const towerBack=commonFront-towerDepth;
  const tower=group(scene,towerStart,0,towerBack), pantry=group(scene,towerStart+ovenWidth,0,towerBack);
  const hingeZ=bodyDepth-.019;
  plinth(crystal,crystalWidth,bodyDepth);
  casework(crystal,crystalWidth,.10,crystalHeight-.10,hingeZ,wood,{sharedLeft:true});
  // Perfil lateral de uma única chapa. O eixo horizontal do desenho aponta para a parede.
  const leafBack=.033, leafThickness=.036, pullProjection=.001, fittingGap=.004;
  const fasciaBack=.072, fasciaDepth=.018, fasciaBase=2.190;
  const rearReturn=rearGap-(leafBack+leafThickness+pullProjection+fittingGap);
  const headReturn=rearGap-(fasciaBack+fasciaDepth+fittingGap);
  const sideOutline=new THREE.Shape();
  sideOutline.moveTo(-hingeZ,.10);
  sideOutline.lineTo(rearReturn,.10);
  sideOutline.lineTo(rearReturn,fasciaBase-fittingGap);
  sideOutline.lineTo(headReturn,fasciaBase-fittingGap);
  sideOutline.lineTo(headReturn,crystalHeight);
  sideOutline.lineTo(-hingeZ,crystalHeight);
  sideOutline.closePath();
  const sideGeometry=new THREE.ExtrudeGeometry(sideOutline,{depth:.018,bevelEnabled:false});
  const leftSide=shape(crystal,sideGeometry,wood,0,0,0);
  leftSide.rotation.y=Math.PI/2;
  leftSide.name='Lateral esquerda prolongada';
  // Fechamento até o piso na altura do rodabase, preservando o recuo frontal.
  box(crystal,0,0,-rearReturn,.018,.10,bodyDepth-.05+rearReturn);
  box(crystal,.018,crystalHeight-.05,0,crystalWidth-.018,.05,bodyDepth);
  box(crystal,0,crystalHeight-.05,hingeZ,.018,.05,bodyDepth-hingeZ);
  for (let i=0;i<7;i++) {
    const y=.387+i*.28;
    box(crystal,.018,y,.009,crystalWidth-.036,.027,hingeZ-.022);
    if (i===0 || i===4) for (const x of [.23,.46,.69]) shelfCup(crystal,x,y+.027,hingeZ-.14,.88);
    if (i===2 || i===5) for (const x of [.26,.64]) bowl(crystal,x,y+.027,hingeZ-.15,.085);
  }
  for (const x of [.023,crystalWidth-.035]) strip(crystal,x,.13,hingeZ-.05,.011,crystalHeight-.21,.007,x,1.25,hingeZ-.075,.33);
  const glassWidth=crystalWidth/2-.004;
  hinged(crystal,.002,.102,hingeZ,glassWidth,crystalHeight-.154,false,true);
  hinged(crystal,crystalWidth/2+.002,.102,hingeZ,glassWidth,crystalHeight-.154,true,true);
  // x = 0 é o fim do vão e o início da cristaleira. z = 0 é a face da alvenaria.
  const plaster=mat(0xe6e1d7);
  const leftBackdrop=box(passage,-8,0,-.15,7.1,4,.15,plaster);
  box(passage,0,0,-.15,portableSocial?towerStart+towerWallWidth:8,portableSocial?diningCeiling:4,.15,plaster);
  box(passage,-.90,2.13,-.15,.90,portableSocial?diningCeiling-2.13:1.87,.15,plaster);
  if(!portableSocial) box(passage,-3,0,-2.8,5,3,.10,mat(0xc7c2b6));
  const leaf=group(passage,-.94,.006,leafBack);
  leaf.name='Porta de correr';
  box(leaf,0,0,0,1.06,2.196,leafThickness);
  box(leaf,.03,.35,leafThickness,.015,.70,pullProjection,dark);
  box(passage,-.94,fasciaBase,fasciaBack,1.97,diningCeiling-fasciaBase,fasciaDepth);
  const cabinetDepth=bodyDepth-.018;
  plinth(cafe,coffeeWidth,bodyDepth);
  casework(cafe,coffeeWidth,.10,counterTop-.012-.10,cabinetDepth,wood,{sharedRight:true});
  box(cafe,.018,.46,.01,coffeeWidth-.018,.018,cabinetDepth-.035);
  for(let i=0;i<2;i++) hinged(cafe,.002+i*coffeeWidth/2,.103,cabinetDepth,coffeeWidth/2-.004,counterTop-.119,Boolean(i));
  box(cafe,0,counterTop-.012,0,coffeeWidth,.012,bodyDepth,stone);
  const canopy=crystalHeight-.05;
  box(cafe,.018,counterTop,0,coffeeWidth-.018,canopy-counterTop,.018);
  box(cafe,0,counterTop,0,.018,canopy-counterTop+.023,shelfDepth+.018);
  box(cafe,0,canopy+.023,0,coffeeWidth,.027,shelfDepth+.018);
  const washCanvas=document.createElement('canvas'); washCanvas.width=4; washCanvas.height=128;
  const washContext=washCanvas.getContext('2d'), fade=washContext.createLinearGradient(0,0,0,128);
  fade.addColorStop(0,'rgba(255,195,94,.62)'); fade.addColorStop(.24,'rgba(255,178,62,.27)'); fade.addColorStop(1,'rgba(255,191,95,0)');
  washContext.fillStyle=fade; washContext.fillRect(0,0,4,128);
  const wash=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(washCanvas),transparent:true,depthWrite:false});
  // Halo sobre a madeira. A transparência mantém o veio visível sob a luz.
  function banhoDeLuz(parent,x,y,z,width,reach,angle=0){
    const panel=shape(parent,new THREE.PlaneGeometry(width,reach),wash,x,y,z);
    panel.rotation.z=angle;
    panel.name='Reflexo do perfil de LED';
    panel.renderOrder=1;
    // A superfície que simula a luz deixa passar o clique até a marcenaria.
    panel.raycast=()=>{};
  }
  const litHeight=crystalHeight-.23,spread=.28;
  for(const side of [-1,1]){
    const x=crystalWidth/2+side*(crystalWidth/2-.018-spread/2);
    banhoDeLuz(crystal,x,.12+litHeight/2,.0105,litHeight,spread,-side*Math.PI/2);
  }
  for(const y of [1.51,1.87,canopy]) {
    box(cafe,.018,y,.018,coffeeWidth-.018,.023,shelfDepth);
    strip(cafe,.022,y-.004,shelfDepth-.04,coffeeWidth-.044,.004,.009,coffeeWidth/2,y-.10,.16,.32);
    shape(cafe,new THREE.PlaneGeometry(coffeeWidth-.025,.25),wash,coffeeWidth/2,y-.125,.019);
  }
  shelfCup(cafe,.27,1.533,.15); shelfCup(cafe,.46,1.533,.15);
  bowl(cafe,.83,1.533,.15,.09); bowl(cafe,.41,1.893,.155,.10); bowl(cafe,.74,1.893,.155,.075);
  const machine = group(cafe,.12,counterTop,.21);
  box(machine,0,0,0,.26,.027,.32,dark); box(machine,.012,.027,0,.236,.269,.15,dark);
  box(machine,.004,.250,0,.252,.073,.285,metal); box(machine,.04,.26,.282,.18,.035,.005,blackGlass);
  round(machine,.13,.221,.225,.036,.032,.028,dark); shelfCup(machine,.13,.027,.221,.86);
  for(const x of [.78,.99]) shelfCup(cafe,x,counterTop,.38);
  // Torre. As frentes dos eletros são referências dimensionais para esta revisão.
  // Os primeiros 16 cm da frente recebem a viga. O retorno de 11 cm é medido em profundidade.
  const beam=group(scene,towerStart,0,0);
  box(beam,0,0,0,towerWallWidth,kitchenCeiling,rearGap,plaster);
  const beamWidth=.16;
  box(beam,0,kitchenCeiling-.20,rearGap,beamWidth,.20,.68,mat(0xcbc6ba));
  // Uma única chapa da torre fecha também o café. A espessura entra nos 67 cm dos eletros.
  const sharedSide=box(scene,towerStart,.10,towerBack,.018,towerHeight-.10,towerDepth-.018);
  plinth(tower,.67,towerDepth); casework(tower,.67,.10,towerHeight-.10,towerDepth-.018,wood,{sharedLeft:true});
  const drawer = (y,h) => {
    const g=group(tower,0,0,0);
    box(g,.003,y,.662,.664,h,.018); box(g,.024,y+.021,.115,.622,.014,.544,inside);
    for(const x of [.024,.633]) box(g,x,y+.035,.115,.013,h-.07,.544,inside);
    box(g,.037,y+.035,.115,.596,h-.07,.012,inside);
    joints.push({name:'Torre quente · '+(y<.30?'gaveta inferior':'gaveta superior'),obj:g,travel:.43});
  };
  box(tower,.003,.10,.662,.664,.06,.018);
  drawer(.162,.206); drawer(.372,.216);
  function vent(y,z) {
    box(tower,.048,y,z,.574,.033,.005,dark);
    for(let i=0;i<3;i++) box(tower,.052,y+.004+i*.010,z+.005,.566,.003,.004,metal);
  }
  vent(.033,.631);
  function appliance(y,w,h,micro) {
    const g = group(tower,(.67-w)/2,y,.647);
    const nome=micro?'micro':'forno',fundo=micro?.32:.44;
    const [l,t,r,b]=micro?[.060,.104,.766,.892]:[.002,.218,.998,.998];
    const dy=h*(1-b),dh=h*(b-t),dw=w*(r-l);
    box(g,0,0,-fundo,w,h,.012,dark);
    for(const px of [0,w-.014])box(g,px,0,-fundo,.014,h,fundo,dark);
    for(const py of [dy,dy+dh-.011])box(g,w*l,py,-fundo,dw,.011,fundo,dark);
    if(micro)round(g,w*.42,dy+.015,-fundo*.47,.128,.128,.009,blackGlass);
    else for(const py of [.17,.31]){
      for(let i=0;i<12;i++)box(g,.04+i*(w-.08)/11,py,-fundo+.03,.004,.004,fundo-.07,metal);
      box(g,.035,py,-.045,w-.07,.006,.006,metal);
    }
    function moldura(x0,y0,x1,y1){
      const fw=w*(x1-x0),fh=h*(y1-y0);
      if(fw<.002||fh<.002)return;
      box(g,w*x0,h*(1-y1),0,fw,fh,.037,dark);
      frenteMidea(g,nome,w*(x0+x1)/2,h*(1-(y0+y1)/2),.038,fw,fh,[x0,y0,x1,y1]);
    }
    moldura(0,0,1,t);moldura(0,b,1,1);moldura(0,t,l,b);moldura(r,t,1,b);
    const porta=group(g,w*l,dy,.014);
    box(porta,0,0,0,dw,dh,.023,dark);
    frenteMidea(porta,nome,dw/2,dh/2,.024,dw,dh,[l,t,r,b]);
    if(micro)box(porta,dw*.882,dh*.16,.024,dw*.047,dh*.69,.021,dark);
    else box(porta,dw*.078,dh*.93,.027,dw*.844,.013,.037,metal);
    joints.push({name:(micro?'Micro-ondas':'Forno')+' Midea · porta',obj:porta,axis:micro?'y':'x',turn:micro?-1.55:1.49});
  }
  appliance(.5975,.595,.595,false); box(tower,.003,1.20,.662,.664,.06,.018);
  appliance(1.261,.594,.388,true);
  const upperHeight=(towerHeight-.05-1.65-.04)/2;
  for(const base of [1.65,1.65+upperHeight+.04]) {
    const h=upperHeight;
    box(tower,.018,base,0,.634,.018,.649,inside);
    const flap=group(tower,.003,base+h,.662);
    box(flap,0,-h,0,.664,h,.018);
    joints.push({name:'Torre quente · basculante '+(base===1.65?'inferior':'superior'),obj:flap,axis:'x',turn:-1.08});
  }
  box(tower,0,towerHeight-.05,0,.67,.05,.68); vent(towerHeight-.041,.681);
  const pantryHeight=kitchenCeiling-.02;
  // O complemento deixa a grelha abaixo da caixa e alinha a frente com a da despensa.
  const upperCabinetWidth=ovenWidth-beamWidth, upperCabinetHeight=pantryHeight-towerHeight;
  const upperCabinetDepth=.40, upperCabinet=group(tower,beamWidth,towerHeight,towerDepth-upperCabinetDepth);
  casework(upperCabinet,upperCabinetWidth,0,upperCabinetHeight,upperCabinetDepth-.018,inside);
  hinged(upperCabinet,.002,.002,upperCabinetDepth-.018,upperCabinetWidth-.004,upperCabinetHeight-.004,true);
  plinth(pantry,pantryWidth,towerDepth);
  casework(pantry,pantryWidth,.10,pantryHeight-.10,.662);
  for(const y of [.53,.85,1.17,1.49,1.79,2.09]) box(pantry,.018,y,.01,pantryWidth-.036,.018,.625,inside);
  const pantryDrawers=[];
  for(const y of [.13,.555,.875,1.195]) {
    const tray=group(pantry);
    box(tray,.034,y,.055,pantryWidth-.068,.015,.544,inside);
    box(tray,.034,y,.599,pantryWidth-.068,.22,.015,wood);
    for(const x of [.034,pantryWidth-.049]) box(tray,x,y+.015,.055,.015,.18,.544,inside);
    box(tray,.049,y+.015,.055,pantryWidth-.098,.18,.015,inside);
    pantryDrawers.push(tray);
  }
  hinged(pantry,.002,.103,.662,pantryWidth-.004,pantryHeight-.156,true);
  box(pantry,0,pantryHeight-.05,0,pantryWidth,.05,.68);
  return {group,box,shape,round,mat,wood,metal,plaster,porcelain,dark,led,leftBackdrop,joints,lights,wash,banhoDeLuz,leaf,pantryDrawers,passage,cafe,tower,pantry,sharedSide,beam,crystalWidth,coffeeWidth,towerStart,towerWallWidth};
};

(() => {
  const el = id => document.getElementById(id);
  const canvas = el('scene');
  if (!canvas || !el('slide')) return;
  const views = {
    jantar: ['Cristaleira e café', '94 + 120 = 214 cm de frente', 'A porta de correr recolhe atrás da cristaleira. Pelo detalhe de 01/12, a folha aberta ultrapassa sua lateral em 8 cm. O vão de 11 cm continua atrás da bancada. Conferir o curso real na obra.', 7],
    cristaleira: ['Cristaleira junto à porta de correr', '94 × 243,2 × 68 cm no corpo', 'A lateral esquerda em Carvalho Brun se prolonga para trás para esconder a entrada do canal. A borda acompanha a folha e tem um recorte superior para a bandeira. No estudo, a folga é de 4 mm em relação à parte mais saliente. Use o controle da porta para acompanhar o percurso. Conferir a folga com a porta e a ferragem instaladas antes do corte.', 7],
    cafe: ['Área do café', 'Bancada de 120 × 68 cm · superfície a 89,5 cm do chão', 'As duas prateleiras de 40 cm de profundidade apoiam-se na lateral do café à esquerda e na própria lateral da torre quente à direita. O fundo acompanha o móvel e deixa livre o vão de 11 cm até a parede. As prateleiras aparecem a 151 e 187 cm do piso. A estrutura e suas ligações à base precisam de detalhamento antes da fabricação.', 10],
    torre: ['Parede da torre quente', '135 cm de largura × 68 cm de profundidade', 'A viga ocupa os primeiros 16 cm da coluna de 67 cm. À direita dela, um armário superior de 51 × 20 cm fecha o trecho até o topo da despensa. A porta abre para a direita e a grelha fica na faixa abaixo. A coluna segue as divisões da R02 para gavetas, forno e micro-ondas. A despensa ocupa os 68 cm restantes da parede.', 11],
    conjunto: ['Cristaleira, café e torre quente', '349 cm nominais de largura · frente comum a 79 cm da parede do café', 'A borda da pedra e as portas fechadas dos três móveis ficam na mesma linha. Os três corpos têm 68 cm de profundidade. O canal de 11 cm atrás da cristaleira e do café coincide com o avanço da parede da torre. A torre parte dessa face avançada.', 9]
  };
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({canvas, antialias:true});
  } catch (error) {
    el('fallback').hidden = false;
    if(!window.criarAreaSocial){
      el('source').href += '#page=6';
      el('source').textContent = 'Abrir as vistas originais nas páginas 6 a 12';
    }
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .88;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe9e5dd);
  const camera = new THREE.PerspectiveCamera(32, 1, .03, 60);
  const controls = new THREE.OrbitControls(camera, canvas);
  controls.minDistance = .55;
  controls.maxDistance = 14;
  controls.maxPolarAngle = Math.PI * .49;
  const modelo=window.construirMarcenariaJantar(scene,{portableSocial:Boolean(window.criarAreaSocial)});
  const {group,box,shape,round,mat,wood,metal,plaster,porcelain,dark,led,leftBackdrop,joints,lights,wash,leaf,pantryDrawers,passage,cafe,tower,pantry,sharedSide,beam,crystalWidth,coffeeWidth,towerStart,towerWallWidth}=modelo;
  // Chão com juntas de 90 cm e parede neutra para leitura da profundidade.
  adicionarPisoBerlin(scene,0,-.001,2,14,12,invalidate);
  const kitchenWall=box(scene,-8,0,-.10,16,4,.07,plaster);
  scene.add(new THREE.HemisphereLight(0xfff8ee,0xc7bba8,1.08));
  const key=new THREE.DirectionalLight(0xfff4df,1.12);
  key.position.set(-2.5,5,4.6); key.target.position.set(1.45,1,0);
  scene.add(key,key.target); key.castShadow=true;
  Object.assign(key.shadow.camera,{left:-3.6,right:3.6,top:3.4,bottom:-3.4,near:.25,far:13});
  key.shadow.mapSize.set(2048,2048); key.shadow.normalBias=.007;
  const fill=new THREE.DirectionalLight(0xeaf3ff,.38); fill.position.set(4,2.5,2.8); scene.add(fill);
  let current='', open=false, frontal=false, lit=true, fraction=0, goal=0, frame=0, last=0;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const social=window.criarAreaSocial?.({...modelo,scene,camera,controls,views,opening:()=>fraction*fraction*(3-2*fraction),invalidate});
  function render(time) {
    frame=0;
    if(fraction!==goal) {
      const step = reduced.matches?1:Math.min(.09,(time-last)/600);
      fraction += Math.sign(goal-fraction)*Math.min(step,Math.abs(goal-fraction));
      const eased=fraction*fraction*(3-2*fraction);
      for(const j of joints) {
        if(j.axis) j.obj.rotation[j.axis]=j.turn*eased;
        else j.obj.position.z=j.travel*eased;
      }
    }
    last=time;
    renderer.render(scene,camera);
    if(fraction!==goal) invalidate();
  }
  function invalidate() { if(!frame) frame=requestAnimationFrame(render); }
  controls.addEventListener('change',invalidate);
  function fit() {
    if(social?.focus(current,frontal)) { invalidate(); return; }
    const [x,w] = {jantar:[.65,3.25],cristaleira:[.07,2.10],cafe:[crystalWidth+coffeeWidth/2,coffeeWidth],torre:[towerStart+towerWallWidth/2,towerWallWidth],conjunto:[1.30,4.60]}[current];
    const dist=Math.max(3.34,(w+.60)/camera.aspect)/(2*Math.tan(THREE.MathUtils.degToRad(16)));
    controls.target.set(x,1.25,.30);
    const dir=frontal?new THREE.Vector3(0,0,1):new THREE.Vector3(current==='cristaleira'?-.80:.33,.14,1).normalize();
    camera.position.copy(controls.target).addScaledVector(dir,dist);
    controls.update(); invalidate();
  }
  function resize() {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix(); fit();
  }
  function select(view) {
    current=Object.hasOwn(views,view)?view:(social?'social':'conjunto');
    const [title,dims,desc,page]=views[current];
    el('title').textContent=title; el('dims').textContent=dims+(current==='cristaleira'?' · largura × altura × profundidade':'');
    el('desc').textContent=desc; el('source').href='../Arquitetura/ACS%20-%20MARCENARIA%20R02.pdf#page='+page;
    el('source').textContent=current==='cristaleira'?'Ver desenho original do móvel · R02, página 7':'Ver prancha R02 · página '+page;
    for(const b of document.querySelectorAll('[data-view]')) b.setAttribute('aria-pressed',b.dataset.view===current);
    const joined=current==='jantar';
    const integrated=social?.activate(current);
    const integratedFurniture=integrated&&current!=='lavabo'&&current!=='sofa';
    passage.visible=integratedFurniture||joined||current==='conjunto'||current==='cristaleira';
    if(joined) {
      el('source').href='../Arquitetura/Levantamentos/Parede do café e lavabo/Cristaleira à esquerda do café.png';
      el('source').textContent='Ver a referência enviada';
    }
    kitchenWall.visible=!passage.visible&&!integrated;
    el('slide-control').hidden=!passage.visible;
    cafe.visible=integratedFurniture||joined||current==='cafe'||current==='conjunto';

    tower.visible=integratedFurniture||current==='torre'||current==='conjunto'; pantry.visible=tower.visible;
    sharedSide.visible=cafe.visible||tower.visible;
    beam.visible=tower.visible;
    el('beam-photo').hidden=!tower.visible;
    if(social){
      el('beam-photo').hidden=true;
      el('source').href='#referencias';
      el('source').textContent='Consultar medidas e referências';
    }
    resize();
  }
  document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{location.hash=b.dataset.view;});
  window.addEventListener('hashchange',()=>{if(location.hash!=='#referencias')select(location.hash.slice(1));});

  el('slide').oninput=()=>{
    const percent=Number(el('slide').value);
    leaf.position.x=-.94+.90*percent/100;
    const state=percent===0?'Fechada':percent===100?'Aberta':percent+'%';
    el('slide-value').textContent=state;
    el('slide').setAttribute('aria-valuetext',state); invalidate();
  };
  el('doors').onclick=()=>{
    open=!open; goal=open?1:0; last=performance.now(); el('doors').textContent=open?'Fechar frentes':'Abrir frentes';
    el('doors').setAttribute('aria-pressed',open); invalidate();
  };
  el('front').onclick=()=>{frontal=!frontal;el('front').setAttribute('aria-pressed',frontal);fit();};
  el('led').onclick=()=>{
    lit=!lit; el('led').setAttribute('aria-pressed',lit); led.emissiveIntensity=lit?.9:0;
    led.color.setHex(lit?0xffe8bb:0xc3bcae);
    wash.visible=lit;
    lights.forEach(({lamp,intensity})=>lamp.intensity=lit?intensity:0); invalidate();
  };
  const grain=new THREE.TextureLoader().load(document.getElementById('wood-sample').textContent.trim(),invalidate);
  grain.encoding=THREE.sRGBEncoding; grain.wrapS=grain.wrapT=THREE.MirroredRepeatWrapping;
  wood.map=grain; wood.needsUpdate=true;
  select(location.hash.slice(1));
  new ResizeObserver(resize).observe(canvas);
})();
