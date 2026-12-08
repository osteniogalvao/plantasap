// Pontos no papel correspondem à planta R02 renderizada em escala 1,15.
// As estações conservam a orientação local de cada móvel. Os saltos ligam os ambientes vizinhos.
const tourRooms={
  estar:{title:'Sala de estar',zone:'Área social',map:[611,210],eye:[-2.42,3.83],look:[-3.64,1.85],note:'Rack suspenso de seis portas, TV, torre com lareira e painel em L da revisão de dezembro.',source:'Modelo integrado da área social · revisão de dezembro.'},
  jantar:{title:'Sala de jantar',zone:'Área social',map:[450,255],eye:[-.39,2.84],look:[.91,.4],note:'Mesa em Verde Guatemala encostada na ilha, com seis lugares. A folha de correr recolhe atrás da cristaleira. A área do café mantém a bancada a 89,5 cm e as duas prateleiras apoiadas nas laterais.',source:'Levantamento de obra e revisão da cristaleira, do café e do painel. Mesa em estudo de 07/12: 1,80 × 0,90 m livres além da ilha, tampo a 75 cm, cadeiras ilustrativas.'},
  cozinha:{title:'Cozinha',zone:'Área social',map:[325,239],eye:[3.65,1.18],look:[2.86,.37],note:'Torre com forno, micro-ondas e despensa. Vire para a bancada da pia e a ilha para explorar as frentes e os equipamentos.',source:'Torre revista em obra · bancada, ilha e equipamentos conforme R02, folhas 14–18.'},
  lavanderia:{title:'Lavanderia',zone:'Serviço',map:[199,334],size:[4.6,1.65],eye:[1.55,.55],look:[-.25,-.65],note:'O armário alto, o vão da lava e seca, o tanque e os aéreos seguem o estudo suspenso de novembro.',source:'Desenho da lavanderia suspensa e relação de peças. Implantação no tour aproximada.'},
  varanda:{title:'Varanda gourmet',zone:'Área social',map:[752,221],size:[2.75,3.35],eye:[1.03,.68],look:[0,-1.27],note:'Gabinete da cuba e aéreo com recorte para o shaft. O banco-baú tem tampa móvel.',source:'R02, folhas 21–23. Mobiliário solto e caixilhos representados para ambientação.'},
  lavabo:{title:'Lavabo',zone:'Área social',map:[534,316],eye:[-1.42,1.02],look:[-2.25,.61],note:'Espelho, bancada em São Gabriel e prateleira amadeirada. A porta pivotante abre para dentro do lavabo.',source:'R02, folha 24 e estudo do painel. Vão bruto de 2,15 m atribuído ao lavabo, a confirmar.'},
  corredor:{title:'Corredor dos quartos',zone:'Área íntima',map:[502,368],size:[3.18,.98],eye:[1.13,.015],look:[-.99,.12],pitch:-.10,note:'Os dois offices se abrem para o mesmo lado do corredor. No lado oposto fica a passagem para o jantar. Banho social e suíte ficam nas extremidades.',source:'Final 01, planta cotada e planta de marcenaria R02. Trecho de distribuição com 3,18 m de comprimento e cerca de 98 cm de largura.'},
  'office-stenio':{title:'Office do Stenio',zone:'Área íntima',map:[387,464],size:[3,3.82],eye:[.42,-.74],eyeHeight:1.49,look:[-.40,1.74],pitch:-.10,note:'A estante ocupa a parede oposta à mesa e termina junto à janela. A coluna aberta de sete nichos fica do lado da porta. Abra as seis portas e as três gavetas.',source:'Estante e planta ZC1. Mesa conforme estudo de 07/12 com tampo de 1,80 m. Sofá e acabamentos ilustrativos.'},
  'office-carol':{title:'Office da Carol',zone:'Área íntima',map:[550,481],size:[3.24,3.34],eye:[-.65,.75],look:[.45,-1.4],note:'Mesa de 2,12 m, painel, gaveteiro, estante e armário com espelho conforme as pranchas da Carol.',source:'R02, folhas 39–45.'},
  'banho-social':{title:'Banheiro social',zone:'Área íntima',map:[403,379],size:[1.46,2.38],eye:[.49,.26],look:[-.24,-1.1],note:'Gabinete da cuba e armário espelhado com prateleiras internas.',source:'R02, folha 25.'},
  suite:{title:'Suíte',zone:'Área íntima',map:[690,421],size:[3.54,3.95],eye:[-.95,1.24],look:[.5,-1.2],note:'Cabeceira com apoios laterais, sapateira e estudo do guarda-roupa embutido de três módulos.',source:'R02, folhas 27–32 e revisão de dezembro do guarda-roupa. A posição do embutido em relação à planta segue em estudo.'},
  closet:{title:'Closet da Carol',zone:'Área íntima',map:[617,323],size:[1.6,2.63],eye:[.04,1.12],look:[-.14,-.95],note:'Opção B. Os dois lados são abertos. Explore a penteadeira, os cabideiros e as 13 gavetas com corrediças telescópicas simples.',source:'Ficha do Closet da Carol · Opção B.'},
  'banho-suite':{title:'Banheiro da suíte',zone:'Área íntima',map:[732,316],size:[1.6,2.54],eye:[.48,.42],look:[-.13,-1.15],note:'Gabinete com gavetas e cesto de roupas. O armário espelhado tem três prateleiras internas.',source:'R02, folha 26.'},
  sacada:{title:'Sacada da suíte',zone:'Área íntima',map:[675,514],size:[2.76,.96],eye:[-.83,.12],look:[.72,-.2],note:'Terraço de acesso pela suíte, com guarda-corpo e ponto central de luz.',source:'R02, folha 27. Fechamentos e vista exterior ilustrativos.'}
};
const socialIds=new Set(['estar','jantar','cozinha','lavabo']);
Object.assign(tourRooms.estar,{eye:[-2.00,2.58],eyeHeight:1.48,look:[-3.76,4.66],pitch:-.115});
// Origens dos dois anexos em relação ao painel da sala. Ambos viram meia-volta
// para encostar o vão local à abertura do ambiente vizinho.
const attachedRooms={varanda:[-6.945,4.32],lavanderia:[7.26,.75]};
function sharedRoom(id){return socialIds.has(id)||Object.hasOwn(attachedRooms,id)}
function worldXZ(id,x,z){const origin=attachedRooms[id];return origin?[origin[0]-x,origin[1]-z]:[x,z]}
Object.assign(tourRooms.lavabo,{eye:[-1.24,1.21],look:[-2.2,.64],pitch:-.54});
Object.assign(tourRooms.cozinha,{eye:[2.01,3.63],look:[3.17,.86],pitch:-.19});
for(const id of ['banho-social','banho-suite'])tourRooms[id].pitch=-.39;
const doorsByRoom={
  estar:[['jantar',-.9,3.3],['varanda',-5.52,3.46],['lavabo',-.93,.47]],
  jantar:[['estar',-1.37,3.25],['cozinha',2.52,1.48],['corredor',-.45,-.08],['lavabo',-.95,.42]],
  cozinha:[['jantar',1.98,2.45],['lavanderia',4.86,.39]],
  lavabo:[['jantar',-.96,.44]],
  lavanderia:[['cozinha',2.24,.36]],varanda:[['estar',-1.33,.86]],
  corredor:[['jantar',-.08,-.49],['office-stenio',-.76,.49],['banho-social',-1.59,-.06],['office-carol',.22,.49],['suite',1.59,-.02]],
  'office-stenio':[['corredor',1.83,1.35]],'office-carol':[['corredor',.94,1.63]],
  'banho-social':[['corredor',.72,-.04]],suite:[['corredor',-.94,1.94],['closet',-1.72,-1.16],['banho-suite',1.72,-1.10],['sacada',.84,1.94]],
  closet:[['suite',.79,.86]],'banho-suite':[['suite',.78,-.07]],sacada:[['suite',.56,.45]]
};
function tourFloor(b,x,z,w,d,wood){
  if(!wood)return adicionarPisoBerlin(b.root,x,-.0004,z,w,d);
  // A régua de 1,20 × 0,183 m corre ao longo da maior dimensão do ambiente.
  // UVs em metros permitem compartilhar o mesmo mapa, inclusive enquanto a imagem carrega.
  const geo=new THREE.PlaneGeometry(w,d),p=geo.attributes.position,uv=geo.attributes.uv;
  for(let i=0;i<p.count;i++){
    const xLocal=p.getX(i)+w/2,depth=p.getY(i)+d/2;
    uv.setXY(i,(d>=w?depth:xLocal)/2.40,(d>=w?xLocal:depth)/1.098);
  }
  const plane=new THREE.Mesh(geo,tourMaterials.vinyl);plane.rotation.x=-Math.PI/2;plane.position.set(x,-.0004,z);plane.name='Piso acabado';b.root.add(plane);
}
function officeStenioShell(b){
  // ZC1: eixo x a partir da janela (-1,50); z a partir da parede do PC (-1,91).
  // O último trecho da parede direita avança 35 cm no recuo da porta.
  const h=2.48;
  tourFloor(b,0,0,3,3.82,true);
  tourFloor(b,1.675,1.345,.35,1.13,true);
  b.box('Forro do office',0,h+.04,0,3,.08,3.82,'ceiling');
  b.box('Forro do recuo da porta',1.675,h+.04,1.345,.35,.08,1.13,'ceiling');
  function wall(name,x,z,w,d,base=0,top=h,mat='wall'){
    return b.box(name,x,(top+base)/2,z,w,top-base,d,mat);
  }
  wall('Parede da mesa',0,-1.94,3.06,.06);
  wall('Parede da estante',.175,1.94,3.41,.06);
  wall('Parede do sofá',1.53,-.565,.06,2.69);
  wall('Retorno do recuo',1.69,.75,.38,.06);
  wall('Parede do lado da porta',1.88,.86,.06,.16);
  wall('Parede junto à dobradiça',1.88,1.835,.06,.15);
  wall('Verga da porta',1.88,1.35,.06,.82,2.10);
  for(const z of [-1.31,1.31])wall('Parede junto à janela',-1.53,z,.06,1.20);
  wall('Peitoril da janela',-1.53,0,.06,1.42,0,.90);
  wall('Verga da janela',-1.53,0,.06,1.42,2.10);
  wall('Vista exterior',-1.545,0,.015,1.42,.90,2.10,'sky');
  for(const z of [-.694,0,.694])wall('Caixilho',-1.516,z,.048,.030,.90,2.10,'metal');
  for(const y of [.90,2.07])wall('Caixilho',-1.516,0,.048,1.42,y,y+.030,'metal');
  for(const z of [.949,1.751])wall('Batente',1.853,z,.091,.018,0,2.10,'trim');
  wall('Travessa do batente',1.853,1.35,.091,.82,2.088,2.10,'trim');
  const hinge=b.group(1.838,.008,1.748,-Math.PI/2);
  b.box('Folha da porta do office',-.40,1.033,0,.80,2.066,.036,'white',hinge);
  for(const sign of [-1,1]){
    b.box('Roseta',-.728,.998,sign*.021,.041,.071,.009,'metal',hinge);
    b.box('Maçaneta',-.69,1.012,sign*.040,.108,.015,.024,'metal',hinge);
  }
  // Aberta, a ponta da folha aponta para a janela, paralela à parede da estante.
  const act=b.action('Passagem · Corredor dos quartos',hinge,'rotation','y',-Math.PI/2,0);
  act.passage=['corredor','office-stenio'].join('/');act.to='corredor';
  const recess=b.group(1.90,0,1.35,-Math.PI/2);
  b.box('Corredor além da porta',0,1.05,-.78,.83,2.10,.04,'wall',recess);
  b.box('Soleira do office',0,.001,-.38,.82,.012,.79,'tile',recess);
  for(const side of [-1,1])b.box('Retorno da passagem',side*.419,1.05,-.39,.03,2.10,.80,'wall',recess);
  for(const z of [-1.0,1.0]){
    const lamp=new THREE.Mesh(new THREE.CylinderGeometry(.043,.043,.011,24),tourMaterials.light);
    lamp.position.set(0,h-.006,z);b.root.add(lamp);
  }
}
function tourShell(id,b){
  if(id==='office-stenio')return officeStenioShell(b);
  const w=b.w,d=b.d,halfW=w/2,halfD=d/2,h=id==='closet'?2.49:2.47;
  const dry=['suite','closet','office-carol','office-stenio'].includes(id);
  tourFloor(b,0,0,w,d,dry);
  b.box('Forro',0,h+.04,0,w,.08,d,'ceiling');
  const exterior=id==='sacada', balcony=id==='varanda';
  for(const [side,len] of [['north',w],['south',w],['east',d],['west',d]]){
    const horiz=side==='north'||side==='south';
    function segment(a,c,y0,y1,mat='wall',th=.06){
      if(c-a<.008||y1-y0<.008)return;
      const center=(a+c)/2,face=(side==='north'?-halfD:side==='south'?halfD:side==='east'?halfW:-halfW);
      return b.box('Fechamento · '+side,horiz?center:face,(y0+y1)/2,horiz?face:center,horiz?c-a:th,y1-y0,horiz?th:c-a,mat);
    }
    const holes=[];
    if(exterior&&side==='north')continue;
    if(exterior&&side==='south'){
      segment(-len/2,-.88,0,h);segment(.88,len/2,0,h);segment(-.88,.88,2.13,h);continue;
    }
    for(const [to,x,z] of doorsByRoom[id]||[]){
      const face=Math.abs(x/halfW)>Math.abs(z/halfD)?(x>0?'east':'west'):(z>0?'south':'north');
      if(face!==side)continue;
      const u=horiz?x:z,span=Math.min(id==='closet'?.90:.82,len-.12);
      const a=THREE.MathUtils.clamp(u-span/2,-len/2+.035,len/2-.035-span);
      holes.push([a,a+span,0,2.13,'pass',to]);
    }
    if(!holes.length){
      if((side==='south'&&id==='lavanderia')||(side==='west'&&id==='office-carol')||(side==='east'&&balcony)||(side==='north'&&exterior)){
        holes.push([-len*.43,len*.43,exterior||balcony?.99:1.05,exterior?h:2.26,'window']);
      }
    }
    holes.sort((a,c)=>a[0]-c[0]);let last=-len/2;
    for(const [a,c,lo,hi,kind,to] of holes){
      segment(last,a,0,h);segment(a,c,0,lo);segment(a,c,hi,h);
      if(kind==='window'){
        segment(a,c,lo,hi,'sky',.014);segment(a,c,lo,lo+.035,'metal',.09);
        for(const u of [a,(a+c)/2,c-.018])segment(u,u+.018,lo,hi,'metal',.065);
      }else{
        for(const u of [a,c-.025])segment(u,u+.025,0,hi,'trim',.105);
        segment(a,c,hi-.03,hi,'trim',.105);
        if(attachedRooms[id]){last=c;continue}
        const sign=side==='north'||side==='west'?-1:1;
        const wallPos=sign*(horiz?halfD:halfW), mid=(a+c)/2, gap=c-a-.05;
        const recess=b.group(horiz?mid:wallPos,0,horiz?wallPos:mid,{north:0,south:Math.PI,east:-Math.PI/2,west:Math.PI/2}[side]);
        b.box('Parede além do vão',0,1.07,-.82,gap,2.14,.04,'wall',recess);
        b.box('Soleira',0,.001,-.39,gap,.014,.81,dry?'lightwood':'tile',recess);
        for(const s of [-1,1])b.box('Retorno do vão',s*(gap+.03)/2,1.07,-.4,.03,2.15,.84,'wall',recess);
        if(!['jantar','varanda','lavanderia','cozinha','estar','sacada'].includes(to)&&!['sacada','varanda','lavanderia'].includes(id)){
          const hand=id==='corredor'&&to==='office-carol'?-1:1;
          const hinge=b.group(-hand*gap/2,.012,.012,0,recess);
          b.box('Folha de passagem',hand*gap/2,1.037,0,gap-.006,2.074,.034,'white',hinge);
          b.box('Roseta',hand*(gap-.079),1.004,.022,.044,.07,.013,'metal',hinge);
          b.box('Maçaneta',hand*(gap-.118),1.02,.049,.109,.013,.025,'metal',hinge);
          const intoOffice=id==='corredor'&&to.startsWith('office-');
          const act=b.action('Passagem · '+tourRooms[to].title,hinge,'rotation','y',0,hand*(intoOffice?1.48:-1.48));
          act.passage=[id,to].sort().join('/');act.to=to;
        }
      }
      last=Math.max(c,last);
    }
    segment(last,len/2,0,h);
    if(!holes.length)segment(-len/2,len/2,.01,.085,'trim',.074);
  }
  for(const z of [-.27*d,.27*d]){const lamp=new THREE.Mesh(new THREE.CylinderGeometry(.043,.043,.011,24),tourMaterials.light);lamp.position.set(0,h-.006,z);b.root.add(lamp)}
  if(exterior){
    // Horizonte abstrato, usado apenas para leitura do guarda-corpo.
    for(let i=0;i<24;i++){
      const towerH=2+Math.abs(Math.sin(i*12.73))*4;
      b.box('Cenário exterior',-20+i*1.7,-6+towerH/2,-12-(i%4)*1.4,1.35,towerH,1.27,'trim');
    }
    b.box('Cenário exterior · horizonte',0,-6.08,-19,65,.16,29,'green');
  }
}
function socialShell(b){
  // A alvenaria em L, a parede do café e o lavabo já pertencem ao modelo integrado.
  function wall(x,z,w,d,h=2.456,m='wall',y=0){b.box('Envoltória social',x,y+h/2,z,w,h,d,m)}
  tourFloor(b,-.305,2.3,10.53,6.1,false);
  // Planta tipo, FINAL 01, girada 180° para coincidir com a R02.
  // A face interna de 4,24 m atrás do sofá termina no chanfro da entrada.
  const balconyX=-5.535, sofaWallZ=5.34, diningWallZ=4.12;
  const cornerX=balconyX+4.24, entryX=cornerX+sofaWallZ-diningWallZ;
  wall(balconyX+4.24/2,sofaWallZ+.04,4.24,.08);
  wall((entryX+4.96)/2,diningWallZ+.04,4.96-entryX,.08);
  const entry=b.group(entryX,0,diningWallZ,-3*Math.PI/4);
  const slope=Math.SQRT2*(sofaWallZ-diningWallZ);
  const jamb=.020, leaf=.82, start=.63, finish=start+leaf+2*jamb+.006;
  function entryBlock(name,x,y,z,w,h,d,material,parent=entry){
    return b.box(name,x,y,z,w,h,d,material,parent);
  }
  entryBlock('Parede do hall junto ao jantar',start/2,1.226,-.04,start,2.452,.08,'wall');
  entryBlock('Parede do hall junto ao estar',(finish+slope)/2,1.226,-.04,slope-finish,2.452,.08,'wall');
  entryBlock('Verga da entrada social',(start+finish)/2,2.288,-.04,finish-start,.328,.08,'wall');
  for(const x of [start+jamb/2,finish-jamb/2])
    entryBlock('Batente da entrada social',x,1.062,-.04,jamb,2.124,.11,'trim');
  entryBlock('Travessa do batente da entrada',(start+finish)/2,2.114,-.04,leaf+.006,jamb,.11,'trim');
  const hinge=b.group(finish-jamb-.003,.003,-.007,0,entry);
  entryBlock('Porta de entrada social · PM-01',-leaf/2,1.05,-.018,leaf,2.10,.036,'white',hinge);
  for(const z of [.016,-.052])
    entryBlock('Maçaneta da entrada',-leaf+.09,1.03,z,.105,.019,.030,'metal',hinge);
  hinge.userData.comodo='estar';
  b.action('Entrada social · porta',hinge,'rotation','y',0,Math.PI/2);
  // Trecho do patamar visível pela porta, com profundidade ilustrativa.
  entryBlock('Parede do patamar',slope/2,1.226,-1.22,slope+.08,2.452,.08,'wall');
  for(const x of [0,slope])entryBlock('Retorno do patamar',x,1.226,-.62,.08,2.452,1.2,'wall');
  entryBlock('Piso do patamar',slope/2,-.014,-.64,slope,.026,1.28,'stone');
  entryBlock('Forro do patamar',slope/2,2.484,-.64,slope,.06,1.28,'ceiling');
  wall(-5.57,2.02,.07,.57);wall(-5.57,4.96,.07,.83);wall(-5.57,3.37,.07,2.42,.25,'trim',2.2);
  for(const z of [2.35,3.53,4.53])wall(-5.56,z,.085,.025,2.2,'metal');
  wall(4.96,2.55,.07,3.1);wall(4.96,.47,.07,.95,.3,'wall',2.14);
  wall(4.25,-.015,1.5,.08);
  wall((balconyX+cornerX)/2,3.55,4.24+.08,3.66,.06,'ceiling',2.456);
  wall((cornerX+4.96)/2,2.055,4.96-cornerX+.08,4.19,.06,'ceiling',2.452);
  const wedge=new THREE.Shape();
  wedge.moveTo(cornerX,diningWallZ);wedge.lineTo(entryX+.05,diningWallZ);
  wedge.lineTo(cornerX,sofaWallZ+.05);wedge.closePath();
  const soffit=new THREE.Mesh(new THREE.ShapeGeometry(wedge),tourMaterials.ceiling);
  soffit.rotation.x=Math.PI/2;soffit.position.y=2.456;soffit.name='Forro no chanfro da entrada';b.root.add(soffit);
  wall(-.49,-.81,1,.06);wall(-.49,-.4,.99,.88,.06,'ceiling',2.45);
  for(const [x,z] of [[-3,3.8],[-4.7,2.6],[.9,2.4],[3.2,2.4]])wall(x,z,.16,.16,.014,'light',2.435);
}
