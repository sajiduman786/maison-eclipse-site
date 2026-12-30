// Mouvement du site : GSAP + ScrollTrigger + SplitText, défilement doux avec Lenis.
// - rideau d'ouverture : un anneau d'or se dessine pendant le chargement de l'éclipse, puis devient le Soleil ;
// - hero : l'éclipse (js/eclipse-intro.js) avance au défilement, les phrases apparaissent lettre à lettre ;
// - manifeste : les mots s'allument au défilement, deux photos flottent en profondeur ;
// - collection : la scène reste à l'écran, le défilement fait passer les références et tourne le flacon ;
// - références : galerie horizontale, photos en parallaxe, puis « Voir plus » vers la page de toutes les références ;
// - toutes les références (references.html) : les familles et leurs cartes entrent au défilement ;
// - La Maison : la page passe à la nuit pendant qu'une éclipse se produit ;
// - curseur doré, boutons aimantés, rideau entre les pages.
// Sans GSAP (pas de réseau) ou avec « animations réduites » : tout reste visible et utilisable, sans mouvement.
import { collection } from "./site.js";
import { ACCUEIL } from "./parfums.js";

const { gsap, ScrollTrigger, SplitText, Lenis } = window;
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
const racine = document.documentElement;
const accueil = document.body.classList.contains("page-accueil");
const anim = Boolean(gsap && ScrollTrigger && SplitText) && !calme;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const attendre = (ms) => new Promise((ok) => setTimeout(ok, ms));
const HAUT_ENTETE = 68;

// ---------- L'éclipse (accueil) : chargée tout de suite, derrière le rideau ----------
const intro = $("#intro");
let eclipsePrete = Promise.resolve(false);
if (accueil && intro) {
  // En mode animé, GSAP pilote les phrases : on les retire de l'éclipse avant qu'elle démarre.
  const legendes = $$(".intro-caption", intro);
  if (anim) for (const l of legendes) { l.dataset.place = l.dataset.from; l.dataset.fin = l.dataset.to; delete l.dataset.from; delete l.dataset.to; }
  eclipsePrete = new Promise((pret) => {
    const go = async () => {
      try {
        const { startEclipseIntro } = await import("./eclipse-intro.js");
        startEclipseIntro(intro, { stage: $(".intro-stage", intro), onReady: pret });
      } catch (e) {
        intro.classList.add("is-fallback");
        pret(false);
      }
    };
    // Sans rideau, three.js attend la fin du chargement de la page pour ne pas la retarder.
    if (anim || document.readyState === "complete") go(); else addEventListener("load", go);
  });
}

if (!anim) {
  racine.classList.remove("anim", "en-transition");
} else {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  // SplitText découpe mieux les lignes une fois la police chargée (1,5 s d'attente au plus).
  Promise.race([document.fonts?.ready, attendre(1500)]).then(demarrer);
}

function demarrer() {
  const lenis = defilementDoux();
  const transition = sessionStorage.getItem("me-transition") === "1";
  sessionStorage.removeItem("me-transition");

  rideauPage(transition);
  curseur();
  aimants();
  entete();

  if (accueil) {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    hero();
    manifeste();
    const mm = gsap.matchMedia();
    collectionAnimee(mm, lenis);
    galerie(mm);
    bandeau();
    maison();
    pied();
    ouverture(lenis, transition);
  } else {
    fichePage();
    referencesPage();
  }
  revelations();

  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  addEventListener("load", () => ScrollTrigger.refresh());
}

// ---------- Défilement doux ----------
function defilementDoux() {
  if (!Lenis) return null;
  const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  // Liens internes (#collection…) : on glisse jusqu'à la section.
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented) return;
    const id = a.getAttribute("href");
    const cible = id.length > 1 && document.querySelector(id);
    if (!cible) return;
    e.preventDefault();
    lenis.scrollTo(cible, { offset: id === "#intro" ? 0 : -HAUT_ENTETE + 1, duration: id === "#intro" ? 2.6 : 1.6 });
    history.replaceState(null, "", id);
  });
  return lenis;
}

