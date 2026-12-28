// Animation d'ouverture Maison Éclipse, pilotée par le défilement (three.js).
// - descendre fait avancer l'éclipse, remonter la fait reculer ;
// - l'image est adoucie (le défilement est lissé) pour un rendu de cinéma ;
// - halo lumineux (bloom) sur ce qui brille, comme le faisait rend.py ;
// - la couronne, le grain et le reflet du logo restent vivants quand on s'arrête ;
// - plus rien n'est dessiné quand la section n'est plus à l'écran ;
// - si l'utilisateur a réduit les animations : trois images fixes, sans mouvement ;
// - baisse la résolution toute seule si l'appareil est trop lent, et affiche une image nette
//   en pleine résolution dès qu'on s'arrête de défiler (le logo reste net partout).
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { fragmentShader, vertexShader } from "./eclipse-shader.js";

const FIN = 11.5; // durée du film d'origine, en secondes
const DEBUT = 0.8; // on commence avec le Soleil déjà visible
const FIN_P = 0.72; // le logo doré apparaît sur le noir et il est complet à 72 % du défilement
const BLANC = [0.78, 0.94]; // puis le site s'illumine : passage au fond ivoire entre 78 % et 94 %

// courbe douce identique à film.html
const s = (a, b, v) => {
  v = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return v * v * v * (v * (v * 6 - 15) + 10);
};
const clamp01 = (v) => Math.max(0, Math.min(1, v));

