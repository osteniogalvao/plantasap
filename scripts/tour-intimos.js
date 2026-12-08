// Cotas em metros. Origens locais nas paredes; o eixo z positivo aponta para o usuário.
function montarIntimos(id, b) {
  const { box, group, door, drawer, cab } = b;
  const back = -b.d / 2 + .012, left = -b.w / 2 + .012, right = -left;
  const wood = "wood", white = "white";
  function shell(name, p, x, y, z, w, h, d, finish) {
    for (const side of [-1, 1])
      box(name + " · lateral", x + side * (w - .018) / 2, y + h / 2, z, .018, h, d, finish, p);
    for (const level of [.009, h - .009])
      box(name + " · travessa", x, y + level, z, w - .036, .018, d, finish, p);
    box(name + " · fundo", x, y + h / 2, z - d / 2 + .004, w - .036, h - .036, .008, finish, p);
  }
  function slab(p, x, y, z, w, d, finish = wood) {
    return box("Prateleira", x, y, z, w, .018, d, finish, p);
  }
  function soft(name, p, x, y, z, w, h, d, finish, cylinder = false) {
    const mesh = box(name, x, y, z, 1, 1, 1, finish, p);
    mesh.geometry = cylinder ? new THREE.CylinderGeometry(.48,.50,1,24) : new THREE.SphereGeometry(.5,24,16);
    mesh.scale.set(w,h,d);
    return mesh;
  }
  function books(p,x,y,z, count=5) {
    const colors = ["linen", "dark", "beige", "white", "green"];
    for(let i=0;i<count;i++) {
      const height = [.19,.22,.16,.235,.20][i%5];
      box("Livro", x+i*.047, y+height/2, z, .039,height,.135,colors[i%5],p);
      box("Lombada", x+i*.047, y+.044, z+.068, .025,.006,.003,"beige",p);
    }
  }
  function monitor(p,x,y,z,w=.64) {
    box("Base do monitor",x,y+.009,z,.23,.018,.15,"dark",p);
    box("Suporte de monitor",x,y+.13,z-.023,.043,.25,.033,"metal",p);
    box("Monitor",x,y+.32,z,w,w*.56,.028,"black",p);
    box("Tela",x,y+.32,z+.016,w-.019,w*.56-.020,.004,"dark",p);
    box("Teclado",x,y+.012,z+.20,.35,.023,.11,"dark",p);
  }
  function seat(p,x,z) {
    soft("Base da cadeira",p,x,.045,z,.52,.035,.52,"dark",true);
    soft("Pistão",p,x,.26,z,.065,.42,.065,"metal",true);
    soft("Assento",p,x,.485,z,.51,.105,.47,"fabric");
    soft("Encosto",p,x,.79,z+.20,.46,.59,.13,"fabric");
    for (const s of [-1,1]) {
      box("Apoio de braço",x+s*.245,.67,z,.045,.045,.23,"dark",p);
      box("Suporte do braço",x+s*.22,.586,z,.025,.16,.035,"metal",p);
    }
  }
  function tube(parent,points,radius,finish,name){
    const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    const mesh=new THREE.Mesh(new THREE.TubeGeometry(path,18,radius,6,false),tourMaterials[finish]);
    mesh.name=name;mesh.castShadow=true;parent.add(mesh);return mesh;
  }
  function garment(holder,length,style,finish){
    // Anéis elípticos formam gola, ombros, mangas e bainha com pregas.
    // Eixo Z atravessa os ombros; X é a espessura da peça ao longo do varão.
    const levels=[[0,.042,.018],[.07,.148,.024],[.16,.203,.029],[.25,.218,.031],
      [.28,.155,.030],[.49,.140,.033],[.75,style===2?.175:.145,.034],[1,style===2?.205:.151,.037]];
    const pos=[],uv=[],faces=[],segments=32;
    for(const [row,[t,wide,thick]] of levels.entries())for(let s=0;s<=segments;s++){
      const a=2*Math.PI*s/segments,fold=Math.sin(a*9+style*.75+t*.62);
      const hem=t*t*t*.009*Math.cos(5*a+.7*style);
      pos.push(Math.cos(a)*(thick+.004*fold)+.008*Math.sin(t*3+style)*t,-t*length+hem,
        Math.sin(a)*(wide+.005*t*fold)+.008*Math.sin(4*t+style)*t);
      uv.push(s/segments,t);
      if(row>0&&s>0){
        const i=row*(segments+1)+s;
        faces.push(i-segments-2,i-segments-1,i, i-segments-2,i,i-1);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(faces);g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,tourMaterials[finish]);mesh.position.y=-.069;
    mesh.name=style===2?'Vestido no cabide':'Camisa no cabide';mesh.castShadow=mesh.receiveShadow=true;holder.add(mesh);
    if(style!==2){
      const trim=tourMaterials[finish],t=new THREE.Shape();
      t.moveTo(-.045,0);t.lineTo(-.008,-.066);t.lineTo(.029,-.036);t.lineTo(.022,-.005);t.closePath();
      for(const s of [-1,1]){
        const collar=new THREE.Mesh(new THREE.ShapeGeometry(t),trim);
        collar.rotation.y=s*Math.PI/2;collar.rotation.z=s*.10;collar.position.set(s*.023,-.070,0);
        holder.add(collar);
      }
    }
  }
  function closetRod(p,x,y,z,w,n,long=false) {
    const rail=soft("Cabideiro",p,x,y,z,.024,w,.024,"metal",true);
    rail.rotation.z=Math.PI/2;
    if(id==='closet')box('LED do varão',x,y-.011,z+.004,w-.018,.003,.008,'ledCloset',p);
    for(let i=0;i<n;i++) {
      const u=x+(i-(n-1)/2)*.075;
      const holder=group(u,y,z,(i%3-1)*.08,p);
      tube(holder,[[0,.001,-.019],[0,.018,-.012],[0,.02,.002],[0,.012,.015],[0,-.008,.015],[0,-.035,0],[0,-.069,0]],.0023,'metal','Gancho do cabide');
      tube(holder,[[0,-.128,-.174],[0,-.097,-.093],[0,-.069,0],[0,-.097,.093],[0,-.128,.174]],.008,'lightwood','Cabide de madeira');
      const style=long?2:i%2;
      garment(holder,long?1.13+(i%3)*.10:.59+(i%3)*.063,style,
        ['shirtCream','shirtSand','shirtBlue','shirtSage','shirtRose','shirtCream'][i%6]);
    }
  }
  function estanteStenio() {
    // ZC1. Origem na quina da bancada voltada à porta, olhando de frente.
    // U cresce até a parede da janela; profundidades medidas a partir da alvenaria.
    const p=group(.60,0,b.d/2,Math.PI);
    p.name="Estante ZC1 · parede oposta à mesa";
    function board(name,u,height,depth,w,h,d,finish=wood,parent=p){
      return box(name,u+w/2,height+h/2,depth+d/2,w,h,d,finish,parent);
    }
    for(const u of [0,2.082]){
      board("Lateral inferior",u,0,0,.018,.732,.282);
      board("Lateral superior",u,.750,0,.018,1.70,.250);
    }
    board("Base dos seis armários",.018,.080,0,2.064,.018,.282);
    board("Rodapé",.018,0,.232,2.064,.080,.018);
    board("Fundo dos armários",.018,.098,0,2.064,.634,.006);
    board("Separação entre armários e gavetas",.018,.564,.006,2.064,.018,.276);
    board("Tampo da bancada",0,.732,0,2.10,.018,.30);
    for(let i=0;i<6;i++){
      const u=i*.350, interior=i===0?.018:u+.009;
      board("Prateleira interna "+(i+1),interior,.330,.006,i===0||i===5?.323:.332,.018,.264);
      if(i<5)board("Divisória dos armários",u+.341,.098,.006,.018,.466,.276);
      door("Estante · porta "+(i+1),u+.175,.083,.300,.347,.497,wood,i%2?"right":"left",p);
    }
    for(const u of [.341,1.741])board("Suporte entre gavetas",u,.582,.006,.018,.150,.276);
    for(const [i,[u,w,boxU,boxW]] of [[.0015,.347,.031,.297],[.3515,1.397,.372,1.356],[1.7515,.347,1.772,.297]].entries()){
      const tray=group(0,0,0,0,p), deepBottom=i===1?.015:.006, h=.107-deepBottom;
      board("Frente da gaveta "+(i+1),u,.583,.282,w,.147,.018,wood,tray);
      board("Fundo da gaveta",boxU,.590,.024,boxW,deepBottom,.250,white,tray);
      for(const delta of [0,boxW-.015])board("Lateral da caixa",boxU+delta,.590+deepBottom,.024,.015,h,.250,white,tray);
      for(const depth of [.024,.259])board("Travessa da caixa",boxU+.015,.590+deepBottom,depth,boxW-.030,h,.015,white,tray);
      b.action("Estante · gaveta "+(i+1),tray,"position","z",0,.2);
    }
    board("Fundo dos nichos",.018,.750,0,2.064,1.682,.006);
    board("Tampo superior",.018,2.432,0,2.064,.018,.250);
    board("Arremate ao teto",0,2.450,.200,2.10,.030,.050);
    for(const u of [.682,1.400])board("Montante da estante",u,.750,.006,.018,1.682,.244);
    const levels=[1.091,1.450,1.777,2.104];
    for(const [col,[u,w]] of [[.018,.664],[.700,.700],[1.418,.664]].entries()){
      for(const [k,level] of levels.entries()){
        if(col===1&&k===0)continue; // nicho central livre de 700 × 700
        board("Prateleira coluna "+(col+1)+" · nível "+(k+1),u,level,.006,w,.018,.244);
        if((col+k)%3===1)books(p,u+.075,level+.018,.128,4);
      }
    }
    board("Painel de fundo da coluna aberta",-.200,0,0,.200,2.450,.018);
    for(const level of [0,.350,.700,1.050,1.400,1.750,2.100,2.432])
      board("Prateleira da coluna aberta",-.200,level,.018,.200,.018,.232);
  }
  function deskStenio() {
    const p=group(0,0,-b.d/2);
    // 1,80 m de tampo e 1,55 m livres entre pés no comparativo de 07/12.
    for(const s of [-1,1]) {
      const side=s<0?"esquerdo":"direito", x=s*1.30, a=s*.9185;
      shell("Gaveteiro "+side,p,x,.080,.35,.4,.62,.70,wood);
      slab(p,x,.494,.338,.364,.656);
      box("Rodapé recuado",x,.04,.64,.36,.08,.018,wood,p);
      for (const [i,h] of [.08,.301].entries()) {
        drawer("Gaveteiro "+side+" · gaveta "+(i+1),x,h,.45,.394,.202,.50,wood,p);
        box("Friso recuado",x,h+.203,.666,.36,.041,.018,wood,p);
      }
      box("Rodapé do armário",a,.04,.64,.33,.08,.018,wood,p);
      box("Fundo do armário",a,.36,.015,.36,.56,.016,wood,p);
      box("Divisória do canal do pé elétrico",s*.889,.373,.347,.018,.55,.65,wood,p);
      box("Lateral interna",s*.747,.35,.35,.018,.57,.68,wood,p);
      for(const h of [.09,.28,.48,.647]) slab(p,s*.995,h,.45,.19,.40);
      box("Ala fixa",s*1.001,.691,.35,.192,.018,.70,wood,p);
      box("Testeira da pega superior",a,.682,.69,.355,.031,.018,wood,p);
      door("Armário "+side+" · prateleiras e pé elétrico",a,.08,.708,.357,.568,wood,s<0?"right":"left",p);
      box("Sapata elétrica",s*.815,.035,.37,.105,.07,.57,"dark",p);
      box("Coluna elétrica",s*.815,.343,.365,.08,.56,.08,"dark",p);
    }
    box("Travessa da estrutura",0,.648,.367,1.67,.06,.07,"dark",p);
    box("Tampo elétrico · 180 × 69,5 cm",0,.691,.351,1.80,.018,.695,wood,p);
    monitor(p,0,.70,.30); seat(p,0,1.10);
    estanteStenio();
    const sofa=group(1.50-.38,0,-.07,-Math.PI/2);
    box("Sofá · base",0,.19,0,1.45,.26,.66,"beige",sofa);
    for(const s of [-1,1]) soft("Almofada",sofa,s*.34,.384,.045,.71,.20,.57,"linen");
    soft("Encosto",sofa,0,.60,-.21,1.43,.54,.21,"fabric");
  }
  function officeCarol() {
    const x=right-1.095, p=group(x,0,back);
    box("Painel da mesa",0,1.535,.03,2.12,1.55,.045,white,p);
    for(const u of [-.87,-.69,-.46,-.37,.05,.33,.46,.74,.84])
      box("Friso vertical",u,1.535,.055,.009,1.55,.008,"linen",p);
    box("Tampo · 212 × 72",0,.761,.36,2.12,.034,.72,wood,p);
    slab(p,0,1.56,.135,2.12,.27); books(p,-.81,1.569,.13,5);
    monitor(p,.12,.778,.30,.56); seat(p,-.12,1.13);
    const low=group(right-.214,0,back+1.64,-Math.PI/2);
    for(const [i,xc] of [-.605,.002].entries())
      for(let k=0;k<3;k++) drawer("Gaveteiro Carol "+(i+1)+" · gaveta "+(k+1),xc,.105+k*.198,0,.597,.187,.399,white,low);
    cab("Gaveteiro Carol · módulo de toque",.604,.10,0,.596,.60,.41,{doors:1,mat:white,shelves:1,parent:low});
    box("Tampo do gaveteiro",0,.715,0,1.81,.03,.418,white,low);
    const tall=group(left+.305,0,back+1.15,Math.PI/2);
    shell("Armário espelhado",tall,0,.08,0,2.25,2.41,.59,white);
    for(const u of [-.61,.0,.61]) box("Divisória",u,1.285,0,.018,2.38,.56,white,tall);
    for(const [i,u] of [-.842,-.28,.28,.842].entries()) {
      for(const y of [.60,1.14,1.72,2.02]) slab(tall,u,y,0,.54,.54,white);
      if(i>1) for(let k=0;k<2;k++) drawer("Armário Carol · interna "+(i-2)*2+"."+(k+1),u,.118+k*.17,.00,.51,.16,.46,white,tall);
      door("Armário Carol · folha "+(i+1),u,.081,.307,.555,1.88,i===0?"mirror":"white",i%2?"right":"left",tall);
      door("Armário Carol · superior "+(i+1),u,1.975,.307,.555,.506,white,i%2?"right":"left",tall);
    }
    const shelf=group(left+.48,0,b.d/2-.143,Math.PI);
    shell("Estante Carol",shelf,0,.08,0,.90,2.406,.24,white);
    for(let k=0;k<2;k++) drawer("Estante Carol · gaveta "+(k+1),0,.095+k*.25,0,.86,.232,.215,wood,shelf);
    for(let k=0;k<6;k++) { const y=.602+k*.31; slab(shelf,0,y,0,.86,.237); if(k%2===1) books(shelf,-.27,y+.009,0); }
  }
  function closetCarol() {
    const bSide=group(left,0,0,Math.PI/2);
    // z mundial = -x local; começa no fundo com vestidos, termina perto da entrada.
    let cursor=1.305;
    for(const [i,w] of [.64,1,.97].entries()){
      const x=cursor-w/2; cursor-=w;
      shell("Closet B"+(i+1),bSide,x,.07,.265,w,1.98,.532,white);
      shell("Maleiro aberto",bSide,x,2.05,.265,w,.41,.532,white);
      const count=i===0?1:2;
      for(let j=0;j<count;j++){
        const u=x+(j-(count-1)/2)*.334,base=2.069,height=.195+(i%2)*.032;
        box('Organizador de tecido',u,base+height/2,.280,.293,height,.335,'fabric',bSide);
        box('Tampa do organizador',u,base+height,.280,.298,.017,.34,'shirtSand',bSide);
        box('Alça do organizador',u,base+height*.61,.452,.068,.014,.008,'dark',bSide);
      }
      closetRod(bSide,x,1.94,.266,w-.05,i?6:4,i===0);
      if(i===0) slab(bSide,x,.31,.266,w-.036,.512,white);
      else {
        let y=.07;
        for(const [j,step] of [.24,.24,.19,.19].entries()) {
          drawer("Closet B"+(i+1)+" · gaveta "+(j+1),x,y+.025,.30,w-.004,step-.025,.50,white,bSide); y+=step;
        }
        slab(bSide,x,.939,.264,w-.036,.532,white);
      }
      box("Rodabase",x,.035,.256,w,.07,.49,white,bSide);
      box("Rodateto",x,2.473,.526,w,.032,.018,white,bSide);
    }
    const a=group(right,0,0,-Math.PI/2), shoe=-.895, makeup=-.03;
    shell("Sapateira aberta",a,shoe,.07,.166,.83,1.98,.332,white);
    for(const y of [.33,.53,.73,.93,1.07,1.391,1.712]) slab(a,shoe,y,.166,.794,.312,white);
    for(let k=0;k<3;k++) for(let i=0;i<3;i++)
      for(const delta of [-.041,.041]){
        const m=['dark','shirtSand','shirtCream'][(i+k)%3],u=shoe-.235+i*.222+delta,base=.340+k*.20;
        soft('Sola',a,u,base+.010,.183,.075,.022,.208,'dark');
        soft('Cabedal',a,u,base+.035,.192,.073,.054,.195,m);
        soft('Calcanhar',a,u,base+.052,.134,.068,.073,.079,m);
      }
    const purse=group(shoe-.131,1.400,.178,.10,a);
    soft('Bolsa apoiada',purse,0,.084,0,.226,.19,.097,'shirtSand');
    tube(purse,[[-.064,.132,0],[-.055,.210,0],[0,.244,0],[.055,.210,0],[.064,.132,0]],.005,'dark','Alça da bolsa');
    for(let i=0;i<3;i++){
      const u=shoe+.085+i*.067,base=1.080,h=.078+(i%2)*.036;
      const flask=box('Vidro de perfume',u,base+h/2,.190,.048,h,.044,i===1?'glass':'beige',a);
      box('Tampa do perfume',u,base+h+.012,.190,.027,.022,.027,'metal',a);
      box('Rótulo',u,flask.position.y,.213,.032,.031,.001,'white',a);
    }
    drawer("Sapateira · acessórios",shoe,.952,.197,.827,.115,.3,white,a);
    for(const [x,w] of [[shoe,.83],[makeup,.90]]) shell("Maleiro aberto",a,x,2.05,.215,w,.41,.242,white);
    box("Coluna da penteadeira",makeup-.275,.335,.025,.35,.53,.032,white,a);
    for(let j=0;j<3;j++) drawer("Penteadeira · coluna "+(j+1),makeup-.275,.095+j*.176,.196,.347,.151,.3,white,a);
    drawer("Penteadeira · gaveta sob o vidro",makeup,.625,.196,.897,.117,.3,white,a);
    box("Vidro temperado",makeup,.745,.174,.90,.01,.338,"glass",a);
    for(const u of [-1,1]) box("Quadro da penteadeira",makeup+u*.438,.73,.174,.022,.018,.332,white,a);
    box("Luz do espelho",makeup,1.40,.015,.79,1.07,.011,"ledCloset",a);
    box("Espelho da penteadeira",makeup,1.40,.024,.76,1.04,.012,"mirror",a);
    box("Espelho de corpo",0,1.04,back+.016,.60,1.80,.018,"mirror");
    soft("Pufe sob a penteadeira",a,makeup+.167,.22,.23,.46,.44,.46,"fabric",true);
  }
  function wardrobe(p) {
    shell("Guarda-roupa Stenio",p,0,.07,0,1.92,2.38,.66,wood);
    for(const u of [-.317,.317]) box("Divisória do armário",u,1.255,0,.018,2.34,.626,wood,p);
    for(const [i,u] of [-.634,0,.634].entries()){
      slab(p,u,2.003,0,.615,.61);
      door("Guarda-roupa · maleiro "+(i+1),u,2.02,.341,.625,.42,wood,i===1?"right":"left",p);
      if(i<2) for(let k=0;k<4;k++)
        drawer("Guarda-roupa "+(i+1)+" · gaveta "+(k+1),u,.102+k*.154,0,.582,.151,.49,wood,p);
      if(i===1) for(const y of [.79,1.18,1.58]) slab(p,u,y,0,.612,.57);
      else closetRod(p,u,1.84,0,.596,4);
      if(i===2) {
        closetRod(p,u,1.14,0,.596,4); slab(p,u,.46,0,.61,.59);
        door("Guarda-roupa · compartimento de tênis",u,.086,.286,.58,.36,wood,"right",p);
      }
      door("Guarda-roupa · porta principal "+(i+1),u,.074,.346,.627,1.927,wood,i===2?"right":"left",p);
    }
  }
  function suite() {
    const p=group(0,0,back);
    box("Cabeceira",0,.645,.036,3.50,1.29,.072,wood,p);
    for(let i=-5;i<=5;i++) box("Emenda do painel",i*.31,.645,.075,.006,1.26,.004,"dark",p);
    for(const s of [-1,1]) {
      const x=s*1.13;
      drawer("Cabeceira · gaveta "+(s<0?"esquerda":"direita"),x,.34,.22,.47,.186,.30,wood,p);
      slab(p,x,.539,.22,.49,.32);
      soft("Cúpula de leitura",p,x,.755,.17,.145,.14,.145,"linen",true);
      box("Base de leitura",x,.625,.17,.022,.159,.022,"metal",p);
    }
    box("Base da cama",0,.22,1.09,1.59,.32,1.98,"beige",p);
    box("Colchão",0,.488,1.09,1.60,.23,1.98,"white",p);
    box("Edredom",0,.623,1.35,1.62,.092,1.52,"linen",p);
    box("Manta dobrada",0,.682,1.81,1.64,.045,.42,"fabric",p);
    for(const s of [-1,1]) soft("Travesseiro",p,s*.405,.68,.40,.73,.175,.405,"white");
    wardrobe(group(right-.35,0,b.d/2-1.02,-Math.PI/2));
    const shoes=group(left+.167,0,b.d/2-1.36,Math.PI/2);
    cab("Sapateira da suíte",0,.10,0,2.48,.82,.30,{doors:6,shelves:3,mat:wood,parent:shoes});
    slab(shoes,0,1.14,0,2.21,.23);
  }
  function bathroom(isSuite) {
    const p=group(0,0,back);
    const upperWidth=isSuite?1.28:.52, mirrorX=isSuite?0:-.29, upperX=mirrorX;
    shell("Armário de espelho",p,upperX,1.16,.066,upperWidth,1,.10,white);
    for(const y of [1.405,1.650,1.895]) slab(p,upperX,y,.067,upperWidth-.04,.091,white);
    const leaves=isSuite?3:1, fw=isSuite?1.28/3:.61;
    for(let i=0;i<leaves;i++) door("Espelho · porta "+(i+1),upperX+(i-(leaves-1)/2)*fw,1.159,.126,fw-.003,.99,"mirror",i===1?"right":"left",p);
    if(isSuite) {
      shell("Gabinete com cesto",p,0,.34,.245,1.36,.50,.47,wood);
      for(let col=0;col<2;col++) for(let j=0;j<2;j++)
        drawer("Gabinete · gaveta "+(col*2+j+1),-.451+col*.447,.357+j*.22,.275,.44,.21,.422,wood,p);
      drawer("Cesto de roupas extraível",.453,.357,.275,.44,.431,.422,wood,p);
      box("Pedra da bancada",0,.87,.253,1.36,.06,.50,"stone",p);
    } else {
      cab("Gabinete da cuba",-.29,.25,.225,.80,.60,.44,{doors:2,shelves:1,mat:wood,parent:p});
      box("Bancada",-.29,.871,.234,.80,.04,.46,"stone",p);
      box("Prolongamento da bancada",.397,.871,.053,.58,.04,.09,"stone",p);
    }
    const u=isSuite?0:-.29, basinY=isSuite?.904:.927;
    box("Cuba · fundo",u,basinY,.26,.455,.025,.286,white,p);
    for (const s of [-1,1]) {
      box("Cuba · borda",u+s*.226,basinY+.033,.26,.018,.077,.303,white,p);
      box("Cuba · borda",u,basinY+.033,.26+s*.143,.452,.077,.018,white,p);
    }
    soft("Ralo",p,u,basinY+.014,.26,.04,.003,.04,"metal",true);
    box("Torneira de parede",u,1.024,.105,.024,.027,.146,"metal",p);
    box("Bica",u,1.008,.173,.024,.046,.023,"metal",p);
    const toilet=group(left+.31,0,.02,Math.PI/2);
    soft("Bacia sanitária",toilet,0,.244,.12,.364,.44,.59,white);
    soft("Assento",toilet,0,.457,.128,.368,.074,.485,"linen");
    box("Caixa acoplada",0,.565,-.151,.345,.386,.15,white,toilet);
    const shower=group(0,0,b.d/2-.37,Math.PI);
    box("Vidro fixo do box",-b.w*.235,1.0,.364,b.w*.49,2,.012,"glass",shower);
    const panel=group(b.w*.23,0,.354,0,shower);
    box("Folha móvel do box",0,1,0,b.w*.48,2,.011,"glass",panel);
    box("Puxador do box",b.w*.16,1.01,.017,.027,.105,.032,"metal",panel);
    b.action("Box de banho",panel,"position","x",b.w*.23,-b.w*.215);
    box("Trilho do box",0,2.005,.36,b.w-.04,.033,.035,"metal",shower);
    box("Braço da ducha",0,2.105,-.195,.022,.022,.26,"metal",shower);
    soft("Ducha",shower,0,2.085,-.068,.185,.025,.185,"metal",true);
  }
  function balcony() {
    const p=group(0,0,back+.018);
    box("Guarda-corpo",0,.524,.026,b.w-.065,1.04,.016,"glass",p);
    box("Corrimão",0,1.06,.028,b.w-.034,.041,.045,"metal",p);
    for(const u of [-b.w*.48,0,b.w*.48]) box("Montante do guarda-corpo",u,.526,.038,.026,1.052,.03,"metal",p);
    const frame=group(0,0,b.d/2-.04);
    for(const y of [.052,2.113]) box("Caixilho da sacada",0,y,0,1.76,.038,.052,"dark",frame);
    for(let s of [-1,1]) box("Marco lateral",s*.87,1.08,0,.034,2.10,.053,"dark",frame);
    const leaf=group(.43,0,0,0,frame);
    for (const [x,pane] of [[-.43,frame],[0,leaf]]) {
      const z=pane===leaf?0:.025;
      box("Vidro de correr",x,1.08,z,.845,2.03,.013,"glass",pane);
      for(const s of [-1,1]) box("Perfil da esquadria",x+s*.423,1.08,z,.025,2.04,.032,"dark",pane);
    }
    b.action("Sacada · esquadria de correr",leaf,"position","x",.43,-.409);
  }
  const rooms={"office-stenio":deskStenio,"office-carol":officeCarol,closet:closetCarol,suite,
    "banho-social":()=>bathroom(false),"banho-suite":()=>bathroom(true),sacada:balcony};
  if(rooms[id]) rooms[id]();
}
