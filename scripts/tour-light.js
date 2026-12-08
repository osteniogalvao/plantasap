// Iluminação do tour em metros. As posições partem dos pontos já desenhados no forro.
function createTourLighting(scene,renderer){
  const sky=new THREE.HemisphereLight(),sun=new THREE.DirectionalLight(),bounce=new THREE.DirectionalLight();
  const down=new THREE.SpotLight(0xffce98,1,8,.96,.76,1);
  const companion=new THREE.PointLight(0xffd9a5,1,7,1.2);
  scene.add(sky,sun,sun.target,bounce,bounce.target,down,down.target,companion);
  sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);
  sun.shadow.bias=-.00015;sun.shadow.normalBias=.0025;
  down.castShadow=true;
  down.shadow.mapSize.set(1024,1024);
  down.shadow.camera.near=.06;down.shadow.camera.far=9;
  down.shadow.bias=-.00022;down.shadow.normalBias=.003;
  const socialSpots={
    estar:[[-3,3.8],[-4.7,2.6],[-3.72,4.72]],
    jantar:[[.90,2.4],[3.2,2.4],[.65,1.65]],
    cozinha:[[3.2,2.4],[.90,2.4],[3.65,1.45]],
    lavabo:[[-1.60,.87],[-1.67,1.2],[-2.05,.58]]
  };
  const rooms=new WeakMap();
  const emitterLevels=new WeakMap();
  const reflectionCache=new Map();
  let currentEnvironment;
  const mirrorFinish=new THREE.MeshStandardMaterial({color:0xf5f5f2,metalness:.98,roughness:.07,envMapIntensity:1.12});
  const generator=new THREE.PMREMGenerator(renderer);
  const capture=new THREE.WebGLCubeRenderTarget(128,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
  const probe=new THREE.CubeCamera(.035,40,capture);
  const pos=new THREE.Vector3();

  function addContactShadows(root,floors,occluders){
    // Sombra de contato dos volumes fixos. As frentes móveis projetam sombras em tempo real.
    for(const floor of floors){
      const bounds=new THREE.Box3().setFromObject(floor),w=bounds.max.x-bounds.min.x,d=bounds.max.z-bounds.min.z;
      if(w<.02||d<.02)continue;
      const px=Math.min(200,1200/Math.max(w,d));
      const tile=document.createElement('canvas');
      tile.width=Math.ceil(w*px);tile.height=Math.ceil(d*px);
      const ctx=tile.getContext('2d');
      const masks=[.045,.095,.195].map(radius=>{
        const layer=document.createElement('canvas');layer.width=tile.width;layer.height=tile.height;
        return {layer,pen:layer.getContext('2d'),radius};
      });
      for(const b of occluders){
        const x=b.min.x-bounds.min.x,z=b.min.z-bounds.min.z,width=b.max.x-b.min.x,depth=b.max.z-b.min.z;
        if(x>w||z>d||x+width<0||z+depth<0)continue;
        const height=Math.max(0,b.min.y-bounds.max.y);
        const pen=masks[height<.12?0:height<.40?1:2].pen;
        pen.fillStyle='rgba(42,31,24,'+(.46/(1+height*5))+')';
        pen.fillRect((x-.014)*px,(z-.014)*px,(width+.028)*px,(depth+.028)*px);
      }
      for(const {layer,radius} of masks){ctx.filter='blur('+Math.ceil(radius*px)+'px)';ctx.drawImage(layer,0,0)}
      const tex=new THREE.CanvasTexture(tile);
      const surface=new THREE.MeshBasicMaterial({color:0x1e1912,alphaMap:null,map:tex,opacity:.67,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,toneMapped:false});
      const plane=new THREE.Mesh(new THREE.PlaneGeometry(w,d),surface);
      plane.name='Sombra de contato no piso';plane.rotation.x=-Math.PI/2;
      plane.position.set((bounds.max.x+bounds.min.x)/2,bounds.max.y+.00085,(bounds.max.z+bounds.min.z)/2);
      plane.raycast=()=>{};plane.renderOrder=-1;root.add(plane);
    }
  }
  function prepare(root){
    const floors=[],occluders=[],existing=[],mirrors=[],emitters=new Map();
    root.traverse(o=>{
      if(o.isPointLight){existing.push([o,o.intensity]);return}
      if(!o.isMesh)return;
      if(o.name.startsWith('Piso acabado')){floors.push(o);return}
      const m=o.material;
      if(m===tourMaterials.mirror||(m.roughness===.18&&m.metalness===.28)){o.material=mirrorFinish;mirrors.push(o)}
      if(m.emissive?.getHex() && m!==tourMaterials.sky && !emitters.has(m)){
        if(!emitterLevels.has(m))emitterLevels.set(m,m.emissiveIntensity);
        emitters.set(m,emitterLevels.get(m));
      }
      if(m.transparent||o.name.includes('Soleira')||/Porta de correr|Guarnição|Retorno do vão/.test(o.name))return;
      const b=new THREE.Box3().setFromObject(o);
      if(b.min.y>.72||b.min.y<-.09||b.max.y<.055)return;
      let parent=o;
      while(parent&&!parent.userData.tourAction)parent=parent.parent;
      if(!parent)occluders.push(b);
    });
    addContactShadows(root,floors,occluders);
    rooms.set(root,{existing,mirrors,emitters});
  }
  function setEnvironment(root,id,night,camera){
    const key=id+(night?'-noite':'-dia');
    if(currentEnvironment===key)return;
    currentEnvironment=key;
    let cached=reflectionCache.get(key);
    if(!cached){
      const mirrors=rooms.get(root).mirrors;
      const relevant=mirrors.filter(o=>{
        new THREE.Box3().setFromObject(o).getCenter(pos);return pos.distanceTo(camera.position)<3;
      });
      const nearMirror=relevant[0];
      if(nearMirror){
        new THREE.Box3().setFromObject(nearMirror).getCenter(probe.position);probe.position.lerp(camera.position,.17);
      }else probe.position.copy(camera.position);
      for(const o of mirrors)o.visible=false;
      scene.environment=null;
      probe.update(renderer,scene);
      cached=generator.fromCubemap(capture.texture);
      for(const o of mirrors)o.visible=true;
      if(reflectionCache.size>=4){
        const first=reflectionCache.keys().next().value;
        reflectionCache.get(first).dispose();reflectionCache.delete(first);
      }
      reflectionCache.set(key,cached);
    }
    scene.environment=cached.texture;
  }
  function apply(root,id,night,camera){
    const info=tourRooms[id],shared=sharedRoom(id);
    const indoor=['lavabo','closet','banho-suite','banho-social','corredor'].includes(id);
    const center=worldXZ(id,0,0);
    const spots=socialSpots[id]||[
      worldXZ(id,0,-info.size[1]*.27),worldXZ(id,0,info.size[1]*.27),worldXZ(id,0,-info.size[1]*.35)
    ];
    const [key,secondary,target]=spots;
    const ceiling=id==='closet'?2.49:2.45;
    down.position.set(key[0],ceiling-.07,key[1]);
    companion.position.set(secondary[0],ceiling-.16,secondary[1]);
    down.target.position.set(target[0],.67,target[1]);
    down.angle=shared&&!['lavabo','lavanderia'].includes(id)?1.04:.89;
    const sourceX=id==='office-stenio'?.28:-.96,sourceZ=id==='office-stenio'?.98:.48;
    const focal=shared?[target[0],target[1]]:center;
    sun.target.position.set(focal[0],.85,focal[1]);
    sun.position.copy(sun.target.position).add(new THREE.Vector3(sourceX*6.8,3.6,sourceZ*6.8));
    bounce.target.position.copy(sun.target.position);bounce.position.copy(bounce.target.position).add(new THREE.Vector3(2.2,2.7,-3.5));
    const span=shared?5.2:Math.max(info.size[0],info.size[1])*.80;
    Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.12,far:19});sun.shadow.camera.updateProjectionMatrix();
    sun.color.setHex(night?0xa1b6df:0xffe5c2);sun.intensity=night?.075:indoor?.22:1.36;
    sky.color.setHex(night?0xa6adc3:0xfff4e6);sky.groundColor.setHex(night?0x6f5547:0xb69a80);
    sky.intensity=night?.16:indoor?.46:.53;
    bounce.color.setHex(night?0xffb475:0xdce9ff);bounce.intensity=night?.13:.21;
    down.color.setHex(id==='closet'?0xffe3bd:0xffbe83);
    companion.color.setHex(id==='closet'?0xffe3bd:0xffc790);
    down.intensity=night?(id==='lavabo'?1.65:2.35):indoor?.96:.18;
    companion.intensity=night?.62:indoor?.38:.14;
    renderer.toneMappingExposure=night?.80:.85;
    scene.background.setHex(night?0x1f324c:0xc6dae1);
    tourMaterials.sky.color.setHex(night?0x0d192d:0xb0cbdc);
    tourMaterials.sky.emissive.setHex(night?0x1e365c:0xc7e4f1);
    tourMaterials.sky.emissiveIntensity=night?.39:.67;
    const data=rooms.get(root);
    for(const [lamp,initial] of data.existing)lamp.intensity=initial*(night?2:1);
    for(const [material,initial] of data.emitters)material.emissiveIntensity=night?Math.max(initial*1.45,1.05):initial;
    scene.updateMatrixWorld(true);
    setEnvironment(root,id,night,camera);
  }
  // Oclusão local em espaço de tela. Usa a profundidade da própria imagem em movimento,
  // assim os encontros entre duas portas ou uma gaveta aberta mantêm a sombra de contato.
  const depthSupported=renderer.capabilities.isWebGL2||renderer.extensions.has('WEBGL_depth_texture');
  const target=new THREE.WebGLRenderTarget(1,1,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
  target.texture.encoding=THREE.sRGBEncoding;
  target.depthTexture=new THREE.DepthTexture(1,1,renderer.capabilities.isWebGL2?THREE.UnsignedIntType:THREE.UnsignedShortType);
  const passScene=new THREE.Scene(),passCamera=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const resolution=new THREE.Vector2();
  const uniforms={image:{value:target.texture},depth:{value:target.depthTexture},
    invProjection:{value:new THREE.Matrix4()},lens:{value:new THREE.Vector2()},
    pixel:{value:new THREE.Vector2()}};
  const passMaterial=new THREE.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,toneMapped:false,
    vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      varying vec2 coord;
      uniform sampler2D image,depth;
      uniform mat4 invProjection;
      uniform vec2 lens,pixel;
      vec3 worldAt(vec2 uv){
        vec4 p=invProjection*vec4(uv*2.-1.,texture2D(depth,uv).x*2.-1.,1.);
        return p.xyz/p.w;
      }
      void main(){
        vec3 rgb=texture2D(image,coord).rgb;
        if(texture2D(depth,coord).x>.9999){gl_FragColor=vec4(rgb,1.);return;}
        vec3 c=worldAt(coord);
        vec3 dl=c-worldAt(coord-vec2(pixel.x,0.)),dr=worldAt(coord+vec2(pixel.x,0.))-c;
        vec3 db=c-worldAt(coord-vec2(0.,pixel.y)),dt=worldAt(coord+vec2(0.,pixel.y))-c;
        vec3 n=normalize(cross(abs(dl.z)<abs(dr.z)?dl:dr,abs(db.z)<abs(dt.z)?db:dt));
        vec2 reach=lens/max(.22,-c.z);
        float occlusion=0.;
        for(int i=0;i<8;i++){
          float angle=float(i)*.785398+.21;
          vec2 dir=vec2(cos(angle),sin(angle));
          for(int ring=1;ring<=2;ring++){
            float stride=ring==1?.040:.135;
            vec3 delta=worldAt(clamp(coord+reach*dir*stride,pixel,1.-pixel))-c;
            float dist=length(delta);
            float above=max(0.,dot(n,delta)-max(.002,-c.z*.0007));
            occlusion+=above/max(.012,dist)*(1.-smoothstep(stride,stride*3.,dist));
          }
        }
        float shade=clamp(1.-occlusion*.060,.70,1.);
        gl_FragColor=vec4(rgb*shade,1.);
      }`
  });
  const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),passMaterial);quad.frustumCulled=false;passScene.add(quad);
  function renderLive(camera){
    if(!depthSupported){renderer.render(scene,camera);return}
    renderer.getDrawingBufferSize(resolution);
    if(resolution.x!==target.width||resolution.y!==target.height){
      target.setSize(resolution.x,resolution.y);uniforms.pixel.value.set(1/resolution.x,1/resolution.y);
    }
    uniforms.lens.value.set(camera.projectionMatrix.elements[0]*.5,camera.projectionMatrix.elements[5]*.5);
    uniforms.invProjection.value.copy(camera.projectionMatrixInverse);
    renderer.setRenderTarget(target);renderer.render(scene,camera);
    renderer.setRenderTarget(null);renderer.render(passScene,passCamera);
  }
  return {prepare,apply,renderLive};
}
