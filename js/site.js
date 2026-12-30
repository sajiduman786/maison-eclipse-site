// Tout ce qui n'est pas en 3D : l'en-tête, la collection de l'accueil, la fiche produit et la page de toutes les références.
// Les textes viennent de js/parfums.js.
import { PARFUMS, ACCUEIL, CATEGORIES, categorie, parfum, image, lien, aLaNote, notesProposees, inspirationsProposees, POUR_QUI, lienFiltre } from "./parfums.js";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const NIVEAUX = [["tete", "Notes de tête"], ["coeur", "Notes de cœur"], ["fond", "Notes de fond"]];

// Photo du flacon ; tant qu'une référence n'en a pas (photo: false), son étiquette, posée sur sa couleur.
const aPhoto = (p) => p.photo !== false;
const visuel = (p) => aPhoto(p)
  ? `<img src="${image(p, "flacon")}" alt="" width="700" height="1000" loading="lazy" decoding="async" />`
  : `<img class="visuel-etiquette" src="${image(p, "etiquette", "png")}" alt="" width="1416" height="2364" loading="lazy" decoding="async" />`;
const fondVisuel = (p) => (aPhoto(p) ? "" : ` style="background:${p.couleurs.etiquette}"`);
// Chiffres romains, pour le nombre de références de l'ouverture
const romain = (n) => [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]].reduce((s, [v, l]) => { while (n >= v) { s += l; n -= v; } return s; }, "");
// Nombre en toutes lettres, pour le titre des références (au-delà de vingt, le titre garde le chiffre)
const enLettres = (n) => ["Zéro", "Un", "Deux", "Trois", "Quatre", "Cinq", "Six", "Sept", "Huit", "Neuf", "Dix", "Onze", "Douze",
  "Treize", "Quatorze", "Quinze", "Seize", "Dix-sept", "Dix-huit", "Dix-neuf", "Vingt"][n] ?? String(n);

// Étoiles dorées (note de 0 à 5). Une étoile vide n'a que son contour.
const ETOILE = "M12 2.6l2.9 6.1 6.6.8-4.9 4.5 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.5 6.6-.8z";
const etoiles = (note) =>
  `<span class="etoiles" role="img" aria-label="${note} sur 5">${[1, 2, 3, 4, 5]
    .map((i) => `<svg viewBox="0 0 24 24" aria-hidden="true" class="${i <= Math.floor(note + 0.25) ? "pleine" : ""}"><path d="${ETOILE}"/></svg>`)
    .join("")}</span>`;

// Rubrique « Les avis » de la fiche
function avis(p) {
  const liste = p.avis || [];
  const titre = `<h2 id="avis-titre">Les avis</h2>`;
  if (!liste.length) {
    return `<section class="avis" aria-labelledby="avis-titre">${titre}
      <div class="avis-vide">
        ${etoiles(0)}
        <p class="avis-vide-titre">Aucun avis pour le moment</p>
        <p>Après chaque commande, nos clients sont invités à partager leur impression sur ${esc(p.nom)}. Leurs avis vérifiés apparaîtront ici.</p>
      </div>
    </section>`;
  }
  const moyenne = liste.reduce((t, a) => t + a.note, 0) / liste.length;
  const date = (d) => new Date(d).toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  return `<section class="avis" aria-labelledby="avis-titre">${titre}
    <div class="avis-resume">
      <p class="avis-moyenne">${moyenne.toFixed(1).replace(".", ",")}<span>/5</span></p>
      ${etoiles(moyenne)}
      <p class="avis-nombre">${liste.length} avis vérifié${liste.length > 1 ? "s" : ""}</p>
    </div>
    <ul class="avis-liste">${liste.map((a) => `<li>
      ${etoiles(a.note)}
      <blockquote>${esc(a.texte)}</blockquote>
      <p class="avis-auteur">${esc(a.nom)} · <span>${date(a.date)}</span> · <span class="avis-verifie">Achat vérifié</span></p>
    </li>`).join("")}</ul>
  </section>`;
}

// three.js est chargé après la page, pour ne jamais retarder l'affichage. Sans lui, la silhouette reste.
async function flacon3d(element, id) {
  try {
    const { createBottle } = await import("./bottle.js");
    return createBottle(element, id);
  } catch (e) {
    return null;
  }
}

function carte(p) {
  return `<li class="ref">
    <a href="${lien(p)}">
      <span class="ref-photo"${fondVisuel(p)}>${visuel(p)}</span>
      <span class="ref-type">${esc(p.type)}</span>
      <span class="ref-nom">${esc(p.nom)}</span>
      <span class="ref-accroche">${esc(p.accroche ?? "")}</span>
      <span class="ref-lien">Voir la fiche</span>
    </a>
  </li>`;
}

function resumeNotes(p) {
  if (!p.notes) return `<p class="notes-vide">Pyramide olfactive bientôt dévoilée.</p>`;
  return `<dl class="notes-resume">${NIVEAUX.map(([k, t]) => `<div><dt>${t.replace("Notes de ", "")}</dt><dd>${p.notes[k].map(esc).join(", ")}</dd></div>`).join("")}</dl>`;
}

