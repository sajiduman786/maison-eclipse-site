// Le flacon Maison Éclipse en 3D, fabriqué en code d'après les photos des flacons :
// verre rectangulaire épais aux angles arrondis, fond épais, col métallique, gros bouchon cylindrique.
// L'étiquette de chaque référence (assets/parfums/<id>/etiquette.png, générée par etiquettes/exporter-site.ps1) est posée sur la face avant.
//
// Tailles en mètres (proportions mesurées sur les photos, contenance à confirmer) :
// verre 54 x 94 x 34 mm, bouchon Ø 29 x 24 mm, col Ø 19,5 x 6,5 mm, étiquette 40 x 66,7 mm : agrandie pour la vitrine (la vraie fait 30 x 50 mm),
// en gardant ses proportions et en restant sur la face plate du verre (54 mm moins les arrondis de 6,5 mm).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { createShowcase } from "./showcase.js";
import { PARFUMS, parfum, image, JUS_UNIQUE } from "./parfums.js";

const V = { w: 0.054, h: 0.094, d: 0.034, r: 0.0065 }; // verre
const COL = { r: 0.00975, h: 0.0065 };
const BOUCHON = { r: 0.0146, h: 0.024 };
const ETIQUETTE = { w: 0.04, h: 0.04 * (50 / 30), y: 0.046 };
const BLANC = new THREE.Color("#ffffff");
const METAUX = {
  or: { color: "#cfae6e", roughness: 0.16 },
  argent: { color: "#d9dadb", roughness: 0.13 },
  noir: { color: "#151515", roughness: 0.32 }, // bouchon noir laqué
};

// Un cylindre aux arêtes légèrement chanfreinées : elles accrochent la lumière comme sur le vrai bouchon.
function cylindre(r, h, chanfrein) {
  const c = chanfrein;
  const profil = [[0, 0], [r - c, 0], [r, c], [r, h - c], [r - c, h], [0, h]].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(profil, 96);
}

// Surface de l'étiquette, lue dans l'image elle-même : le décor (tout ce qui n'a pas la couleur du fond)
// devient du métal poli en léger relief, le papier reste mat. Le décor brille quand le flacon tourne.
// La couleur du fond est prise dans le coin de l'image : ça marche aussi bien sur un fond sombre que sur un fond blanc.
// Rouge = relief (bumpMap), vert = rugosité (roughnessMap), bleu = métal (metalnessMap).
function surfaceEtiquette(im) {
  const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
  const c = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(im, 0, 0, w, h);
  const px = g.getImageData(0, 0, w, h), d = px.data;
  const lisse = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
  const f0 = [d[0], d[1], d[2]]; // le fond, dans le coin (hors du cadre)
  for (let i = 0; i < d.length; i += 4) {
    const ecart = Math.hypot(d[i] - f0[0], d[i + 1] - f0[1], d[i + 2] - f0[2]) / 441.7; // 0 = fond, 1 = écart maximal
    const m = lisse(0.05, 0.16, ecart);
    d[i] = Math.round(m * 255);
    d[i + 1] = Math.round((0.82 - 0.6 * m) * 255);
    d[i + 2] = Math.round(m * 255);
  }
  g.putImageData(px, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8;
  return t;
}

// Ombre douce sous le flacon : un rectangle arrondi flou, plus sombre au centre.
function ombre() {
  const c = Object.assign(document.createElement("canvas"), { width: 256, height: 256 });
  const g = c.getContext("2d");
  g.filter = "blur(22px)";
  g.fillStyle = "rgba(40,30,15,0.55)";
  g.beginPath();
  g.roundRect(64, 78, 128, 100, 26);
  g.fill();
  g.filter = "blur(8px)";
  g.fillStyle = "rgba(30,22,10,0.5)";
  g.beginPath();
  g.roundRect(78, 92, 100, 72, 16);
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const plan = new THREE.Mesh(
    new THREE.PlaneGeometry(V.w * 2, V.w * 2),
    new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }),
  );
  plan.rotation.x = -Math.PI / 2;
  plan.position.y = 0.0002;
  plan.renderOrder = -0.5;
  return plan;
}

