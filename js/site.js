// Tout ce qui n'est pas en 3D : l'en-tête, la collection de l'accueil, la fiche produit et la page de toutes les références.
// Les textes viennent de js/parfums.js.
import { PARFUMS, ACCUEIL, CATEGORIES, categorie, parfum, image, lien } from "./parfums.js";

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

  // Galerie horizontale des références
  document.querySelector(".gh-liste").innerHTML = ACCUEIL.map((p, i) => `<li class="gh-carte">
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
  const pied = document.querySelector(".pied-references");
  if (pied) pied.innerHTML = ACCUEIL.map((p) => `<li><a href="${lien(p)}">${esc(p.nom)}</a></li>`).join("")
    + `<li class="pied-tout"><a href="references.html">Toutes nos références →</a></li>`;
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
  const memeFamille = PARFUMS.filter((x) => x !== p && x.categorie === p.categorie);
  const voisines = memeFamille.length ? memeFamille : PARFUMS.filter((x) => x !== p).slice(0, 3);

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
      <h2 id="autres-titre">${memeFamille.length && connue ? `Dans la même famille` : `D'autres références`}</h2>
      ${memeFamille.length && connue ? `<p class="references-intro">${esc(fam.nom)}</p>` : ""}
      <ul class="grille">${voisines.map(carte).join("")}</ul>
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
  racine.querySelector(".familles").innerHTML = familles.map((c) =>
    `<a href="#famille-${c.id}">${esc(c.nom)}<span>${c.parfums.length}</span></a>`).join("");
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
}

entete();
accueil();
fiche();
toutes();