// ---------- En-tête : caché pendant l'éclipse, il apparaît sur le site illuminé ----------
function entete() {
  const barre = document.querySelector(".entete");
  if (!barre) return;
  const bouton = barre.querySelector(".menu-bouton"), menu = barre.querySelector("nav");
  const fermer = () => { bouton.setAttribute("aria-expanded", "false"); barre.classList.remove("est-ouvert"); };
  bouton.addEventListener("click", () => {
    const ouvert = bouton.getAttribute("aria-expanded") !== "true";
    bouton.setAttribute("aria-expanded", String(ouvert));
    barre.classList.toggle("est-ouvert", ouvert);
  });
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) fermer(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") fermer(); });
  megaMenu(barre, menu);
  recherche(menu);

  const intro = document.querySelector("#intro");
  const maj = () => {
    const cache = intro ? intro.getBoundingClientRect().bottom > innerHeight * 0.3 : false;
    barre.classList.toggle("est-cache", cache);
    barre.inert = cache;
    if (cache) fermer();
    barre.classList.toggle("est-colle", scrollY > 8);
  };
  addEventListener("scroll", maj, { passive: true });
  addEventListener("resize", maj);
  maj();
}


// Grand menu « Parfums » : le lien « Références » devient un bouton qui ouvre les façons de trouver un parfum.
// Sur grand écran, un panneau sous l'en-tête ; sur téléphone, une partie dépliable du menu.
function megaMenu(barre, menu) {
  const lienRefs = menu.querySelector('a[href="references.html"]');
  if (!lienRefs) return;
  const ici = lienRefs.hasAttribute("aria-current");
  const familles = CATEGORIES.filter((c) => c.id !== "a-venir")
    .map((c) => ({ ...c, nombre: PARFUMS.filter((p) => p.categorie === c.id).length }))
    .filter((c) => c.nombre);
  const colonne = (titre, liens) => `<div class="mega-col"><p class="mega-titre">${titre}</p><ul>${liens.join("")}</ul></div>`;
  const item = (href, texte, extra = "") => `<li><a href="${href}">${esc(texte)}${extra}</a></li>`;

  const bloc = document.createElement("div");
  bloc.className = "nav-parfums";
  bloc.innerHTML = `
    <button type="button" class="nav-parfums-bouton" aria-expanded="false" aria-controls="mega"${ici ? ' aria-current="page"' : ""}>Parfums</button>
    <div class="mega" id="mega">
      <div class="mega-dedans">
        ${colonne("Familles olfactives", familles.map((c) => item(lienFiltre("famille", c.id), c.nom, `<span>${c.nombre}</span>`)))}
        ${colonne("Pour qui", POUR_QUI.map((g) => item(lienFiltre("pour", g.id), g.nom)))}
        <a class="mega-tout" href="references.html">
          <span class="mega-tout-sur">Toute la Maison</span>
          <span class="mega-tout-titre">${enLettres(PARFUMS.length)} extraits</span>
          <span class="mega-tout-lien">Voir toutes nos références</span>
        </a>
      </div>
    </div>`;
  lienRefs.replaceWith(bloc);

  const bouton = bloc.querySelector(".nav-parfums-bouton");
  const grand = matchMedia("(min-width: 761px)");
  let minuterie;
  const ouvrir = (oui) => {
    clearTimeout(minuterie);
    bouton.setAttribute("aria-expanded", String(oui));
    bloc.classList.toggle("est-ouvert", oui);
    barre.classList.toggle("mega-ouvert", oui && grand.matches);
  };
  bouton.addEventListener("click", () => ouvrir(bouton.getAttribute("aria-expanded") !== "true"));
  // au survol, sur grand écran avec une souris
  bloc.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && grand.matches) ouvrir(true); });
  bloc.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse" && grand.matches) minuterie = setTimeout(() => ouvrir(false), 220); });
  bloc.addEventListener("focusout", (e) => { if (grand.matches && !bloc.contains(e.relatedTarget)) ouvrir(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && bloc.classList.contains("est-ouvert")) { ouvrir(false); bouton.focus(); } });
  document.addEventListener("click", (e) => { if (!bloc.contains(e.target) && grand.matches) ouvrir(false); });
  addEventListener("scroll", () => { if (grand.matches && bloc.classList.contains("est-ouvert")) ouvrir(false); }, { passive: true });
  grand.addEventListener("change", () => ouvrir(false));
}

