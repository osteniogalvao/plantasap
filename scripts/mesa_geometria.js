function materiaisMesa(renderer, scene, amostraUrl) {
  const amostra = new THREE.TextureLoader().load(amostraUrl);
  amostra.encoding = THREE.sRGBEncoding;
  amostra.wrapS = amostra.wrapT = THREE.MirroredRepeatWrapping;
  amostra.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  function madeira(eixo) {
    const material = new THREE.MeshStandardMaterial({ map: amostra, roughness: 0.78 });
    material.userData.veio = eixo;
    return material;
  }
  const M = {
    woodH: madeira("x"),
    woodV: madeira("y"),
    woodProf: madeira("z"),
    metal: new THREE.MeshStandardMaterial({ color: 0x9aa0a6, metalness: 0.7, roughness: 0.35 }),
    frame: new THREE.MeshStandardMaterial({ color: 0x3a3c3f, metalness: 0.5, roughness: 0.45 }),
    floor: new THREE.MeshStandardMaterial({ color: 0xcfc7b8, roughness: 0.95 }),
    wall: new THREE.MeshStandardMaterial({ color: 0xece7de, roughness: 1 }),
  };

  // Projeção da amostra em escala visual constante; cada peça orienta o veio pelo seu comprimento.
  function orientarVeio(geometria, eixo, centro) {
    const { position, normal, uv } = geometria.attributes;
    const eixos = ["x", "y", "z"];
    const ponto = new THREE.Vector3(), n = new THREE.Vector3();
    for (let i = 0; i < position.count; i++) {
      n.fromBufferAttribute(normal, i);
      ponto.fromBufferAttribute(position, i).add(centro);
      const perpendicular = eixos.reduce((a,b) => Math.abs(n[a]) >= Math.abs(n[b]) ? a : b);
      const plano = eixos.filter(c => c !== perpendicular);
      const u = plano.includes(eixo) ? eixo : plano[0];
      const v = plano.find(c => c !== u);
      uv.setXY(i, ponto[u] / 0.9, ponto[v] / (0.9 * 370 / 590));
    }
  }

  // Coordenadas do projeto (mm): X para a direita, Y para dentro (frente = 0), Z para cima.
  function box(x0, x1, y0, y1, z0, z1, mat, parent = scene) {
    const m = new THREE.Mesh(new THREE.BoxGeometry((x1 - x0) / 1000, (z1 - z0) / 1000, (y1 - y0) / 1000), mat);
    m.position.set((x0 + x1) / 2000, (z0 + z1) / 2000, -(y0 + y1) / 2000);
    if (mat.userData.veio) orientarVeio(m.geometry, mat.userData.veio, m.position);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  return { M, box };
}

function construirMesa(scene, M, box, G) {
  function madeira(codigo, ...args) {
    const mesh = box(...args);
    mesh.userData.peca = codigo;
    return mesh;
  }
  const drawers = [];
  function gaveteiro(x0) {
    madeira(3, x0, x0 + 18, 0, 700, 0, 682, M.woodV);
    madeira(3, x0 + 382, x0 + 400, 0, 700, 0, 682, M.woodV);
    madeira(2, x0, x0 + 400, 0, 700, 682, 700, M.woodProf);
    madeira(4, x0 + 18, x0 + 382, G.gap, 700, 80, 98, M.woodProf);
    madeira(5, x0 + 18, x0 + 382, 50, 68, 0, 80, M.woodH);
    madeira(6, x0 + 18, x0 + 382, G.abertura_friso, 680, G.nicho_z - G.esp, G.nicho_z, M.woodProf);
    madeira(7, x0 + 18, x0 + 382, 688, 694, 98, 682, M.woodV);
    const baseSuperior = G.nicho_z - G.frente_h;
    const baseInferior = baseSuperior - G.vao_entre_frentes - G.frente_h;
    const pisoNicho = G.nicho_z - G.esp;
    madeira(13, x0 + G.esp, x0 + 400 - G.esp, G.gap, G.gap + G.friso_l, pisoNicho - G.esp, pisoNicho, M.woodH);
    const topoFriso = baseSuperior - 1;
    madeira(14, x0 + G.esp, x0 + 400 - G.esp, G.abertura_friso, G.abertura_friso + G.esp, topoFriso - G.friso_meio_h, topoFriso, M.woodH);
    for (const baseFrente of [baseSuperior, baseInferior]) {
      // A corrediça inferior começa acima da base fixa. A frente desce até o rodapé.
      const zb = baseFrente === baseInferior ? 98 + G.gap : baseSuperior;
      const g = new THREE.Group(), trilhoIntermediario = new THREE.Group();
      scene.add(g, trilhoIntermediario);
      const xi = x0 + (400 - G.caixa_ext) / 2, xf = xi + G.caixa_ext;
      // 27 mm da base do perfil à face inferior do fundo na vista frontal da FGVTN.
      const zFundo = zb + 27, zc = zFundo - G.z_fundo;
      const topo = zc + G.caixa_h;
      const xFrente = x0 + (400 - G.frente_w) / 2;
      madeira(8, xFrente, xFrente + G.frente_w, -G.esp, 0, baseFrente, baseFrente + G.frente_h, M.woodH, g);
      madeira(9, xi, xi + G.esp, 0, G.caixa_c, zc, topo, M.woodProf, g);
      madeira(9, xf - G.esp, xf, 0, G.caixa_c, zc, topo, M.woodProf, g);
      madeira(10, xi + G.esp, xf - G.esp, 0, G.esp, zc, topo, M.woodH, g);
      madeira(11, xi + G.esp, xf - G.esp, G.caixa_c - G.esp, G.caixa_c, topo - G.traseira_h, topo, M.woodH, g);
      const xFundo = x0 + (400 - G.fundo_l) / 2;
      madeira(12, xFundo, xFundo + G.fundo_l, G.caixa_c - G.fundo_c, G.caixa_c, zFundo, zFundo + 6, M.woodProf, g);
      // Perfis simplificados em três estágios; o perfil fixo inferior fica acima da base de MDF.
      for (const direita of [false, true]) {
        const perfil = (u, v, y0, y1, z0, z1, mat, parent) => {
          const a = direita ? x0 + 400 - v : x0 + u;
          const b = direita ? x0 + 400 - u : x0 + v;
          const mesh = box(a, b, y0, y1, zb + z0, zb + z1, mat, parent);
          mesh.userData.trilho = [x0, baseFrente, direita].join("/");
          return mesh;
        };
        perfil(18, 20, 4, 355, 0, 37, M.metal, scene);
        perfil(20, 52, 4, 355, 0, 5, M.metal, scene);
        perfil(26, 48, 14, G.caixa_c, 5, 10, M.metal, trilhoIntermediario);
        perfil(45, 57, G.esp, G.caixa_c - 4, 10, 27, M.metal, g);
        perfil(57, 80, G.esp, G.esp + 30, 12, 26, M.frame, g);
      }
      drawers.push({ g, trilhoIntermediario, open: 0, target: 0 });
    }
  }
  gaveteiro(0);
  gaveteiro(2600);

  const facesDeInspecao = new THREE.Group();
  const portas = [];
  scene.add(facesDeInspecao);
  function armario(espelhado) {
    const a = G.armario, esp = G.esp;
    const inicioTecnico = a.nicho + esp, fimTecnico = inicioTecnico + a.tecnico;
    function painel(codigo, inicio, fim, frente, fundo, baixo, alto, material, grupo) {
      const x0 = espelhado ? 2600 - fim : 400 + inicio;
      const x1 = espelhado ? 2600 - inicio : 400 + fim;
      return madeira(codigo, x0, x1, frente, fundo, baixo, alto, material, grupo);
    }
    painel(23, 0, fimTecnico, a.rodape_recuo, a.rodape_recuo + esp, 0, a.base_z, M.woodH);
    const topoPrateleiras = a.topo_prateleiras ?? a.altura;
    painel(15, a.nicho, inicioTecnico, 0, a.profundidade, a.base_z, topoPrateleiras, M.woodV);
    painel(21, fimTecnico, fimTecnico + esp, 0, a.profundidade, 0, a.altura_lateral_interna, M.woodV, facesDeInspecao);
    const tampa = topoPrateleiras - esp;
    for (const z of [a.base_z, ...a.prateleiras_z]) {
      painel(16, 0, a.nicho, 0, a.prateleira_p, z, z + esp, M.woodH);
    }
    painel(22, 0, a.nicho, a.recuo_tampa ?? 0, a.profundidade, tampa, topoPrateleiras, M.woodH);
    if (a.ala_fixa) {
      // Capa da ala apoiada em duas réguas, acima do fechamento rebaixado das prateleiras.
      for (const x of [0, Math.min(a.ala_fixa, a.nicho) - esp]) {
        painel(0, x, x + esp, a.recuo_tampa, a.profundidade, topoPrateleiras, a.altura - esp, M.woodProf);
      }
      painel(0, 0, a.ala_fixa, 0, a.profundidade, a.altura - esp, a.altura, M.woodH);
    }
    painel(19, 0, a.nicho, a.prateleira_p, a.prateleira_p + 6, a.base_z + esp, tampa, M.woodV);
    for (const y of [esp + 2, a.profundidade - 2 * esp - 2]) {
      painel(18, inicioTecnico, fimTecnico, y, y + esp, a.travessa_z, a.travessa_z + a.travessa_h, M.woodH);
    }
    const j = a.junta_painel;
    const baixoTesteira = a.testeira_topo - a.testeira_h;
    painel(24, a.porta_inicio, a.porta_fim, -esp, 0, baixoTesteira, a.testeira_topo, M.woodH);
    const yFriso = a.pega_recuo - j, zFriso = a.porta_topo - esp;
    for (const [inicio, fim] of [[0, a.nicho], [inicioTecnico, fimTecnico]]) {
      painel(inicio === 0 ? 25 : 26, inicio, fim, yFriso, yFriso + esp, zFriso, zFriso + a.pega_friso_h, M.woodH);
    }
    const folha = painel(20, a.porta_inicio, a.porta_fim, -esp - j, -j, a.porta_base, a.porta_topo, M.woodV);
    const eixo = new THREE.Group();
    eixo.position.set((espelhado ? 2600 - a.porta_fim : 400 + a.porta_fim) / 1000, 0, (esp + j) / 1000);
    scene.add(eixo);
    eixo.attach(folha);
    portas.push({ eixo, folha, sentido: espelhado ? -1 : 1, abertura: 0, alvo: 0 });
  }
  armario(false);
  armario(true);
  let mesa = null;
  function buildMesa(h) {
    if (mesa) {
      mesa.traverse(obj => { if (obj.isMesh) obj.geometry.dispose(); });
      scene.remove(mesa);
    }
    mesa = new THREE.Group(); scene.add(mesa);
    madeira(1, G.inicio_tampo, 3000 - G.inicio_tampo, G.recuo_tampo, 700, h - 18, h, M.woodH, mesa);
    const topoQuadro = h - 18;
    // As seções das colunas, sapatas e apoios são envelopes ilustrativos.
    // Toda a estrutura elétrica é ilustrada 30 mm mais ao fundo para liberar o rodapé.
    const baseEletrica = new THREE.Group();
    baseEletrica.userData.baseEletrica = true;
    mesa.add(baseEletrica);
    baseEletrica.position.z = -0.030;
    const inicioBase = (3000 - (G.largura_base ?? 1750)) / 2;
    box(inicioBase, 3000 - inicioBase, 320, 380, topoQuadro - 30, topoQuadro, M.frame, baseEletrica);
    for (const X of [inicioBase + 40, 3000 - inicioBase - 40]) {
      box(X - 40, X + 40, 62.5, 637.5, topoQuadro - 30, topoQuadro, M.frame, baseEletrica);
      const meiaSapata = (G.largura_sapata ?? 70) / 2;
      box(X - meiaSapata, X + meiaSapata, 50, 650, 0, 30, M.frame, baseEletrica);
      box(X - 40, X + 40, 315, 385, 30, 560, M.frame, baseEletrica);
      box(X - 32, X + 32, 320, 380, 560, topoQuadro - 30, M.metal, baseEletrica);
    }
  }
  return { drawers, portas, facesDeInspecao, buildMesa };
}
