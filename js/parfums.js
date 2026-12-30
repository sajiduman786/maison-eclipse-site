// Les références de la Maison : c'est le seul fichier à modifier pour changer un texte, une note ou ajouter un parfum.
// Les images sont dans assets/parfums/<id>/ : flacon.jpg (photo, étiquette posée par etiquettes/exporter-photos.ps1), etiquette.png (posée sur le flacon 3D, générée par etiquettes/exporter-site.ps1), notes.jpg (carte olfactive).
//
// categorie : famille olfactive de la page « Toutes nos références » (voir CATEGORIES plus bas).
// couleurs : etiquette = fond de l'étiquette, filet = couleur des dorures, bouchon = "or", "argent" ou "noir", jus = couleur du parfum.
// Pour une info qui manque, laisser null : la fiche affiche « à venir ».
// photo (facultatif) : false tant qu'il n'y a pas de flacon.jpg ; le site montre alors l'étiquette.
// avis (facultatif) : liste d'avis clients VÉRIFIÉS, par exemple
//   avis: [{ nom: "Camille R.", note: 5, date: "2027-01-12", texte: "…" }]
// Sans avis, la fiche montre la rubrique vide. Une fois le site sur Shopify, l'application d'avis remplira cette rubrique.
// pour : "femme" (Pour Elle), "homme" (Pour Lui) ou "mixte". Un parfum mixte apparaît aussi dans Pour Elle et Pour Lui.
// inspiration (facultatif) : la ou les marques dont le parfum s'inspire, ex. inspiration: ["Marque A"]. Le filtre « Inspiration » apparaît dès qu'une référence en a une.

// TEST : un même jus pour tous les flacons 3D (celui de Blanche Bête). Mettre null pour revenir au jus de chaque parfum.
export const JUS_UNIQUE = "#efe2b2";

