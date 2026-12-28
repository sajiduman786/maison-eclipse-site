// Tout ce qui n'est pas en 3D : l'en-tête, la collection de l'accueil et la fiche produit.
// Les textes viennent de js/parfums.js.
import { PARFUMS, parfum, image, lien } from "./parfums.js";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const NIVEAUX = [["tete", "Notes de tête"], ["coeur", "Notes de cœur"], ["fond", "Notes de fond"]];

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
      <span class="ref-photo"><img src="${image(p, "flacon")}" alt="" width="700" height="1000" loading="lazy" decoding="async" /></span>
      <span class="ref-type">${esc(p.type)}</span>
      <span class="ref-nom">${esc(p.nom)}</span>
      <span class="ref-accroche">${esc(p.accroche)}</span>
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
  zone.querySelector(".cn-total").textContent = num(PARFUMS.length - 1);

  choix.innerHTML = PARFUMS.map((p) =>
    `<button type="button" data-id="${p.id}" style="--etiquette:${p.couleurs.etiquette};--dorure:${p.couleurs.filet}" aria-pressed="false">
      <span class="pastille" aria-hidden="true"></span><span>${esc(p.nom)}</span>
    </button>`).join("");

  const remplir = (p) => {
    titre.textContent = p.nom;
    type.textContent = p.type;
    accroche.textContent = p.accroche;
    notes.innerHTML = resumeNotes(p);
  };

  // Les textes changent avec un fondu : l'ancien monte et se floute, le nouveau arrive du bas.
  // Un changement interrompu (défilement rapide, redimensionnement) ne doit jamais laisser un texte périmé :
  // on remplit toujours avec la référence la plus récente, et une vérification finale remet tout d'aplomb.
  const bloc = [titre, type, accroche, notes];
  const derniere = () => PARFUMS[collection.index];
  let garde = 0;
  const verifier = () => {
    if (titre.textContent !== derniere().nom) remplir(derniere());
    window.gsap?.set(bloc, { clearProps: "opacity,visibility,transform,filter" });
  };
  function afficher(i) {
    if (i === collection.index || !PARFUMS[i]) return;
    const premier = collection.index < 0;
    collection.index = i;
    const p = PARFUMS[i];
    voir.href = lien(p);
    voir.querySelector("span").textContent = p.nom;
    actuel.textContent = num(i);
    zone.style.setProperty("--etiquette", p.couleurs.etiquette);
    zone.style.setProperty("--dorure", p.couleurs.filet);
    for (const b of choix.children) b.setAttribute("aria-pressed", String(b.dataset.id === p.id));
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
    const i = PARFUMS.findIndex((p) => p.id === b.dataset.id);
    collection.surChoix ? collection.surChoix(i) : afficher(i);
  });
  afficher(0);
  flacon3d(vue, PARFUMS[0].id).then((b) => {
    collection.bouteille = b;
    if (b && collection.index > 0) b.show(PARFUMS[collection.index].id);
    b?.precharger();
  });

  // Galerie horizontale des références
  document.querySelector(".gh-liste").innerHTML = PARFUMS.map((p, i) => `<li class="gh-carte">
    <a href="${lien(p)}" data-curseur="Voir">
      <span class="gh-num" aria-hidden="true">${num(i)}</span>
      <span class="gh-photo"><img src="${image(p, "flacon")}" alt="" width="700" height="1000" loading="lazy" decoding="async" /></span>
      <span class="gh-info">
        <span class="ref-type">${esc(p.type)}</span>
        <span class="ref-nom">${esc(p.nom)}</span>
        <span class="ref-accroche">${esc(p.accroche)}</span>
        <span class="ref-lien">Voir la fiche</span>
      </span>
    </a>
  </li>`).join("");

  // Bandeau des noms : deux fois la même suite, pour qu'elle boucle sans couture
  const suite = `<span class="bandeau-suite">${PARFUMS.map((p) => `<span>${esc(p.nom)}</span><span class="bd-sep"></span>`).join("")}</span>`;
  document.querySelector(".bandeau-rail").innerHTML = suite + suite;
}

