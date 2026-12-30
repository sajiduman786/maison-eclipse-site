// Gravures des ingrédients pour les cartes olfactives (etiquettes/carte.html).
// Chaque gravure est dessinée dans un carré de 100 x 100, au trait, dans la couleur courante (currentColor) :
// la carte la met dans la couleur des dorures de la référence. Traits principaux 1,6 ; hachures et détails 0,8.
// « h » = groupe de hachures (trait fin), « p » = petit point plein.

const p = (x, y, r = 0.9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`;
const h = (d) => `<path d="${d}" stroke-width="0.8"/>`;
// Pétale en amande, de (cx, cy) vers l'angle a (degrés), longueur l, largeur w
const petale = (cx, cy, a, l, w) => {
  const r = (a * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  const P = (u, v) => `${(cx + u * c - v * s).toFixed(1)} ${(cy + u * s + v * c).toFixed(1)}`;
  return `<path d="M${P(0, 0)} C${P(l * 0.35, -w)} ${P(l * 0.8, -w * 0.9)} ${P(l, 0)} C${P(l * 0.8, w * 0.9)} ${P(l * 0.35, w)} ${P(0, 0)}Z"/>`;
};
const fleur = (cx, cy, n, l, w, a0 = -90) => Array.from({ length: n }, (_, i) => petale(cx, cy, a0 + (360 / n) * i, l, w)).join("");
const grain = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>` + h(`M${cx - r * 0.5} ${cy - r * 0.2} Q${cx} ${cy + r * 0.35} ${cx + r * 0.5} ${cy - r * 0.2}`);
const goutte = (x, y, s) => `<path d="M${x} ${y - 9 * s} C${x + 1 * s} ${y - 5 * s} ${x + 5 * s} ${y - 1 * s} ${x + 5 * s} ${y + 2.5 * s} A${5 * s} ${5 * s} 0 0 1 ${x - 5 * s} ${y + 2.5 * s} C${x - 5 * s} ${y - 1 * s} ${x - 1 * s} ${y - 5 * s} ${x} ${y - 9 * s}Z"/>`;
const fumee = (x, y) => h(`M${x} ${y} C${x - 6} ${y - 7} ${x + 6} ${y - 12} ${x} ${y - 19} C${x - 5} ${y - 25} ${x + 4} ${y - 29} ${x + 1} ${y - 35}`) + h(`M${x + 3} ${y - 2} C${x + 9} ${y - 9} ${x + 1} ${y - 15} ${x + 7} ${y - 22}`);
const feuille = (x1, y1, x2, y2, w) => {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = (-dy / L) * w, ny = (dx / L) * w;
  return `<path d="M${x1} ${y1} Q${(mx + nx).toFixed(1)} ${(my + ny).toFixed(1)} ${x2} ${y2} Q${(mx - nx).toFixed(1)} ${(my - ny).toFixed(1)} ${x1} ${y1}Z"/>` + h(`M${x1} ${y1} L${x2} ${y2}`);
};

export const GRAVURES = {
  coco: // demi-noix de coco, face coupée, et deux copeaux
    `<path d="M16 46 A34 30 0 0 0 84 46"/><ellipse cx="50" cy="46" rx="34" ry="12"/><ellipse cx="50" cy="46" rx="27" ry="8.5"/><ellipse cx="50" cy="45.5" rx="19" ry="5.2"/>` +
    h("M22 60 Q50 74 78 60 M28 69 Q50 80 72 69 M37 76 Q50 82 63 76") +
    h("M18 40 l-3 -4 M24 36 l-2 -5 M33 33 l-1 -5 M76 36 l2 -5 M82 40 l3 -4 M67 33 l1 -5") +
    `<path d="M20 86 Q28 80 38 84 Q30 90 20 86Z"/><path d="M62 86 Q72 80 82 85 Q72 91 62 86Z"/>`,

  lactones: // une goutte de lait et sa couronne
    `<path d="M50 12 C51 22 70 40 70 56 A20 20 0 0 1 30 56 C30 40 49 22 50 12Z"/>` + h("M39 56 A11 11 0 0 0 46 68") +
    `<path d="M24 84 Q50 74 76 84 Q50 92 24 84Z"/>` + h("M30 80 l-3 -6 M38 77 l-1 -7 M62 77 l1 -7 M70 80 l3 -6") + p(27, 72, 1.3) + p(73, 72, 1.3) + p(36, 69, 1),

  poudre: // un petit tas de poudre et sa cuillère en bois
    `<path d="M10 78 H90"/><path d="M14 78 Q28 75 36 60 Q46 40 56 58 Q64 74 80 78"/>` +
    [[30, 70], [36, 66], [42, 58], [46, 52], [50, 60], [40, 72], [48, 68], [55, 66], [58, 72], [64, 74], [34, 75], [52, 75], [45, 63]].map(([x, y]) => p(x, y, 0.8)).join("") +
    `<ellipse cx="74" cy="66" rx="9" ry="4.5" transform="rotate(-24 74 66)"/><path d="M82 62 L95 48"/>` + p(20, 82, 0.7) + p(86, 82, 0.7) + p(66, 82, 0.7),

  palosanto: // trois bâtons de palo santo, l'un fume
    `<path d="M16 80 L66 44 L71 51 L21 87Z"/><path d="M26 88 L80 62 L83 70 L29 96Z"/><path d="M12 64 L56 34 L60 40 L16 70Z"/>` +
    h("M22 82 L62 53 M30 91 L76 68 M18 66 L52 42") + `<ellipse cx="68.5" cy="47.5" rx="2.5" ry="4.3" transform="rotate(-35 68.5 47.5)"/>` + fumee(69, 42),

  vanille: // deux gousses et la fleur d'orchidée
    `<path d="M22 90 C38 66 58 44 84 20 C86 22 86 24 84 26 C60 48 42 70 26 92Z"/><path d="M12 82 C30 62 50 42 74 18 C76 20 76 22 74 24 C52 46 34 66 16 85Z"/>` +
    h("M28 84 C42 66 58 48 80 26 M18 78 C34 60 50 44 70 25") + fleur(33, 33, 5, 18, 6) + `<circle cx="33" cy="33" r="3.2"/>` + p(33, 33, 1.2),

  musc: // une fleur de coton, toute en douceur
    `<path d="M30 58 C18 58 16 42 28 40 C26 28 42 24 46 34 C50 22 68 24 66 38 C80 36 84 54 72 58 C76 70 60 76 54 66 C48 76 30 72 32 62 Z"/>` +
    h("M40 46 Q46 52 52 46 M56 50 Q60 56 64 52 M36 56 Q40 60 44 58") +
    `<path d="M50 66 L50 90"/>` + feuille(50, 80, 36, 72, 4) + feuille(50, 84, 66, 76, 4),

  cerise: // deux cerises, leur queue et une feuille
    `<circle cx="34" cy="68" r="14"/><circle cx="64" cy="72" r="13"/><path d="M34 54 C38 38 48 26 58 16 M64 59 C64 44 62 30 58 16"/>` +
    h("M26 64 A9 9 0 0 1 32 58 M57 67 A8 8 0 0 1 62 62") + feuille(58, 16, 82, 22, 7),

  caramel: // deux cubes de caramel et une coulure
    `<path d="M18 50 L36 41 L54 50 L36 59Z M18 50 V70 L36 79 V59 M54 50 V70 L36 79"/>` +
    `<path d="M50 34 L66 26 L82 34 L66 42Z M50 34 V52 L66 60 V42 M82 34 V52 L66 60"/>` +
    `<path d="M24 53 Q24 60 26 62 Q28 60 28 55"/>` + h("M40 62 V74 M46 59 V72 M70 44 V56 M76 41 V53") + p(58, 82, 2),

  cacao: // une cabosse et deux fèves
    `<path d="M30 70 C18 52 26 26 46 14 C64 22 70 48 58 72 C52 84 38 84 30 70Z"/>` +
    h("M46 14 C40 34 38 54 42 80 M46 14 C54 34 56 54 50 80 M46 14 C32 30 28 52 34 76 M46 14 C62 32 64 52 56 76") +
    `<ellipse cx="72" cy="80" rx="8" ry="5" transform="rotate(-20 72 80)"/><ellipse cx="82" cy="70" rx="7" ry="4.5" transform="rotate(30 82 70)"/>` + h("M65 82 L79 77 M77 66 L87 74"),

  praline: // un bonbon praliné dans sa caissette plissée
    `<path d="M24 56 L32 84 H68 L76 56Z"/>` + h("M32 56 L38 84 M41 56 L44 84 M50 56 V84 M59 56 L56 84 M68 56 L62 84") +
    `<path d="M22 56 C22 30 78 30 78 56Z"/><path d="M30 46 Q36 40 42 46 Q48 52 54 44 Q60 38 66 46 Q70 50 72 46"/>` + p(50, 30, 2.4) + h("M44 31 Q50 26 56 31"),

  tonka: // trois fèves de tonka, ridées
    `<path d="M14 58 C20 44 46 40 60 48 C50 60 26 66 14 58Z"/><path d="M34 76 C44 64 72 62 86 70 C74 82 48 86 34 76Z"/><path d="M40 36 C50 24 74 22 86 30 C76 42 52 46 40 36Z"/>` +
    h("M22 56 Q30 52 34 55 Q40 51 48 52 M44 74 Q52 70 58 73 Q66 69 76 71 M50 34 Q56 30 62 32 Q70 28 78 30"),

  lavande: // trois épis de lavande
    `<path d="M50 92 V40 M50 92 Q40 70 30 48 M50 92 Q60 70 72 50"/>` +
    [[50, 40], [30, 48], [72, 50]].map(([x, y]) => [0, 1, 2, 3, 4, 5].map((i) => `<ellipse cx="${x + (i % 2 ? 2.6 : -2.6)}" cy="${y - i * 5}" rx="2.4" ry="3.6"/>`).join("")).join("") +
    feuille(50, 80, 38, 66, 3) + feuille(50, 84, 64, 72, 3),

  ciste: // la fleur de ciste, cinq pétales tachés à leur base
    [0, 1, 2, 3, 4].map((i) => {
      const a = (-90 + i * 72) * Math.PI / 180, x = 50 + Math.cos(a) * 20, y = 50 + Math.sin(a) * 20;
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="17"/>` + p(50 + Math.cos(a) * 11, 50 + Math.sin(a) * 11, 2.6);
    }).join("") + `<circle cx="50" cy="50" r="7" fill="currentColor" fill-opacity="0.15"/>` +
    [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i * 45 * Math.PI / 180; return p(50 + Math.cos(a) * 4.5, 50 + Math.sin(a) * 4.5, 0.9); }).join(""),

  benjoin: // larmes et éclats de résine de benjoin
    `<path d="M18 70 L28 52 L44 48 L52 62 L44 78 L26 80Z"/>` + h("M28 52 L36 64 L44 48 M36 64 L26 80 M36 64 L52 62") +
    `<path d="M54 46 L64 28 L80 30 L86 46 L74 58 L58 56Z"/>` + h("M64 28 L70 44 L80 30 M70 44 L58 56 M70 44 L86 46") +
    `<path d="M58 82 L64 68 L78 66 L84 78 L72 88Z"/>` + h("M64 68 L72 78 L78 66 M72 78 L72 88"),

  ambre: // une pierre d'ambre taillée, et ses reflets
    `<path d="M50 12 L76 30 L80 62 L50 88 L20 62 L24 30Z"/>` +
    h("M50 12 L50 40 L76 30 M50 40 L24 30 M50 40 L36 60 L20 62 M50 40 L64 60 L80 62 M36 60 L50 88 L64 60 L36 60") +
    h("M30 36 L34 50 M70 36 L66 46") + p(42, 28, 1.2),

  miel: // une cuillère à miel qui goutte, et les alvéoles
    `<path d="M70 14 L44 50"/><ellipse cx="38" cy="58" rx="12" ry="9" transform="rotate(-54 38 58)"/>` +
    h("M30 52 L44 64 M28 58 L40 68 M34 48 L48 58") + goutte(30, 80, 1.1) + p(30, 92, 1.6) +
    [[70, 46], [82, 46], [76, 56], [88, 56], [76, 36]].map(([x, y]) => `<path d="M${x} ${y - 6} L${x + 5} ${y - 3} L${x + 5} ${y + 3} L${x} ${y + 6} L${x - 5} ${y + 3} L${x - 5} ${y - 3}Z" stroke-width="0.9"/>`).join(""),

  coumarine: // la molécule de coumarine
    `<path d="M22 50 L32 33 H52 L62 50 L52 67 H32Z"/><path d="M62 50 L72 33 H88 M62 50 L72 67 H88"/>` +
    h("M36 37 H48 M36 63 H48 M26 50 L33 38") +
    `<text x="92" y="36" font-size="12" font-family="Georgia, serif" fill="currentColor" stroke="none" text-anchor="middle">O</text>` +
    `<path d="M88 67 L94 60 M88 67 L88 82 M86 67 L86 82"/>` +
    `<text x="87" y="94" font-size="11" font-family="Georgia, serif" fill="currentColor" stroke="none" text-anchor="middle">O</text>`,

  mandarine: // une mandarine, sa feuille, et un quartier
    `<circle cx="44" cy="56" r="26"/>` + [[34, 46], [44, 42], [54, 48], [38, 58], [50, 60], [58, 58], [32, 66], [44, 70], [54, 68]].map(([x, y]) => p(x, y, 0.8)).join("") +
    `<path d="M44 30 L46 24"/>` + feuille(46, 24, 66, 16, 6) +
    `<path d="M70 84 Q72 66 88 62 Q88 80 70 84Z"/>` + h("M74 80 Q78 72 86 66"),

  framboise: // une framboise et ses drupéoles
    [[50, 34], [42, 40], [58, 40], [36, 48], [50, 46], [64, 48], [40, 56], [54, 56], [64, 58], [34, 60], [46, 64], [58, 66], [42, 72], [54, 74], [48, 82]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.2"/>` + p(x - 1.6, y - 1.6, 0.7)).join("") +
    petale(50, 28, -150, 14, 4) + petale(50, 28, -30, 14, 4) + petale(50, 28, -90, 10, 3) + `<path d="M50 28 L50 16"/>`,

  gardenia: // une fleur de gardénia, pétales en spirale
    fleur(50, 50, 6, 34, 13, -75) + fleur(50, 50, 5, 20, 9, -50) + `<path d="M50 50 m-6 0 a6 6 0 1 1 6 6"/>` +
    h("M50 50 m-3 0 a3 3 0 1 1 3 3") + feuille(30, 84, 14, 92, 5) + feuille(70, 84, 88, 90, 5),

  safran: // un crocus et ses trois stigmates
    petale(50, 64, -90, 34, 9) + petale(50, 64, -125, 30, 8) + petale(50, 64, -55, 30, 8) +
    `<path d="M50 64 Q42 46 34 40 M50 64 Q50 44 52 34 M50 64 Q58 48 68 42" stroke-width="2"/>` +
    `<path d="M50 64 V92"/>` + feuille(50, 92, 36, 70, 3) + feuille(50, 92, 64, 72, 3) + h("M14 88 Q20 84 26 88 M74 90 Q80 86 88 90"),

  amande: // deux amandes et une fleur d'amandier
    `<path d="M20 76 C20 58 34 44 46 40 C48 54 40 72 20 76Z"/><path d="M44 86 C46 68 62 56 74 54 C74 68 64 84 44 86Z"/>` +
    h("M24 72 C30 62 36 54 44 44 M48 82 C54 74 62 64 72 58 M28 66 l3 1 M34 58 l3 1 M54 76 l3 1 M60 68 l3 1") +
    fleur(70, 28, 5, 11, 6) + p(70, 28, 2),

  cacahuete: // une coque d'arachide et deux graines
    `<path d="M24 30 C34 18 54 24 52 40 C51 48 56 52 62 56 C78 64 72 88 54 84 C44 82 42 74 38 66 C34 60 26 58 22 50 C18 42 18 36 24 30Z"/>` +
    h("M28 32 L48 52 M24 42 L42 60 M36 26 L54 44 M50 62 L66 78 M44 66 L60 82 M56 58 L70 72 M30 48 L46 34 M42 64 L62 58 M50 80 L68 66") +
    `<ellipse cx="80" cy="30" rx="7" ry="9"/><ellipse cx="74" cy="44" rx="6" ry="8"/>` + h("M80 22 V38 M74 37 V51"),

  fruitsecs: // une noisette et une noix, grillées
    `<path d="M20 64 C20 46 46 46 46 64 C46 80 20 82 20 64Z"/><path d="M18 60 C24 52 42 52 48 60"/>` + h("M22 56 L26 52 M30 54 L32 50 M38 54 L38 50 M44 56 L42 52 M28 70 Q33 74 38 70") +
    `<circle cx="66" cy="50" r="20"/><path d="M66 30 V70"/>` + h("M52 42 Q58 46 56 52 Q62 56 58 62 M80 42 Q74 46 76 52 Q70 56 74 62 M60 36 Q62 40 60 44 M72 36 Q70 40 72 44") +
    p(28, 86, 1.2) + p(36, 88, 1) + p(60, 82, 1.2),

  toffee: // un toffee dans son papier torsadé
    `<rect x="34" y="40" width="32" height="22" rx="10"/><path d="M34 51 L14 38 L18 51 L14 64Z M66 51 L86 38 L82 51 L86 64Z"/>` +
    h("M18 44 L30 50 M17 58 L30 52 M82 44 L70 50 M83 58 L70 52 M42 44 Q50 48 58 44 M42 58 Q50 54 58 58"),

  santal: // une bûche de santal et ses copeaux
    `<ellipse cx="26" cy="48" rx="10" ry="16"/><path d="M26 32 L74 26 M26 64 L74 58"/><path d="M74 26 A10 16 0 0 1 74 58"/>` +
    h("M26 48 m-5 0 a5 9 0 1 0 10 0 a5 9 0 1 0 -10 0 M26 48 m-2 0 a2 4 0 1 0 4 0 a2 4 0 1 0 -4 0") +
    h("M36 36 Q50 34 64 33 M38 44 Q52 41 68 41 M36 53 Q50 51 66 49 M38 60 Q52 58 70 56") +
    `<path d="M30 80 Q36 72 44 78 Q38 86 30 80Z M54 84 Q62 74 70 82 Q62 90 54 84Z"/>` + h("M34 80 Q38 77 42 79 M58 83 Q62 79 67 82"),

  cedre: // une rondelle de cèdre et une pomme de cèdre
    `<circle cx="42" cy="54" r="28"/>` + h("M42 54 m-20 0 a20 19 0 1 0 40 0 a20 19 0 1 0 -40 0 M42 54 m-13 0 a13 12 0 1 0 26 0 a13 12 0 1 0 -26 0 M42 54 m-6 0 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0 M42 54 L60 36") + p(42, 54, 1.4) +
    `<ellipse cx="80" cy="72" rx="9" ry="13"/>` + h("M72 66 Q80 70 88 66 M72 74 Q80 78 88 74 M73 82 Q80 85 87 82 M76 60 Q80 63 84 60") + `<path d="M80 59 V50"/>`,

  poivrerose: // un rameau de baies roses
    `<path d="M14 88 C34 70 50 52 76 22 M38 66 C30 56 28 46 30 38 M56 46 C64 42 72 44 80 50"/>` +
    [[76, 22, 4], [70, 18, 3.6], [80, 30, 3.6], [72, 28, 3.4], [30, 38, 4], [24, 34, 3.4], [34, 32, 3.4], [26, 44, 3.4], [80, 50, 4], [86, 46, 3.4], [84, 56, 3.4], [74, 54, 3.4]]
      .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>` + p(x - r * 0.35, y - r * 0.35, 0.6)).join("") + feuille(46, 58, 54, 70, 4),

  poivrenoir: // un petit tas de grains de poivre noir
    [[30, 76], [44, 78], [58, 78], [72, 76], [37, 64], [51, 66], [65, 64], [44, 52], [58, 52], [51, 40]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.6" fill="currentColor" fill-opacity="0.18"/>` + h(`M${x - 4} ${y - 1} Q${x - 1} ${y + 2} ${x + 2} ${y - 2} M${x - 2} ${y + 3} Q${x + 1} ${y + 5} ${x + 4} ${y + 2}`)).join("") +
    `<path d="M16 86 H84"/>`,

  cognac: // un verre ballon de cognac
    `<path d="M30 30 C22 50 26 70 50 72 C74 70 78 50 70 30Z"/><path d="M50 72 V86 M36 88 Q50 84 64 88"/>` +
    `<path d="M27 52 Q50 58 73 52"/>` + h("M30 58 L40 68 M34 56 L48 70 M42 57 L56 70 M52 57 L64 68 M62 56 L70 62") + h("M36 36 Q34 44 36 50"),

  tabac: // deux feuilles de tabac séchées
    `<path d="M20 86 C10 60 22 26 52 12 C62 40 54 72 20 86Z"/>` + h("M20 86 C30 64 40 40 52 12 M27 70 L18 60 M32 58 L22 46 M38 46 L30 32 M30 66 L42 64 M36 52 L48 50 M42 40 L52 36") +
    `<path d="M44 90 C56 70 78 56 92 56 C86 76 66 90 44 90Z"/>` + h("M44 90 C60 78 76 66 92 56 M58 82 L56 72 M68 74 L68 64 M78 68 L80 60"),

  elemi: // un rameau d'élémi et ses larmes de résine
    `<path d="M18 86 C36 66 54 46 82 18"/>` + feuille(34, 68, 22, 52, 5) + feuille(46, 56, 62, 60, 5) + feuille(58, 42, 46, 28, 5) + feuille(70, 30, 86, 34, 5) +
    goutte(70, 74, 1.1) + goutte(84, 64, 0.8) + p(70, 86, 1.4),

  oliban: // larmes d'oliban et leur fumée
    goutte(34, 80, 1.3) + goutte(52, 82, 1.1) + goutte(68, 80, 1.3) + goutte(44, 68, 1) + goutte(60, 68, 0.9) +
    `<path d="M16 92 H84"/>` + fumee(52, 56) + h("M44 56 C38 48 46 42 40 34"),

  daim: // une pièce de daim pliée, et sa couture
    `<path d="M14 40 Q30 34 50 40 Q70 46 86 40 L80 76 Q62 82 44 76 Q28 70 20 76Z"/><path d="M50 40 Q46 58 44 76"/>` +
    `<path d="M19 46 Q32 41 48 46 M23 70 Q33 66 43 70 M53 46 Q68 51 81 46 M78 70 Q63 75 48 71" stroke-dasharray="2.4 2.2" stroke-width="0.8"/>` +
    h("M58 54 L62 64 M66 52 L70 62 M28 54 L30 62 M36 52 L38 62"),

  aldehydes: // un éclat de cristal et ses scintillements
    `<path d="M40 20 L60 34 L56 72 L36 82 L26 50Z"/>` + h("M40 20 L44 54 L60 34 M44 54 L56 72 M44 54 L26 50 M44 54 L36 82") +
    [[76, 24, 7], [80, 58, 5], [18, 30, 4], [70, 84, 4]].map(([x, y, r]) => `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z"/>`).join("") +
    p(66, 42, 1.2) + p(20, 66, 1) + p(84, 40, 1),

  jasmin: // deux fleurs de jasmin, un bouton, des feuilles
    fleur(38, 42, 6, 18, 5.5) + `<circle cx="38" cy="42" r="2.6"/>` + fleur(68, 64, 5, 15, 5, -60) + `<circle cx="68" cy="64" r="2.2"/>` +
    `<path d="M38 60 Q40 76 34 90 M68 79 Q66 86 62 92"/>` + `<path d="M76 32 C72 24 74 18 78 14 C82 18 82 26 76 32Z"/>` + `<path d="M76 32 Q70 44 68 50"/>` +
    feuille(36, 78, 20, 72, 5) + feuille(64, 88, 82, 86, 5),
};

// Gravure par défaut : l'étoile de la marque
export const ETOILE_GRAVURE = `<path d="M50 14 Q53 47 86 50 Q53 53 50 86 Q47 53 14 50 Q47 47 50 14Z"/>`;

// Nom de la note (js/parfums.js) → gravure
const NOTES = {
  "noix de coco": "coco", lactones: "lactones", "poudre de coco": "poudre", "palo santo": "palosanto",
  vanille: "vanille", "vanille bourbon": "vanille", musc: "musc", "musc blanc": "musc",
  griotte: "cerise", cerise: "cerise", caramel: "caramel", "cabosse de cacao": "cacao", cacao: "cacao", "praliné": "praline",
  "fève de tonka": "tonka", lavande: "lavande", "ciste labdanum": "ciste", ciste: "ciste", "benjoin de siam": "benjoin", benjoin: "benjoin",
  ambre: "ambre", miel: "miel", coumarine: "coumarine", mandarine: "mandarine", framboise: "framboise", "gardénia": "gardenia",
  safran: "safran", amande: "amande", "cacahuète": "cacahuete", "fruits secs grillés": "fruitsecs", toffee: "toffee",
  santal: "santal", "santal blanc": "santal", "cèdre": "cedre", "poivre rose": "poivrerose", "poivre noir": "poivrenoir",
  cognac: "cognac", tabac: "tabac", "élémi": "elemi", oliban: "oliban", daim: "daim", "aldéhydes": "aldehydes", "jasmin sambac": "jasmin", jasmin: "jasmin",
};
export const gravure = (note) => GRAVURES[NOTES[note.toLowerCase()]] ?? ETOILE_GRAVURE;
