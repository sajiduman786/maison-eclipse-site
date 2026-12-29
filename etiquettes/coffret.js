// Étiquette « coffret » Maison Éclipse, pour toutes les références, d'après le visuel du coffret bleu nuit et or :
// cadre perlé aux coins creusés, le soleil-lune officiel de la marque, bandeau au nom du parfum à deux médaillons,
// puis le logo et « Extrait de parfum » en bas.
// Mêmes règles que etiquettes.js : unité 0,1 mm, rouleau Niimbot 30 x 50 mm, une seule encre (le ruban),
// aucun trait sous 0,25 mm. Dépend de marque.js (logo vectorisé) et de etiquettes.js (W, H, CX, PX, DPI,
// f, TRAIT_MIN, GRAS_TEXTE, BOITE, soleil(), etoile(), filet(), nom(), extrait(), chargerPolice()).

const T = TRAIT_MIN; // 0,25 mm

// Le texte propre à chaque référence (les couleurs, elles, viennent de js/parfums.js).
// grand : le nom dans le bandeau ; petit : la ligne espacée dessous (null : le nom seul, centré) ;
// type : « extrait » pour le tracé officiel EXTRAIT DE PARFUM, sinon le texte à écrire en bas.
const ETIQUETTES = {
  "santal-de-paris": { grand: "SANTAL", petit: "DE PARIS", type: "extrait" },
  "ruby-kajal": { grand: "RUBY", petit: "BY KAJAL", type: "extrait" },
  "blanche-bete": { grand: "BLANCHE BÊTE", petit: null, type: "EAU DE PEAU" },
  "maison-eclipse": { grand: "MAISON ÉCLIPSE", petit: null, type: "extrait" },
  "vanilla-powder": { grand: "VANILLA", petit: "POWDER", type: "extrait" },
  "feve-delicieuse": { grand: "FÈVE", petit: "DÉLICIEUSE", type: "extrait" },
  "grand-soir": { grand: "GRAND SOIR", petit: null, type: "extrait" },
  "bianco-latte": { grand: "BIANCO", petit: "LATTE", type: "extrait" },
  "sacre-bond": { grand: "SACRE BOND", petit: null, type: "extrait" },
  "kryptonite-absolu": { grand: "KRYPTONITE", petit: "ABSOLU", type: "extrait" },
  "kiss": { grand: "KISS", petit: null, type: "extrait" },
  "narcotic-delight": { grand: "NARCOTIC", petit: "DELIGHT", type: "extrait" },
  "babycat": { grand: "BABYCAT", petit: null, type: "extrait" },
  "kryptonite": { grand: "KRYPTONITE", petit: null, type: "extrait" },
};
const etiquetteDe = (id) => ETIQUETTES[id] || ETIQUETTES["santal-de-paris"];

// Cinzel : des capitales romaines, et des minuscules dessinées en petites capitales, comme sur le coffret.
// Le texte est vectorisé avec opentype.js : le fichier final ne dépend d'aucune police installée.
let CINZEL = null;
function chargerCinzel() {
  if (CINZEL) return Promise.resolve(CINZEL);
  return chargerPolice()
    .then(() => opentype.load("https://cdn.jsdelivr.net/npm/@fontsource/cinzel@5/files/cinzel-latin-600-normal.woff"))
    .then((p) => (CINZEL = p));
}

// Une ligne de texte centrée, haut = haut des capitales. Réduite si elle dépasse largeurMax.
function ligne(texte, cx, haut, cap, largeurMax, encre, interlettre = 0.1) {
  const P = CINZEL, upm = P.unitsPerEm;
  const hCap = P.tables.os2.sCapHeight || upm * 0.7;
  const esp = interlettre * upm;
  const g = P.stringToGlyphs(texte);
  const xs = [];
  let x = 0;
  g.forEach((gl, i) => {
    xs.push(x);
    x += gl.advanceWidth + esp + (g[i + 1] ? P.getKerningValue(gl, g[i + 1]) : 0);
  });
  const larg = x - esp;
  const s = Math.min(cap / hCap, largeurMax / larg);
  const d = g.map((gl, i) => gl.getPath(xs[i], 0, upm).toPathData(1)).join("");
  return {
    l: larg * s,
    h: hCap * s, // hauteur réelle des capitales, une fois la ligne réduite
    svg: `<path transform="translate(${f(cx - (larg * s) / 2)} ${f(haut + hCap * s)}) scale(${s.toFixed(5)})" fill="${encre}" stroke="${encre}" stroke-width="${f(GRAS_TEXTE / s)}" stroke-linejoin="round" d="${d}"/>`,
  };
}