export const PARFUMS = [
  {
    id: "blanche-bete", categorie: "floral",
    nom: "Blanche Bête",
    type: "Eau de peau",
    famille: "Floral blanc, lacté",
    accroche: "Une peau de lait et de fleurs blanches.",
    description:
      "Blanche Bête s'ouvre sur un lait tiède et l'ambrette. La tubéreuse et le jasmin s'enroulent ensuite autour d'un fil d'encens, puis la vanille, la fève de tonka et le cacao laissent un sillage tendre, presque charnel.",
    notes: {
      tete: ["Lait", "Ambrette", "Mystikal"],
      coeur: ["Tubéreuse", "Jasmin", "Encens", "Mahonial"],
      fond: ["Vanille", "Musc", "Fève de tonka", "Cacao"],
    },
    contenance: null,
    prix: null,
    carte: true, // une carte olfactive existe (notes.jpg)
    couleurs: { etiquette: "#151515", filet: "#c8c8c8", bouchon: "argent", jus: "#efe2b2" },
  },
  {
    id: "santal-de-paris", inspiration: ["Place de la Rêverie"], categorie: "boise",
    nom: "Santal de Paris",
    type: "Extrait de parfum",
    famille: "Boisé, ambré, poudré",
    accroche: "Un santal crémeux, poudré comme un salon parisien.",
    description:
      "Santal de Paris commence par des notes poudrées, le lys et l'amyris. Le santal de Mysore se dévoile au cœur avec l'ambroxan et l'ambrette, puis se pose sur un fond chaud de vanille, de benjoin et de ciste.",
    notes: {
      tete: ["Notes poudrées", "Lys", "Amyris"],
      coeur: ["Ambroxan", "Ambrette", "Santal de Mysore"],
      fond: ["Vanille", "Benjoin", "Ciste"],
    },
    contenance: null,
    prix: null,
    carte: true,
    couleurs: { etiquette: "#16213f", filet: "#c9a96e", bouchon: "or", jus: "#e3bb63" },
  },
  {
    id: "ruby-kajal", inspiration: ["Kajal"], categorie: "a-venir",
    nom: "Ruby by Kajal",
    type: "Extrait de parfum",
    famille: null,
    accroche: "Un extrait rouge comme un rubis, signé Kajal.",
    description:
      "Ruby by Kajal est une édition signée Kajal pour Maison Éclipse, habillée de rouge profond et de blanc, sous un bouchon doré. Sa pyramide olfactive sera bientôt dévoilée.",
    notes: null,
    contenance: null,
    prix: null,
    carte: false,
    couleurs: { etiquette: "#8a1a1a", filet: "#f3eee6", bouchon: "or", jus: "#dfb466" },
  },
  {
    id: "maison-eclipse", categorie: "a-venir",
    nom: "Maison Éclipse",
    type: "Extrait de parfum",
    famille: null,
    accroche: "Le parfum signature de la Maison.",
    description:
      "L'extrait qui porte le nom de la Maison : une étiquette bleu nuit et des dorures, autour de son emblème, le soleil-lune. Sa pyramide olfactive sera bientôt dévoilée.",
    notes: null,
    contenance: null,
    prix: null,
    carte: false,
    couleurs: { etiquette: "#141a2e", filet: "#c9a96e", bouchon: "or", jus: "#ecdc9c" },
  },
  // ---- Nouvelles références : notes, textes et contenance à venir ----
  // Leur photo (flacon.jpg) est celle d'un flacon au même bouchon, avec leur étiquette posée dessus (etiquettes/exporter-photos.ps1).
  // type : « Extrait de parfum » par défaut, à confirmer pour chacune.
  {
    id: "vanilla-powder", categorie: "gourmand", nom: "Vanilla Powder", type: "Extrait de parfum", famille: null, accroche: null, description: null,
    notes: { tete: ["Noix de coco", "Lactones"], coeur: ["Poudre de coco", "Palo santo"], fond: ["Vanille", "Musc"] }, contenance: null, prix: null, carte: true,
    couleurs: { etiquette: "#121212", filet: "#e8d27c", bouchon: "noir", jus: "#e6d47a" }, // fond noir, écriture couleur flacon : le jaune vanille du jus
  },
  {
    id: "feve-delicieuse", categorie: "gourmand", nom: "Fève Délicieuse", type: "Extrait de parfum", famille: null, accroche: null, description: null,
    notes: { tete: ["Griotte", "Caramel"], coeur: ["Cabosse de cacao", "Praliné"], fond: ["Fève de tonka", "Vanille"] }, contenance: null, prix: null, carte: true,
    couleurs: { etiquette: "#121212", filet: "#dc8e4c", bouchon: "noir", jus: "#d98a48" }, // fond noir, écriture couleur flacon : le caramel du jus
  },
  {
    id: "grand-soir", inspiration: ["Maison Francis Kurkdjian"], categorie: "ambre", nom: "Grand Soir", type: "Extrait de parfum", famille: null, accroche: null, description: null,
    notes: { tete: ["Lavande", "Ciste labdanum"], coeur: ["Benjoin de Siam", "Ambre"], fond: ["Fève de tonka", "Vanille"] }, contenance: null, prix: null, carte: true,
    couleurs: { etiquette: "#121212", filet: "#e2761c", bouchon: "or", jus: "#cc6100" }, // fond noir, écriture couleur flacon : l'ambre orangé du jus
  },
  {
    id: "bianco-latte", categorie: "gourmand", nom: "Bianco Latte", type: "Extrait de parfum", famille: null, accroche: null, description: null,
    notes: { tete: ["Caramel", "Miel"], coeur: ["Coumarine"], fond: ["Vanille", "Musc blanc"] }, contenance: null, prix: null, carte: true,
    couleurs: { etiquette: "#121212", filet: "#f3eee4", bouchon: "or", jus: "#f3eee4" }, // fond noir, écriture couleur flacon : le blanc laqué du flacon
  },
  {
    id: "sacre-bond", categorie: "floral", nom: "Sacre Bond", type: "Extrait de parfum", famille: null, accroche: null, description: null,
    notes: { tete: ["Mandarine", "Framboise"], coeur: ["Gardénia", "Safran"], fond: ["Caramel", "Musc blanc"] }, contenance: null, prix: null, carte: true,
    couleurs: { etiquette: "#121212", filet: "#7fb3e2", bouchon: "argent", jus: "#3a352b" }, // fond noir, écriture couleur flacon : le bleu du bouchon
  },
  {
    id: "kryptonite-absolu", inspiration: ["Khalil.T"], categorie: "gourmand", nom: "Kryptonite Absolu", type: "Extrait de parfum", famille: null, accroche: null, description: null,
    notes: { tete: ["Amande", "Cacahuète"], coeur: ["Fruits secs grillés", "Caramel"], fond: ["Toffee", "Santal"] }, contenance: null, prix: null, carte: true,
    couleurs: { etiquette: "#121212", filet: "#3cc036", bouchon: "noir", jus: "#1f881a" }, // fond noir, écriture couleur flacon : le vert vif du verre
  },
  {
    id: "kiss", inspiration: ["Khalil.T"], categorie: "a-venir", nom: "Kiss", type: "Extrait de parfum", famille: null, accroche: null, description: null,
    notes: null, contenance: null, prix: null, carte: false,
    couleurs: { etiquette: "#121212", filet: "#d42a1e", bouchon: "noir", jus: "#a8140c" }, // fond noir, écriture couleur flacon : le rouge du flacon
  },
  {
    id: "narcotic-delight", categorie: "ambre", nom: "Narcotic Delight", type: "Extrait de parfum", famille: null, accroche: null, description: null,
    notes: { tete: ["Cerise", "Poivre rose"], coeur: ["Cognac", "Poivre noir"], fond: ["Tabac", "Vanille"] }, contenance: null, prix: null, carte: true,
    couleurs: { etiquette: "#121212", filet: "#a35a8e", bouchon: "or", jus: "#5a2a4f" }, // fond noir, écriture couleur flacon : l'aubergine du flacon
  },
  {
    id: "babycat", categorie: "ambre", nom: "Babycat", type: "Extrait de parfum", famille: null, accroche: null, description: null,
    notes: { tete: ["Poivre rose", "Poivre noir"], coeur: ["Élémi", "Oliban"], fond: ["Daim", "Vanille Bourbon"] }, contenance: null, prix: null, carte: true,
    couleurs: { etiquette: "#121212", filet: "#c9923f", bouchon: "noir", jus: "#b07a30" }, // fond noir, écriture couleur flacon : l'ambre du jus
  },
  {
    id: "kryptonite", inspiration: ["Khalil.T"], categorie: "boise", nom: "Kryptonite", type: "Extrait de parfum", famille: null, accroche: null, description: null,
    notes: { tete: ["Aldéhydes", "Amande"], coeur: ["Jasmin sambac"], fond: ["Fève de tonka", "Cèdre", "Santal blanc"] }, contenance: null, prix: null, carte: true,
    couleurs: { etiquette: "#121212", filet: "#3f9a90", bouchon: "noir", jus: "#e8eeec" }, // fond noir, écriture couleur flacon : le vert canard de l'étiquette du flacon
  },
];