// ---------- Rideau d'ouverture ----------
async function ouverture(lenis, transition) {
  const rideau = $(".rideau-ouverture");
  const ancre = location.hash.length > 1 ? document.querySelector(location.hash) : null;
  const fin = () => {
    racine.classList.add("rideau-leve");
    lenis?.start();
    if (ancre) lenis ? lenis.scrollTo(ancre, { offset: -HAUT_ENTETE + 1, immediate: true }) : ancre.scrollIntoView();
    ScrollTrigger.refresh();
  };
  scrollTo(0, 0);
  // Retour depuis une fiche : le rideau de page suffit.
  if (!rideau || transition || ancre || racine.classList.contains("rideau-leve")) { fin(); entreeHero(); return; }
  lenis?.stop();

  const anneau = $(".ro-or", rideau), compte = $(".ro-compte span", rideau), disque = $(".ro-disque", rideau);
  const marque = new SplitText($(".ro-marque", rideau), { type: "chars", mask: "chars" });
  const etat = { v: 0 };
  const maj = () => { compte.textContent = Math.round(etat.v); anneau.style.strokeDashoffset = String(1 - etat.v / 100); };

  gsap.from(marque.chars, { yPercent: 110, duration: 1.1, stagger: 0.05, ease: "power4.out", delay: 0.15 });
  gsap.from(".ro-compte", { autoAlpha: 0, duration: 0.8, delay: 0.4 });
  // L'anneau monte jusqu'à 85 % pendant au moins 2 s, puis attend l'éclipse (5 s au plus).
  await Promise.all([
    gsap.to(etat, { v: 85, duration: 2.1, ease: "power2.inOut", onUpdate: maj }).then(),
    Promise.race([eclipsePrete, attendre(5000)]),
  ]);
  await gsap.to(etat, { v: 100, duration: 0.5, ease: "power2.out", onUpdate: maj }).then();

  // L'anneau s'embrase en un disque de lumière, puis le rideau s'ouvre sur le vrai Soleil.
  gsap.timeline()
    .to(marque.chars, { yPercent: -110, duration: 0.6, stagger: 0.03, ease: "power3.in" })
    .to(".ro-compte", { autoAlpha: 0, duration: 0.4 }, "<")
    .to(disque, { scale: 1, autoAlpha: 1, duration: 0.9, ease: "power3.inOut" }, "-=0.25")
    .to(".ro-anneau", { scale: 1.04, autoAlpha: 0, duration: 0.9, ease: "power2.out" }, "<0.3")
    .to(rideau, { autoAlpha: 0, duration: 1.3, ease: "power2.inOut" }, "-=0.35")
    .add(() => { fin(); entreeHero(); }, "-=0.9");
}

// ---------- Hero ----------
function entreeHero() {
  gsap.from(".ic-coin", { autoAlpha: 0, y: (i) => (i < 2 ? -24 : 24), duration: 1.4, stagger: 0.12, ease: "power3.out" });
  gsap.from(".hint-in", { autoAlpha: 0, y: 24, duration: 1.4, delay: 0.5, ease: "power3.out" });
}

function hero() {
  if (!intro) return;
  const parcours = () => intro.offsetHeight - innerHeight;
  // Le cadre et l'invitation à défiler s'effacent dès les premiers tours de molette.
  gsap.to([".intro-cadre", ".intro-hint"], {
    autoAlpha: 0, y: -30, ease: "none",
    scrollTrigger: { trigger: intro, start: "top top", end: () => `top+=${parcours() * 0.06} top`, scrub: true },
  });
  // Les phrases apparaissent lettre à lettre, floues puis nettes, et repartent.
  for (const el of $$(".intro-caption", intro)) {
    el.style.opacity = "1";
    const split = new SplitText(el, { type: "words,chars" });
    const a = +el.dataset.place, b = +el.dataset.fin;
    gsap.timeline({
      scrollTrigger: { trigger: intro, start: () => `top+=${parcours() * a} top`, end: () => `top+=${parcours() * b} top`, scrub: 0.8 },
    })
      .from(split.chars, { autoAlpha: 0, y: 18, filter: "blur(10px)", stagger: 0.02, duration: 0.35, ease: "power2.out" })
      .to({}, { duration: 0.35 })
      .to(split.chars, { autoAlpha: 0, y: -12, filter: "blur(8px)", stagger: 0.012, duration: 0.3, ease: "power2.in" });
  }
}

