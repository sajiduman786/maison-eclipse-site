// Étiquettes Maison Éclipse pour la Niimbot M3 (transfert thermique : une seule couleur, celle du ruban).
// Les tracés du logo et des textes viennent de marque.js (logo officiel, texte vectorisé).
// Unité de dessin : 0,1 mm. Le fichier d'impression est une image noir et blanc pure à 300 dpi :
// l'imprimante dépose le ruban (or ou noir) partout où l'image est noire.

const FORMAT = { largeur: 30, hauteur: 50 }; // mm, rouleau Niimbot 30 x 50 (étiquette en hauteur)
const W = FORMAT.largeur * 10;
const H = FORMAT.hauteur * 10;
const DPI = 300;
const PX = { l: Math.round((FORMAT.largeur / 25.4) * DPI), h: Math.round((FORMAT.hauteur / 25.4) * DPI) }; // 354 x 591
const TRAIT_MIN = 2.5; // 0,25 mm : plus fin, le ruban or accroche mal sur le film transparent
const GRAS_TEXTE = 0.5; // + 0,05 mm autour des lettres, pour que les déliés des empattements tiennent

// Boîtes des textes dans le repère d'origine (mesurées sur etiquette-clair.svg)
const BOITE = {
  nom: { x: 208.3, y: 938.9, w: 584.3, h: 202.7 }, // MAISON / ÉCLIPSE
  extrait: { x: 256.5, y: 1209.6, w: 487, h: 27.2 }, // EXTRAIT DE PARFUM
};

let uid = 0;
const f = (n) => +n.toFixed(2);

// Le soleil-lune. Les rayons ont un filet intérieur très fin dans le logo d'origine : on l'épaissit
// juste assez pour qu'il fasse 0,25 mm une fois imprimé. Le croissant est un « C » ouvert vers la droite :
// le disque qui le creuse est décalé en haut à droite.
function soleil(cx, cy, s, encre) {
  const id = "lune" + ++uid;
  const epais = Math.max(0, TRAIT_MIN / s - 3.58);
  return `<g transform="translate(${f(cx)} ${f(cy)}) scale(${s})" fill="${encre}">` +
    `<mask id="${id}" maskUnits="userSpaceOnUse" x="-140" y="-140" width="280" height="280"><circle r="108" fill="#fff"/><circle cx="25" cy="-17" r="97" fill="#000"/></mask>` +
    `<g stroke="${encre}" stroke-width="${f(epais)}" stroke-linejoin="round">${RAYONS.map((d) => `<path fill-rule="evenodd" d="${d}"/>`).join("")}</g>` +
    `<circle r="108" mask="url(#${id})"/></g>`;
}

function texte(d, boite, cx, haut, s, encre) {
  const tx = cx - (boite.x + boite.w / 2) * s;
  const ty = haut - boite.y * s;
  return `<g transform="translate(${f(tx)} ${f(ty)}) scale(${s})" fill="${encre}" stroke="${encre}" stroke-width="${f(GRAS_TEXTE / s)}" stroke-linejoin="round">${d.map((x) => `<path d="${x}"/>`).join("")}</g>`;
}
const nom = (cx, haut, s, encre) => texte([MAISON, ECLIPSE], BOITE.nom, cx, haut, s, encre);
const extrait = (cx, haut, s, encre) => texte([EXTRAIT], BOITE.extrait, cx, haut, s, encre);

// Filet horizontal avec un losange au centre
function filet(cx, y, demi, encre) {
  return `<g fill="${encre}"><path fill="none" stroke="${encre}" stroke-width="${TRAIT_MIN}" d="M${f(cx - demi)} ${y}H${f(cx - 10)}M${f(cx + 10)} ${y}H${f(cx + demi)}"/>` +
    `<path d="M${cx} ${y - 5.5}L${cx + 5.5} ${y}L${cx} ${y + 5.5}L${cx - 5.5} ${y}Z"/></g>`;
}

// Cadre aux coins creusés, comme celui de l'étiquette de la marque
function cadre(m, r, ep, encre) {
  const x0 = m, y0 = m, x1 = W - m, y1 = H - m;
  return `<path fill="none" stroke="${encre}" stroke-width="${ep}" d="M${x0 + r} ${y0}H${x1 - r}A${r} ${r} 0 0 0 ${x1} ${y0 + r}V${y1 - r}A${r} ${r} 0 0 0 ${x1 - r} ${y1}H${x0 + r}A${r} ${r} 0 0 0 ${x0} ${y1 - r}V${y0 + r}A${r} ${r} 0 0 0 ${x0 + r} ${y0}Z"/>`;
}