// Médaillon : anneau, et l'étoile à quatre branches de la marque au centre
function medaillon(cx, cy, r, encre) {
  return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="none" stroke="${encre}" stroke-width="${f(T * 1.2)}"/>` +
    etoile(cx, cy, r * 0.026, encre);
}

// Filet aux coins creusés (quart de cercle de rayon r centré sur chaque coin), interrompu de y0 à y1 sur les côtés
function filetCreuse(m, r, y0, y1, ep, encre) {
  const a = W - m, b = H - m;
  return `<path fill="none" stroke="${encre}" stroke-width="${ep}" d="` +
    `M${m} ${f(y0)}V${m + r}A${r} ${r} 0 0 0 ${m + r} ${m}H${a - r}A${r} ${r} 0 0 0 ${a} ${m + r}V${f(y0)}` +
    `M${m} ${f(y1)}V${b - r}A${r} ${r} 0 0 1 ${m + r} ${b}H${a - r}A${r} ${r} 0 0 1 ${a} ${b - r}V${f(y1)}"/>`;
}

// L'étiquette entière, dans le repère 0,1 mm (W x H)
// Version « pro » : une bordure plus calme (filet, perles, filet aux coins creusés), une seule marque à l'étoile,
// un bandeau consacré au nom du parfum, une hiérarchie nette : logo → parfum → maison → extrait.
function dessinCoffret(encre, ref = etiquetteDe()) {
  const e = encre;
  // Bordure : filet A, rang de perles, filet B aux coins creusés
  const A = 14, Pm = 20.5, B = 27, rc = 15;
  const interieur = B + T / 2;

  // Le bandeau, posé par-dessus la bordure comme la bague du coffret : sa hauteur fixe la mise en page
  const rMed = 12, inset = 6;
  const capS = 24, capP = 10, g1 = 9, g2 = 10;
  const hBande = inset + rMed + g1 + capS + g2 + capP + g1 + rMed + inset;
  const sSol = 0.22, L = (672 * sSol) / 2; // le soleil-lune officiel (marque.js) : 672 unités de haut à l'échelle 1
  const sLogo = 0.2, sExt = 0.33, hFil = 11, gFil = 11;
  const hLogo = BOITE.nom.h * sLogo, hExt = BOITE.extrait.h * sExt;
  const hBas = hLogo + gFil + hFil + gFil + hExt;
  const reste = H - 2 * interieur - (2 * L + hBande + hBas);
  // le blanc restant, réparti : haut, logo → bandeau, bandeau → maison, bas
  const poids = [1, 0.9, 1.05, 1], somme = poids.reduce((x, y) => x + y);
  const g = poids.map((p) => (reste * p) / somme);
  const yEtoile = interieur + g[0] + L;
  const y0 = interieur + g[0] + 2 * L + g[1], y1 = y0 + hBande;
  const yLogo = y1 + g[2], yFil = yLogo + hLogo + gFil, yExt = yFil + hFil + gFil;

  let s = "";
  // Filet A tout autour (les flancs du bandeau sont dessus), filet B aux coins creusés, coupé par le bandeau
  s += `<rect x="${A}" y="${A}" width="${W - 2 * A}" height="${H - 2 * A}" fill="none" stroke="${e}" stroke-width="${f(T * 1.2)}"/>`;
  s += filetCreuse(B, rc, y0, y1, T, e);
  // Perles ovales, couchées dans le sens du bord ; les coins sont laissés aux étoiles
  const perle = (x, y, horiz) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${horiz ? 2.6 : 1.6}" ry="${horiz ? 1.6 : 2.6}"/>`;
  let perles = "";
  const debut = Pm + 14;
  const cote = (lg) => { const n = Math.round(lg / 9); return { n, pas: lg / n }; };
  const H1 = cote(W - 2 * debut), V1 = cote(H - 2 * debut);
  for (let i = 0; i <= H1.n; i++) {
    const x = debut + H1.pas * i;
    perles += perle(x, Pm, true) + perle(x, H - Pm, true);
  }
  for (let i = 0; i <= V1.n; i++) {
    const y = debut + V1.pas * i;
    if (y > y0 - 5 && y < y1 + 5) continue; // sous le bandeau
    perles += perle(Pm, y, false) + perle(W - Pm, y, false);
  }
  s += `<g fill="${e}">${perles}</g>`;
  // L'étoile de la marque dans chaque coin creusé
  for (const [x, y] of [[B, B], [W - B, B], [B, H - B], [W - B, H - B]]) s += etoile(x, y, 0.27, e);

  // Le logo : le soleil-lune officiel, tel quel
  s += soleil(CX, yEtoile, sSol, e);

  // Le bandeau : bord, filet intérieur, médaillons au milieu des filets haut et bas
  const yMh = y0 + inset, yMb = y1 - inset, ouv = rMed + 3.5;
  s += `<path fill="none" stroke="${e}" stroke-width="${T}" d="M${CX - ouv} ${f(y0)}H${A}V${f(y1)}H${CX - ouv}M${CX + ouv} ${f(y0)}H${W - A}V${f(y1)}H${CX + ouv}"/>`;
  const xi0 = A + inset, xi1 = W - A - inset;
  s += `<path fill="none" stroke="${e}" stroke-width="${f(T * 1.3)}" d="M${CX - ouv} ${f(yMh)}H${xi0}V${f(yMb)}H${CX - ouv}M${CX + ouv} ${f(yMh)}H${xi1}V${f(yMb)}H${CX + ouv}"/>`;
  s += medaillon(CX, yMh, rMed, e) + medaillon(CX, yMb, rMed, e);
  // Le nom du parfum en grand ; la ligne « petit » en capitales très espacées, entre deux filets
  const grandMax = xi1 - xi0 - 50;
  if (ref.petit) {
    const yGrand = yMh + rMed + g1, yPetit = yGrand + capS + g2;
    s += ligne(ref.grand, CX, yGrand, capS, grandMax, e, 0.16).svg;
    const petit = ligne(ref.petit, CX, yPetit, capP, 120, e, 0.42);
    const yf = f(yPetit + capP / 2), bout = petit.l / 2 + 9;
    s += petit.svg + `<path fill="none" stroke="${e}" stroke-width="${T}" d="M${f(CX - bout - 26)} ${yf}H${f(CX - bout)}M${f(CX + bout)} ${yf}H${f(CX + bout + 26)}"/>`;
  } else {
    const h = ligne(ref.grand, 0, 0, capS, grandMax, e, 0.16).h; // un nom long est réduit : on centre sa vraie hauteur
    s += ligne(ref.grand, CX, (y0 + y1) / 2 - h / 2, capS, grandMax, e, 0.16).svg;
  }

  // La maison : le logo MAISON / ÉCLIPSE, le filet au losange, le type (EXTRAIT DE PARFUM…)
  s += nom(CX, f(yLogo), sLogo, e) + filet(CX, f(yFil + hFil / 2), 34, e) +
    (ref.type === "extrait" ? extrait(CX, f(yExt), sExt, e) : ligne(ref.type, CX, yExt, hExt, BOITE.extrait.w * sExt, e, 0.14).svg);
  return s;
}