export const parfum = (id) => PARFUMS.find((p) => p.id === id);
export const image = (p, quoi, ext = "jpg") => `assets/parfums/${p.id}/${quoi}.${ext}`;
export const lien = (p) => `parfum.html?ref=${p.id}`;

// Les familles olfactives de la page « Toutes nos références » (references.html), dans l'ordre d'affichage.
// Une famille sans référence n'apparaît pas.
export const CATEGORIES = [
  { id: "gourmand", nom: "Gourmands", phrase: "Vanille, caramel, fève tonka : des parfums qui se savourent." },
  { id: "ambre", nom: "Ambrés & épicés", phrase: "Ambre, cuir, tabac et épices : la chaleur des grands soirs." },
  { id: "boise", nom: "Boisés", phrase: "Santal, cèdre et bois précieux, tout en profondeur." },
  { id: "floral", nom: "Floraux & fruités", phrase: "Fleurs blanches, fruits et agrumes, lumineux et enveloppants." },
  { id: "a-venir", nom: "Bientôt dévoilés", phrase: "Leur famille olfactive sera annoncée avec leur pyramide." },
];
export const categorie = (p) => CATEGORIES.find((c) => c.id === p.categorie);

// Les références présentées sur l'accueil (collection 3D, galerie, bandeau) ; les autres sont sur references.html.
export const ACCUEIL = ["blanche-bete", "santal-de-paris", "ruby-kajal", "maison-eclipse"].map(parfum).filter(Boolean);

// ---------- Trouver un parfum : filtres de references.html et grand menu « Parfums » ----------
// Notes que l'on peut rechercher. Une référence correspond si l'une de ses notes contient le mot
// (sans tenir compte des accents ni des majuscules) : « Poivre » trouve poivre rose et poivre noir.
// Une note qu'aucune référence ne contient n'est pas proposée.
export const NOTES_RECHERCHEES = [
  "Vanille", "Caramel", "Fève de tonka", "Musc", "Cacao", "Coco", "Amande", "Miel",
  "Santal", "Cèdre", "Ambre", "Benjoin", "Encens", "Tabac", "Cuir", "Daim",
  "Jasmin", "Tubéreuse", "Gardénia", "Lavande", "Framboise", "Cerise", "Mandarine", "Poivre",
];
export const POUR_QUI = [
  { id: "femme", nom: "Pour Elle" },
  { id: "homme", nom: "Pour Lui" },
  { id: "mixte", nom: "Mixte" },
];
const simple = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const toutesNotes = (p) => (p.notes ? [...p.notes.tete, ...p.notes.coeur, ...p.notes.fond] : []);
export const aLaNote = (p, note) => toutesNotes(p).some((n) => simple(n).includes(simple(note)));
// les notes proposées, avec le nombre de références qui les contiennent, de la plus fréquente à la plus rare
export const notesProposees = () =>
  NOTES_RECHERCHEES.map((nom) => ({ nom, nombre: PARFUMS.filter((p) => aLaNote(p, nom)).length }))
    .filter((n) => n.nombre > 0)
    .sort((a, b) => b.nombre - a.nombre || a.nom.localeCompare(b.nom, "fr"));

// les marques d'inspiration, avec le nombre de références, par ordre alphabétique
export const inspirationsProposees = () => {
  const compte = new Map();
  for (const p of PARFUMS) for (const m of p.inspiration || []) compte.set(m, (compte.get(m) || 0) + 1);
  return [...compte].map(([nom, nombre]) => ({ id: nom, nom, nombre })).sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
};

export const lienFiltre = (cle, valeur) => `references.html?${cle}=${encodeURIComponent(valeur)}`;
