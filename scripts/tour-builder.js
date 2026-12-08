// Móveis em metros, com Y para cima. Cada transformação móvel tem seu próprio eixo.
const tourMaterials = (() => {
  const palette={wood:0xffffff,lightwood:0xe8ca9e,dark:0x554c46,white:0xf5f1e8,linen:0xd1c5b0,stone:0xf0e8db,glass:0xa9ccc7,metal:0x9fa5a1,mirror:0xadbab8,fabric:0xb3a99b,black:0x262a29,light:0xffdd98,beige:0xd5c6b1,green:0x647a54,wall:0xeee9df,ceiling:0xf8f6ed,trim:0xd3cbbb,tile:0xe7dfd3,vinyl:0xb89170,sky:0xc6e0e5};
  const mats={};
  for(const [id,color] of Object.entries(palette)) mats[id]=new THREE.MeshStandardMaterial({color,roughness:id==='mirror'?.21:.76,metalness:id==='metal'?.48:.03});
  for(const m of Object.values(mats))m.color.convertSRGBToLinear();
  Object.assign(mats.glass,{transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide});
  mats.light.emissive.setHex(0xffbc66);mats.light.emissiveIntensity=.65;
  mats.ledCloset=mats.light.clone();mats.ledCloset.color.setHex(0xffefd9).convertSRGBToLinear();
  mats.ledCloset.emissive.setHex(0xffdfb8).convertSRGBToLinear();mats.ledCloset.emissiveIntensity=.94;
  mats.sky.emissive.setHex(0xb6d4e0);mats.sky.emissiveIntensity=.45;
  const wood=new THREE.TextureLoader().load(document.getElementById('wood-sample').textContent.trim(),()=>window.requestTourDraw?.());
  wood.wrapS=wood.wrapT=THREE.RepeatWrapping;wood.encoding=THREE.sRGBEncoding;wood.anisotropy=4;mats.wood.map=wood;
  // Mapas de relevo em escala física. As cores são definidas pelos acabamentos.
  function microtexture(woven){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
    const ctx=canvas.getContext('2d'),pix=ctx.createImageData(128,128);
    let seed=5341;
    for(let y=0;y<128;y++)for(let x=0;x<128;x++){
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      const grain=(seed/4294967296-.5)*(woven?36:60);
      const twill=woven?24*Math.sin((x+Math.sin(y*Math.PI/8))*Math.PI/2)+16*Math.cos(y*Math.PI/3.2):0;
      const value=Math.round(135+grain+twill);
      pix.data.set([value,value,value,255],(y*128+x)*4);
    }
    ctx.putImageData(pix,0,0);const map=new THREE.CanvasTexture(canvas);
    map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=4;return map;
  }
  const textile=microtexture(true),tx=microtexture(false);
  tx.repeat.set(12,12);textile.repeat.set(8,8);
  mats.white.roughness=.56;mats.white.bumpMap=tx;mats.white.bumpScale=.00028;
  mats.wood.roughness=.49;mats.wood.bumpMap=wood;mats.wood.bumpScale=.00045;
  mats.metal.roughness=.29;mats.metal.metalness=.68;
  mats.stone.roughness=.39;mats.stone.bumpMap=tx;mats.stone.bumpScale=.00022;
  mats.fabric.bumpMap=textile;mats.fabric.bumpScale=.0013;mats.fabric.roughness=.96;
  for(const [key,color] of Object.entries({shirtCream:0xe5dac7,shirtSage:0x777f73,shirtBlue:0x566b7c,shirtRose:0xb28878,shirtSand:0xb8a18a})){
    mats[key]=mats.fabric.clone();mats[key].color.setHex(color).convertSRGBToLinear();
  }
  mats.tile=pisoBerlinMaterial(()=>window.requestTourDraw?.());
  // Duas réguas por seis fiadas. Faces do produto Biancogres SPC Studio Viterno Nuova 2G.
  // https://www.biancogres.com.br/pt_BR/produto/viterno (imagem de produto 9921).
  const vinyl=new THREE.TextureLoader().load(document.getElementById('vinyl-sample').textContent.trim(),()=>window.requestTourDraw?.());
  vinyl.wrapS=vinyl.wrapT=THREE.RepeatWrapping;vinyl.encoding=THREE.sRGBEncoding;vinyl.anisotropy=8;
  mats.vinyl.name='Biancogres Nuova Viterno · acetinado';
  mats.vinyl.map=vinyl;mats.vinyl.color.setHex(0xffffff);mats.vinyl.roughness=.60;
  mats.vinyl.bumpMap=vinyl;mats.vinyl.bumpScale=.00038;
  return mats;
})();
const tourCube=new THREE.BoxGeometry(1,1,1);
// Geometria normalizada em escala unitária permite conservar as dimensões e os pivôs.
const tourPanelCache=new Map();
function tourPanelGeometry(w,h,d){
  const sizes=[w,h,d],key=sizes.join('/');if(tourPanelCache.has(key))return tourPanelCache.get(key);
  const r=Math.min(.0016, .13*Math.min(w,h,d));
  const geo=new THREE.BoxGeometry(1,1,1,4,4,4),p=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv;
  const v=new THREE.Vector3(),inner=new THREE.Vector3(),normal=new THREE.Vector3();
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i);
    for(let k=0;k<3;k++){
      const c=v.getComponent(k),half=sizes[k]/2;
      const x=Math.abs(c)>.49?half:Math.abs(c)>.2?half-r:0;
      v.setComponent(k,Math.sign(c)*x);inner.setComponent(k,THREE.MathUtils.clamp(v.getComponent(k),r-half,half-r));
    }
    normal.subVectors(v,inner).normalize();v.copy(inner).addScaledVector(normal,r);
    const side=Math.floor(i/25),u=side<2?v.z:v.x,vv=side===2||side===3?v.z:v.y;
    uv.setXY(i,u/.68+.47,vv/.68+.31);
    p.setXYZ(i,v.x/w,v.y/h,v.z/d);normal.multiply(new THREE.Vector3(w,h,d)).normalize();
    n.setXYZ(i,normal.x,normal.y,normal.z);
  }
  tourPanelCache.set(key,geo);return geo;
}
function tourBuilder(root,room,w,d,actionList){
  function group(x=0,y=0,z=0,ry=0,parent=root){const o=new THREE.Group();o.position.set(x,y,z);o.rotation.y=ry;(parent||root).add(o);return o}
  function box(name,x,y,z,width,height,depth,mat,parent=root){
    const material=typeof mat==='string'?tourMaterials[mat]:mat;
    const panel=typeof mat==='string'&&['white','wood','lightwood','dark','stone'].includes(mat)&&Math.min(width,height,depth)>.005&&Math.max(width,height,depth)<3.6;
    const geometry=panel?tourPanelGeometry(width,height,depth):tourCube;
    const o=new THREE.Mesh(geometry,material||tourMaterials.wood);o.name=name;o.position.set(x,y,z);o.scale.set(width,height,depth);(parent||root).add(o);return o;
  }
  function action(name,o,prop,axis,closed,open){
    const a={name,o,prop,axis,closed,open,room,progress:0,target:0};o.userData.tourAction=a;actionList.push(a);return a;
  }
  function door(name,x,y,z,width,h,mat='wood',side='left',parent=root){
    const sign=side==='right'?-1:1;
    const hinge=group(x-sign*width/2,y,z,0,parent);
    box(name,sign*width/2,h/2,-.009,width,h,.018,mat,hinge);
    if(!['office-stenio','office-carol','suite','banho-social','banho-suite'].includes(room))
      box('Pega',sign*(width-.043),Math.min(h-.055,Math.max(.10,h*.61)),.005,.017,Math.min(.11,h*.32),.016,'metal',hinge);
    action(name,hinge,'rotation','y',0,-sign*Math.PI*.48);return hinge;
  }
  function drawer(name,x,y,z,w,h,d,mat='wood',parent=root){
    const tray=group(x,y,z,0,parent),bw=w-.05,bh=h*.71;
    box(name,0,h/2,d/2,w,h-.003,.018,mat,tray);
    const inner=room==='closet'?'white':'linen';
    box('Fundo da gaveta',0,.035,0,bw,.009,d-.036,inner,tray);
    for(const s of [-1,1])box('Lateral da caixa',s*(bw/2-.008),.03+bh/2,0,.016,bh,d-.036,inner,tray);
    box('Traseira',0,.03+bh/2,-d/2+.026,bw,bh,.016,inner,tray);
    action(name,tray,'position','z',z,z+d*.78);return tray;
  }
  function cab(name,x,y,z,w,h,d,options={}){
    const {parent=root,doors=2,shelves=1,drawers=0,mat='wood'}=options;
    const g=group(x,y,z,0,parent),t=.018;
    for(const sign of [-1,1])box(name+' · lateral',sign*(w-t)/2,h/2,0,t,h,d,mat,g);
    box(name+' · fundo',0,h/2,-d/2+t/2,w-2*t,h,t,mat,g);
    for(const yy of [t/2,h-t/2])box(name+' · travessa',0,yy,0,w-2*t,t,d,mat,g);
    const dh=drawers?(doors?Math.min(.18,h/(drawers+2)):h/drawers):0,base=dh*drawers;
    for(let i=0;i<drawers;i++)drawer(name+' · gaveta '+(i+1),0,i*dh,(d-.045)/-2+d/2,w-.006,dh,d-.045,mat,g);
    for(let i=1;i<=shelves;i++)box(name+' · prateleira',0,base+(h-base)*i/(shelves+1),-.01,w-2*t,t,d-.04,mat,g);
    for(let i=0;i<doors;i++)door(name+' · porta '+(i+1),-w/2+(i+.5)*w/doors,base+.003,d/2+.018,w/doors-.004,h-base-.006,mat,i%2?'right':'left',g);
    return g;
  }
  return {root,room,w,d,box,group,cab,drawer,door,action};
}