// SVG à la taille réelle (30 x 50 mm). defs : dégradés éventuels (aperçu en or)
function svgCoffret(encre, fond, defs = "", ref) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${FORMAT.largeur}mm" height="${FORMAT.hauteur}mm" viewBox="0 0 ${W} ${H}">` +
    (defs ? `<defs>${defs}</defs>` : "") +
    (fond ? `<rect width="${W}" height="${H}" fill="${fond}"/>` : "") +
    dessinCoffret(encre, ref) + `</svg>`;
}

// Image pour l'application Niimbot : noir et blanc pur, 300 dpi (354 x 591 px), sans gris.
function rendreCoffret(echelle = 1, seuil = true, encre = "#000", fond = "#fff", defs = "", ref) {
  return new Promise((ok, ko) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = PX.l * echelle;
      c.height = PX.h * echelle;
      const g = c.getContext("2d");
      g.fillStyle = fond;
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      if (seuil) {
        const im = g.getImageData(0, 0, c.width, c.height), px = im.data;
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
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgCoffret(encre, fond, defs, ref));
  });
}

// Or brossé pour l'aperçu
const OR_DEFS = `<linearGradient id="or" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="${H}"><stop offset="0" stop-color="#9a7330"/><stop offset=".3" stop-color="#e6c983"/><stop offset=".55" stop-color="#b38a3c"/><stop offset=".8" stop-color="#f0d99c"/><stop offset="1" stop-color="#8f6a26"/></linearGradient>`;