// onReady(ok) : appelé quand l'éclipse est prête à être montrée (ok = true) ou qu'elle ne peut pas s'afficher (ok = false).
// Sert à lever le rideau d'ouverture (js/motion.js) au bon moment.
export function startEclipseIntro(section, { stage, onReady = () => {} }) {
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dpr = window.devicePixelRatio || 1;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
  } catch (e) {
    section.classList.add("is-fallback");
    onReady(false);
    return null;
  }
  // Le shader donne déjà des couleurs prêtes pour l'écran : aucune conversion en plus.
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor(0x000000, 1);
  const canvas = renderer.domElement;
  canvas.className = "intro-canvas";
  canvas.setAttribute("aria-hidden", "true");
  stage.prepend(canvas);

  const uniforms = {
    S: { value: new THREE.Vector2() }, C: { value: new THREE.Vector2() }, L: { value: new THREE.Vector2() }, sd: { value: new THREE.Vector2() },
    R: { value: 1 }, K: { value: 1 }, Z: { value: 1 }, t: { value: 0 }, sh: { value: 0 }, off: { value: 0 }, tot: { value: 0 },
    fl: { value: 0 }, cg: { value: 0 }, dim: { value: 0 }, rev: { value: 0 }, sunA: { value: 1 }, fade: { value: 1 }, wb: { value: 0 }, bb: { value: 0 }, aw: { value: 0.5 },
    A: { value: null }, B: { value: null },
  };
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, depthTest: false, depthWrite: false }));
  mesh.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(mesh);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  // Halo lumineux autour de ce qui brille (Soleil, éclat du diamant, couronne, or du logo)
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.4, 0.45, 0.68);
  composer.addPass(bloom);

  // Résolution : 1,5 au maximum pendant l'éclipse, 2 quand le logo apparaît (pour qu'il soit net).
  // « limite » baisse toute seule si l'appareil est trop lent.
  let limite = 1;
  const plafond = (t) => Math.min(dpr, t >= 8.3 ? 2 : 1.5);
  let ratio = plafond(0);
  function qualite(t) {
    const voulu = Math.max(0.6, plafond(t) * limite);
    if (Math.abs(voulu - ratio) > 0.01) { ratio = voulu; resize(); images = 0; lent = 1 / 60; }
  }
  const taille = new THREE.Vector2();
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(ratio);
    composer.setSize(w, h);
  }

  // Place l'éclipse et le logo selon l'écran, puis dessine l'instant t du film.
  // vie : secondes écoulées, pour ce qui bouge même à l'arrêt ; p : avancement du défilement (0 à 1)
  function draw(t, vie, p, blanc) {
    renderer.getDrawingBufferSize(taille);
    const W = taille.x, H = taille.y;
    const R0 = Math.min(0.19 * H, 0.3 * W);
    const Rf = Math.min((0.86 * W) / 5.2, (0.8 * H) / 8.16);
    const Lx = W / 2, Ly = H / 2 + 1.63 * Rf;
    const z = s(5.0, 7.4, t);
    const souffle = 1 + 0.07 * s(3.5, 4.7, t) * (1 - z); // l'éclipse s'approche au moment de la totalité
    const R = R0 * (1 + (0.039 * Math.min(t, 5)) / 5) * souffle * (1 - z) + Rf * z;
    const m = Math.min(1, t / 3.9);
    const tot = s(3.65, 4.55, t), dim = s(5.9, 7.9, t);
    const eclat = 0.22 * Math.exp(-Math.pow((t - 4.15) / 0.4, 2)); // la couronne s'embrase quand la Lune couvre tout
    const u = uniforms;
    u.S.value.set(W, H);
    u.C.value.set(W / 2, (H / 2) * (1 - z) + Ly * z);
    u.L.value.set(Lx, Ly);
    u.sd.value.set(0, -p * H * 0.35); // les étoiles glissent avec la page
    u.R.value = R;
    u.K.value = 210 / Rf;
    u.Z.value = R0 / 410;
    u.t.value = vie * 0.6 + t;
    u.sh.value = 0.55 * Math.sin(t * 0.42 - 1.9) + (calme ? 0 : 0.22 * Math.sin(vie * 0.45) * s(9.6, FIN, t));
    u.off.value = 1.55 * Math.pow(1 - m, 1.35);
    u.tot.value = tot;
    u.dim.value = dim;
    u.cg.value = tot * (1 - 0.82 * dim) * (1 + eclat); // couronne un peu plus discrète derrière le logo
    u.sunA.value = 1 - s(3.88, 3.98, t);
    u.fl.value = Math.exp(-Math.pow((t - 3.86) / (t < 3.86 ? 0.1 : 0.24), 2)) * 1.25; // le diamant jaillit à la toute fin, après les perles
    u.rev.value = clamp01((t - 7.0) / 2.6);
    u.wb.value = blanc;
    u.bb.value = s(3.45, 3.56, t) * (1 - s(3.8, 3.87, t)); // perles de Baily, juste avant le diamant
    u.aw.value = 0.6 - 0.52 * s(3.5, 3.84, t); // le chapelet raccourcit jusqu'à la dernière perle
    // moins de halo sur le Soleil et sur le logo (le halo adoucit ses bords), plus sur la couronne
    bloom.strength = (0.4 - 0.18 * tot * (1 - dim) - 0.14 * dim + 0.3 * eclat) * (1 - blanc);
    composer.render();
  }

  // Avancement du défilement dans la section (0 en haut, 1 quand elle se termine)
  const progression = () => {
    const parcours = section.offsetHeight - innerHeight;
    return parcours > 0 ? clamp01(-section.getBoundingClientRect().top / parcours) : 0;
  };
  const blancPour = (p) => (calme ? (p >= 0.8 ? 1 : 0) : s(BLANC[0], BLANC[1], p)) * (instant >= 0 ? 0 : 1);
  // Pour regarder un moment précis : ajouter ?instant=3.78 à l'adresse (secondes du film, de 0.8 à 11.5).
  const instant = parseFloat(new URLSearchParams(location.search).get("instant"));
  const tempsPour = (p) => {
    if (instant >= 0) return instant;
    if (calme) return p < 0.3 ? 2.4 : p < 0.6 ? 4.6 : FIN; // trois images fixes
    // Le défilement ralentit autour des perles de Baily, du diamant et de la totalité (3,4 à 4,25 s du film),
    // sinon ce moment passerait en un coup de molette.
    const v = Math.min(1, p / FIN_P);
    const cles = [[0, DEBUT], [0.18, 3.4], [0.38, 4.25], [1, FIN]];
    for (let i = 1; i < cles.length; i++) {
      const [v0, t0] = cles[i - 1], [v1, t1] = cles[i];
      if (v <= v1) return t0 + ((t1 - t0) * (v - v0)) / (v1 - v0);
    }
    return FIN;
  };

  // Textes qui apparaissent pendant le défilement
  const legendes = [...section.querySelectorAll("[data-from]")].map((el) => ({ el, de: +el.dataset.from, a: +el.dataset.to, o: -1 }));
  function textes(p) {
    for (const l of legendes) {
      const o = Math.min(s(l.de, l.de + 0.04, p), 1 - s(l.a - 0.04, l.a, p));
      if (Math.abs(o - l.o) > 0.005) { l.el.style.opacity = o.toFixed(3); l.o = o; }
    }
  }

  let pret = false, visible = true, boucle = false, montre = 0, vie = 0, avant = 0, lent = 1 / 60, images = 0, arret = 0;

  function frame(now) {
    if (!boucle) return;
    const dt = Math.min(0.1, (now - avant) / 1000 || 0);
    avant = now;
    const p = progression();
    montre += (p - montre) * (1 - Math.exp(-6 * dt)); // défilement lissé
    vie += dt;
    textes(p);
    const t = tempsPour(montre);
    // À l'arrêt sur un appareil lent : une image nette en pleine résolution, puis pause jusqu'au prochain défilement.
    if (Math.abs(p - montre) > 0.0004) arret = 0; else arret += dt;
    if (limite < 1 && arret > 0.4) {
      montre = p;
      ratio = plafond(t); resize();
      draw(tempsPour(p), vie, p, blancPour(p));
      boucle = false;
      return;
    }
    qualite(t);
    draw(t, vie, montre, blancPour(montre));
    // ajustement de qualité sur les appareils lents
    images++;
    lent = lent * 0.9 + dt * 0.1;
    if (images > 30 && lent > 0.026 && limite > 0.4) {
      limite = Math.max(0.4, limite * 0.8);
      qualite(t);
    }
    requestAnimationFrame(frame);
  }

  function demarrer() {
    if (!pret || boucle || !visible || document.hidden) return;
    if (calme) return dessinerUneFois();
    boucle = true;
    arret = 0;
    avant = performance.now();
    requestAnimationFrame(frame);
  }
  const arreter = () => { boucle = false; };

  // Mode « animations réduites » : une image à chaque changement, sans mouvement
  function dessinerUneFois() {
    if (!pret) return;
    const p = progression();
    textes(p);
    qualite(tempsPour(p));
    draw(tempsPour(p), 0, p, blancPour(p));
  }
  if (calme) addEventListener("scroll", () => requestAnimationFrame(dessinerUneFois), { passive: true });
  else addEventListener("scroll", () => demarrer(), { passive: true }); // relance après une pause

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    visible ? demarrer() : arreter();
  }).observe(section);
  document.addEventListener("visibilitychange", () => (document.hidden ? arreter() : demarrer()));
  new ResizeObserver(() => {
    resize();
    if (pret && !boucle) dessinerUneFois();
  }).observe(stage);
  resize();

  // Textures du logo (relief et rayons), préparées par prep.py
  const loader = new THREE.TextureLoader();
  const charger = (url) =>
    new Promise((ok, ko) =>
      loader.load(url, (tex) => {
        tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        ok(tex);
      }, undefined, ko)
    );

  Promise.all([charger("assets/eclipse/a.png"), charger("assets/eclipse/b.png")])
    .then(([a, b]) => {
      uniforms.A.value = a;
      uniforms.B.value = b;
      pret = true;
      montre = progression();
      dessinerUneFois();
      section.classList.add("is-ready");
      demarrer();
      onReady(true);
    })
    .catch(() => {
      canvas.remove();
      section.classList.add("is-fallback");
      onReady(false);
    });

  return { redraw: dessinerUneFois };
}