// ---------- Manifeste ----------
function manifeste() {
  const section = $(".ouverture");
  if (!section) return;
  const titre = $(".manifeste", section);
  const mots = new SplitText(titre, { type: "words" }).words;
  gsap.fromTo(mots, { opacity: 0.12 }, {
    opacity: 1, stagger: 0.1, ease: "none",
    scrollTrigger: { trigger: titre, start: "top 80%", end: "bottom 45%", scrub: true },
  });
}

// ---------- La collection ----------
function collectionAnimee(mm, lenis) {
  const section = $("#collection");
  if (!section) return;
  const n = ACCUEIL.length;
  const vue = $(".collection-vue", section);

  // Le flacon penche un peu avec la vitesse du défilement, et tourne au fil des références.
  const pose = { tour: 0, penche: 0 };
  const appliquer = () => {
    const v = collection.bouteille?.vue, corps = v?.model?.children[0];
    if (!corps) return;
    corps.rotation.y = pose.tour;
    corps.rotation.z = pose.penche;
    v.redraw();
  };
  const pencher = gsap.quickTo(pose, "penche", { duration: 0.8, ease: "power3.out", onUpdate: appliquer });

  // Grand écran : la scène reste à l'écran pendant que l'on fait défiler les références.
  mm.add("(min-width: 900px)", () => {
    section.classList.add("est-epinglee");
    const barre = $(".collection-progres span", section);
    const st = ScrollTrigger.create({
      trigger: section, start: "top top", end: () => `+=${innerHeight * n * (n > 6 ? 0.5 : 0.85)}`, // beaucoup de références : chacune défile plus vite
      pin: true, refreshPriority: 3, anticipatePin: 1,
      onUpdate(self) {
        collection.afficher(Math.min(n - 1, Math.floor(self.progress * n)));
        gsap.set(barre, { scaleY: self.progress });
        pose.tour = self.progress * Math.PI;
        pencher(gsap.utils.clamp(-0.09, 0.09, self.getVelocity() / -9000));
        appliquer();
      },
    });
    // Un clic sur une référence fait défiler jusqu'à elle.
    collection.surChoix = (i) => {
      const y = st.start + ((st.end - st.start) * (i + 0.5)) / n;
      lenis ? lenis.scrollTo(y, { duration: 1.4 }) : scrollTo({ top: y, behavior: "smooth" });
    };
    // Entrée : la scène monte et grandit en arrivant.
    gsap.fromTo(vue, { scale: 0.82, yPercent: 12 }, {
      scale: 1, yPercent: 0, ease: "none",
      scrollTrigger: { trigger: section, start: "top bottom", end: "top top", scrub: true },
    });
    return () => { section.classList.remove("est-epinglee"); collection.surChoix = null; };
  });

  // Petit écran : pas d'épinglage, les pastilles choisissent la référence.
  mm.add("(max-width: 899px)", () => {
    gsap.from(vue, { scale: 0.9, autoAlpha: 0, duration: 1.4, ease: "power3.out", scrollTrigger: { trigger: section, start: "top 75%" } });
  });

  gsap.from($$(".collection-texte > *", section), {
    y: 40, autoAlpha: 0, duration: 1.1, stagger: 0.08, ease: "power3.out",
    scrollTrigger: { trigger: section, start: "top 60%" },
  });
}

// ---------- Galerie horizontale des références ----------
function galerie(mm) {
  const section = $("#references");
  if (!section) return;
  const piste = $(".gh-piste", section);
  const cartes = $$(".gh-carte", section);

  mm.add("(min-width: 900px)", () => {
    const distance = () => piste.scrollWidth - innerWidth;
    const barre = $(".gh-barre span", section);
    const glisse = gsap.to(piste, {
      x: () => -distance(), ease: "none",
      scrollTrigger: {
        trigger: section, start: "top top", end: () => `+=${distance()}`, pin: true, scrub: 1,
        invalidateOnRefresh: true, refreshPriority: 2,
        onUpdate: (self) => gsap.set(barre, { scaleX: self.progress }),
      },
    });
    for (const carte of cartes) {
      const photo = $(".gh-photo", carte), img = $("img", carte);
      // la photo glisse moins vite que la carte : profondeur
      gsap.fromTo(img, { xPercent: -9, scale: 1.2 }, {
        xPercent: 9, ease: "none",
        scrollTrigger: { trigger: carte, containerAnimation: glisse, start: "left right", end: "right left", scrub: true },
      });
      gsap.fromTo(photo, { clipPath: "inset(12% 8% 12% 8%)" }, {
        clipPath: "inset(0% 0% 0% 0%)", ease: "none",
        scrollTrigger: { trigger: carte, containerAnimation: glisse, start: "left right", end: "center center", scrub: true },
      });
      gsap.from($$(".gh-info > *, .gh-num", carte), {
        y: 30, autoAlpha: 0, duration: 0.9, stagger: 0.06, ease: "power3.out",
        scrollTrigger: { trigger: carte, containerAnimation: glisse, start: "left 70%", toggleActions: "play none none reverse" },
      });
    }
  });

  mm.add("(max-width: 899px)", () => {
    for (const carte of cartes) {
      gsap.fromTo($(".gh-photo", carte), { clipPath: "inset(100% 0% 0% 0%)" }, {
        clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut",
        scrollTrigger: { trigger: carte, start: "top 85%" },
      });
    }
  });
}

