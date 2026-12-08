(() => {
  const $=q=>document.querySelector(q), canvas=$('.stage'), viewport=$('main'), select=$('#room');
  const roomIds=Object.keys(tourRooms), sets=new Map(), actions=[], passageStates=new Map(), keys=new Set(), portals=[];
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(74,1,.028,65);
  scene.background=new THREE.Color(0xd1dedf);camera.rotation.order='YXZ';
  let renderer;
  try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}
  catch(e){$('#error').hidden=false;$('#error').textContent='O navegador não conseguiu iniciar o 3D. Ative a aceleração gráfica ou abra o arquivo no Edge ou Chrome.';return}
  renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.91;
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  const lighting=createTourLighting(scene,renderer);
  const panoramas=criarPanoramasTour(renderer,camera,redraw,()=>{
    modoRender(false);report('Não foi possível ler a panorâmica. A visita continua em 3D.');
  });
  let preferPanorama=true,panoramaAtivo=false;
  let night=false;
  let id,stage,yaw=0,pitch=0,frame=0,last=0,drag=null,statusTimer,changeToken=0;
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const ray=new THREE.Raycaster(),pick=new THREE.Vector2(),vector=new THREE.Vector3();
  const clamp=THREE.MathUtils.clamp;
  function redraw(){if(!frame)frame=requestAnimationFrame(draw)}
  window.requestTourDraw=redraw;
  THREE.DefaultLoadingManager.onLoad=redraw;
  function fit(){
    const {width:w,height:h}=viewport.getBoundingClientRect();renderer.setSize(w,h,false);
    camera.aspect=w/Math.max(h,1);
    const horizontal=Math.tan(THREE.MathUtils.degToRad(50));
    camera.fov=Math.min(74,THREE.MathUtils.radToDeg(2*Math.atan(horizontal/camera.aspect)));
    camera.updateProjectionMatrix();redraw();
  }
  function report(msg){clearTimeout(statusTimer);$('.state').textContent=msg;if(msg)statusTimer=setTimeout(()=>{$('.state').textContent=''},3200)}
  function resetEye(){
    const r=tourRooms[id], [x,z]=worldXZ(id,...r.eye), [tx,tz]=worldXZ(id,...r.look);
    camera.position.set(x,r.eyeHeight??(id==='lavabo'?1.47:1.55),z);
    yaw=Math.atan2(x-tx,z-tz);pitch=tourRooms[id].pitch??-.23;
    updateCamera();redraw();
  }
  function updateCamera(){camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateMatrixWorld()}
  function decorForWalking(b,id){
    if(id==='corredor'){
      for(const x of [-.99,0,.99])b.box('Spot do corredor',x,2.459,0,.085,.012,.085,'light');
    }
  }
  async function build(key){
    const root=new THREE.Group();scene.add(root);root.visible=false;const entry={root,ready:null};sets.set(key,entry);
    if(key==='social'){
      const b=tourBuilder(root,'jantar',10.7,6.1,actions);socialShell(b);
      const c=b.group(3.22,0,2.15,-Math.PI/2);montarServico('cozinha',tourBuilder(c,'cozinha',3.05,3.50,actions));
      for(const [name,[x,z]] of Object.entries(attachedRooms)){
        const other=tourBuilder(b.group(x,0,z,Math.PI),name,...tourRooms[name].size,actions);
        tourShell(name,other);montarServico(name,other);
      }
      entry.ready=montarSocial(b);
    }else{
      const r=tourRooms[key],b=tourBuilder(root,key,...r.size,actions);
      tourShell(key,b);montarIntimos(key,b);montarServico(key,b);decorForWalking(b,key);
    }
    await entry.ready;root.updateMatrixWorld(true);
    root.traverse(o=>{
      if(!o.isMesh)return;
      o.receiveShadow=true;
      if(o.name && !/Forro|Fechamento|Envoltória|Piso acabado|caixilho|cenário/i.test(o.name) && !o.material.transparent)o.castShadow=true;
    });
    lighting.prepare(root);
    return entry;
  }
  function roomActions(){return actions.filter(a=>(a.o.userData.comodo||a.room)===id)}
  function modoRender(ativar,voltarAoPonto=false){
    panoramaAtivo=Boolean(ativar&&panoramas.available(id));
    $('#renderMode').disabled=!panoramas.available(id);
    $('#renderMode').setAttribute('aria-pressed',String(panoramaAtivo));
    $('#liveMode').setAttribute('aria-pressed',String(!panoramaAtivo));
    if(panoramaAtivo){
      if(voltarAoPonto){const [x,z]=worldXZ(id,...tourRooms[id].eye);camera.position.set(x,tourRooms[id].eyeHeight??(id==='lavabo'?1.47:1.55),z);updateCamera()}
      panoramas.show(id,night);
    }else panoramas.hide();
    $('#instructions').textContent=panoramaAtivo?'Arraste para olhar em 360°. A vista renderizada mostra os móveis fechados. Caminhar ou abrir uma frente ativa o 3D interativo.':'Arraste para olhar ao redor. Caminhe pelas setas ou com W A S D. Clique nas portas e gavetas para abrir.';
    redraw();
  }
  function updateLighting(){
    if(stage)lighting.apply(stage,id,night,camera);
    const button=$('#lightMode');
    button.setAttribute('aria-pressed',String(night));
    button.textContent=night?'Dia':'Noite';
    button.setAttribute('aria-label',night?'Mudar para luz do dia':'Mudar para luz da noite');
    if(panoramaAtivo)panoramas.show(id,night);
    redraw();
  }
  function makePortalLinks(){
    $('.links').replaceChildren();portals.length=0;
    for(const [to,lx,lz] of doorsByRoom[id]){
      const [x,z]=worldXZ(id,lx,lz);
      const btn=document.createElement('button');btn.className='way';btn.textContent='› '+tourRooms[to].title;
      btn.setAttribute('aria-label','Ir para '+tourRooms[to].title);btn.onclick=()=>enter(to);
      $('.links').append(btn);portals.push({to,x,z,btn});
    }
  }
  async function enter(next,walking=false){
    if(!Object.hasOwn(tourRooms,next))return;
    const token=++changeToken;id=next;if(!walking)keys.clear();drag=null;
    document.querySelectorAll('dialog[open]').forEach(d=>d.close());select.value=id;
    const r=tourRooms[id];$('#zone').textContent=r.zone;$('#current').textContent=r.title;
    const key=sharedRoom(id)?'social':id;stage=undefined;
    for(const s of sets.values())s.root.visible=false;
    const result=sets.get(key)||await build(key);await result.ready;
    if(changeToken!==token)return;
    stage=result.root;stage.visible=true;
    for(const a of actions)if(a.passage&&passageStates.has(a.passage)){
      a.progress=a.target=passageStates.get(a.passage);a.o[a.prop][a.axis]=a.target?a.open:a.closed;
    }
    stage.updateMatrixWorld(true);if(!walking)resetEye();
    modoRender(!walking&&preferPanorama&&!roomActions().some(a=>a.target));updateLighting();makePortalLinks();
    $('#details').textContent=roomActions().length?'Móveis do ambiente':'Sobre o ambiente';
    document.querySelectorAll('[data-room]').forEach(e=>e.classList.toggle('current',e.dataset.room===id));
    if(location.hash.slice(1)!==id)history.replaceState(null,'','#'+id);
    report('');redraw();
  }
  function toggle(a){
    if(!a)return;
    if(panoramaAtivo)modoRender(false);
    a.target=1-a.target;
    if(a.passage)passageStates.set(a.passage,a.target);
    if(a.target){
      const need=a.name.startsWith('Despensa · gaveta')?'Despensa · porta':
        /^Guarda-roupa (\d+) · gaveta/.test(a.name)?'Guarda-roupa · porta principal '+a.name.match(/(\d+)/)[1]:
        a.name.includes('compartimento de tênis')?'Guarda-roupa · porta principal 3':null;
      const parent=need&&actions.find(q=>q.name===need);if(parent)parent.target=1;
    }
    report(a.name+' · '+(a.target?'abrindo':'fechando'));redraw();
  }
  function pickAction(cx,cy){
    if(!stage)return;
    const rect=canvas.getBoundingClientRect();pick.set((cx-rect.left)/rect.width*2-1,1-(cy-rect.top)/rect.height*2);ray.setFromCamera(pick,camera);
    for(const hit of ray.intersectObjects(stage.children,true)){
      let o=hit.object,shown=true,a;while(o){if(!o.visible)shown=false;if(!a&&o.userData.tourAction)a=o.userData.tourAction;o=o.parent}
      if(!shown)continue;if(a)return a;if(!hit.object.material?.transparent)break;
    }
  }
  function inspect(){
    const r=tourRooms[id];$('#ftitle').textContent=r.title;$('#note').textContent=r.note;$('#credit').textContent=r.source;
    const list=$('.fronts');list.replaceChildren();
    for(const a of roomActions()){
      const btn=document.createElement('button');btn.textContent=(a.target?'Fechar · ':'Abrir · ')+a.name;
      btn.setAttribute('aria-pressed',!!a.target);
      btn.onclick=()=>{
        $('#furnitureDlg').close();
        const p=new THREE.Box3().setFromObject(a.o).getCenter(new THREE.Vector3()).sub(camera.position);
        yaw=Math.atan2(-p.x,-p.z);pitch=clamp(Math.atan2(p.y,Math.hypot(p.x,p.z)),-1.34,1.34);updateCamera();toggle(a);
      };list.append(btn);
    }
    $('#furnitureDlg').showModal();
  }
  function linksPosition(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    for(const {btn,x,z} of portals){
      vector.set(x,1.24,z).project(camera);
      const visible=vector.z>0&&vector.z<1&&Math.abs(vector.x)<.88&&Math.abs(vector.y)<.85;
      btn.hidden=!visible;
      if(visible){btn.style.left=((vector.x+1)*w/2)+'px';btn.style.top=((1-vector.y)*h/2)+'px'}
    }
  }
  const testRay=new THREE.Raycaster();
  function blocked(dx,dz){
    const delta=Math.hypot(dx,dz);if(delta===0)return false;
    const dir=new THREE.Vector3(dx/delta,0,dz/delta);testRay.far=delta+.11;
    for(const h of [.57,1.12]){
      testRay.set(new THREE.Vector3(camera.position.x,h,camera.position.z),dir);
      for(const hit of testRay.intersectObjects(stage.children,true)){
        let o=hit.object;while(o&&o.visible)o=o.parent;if(!o)return true;
      }
    }
    return false;
  }
  function step(dx,dz){
    if(panoramaAtivo)modoRender(false);
    const x=camera.position.x+dx,z=camera.position.z+dz;
    // Entrar por um limiar usa a mesma ligação exibida na planta e na cena.
    for(const p of portals){
      const dist=Math.hypot(x-p.x,z-p.z);
      if(sharedRoom(id)&&sharedRoom(p.to))continue;
      if(dist<.22 && dist<Math.hypot(camera.position.x-p.x,camera.position.z-p.z)-.005){enter(p.to);return}
    }
    let dest=id;
    if(sharedRoom(id)){
      if(x<=-5.57&&x>=-8.22&&z>=2.70&&z<=5.93)dest='varanda';
      else if(x>=4.96&&x<=9.48&&z>=.01&&z<=1.49)dest='lavanderia';
      else if(x>=-5.57&&x<=-.84&&z>=1.76&&z<=5.29)dest='estar';
      else if(x>=-.96&&x<=4.96&&z>=-.02&&z<=4.04)dest=x>2.12?'cozinha':'jantar';
      else if(x>=-2.3&&x<-.96&&z>=.04&&z<=1.76)dest='lavabo';
      else return;
    }else{
      const [w,d]=tourRooms[id].size;
      const right=id==='office-stenio'&&z>.89?1.85:w/2;
      if(x < -w/2+.11 || x > right-.11 || Math.abs(z)>d/2-.11)return;
    }
    if(!blocked(dx,dz)){camera.position.x=x;camera.position.z=z;if(dest!==id)enter(dest,true)}
  }
  function draw(now){
    frame=0;const dt=Math.min(.05,(now-last)/1000||.016);last=now;let moving=false;
    for(const a of actions){
      if(a.progress===a.target)continue;
      const d=a.target-a.progress;a.progress+=Math.sign(d)*Math.min(Math.abs(d),reduced?1:dt*2.35);
      const f=a.progress*a.progress*(3-2*a.progress);a.o[a.prop][a.axis]=a.closed+(a.open-a.closed)*f;moving=true;
    }
    if(stage&&keys.size){
      const f=Number(keys.has('w')||keys.has('ArrowUp'))-Number(keys.has('s')||keys.has('ArrowDown'));
      const l=Number(keys.has('d'))-Number(keys.has('a'));
      yaw+=(Number(keys.has('ArrowLeft'))-Number(keys.has('ArrowRight')))*dt*1.45;
      const scale=dt*1.45/Math.max(1,Math.hypot(f,l));
      if(f||l)step((-Math.sin(yaw)*f+Math.cos(yaw)*l)*scale,(-Math.cos(yaw)*f-Math.sin(yaw)*l)*scale);
      updateCamera();moving=true;
    }
    if(stage){linksPosition();if(!panoramaAtivo||!panoramas.render())lighting.renderLive(camera)}
    if(moving)redraw();
  }
  for(const [i,k] of roomIds.entries()){
    const r=tourRooms[k];select.add(new Option(r.title,k));
    const pin=document.createElement('button');pin.className='pin';pin.textContent=i+1;pin.dataset.room=k;pin.title=r.title;pin.setAttribute('aria-label',r.title);
    pin.style.left=(r.map[0]-83)/731*100+'%';pin.style.top=(r.map[1]-123)/418*100+'%';pin.onclick=()=>enter(k);$('.map').append(pin);
    const link=document.createElement('button');link.textContent=(i+1)+' · '+r.title;link.dataset.room=k;link.onclick=()=>enter(k);$('.rooms').append(link);
  }
  select.onchange=()=>enter(select.value);$('#prev').onclick=()=>enter(roomIds[(roomIds.indexOf(id)+roomIds.length-1)%roomIds.length]);$('#next').onclick=()=>enter(roomIds[(roomIds.indexOf(id)+1)%roomIds.length]);
  $('#renderMode').onclick=()=>{preferPanorama=true;modoRender(true,true)};
  $('#liveMode').onclick=()=>{preferPanorama=false;modoRender(false)};
  $('#reset').onclick=resetEye;$('#mapBtn').onclick=()=>$('#mapDlg').showModal();$('#details').onclick=inspect;
  $('#zoomPlanta').onclick=function(){
    const ampliar=this.getAttribute('aria-pressed')==='false';
    this.setAttribute('aria-pressed',String(ampliar));
    this.setAttribute('aria-label',ampliar?'Reduzir planta cotada':'Ampliar planta cotada');
    this.style.width=ampliar?'1900px':'100%';
    this.style.maxWidth=ampliar?'none':'100%';
  };
  $('#lightMode').onclick=()=>{night=!night;updateLighting()};
  for(const d of document.querySelectorAll('dialog')){d.querySelector('[data-close]').onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()}}
  canvas.onpointerdown=e=>{if(!stage||!e.isPrimary||e.button!==0)return;canvas.focus();drag={x:e.clientX,y:e.clientY,u:e.clientX,v:e.clientY,moved:false};canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{
    if(!drag){if(e.pointerType==='mouse'&&stage){const a=pickAction(e.clientX,e.clientY);canvas.style.cursor=a?'pointer':'grab';canvas.title=a?(a.target?'Fechar · ':'Abrir · ')+a.name:''}return}const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(e.clientX-drag.u,e.clientY-drag.v)>4)drag.moved=true;
    if(drag.moved){yaw+=dx*.005;pitch=clamp(pitch+dy*.0047,-1.49,1.49);updateCamera();redraw()}
    drag.x=e.clientX;drag.y=e.clientY;
  };
  canvas.onpointerup=e=>{if(drag&&!drag.moved)toggle(pickAction(e.clientX,e.clientY));drag=null};
  canvas.onpointercancel=()=>drag=null;
  const accepted=['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
  function key(e){return e.key.length===1?e.key.toLowerCase():e.key}
  window.onkeydown=e=>{if(document.querySelector('dialog[open]')||e.target.tagName==='SELECT'||e.ctrlKey||e.metaKey||!accepted.includes(key(e)))return;e.preventDefault();keys.add(key(e));redraw()};
  window.onkeyup=e=>keys.delete(key(e));window.onblur=()=>{keys.clear();drag=null};
  for(const btn of document.querySelectorAll('[data-walk]')){
    btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);keys.add(btn.dataset.walk);redraw()};
    btn.onlostpointercapture=btn.onpointerup=btn.onpointercancel=()=>keys.delete(btn.dataset.walk);
    btn.onclick=e=>{if(e.detail===0){keys.add(btn.dataset.walk);redraw();setTimeout(()=>keys.delete(btn.dataset.walk),180)}};
  }
  window.addEventListener('hashchange',()=>{if(tourRooms[location.hash.slice(1)])enter(location.hash.slice(1))});
  new ResizeObserver(fit).observe(viewport);fit();
  enter(tourRooms[location.hash.slice(1)]?location.hash.slice(1):'estar').catch(e=>{$('#error').hidden=false;$('#error').textContent='Falha ao carregar o tour. '+e.message;console.error(e)});
})();