// Arche : côtés droits, haut en demi-cercle
function arche(m, ep, encre) {
  const x0 = m, x1 = W - m, R = (x1 - x0) / 2, cy = m + R, y1 = H - m;
  return `<path fill="none" stroke="${encre}" stroke-width="${ep}" d="M${x0} ${y1}V${cy}A${R} ${R} 0 0 1 ${x1} ${cy}V${y1}Z"/>`;
}

// Étoile à quatre branches des coins (tracé de la marque)
function etoile(cx, cy, s, encre) {
  return `<path fill="${encre}" transform="translate(${f(cx - 62 * s)} ${f(cy - 68 * s)}) scale(${s})" d="${ETOILE}"/>`;
}

// Les phases de la lune, comme sous le logo : croissants, demi-lune, pleine lune, puis l'inverse
function phases(cx, y, r, pas, encre) {
  const croissant = (k) => `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${Math.abs(k)} ${r} 0 0 ${k >= 0 ? 0 : 1} 0 ${-r}Z`;
  const liste = [[3.4, 1], [1.2, 1], [0, 1], null, [0, -1], [1.2, -1], [3.4, -1]];
  return `<g fill="${encre}">` + liste.map((p, i) => {
    const x = f(cx + (i - 3) * pas);
    return p ? `<path transform="translate(${x} ${y}) scale(${p[1]} 1)" d="${croissant(p[0])}"/>` : `<circle cx="${x}" cy="${y}" r="${r}"/>`;
  }).join("") + `</g>`;
}

const CX = W / 2;

// Étiquette retenue : « maison-eclipse », la même sur tous les flacons, sans nom de parfum.
// (La composition avec le nom du parfum, entre « MAISON ÉCLIPSE » et « EXTRAIT DE PARFUM », reste possible.)
// Le parfum Maison Éclipse porte déjà le nom de la maison : son étiquette n'a pas de ligne en plus.
const PARFUMS = [
  { id: "santal-de-paris", nom: "Santal de Paris", jus: "#e3bb63" },
  { id: "blanche-bete", nom: "Blanche Bête", jus: "#efe2b2" },
  { id: "ruby-kajal", nom: "Ruby by Kajal", jus: "#dfb466" },
  { id: "maison-eclipse", nom: null, jus: "#ecdc9c" },
];
const parfum = (id) => PARFUMS.find((p) => p.id === id) || PARFUMS[0];

// Les noms des parfums sont composés en Cormorant Garamond italique (la police des textes du logo), puis vectorisés
// avec opentype.js : l'étiquette reste 100 % vectorielle, sans dépendre des polices installées.
let POLICE = null;
function chargerPolice() {
  if (POLICE) return Promise.resolve(POLICE);
  return new Promise((ok, ko) => {
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/opentype.js@1.3.4/dist/opentype.min.js";
    s.onload = () => opentype.load("https://cdn.jsdelivr.net/npm/@fontsource/cormorant-garamond@5.1.0/files/cormorant-garamond-latin-600-italic.woff").then((p) => ok((POLICE = p)), ko);
    s.onerror = ko;
    document.head.append(s);
  });
}

// Nom du parfum en italique (bas de casse), centré ; réduit si besoin pour tenir dans largeurMax.
// L'italique le distingue de la marque et de « EXTRAIT DE PARFUM », tous deux en capitales.
function nomParfum(texte, cx, haut, cap, largeurMax, encre) {
  const upm = POLICE.unitsPerEm;
  const hCap = POLICE.tables.os2.sCapHeight || upm * 0.63;
  const espace = 0.02 * upm; // interlettrage léger
  const g = POLICE.stringToGlyphs(texte);
  const xs = [];
  let x = 0;
  g.forEach((gl, i) => {
    xs.push(x);
    x += gl.advanceWidth + espace + (g[i + 1] ? POLICE.getKerningValue(gl, g[i + 1]) : 0);
  });
  const largeur = x - espace;
  const s = Math.min(cap / hCap, largeurMax / largeur);
  const d = g.map((gl, i) => gl.getPath(xs[i], 0, upm).toPathData(1)).join("");
  return `<path transform="translate(${f(cx - (largeur * s) / 2)} ${f(haut + hCap * s)}) scale(${s.toFixed(5)})" fill="${encre}" stroke="${encre}" stroke-width="${f(GRAS_TEXTE / s)}" stroke-linejoin="round" d="${d}"/>`;
}