// Épaisseur du verre, face par face (vert = épaisseur) : fine au centre des faces, très épaisse sur les bords.
// Sur un vrai flacon en verre épais, c'est ce qui assombrit et teinte les arêtes, et y tord fortement ce qui est derrière.
function epaisseurVerre() {
  const n = 128, c = Object.assign(document.createElement("canvas"), { width: n, height: n });
  const g = c.getContext("2d"), px = g.createImageData(n, n);
  const lisse = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const bord = Math.max(Math.abs((2 * x + 1) / n - 1), Math.abs((2 * y + 1) / n - 1));
    const v = 0.06 + 0.94 * lisse(0.8, 0.99, bord);
    px.data.set([0, Math.round(v * 255), 0, 255], (y * n + x) * 4);
  }
  g.putImageData(px, 0, 0);
  return new THREE.CanvasTexture(c);
}

function construire() {
  // Verre épais et très clair. Là où il est épais (les arêtes), il prend une teinte gris-vert comme le vrai verre,
  // réfracte plus et se colore un peu sur les bords (dispersion).
  const verre = new THREE.MeshPhysicalMaterial({
    name: "Verre", color: "#ffffff", metalness: 0, roughness: 0, transmission: 1, ior: 1.52,
    thickness: 0.024, thicknessMap: epaisseurVerre(),
    dispersion: 0.25, attenuationColor: new THREE.Color("#d9e3d6"), attenuationDistance: 0.2,
    specularIntensity: 1, envMapIntensity: 1.9,
  });
  // Le parfum réfracte lui aussi. Il est en DoubleSide : three.js dessine alors sa face arrière dans l'image
  // que le verre réfracte, si bien qu'on voit le liquide teinté à travers le verre, et l'étiquette à travers le liquide.
  const jus = new THREE.MeshPhysicalMaterial({
    name: "Jus", color: "#e6c47e", metalness: 0, roughness: 0.02, transmission: 1, thickness: 0.026, ior: 1.36,
    attenuationColor: new THREE.Color("#e6c47e"), attenuationDistance: 0.2, specularIntensity: 0.5, envMapIntensity: 0.9,
    side: THREE.DoubleSide,
  });
  const tubeMat = new THREE.MeshStandardMaterial({ name: "Tube", color: "#d9d3c6", roughness: 0.2 });
  const papier = new THREE.MeshStandardMaterial({ name: "Dos", color: "#e8e0cf", roughness: 0.9 });
  // métal poli miroir, avec un léger vernis
  const metal = new THREE.MeshPhysicalMaterial({
    name: "Bouchon", color: METAUX.or.color, metalness: 1, roughness: METAUX.or.roughness, clearcoat: 0.6, clearcoatRoughness: 0.05, envMapIntensity: 1.45,
  });
  // « transparent » (tout en restant opaque) : three.js la dessine alors après le verre et le parfum,
  // et elle ne fait pas partie de l'image qu'ils réfractent. Sinon des copies déformées de l'étiquette
  // apparaissent dans les parois dès qu'on tourne un peu le flacon, alors qu'elle est collée à l'extérieur.
  const etiquette = new THREE.MeshPhysicalMaterial({
    name: "Etiquette", color: "#ffffff", roughness: 1, metalness: 1, bumpScale: 1.5, envMapIntensity: 1.2,
    transparent: true, opacity: 1,
  });

  const flacon = new THREE.Group();
  // verre
  const corps = new THREE.Mesh(new RoundedBoxGeometry(V.w, V.h, V.d, 6, V.r), verre);
  corps.position.y = V.h / 2;
  // jus : parois de 5,5 mm, fond épais de 10 mm (comme sur les photos), rempli jusqu'à 7 mm du haut
  const liquide = new THREE.Mesh(new RoundedBoxGeometry(V.w - 0.011, 0.077, V.d - 0.011, 4, 0.0035), jus);
  liquide.position.y = 0.010 + 0.077 / 2;
  // col métallique (bague sertie) et petit rebord
  const col = new THREE.Mesh(cylindre(COL.r, COL.h, 0.0005), metal);
  col.position.y = V.h - 0.0004;
  const rebord = new THREE.Mesh(cylindre(COL.r + 0.0006, 0.0013, 0.0003), metal);
  rebord.position.y = V.h - 0.0004;
  // bouchon
  const bouchon = new THREE.Mesh(cylindre(BOUCHON.r, BOUCHON.h, 0.0007), metal);
  bouchon.position.y = V.h + COL.h - 0.0006;
  // étiquette, posée sur la face avant
  const avant = new THREE.Mesh(new THREE.PlaneGeometry(ETIQUETTE.w, ETIQUETTE.h), etiquette);
  avant.position.set(0, ETIQUETTE.y, V.d / 2 + 0.00025);
  // dos de l'étiquette, vu à travers le verre et le parfum quand le flacon est de dos
  const dos = new THREE.Mesh(new THREE.PlaneGeometry(ETIQUETTE.w, ETIQUETTE.h), papier);
  dos.rotation.y = Math.PI;
  dos.position.set(0, ETIQUETTE.y, V.d / 2 + 0.0002);
  // tube plongeur du vaporisateur
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.0007, 0.0007, V.h - 0.012, 12), tubeMat);
  tube.position.set(0, V.h / 2 + 0.006, -0.002);
  flacon.add(tube, liquide, corps, col, rebord, bouchon, avant, dos);
  return { flacon, mats: { verre, jus, metal, etiquette } };
}