// ---------- Bandeau des noms ----------
function bandeau() {
  const zone = $(".bandeau");
  if (!zone) return;
  const rail = $(".bandeau-rail", zone);
  let x = 0, elan = 0, sens = -1, actif = false;
  const largeur = () => rail.firstElementChild.offsetWidth;
  const penche = gsap.quickTo(rail, "skewX", { duration: 0.6, ease: "power3.out" });
  ScrollTrigger.create({
    trigger: zone, start: "top bottom", end: "bottom top",
    onToggle: (self) => { actif = self.isActive; },
    onUpdate(self) {
      const v = self.getVelocity();
      elan = Math.min(900, Math.abs(v) * 0.5);
      sens = self.direction === 1 ? -1 : 1;
      penche(gsap.utils.clamp(-8, 8, v / -300));
    },
  });
  gsap.ticker.add((t, dt) => {
    if (!actif) return;
    x += sens * (50 + elan) * (dt / 1000);
    elan *= 0.94;
    if (Math.abs(elan) < 1) penche(0);
    x = gsap.utils.wrap(-largeur(), 0, x);
    gsap.set(rail, { x });
  });
}

// ---------- La Maison : la nuit tombe, l'éclipse se produit ----------
function maison() {
  const section = $("#maison");
  if (!section) return;
  const etapes = $$(".maison-temps li", section);
  const ivoire = "#f7f2e8";
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: section, start: "top top", end: () => `+=${innerHeight * 1.8}`, pin: true, scrub: 1, refreshPriority: 1,
      onUpdate: (self) => nuit("maison", self.progress > 0.18),
    },
  });
  tl.from(section, { backgroundColor: ivoire, duration: 0.3 }, 0)
    .from($$(".maison-texte h2, .maison-texte-long", section), { color: "#1d1a15", duration: 0.3 }, 0)
    .from($(".maison-texte .surtitre", section), { color: "#8f7038", duration: 0.3 }, 0)
    .from(".ma-lune", { xPercent: -190, yPercent: 30, duration: 0.55, ease: "power1.inOut" }, 0.05)
    .from(".ma-soleil", { scale: 0.85, duration: 0.55 }, 0.05)
    .fromTo(".ma-couronne", { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1.15, duration: 0.22, ease: "power2.out" }, 0.5)
    .fromTo(".ma-etoiles", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 }, 0.45)
    .to(".maison-astre", { rotate: 8, scale: 1.06, duration: 0.45 }, 0.55);
  etapes.forEach((li, i) => {
    tl.from(li, { autoAlpha: 0, y: 30, duration: 0.12, ease: "power2.out" }, 0.12 + i * 0.17);
    if (i < etapes.length - 1) tl.to(li, { opacity: 0.35, duration: 0.1 }, 0.29 + i * 0.17);
  });
  tl.from(".maison-texte-long", { autoAlpha: 0, y: 30, duration: 0.15 }, 0.72)
    .from(".maison-appel", { autoAlpha: 0, y: 24, duration: 0.12, ease: "power2.out" }, 0.82)
    .to({}, { duration: 0.12 });
}

// L'en-tête passe en version nuit sur la Maison et le pied de page.
const zonesNuit = new Set();
function nuit(zone, oui) {
  oui ? zonesNuit.add(zone) : zonesNuit.delete(zone);
  $(".entete")?.classList.toggle("sur-nuit", zonesNuit.size > 0);
}

