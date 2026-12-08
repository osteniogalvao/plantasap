function iniciarVista() {
  const canvas = document.getElementById("view");
  let renderer;
  try {
    if (typeof THREE === "undefined" || !THREE.OrbitControls) throw new Error("viewer");
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  } catch {
    const aviso = document.getElementById("aviso-3d");
    aviso.textContent = "O 3D precisa dos arquivos da pasta viewer e de um navegador com WebGL. A lista de peças e os valores estão disponíveis abaixo.";
    aviso.hidden = false;
    canvas.style.display = "none";
    document.querySelectorAll(".controls button, .controls input").forEach(el => el.disabled = true);
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 50);
  const controls = new THREE.OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.target.set(1.5, 0.45, -0.35);
  controls.maxPolarAngle = Math.PI * 0.49;

  function sceneColor() {
    scene.background = new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue("--scene").trim());
  }
  sceneColor();
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", sceneColor);

  scene.add(new THREE.HemisphereLight(0xfff7ea, 0xbcb3a4, 0.95));
  const sun = new THREE.DirectionalLight(0xffffff, 0.55);
  sun.position.set(2.2, 3.2, 2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -2.5, right: 2.5, top: 2.5, bottom: -2.5 });
  sun.target.position.set(1.5, 0, -0.35);
  scene.add(sun, sun.target);

  const { M, box } = materiaisMesa(renderer, scene, DATA.amostra);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), M.floor);
  floor.rotation.x = -Math.PI / 2; floor.position.set(1.5, 0, -1); floor.receiveShadow = true; scene.add(floor);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(8, 3), M.wall);
  wall.position.set(1.5, 1.5, -0.72); wall.receiveShadow = true; scene.add(wall);

  const { drawers, portas, facesDeInspecao, buildMesa } = construirMesa(scene, M, box, G);
  const tecnica = document.getElementById("tecnica");
  tecnica.addEventListener("click", () => {
    facesDeInspecao.visible = !facesDeInspecao.visible;
    tecnica.setAttribute("aria-pressed", String(!facesDeInspecao.visible));
    tecnica.textContent = facesDeInspecao.visible ? "Corte lateral dos pés" : "Restaurar laterais na vista";
  });

  const altura = document.getElementById("altura");
  altura.addEventListener("input", () => {
    buildMesa(+altura.value);
    document.getElementById("altura-v").textContent = `${altura.value} mm`;
  });
  buildMesa(+altura.value);

  const botaoPortas = document.getElementById("portas");
  function atualizarPortas() {
    const abertas = portas.every(p => p.alvo === 1);
    botaoPortas.textContent = abertas ? "Fechar portas dos armários" : "Abrir portas dos armários";
    botaoPortas.setAttribute("aria-pressed", String(abertas));
  }
  botaoPortas.addEventListener("click", () => {
    const alvo = portas.some(p => p.alvo === 0) ? 1 : 0;
    portas.forEach(p => p.alvo = alvo);
    atualizarPortas();
  });

  const botaoAbrir = document.getElementById("abrir");
  function atualizarBotao() {
    botaoAbrir.textContent = drawers.every(d => d.target === 1) ? "Fechar gavetas" : "Abrir gavetas";
  }
  botaoAbrir.addEventListener("click", () => {
    const abrir = drawers.some(d => d.target === 0);
    drawers.forEach(d => d.target = abrir ? 1 : 0);
    atualizarBotao();
  });
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  let down = null;
  canvas.addEventListener("pointerdown", e => down = [e.clientX, e.clientY]);
  canvas.addEventListener("pointerup", e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
    const r = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects(scene.children, true)[0];
    const porta = hit && portas.find(p => p.folha === hit.object);
    if (porta) {
      porta.alvo = 1 - porta.alvo;
      atualizarPortas();
    }
    const d = hit && drawers.find(d => d.g === hit.object.parent);
    if (d) {
      d.target = d.target ? 0 : 1;
      atualizarBotao();
    }
  });

  const vistas = {
    perspectiva: [[3.25, 1.5, 3.0], [1.5, 0.52, -0.08]],
    frente: [[1.5, 0.75, 3.4], [1.5, 0.5, -0.35]],
    lado: [[4.6, 0.8, -0.35], [2.8, 0.4, -0.35]],
  };
  let detalheAtivo = false;
  function enquadrarDetalhe() {
    camera.zoom = Math.min(1, camera.aspect / 0.95);
    camera.updateProjectionMatrix();
  }
  function vista(nome) {
    detalheAtivo = nome === "pega" || nome === "armario";
    if (nome === "armario") {
      camera.position.set(0.53, 0.66, 1.45);
      controls.target.set(0.56, 0.34, -0.12); controls.update();
      enquadrarDetalhe();
      return;
    }
    if (nome === "pega") {
      drawers.forEach(d => d.target = 0); atualizarBotao();
      camera.position.set(3.08, 0.67, 0.80);
      controls.target.set(2.8, 0.32, 0); controls.update();
      enquadrarDetalhe();
      return;
    }
    const [p, t] = vistas[nome];
    camera.position.set(...p); controls.target.set(...t); controls.update();
    enquadrar();
  }
  document.querySelectorAll("[data-vista]").forEach(b => b.addEventListener("click", () => vista(b.dataset.vista)));
  vista(location.hash === "#pega" ? "pega" : "perspectiva");

  function enquadrar() {
    // Inclui o tampo elevado e a posição aberta de todas as frentes em cada vista.
    camera.zoom = 1;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    let limite = 0;
    for (const x of [0, 3]) {
      for (const y of [0, 0.7]) {
        for (const z of [-0.7, G.esp / 1000 + G.avanco / 1000]) {
          const p = new THREE.Vector3(x, y, z).project(camera);
          limite = Math.max(limite, Math.abs(p.x), Math.abs(p.y));
        }
      }
    }
    for (const x of [0.403, 2.597]) {
      for (const z of [-0.7, 0]) {
        const p = new THREE.Vector3(x, 1.268, z).project(camera);
        limite = Math.max(limite, Math.abs(p.x), Math.abs(p.y));
      }
    }
    camera.zoom = 0.91 / limite;
    camera.updateProjectionMatrix();
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    if (detalheAtivo) enquadrarDetalhe();
    else enquadrar();
  }
  resize();
  new ResizeObserver(resize).observe(canvas);

  const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const curso = G.avanco / 1000;
  (function loop() {
    for (const p of portas) {
      p.abertura += (p.alvo - p.abertura) * (reduzir ? 1 : 0.1);
      p.eixo.rotation.y = p.sentido * p.abertura * Math.PI / 2;
    }
    for (const d of drawers) {
      d.open += reduzir ? d.target - d.open : (d.target - d.open) * 0.08;
      d.g.position.z = d.open * curso;
      d.trilhoIntermediario.position.z = d.g.position.z / 2;
    }
    controls.update();
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  })();
}
iniciarVista();
