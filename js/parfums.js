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
    id: "santal-de-paris", categorie: "boise",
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
    id: "ruby-kajal", categorie: "a-venir",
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
    notes: null, contenance: null, prix: null, carte: false,
    couleurs: { etiquette: "#f6f4ef", filet: "#151515", bouchon: "noir", jus: "#e6d47a" }, // étiquette blanche, écriture noire comme le bouchon
  },
  {
    id: "feve-delicieuse", categorie: "gourmand", nom: "Fève Délicieuse", type: "Extrait de parfum", famille: null, accroche: null, description: null,
    notes: null, contenance: null, prix: null, carte: false,
    couleurs: { etiquette: "#c97a3c", filet: "#f6efe4", bouchon: "noir", jus: "#d98a48" }, // le caramel du jus, écriture blanche
  },
  {
    id: "grand-soir", categorie: "ambre", nom: "Grand Soir", type: "Extrait de parfum", famille: null, accroche: null, description: null,
    notes: null, contenance: null, prix: null, carte: false,
    couleurs: { etiquette: "#c25e08", filet: "#f2cf7f", bouchon: "or", jus: "#cc6100" }, // l'ambre orangé du jus, écriture or
  },
  {
    id: "bianco-latte", categorie: "gourmand", nom: "Bianco Latte", type: "Extrait de parfum", famille: null, accroche: null, description: null,
    notes: null, contenance: null, prix: null, carte: false,
    couleurs: { etiquette: "#eceef0", filet: "#3f9fcf", bouchon: "or", jus: "#f3eee4" }, // le flacon laqué blanc et sa bande bleue
  },
  {
    id: "sacre-bond", categorie: "floral", nom: "Sacre Bond", type: "Extrait de parfum", famille: null, accroche: null, description: null,
    notes: null, contenance: null, prix: null, carte: false,
    couleurs: { etiquette: "#2c2a24", filet: "#7fb3e2", bouchon: "argent", jus: "#3a352b" }, // le verre fumé et le bleu du bouchon
  },
  {
    id: "kryptonite-absolu", categorie: "gourmand", nom: "Kryptonite Absolu", type: "Extrait de parfum", famille: null, accroche: null, description: null,
    notes: null, contenance: null, prix: null, carte: false,
    couleurs: { etiquette: "#1d7a1c", filet: "#e2c46a", bouchon: "noir", jus: "#1f881a" }, // le verre vert vif, écriture or
  },
  {
    id: "kiss", categorie: "a-venir", nom: "Kiss", type: "Extrait de parfum", famille: null, accroche: null, description: null,
    notes: null, contenance: null, prix: null, carte: false,
    couleurs: { etiquette: "#a3130b", filet: "#f3eee6", bouchon: "noir", jus: "#a8140c" }, // le rouge profond du flacon, écriture blanche
  },
  {
    id: "narcotic-delight", categorie: "ambre", nom: "Narcotic Delight", type: "Extrait de parfum", famille: null, accroche: null, description: null,
    notes: null, contenance: null, prix: null, carte: false,
    couleurs: { etiquette: "#3a1d33", filet: "#d4b36c", bouchon: "or", jus: "#5a2a4f" }, // l'aubergine mate du flacon, or du losange
  },
  {
    id: "babycat", categorie: "ambre", nom: "Babycat", type: "Extrait de parfum", famille: null, accroche: null, description: null,
    notes: null, contenance: null, prix: null, carte: false,
    couleurs: { etiquette: "#9c6522", filet: "#f6efe4", bouchon: "noir", jus: "#b07a30" }, // l'ambre du jus, écriture blanche comme l'étiquette
  },
  {
    id: "kryptonite", categorie: "boise", nom: "Kryptonite", type: "Extrait de parfum", famille: null, accroche: null, description: null,
    notes: null, contenance: null, prix: null, carte: false,
    couleurs: { etiquette: "#1f514c", filet: "#d4b36c", bouchon: "noir", jus: "#e8eeec" }, // l'étiquette vert canard, verre clair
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
