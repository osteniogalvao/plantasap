/* Origem no fim do vão de correr. X cresce da cristaleira para o café. */
window.construirSalaLavabo=function({scene,group,box,round,mat,wood,metal,plaster,porcelain,dark,led,joints,lights,wash,banhoDeLuz,opening,source}){
  const room=group(scene), bath=group(room);
  const sofa=montarSofaDaSala({scene,group,mat,box,round});
  const panelCeiling=2.456, roughHeight=2.15, roughWidth=.713, frame=.020;
  const openingZ=.077, panelFace=-.942, wallOuter=-.960;
  const lower=openingZ+frame+.003, upper=openingZ+roughWidth-frame-.003;
  const leafBottom=.010, leafTop=roughHeight-frame-.004;
  // As faces do L vêm do GLB de 04/12. A folha e o batente usam o vão provável de obra.
  const trim=group(bath);
  box(trim,wallOuter-.10,0,openingZ,.10,roughHeight,frame,wood);
  box(trim,wallOuter-.10,0,openingZ+roughWidth-frame,.10,roughHeight,frame,wood);
  box(trim,wallOuter-.10,roughHeight-frame,openingZ+frame,.10,frame,roughWidth-2*frame,wood);
  box(trim,wallOuter,roughHeight,openingZ,.018,panelCeiling-roughHeight,roughWidth,wood);
  // R02, folhas 2 e 13: vista da sala, eixo à direita (junto ao corredor),
  // pega à esquerda e abertura para dentro do lavabo, em direção a -X.
  const pivotX=panelFace-.028, pivotZ=lower+.040;
  const swingTurn=THREE.MathUtils.degToRad(-85);
  const swing=group(trim,pivotX,0,pivotZ);
  swing.name='Porta pivotante do lavabo';
  box(swing,panelFace-.042-pivotX,leafBottom,lower-pivotZ,.042,leafTop-leafBottom,upper-lower,wood);
  box(swing,panelFace-pivotX,.85,upper-pivotZ-.035-.012,.001,.22,.012,dark);
  // Móveis internos no lado oposto à entrada, com o eixo local X ao longo da bancada.
  const bathWidth=1.44;
  const fixtures=group(bath,-2.26,0,1.54); fixtures.rotation.y=Math.PI/2;
  box(fixtures,0,0,-.06,bathWidth,panelCeiling,.06,mat(0xc9c4b8));
  box(fixtures,0,.82,0,.62,.035,.13,dark);
  const granite=mat(0x353631,{roughness:.46});
  const basin=group(fixtures,.62,.59,0);
  box(basin,0,0,0,.82,.045,.37,granite);
  box(basin,0,.045,0,.82,.225,.045,granite);
  box(basin,0,.045,.335,.82,.225,.035,granite);
  box(basin,0,.045,.045,.09,.225,.29,granite);
  box(basin,.64,.045,.045,.18,.225,.29,granite);
  box(fixtures,.62,.37,0,.82,.018,.30,wood);
  round(fixtures,1.33,.86,.095,.014,.014,.143,metal);
  box(fixtures,1.317,.986,.095,.026,.021,.125,metal);
  // O espelho ocupa 1,44 m na vista da arquiteta. O topo acompanha o forro medido.
  box(fixtures,0,.86,.004,bathWidth,1.59,.012,mat(0xb9c5c6,{roughness:.18,metalness:.28}));
  const wc=group(fixtures,.32,0,.06);
  box(wc,-.17,.36,0,.34,.38,.13,porcelain);
  const foot=round(wc,0,.018,.28,.137,.115,.305,porcelain); foot.scale.z=1.5;
  const bowl=round(wc,0,.29,.30,.18,.14,.095,porcelain); bowl.scale.z=1.42;
  const seat=round(wc,0,.388,.30,.173,.174,.018,porcelain); seat.scale.z=1.42;

  // Junta entre alvenaria da sala e do lavabo. A vista interna retira só as faces que obstruem a câmera.
  const rear=box(bath,-2.32,0,-.06,1.26,panelCeiling,.06,plaster);
  const bytes=Uint8Array.from(atob(source),ch=>ch.charCodeAt(0));
  let importedRoom;
  function cutaway(cut){
    if(importedRoom) importedRoom.visible=!cut;
    trim.visible=!cut;
    rear.visible=!cut;
  }
  const ready=new Promise((resolve,reject)=>new THREE.GLTFLoader().parse(bytes.buffer,'',gltf=>{
    const imported=gltf.scene; importedRoom=imported;
    // O limite direito do vão da porta A está em (5,50; -1,75) na sala original.
    imported.position.set(-5.50,0,1.75); room.add(imported);
    const rackDoors=[], pulls=[], diffusers=[];
    let shelfBack;
    imported.traverse(o=>{
      if(!o.isMesh) return;
      const raw=o.userData.nomeOriginal||'';
      o.castShadow=true; o.receiveShadow=true;
      if((o.material.name||'').startsWith('Carvalho')) o.material=wood;
      if(raw.startsWith('Estante.Difusor')){o.material=led;diffusers.push(o)}
      if(raw==='Estante.Fundo contínuo dos nichos')shelfBack=o;
      if(raw.startsWith('Rack.Frente plana')) rackDoors.push(o);
      if(raw.startsWith('Rack.Cava passante')) pulls.push(o);
    });
    // O veio e a cava do GLB acompanham cada folha no giro ilustrativo do rack.
    room.updateWorldMatrix(true,true);
    const toRoom=room.matrixWorld.clone().invert();
    function bounds(o){
      o.geometry.computeBoundingBox();
      return o.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(toRoom,o.matrixWorld));
    }
    if(shelfBack){
      const back=bounds(shelfBack);
      for(const [i,diffuser] of diffusers.entries()){
        const edge=bounds(diffuser),cx=(edge.min.x+edge.max.x)/2;
        const drop=.242;
        banhoDeLuz(room,cx,edge.min.y-drop/2,back.max.z+.002,back.max.x-back.min.x-.038,drop);
        if(i%2===0){
          const lamp=new THREE.PointLight(0xffdc9e,.51,.55,1.35);
          lamp.position.set(cx,edge.min.y-.047,edge.max.z-.037);
          lamp.intensity=wash.visible ? .51 : 0;
          room.add(lamp);lights.push({lamp,intensity:.51});
        }
      }
    }
    rackDoors.sort((a,b)=>bounds(a).min.x-bounds(b).min.x);
    pulls.sort((a,b)=>bounds(a).min.x-bounds(b).min.x);
    rackDoors.forEach((door,i)=>{
      const b=bounds(door),right=Boolean(i%2);
      const hinge=group(room,right?b.max.x:b.min.x,0,b.min.z);
      hinge.name='Giro do rack '+(i+1);
      hinge.attach(door);
      if(pulls[i]) hinge.attach(pulls[i]);
      const turn=(right?1:-1)*1.42;
      hinge.rotation.y=turn*opening();joints.push({name:'Rack · porta '+(i+1),obj:hinge,axis:'y',turn});
    });
    resolve();
  },reject));
  return {room,swing,swingTurn,cutaway,ready,sofa};
};