// L'étiquette : double cadre aux coins creusés, étoiles dans les coins (la variante « Cadre » choisie).
// La mise en page est calculée depuis le format : le contenu est centré verticalement dans le cadre intérieur.
// (Les essais Épuré et Arche, en 38,5 x 74,5 mm, restent visibles sur le canvas 21st.)
function dessin(p, e) {
  const m1 = 14, m2 = 22, r = 24; // cadres à 1,4 et 2,2 mm du bord : marge pour le décalage de l'étiquette dans l'imprimante
  const sEt = 0.3, dy = 6 * sEt; // étoiles des coins
  const avecNom = !!(p && p.nom);
  // avec un nom de parfum, le soleil et la marque se resserrent un peu pour lui faire de la place
  const sSol = avecNom ? 0.27 : 0.3, sNom = avecNom ? 0.34 : 0.36, sExt = 0.46;
  const hSol = 672 * sSol, hNom = BOITE.nom.h * sNom, hExt = BOITE.extrait.h * sExt;
  const capParfum = 26, hFil = 11; // nom du parfum : capitales de 2,6 mm (au plus)
  const blocs = [
    ["soleil", hSol, 0],
    ["nom", hNom, avecNom ? 28 : 34],
    ["filet", hFil, avecNom ? 18 : 22],
    ...(avecNom ? [["parfum", capParfum, 18]] : []),
    ["extrait", hExt, avecNom ? 28 : 20], // avec un nom : place pour les jambages (y, p)
  ];
  const total = blocs.reduce((t, [, h, g]) => t + h + g, 0);
  let y = m2 + (H - 2 * m2 - total) / 2;
  const pos = {};
  for (const [n, h, g] of blocs) { y += g; pos[n] = y; y += h; }
  const coins = [[m2, m2 + dy], [W - m2, m2 + dy], [m2, H - m2 - dy], [W - m2, H - m2 - dy]];
  return cadre(m1, r, 3.5, e) + cadre(m2, r, TRAIT_MIN, e) +
    coins.map(([x, yy]) => etoile(x, yy, sEt, e)).join("") +
    soleil(CX, pos.soleil + hSol / 2, sSol, e) +
    nom(CX, pos.nom, sNom, e) +
    filet(CX, f(pos.filet + hFil / 2), 48, e) +
    (avecNom ? nomParfum(p.nom, CX, pos.parfum, capParfum, 220, e) : "") +
    extrait(CX, pos.extrait, sExt, e);
}

// Rectangle aux coins arrondis en haut (rh) et en bas (rb)
function panneau(x0, y0, x1, y1, rh, rb) {
  return `M${x0} ${y0 + rh}A${rh} ${rh} 0 0 1 ${x0 + rh} ${y0}H${x1 - rh}A${rh} ${rh} 0 0 1 ${x1} ${y0 + rh}` +
    `V${y1 - rb}A${rb} ${rb} 0 0 1 ${x1 - rb} ${y1}H${x0 + rb}A${rb} ${rb} 0 0 1 ${x0} ${y1 - rb}Z`;
}

// Variante « en réserve », pour les étiquettes holographiques : deux grands aplats d'encre (haut et bas)
// où le logo, « MAISON ÉCLIPSE » et « EXTRAIT DE PARFUM » sont laissés sans encre, si bien que c'est
// l'holographique qui forme les lettres. Le nom du parfum est imprimé sur la bande holographique du milieu.
// Les réserves sont un peu grossies (le même filet que les textes) : à l'impression, l'encre mord légèrement dessus.
function dessinReserve(p, e) {
  const id = "reserve" + ++uid;
  const avecNom = !!(p && p.nom);
  const x0 = 20, x1 = W - 20, haut = 20, bas = H - 20, r = 16;
  const yB1 = 296, yB2 = 404; // la bande holographique du milieu, entre les deux aplats
  const sSol = 0.24, sNom = 0.3, sExt = 0.46;
  const hSol = 672 * sSol, hNom = BOITE.nom.h * sNom, hExt = BOITE.extrait.h * sExt;
  const g1 = 16, marge = (yB1 - haut - hSol - g1 - hNom) / 2;
  const reserves = soleil(CX, haut + marge + hSol / 2, sSol, "#000") +
    nom(CX, haut + marge + hSol + g1, sNom, "#000") +
    extrait(CX, yB2 + (bas - yB2 - hExt) / 2, sExt, "#000");
  // bande du milieu : nom du parfum (ou le filet au losange) et les phases de la lune
  const capParfum = 26, rLune = 5.5;
  const hMilieu = avecNom ? capParfum + 8 + 14 + 2 * rLune : 11 + 16 + 2 * rLune;
  const yM = (yB1 + yB2) / 2 - hMilieu / 2;
  const milieu = avecNom
    ? nomParfum(p.nom, CX, yM, capParfum, 230, e) + phases(CX, f(yM + capParfum + 22 + rLune), rLune, 19, e)
    : filet(CX, f(yM + 5.5), 60, e) + phases(CX, f(yM + 27 + rLune), rLune, 19, e);
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/>${reserves}</mask>` +
    `<path fill="none" stroke="${e}" stroke-width="3" d="${panneau(12, 12, W - 12, H - 12, 22, 22)}"/>` +
    `<g mask="url(#${id})" fill="${e}"><path d="${panneau(x0, haut, x1, yB1, r, 3)}"/><path d="${panneau(x0, yB2, x1, bas, 3, r)}"/></g>` +
    milieu;
}

// SVG de l'étiquette d'un parfum, à la taille réelle en mm. style : "cadre" (par défaut) ou "reserve"
function svgEtiquette(p, encre, fond, style = "cadre") {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${FORMAT.largeur}mm" height="${FORMAT.hauteur}mm" viewBox="0 0 ${W} ${H}">` +
    (fond ? `<rect width="${W}" height="${H}" fill="${fond}"/>` : "") +
    (style === "reserve" ? dessinReserve(p, encre) : dessin(p, encre)) + `</svg>`;
}