// ---------- Pied de page ----------
function pied() {
  if (!$(".pied")) return;
  ScrollTrigger.create({ trigger: ".pied", start: `top ${HAUT_ENTETE}px`, end: "bottom top", onToggle: (s) => nuit("pied", s.isActive) });
  // le coffret découverte est sur la nuit
  const coffret = $("#coffret");
  if (coffret) ScrollTrigger.create({ trigger: coffret, start: `top ${HAUT_ENTETE}px`, end: "bottom top", onToggle: (s) => nuit("coffret", s.isActive) });
  // les questions fréquentes sont sur la nuit, elles aussi ; ouvrir une réponse change la hauteur de la page
  const faq = $("#questions");
  if (faq) {
    ScrollTrigger.create({ trigger: faq, start: `top ${HAUT_ENTETE}px`, end: "bottom top", onToggle: (s) => nuit("faq", s.isActive) });
    for (const d of $$("details", faq)) d.addEventListener("toggle", () => setTimeout(() => ScrollTrigger.refresh(), 550));
    // l'emblème apparaît en douceur, et reste droit
    const embleme = $(".faq-embleme", faq);
    if (embleme && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.from(embleme, { autoAlpha: 0, scale: 0.85, duration: 1.6, ease: "power3.out", scrollTrigger: { trigger: faq, start: "top 70%" } });
    }
  }
}

// ---------- Fiche parfum ----------
function fichePage() {
  const fiche = $("#fiche");
  if (!fiche) return;
  const h1 = $(".fiche-texte h1", fiche);
  const tl = gsap.timeline({ delay: 0.15 });
  if (h1) tl.from(new SplitText(h1, { type: "chars", mask: "chars" }).chars, { yPercent: 110, duration: 1.1, stagger: 0.03, ease: "power4.out" }, 0);
  tl.from($$(".fil, .fiche-texte > :not(h1)", fiche), { y: 30, autoAlpha: 0, duration: 1, stagger: 0.07, ease: "power3.out" }, 0.2)
    .from($(".fiche-haut .flacon-vue", fiche), { scale: 0.88, autoAlpha: 0, duration: 1.6, ease: "power3.out" }, 0);

  const niveaux = $$(".niveaux > li", fiche);
  if (niveaux.length) gsap.from(niveaux, { y: 60, autoAlpha: 0, duration: 1.1, stagger: 0.12, ease: "power3.out", scrollTrigger: { trigger: ".niveaux", start: "top 80%" } });
  for (const fig of $$(".galerie figure", fiche)) {
    gsap.fromTo(fig, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut", scrollTrigger: { trigger: fig, start: "top 85%" } });
    const img = $("img", fig);
    if (img) gsap.fromTo(img, { scale: 1.2 }, { scale: 1, ease: "none", scrollTrigger: { trigger: fig, start: "top bottom", end: "bottom top", scrub: true } });
  }
  gsap.from($$(".autres .ref", fiche), { y: 50, autoAlpha: 0, duration: 1, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".autres", start: "top 80%" } });
}

// ---------- Toutes nos références : le titre monte lettre à lettre, chaque famille entre à son tour ----------
function referencesPage() {
  const page = $("#toutes");
  if (!page) return;
  const h1 = $(".toutes-haut h1", page);
  const tl = gsap.timeline({ delay: 0.15 });
  if (h1) tl.from(new SplitText(h1, { type: "chars", mask: "chars" }).chars, { yPercent: 110, duration: 1.1, stagger: 0.025, ease: "power4.out" }, 0);
  tl.from($$(".fil, .toutes-haut > :not(h1)", page), { y: 30, autoAlpha: 0, duration: 1, stagger: 0.08, ease: "power3.out" }, 0.25)
    .from($$(".filtres .filtre", page), { y: 16, autoAlpha: 0, duration: 0.8, stagger: 0.08, ease: "power3.out" }, 0.5);

  for (const famille of $$(".famille", page)) {
    gsap.from($$(".famille-tete > *", famille), {
      y: 36, autoAlpha: 0, duration: 1, stagger: 0.08, ease: "power3.out",
      scrollTrigger: { trigger: famille, start: "top 82%" },
    });
    for (const fig of $$(".ref-photo", famille)) {
      gsap.fromTo(fig, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut", scrollTrigger: { trigger: fig, start: "top 88%" } });
    }
    gsap.from($$(".ref-type, .ref-nom, .ref-accroche, .ref-lien", famille), {
      y: 20, autoAlpha: 0, duration: 0.9, stagger: 0.03, ease: "power3.out",
      scrollTrigger: { trigger: $(".grille", famille), start: "top 80%" },
    });
  }
}

// ---------- Révélations communes ----------
function revelations() {
  for (const el of $$(".revele")) {
    gsap.from(el, { y: 36, autoAlpha: 0, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } });
  }
  for (const el of $$(".titre-revele")) {
    const lignes = new SplitText(el, { type: "lines", mask: "lines" }).lines;
    gsap.from(lignes, { yPercent: 110, duration: 1.2, stagger: 0.1, ease: "power4.out", scrollTrigger: { trigger: el, start: "top 85%" } });
  }
}