// ---------- Recherche (bouton loupe de l'en-tête) ----------
// Cherche dans le nom, les notes, la famille et l'inspiration de chaque référence, sans tenir compte des accents.
const sansAccent = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const LOUPE = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>`;

function recherche(menu) {
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = "nav-recherche";
  bouton.setAttribute("aria-haspopup", "dialog");
  bouton.innerHTML = `${LOUPE}<span>Rechercher</span>`;
  menu.append(bouton);

  const boite = document.createElement("dialog");
  boite.className = "recherche";
  boite.setAttribute("aria-label", "Rechercher un parfum");
  boite.setAttribute("data-lenis-prevent", ""); // la liste défile normalement, sans le défilement doux
  boite.innerHTML = `
    <div class="recherche-dedans">
      <div class="recherche-barre">
        ${LOUPE}
        <input type="search" placeholder="Un parfum, une note : vanille, santal…" aria-label="Rechercher un parfum ou une note" autocomplete="off" spellcheck="false" />
        <button type="button" class="recherche-fermer">Fermer</button>
      </div>
      <div class="recherche-resultats" role="status" aria-live="polite"></div>
    </div>`;
  document.body.append(boite);
  const champ = boite.querySelector("input"), zone = boite.querySelector(".recherche-resultats");
  const notes = notesProposees();

  const ligne = (p, detail) => `<li><a href="${lien(p)}">
      <span class="recherche-photo"${fondVisuel(p)}>${visuel(p)}</span>
      <span class="recherche-nom">${esc(p.nom)}</span>
      <span class="recherche-detail">${esc(detail)}</span></a></li>`;

  function afficher() {
    const q = sansAccent(champ.value);
    if (!q) {
      zone.innerHTML = `<p class="recherche-titre">Les notes les plus recherchées</p>
        <div class="recherche-suggestions">${notes.slice(0, 8).map((n) => `<button type="button" data-note="${esc(n.nom)}">${esc(n.nom)}</button>`).join("")}</div>`;
      return;
    }
    const trouves = [];
    for (const p of PARFUMS) {
      const toutes = p.notes ? [...p.notes.tete, ...p.notes.coeur, ...p.notes.fond] : [];
      const note = toutes.find((n) => sansAccent(n).includes(q));
      const fam = categorie(p);
      const marque = (p.inspiration || []).find((m) => sansAccent(m).includes(q));
      let rang = 0, detail = "";
      if (sansAccent(p.nom).startsWith(q)) { rang = 4; detail = p.accroche || p.type; }
      else if (sansAccent(p.nom).includes(q)) { rang = 3; detail = p.accroche || p.type; }
      else if (note) { rang = 2; detail = `Note : ${note.toLowerCase()}`; }
      else if (fam && fam.id !== "a-venir" && sansAccent(fam.nom).includes(q)) { rang = 1; detail = fam.nom; }
      else if (marque) { rang = 1; detail = `Inspiration : ${marque}`; }
      if (rang) trouves.push({ p, rang, detail });
    }
    trouves.sort((a, b) => b.rang - a.rang);
    // si la recherche est une note connue, on propose la page des références déjà filtrée
    const noteConnue = notes.find((n) => sansAccent(n.nom).startsWith(q));
    const filtre = noteConnue ? `<a class="recherche-filtre" href="${lienFiltre("note", noteConnue.nom)}">Voir tous les parfums à la note ${esc(noteConnue.nom.toLowerCase())}</a>` : "";
    zone.innerHTML = trouves.length
      ? `<p class="recherche-titre">${trouves.length} résultat${trouves.length > 1 ? "s" : ""}</p><ul>${trouves.slice(0, 8).map((t) => ligne(t.p, t.detail)).join("")}</ul>${filtre}`
      : `<p class="recherche-vide">Aucun parfum ne correspond à « ${esc(champ.value.trim())} ».</p><a class="recherche-filtre" href="references.html">Parcourir toutes nos références</a>`;
  }

  const ouvrir = () => {
    document.querySelector(".entete .menu-bouton")?.setAttribute("aria-expanded", "false");
    document.querySelector(".entete")?.classList.remove("est-ouvert");
    afficher();
    boite.showModal();
    champ.focus();
  };
  bouton.addEventListener("click", ouvrir);
  champ.addEventListener("input", afficher);
  boite.querySelector(".recherche-fermer").addEventListener("click", () => boite.close());
  boite.addEventListener("click", (e) => {
    if (e.target === boite) boite.close(); // clic à côté de la boîte
    const s = e.target.closest("[data-note]");
    if (s) { champ.value = s.dataset.note; afficher(); champ.focus(); }
  });
  boite.addEventListener("close", () => bouton.focus({ preventScroll: true }));
  // « / » ouvre la recherche depuis le clavier, sauf pendant la saisie d'un texte
  addEventListener("keydown", (e) => {
    if (e.key === "/" && !boite.open && !e.target.closest("input, textarea, select, [contenteditable]")) { e.preventDefault(); ouvrir(); }
  });
}

// ---------- Accueil : le flacon 3D et le choix de la référence ----------
// `collection` est partagé avec js/motion.js : sur grand écran, le défilement choisit la référence
// (motion.js remplace alors `surChoix` pour qu'un clic fasse défiler jusqu'à elle).
export const collection = { index: -1, bouteille: null, surChoix: null, afficher: () => {} };

const num = (i) => String(i + 1).padStart(2, "0");

function accueil() {
  const zone = document.querySelector("#collection");
  if (!zone) return;
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vue = zone.querySelector(".flacon-vue");
  const titre = zone.querySelector("#flacon-titre"), type = zone.querySelector(".flacon-type");
  const accroche = zone.querySelector(".flacon-accroche"), notes = zone.querySelector(".flacon-notes");
  const voir = zone.querySelector(".flacon-voir"), choix = zone.querySelector(".choix");
  const actuel = zone.querySelector(".cn-actuel");
  zone.querySelector(".cn-total").textContent = num(ACCUEIL.length - 1);
  const compte = document.querySelector(".ic-bd");
  if (compte) compte.textContent = `${romain(PARFUMS.length)} références`; // toute la Maison, pas seulement l'accueil

  choix.innerHTML = ACCUEIL.map((p) =>
    `<button type="button" data-id="${p.id}" style="--etiquette:${p.couleurs.etiquette};--dorure:${p.couleurs.filet}" aria-pressed="false">
      <span class="pastille" aria-hidden="true"></span><span>${esc(p.nom)}</span>
    </button>`).join("")
    // une case de plus : les autres références, sur la page complète
    + (PARFUMS.length > ACCUEIL.length
      ? `<a class="choix-plus" href="references.html"><span class="choix-plus-rond" aria-hidden="true">+</span><span>Voir les ${PARFUMS.length - ACCUEIL.length} autres</span></a>`
      : "");

  const remplir = (p) => {
    titre.textContent = p.nom;
    type.textContent = p.type;
    accroche.textContent = p.accroche ?? "";
    notes.innerHTML = resumeNotes(p);
  };

  // Les textes changent avec un fondu : l'ancien monte et se floute, le nouveau arrive du bas.
  // Un changement interrompu (défilement rapide, redimensionnement) ne doit jamais laisser un texte périmé :
  // on remplit toujours avec la référence la plus récente, et une vérification finale remet tout d'aplomb.
  const bloc = [titre, type, accroche, notes];
  const derniere = () => ACCUEIL[collection.index];
  let garde = 0;
  const verifier = () => {
    if (titre.textContent !== derniere().nom) remplir(derniere());
    window.gsap?.set(bloc, { clearProps: "opacity,visibility,transform,filter" });
  };
  function afficher(i) {
    if (i === collection.index || !ACCUEIL[i]) return;
    const premier = collection.index < 0;
    collection.index = i;
    const p = ACCUEIL[i];
    voir.href = lien(p);
    voir.querySelector("span").textContent = p.nom;
    actuel.textContent = num(i);
    zone.style.setProperty("--etiquette", p.couleurs.etiquette);
    zone.style.setProperty("--dorure", p.couleurs.filet);
    for (const b of choix.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.id === p.id));
    collection.bouteille?.show(p.id);

    const gsap = window.gsap;
    if (premier || !gsap || calme) return remplir(p);
    gsap.killTweensOf(bloc);
    clearTimeout(garde);
    garde = setTimeout(verifier, 1500);
    gsap.to(bloc, {
      y: -16, autoAlpha: 0, filter: "blur(6px)", duration: 0.28, stagger: 0.035, ease: "power2.in",
      onComplete() {
        remplir(derniere());
        gsap.fromTo(bloc, { y: 26, autoAlpha: 0, filter: "blur(6px)" },
          { y: 0, autoAlpha: 1, filter: "blur(0px)", duration: 0.7, stagger: 0.06, ease: "power3.out", clearProps: "filter" });
      },
    });
  }
  collection.afficher = afficher;

  choix.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const i = ACCUEIL.findIndex((p) => p.id === b.dataset.id);
    collection.surChoix ? collection.surChoix(i) : afficher(i);
  });
  afficher(0);
  flacon3d(vue, ACCUEIL[0].id).then((b) => {
    collection.bouteille = b;
    if (b && collection.index > 0) b.show(ACCUEIL[collection.index].id);
    b?.precharger(ACCUEIL);
  });

  // Galerie horizontale des références (retirée de l'accueil ; gardée si la section revient)
  const galerieListe = document.querySelector(".gh-liste");
  if (galerieListe) galerieListe.innerHTML = ACCUEIL.map((p, i) => `<li class="gh-carte">
    <a href="${lien(p)}" data-curseur="Voir">
      <span class="gh-num" aria-hidden="true">${num(i)}</span>
      <span class="gh-photo"${fondVisuel(p)}>${visuel(p)}</span>
      <span class="gh-info">
        <span class="ref-type">${esc(p.type)}</span>
        <span class="ref-nom">${esc(p.nom)}</span>
        <span class="ref-accroche">${esc(p.accroche ?? "")}</span>
        <span class="ref-lien">Voir la fiche</span>
      </span>
    </a>
  </li>`).join("");

  // Bandeau des noms : deux fois la même suite, pour qu'elle boucle sans couture
  const suite = `<span class="bandeau-suite">${ACCUEIL.map((p) => `<span>${esc(p.nom)}</span><span class="bd-sep"></span>`).join("")}</span>`;
  document.querySelector(".bandeau-rail").innerHTML = suite + suite;

  // Titre de la galerie et liste du pied de page : les références de l'accueil, puis le lien vers toutes
  const nombre = document.querySelector(".references-nombre");
  if (nombre) nombre.textContent = enLettres(ACCUEIL.length);
  const total = document.querySelector(".references-total");
  if (total) total.textContent = enLettres(PARFUMS.length).toLowerCase();
}

// Les références les plus proches d'un parfum, pour « Vous aimerez aussi » :
// 2 points par note recherchée en commun, 3 pour la même famille, 1 pour la même inspiration.
function proches(p, combien = 3) {
  const notes = notesProposees().map((n) => n.nom);
  return PARFUMS.filter((x) => x !== p)
    .map((x) => {
      const communes = p.notes && x.notes ? notes.filter((n) => aLaNote(p, n) && aLaNote(x, n)) : [];
      const famille = p.categorie !== "a-venir" && x.categorie === p.categorie;
      const inspiration = (p.inspiration || []).some((m) => (x.inspiration || []).includes(m));
      return { p: x, communes, score: communes.length * 2 + (famille ? 3 : 0) + (inspiration ? 1 : 0) };
    })
    .sort((a, b) => b.score - a.score) // à égalité, l'ordre de la collection est gardé
    .slice(0, combien);
}

// ---------- Quiz (trouver.html) : trois questions, puis les extraits qui correspondent le mieux ----------
// Points : 4 pour la famille choisie, 2 par note aimée, 3 si le parfum est pour la personne choisie (ou mixte).
// Un parfum explicitement destiné à l'autre personne passe en dernier.
function quiz() {
  const scene = document.querySelector(".quiz-scene");
  if (!scene) return;
  const familles = CATEGORIES.filter((c) => c.id !== "a-venir" && PARFUMS.some((p) => p.categorie === c.id));
  const QUESTIONS = [
    { cle: "pour", titre: "Pour qui est ce parfum ?", aide: "Les parfums mixtes vous seront proposés dans tous les cas.",
      options: [{ id: "femme", nom: "Pour elle" }, { id: "homme", nom: "Pour lui" }, { id: "", nom: "Peu importe" }] },
    { cle: "famille", titre: "Quelle ambiance vous attire ?", grandes: true,
      options: [...familles.map((c) => ({ id: c.id, nom: c.nom, phrase: c.phrase })), { id: "", nom: "Je ne sais pas encore", phrase: "Laissez parler les notes que vous aimez." }] },
    { cle: "notes", titre: "Quelles notes aimez-vous ?", aide: "Choisissez-en jusqu'à trois.", multiple: 3,
      options: notesProposees().slice(0, 12).map((n) => ({ id: n.nom, nom: n.nom })) },
  ];
  const choix = { pour: "", famille: "", notes: [] };
  const repondu = new Set();
  let etape = 0, verrou = false;

  const choisie = (q, id) => (q.multiple ? choix.notes.includes(id) : repondu.has(q.cle) && choix[q.cle] === id);
  const haut = () => {
    const y = scene.getBoundingClientRect().top;
    if (y < 80) scrollTo({ top: scrollY + y - 120, behavior: "smooth" });
  };
  const fini = () => { window.ScrollTrigger?.refresh(); scene.querySelector("[tabindex='-1']")?.focus({ preventScroll: true }); };

  function question() {
    const q = QUESTIONS[etape];
    const plein = q.multiple && choix.notes.length >= q.multiple;
    scene.innerHTML = `
      <div class="quiz-etape">
        <p class="quiz-progres"><span>${romain(etape + 1)}</span> / ${romain(QUESTIONS.length)}</p>
        <h2 class="quiz-question" tabindex="-1">${esc(q.titre)}</h2>
        ${q.aide ? `<p class="quiz-aide">${esc(q.aide)}</p>` : ""}
        <div class="quiz-options${q.grandes ? " quiz-options-grandes" : ""}" role="group" aria-label="${esc(q.titre)}">
          ${q.options.map((o) => {
            const on = choisie(q, o.id);
            return `<button type="button" class="quiz-option" data-valeur="${esc(o.id)}" aria-pressed="${on}"${plein && !on ? " disabled" : ""}>
              <span class="quiz-option-nom">${esc(o.nom)}</span>${o.phrase ? `<span class="quiz-option-phrase">${esc(o.phrase)}</span>` : ""}</button>`;
          }).join("")}
        </div>
        <div class="quiz-actions">
          ${etape ? `<button type="button" class="quiz-retour">Retour</button>` : "<span></span>"}
          ${q.multiple ? `<button type="button" class="bouton quiz-suivant">${choix.notes.length ? "Voir mes parfums" : "Passer cette question"}</button>` : ""}
        </div>
      </div>`;
    verrou = false;
    fini();
  }

  function resultat() {
    const classement = PARFUMS.filter((p) => p.notes).map((p) => {
      const famille = choix.famille && p.categorie === choix.famille;
      const notes = choix.notes.filter((n) => aLaNote(p, n));
      const pour = choix.pour && (p.pour === choix.pour || p.pour === "mixte");
      const autre = choix.pour && p.pour && !pour;
      return { p, famille, notes, score: (famille ? 4 : 0) + notes.length * 2 + (pour ? 3 : 0) - (autre ? 10 : 0) };
    }).sort((a, b) => b.score - a.score);
    const [elu, ...autres] = classement;
    const p = elu.p;
    const raison = (r) => [r.famille ? categorie(r.p).nom : "", r.notes.map((n) => n.toLowerCase()).join(", ")].filter(Boolean).map(esc).join(" · ");
    scene.innerHTML = `
      <div class="quiz-resultat">
        <p class="quiz-progres">${elu.score > 0 ? "Votre éclipse" : "Aucun extrait ne réunit tous vos choix : voici notre conseil"}</p>
        <article class="quiz-elu">
          <a class="quiz-elu-photo" href="${lien(p)}"${fondVisuel(p)} tabindex="-1" aria-hidden="true">${visuel(p)}</a>
          <div class="quiz-elu-texte">
            <h2 tabindex="-1">${esc(p.nom)}</h2>
            ${raison(elu) ? `<p class="quiz-raison">${raison(elu)}</p>` : ""}
            ${p.accroche ? `<p class="quiz-accroche">${esc(p.accroche)}</p>` : ""}
            ${resumeNotes(p)}
            <a class="bouton magnetique" href="${lien(p)}">Découvrir ${esc(p.nom)}</a>
          </div>
        </article>
        <h3 class="quiz-aussi-titre">À découvrir aussi</h3>
        <ul class="grille quiz-aussi">${autres.slice(0, 3).map((r) => carte(r.p)).join("")}</ul>
        <p class="quiz-fin"><button type="button" class="quiz-recommencer">Recommencer</button><a href="references.html">Voir toutes nos références</a></p>
      </div>`;
    fini();
  }

  const suivant = () => { etape++; haut(); etape < QUESTIONS.length ? question() : resultat(); };

  scene.addEventListener("click", (e) => {
    const q = QUESTIONS[etape];
    const o = e.target.closest(".quiz-option");
    if (o && q) {
      const v = o.dataset.valeur;
      if (q.multiple) {
        choix.notes = choix.notes.includes(v) ? choix.notes.filter((n) => n !== v) : [...choix.notes, v].slice(0, q.multiple);
        const plein = choix.notes.length >= q.multiple;
        for (const b of scene.querySelectorAll(".quiz-option")) {
          const on = choix.notes.includes(b.dataset.valeur);
          b.setAttribute("aria-pressed", String(on));
          b.disabled = plein && !on;
        }
        scene.querySelector(".quiz-suivant").textContent = choix.notes.length ? "Voir mes parfums" : "Passer cette question";
      } else if (!verrou) {
        verrou = true; // un seul passage à la question suivante, même en double-cliquant
        choix[q.cle] = v;
        repondu.add(q.cle);
        for (const b of scene.querySelectorAll(".quiz-option")) b.setAttribute("aria-pressed", String(b === o));
        setTimeout(suivant, 280);
      }
    } else if (e.target.closest(".quiz-suivant")) suivant();
    else if (e.target.closest(".quiz-retour")) { etape--; question(); }
    else if (e.target.closest(".quiz-recommencer")) {
      choix.pour = choix.famille = "";
      choix.notes = [];
      repondu.clear();
      etape = 0;
      haut();
      question();
    }
  });
  question();
}

// ---------- Lettre de la Maison (accueil) ----------
// Pas encore de boutique : le formulaire vérifie l'adresse puis l'annonce honnêtement.
// Au passage sur Shopify, il deviendra le formulaire client de Shopify (les inscrits y seront enregistrés).
function lettre() {
  const form = document.querySelector(".lettre");
  if (!form) return;
  const champ = form.querySelector("input"), message = form.querySelector(".lettre-message");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const ok = champ.checkValidity() && champ.value.trim() !== "";
    champ.setAttribute("aria-invalid", String(!ok));
    message.textContent = ok
      ? "Merci ! Les inscriptions ouvriront avec la boutique en ligne : revenez très vite."
      : "Vérifiez votre adresse e-mail.";
    if (!ok) champ.focus();
  });
}

// ---------- Questions fréquentes : décrites aussi pour les moteurs de recherche (schema.org FAQPage) ----------
// Construit depuis la section visible de l'accueil, pour que les deux restent toujours identiques.
function faqMoteurs() {
  const details = document.querySelectorAll(".faq details");
  if (!details.length) return;
  const donnees = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [...details].map((d) => ({
      "@type": "Question",
      name: d.querySelector("summary").textContent.trim(),
      acceptedAnswer: { "@type": "Answer", text: d.querySelector(".faq-reponse").textContent.trim().replace(/\s+/g, " ") },
    })),
  };
  const s = document.createElement("script");
  s.type = "application/ld+json";
  s.textContent = JSON.stringify(donnees);
  document.head.append(s);
}

// ---------- Fiche produit (parfum.html?ref=...) ----------
function fiche() {
  const racine = document.querySelector("#fiche");
  if (!racine) return;
  const id = new URLSearchParams(location.search).get("ref");
  const p = parfum(id);
  if (!p) {
    racine.innerHTML = `<div class="fiche-absente"><p class="surtitre">Référence introuvable</p>
      <h1>Ce parfum n'existe pas, ou plus.</h1><a class="bouton" href="references.html">Voir nos références</a></div>`;
    document.title = "Référence introuvable : Maison Éclipse";
    return;
  }
  document.title = `${p.nom}, ${p.type.toLowerCase()} : Maison Éclipse`;
  document.querySelector('meta[name="description"]')?.setAttribute("content", `${p.nom}, ${p.type.toLowerCase()} Maison Éclipse.${p.accroche ? " " + p.accroche : ""}`);
  const aVenir = (v) => (v ? esc(v) : `<span class="a-venir">À venir</span>`);
  const i = PARFUMS.indexOf(p), avant = PARFUMS[(i - 1 + PARFUMS.length) % PARFUMS.length], apres = PARFUMS[(i + 1) % PARFUMS.length];
  // Famille olfactive : celle écrite sur la fiche, sinon la catégorie de la page des références
  const fam = categorie(p), connue = fam && fam.id !== "a-venir";
  const voisines = proches(p);
  const parente = voisines.some((v) => v.score > 0);
  const notesCommunes = [...new Set(voisines.flatMap((v) => v.communes))].slice(0, 4);

  racine.style.setProperty("--etiquette", p.couleurs.etiquette);
  racine.style.setProperty("--dorure", p.couleurs.filet);
  racine.innerHTML = `
    <nav class="fil" aria-label="Fil d'Ariane"><a href="references.html">Nos références</a><span aria-hidden="true">/</span><span aria-current="page">${esc(p.nom)}</span></nav>
    <div class="fiche-haut">
      <div class="flacon-vue" id="fiche-vue" data-curseur="Tourner">
        <div class="flacon-poster" aria-hidden="true"><span class="p-cap"></span><span class="p-col"></span><span class="p-body"><span class="p-etiquette"></span></span></div>
      </div>
      <div class="fiche-texte">
        <p class="surtitre">${esc(p.type)}</p>
        <h1>${esc(p.nom)}</h1>
        ${p.accroche ? `<p class="fiche-accroche">${esc(p.accroche)}</p>` : ""}
        <p class="fiche-description">${p.description ? esc(p.description) : `La fiche de ${esc(p.nom)} sera bientôt complétée : notes, histoire et contenance.`}</p>
        <dl class="fiche-infos">
          <div><dt>Famille</dt><dd>${aVenir(p.famille ?? (connue ? fam.nom : null))}</dd></div>
          <div><dt>Concentration</dt><dd>${esc(p.type)}</dd></div>
          <div><dt>Contenance</dt><dd>${aVenir(p.contenance)}</dd></div>
          <div><dt>Prix</dt><dd>${aVenir(p.prix)}</dd></div>
        </dl>
        <a class="bouton magnetique" href="index.html#contact">Nous contacter</a>
        <p class="flacon-aide">Faites tourner le flacon avec la souris, le doigt ou les flèches du clavier.</p>
      </div>
    </div>

    <section class="pyramide" aria-labelledby="pyramide-titre">
      <h2 id="pyramide-titre">La pyramide olfactive</h2>
      ${p.notes
        ? `<ol class="niveaux">${NIVEAUX.map(([k, t], n) => `<li><span class="niveau-num" aria-hidden="true">${["I", "II", "III"][n]}</span><h3>${t}</h3><ul>${p.notes[k].map((x) => `<li>${esc(x)}</li>`).join("")}</ul></li>`).join("")}</ol>`
        : `<p class="notes-vide">La pyramide olfactive de ${esc(p.nom)} sera bientôt dévoilée.</p>`}
    </section>

    <section class="galerie" aria-label="Photos">
      ${aPhoto(p)
        ? `<figure><img src="${image(p, "flacon")}" alt="Le flacon ${esc(p.nom)} posé sur un tissu sombre" width="700" height="1000" loading="lazy" decoding="async" /><figcaption>Le flacon</figcaption></figure>`
        : `<figure class="galerie-vide"><div><span class="pastille" aria-hidden="true"></span><p>Photo du flacon à venir</p></div><figcaption>Le flacon</figcaption></figure>`}
      ${p.carte
        ? `<figure><img src="${image(p, "notes")}" alt="Carte olfactive de ${esc(p.nom)} : ${NIVEAUX.map(([k, t]) => `${t.toLowerCase()} ${p.notes[k].join(", ")}`).join(" ; ")}" width="900" height="1284" loading="lazy" decoding="async" /><figcaption>La carte olfactive</figcaption></figure>`
        : `<figure class="galerie-vide"><div><span class="pastille" aria-hidden="true"></span><p>Carte olfactive à venir</p></div><figcaption>La carte olfactive</figcaption></figure>`}
    </section>

    ${avis(p)}

    <nav class="voisins" aria-label="Autres références">
      <a href="${lien(avant)}" rel="prev"><span>Précédent</span>${esc(avant.nom)}</a>
      <a href="${lien(apres)}" rel="next"><span>Suivant</span>${esc(apres.nom)}</a>
    </nav>

    <section class="references autres" aria-labelledby="autres-titre">
      <h2 id="autres-titre">${parente ? `Vous aimerez aussi` : `D'autres références`}</h2>
      ${parente ? `<p class="references-intro">${notesCommunes.length ? `Pour leurs notes en commun : ${notesCommunes.map((n) => esc(n.toLowerCase())).join(", ")}.` : `Dans le même esprit.`}</p>` : ""}
      <ul class="grille">${voisines.map((v) => carte(v.p)).join("")}</ul>
      <p class="autres-tout"><a class="bouton" href="references.html">Toutes nos références</a></p>
    </section>`;

  flacon3d(racine.querySelector("#fiche-vue"), p.id);
}

// ---------- Toutes nos références (references.html), rangées par famille olfactive ----------
function toutes() {
  const racine = document.querySelector("#toutes");
  if (!racine) return;
  const familles = CATEGORIES
    .map((c) => ({ ...c, parfums: PARFUMS.filter((p) => p.categorie === c.id) }))
    .filter((c) => c.parfums.length);
  // une référence sans famille connue reste visible, rangée avec celles « bientôt dévoilées »
  const orphelins = PARFUMS.filter((p) => !categorie(p));
  if (orphelins.length) {
    const avenir = familles.find((c) => c.id === "a-venir");
    if (avenir) avenir.parfums.push(...orphelins);
    else familles.push({ ...CATEGORIES.find((c) => c.id === "a-venir"), parfums: orphelins });
  }
  const pluriel = (n) => `${n} référence${n > 1 ? "s" : ""}`;

  racine.querySelector(".toutes-nombre").textContent = enLettres(PARFUMS.length);
  racine.querySelector(".toutes-liste").innerHTML = familles.map((c, n) => `
    <section class="famille" id="famille-${c.id}" aria-labelledby="famille-${c.id}-titre">
      <header class="famille-tete">
        <span class="famille-num" aria-hidden="true">${romain(n + 1)}</span>
        <div>
          <h2 id="famille-${c.id}-titre">${esc(c.nom)}</h2>
          <p>${esc(c.phrase)}</p>
        </div>
        <span class="famille-compte">${pluriel(c.parfums.length)}</span>
      </header>
      <ul class="grille">${c.parfums.map(carte).join("")}</ul>
    </section>`).join("");
  filtres(familles);
}


// Filtres de references.html : famille olfactive, pour qui, et une ou plusieurs notes. Ils se combinent.
// Avec plusieurs notes, une référence doit les contenir toutes (vanille + caramel = les parfums qui ont les deux).
// Les cartes ne sont pas refaites : on cache celles qui ne correspondent pas (les animations restent en place).
function filtres(familles) {
  const form = document.querySelector(".filtres");
  if (!form) return;
  const resultat = document.querySelector(".filtres-resultat");
  const adresse = new URLSearchParams(location.search);
  const choix = {
    famille: adresse.get("famille") || "",
    pour: adresse.get("pour") || "",
    inspiration: adresse.get("inspiration") || "",
    notes: adresse.getAll("note").flatMap((n) => n.split(",")).map((n) => n.trim()).filter(Boolean),
  };

  // pastilles : « Toutes » puis une par valeur ; un second clic sur la pastille choisie la retire
  const pastille = (cle, v) =>
    `<button type="button" class="pastille-filtre" data-cle="${cle}" data-valeur="${esc(v.id)}">${esc(v.nom)}<span>${v.nombre || ""}</span></button>`;
  const pastilles = (zone, cle, valeurs, tous) => {
    zone.innerHTML = [{ id: "", nom: tous }, ...valeurs].map((v) => pastille(cle, v)).join("");
  };
  const famillesConnues = familles.filter((c) => c.id !== "a-venir").map((c) => ({ id: c.id, nom: c.nom, nombre: c.parfums.length }));
  pastilles(form.querySelector(".filtre-famille .pastilles"), "famille", famillesConnues, "Toutes");
  // Pour qui : un parfum mixte compte aussi pour Elle et pour Lui
  const pourVa = (p, id) => p.pour === id || (id !== "mixte" && p.pour === "mixte");
  pastilles(form.querySelector(".filtre-pour .pastilles"), "pour", POUR_QUI.map((g) => ({ ...g, nombre: PARFUMS.filter((p) => pourVa(p, g.id)).length })), "Tous");
  // Inspiration : les marques renseignées dans parfums.js ; le filtre reste caché tant qu'il n'y en a aucune
  const marques = inspirationsProposees();
  if (marques.length) {
    form.querySelector(".filtre-inspiration").hidden = false;
    pastilles(form.querySelector(".filtre-inspiration .pastilles"), "inspiration", marques, "Toutes");
  }
  // notes : les plus fréquentes d'abord ; on n'en montre que 10 tant que la liste n'est pas dépliée
  const zoneNotes = form.querySelector(".pastilles-notes");
  const notes = notesProposees();
  zoneNotes.innerHTML = notes.map((n) => pastille("note", { id: n.nom, nom: n.nom })).join("");
  const plus = form.querySelector(".notes-plus");
  const VISIBLES = 10;
  let deplie = false;
  if (notes.length <= VISIBLES) plus.hidden = true;

  const sections = [...document.querySelectorAll(".famille")].map((el, i) => ({
    el, num: el.querySelector(".famille-num"), compte: el.querySelector(".famille-compte"),
    cartes: [...el.querySelectorAll(".grille > li")].map((li, j) => ({ li, p: familles[i].parfums[j] })),
  }));
  const pluriel = (n) => `${n} référence${n > 1 ? "s" : ""}`;
  const garde = (p, listeNotes = choix.notes) =>
    (!choix.famille || p.categorie === choix.famille) &&
    (!choix.pour || pourVa(p, choix.pour)) &&
    (!choix.inspiration || (p.inspiration || []).includes(choix.inspiration)) &&
    listeNotes.every((n) => aLaNote(p, n));

  function appliquer() {
    let total = 0, rang = 0;
    for (const s of sections) {
      let n = 0;
      for (const { li, p } of s.cartes) { const ok = garde(p); li.hidden = !ok; if (ok) n++; }
      s.el.hidden = n === 0;
      if (n) { rang++; s.num.textContent = romain(rang); s.compte.textContent = pluriel(n); }
      total += n;
    }
    for (const b of form.querySelectorAll('.pastille-filtre:not([data-cle="note"])')) b.setAttribute("aria-pressed", String(choix[b.dataset.cle] === b.dataset.valeur));
    // chaque note montre combien de références resteraient si on l'ajoutait ; à zéro, elle est grisée
    zoneNotes.querySelectorAll(".pastille-filtre").forEach((b, i) => {
      const note = b.dataset.valeur, choisie = choix.notes.includes(note);
      const reste = PARFUMS.filter((p) => garde(p, choisie ? choix.notes : [...choix.notes, note])).length;
      b.setAttribute("aria-pressed", String(choisie));
      b.disabled = !choisie && reste === 0;
      b.querySelector("span").textContent = reste;
      b.hidden = !deplie && !choisie && i >= VISIBLES;
    });
    const actif = choix.famille || choix.pour || choix.inspiration || choix.notes.length;
    const effacer = `<button type="button" class="filtres-effacer">Effacer les filtres</button>`;
    const avecNotes = choix.notes.length > 1 ? ` avec ${choix.notes.map(esc).join(" + ")}` : "";
    resultat.innerHTML = !actif ? ""
      : total ? `${pluriel(total)}${avecNotes} ${effacer}`
      : `Aucune référence ne réunit tous ces choix. ${effacer}`;
    const q = new URLSearchParams();
    if (choix.famille) q.set("famille", choix.famille);
    if (choix.pour) q.set("pour", choix.pour);
    if (choix.inspiration) q.set("inspiration", choix.inspiration);
    for (const n of choix.notes) q.append("note", n);
    history.replaceState(null, "", q.toString() ? `?${q}` : location.pathname);
    window.ScrollTrigger?.refresh(); // les sections cachées changent la hauteur de la page
  }

  form.addEventListener("click", (e) => {
    const b = e.target.closest(".pastille-filtre");
    if (!b) return;
    const { cle, valeur } = b.dataset;
    if (cle === "note") {
      choix.notes = choix.notes.includes(valeur) ? choix.notes.filter((n) => n !== valeur) : [...choix.notes, valeur];
    } else {
      choix[cle] = choix[cle] === valeur ? "" : valeur;
    }
    appliquer();
  });
  plus.addEventListener("click", () => {
    deplie = !deplie;
    plus.setAttribute("aria-expanded", String(deplie));
    plus.textContent = deplie ? "Moins de notes" : "Voir toutes les notes";
    appliquer();
  });
  resultat.addEventListener("click", (e) => {
    if (!e.target.closest(".filtres-effacer")) return;
    choix.famille = choix.pour = choix.inspiration = "";
    choix.notes = [];
    appliquer();
  });
  appliquer();
}

entete();
accueil();
fiche();
toutes();
quiz();
lettre();
faqMoteurs();
