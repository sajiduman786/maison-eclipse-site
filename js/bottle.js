// Flacon Maison Éclipse 50 ml, fabriqué en code (aucun modèle de flacon de parfum dans la bibliothèque gratuite).
// Aperçu provisoire : à remplacer par le fichier 3D du vrai flacon (GLB) quand il existe, avec createShowcase({ url }).
//
// Tailles réelles en mètres : verre 50 x 85 x 30 mm, fond épais de 10 mm, bouchon 32 x 30 x 24 mm.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { createShowcase } from "./showcase.js";

const OR = "#c9a96e";

function image(src) {
  return new Promise((ok, ko) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = ko;
    im.src = src;
  });
}

// Le logo de l'animation (a.png : relief + forme dorée ; b.png : « EXTRAIT DE PARFUM » en rouge),
// découpé et transformé en deux textures : la forme (alphaMap) et le relief (normalMap).
async function logoTextures() {
  const [a, b] = await Promise.all([image("assets/eclipse/a.png"), image("assets/eclipse/b.png")]);
  const X = 1370, Y = 200, W = 1100, H = 1750, w = 640, h = Math.round((640 * H) / W);
  const lire = (im) => {
    const c = Object.assign(document.createElement("canvas"), { width: w, height: h });
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(im, X, Y, W, H, 0, 0, w, h);
    return g.getImageData(0, 0, w, h);
  };
  const A = lire(a), B = lire(b);
  const forme = new ImageData(w, h), relief = new ImageData(w, h);
  for (let i = 0; i < w * h * 4; i += 4) {
    const v = Math.max(A.data[i + 2], B.data[i]); // forme dorée ou texte
    forme.data.set([v, v, v, 255], i);
    const nx = A.data[i] / 127.5 - 1, ny = A.data[i + 1] / 127.5 - 1;
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    relief.data.set([A.data[i], A.data[i + 1], Math.round(nz * 127.5 + 127.5), 255], i);
  }
  const tex = (data) => {
    const c = Object.assign(document.createElement("canvas"), { width: w, height: h });
    c.getContext("2d").putImageData(data, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = 4;
    return t;
  };
  return { forme: tex(forme), relief: tex(relief), ratio: w / h };
}

async function buildBottle() {
  const flacon = new THREE.Group();

  const verre = new THREE.MeshPhysicalMaterial({
    name: "Verre", color: "#ffffff", metalness: 0, roughness: 0.04, transmission: 1, thickness: 0.012, ior: 1.5,
    specularIntensity: 1, envMapIntensity: 1.4,
  });
  const jus = new THREE.MeshPhysicalMaterial({
    // opaque : un objet transparent n'est pas vu à travers un autre objet transparent dans three.js
    name: "Jus", color: "#e6c47e", roughness: 0.12, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08,
    sheen: 0.6, sheenColor: new THREE.Color("#fff1c9"), envMapIntensity: 0.9,
  });
  const metal = new THREE.MeshPhysicalMaterial({
    name: "Bouchon", color: OR, metalness: 1, roughness: 0.22, clearcoat: 0.4, clearcoatRoughness: 0.15, envMapIntensity: 1.3,
  });

  // verre
  const corps = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.085, 0.03, 5, 0.004), verre);
  corps.position.y = 0.0425;
  // jus (fond de verre épais de 10 mm, rempli aux trois quarts)
  const liquide = new THREE.Mesh(new RoundedBoxGeometry(0.041, 0.06, 0.021, 4, 0.003), jus);
  liquide.position.y = 0.01 + 0.03;
  // col
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.0075, 0.006, 32), verre);
  col.position.y = 0.085 + 0.003;
  // bague dorée et bouchon
  const bague = new THREE.Mesh(new RoundedBoxGeometry(0.034, 0.003, 0.026, 2, 0.001), metal);
  bague.position.y = 0.0915;
  const bouchon = new THREE.Mesh(new RoundedBoxGeometry(0.032, 0.03, 0.024, 5, 0.0025), metal);
  bouchon.position.y = 0.093 + 0.015;
  flacon.add(corps, liquide, col, bague, bouchon);

  // logo doré en relief sur la face avant
  try {
    const { forme, relief, ratio } = await logoTextures();
    const haut = 0.056, large = haut * ratio;
    const logoMat = new THREE.MeshPhysicalMaterial({
      name: "Logo", color: OR, metalness: 1, roughness: 0.25, alphaMap: forme, alphaTest: 0.45,
      normalMap: relief, normalScale: new THREE.Vector2(1.2, 1.2), side: THREE.DoubleSide, envMapIntensity: 1.4,
    });
    const logo = new THREE.Mesh(new THREE.PlaneGeometry(large, haut), logoMat);
    logo.position.set(0, 0.044, 0.0151);
    flacon.add(logo);
  } catch (e) {
    // sans le logo, le flacon reste montré
  }
  return flacon;
}

// Reflets de studio clair (le site est ivoire) : pièce claire et chaude, grandes boîtes à lumière blanches,
// et deux bandes grises fines qui dessinent les arêtes du verre. Une pièce sombre rendrait l'or marron.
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
  bande(4, 3, 2, 1.2, 5, "#fff8ea", 1.8); // lumière douce de face, pour le logo et le bouchon
  bande(2.5, 4, 1.5, 0, -4, "#f3dfb0", 1.6); // reflet doré clair derrière
  bande(0.5, 7, -2.6, 0.5, 3.4, "#3a352d", 1); // bandes sombres fines : elles dessinent les arêtes
  bande(0.4, 7, 2.2, 0.5, 3.6, "#3a352d", 1);
  bande(0.5, 7, 3.2, 0.5, -2.4, "#3a352d", 1);
  bande(0.5, 7, -3.4, 0.5, -2, "#3a352d", 1);
  return salle;
}

// Halo derrière le flacon, accroché à la caméra : il reste toujours derrière, quel que soit l'angle.
// C'est lui qu'on voit à travers le verre et le jus.
// Les bords sont exactement de l'ivoire de la page, donc le canvas se fond dedans.
function halo(scene, camera) {
  const c = Object.assign(document.createElement("canvas"), { width: 512, height: 512 });
  const g = c.getContext("2d");
  const d = g.createRadialGradient(256, 256, 0, 256, 256, 256);
  d.addColorStop(0, "#fffdf6");
  d.addColorStop(0.14, "#f8edd5"); // lueur dorée douce derrière le flacon
  d.addColorStop(0.42, "#f7f2e8"); // puis l'ivoire exact de la page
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

export function createBottle(element) {
  return createShowcase(element, {
    build: buildBottle,
    environment: studio,
    extras: halo,
    label: "Flacon Maison Éclipse, extrait de parfum 50 ml",
    shadow: false,
    background: "#f7f2e8", // ivoire comme la page : le verre transparent a besoin d'un fond opaque derrière lui
    spin: 0.4,
    angle: 0.35,
    tilt: 0.12,
    room: 1.05,
    exposure: 1.05,
  });
}