window.criarAreaSocial=function(modelo){
  const {camera,controls,views,leftBackdrop,invalidate}=modelo;
  const el=id=>document.getElementById(id);
  const source=JSON.parse(el('sala-asset').textContent);
  const {room,swing,swingTurn,cutaway,ready,sofa}=window.construirSalaLavabo({...modelo,source});
  let activeView='social';
  ready.then(()=>{
    cutaway(activeView==='lavabo'); el('loading').hidden=true; invalidate();
  }).catch(error=>{
    console.error(error); el('loading').textContent='O modelo da sala não carregou. Reabra o arquivo no navegador.';
  });
  const descriptions={
    sofa:['Sofá e apoios','Sofá de 3,00 m · parede da TV de 3,50 m','Na posição de quem está sentado, a mesa de canto ocupa a faixa de 25 cm à direita. À esquerda, a mesa estreita de madeira e o subwoofer ficam em sequência junto à parede da sacada. A profundidade do sofá e as medidas dos apoios e do equipamento são estimativas.',0],
    estante:['Estante sobre a lareira','Seis nichos com LED','Os perfis sob as prateleiras e o tampo iluminam o fundo de madeira e os objetos. Use o botão LED para comparar a iluminação acesa e apagada.',0],
    social:['Área social integrada','Sala de estar · lavabo · jantar · cozinha','A parede da TV termina na estante com lareira. Ali o painel vira para o lavabo e retorna até a porta de correr, que abre atrás da cristaleira. Arraste para girar o conjunto.',0],
    encontro:['Encontro do painel e das portas','Painel em L · retornos de 175 e 96 cm no estudo de dezembro','A porta pivotante gira para dentro do lavabo. A outra folha corre na parede perpendicular e se recolhe atrás da cristaleira. Os dois controles funcionam de forma independente.',0],
    estar:['Sala de estar','Rack de 355,8 × 42 × 40 cm · TV de 85″','O rack suspenso chega à estante de 100 cm sobre a lareira. A lateral dessa estante encontra o trecho do painel que contém a porta do lavabo.',0],
    lavabo:['Dentro do lavabo','Vão bruto adotado no estudo: 215 cm de altura','Esta vista retira a parede de entrada para mostrar a cuba, a prateleira, o espelho e a louça. Para movimentar a porta e ver o lado externo, selecione Painel e portas. A bancada e o espelho seguem a prancha 24.',0],
    planta:['Planta da área social','Vista superior · teto retirado','Acompanhe por cima a mudança de direção do painel e o percurso das duas portas. O lavabo fica atrás da parede da TV.',0]
  };
  Object.assign(views,descriptions);
  const pivotInput=el('pivot');
  pivotInput.oninput=()=>{
    const value=Number(pivotInput.value);
    swing.rotation.y=swingTurn*value/Number(pivotInput.max);
    el('pivot-value').textContent=value+'°';
    invalidate();
  };
  controls.maxDistance=35;
  const cameras={
    sofa:{target:[-3.75,.47,4.81],direction:[-.49,.40,-1],width:4.55,height:2.15},
    estante:{target:[-1.44,1.30,1.9],direction:[.12,.02,1],width:1.75,height:2.79},
    social:{target:[-1.08,1.05,1.0],direction:[.38,.50,1],width:10.6,height:5.4},
    encontro:{target:[-.86,1.16,.84],direction:[1.5,.31,.83],width:3.7,height:3.32},
    estar:{target:[-3.17,1.22,1.92],direction:[.21,.15,1],width:5.25,height:3.05},
    lavabo:{target:[-2.12,1.15,.82],direction:[1,.17,.11],width:2.1,height:2.9},
    planta:{target:[-1,0,.92],direction:[0,1,.001],width:14.4,height:7.1}
  };
  const integrated=v=>Object.hasOwn(descriptions,v);
  return {
    activate(view){
      activeView=view;
      const visible=integrated(view);
      room.visible=visible&&view!=='sofa';
      sofa.visible=['sofa','social','planta','estar'].includes(view);
      leftBackdrop.visible=!visible;
      el('pivot-control').hidden=!visible||view==='lavabo';
      el('front').hidden=view==='planta';
      el('doors').hidden=view==='lavabo';
      el('led').hidden=view==='lavabo';
      cutaway(view==='lavabo');
      return visible;
    },
    focus(view,frontal){
      if(!integrated(view))return false;
      const c=cameras[view],direction=new THREE.Vector3(...c.direction);
      if(frontal && ['social','estar','estante'].includes(view))direction.set(0,.025,1);
      if(frontal && view==='sofa')direction.set(0,.055,-1);
      if(frontal && (view==='encontro'||view==='lavabo'))direction.set(1,.045,.015);
      controls.target.set(...c.target);
      const d=Math.max(c.height,c.width/camera.aspect)/(2*Math.tan(THREE.MathUtils.degToRad(16)));
      camera.position.copy(controls.target).addScaledVector(direction.normalize(),d);
      controls.update();return true;
    }
  };
};