// ---------- Fiche produit (parfum.html?ref=...) ----------
function fiche() {
  const racine = document.querySelector("#fiche");
  if (!racine) return;
  const id = new URLSearchParams(location.search).get("ref");
  const p = parfum(id);
  if (!p) {
    racine.innerHTML = `<div class="fiche-absente"><p class="surtitre">Référence introuvable</p>
      <h1>Ce parfum n'existe pas, ou plus.</h1><a class="bouton" href="index.html#references">Voir nos références</a></div>`;
    document.title = "Référence introuvable : Maison Éclipse";
    return;
  }
  document.title = `${p.nom}, ${p.type.toLowerCase()} : Maison Éclipse`;
  document.querySelector('meta[name="description"]')?.setAttribute("content", `${p.nom}, ${p.type.toLowerCase()} Maison Éclipse. ${p.accroche}`);
  const aVenir = (v) => (v ? esc(v) : `<span class="a-venir">À venir</span>`);
  const i = PARFUMS.indexOf(p), avant = PARFUMS[(i - 1 + PARFUMS.length) % PARFUMS.length], apres = PARFUMS[(i + 1) % PARFUMS.length];

  racine.style.setProperty("--etiquette", p.couleurs.etiquette);
  racine.style.setProperty("--dorure", p.couleurs.filet);
  racine.innerHTML = `
    <nav class="fil" aria-label="Fil d'Ariane"><a href="index.html#references">Nos références</a><span aria-hidden="true">/</span><span aria-current="page">${esc(p.nom)}</span></nav>
    <div class="fiche-haut">
      <div class="flacon-vue" id="fiche-vue" data-curseur="Tourner">
        <div class="flacon-poster" aria-hidden="true"><span class="p-cap"></span><span class="p-col"></span><span class="p-body"><span class="p-etiquette"></span></span></div>
      </div>
      <div class="fiche-texte">
        <p class="surtitre">${esc(p.type)}</p>
        <h1>${esc(p.nom)}</h1>
        <p class="fiche-accroche">${esc(p.accroche)}</p>
        <p class="fiche-description">${esc(p.description)}</p>
        <dl class="fiche-infos">
          <div><dt>Famille</dt><dd>${aVenir(p.famille)}</dd></div>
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
      <figure><img src="${image(p, "flacon")}" alt="Le flacon ${esc(p.nom)} posé sur un tissu sombre" width="700" height="1000" loading="lazy" decoding="async" /><figcaption>Le flacon</figcaption></figure>
      ${p.carte
        ? `<figure><img src="${image(p, "notes")}" alt="Carte olfactive de ${esc(p.nom)} : ${NIVEAUX.map(([k, t]) => `${t.toLowerCase()} ${p.notes[k].join(", ")}`).join(" ; ")}" width="900" height="1284" loading="lazy" decoding="async" /><figcaption>La carte olfactive</figcaption></figure>`
        : `<figure class="galerie-vide"><div><span class="pastille" aria-hidden="true"></span><p>Carte olfactive à venir</p></div><figcaption>La carte olfactive</figcaption></figure>`}
    </section>

    <nav class="voisins" aria-label="Autres références">
      <a href="${lien(avant)}" rel="prev"><span>Précédent</span>${esc(avant.nom)}</a>
      <a href="${lien(apres)}" rel="next"><span>Suivant</span>${esc(apres.nom)}</a>
    </nav>

    <section class="references autres" aria-labelledby="autres-titre">
      <h2 id="autres-titre">Les autres références</h2>
      <ul class="grille">${PARFUMS.filter((x) => x !== p).map(carte).join("")}</ul>
    </section>`;

  flacon3d(racine.querySelector("#fiche-vue"), p.id);
}

entete();
accueil();
fiche();
