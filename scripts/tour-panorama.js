// Panorama equiretangular de uma estação. A malha 3D continua disponível para apontar as frentes.
function criarPanoramasTour(renderer,camera,redesenhar,aoFalhar){
  const indice=JSON.parse(document.getElementById('panoramas').textContent);
  const loader=new THREE.TextureLoader(),cache=new Map(),scene=new THREE.Scene();
  const quadCamera=new THREE.Camera();
  let selected=null,exibida=null,enabled=false;
  const material=new THREE.ShaderMaterial({
    depthTest:false,depthWrite:false,toneMapped:false,
    uniforms:{photo:{value:null},view:{value:new THREE.Matrix3()},lens:{value:new THREE.Vector2()}},
    vertexShader:'varying vec2 coord; void main(){coord=position.xy;gl_Position=vec4(coord,0.,1.);}',
    fragmentShader:`uniform sampler2D photo;uniform mat3 view;uniform vec2 lens;varying vec2 coord;
      void main(){
        vec3 dir=normalize(view*vec3(coord*lens,-1.));
        vec2 uv=vec2(.5+atan(dir.x,-dir.z)/6.28318530718,.5+asin(clamp(dir.y,-1.,1.))/3.14159265359);
        gl_FragColor=texture2D(photo,uv);
      }`
  });
  const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),material);quad.frustumCulled=false;scene.add(quad);
  function evict(){
    for(const [key,entry] of cache){
      if(cache.size<=3)break;
      if(key!==selected&&key!==exibida&&entry.loaded){entry.texture.dispose();cache.delete(key)}
    }
  }
  function show(id,noite){
    selected=null;enabled=Boolean(indice[id]);if(!enabled)return;
    if(exibida&&!exibida.startsWith(id+'/'))exibida=null;
    const mode=noite?'noite':'dia',key=id+'/'+mode;selected=key;
    if(cache.has(key)){const entry=cache.get(key);cache.delete(key);cache.set(key,entry);return}
    const entry={loaded:false};cache.set(key,entry);
    entry.texture=loader.load('data:image/jpeg;base64,'+indice[id][mode],()=>{
      entry.loaded=true;evict();redesenhar();
    },undefined,()=>{cache.delete(key);entry.texture.dispose();if(selected===key){enabled=false;aoFalhar()}redesenhar()});
    entry.texture.wrapS=THREE.RepeatWrapping;entry.texture.minFilter=THREE.LinearFilter;
    entry.texture.generateMipmaps=false;
  }
  function render(){
    if(cache.get(selected)?.loaded)exibida=selected;
    const entry=cache.get(exibida);
    if(!enabled||!entry?.loaded)return false;
    const lens=Math.tan(THREE.MathUtils.degToRad(camera.fov)/2);
    material.uniforms.photo.value=entry.texture;
    material.uniforms.view.value.setFromMatrix4(camera.matrixWorld);
    material.uniforms.lens.value.set(lens*camera.aspect,lens);
    renderer.render(scene,quadCamera);return true;
  }
  return {show,render,available:id=>Boolean(indice[id]),hide:()=>{enabled=false;selected=null;exibida=null}};
}
