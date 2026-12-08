// Dimensões em metros. R02, folhas físicas 16, 18 e 22–23;
// lavanderia suspensa conforme o conjunto de novembro e a lista de peças.
function montarServico(id, b) {
  const fundo = -b.d / 2 + 0.015;
  const box = (...args) => b.box(...args);
  // As frentes da R02 e da lavanderia suspensa usam cava, aba ou fecho-toque.
  // Os puxadores metálicos do construtor genérico pertencem a outros móveis.
  function frenteLisa(raiz) {
    raiz.traverse(peca => { if (peca.name === 'Pega') peca.visible = false; });
    return raiz;
  }
  const porta = (...args) => frenteLisa(b.door(...args));
  const armario = (...args) => frenteLisa(b.cab(...args));

  function redondo(nome, x, y, z, raio, esp, mat, parent, vertical = false) {
    const obj = box(nome, x, y, z, 1, 1, 1, mat, parent);
    obj.geometry = new THREE.CylinderGeometry(raio, raio, esp, 36);
    obj.scale.set(1, 1, 1);
    if (vertical) obj.rotation.x = Math.PI / 2;
    return obj;
  }

  function bancada(nome, x, z, w, d, h, cx, cw, cd, parent) {
    const t = .024, borda = (d - cd) / 2, cy = h - t / 2;
    const l = x - w / 2, r = x + w / 2;
    const a = cx - cw / 2, e = cx + cw / 2;
    box(nome, (l + a) / 2, cy, z, a - l, t, d, 'stone', parent);
    box(nome, (e + r) / 2, cy, z, r - e, t, d, 'stone', parent);
    for (const sinal of [-1, 1]) {
      box(nome, cx, cy, z + sinal * (d - borda) / 2, cw, t, borda, 'stone', parent);
      box('Interior da cuba', cx, h - .088, z + sinal * cd / 2, cw, .17, .008, 'metal', parent);
      box('Interior da cuba', cx + sinal * cw / 2, h - .088, z, .008, .17, cd, 'metal', parent);
    }
    box('Fundo da cuba', cx, h - .17, z, cw, .008, cd, 'metal', parent);
    redondo('Válvula', cx, h - .164, z, .027, .004, 'dark', parent);
    const tz = z - cd / 2 - borda / 2;
    redondo('Torneira', cx, h + .117, tz, .013, .234, 'metal', parent);
    box('Bica', cx, h + .226, tz + .075, .025, .026, .17, 'metal', parent);
    redondo('Bica', cx, h + .208, tz + .15, .013, .041, 'metal', parent);
  }

  function carcaca(nome,x,y,z,w,h,d,mat,parent) {
    const t = .018;
    box(nome+' · fundo', x, y+h/2, z-d/2+t/2, w, h, t, mat, parent);
    box(nome+' · base', x, y+t/2, z, w, t, d, mat, parent);
    for (const s of [-1,1]) box(nome+' · lateral',x+s*(w-t)/2,y+h/2,z,t,h,d,mat,parent);
  }

  function maquina(x,z) {
    box('Lava e seca · corpo',x,.423,z,.598,.846,.57,'metal');
    box('Painel de comandos',x,.756,z+.289,.566,.109,.013,'dark');
    redondo('Seletor',x-.02,.75,z+.305,.038,.018,'metal',undefined,true);
    const p = b.group(x-.19,.421,z+.295);
    redondo('Aro do tambor',.19,0,0,.218,.045,'black',p,true);
    redondo('Visor da lava e seca',.19,0,.027,.169,.012,'glass',p,true);
    redondo('Tambor',x,.421,z+.286,.192,.014,'dark',undefined,true);
    b.action('Lava e seca · porta',p,'rotation','y',0,-1.43);
  }

  function lavanderia() {
    const origem = -2.045, dir = origem+1.95, pz = fundo+.30;
    for (let i=0;i<4;i++) {
      const x=origem+(i+.5)*1.95/4;
      carcaca('Armário alto',x,.10,pz,1.95/4,2.095,.58,'wood');
      box('Armário alto · tampo',x,2.186,pz,1.95/4,.018,.58,'wood');
      for (const y of (i===0?[1.77]:[.638,1.010,1.390,1.77]))
        box('Prateleira regulável',x,y+.009,pz,.463,.018,.561,'wood');
      porta('Armário alto · '+(i===0?'vassouras':'coluna '+(i+1)),x,.102,pz+.302,1.95/4-.003,2.091,'wood',i%2?'right':'left');
    }
    maquina(dir+.325,pz);
    const gx=dir+.65+.745;
    carcaca('Gabinete do tanque',gx,.10,pz,1.49,.76,.56,'wood');
    box('Divisória seca',dir+.65+.497,.48,pz,.018,.742,.55,'wood');
    box('Prateleira do módulo seco',dir+.65+.247,.47,pz,.468,.018,.524,'wood');
    for(let i=0;i<3;i++) {
      const x=dir+.65+(i+.5)*1.49/3;
      porta('Gabinete do tanque · porta '+(i+1),x,.102,pz+.294, .494,.756,'wood',i===2?'right':'left');
    }
    bancada('Tampo da lavanderia',dir+1.07,pz,2.14,.60,.88,dir+1.72,.47,.38);
    for(let i=0;i<4;i++){
      const x=dir+(i+.5)*1.94/4;
      armario('Aéreo branco '+(i+1),x,1.73,fundo+.125,.485,.465,.25,{doors:1,shelves:0,mat:'white'});
    }
    box('Faixa de revestimento',dir+1.07,1.295,fundo+.01,2.14,.82,.014,'beige');
  }

  function eletros(fridgeX,z,dwX) {
    carcaca('Geladeira',fridgeX,.02,z,.90,1.84,.63,'white');
    box('Teto da geladeira',fridgeX,1.85,z,.90,.025,.63,'white');
    box('Divisória do refrigerador',fridgeX-.055,.93,z,.018,1.82,.60,'white');
    for(const h of [.33,.62,.99,1.31,1.58])
      box('Prateleira de vidro',fridgeX,h,z,.86,.012,.55,'glass');
    for(const lado of [-1,1]){
      const w=lado===-1?.387:.50;
      const p=b.group(fridgeX+lado*.445,.028,z+.325);
      box('Porta inox',-lado*w/2,.907,0,w,1.814,.03,'metal',p);
      box('Puxador da geladeira',-lado*(w-.033),1.09,.035,.018,.45,.036,'dark',p);
      if(lado===-1) {
        box('Dispenser',w/2,1.10,.018,.205,.275,.014,'dark',p);
        box('Bandeja',w/2,.974,.037,.19,.012,.054,'metal',p);
      }
      b.action('Geladeira · '+(lado===-1?'freezer':'refrigerador'),p,'rotation','y',0,lado*1.52);
    }
    carcaca('Lava-louças',dwX,.025,z+.01,.59,.814,.59,'metal');
    for (const y of [.21,.51]){
      box('Cesto da lava-louças',dwX,y,z,.52,.021,.47,'dark');
      for(let i=0;i<8;i++) box('Grade do cesto',dwX-.229+i*.065,y+.05,z,.007,.095,.43,'metal');
    }
    const tampa=b.group(dwX,.06,z+.331);
    box('Porta inox',0,.376,0,.589,.752,.025,'metal',tampa);
    box('Painel da lava-louças',0,.71,.017,.585,.063,.012,'black',tampa);
    b.action('Lava-louças · porta',tampa,'rotation','x',0,1.43);
  }

  function cozinha() {
    // Elevação A da R02 p.18: 160 cm de bancada junto à geladeira de 100 cm.
    const l=-1.30, z=fundo+.3375;
    carcaca('Gabinete da pia',l+.47,.10,z,.94,.765,.59,'white');
    b.drawer('Pia · gavetão inferior',l+.47,.108,z+.018,.924,.368,.56,'wood');
    for(let i=0;i<2;i++)
      porta('Pia · porta '+(i+1),l+.235+i*.47,.486,z+.308,.463,.368,'wood',i?'right':'left');
    bancada('Bancada da pia',l+.80,z,1.60,.65,.90,l+.465,.44,.36);
    box('Frontão da pia',l+.8,1.21,fundo+.02,1.60,.62,.035,'stone');
    eletros(l+2.075,z,l+1.275);
    for(let i=0;i<4;i++) {
      const x=l+(i+.5)*.4;
      armario('Aéreo da pia · inferior '+(i+1),x,1.55,fundo+.171,.4,.34,.335,{doors:1,shelves:0,mat:'white'});
      armario('Aéreo da pia · superior '+(i+1),x,1.89,fundo+.25,.40,.51,.50,{doors:1,shelves:1,mat:'wood'});
    }
    armario('Aéreo da geladeira',l+2.10,1.90,fundo+.34,1,.5,.68,{doors:2,shelves:0,mat:'wood'});
    box('Perfil de luz da pia',l+.8,1.547,fundo+.31,1.56,.009,.015,'light');
    // Abre para o corredor da pia. A bancada tem duas saias laterais em pedra.
    const g=b.group(0,0,.53,Math.PI);
    box('Ilha · tampo Carrara White',0,.881,0,1.7,.038,1,'stone',g);
    for(const s of [-1,1])
      box('Ilha · lateral em pedra',s*.835,.442,0,.03,.884,1,'stone',g);
    box('Ilha · meia parede',0,.424,-.19,1.64,.848,.10,'beige',g);
    box('Ilha · rodapé recuado',0,.051,.12,1.64,.102,.51,'wood',g);
    const iz=.185, izFront=.469;
    carcaca('Marcenaria da ilha',0,.101,iz,1.64,.759,.562,'white',g);
    const bin=b.group(-.664,.11,iz,0,g);
    box('Lixeira · frente',0,.363,.284,.309,.727,.019,'wood',bin);
    box('Lixeira · bandeja',0,.032,-.005,.278,.038,.49,'white',bin);
    redondo('Balde de 15 litros',0,.229,-.02,.117,.343,'dark',bin);
    redondo('Tampa da lixeira',0,.405,-.02,.12,.015,'metal',bin);
    b.action('Ilha · lixeira de 15 L',bin,'position','z',iz,iz+.39);
    for(let col=0;col<2;col++){
      const x=-.223+col*.548;
      for(let row=0;row<2;row++) {
        const gaveta=b.drawer('Ilha · gaveta '+(col===0?'esquerda ':'direita ')+(row===0?'inferior':'superior'),x,.109+row*.37,iz+.002,.538,.359,.55,'wood',g);
        if(col===0 && row===0) {
          box('Bandeja interna para tampas',0,.252,0,.459,.012,.461,'white',gaveta);
          for(const s of [-1,1])box('Contenção da bandeja interna',s*.222,.301,0,.014,.098,.461,'white',gaveta);
          box('Frente interna para tampas',0,.301,.224,.459,.098,.013,'white',gaveta);
        }
      }
    }
    const spices=b.group(.723,.11,iz,0,g);
    box('Porta-temperos · frente',0,.363,izFront-iz,.180,.727,.019,'wood',spices);
    for(const h of [.055,.32,.56]){
      box('Bandeja de temperos',0,h,-.01,.158,.018,.48,'white',spices);
      for(const lado of [-1,1])box('Contenção da bandeja',lado*.077,h+.045,-.01,.008,.08,.48,'metal',spices);
    }
    b.action('Ilha · temperos',spices,'position','z',iz,iz+.40);
    box('Cooktop de indução',.335,.905,.142,.59,.01,.52,'black',g);
    for(const x of [.193,.471])for(const zc of [.020,.252]){
      const o=redondo('Zona de indução',x,.913,zc,.089,.002,'dark',g);
      o.geometry=new THREE.TorusGeometry(.088,.002,6,32);
      o.rotation.x=Math.PI/2;
    }
  }

  function varanda() {
    const x0=-1.085,z=fundo+.32;
    carcaca('Gabinete gourmet',x0+.355,.10,z,.71,.75,.595,'white');
    for(let i=0;i<2;i++)b.drawer('Gourmet · gaveta '+(i+1),x0+.355,.105+i*.365,z,.69,.351,.574,'wood');
    bancada('Bancada gourmet',x0+.74,z,1.48,.63,.90,x0+.37,.46,.36);
    armario('Módulo estreito',x0+1.34,.10,z,.28,.75,.60,{doors:1,shelves:1,mat:'wood'});
    armario('Armário sob a churrasqueira',x0+1.858,.10,z,.60,.75,.60,{doors:2,shelves:1,mat:'wood'});
    box('Bancada da churrasqueira',x0+1.825,.877,z,.69,.04,.63,'stone');
    box('Fundo da churrasqueira',x0+1.825,1.128,fundo+.055,.69,.47,.074,'dark');
    for(const sinal of [-1,1])box('Lateral da churrasqueira',x0+1.825+sinal*.328,1.125,z,.036,.46,.59,'dark');
    for(let i=0;i<14;i++)box('Grelha',x0+1.55+i*.042,.939,z,.011,.013,.475,'metal');
    // Retorno raso em frente ao shaft, os 22 cm traseiros ficam livres.
    for(let i=0;i<3;i++){
      const x=x0+(i+.5)*.489;
      const d=i===2?.13:.35;
      armario('Aéreo gourmet '+(i+1),x,1.59,fundo+.35-d/2,.489,.51,d,{doors:1,shelves:1,mat:'wood'});
    }
    const bg=b.group(0,0,b.d/2-.035,Math.PI);
    box('Painel do banco',0,1.237,.015,2.27,2.474,.03,'wood',bg);
    const bz=.224;
    carcaca('Banco-baú',0,.048,bz,1.50,.308,.37,'wood',bg);
    box('Banco-baú · frente',0,.202,bz+.178,1.50,.31,.018,'wood',bg);
    const lid=b.group(0,.357,bz-.174,0,bg);
    box('Assento do baú',0,.009,.176,1.50,.018,.36,'wood',lid);
    for(const c of [-.373,.373])box('Almofada do banco',c,.046,.176,.738,.057,.355,'fabric',lid);
    b.action('Banco-baú · assento',lid,'rotation','x',0,-1.24);
    // Mesa de jantar da planta social, folha 2; forma e cadeiras ilustrativas.
    const table=b.group(0,0,.22);
    const top=redondo('Mesa gourmet',0,.762,0,.585,.044,'lightwood',table);
    top.scale.x=1.24;
    redondo('Pé da mesa gourmet',0,.388,0,.113,.712,'dark',table);
    redondo('Base da mesa gourmet',0,.038,0,.306,.045,'dark',table);
    for(const sinal of [-1,1])for(const x of [-.31,.31]){
      const c=b.group(x,0,sinal*.595,sinal>0?Math.PI:0,table);
      box('Assento',0,.441,0,.379,.056,.347,'linen',c);
      box('Encosto',0,.594,-.159,.373,.308,.040,'linen',c);
      for(const sx of [-.139,.139])for(const sz of [-.126,.126])
        box('Pé da cadeira',sx,.209,sz,.025,.418,.025,'dark',c);
    }
  }

  if(id==='lavanderia') lavanderia();
  if(id==='cozinha') cozinha();
  if(id==='varanda') varanda();
}