// Reflets de studio clair (le site est ivoire) : grandes boîtes à lumière blanches et bandes sombres fines
// qui dessinent les arêtes du verre. Une pièce sombre rendrait l'or marron.
function studio() {
  const salle = new THREE.Scene();
  salle.background = new THREE.Color("#d8cfbf");
  const bande = (w, h, x, y, z, couleur, force) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(couleur).multiplyScalar(force), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    salle.add(m);
  };
  bande(1.6, 7, -4, 0.5, 2, "#ffffff", 3.2); // grande boîte à lumière à gauche
  bande(0.8, 7, 4, 0.5, 1, "#ffffff", 2.6); // bande à droite
  bande(6, 2, 0, 5, 0, "#ffffff", 2.2); // lumière du dessus
  bande(4, 3, 2, 1.2, 5, "#fff8ea", 1.6); // lumière douce de face, pour l'étiquette et le bouchon
  bande(2.5, 4, 1.5, 0, -4, "#f3dfb0", 1.6); // reflet doré clair derrière
  // filets de lumière très fins et très forts : les liserés blancs nets le long des arêtes du verre
  bande(0.12, 7, -2.9, 0.5, 2.9, "#ffffff", 9);
  bande(0.1, 7, 3.1, 0.5, 2.6, "#ffffff", 8);
  bande(0.1, 7, 0.9, 0.5, 4, "#ffffff", 6);
  bande(5, 0.12, 0, 3.2, 2.8, "#ffffff", 6); // filet horizontal : le haut des épaules du flacon
  // bandes sombres : elles dessinent les arêtes, comme les drapeaux noirs d'un studio photo
  bande(0.6, 7, -2.4, 0.5, 3.6, "#262320", 1);
  bande(0.5, 7, 2.3, 0.5, 3.5, "#262320", 1);
  bande(0.7, 7, 3.4, 0.5, -2.2, "#262320", 1);
  bande(0.7, 7, -3.5, 0.5, -1.8, "#262320", 1);
  bande(0.35, 7, -1.2, 0.5, 4.2, "#3a352d", 1);
  bande(6, 0.6, 0, -2.6, 3, "#2c2924", 1); // sol sombre devant : il assombrit le bas des parois, comme sur les photos
  return salle;
}

// Halo derrière le flacon, accroché à la caméra : il reste derrière quel que soit l'angle.
// Ses bords sont exactement l'ivoire de la page, donc le canvas se fond dedans.
function halo(scene, camera) {
  const c = Object.assign(document.createElement("canvas"), { width: 512, height: 512 });
  const g = c.getContext("2d");
  const d = g.createRadialGradient(256, 256, 0, 256, 256, 256);
  d.addColorStop(0, "#fffdf6");
  d.addColorStop(0.14, "#f8edd5");
  d.addColorStop(0.42, "#f7f2e8");
  d.addColorStop(1, "#f7f2e8");
  g.fillStyle = d;
  g.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const fond = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: tex, depthWrite: false, toneMapped: false }));
  fond.position.set(0, 0, -8);
  fond.renderOrder = -1;
  camera.add(fond);
  scene.add(camera);
}

