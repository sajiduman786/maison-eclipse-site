// showcase.js du skill threejs-website (kit Mint), adapté :
// - option `build` : un objet fabriqué en code au lieu d'un fichier GLB ;
// - option `environment` : les reflets (par défaut la pièce de three.js) ;
// - option `extras(scene, camera)` : ajouter un décor qui ne compte pas dans le cadrage ;
// - THREE.Clock au lieu de THREE.Timer (three 0.170).
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

/**
 * Montre un objet 3D sur la page : se charge seulement quand il va être vu, se cadre tout seul, ne dessine que quand quelque chose change,
 * et laisse la page défiler (molette et glissement vertical au doigt). Flèches du clavier pour le tourner.
 * Ce qui est dans l'élément avant (une image, un dessin) reste jusqu'à ce que l'objet soit là, et pour de bon s'il ne peut pas s'afficher.
 */
export function createShowcase(element, {
  url, build, environment, extras, label = "3D model", background = null, spin = 0.35, angle = 0.6, tilt = 0.28, room = 1.12, exposure = 1,
  shadow = true, loader = new GLTFLoader(), onReady = () => {}, onError = console.error,
}) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, clock = new THREE.Clock();
  const materials = new Map(), wishes = new Map(), listeners = new AbortController();
  let renderer, scene, camera, controls, model, visible = false, touched = false, dirty = true, closed = false;

  async function begin() {
    const loaded = build ? await build() : (await loader.loadAsync(url).catch(cause => { throw new Error("Could not load " + url, { cause }); })).scene;
    if (closed) return;
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: background === null });
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = exposure;
    renderer.shadowMap.enabled = shadow;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const { domElement: canvas } = renderer;
    canvas.style.cssText = "display:block;position:absolute;inset:0;width:100%;height:100%;cursor:grab;opacity:0;transition:opacity .8s";
    canvas.tabIndex = 0;
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", label + ". Tournez-le avec les flèches du clavier.");
    if (getComputedStyle(element).position === "static") element.style.position = "relative";
    element.append(canvas);

    scene = new THREE.Scene();
    if (background !== null) scene.background = new THREE.Color(background);
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(environment ? environment() : new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // L'objet prend une unité de haut ou de large et se pose au milieu, pour que lumière et caméra marchent avec n'importe quoi.
    model = new THREE.Group();
    const box = new THREE.Box3().setFromObject(loaded), size = box.getSize(new THREE.Vector3()), middle = box.getCenter(new THREE.Vector3());
    const scale = 1 / Math.max(size.x, size.y, size.z);
    loaded.position.sub(new THREE.Vector3(middle.x, box.min.y, middle.z));
    model.add(loaded);
    model.scale.setScalar(scale);
    model.traverse(obj => {
      if (!obj.isMesh) return;
      obj.castShadow = shadow;
      for (const material of [obj.material].flat()) materials.set(material.name, material);
    });
    for (const [name, color] of wishes) materials.get(name)?.color.set(color);
    scene.add(model);
    if (shadow) {
      const sun = new THREE.DirectionalLight("#fff", 1.4);
      sun.position.set(1.2, 3, 1.4);
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      sun.shadow.radius = 6;
      sun.shadow.normalBias = 0.01;
      Object.assign(sun.shadow.camera, { left: -1.2, right: 1.2, top: 1.2, bottom: -1.2, near: 0.5, far: 6 });
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.ShadowMaterial({ opacity: 0.22 }));
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      scene.add(sun, floor);
    }

    const height = size.y * scale, around = (Math.hypot(size.x, size.z) * scale) / 2;
    camera = new THREE.PerspectiveCamera(30, 1, 0.05, 30);
    extras?.(scene, camera);
    controls = new OrbitControls(camera, canvas);
    // Un doigt vers le haut ou le bas fait toujours défiler la page ; de côté, il tourne l'objet.
    canvas.style.touchAction = "pan-y";
    controls.target.set(0, height / 2, 0);
    Object.assign(controls, { enablePan: false, enableDamping: true, minPolarAngle: 0.25, maxPolarAngle: Math.PI / 2 - 0.02 });
    // La molette appartient à la page. Elle zoome seulement avec Ctrl ou Cmd (le pincement du pavé tactile).
    // (Sans bloquer l'événement : le défilement doux de la page, Lenis, doit continuer à le recevoir.)
    controls.enableZoom = false;
    canvas.addEventListener("wheel", event => { controls.enableZoom = event.ctrlKey || event.metaKey; }, { capture: true, signal: listeners.signal });
    controls.addEventListener("start", () => { touched = true; canvas.style.cursor = "grabbing"; });
    controls.addEventListener("end", () => { canvas.style.cursor = "grab"; });
    controls.addEventListener("change", () => { dirty = true; });
    canvas.addEventListener("keydown", event => {
      const turn = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12] }[event.key];
      if (!turn) return;
      event.preventDefault();
      touched = dirty = true;
      const at = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      at.theta += turn[0];
      at.phi = THREE.MathUtils.clamp(at.phi + turn[1], controls.minPolarAngle, controls.maxPolarAngle);
      camera.position.setFromSpherical(at).add(controls.target);
    }, { signal: listeners.signal });

    const frame = () => {
      const { clientWidth: width, clientHeight: tall } = element;
      if (!width || !tall) return;
      renderer.setSize(width, tall, false);
      camera.aspect = width / tall;
      camera.updateProjectionMatrix();
      const up = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), high = (height / 2) * Math.cos(tilt) + around * Math.sin(tilt);
      const away = room * Math.max(high / up, around / (up * camera.aspect)) + around * 0.6, from = camera.position.clone().sub(controls.target);
      if (!touched) from.set(Math.sin(angle) * Math.cos(tilt), Math.sin(tilt), Math.cos(angle) * Math.cos(tilt));
      camera.position.copy(from.setLength(away)).add(controls.target);
      controls.minDistance = away * 0.45;
      controls.maxDistance = away * 1.4;
      controls.update();
      if (canvas.style.opacity === "1") renderer.render(scene, camera);
      dirty = true;
    };
    sizes.observe(element);
    frame();
    resize = frame;
    renderer.setAnimationLoop(() => {
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!visible) return;
      controls.update();
      // Il tourne doucement tant que personne ne le prend en main.
      if (spin && !touched && !calm) { model.rotation.y += spin * dt; dirty = true; }
      if (!dirty) return;
      dirty = false;
      renderer.render(scene, camera);
      if (canvas.style.opacity === "1") return;
      canvas.style.opacity = "1";
      setTimeout(() => { if (!closed) for (const child of element.children) if (child !== canvas) child.style.visibility = "hidden"; }, 850);
    });
  }

  let resize = () => {}, started = null;
  const start = () => (started ??= begin().then(() => { if (!closed) onReady(); }, error => { sight.disconnect(); onError(error); throw error; }));
  const sizes = new ResizeObserver(() => resize());
  const sight = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    dirty = true;
    if (visible) start().catch(() => {});
  }, { rootMargin: "300px" });
  sight.observe(element);

  return {
    get materials() { return [...materials.keys()]; },
    ready: start,
    paint(name, color) { wishes.set(name, color); materials.get(name)?.color.set(color); dirty = true; },
    material: name => (name === undefined ? materials.values().next().value : materials.get(name)),
    snapshot(quality = 0.86) {
      const turned = model.rotation.y;
      model.rotation.y = 0;
      renderer.render(scene, camera);
      const picture = renderer.domElement.toDataURL("image/webp", quality);
      model.rotation.y = turned;
      dirty = true;
      return picture;
    },
    redraw() { dirty = true; },
    get model() { return model; },
    dispose() {
      closed = true;
      listeners.abort();
      sight.disconnect();
      sizes.disconnect();
      renderer?.setAnimationLoop(null);
      controls?.dispose();
      model?.traverse(obj => {
        obj.geometry?.dispose();
        for (const material of [obj.material ?? []].flat()) {
          for (const value of Object.values(material)) if (value?.isTexture) value.dispose();
          material.dispose();
        }
      });
      scene?.environment?.dispose();
      renderer?.dispose();
      renderer?.domElement.remove();
      for (const child of element.children) child.style.visibility = "";
    },
  };
}