// ---------- En-tête : se replie quand on descend, revient quand on remonte ----------
function entete() {
  const barre = $(".entete");
  if (!barre) return;
  ScrollTrigger.create({
    start: 0, end: "max",
    onUpdate(self) {
      const loin = self.scroll() > (intro ? intro.offsetHeight : 200);
      barre.classList.toggle("est-replie", loin && self.direction === 1 && !barre.classList.contains("est-ouvert"));
    },
  });
}

// ---------- Curseur doré ----------
function curseur() {
  const c = $(".curseur");
  if (!c || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  racine.classList.add("a-curseur");
  const point = $(".curseur-point", c), anneau = $(".curseur-anneau", c), texte = $(".curseur-texte", c);
  const px = gsap.quickTo(point, "x", { duration: 0.12, ease: "power3" }), py = gsap.quickTo(point, "y", { duration: 0.12, ease: "power3" });
  const ax = gsap.quickTo(anneau, "x", { duration: 0.55, ease: "power3" }), ay = gsap.quickTo(anneau, "y", { duration: 0.55, ease: "power3" });
  addEventListener("pointermove", (e) => {
    c.classList.add("est-visible");
    px(e.clientX); py(e.clientY); ax(e.clientX); ay(e.clientY);
  }, { passive: true });
  racine.addEventListener("mouseleave", () => c.classList.remove("est-visible"));
  document.addEventListener("pointerover", (e) => {
    const cible = e.target.closest("[data-curseur], a, button");
    const mot = cible?.dataset.curseur || "";
    texte.textContent = mot;
    c.classList.toggle("sur-lien", Boolean(cible) && !mot);
    c.classList.toggle("avec-texte", Boolean(mot));
  });
  addEventListener("pointerdown", () => c.classList.add("appui"));
  addEventListener("pointerup", () => c.classList.remove("appui"));
}

// ---------- Boutons aimantés ----------
function aimants() {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  for (const b of $$(".magnetique")) {
    const bx = gsap.quickTo(b, "x", { duration: 0.6, ease: "elastic.out(1, 0.5)" }), by = gsap.quickTo(b, "y", { duration: 0.6, ease: "elastic.out(1, 0.5)" });
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      bx((e.clientX - r.left - r.width / 2) * 0.28);
      by((e.clientY - r.top - r.height / 2) * 0.4);
    });
    b.addEventListener("pointerleave", () => { bx(0); by(0); });
  }
}

// ---------- Rideau entre les pages ----------
function rideauPage(arrivee) {
  const rideau = $(".rideau-page");
  if (!rideau) return;
  if (arrivee) {
    gsap.fromTo(rideau, { yPercent: 0 }, { yPercent: -100, duration: 1, ease: "power4.inOut", delay: 0.1, onComplete: () => racine.classList.remove("en-transition") });
  } else {
    racine.classList.remove("en-transition");
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute("download")) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
    e.preventDefault();
    sessionStorage.setItem("me-transition", "1");
    racine.classList.add("en-transition");
    gsap.fromTo(rideau, { yPercent: 100 }, { yPercent: 0, duration: 0.75, ease: "power4.inOut", onComplete: () => { location.href = url.href; } });
  });
  // Retour arrière depuis le cache du navigateur : la page revient telle qu'on l'a quittée, rideau baissé.
  addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    gsap.set(rideau, { yPercent: -100 });
    racine.classList.remove("en-transition");
  });
}
