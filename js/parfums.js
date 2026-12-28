// Les références de la Maison : c'est le seul fichier à modifier pour changer un texte, une note ou ajouter un parfum.
// Les images sont dans assets/parfums/<id>/ : flacon.jpg (photo), etiquette.jpg (posée sur le flacon 3D), notes.jpg (carte olfactive).
//
// couleurs : etiquette = fond de l'étiquette, filet = couleur des dorures, bouchon = "or" ou "argent", jus = couleur du parfum.
// Pour une info qui manque, laisser null : la fiche affiche « à venir ».

export const PARFUMS = [
  {
    id: "blanche-bete",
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
    id: "santal-de-paris",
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
    id: "ruby-kajal",
    nom: "Ruby by Kajal",
    type: "Extrait de parfum",
    famille: null,
    accroche: "Un extrait rouge comme un rubis, signé Kajal.",
    description:
      "Ruby by Kajal est une édition signée Kajal pour Maison Éclipse, habillée de rouge profond et d'or. Sa pyramide olfactive sera bientôt dévoilée.",
    notes: null,
    contenance: null,
    prix: null,
    carte: false,
    couleurs: { etiquette: "#8a1a1a", filet: "#d1a85a", bouchon: "or", jus: "#dfb466" },
  },
  {
    id: "maison-eclipse",
    nom: "Maison Éclipse",
    type: "Extrait de parfum",
    famille: null,
    accroche: "Le parfum signature de la Maison.",
    description:
      "L'extrait qui porte le nom de la Maison : une étiquette nuit, des dorures et un bandeau irisé comme la lumière d'une éclipse. Sa pyramide olfactive sera bientôt dévoilée.",
    notes: null,
    contenance: null,
    prix: null,
    carte: false,
    couleurs: { etiquette: "#141a2e", filet: "#c9a96e", bouchon: "or", jus: "#ecdc9c" },
  },
];

export const parfum = (id) => PARFUMS.find((p) => p.id === id);
export const image = (p, quoi) => `assets/parfums/${p.id}/${quoi}.jpg`;
export const lien = (p) => `parfum.html?ref=${p.id}`;