const nomPour = (p) => `Flacon ${p.nom}, ${p.type.toLowerCase()} Maison Éclipse`;

/**
 * Montre le flacon dans `element`. Renvoie { show(id) } pour changer de référence :
 * le flacon fait un tour sur lui-même et change d'étiquette quand il est de dos.
 */
export function createBottle(element, id) {
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const chargeur = new THREE.TextureLoader();
  const textures = new Map();
  const texture = (p) => {
    if (!textures.has(p.id)) {
      textures.set(p.id, chargeur.loadAsync(image(p, "etiquette", "png")).then((t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        return { image: t, surface: surfaceEtiquette(t.image) };
      }));
    }
    return textures.get(p.id);
  };

  let actuel = parfum(id) ?? PARFUMS[0], mats = null, tour = null;
  // Pour regarder le flacon immobile sous un angle précis : ajouter ?pose=0.4 à l'adresse (en radians).
  const pose = parseFloat(new URLSearchParams(location.search).get("pose"));
  const fige = Number.isFinite(pose);

  function habiller(p, t) {
    if (!mats) return;
    const m = mats.etiquette;
    m.map = t?.image ?? null;
    m.roughnessMap = m.metalnessMap = m.bumpMap = t?.surface ?? null;
    m.roughness = t ? 1 : 0.6;
    m.metalness = t ? 1 : 0.1;
    m.color.set(t ? "#ffffff" : p.couleurs.etiquette);
    m.needsUpdate = true;
    const metal = METAUX[p.couleurs.bouchon] ?? METAUX.or;
    mats.metal.color.set(metal.color);
    mats.metal.roughness = metal.roughness;
    const jus = JUS_UNIQUE || p.couleurs.jus;
    mats.jus.color.set(jus).lerp(BLANC, 0.45); // la couleur compte deux fois (face avant et face arrière du liquide)
    mats.jus.attenuationColor.set(jus);
    element.querySelector("canvas")?.setAttribute("aria-label", nomPour(p) + ". Tournez-le avec les flèches du clavier.");
    vue.redraw();
  }

  // Un tour complet en 0,9 s ; l'étiquette change à mi-tour, quand elle ne se voit pas.
  function pirouette(auMilieu) {
    const model = vue.model;
    if (!model || calme) return auMilieu();
    if (tour) { cancelAnimationFrame(tour.raf); tour.fini || tour.auMilieu(); }
    const depart = model.rotation.y, debut = performance.now(), duree = 900;
    tour = { auMilieu, fini: false, raf: 0 };
    const t = tour;
    const pas = (now) => {
      const k = Math.min(1, (now - debut) / duree);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      model.rotation.y = depart + e * Math.PI * 2;
      if (k >= 0.5 && !t.fini) { t.fini = true; t.auMilieu(); }
      vue.redraw();
      if (k < 1) t.raf = requestAnimationFrame(pas); else if (tour === t) tour = null;
    };
    t.raf = requestAnimationFrame(pas);
  }

  const vue = createShowcase(element, {
    async build() {
      const { flacon, mats: m } = construire();
      mats = m;
      habiller(actuel, await texture(actuel).catch(() => null));
      return flacon;
    },
    environment: studio,
    extras: halo,
    label: nomPour(actuel),
    shadow: false,
    background: "#f7f2e8", // ivoire comme la page : le verre transparent a besoin d'un fond opaque derrière lui
    spin: fige ? 0 : 0.35,
    angle: fige ? pose : 0.42,
    tilt: 0.1,
    room: 1.08,
    exposure: 1.05,
    // l'ombre est ajoutée une fois le flacon cadré, pour ne pas changer le cadrage
    onReady() { vue.model?.children[0]?.add(ombre()); vue.redraw(); },
  });

  return {
    async show(nouvel) {
      const p = parfum(nouvel);
      if (!p || p === actuel) return;
      actuel = p;
      const t = await texture(p).catch(() => null);
      if (p !== actuel) return; // on a déjà choisi une autre référence entre-temps
      if (!mats) return; // pas encore construit : il le sera directement avec la bonne étiquette
      pirouette(() => habiller(p, t));
    },
    precharger(liste = PARFUMS) { liste.forEach((p) => texture(p).catch(() => {})); },
    vue,
  };
}
