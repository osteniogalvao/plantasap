// Sala de estar. Quem está sentado olha para -Z; a sacada fica à sua esquerda.
function montarSofaDaSala({scene,group,mat,box,round}){
  const larguraParede=3.50,larguraSofa=3.00,folgaDireita=.25;
  const fimParede=-5.50+larguraParede;
  const conjunto=group(scene,fimParede-folgaDireita-larguraSofa/2,0,4.81);
  conjunto.name='Sofá e apoios da sala';
  const sofa=group(conjunto);sofa.name='Sofá de 3 m';
  const linho=mat(0xe6e0d2,{roughness:1}), caramelo=mat(0x9f5938,{roughness:.64});
  const pes=mat(0x533a29), madeira=mat(0xb6824e,{roughness:.67});
  const metal=mat(0x65564b,{roughness:.6}), caixa=mat(0x303030),grade=mat(0x212222);
  // Trama miúda, com relevo e variação de fio na mesma escala em cada almofada.
  const c=document.createElement('canvas');c.width=c.height=128;
  const ctx=c.getContext('2d'),pixels=ctx.createImageData(128,128);
  let seed=41;
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const v=Math.min(255,Math.round(235+(seed/4294967296-.5)*28+((x%3===0||y%4===0)?5:0)));
    const i=(y*128+x)*4;pixels.data.set([v,v,v,255],i);
  }
  ctx.putImageData(pixels,0,0);
  const weave=new THREE.CanvasTexture(c);weave.wrapS=weave.wrapT=THREE.RepeatWrapping;
  weave.repeat.set(8,6);weave.encoding=THREE.sRGBEncoding;weave.anisotropy=4;
  linho.map=weave;linho.bumpMap=weave;linho.bumpScale=.0014;

  function estofado(parent,nome,x,y,z,w,h,d,roundness,finish=linho){
    // Superelipsoide de faces cheias com cantos macios; dimensões externas em metros.
    const geo=new THREE.SphereGeometry(1,48,32),pos=geo.attributes.position;
    const curve=v=>Math.sign(v)*Math.pow(Math.abs(v)<1e-6?0:Math.abs(v),roundness);
    for(let i=0;i<pos.count;i++)pos.setXYZ(i,curve(pos.getX(i))*w/2,curve(pos.getY(i))*h/2,curve(pos.getZ(i))*d/2);
    geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,finish);mesh.name=nome;mesh.position.set(x,y,z);
    mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh;
  }
  for(const s of [-1,1]){
    for(const z of [-.28,.32])round(sofa,s*1.20,0,z,.030,.026,.085,pes);
    estofado(sofa,'Assento profundo',s*.655,.262,-.058,1.309,.414,.936,.24);
    estofado(sofa,'Braço arredondado',s*1.405,.354,-.012,.19,.602,.96,.31);
    // O revestimento caramelo envolve o dorso e só o trecho posterior dos braços.
    estofado(sofa,'Retorno caramelo',s*1.483,.358,.331,.034,.564,.328,.35,caramelo);
    const back=estofado(sofa,'Encosto solto',s*.643,.686,.298,1.295,.638,.248,.42);
    back.rotation.x=.16;back.rotation.z=-s*.018;
    const loose=estofado(sofa,'Almofada solta',s*.989,.644,.085,.47,.43,.188,.55);
    loose.rotation.set(.24,-s*.16,s*.12);
  }
  estofado(sofa,'Revestimento traseiro caramelo',0,.396,.451,2.97,.673,.12,.29,caramelo);
  // Mesa de canto dentro dos 25 cm reservados à direita.
  const direita=group(conjunto,larguraSofa/2+folgaDireita/2,0,.06);direita.name='Mesa de canto direita';
  round(direita,0,.52,0,.11,.11,.024,madeira);
  round(direita,0,.018,0,.017,.017,.502,metal);round(direita,0,0,0,.086,.093,.018,metal);
  // Duas peças em sequência, na profundidade do braço, junto ao trecho fixo da sacada.
  const apoio=group(conjunto,-1.625,0,.270);apoio.name='Mesa de apoio da sacada';
  box(apoio,-.103,.55,-.244,.206,.025,.488,madeira);
  box(apoio,-.085,.09,-.216,.17,.020,.432,madeira);
  for(const z of [-.225,.205])box(apoio,-.09,0,z,.18,.55,.022,madeira);
  const sub=group(conjunto,-1.625,0,-.118);sub.name='Subwoofer provisório';
  box(sub,-.109,.019,-.13,.218,.306,.26,caixa);
  const driver=round(sub,0,.165,-.131,.080,.080,.005,grade);driver.rotation.x=Math.PI/2;
  for(const x of [-.082,.082])for(const z of [-.093,.093])round(sub,x,0,z,.014,.014,.019,pes);
  return conjunto;
}
