function iniciarMontagem() {
  const el = id => document.getElementById(id);
  const canvas = el("modelo");
  let renderer;
  try { renderer = new THREE.WebGLRenderer({canvas, antialias:true}); }
  catch {
    el("tip").hidden=false;
    el("tip").textContent="O 3D precisa de WebGL e da pasta viewer ao lado deste arquivo.";
    document.querySelectorAll(".layout button,.layout select").forEach(c => c.disabled=true);
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.outputEncoding=THREE.sRGBEncoding;
  const scene=new THREE.Scene();
  scene.background=new THREE.Color(0xf0ece2);
  const camera=new THREE.OrthographicCamera(-3,3,2,-2,.02,100);
  const controls=new THREE.OrbitControls(camera,canvas);
  controls.enableDamping=true;
  scene.add(new THREE.HemisphereLight(0xfff9ed,0xc1ad94,1.22));
  const sun=new THREE.DirectionalLight(0xfff7e9,1.05);
  sun.position.set(-2,6,4); scene.add(sun);
  const {M,box}=materiaisMesa(renderer,scene,DATA.amostra);
  const modelo=construirMesa(scene,M,box,DATA.geo);
  modelo.buildMesa(700);
  const vec=(x,y,z)=>new THREE.Vector3(x,y,z);
  const specs=new Map(DATA.pecas.map(p=>[p.codigo,p]));
  const grupos=new Map();
  // Indexar a geometria fechada em coordenadas de mundo antes de separar os conjuntos.
  scene.updateMatrixWorld(true);
  function adicionar(chave,mesh,codigo,tipo) {
    if (!grupos.has(chave)) grupos.set(chave,{meshes:[],codigo,tipo});
    grupos.get(chave).meshes.push(mesh);
  }
  scene.traverse(obj=>{
    if(!obj.isMesh) return;
    if(obj.userData.peca) adicionar(obj.uuid,obj,obj.userData.peca,"MDF");
    else if(obj.userData.trilho) adicionar("trilho/"+obj.userData.trilho,obj,0,"Corrediça");
    else if(obj.parent.userData.baseEletrica) adicionar("base",obj,0,"Base elétrica");
  });
  // Envoltórias esquemáticas para o caneco, o braço e o calço em cada porta fechada.
  for(const dir of [false,true]) for(const z of [170,505]) {
    const chave="dobradiça/"+dir+"/"+z;
    const X=x=>dir?3000-x:x;
    function metal(x1,x2,y1,y2,z1,z2) {
      const xs=[X(x1),X(x2)].sort((a,b)=>a-b);
      adicionar(chave,box(xs[0],xs[1],y1,y2,z1,z2,M.metal),0,"Dobradiça");
    }
    const caneco=new THREE.Mesh(new THREE.CylinderGeometry(.0175,.0175,.0113,24),M.metal);
    caneco.rotation.x=Math.PI/2;
    caneco.position.set(X(722.5)/1000,z/1000,.00765);
    scene.add(caneco); adicionar(chave,caneco,0,"Dobradiça");
    metal(718,730,24,51,z-20,z+20);
    metal(714,725,-2,37,z-6,z+6);
  }
  scene.updateMatrixWorld(true);
  const itens=[], clicaveis=[];
  for(const entrada of grupos.values()) {
    const {meshes,codigo,tipo}=entrada;
    const limites=new THREE.Box3();
    for(const m of meshes) limites.union(new THREE.Box3().setFromObject(m));
    const destino=limites.getCenter(new THREE.Vector3());
    const grupo=new THREE.Group();
    grupo.position.copy(destino); scene.add(grupo);
    for(const m of meshes) grupo.attach(m);
    const x=destino.x,y=destino.y,z=destino.z;
    const direita=x>1.5, sinal=direita?1:-1;
    const lado=direita?"direito":"esquerdo";
    const eGaveta=(codigo>=8 && codigo<=12)||tipo==="Corrediça";
    const superior=eGaveta && (tipo==="Corrediça"?y>.26:y>.28);
    let modulo, detalhe="", deslocamento, nome=specs.get(codigo)?.peca || tipo;
    if(codigo===1 || tipo==="Base elétrica") {
      modulo="Mesa central"; deslocamento=codigo===1?vec(0,1.0,0):vec(0,.10,-.57);
    } else if(eGaveta) {
      modulo="Gaveta "+(superior?"superior":"inferior")+" · "+lado;
      const centroX=direita?2.8:.2;
      deslocamento=vec(sinal*.86+(x-centroX)*1.9,superior?.58:-.62,superior?1.06:1.62);
      if(codigo===8) deslocamento.z+=.60;
      if(codigo===10) deslocamento.z+=.28;
      if(codigo===11) deslocamento.z-=.32;
      if(codigo===12) deslocamento.y-=.31;
      if(codigo===9||tipo==="Corrediça") detalhe=x<centroX?"lado esquerdo":"lado direito";
      if(tipo==="Corrediça") {deslocamento.y-=.36; deslocamento.x+=(x<centroX?-.22:.22);}
    } else if(codigo>=15||tipo==="Dobradiça") {
      modulo="Armário "+lado;
      deslocamento=vec(sinal*.07,(y-.3)*1.23+.13,(z+.35)*1.25);
      if(codigo===20) deslocamento.z+=.62;
      if(codigo===21) deslocamento.x-=sinal*.40;
      if(codigo===15) deslocamento.x+=sinal*.13;
      if(codigo===22) deslocamento.y+=.33;
      if(codigo===24) {deslocamento.y+=.28;deslocamento.z+=.32;}
      if(codigo===25||codigo===26) deslocamento.z+=.12;
      if(codigo===16) {detalhe=y<.15?"base":y<.4?"prateleira inferior":"prateleira superior";nome=detalhe.charAt(0).toUpperCase()+detalhe.slice(1);}
      if(codigo===18) detalhe=z>-.35?"dianteira":"traseira";
      if(tipo==="Dobradiça") {detalhe=y>.35?"superior":"inferior";deslocamento.z+=.35;deslocamento.x-=sinal*.23;}
    } else {
      modulo="Gaveteiro "+lado;
      deslocamento=vec(sinal*1.37+(x-(direita?2.8:.2))*2.3,(y-.30)*1.55,(z+.35)*1.65-.68);
      if(codigo===3) detalhe=x<(direita?2.8:.2)?"lateral esquerda":"lateral direita";
      if(codigo===2) deslocamento.y+=.34;
      if(codigo===13||codigo===14) deslocamento.z+=.22;
    }
    const solta=destino.clone().add(deslocamento);
    const rotulo=codigo?"MB-"+String(codigo).padStart(2,"0"):tipo==="Corrediça"?"UniHide 500":tipo==="Dobradiça"?"TN Click":"Elevate Ultra";
    const item={grupo,codigo,tipo,nome,modulo,detalhe,destino,solta,limites,rotulo,montada:false};
    for(const m of meshes) {m.userData.item=item;clicaveis.push(m);}
    grupo.position.copy(solta); itens.push(item);
  }
  const ordem=["Mesa central","Gaveteiro esquerdo","Gaveta superior · esquerdo","Gaveta inferior · esquerdo","Armário esquerdo",
               "Gaveteiro direito","Gaveta superior · direito","Gaveta inferior · direito","Armário direito"];
  itens.sort((a,b)=>ordem.indexOf(a.modulo)-ordem.indexOf(b.modulo)||(a.codigo||99)-(b.codigo||99));
  function descrever(i) {return i.rotulo+" · "+i.nome+(i.detalhe?" · "+i.detalhe:"");}
  const ghostMaterial=new THREE.LineBasicMaterial({color:0x947f64,transparent:true,opacity:.23,depthWrite:false});
  // Um contorno discreto na posição final permite ler a mesa durante a montagem.
  for(const i of itens) {
    if(!i.codigo) continue;
    const m=i.grupo.children[0],linha=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry),ghostMaterial);
    linha.position.copy(i.destino);linha.quaternion.copy(m.quaternion);scene.add(linha);i.contorno=linha;
  }
  const hardware={
    "Corrediça":["FGVTN UniHide Slowmotion · 500 mm","Uma das duas guias da gaveta, com engate. Aço e componentes de engate. Curso de referência de 485 ± 3 mm pela bula. Conferir posição do gancho e do engate do lado indicado."],
    "Dobradiça":["FGVTN TN Click Slow Easy reta","Conjunto com calço de 0 mm. Caneco de 35 mm. A posição vertical é de estudo. A folha de 18 mm recobre a lateral em 15 mm."],
    "Base elétrica":["Elevate Ultra · conjunto ilustrativo","Base de dois motores representada como conjunto. Sapatas de 600 mm no piso. O tampo acabado tem mínimo de 700 mm. Confirmar montagem e reset na versão entregue."]
  };
  const operacoes={
    1:"Face inferior. Transferir o desenho da base e do comando da geração fornecida. Confirmar distâncias às bordas e profundidade útil no tampo de 18 mm.",
    2:"Face inferior. Uniões às duas laterais conforme ferragens de montagem escolhidas.",
    3:"Face interna, com mão espelhada. Referência dianteira de 37 mm na bula do trilho. Conferir linhas das duas gavetas e interferência com minifix e cavilhas.",
    4:"Uniões nas extremidades e fixações do rodapé. Face inferior a 80 mm do piso.",
    5:"Fixação pelo interior do gaveteiro. Conferir posição dos niveladores.",
    6:"Uniões nas extremidades e fixação do friso pela face inferior. Preservar o recuo frontal da pega.",
    7:"Fixadores internos. Confirmar posição nos suportes e acabamento da face voltada para o nicho.",
    8:"Fixação pelo verso da frente. Conferir posição e comprimento útil junto à frente interna da gaveta.",
    9:"Canal na face interna. Engaste nominal de 7 mm. A largura depende da espessura medida do fundo. Conferir mão e pontos do gatilho.",
    10:"Canal na face interna para receber a borda dianteira do fundo. Compatibilizar uniões da caixa, engates e fixação da frente decorativa.",
    11:"Face traseira. A bula identifica dois pontos de Ø7 mm para os ganchos. Conferir referências verticais no conjunto com o fundo de 6 mm.",
    12:"Encaixe nas laterais e frente interna. Borda traseira sob a traseira rebaixada. Conferir fixações fora do curso das guias.",
    13:"Fixação sob o piso do nicho. Conferir a união e a borda para contato da mão.",
    14:"União às laterais. A revisão M deixa a borda inferior a 256 mm. Folga calculada de 6 mm acima da gaveta na regulagem máxima.",
    15:"Uniões das prateleiras, tampo fixo e travessas em faces opostas. Conferir comprimentos e alternar posições coincidentes.",
    16:"Fixações nas extremidades. Conferir a mão da lateral compartilhada junto ao gaveteiro.",
    18:"Uniões de extremidade. Preservar a passagem da coluna e o espaço dos braços das dobradiças.",
    19:"Fixação por trás dos nichos. Conferir o suporte para o MDF de 6 mm.",
    20:"Face interna. Canecos Ø35 × 11,3 mm. Centros a 22,5 mm da borda das dobradiças. Proposta de eixos a 90 e 425 mm acima da base da folha, espelhados entre portas.",
    21:"Face voltada ao pé. Linha do calço a 37 mm da frente do corpo e entre-eixos de 32 mm na ficha FGVTN. Cruzar as alturas com travessas e motor fornecido.",
    22:"Uniões na ala fixa. A fixação da testeira deve ficar fora da trajetória do tampo móvel.",
    23:"Fixação desmontável nas laterais. A posição da sapata real determina o espaço disponível para os suportes.",
    24:"Fixar à ala fixa e à divisória. Detalhar o apoio da ponta sobre o canal técnico.",
    25:"Fixar à caixa das prateleiras, atrás da faixa de pega. Conferir profundidade útil em amostra.",
    26:"Fixar à marcenaria do compartimento técnico. Reservar o espaço do quadro móvel e dos cabos."
  };
  const modulo=el("modulo"), unidade=el("unidade");
  for(const m of ["Todos os módulos",...ordem])modulo.add(new Option(m,m));
  let atual,mostrados=[],realce=null;
  function selecionar(i) {
    atual=i;unidade.value=String(itens.indexOf(i));el("codigo").textContent=i.rotulo+" / "+i.modulo;
    el("nome").textContent=i.nome+(i.detalhe?" · "+i.detalhe:"");
    const p=specs.get(i.codigo);
    const dados=p?[["Medida acabada",p.c+" × "+p.l+" × "+p.espessura+" mm"],["Material",p.mat],["Veio e fita","Veio ao longo de C. "+(p.fitas?"Fita de 0,4 mm em "+p.fitas+".":"Sem fita prevista.")],["Nesta mesa",p.qtd+" "+(p.qtd===1?"unidade":"unidades")+" deste código"],["Encaixe",p.obs]]
      :[["Ferragem",hardware[i.tipo][0]],["Aplicação",hardware[i.tipo][1]]];
    if(p)dados.push(["Furação e uniões",operacoes[i.codigo]]);
    const ficha=el("ficha");ficha.replaceChildren();
    for(const [k,v] of dados){const dt=document.createElement("dt"),dd=document.createElement("dd");dt.textContent=k;dd.textContent=v;ficha.append(dt,dd);}
    if(i.codigo===20) {
      const esquerda=i.modulo==="Armário esquerdo";
      const x=esquerda?23.6:130.4;
      const desenho=document.createElement("div");
      desenho.innerHTML=`<svg viewBox="0 0 252 231" role="img" aria-label="Verso da porta com dois centros propostos a 90 e 425 milímetros da borda inferior.">
        <rect x="16" y="12" width="122" height="203" fill="#e5d7bf" stroke="#79674f"/>
        <g fill="#fffaf1" stroke="#34594d" stroke-width="1.5"><circle cx="${x}" cy="63" r="6.2"/><circle cx="${x}" cy="183" r="6.2"/></g>
        <g stroke="#79674f" fill="none" stroke-dasharray="2 3"><path d="M${x+8} 63 H154 M${x+8} 183 H154 M138 215 H154"/></g>
        <g font-family="Segoe UI,sans-serif" font-size="11" fill="#40362c"><text x="158" y="66">425 mm</text><text x="158" y="186">90 mm</text><text x="158" y="218">Base · 0 mm</text></g></svg>`;
      const dt=document.createElement("dt"),dd=document.createElement("dd");
      dt.textContent="Verso da porta · eixos propostos";dd.append(desenho);ficha.append(dt,dd);
    }
    if(realce){scene.remove(realce);realce.geometry.dispose();realce.material.dispose();}
    realce=new THREE.BoxHelper(i.grupo,0x447b69);scene.add(realce);atualizarEstado();
  }
  function atualizarEstado() {
    const n=itens.filter(i=>i.montada).length;
    el("contagem").textContent=n+" de "+itens.length+" montadas";
    el("alternar").textContent=atual?.montada?"Separar peça":"Montar peça";
    for(const o of unidade.options){const i=itens[+o.value];o.text=(i.montada?"✓ ":"")+descrever(i);}
    for(const i of itens)if(i.contorno)i.contorno.visible=i.grupo.visible&&!i.montada;
  }
  function enquadrar() {
    const bounds=new THREE.Box3();
    for(const i of mostrados){
      bounds.union(i.limites);
      if(!i.montada)bounds.union(i.limites.clone().translate(i.solta.clone().sub(i.destino)));
    }
    const centro=bounds.getCenter(new THREE.Vector3());
    camera.position.copy(centro).add(vec(2,1.55,4.2).normalize().multiplyScalar(12));
    controls.target.copy(centro);camera.up.set(0,1,0);camera.lookAt(centro);camera.updateMatrixWorld();
    let w=0,h=0;
    for(const i of mostrados) {
      for(const shift of [vec(0,0,0),i.montada?vec(0,0,0):i.solta.clone().sub(i.destino)]){
        for(const x of [i.limites.min.x,i.limites.max.x])for(const y of [i.limites.min.y,i.limites.max.y])for(const z of [i.limites.min.z,i.limites.max.z]){
          const p=camera.worldToLocal(vec(x,y,z).add(shift));w=Math.max(w,Math.abs(p.x));h=Math.max(h,Math.abs(p.y));
        }
      }
    }
    const aspect=canvas.clientWidth/canvas.clientHeight;
    const hh=Math.max(.24,h,w/aspect)*1.10;
    camera.left=-hh*aspect;camera.right=hh*aspect;camera.top=hh;camera.bottom=-hh;camera.zoom=1;camera.updateProjectionMatrix();controls.update();
  }
  function filtrar(){
    mostrados=itens.filter(i=>modulo.selectedIndex===0||i.modulo===modulo.value);
    unidade.replaceChildren();
    for(const i of itens)i.grupo.visible=mostrados.includes(i);
    for(const i of mostrados)unidade.add(new Option(descrever(i),itens.indexOf(i)));
    selecionar(mostrados[0]);enquadrar();
  }
  modulo.onchange=filtrar;unidade.onchange=()=>selecionar(itens[+unidade.value]);
  el("alternar").onclick=()=>{atual.montada=!atual.montada;atualizarEstado();};
  el("montarGrupo").onclick=()=>{mostrados.forEach(i=>i.montada=true);atualizarEstado();};
  el("soltarGrupo").onclick=()=>{mostrados.forEach(i=>i.montada=false);atualizarEstado();enquadrar();};
  el("enquadrar").onclick=enquadrar;
  const ray=new THREE.Raycaster(),ptr=new THREE.Vector2();
  function itemSob(e){
    const r=canvas.getBoundingClientRect();
    ptr.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);
    ray.setFromCamera(ptr,camera);
    const hit=ray.intersectObjects(clicaveis.filter(m=>m.userData.item.grupo.visible),false)[0];
    return hit?.object.userData.item;
  }
  let inicio;
  canvas.onpointerdown=e=>{inicio=[e.clientX,e.clientY];};
  canvas.onpointercancel=()=>{inicio=null;};
  canvas.onpointerup=e=>{
    if(!inicio||Math.hypot(e.clientX-inicio[0],e.clientY-inicio[1])>5)return;
    inicio=null;const i=itemSob(e);if(!i)return;
    i.montada=true;selecionar(i);el("tip").hidden=true;
  };
  canvas.onpointermove=e=>{
    const i=e.buttons?null:itemSob(e);canvas.style.cursor=i?"pointer":"grab";
    el("tip").hidden=!i;if(i)el("tip").textContent=i.modulo+" · "+descrever(i);
  };
  canvas.onpointerleave=()=>{el("tip").hidden=true;};
  filtrar();
  function resize(){renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);enquadrar();}
  new ResizeObserver(resize).observe(canvas);resize();
  const reduzir=matchMedia("(prefers-reduced-motion: reduce)").matches;
  let antes=performance.now();
  function render(t){
    const alpha=reduzir?1:1-Math.exp(-Math.min(100,t-antes)/95);antes=t;
    for(const i of itens){const alvo=i.montada?i.destino:i.solta;i.grupo.position.lerp(alvo,alpha);if(i.grupo.position.distanceToSquared(alvo)<1e-9)i.grupo.position.copy(alvo);}
    realce?.update();controls.update();renderer.render(scene,camera);requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
}
iniciarMontagem();