// Image d'impression : noir et blanc pur, 300 dpi, sans gris (un gris serait tramé par l'imprimante).
// Avec echelle > 1 et seuil = false : masque d'encre lissé en haute définition, pour le rendu 3D.
function rendreImpression(p, echelle = 1, seuil = true, style = "cadre") {
  return new Promise((ok, ko) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = PX.l * echelle;
      c.height = PX.h * echelle;
      const g = c.getContext("2d");
      g.fillStyle = "#fff";
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      if (seuil) {
        const im = g.getImageData(0, 0, c.width, c.height);
        const px = im.data;
        for (let i = 0; i < px.length; i += 4) {
          const v = px[i] < 128 ? 0 : 255;
          px[i] = px[i + 1] = px[i + 2] = v;
          px[i + 3] = 255;
        }
        g.putImageData(im, 0, 0);
      }
      ok(c);
    };
    img.onerror = ko;
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgEtiquette(p, "#000", "#fff", style));
  });
}

// Aperçu : l'étiquette posée sur le flacon (verre 54 x 94 mm, parfum teinté), en or ou en noir
function svgFlacon(p, ruban) {
  const id = "g" + ++uid;
  const encre = ruban === "or" ? `url(#${id}or)` : "#141414";
  const VW = 540, VH = 1180; // flacon + col + bouchon, en 0,1 mm
  const xv = 0, yv = 240; // verre 540 x 940
  const ex = (VW - W) / 2, ey = yv + (940 - H) / 2 + 20; // étiquette centrée sur le verre
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 -10 ${VW + 60} ${VH + 20}">` +
    `<defs>` +
    `<linearGradient id="${id}or" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8f6a26"/><stop offset=".35" stop-color="#e6c983"/><stop offset=".55" stop-color="#b38a3c"/><stop offset=".8" stop-color="#f0d99c"/><stop offset="1" stop-color="#9a7330"/></linearGradient>` +
    `<linearGradient id="${id}verre" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".08" stop-color="#fff" stop-opacity=".08"/><stop offset=".9" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity=".45"/></linearGradient>` +
    `<linearGradient id="${id}jus" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.jus}" stop-opacity=".38"/><stop offset="1" stop-color="${p.jus}" stop-opacity=".55"/></linearGradient>` +
    `<linearGradient id="${id}bouchon" x1="0" x2="1"><stop offset="0" stop-color="#6e5220"/><stop offset=".3" stop-color="#e9cf8f"/><stop offset=".5" stop-color="#a98336"/><stop offset=".8" stop-color="#f3dea6"/><stop offset="1" stop-color="#7d5d24"/></linearGradient>` +
    `</defs>` +
    `<rect x="125" y="0" width="290" height="190" rx="10" fill="url(#${id}bouchon)"/>` +
    `<rect x="172" y="186" width="196" height="60" rx="6" fill="url(#${id}bouchon)" opacity=".9"/>` +
    `<rect x="${xv}" y="${yv}" width="540" height="940" rx="46" fill="#cfd3d6" opacity=".35"/>` +
    `<rect x="${xv + 22}" y="${yv + 60}" width="496" height="858" rx="30" fill="url(#${id}jus)"/>` +
    `<rect x="${xv}" y="${yv}" width="540" height="940" rx="46" fill="url(#${id}verre)" stroke="#ffffff" stroke-opacity=".5" stroke-width="5"/>` +
    `<g transform="translate(${ex} ${ey})">${dessin(p, encre)}</g>` +
    `</svg>`;
}
