"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";

const WA_PHONE = "212664223627";
const WA_BASE = `https://wa.me/${WA_PHONE}`;

/* Fiche Google Maps de la boutique (lien direct vers l'établissement) */
const GOOGLE_RATING_URL = "https://search.google.com/local/writereview?placeid=ChIJ2VbZ7IHTpw0RAG8lb1XRIVY";

function waLink(text: string) {
  return `${WA_BASE}?text=${encodeURIComponent(text)}`;
}

const MSG_ORDER = "Salam ! Je viens du site Lanjaron et je voudrais passer une commande.";
const MSG_FTOUR = "Salam ! Je voudrais commander la sélection salée spéciale ftour.";
const MSG_DEVIS =
  "Salam ! J'organise un événement et je voudrais un devis pour des plateaux.";

/* ============================================================
   CATALOGUE — les 47 références du catalogue WhatsApp officiel
   (photos réelles issues de @patisserie_lanjaron sur Instagram)
   ============================================================ */

interface CatalogItem {
  name: string;
  desc?: string;
  image?: string;
  icon?: string; // emoji affiché quand pas de photo
  photo?: boolean; // true quand la photo réelle existe
}

interface CatalogCategory {
  id: string;
  label: string;
  note?: string;
  icon: string;
  items: CatalogItem[];
}

const CATALOG: CatalogCategory[] = [
  {
    id: "gateaux", icon: "🍰",
    label: "Gâteaux & entremets",
    note: "Nos créations signature, préparées chaque jour",
    items: [
      { name: "Gâteau rocher chocolat", desc: "Croustillant chocolat" , image: "/images/gen-rocher-chocolat.webp"},
      { name: "Gâteau citron meringué", desc: "Crème citron acidulée & meringue italienne", image: "/images/ig-citron-meringue.webp", photo: true },
      { name: "Gâteau citronné meringué", desc: "La variante généreuse de la maison" , image: "/images/ig-citron-meringue.webp"},
      { name: "Gâteau citron meuring", desc: "Citron & meringue légère" , image: "/images/ig-citron-meringue.webp"},
      { name: "Tarte citron / framboise / fraise", desc: "Selon la saison", image: "/images/ig-tartelettes.webp", photo: true },
      { name: "Gâteau trois chocolats", desc: "Noir, lait, blanc" , image: "/images/gen-trois-chocolats.webp"},
      { name: "Gâteau noisette caramel", desc: "Noisettes caramélisées" , image: "/images/gen-noisette-caramel.webp"},
      { name: "Gâteau noisettes caramel", desc: "Le grand format" , image: "/images/gen-noisette-caramel.webp"},
      { name: "Gâteau framboise", desc: "Framboise fraîche" , image: "/images/gen-gateau-framboise.webp"},
      { name: "Gâteau framboise croquant", desc: "Croustillant & framboise" , image: "/images/gen-framboise-croquant.webp"},
      { name: "Gâteau fourée noir beldi", desc: "Fourrage chocolat noir, recette beldi" , image: "/images/gen-fourree-noir.webp"},
      { name: "Gâteau fourée noir", desc: "Fourrage chocolat noir" , image: "/images/gen-fourree-noir.webp"},
      { name: "Trompe l'œil", desc: "Créations illusion de la maison", image: "/images/ig-trompe-oeil-cafe.webp", photo: true },
      { name: "Trompé l'œil café", desc: "Le grain de café en pâtisserie" , image: "/images/gen-trompe-oeil-cafe.webp"},
      { name: "Cheesecake lotus", desc: "Crème onctueuse & biscuit Lotus" , image: "/images/gen-cheesecake-lotus.webp"},
      { name: "Tiramisu café", desc: "Mascarpone & café", image: "/images/gen-tiramisu-cafe.webp" },
      { name: "Cookie pistache caramel", desc: "Pistache & caramel coulant", image: "/images/gen-cookie-pistache.webp" },
      { name: "Gâteau personnalisée", desc: "Sur commande : message, thème, photo" , image: "/images/gen-gateau-perso.webp"},
    ],
  },
  {
    id: "traiteur", icon: "🥘",
    label: "Traiteur & plats marocains",
    note: "Les grands classiques, à commander la veille",
    items: [
      { name: "Rfissa trid", desc: "Trid fin, lentilles & fenugrec" , image: "/images/gen-rfissa.webp"},
      { name: "Seffa prestige", desc: "Vermicelle sucré aux amandes" , image: "/images/gen-seffa.webp"},
      { name: "Couscous tfaya", desc: "Oignons confits & raisins secs" , image: "/images/gen-couscous-tfaya.webp"},
      { name: "Pastilla prestige", desc: "La pastilla de fête" , image: "/images/gen-pastilla-prestige.webp"},
      { name: "Pastilla poulet prestige", desc: "Poulet fondant, amandes — jusqu'à 12 personnes", image: "/images/ig-pastilla-poulet.webp", photo: true },
    ],
  },
  {
    id: "sale", icon: "🥐",
    label: "Salé & apéritif",
    note: "Bouchées et pièces pour vos tables de fête",
    items: [
      { name: "Plateau salé 48 pièces", desc: "Assortiment apéritif", image: "/images/ig-plateau-sale.webp", photo: true },
      { name: "Plateau prestige salé", desc: "Sélection haut de gamme" , image: "/images/ig-plateau-sale-2.webp", photo: true},
      { name: "Panini simple moyen", desc: "Sandwich grillé" , image: "/images/gen-panini.webp"},
      { name: "Panini pavo moyen", desc: "Poulet & avocat" , image: "/images/gen-panini-pavo.webp"},
      { name: "Panini mini", desc: "Format apéritif" , image: "/images/gen-panini-mini.webp"},
      { name: "Burger", desc: "Mini-burgers maison" , image: "/images/gen-burger.webp"},
      { name: "Pizza thon", desc: "Pâte maison" , image: "/images/gen-pizza-thon.webp"},
      { name: "Pizza viande hachée", desc: "Pâte maison" , image: "/images/gen-pizza-viande.webp"},
      { name: "Pizza individuelle", desc: "Format solo" , image: "/images/gen-pizza-individuelle.webp"},
      { name: "Fond de quiche (3 dimensions)", desc: "Prêt à garnir" , image: "/images/gen-quiche-fond.webp"},
      { name: "Fond quiche complet", desc: "Garni maison" , image: "/images/gen-quiche-complete.webp"},
      { name: "Patte pizza complet", desc: "Pizza garnie complète" , image: "/images/gen-patte-pizza.webp"},
    ],
  },
  {
    id: "boulangerie", icon: "🥖",
    label: "Boulangerie & viennoiserie",
    note: "Sortis du four chaque matin",
    items: [
      { name: "Pain au lait", desc: "Molesseux, comme au petit-déj", image: "/images/ig-pain-au-lait.webp", photo: true },
      { name: "Mini pain au lait pavot", desc: "Graines de pavot" , image: "/images/gen-mini-pain-pavot.webp"},
      { name: "Croissant fourée", desc: "Fourrage généreux" , image: "/images/gen-croissant-fourre.webp"},
      { name: "Mini plateau brownie", desc: "Carrés fondants" , image: "/images/gen-mini-brownies.webp"},
      { name: "Kaak beldi", desc: "Sésame & anis, tradition", image: "/images/ig-kaak-beldi.webp", photo: true },
      { name: "Plateau chouquette", desc: "Chouquettes croustillantes" , image: "/images/gen-chouquette.webp"},
      { name: "Éclaire chocolat au lait", desc: "Pâte à choux & ganache" , image: "/images/gen-eclair.webp"},
      { name: "Fond de tarte sucré", desc: "Prêt à garnir" , image: "/images/gen-fond-tarte.webp"},
    ],
  },
  {
    id: "douceurs", icon: "🫖",
    label: "Douceurs marocaines",
    note: "Faites main, un peu de douceur, beaucoup de tradition",
    items: [
      { name: "Plateau gâteau marocain", desc: "Assortiment traditionnel", image: "/images/douceurs.webp", photo: true },
      { name: "Plateau prestige amande", desc: "Douceurs aux amandes" , image: "/images/gen-plateau-amande.webp"},
      { name: "Plateau prestige amande pack à remplir", desc: "Pack gourmand à composer" , image: "/images/gen-pack-amande.webp"},
      { name: "Mini plateau prestige", desc: "Assortiment découverte" , image: "/images/gen-mini-plateau-prestige.webp"},
    ],
  },
  {
    id: "signatures", icon: "✨",
    label: "Créations signature",
    note: "Les stars de notre Instagram — @patisserie_lanjaron",
    items: [
      { name: "Fondant au chocolat", desc: "Cœur coulant, chantilly maison", image: "/images/ig-fondant.webp", photo: true },
      { name: "Opéra « version Lanjaron »", desc: "Café & chocolat, notre signature depuis 1968", image: "/images/ig-opera.webp", photo: true },
      { name: "Mille-feuille framboise", desc: "Feuilletage croustillant & framboise", image: "/images/ig-millefeuille-framboise.webp", photo: true },
      { name: "Pastilla poisson prestige", desc: "399 DH (30 cm) · 599 DH (36 cm) · 799 DH (40 cm) · 999 DH (45 cm)", image: "/images/ig-pastilla-poisson.webp", photo: true },
      { name: "Verrines 4 saveurs", desc: "Framboise, chocolat, citron, lotus", image: "/images/gen-verrines.webp" },
    ],
  },
];

/* ============================================================
   FIN CATALOGUE
   ============================================================ */

const TOTAL_ITEMS = CATALOG.reduce((n, c) => n + c.items.length, 0);

const MARQUEE = [
  "Pâtisserie fine",
  "Boulangerie",
  "Chocolaterie",
  "Glacerie",
  "Traiteur",
  "Fait maison depuis 1968",
];

/* Slug stable pour chaque référence du catalogue */
function slug(name: string) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/* Index plat : id -> { name, desc } pour le panier et le toast */
const ITEM_INDEX: Record<string, { name: string; desc?: string }> = {};

for (const cat of CATALOG) {
  for (const it of cat.items) {
    ITEM_INDEX[slug(it.name)] = { name: it.name, desc: it.desc };
  }
}

/* Reveal-on-scroll wrapper (fade + slide up, stagger via delay) */
function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const [visible, setVisible] = useState(false);
  const obsRef = useRef<IntersectionObserver | null>(null);

  const setRef = useCallback((el: HTMLDivElement | null) => {
    obsRef.current?.disconnect();
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            obs.disconnect();
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -48px 0px" }
    );
    obsRef.current = obs;
    obs.observe(el);
  }, []);

  useEffect(() => () => obsRef.current?.disconnect(), []);

  return (
    <div
      ref={setRef}
      className={`reveal${visible ? " reveal-in" : ""}${className ? ` ${className}` : ""}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}

export default function Site() {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [toast, setToast] = useState<{ msg: string; id: number } | null>(null);
  const [activeCat, setActiveCat] = useState<string>("all");
  const [lightbox, setLightbox] = useState<{ src: string; name: string; desc?: string } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastId = useRef(0);

  const showToast = (msg: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastId.current += 1;
    setToast({ msg, id: toastId.current });
    toastTimer.current = setTimeout(() => setToast(null), 2400);
  };

  const addItem = (id: string) => {
    setCart((c) => ({ ...c, [id]: (c[id] || 0) + 1 }));
    const it = ITEM_INDEX[id];
    showToast(it ? `${it.name} ajouté à votre commande` : "Ajouté à votre commande");
  };

  const removeItem = (id: string) =>
    setCart((c) => {
      if (!c[id]) return c;
      const next = { ...c };
      next[id] -= 1;
      if (next[id] <= 0) delete next[id];
      return next;
    });

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);

  const orderMessage = () => {
    const lines = Object.entries(cart)
      .map(([id, n]) => {
        const it = ITEM_INDEX[id];
        return `- ${n}× ${it ? it.name : id}`;
      })
      .join("\n");
    return `Salam ! Je voudrais commander depuis votre site :\n${lines}\n\nNom : \nAdresse de livraison : \nHeure souhaitée : `;
  };

  /* Fermer le lightbox avec Échap */
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  /* Mark JS as active: reveal animations only hide content when JS runs */
  useEffect(() => {
    document.documentElement.classList.add("js");
  }, []);

  useEffect(() => {
    document.body.style.paddingBottom = cartCount > 0 ? "64px" : "";
    return () => {
      document.body.style.paddingBottom = "";
    };
  }, [cartCount]);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    []
  );

  return (
    <main className="flex flex-col">
      {/* ============ HERO ============ */}
      <header className="relative min-h-[78vh] flex items-center overflow-hidden">
        <Image
          src="/images/hero.webp"
          alt="Mille-feuille à la framboise — vitrine de la Pâtisserie Lanjaron"
          fill
          priority
          className="object-cover ken-burns"
          sizes="100vw"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(100deg, rgba(30,18,10,.88) 0%, rgba(30,18,10,.62) 45%, rgba(30,18,10,.38) 100%)",
          }}
        />
        <div className="relative z-10 max-w-[1080px] mx-auto w-full px-5 py-16">
          <span
            className="kicker font-ui text-[clamp(.6rem,2.4vw,.8rem)] text-gold hero-fade"
            style={{ animationDelay: ".15s" }}
          >
            Pâtisserie · Boulangerie · Traiteur
          </span>
          <h1
            className="text-[clamp(2.6rem,9vw,4.8rem)] leading-[1.05] text-white mt-3 mb-2 hero-fade"
            style={{ animationDelay: ".3s" }}
          >
            Pâtisserie
            <br />
            Lanjaron
          </h1>
          <span
            className="gold-border-text font-ui inline-block rounded px-4 py-1.5 text-[clamp(.7rem,2.5vw,.85rem)] mb-5 hero-fade"
            style={{ animationDelay: ".5s" }}
          >
            DEPUIS 1968
          </span>
          <p
            className="text-creamtext max-w-[560px] text-[clamp(.95rem,3.5vw,1.1rem)] hero-fade"
            style={{ animationDelay: ".65s" }}
          >
            Une histoire de famille au cœur du Maârif. Pâtisserie fine,
            chocolaterie, glacerie et traiteur — commandez en un clic, on
            s&apos;occupe du reste.
          </p>
          <div
            className="mt-7 flex flex-wrap gap-3 hero-fade"
            style={{ animationDelay: ".8s" }}
          >
            <a
              href={waLink(MSG_ORDER)}
              target="_blank"
              rel="noopener"
              className="font-ui font-bold bg-wa hover:opacity-90 btn-anim text-white rounded-full px-7 py-3.5 text-[clamp(.9rem,3.5vw,1.05rem)] shadow-[0_6px_18px_rgba(0,0,0,.25)]"
            >
              Commander sur WhatsApp
            </a>
            <a
              href="#carte"
              className="font-ui font-bold border-[1.5px] border-gold text-gold hover:bg-gold hover:text-dark btn-anim rounded-full px-7 py-3.5 text-[clamp(.9rem,3.5vw,1.05rem)]"
            >
              Voir le catalogue
            </a>
          </div>
        </div>
      </header>

      {/* ============ HAPPY HOUR STRIP ============ */}
      <div className="happy-hour bg-gold text-dark font-ui font-bold text-center py-2.5 px-4 text-[clamp(.75rem,3vw,1rem)]">
        Happy Hour tous les jours de 16h à 19h — crêpe, gaufre ou pancake au
        chocolat à seulement <span className="hh-price">49&nbsp;DH</span>
      </div>

      {/* ============ NOTRE CATALOGUE ============ */}
      <section id="carte" className="py-16 px-5">
        <div className="max-w-[1080px] mx-auto">
          <Reveal className="text-center">
            <h2 className="text-[clamp(1.6rem,5.5vw,2.4rem)]">Notre catalogue</h2>
            <span className="section-divider" aria-hidden="true" />
            <p className="text-center text-muted italic mt-3 mb-2 text-[clamp(.85rem,3vw,1rem)]">
              Les 47 références de notre catalogue WhatsApp, nos créations
              signature — en photos réelles de la maison
            </p>
            <p className="font-ui text-[.75rem] text-muted text-center">
              <a
                href="https://www.instagram.com/patisserie_lanjaron"
                target="_blank"
                rel="noopener"
                className="underline decoration-gold/60 hover:text-gold transition-colors"
              >
                Suivez nos créations sur Instagram @patisserie_lanjaron
              </a>
            </p>
          </Reveal>

          {/* Filtres par catégorie */}
          <Reveal delay={100}>
            <div
              className="flex flex-wrap gap-2.5 justify-center mt-7 mb-10 font-ui"
              role="tablist"
              aria-label="Catégories du catalogue"
            >
              <button
                role="tab"
                aria-selected={activeCat === "all"}
                onClick={() => setActiveCat("all")}
                className={`btn-anim rounded-full px-4.5 py-2 text-[.82rem] font-bold cursor-pointer border-[1.5px] ${
                  activeCat === "all"
                    ? "bg-dark text-white border-dark"
                    : "bg-white text-dark border-[#E4D9C8] hover:border-gold"
                }`}
              >
                Tout ({TOTAL_ITEMS})
              </button>
              {CATALOG.map((cat) => (
                <button
                  key={cat.id}
                  role="tab"
                  aria-selected={activeCat === cat.id}
                  onClick={() => setActiveCat(cat.id)}
                  className={`btn-anim rounded-full px-4.5 py-2 text-[.82rem] font-bold cursor-pointer border-[1.5px] ${
                    activeCat === cat.id
                      ? "bg-dark text-white border-dark"
                      : "bg-white text-dark border-[#E4D9C8] hover:border-gold"
                  }`}
                >
                  {cat.label} ({cat.items.length})
                </button>
              ))}
            </div>
          </Reveal>

          {/* Grille catalogue */}
          {CATALOG.filter((c) => activeCat === "all" || c.id === activeCat).map((cat) => (
            <div key={cat.id} className="mb-12 last:mb-0">
              {activeCat === "all" && (
                <Reveal>
                  <div className="flex items-center gap-3 mb-5">
                    <h3 className="font-serif text-[clamp(1.15rem,4vw,1.5rem)] whitespace-nowrap">
                      {cat.label}
                    </h3>
                    <span className="h-px flex-1 bg-[#E4D9C8]" aria-hidden="true" />
                    <span className="font-ui text-[.72rem] text-muted whitespace-nowrap">
                      {cat.items.length} réf.
                    </span>
                  </div>
                  {cat.note && (
                    <p className="text-muted italic text-[.88rem] -mt-2 mb-5">
                      {cat.note}
                    </p>
                  )}
                </Reveal>
              )}
              <div className="grid gap-5 grid-cols-[repeat(auto-fit,minmax(210px,1fr))]">
                {cat.items.map((item, i) => {
                  const id = slug(item.name);
                  const inCart = cart[id] || 0;
                  return (
                    <Reveal key={`${cat.id}-${id}`} delay={Math.min(i, 8) * 60} className="h-full">
                      <article className="card-shadow card-hover bg-white rounded-2xl overflow-hidden flex flex-col h-full">
                        <button
                          type="button"
                          onClick={() =>
                            item.image &&
                            setLightbox({ src: item.image, name: item.name, desc: item.desc })
                          }
                          className={`relative aspect-[4/3] w-full overflow-hidden block ${
                            item.image ? "cursor-zoom-in" : "cursor-default"
                          }`}
                          aria-label={item.image ? `Agrandir la photo : ${item.name}` : item.name}
                        >
                          {item.image ? (
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              className="object-cover card-zoom"
                              sizes="(max-width: 640px) 100vw, (max-width: 1080px) 50vw, 25vw"
                            />
                          ) : (
                            <span
                              className="absolute inset-0 flex items-center justify-center bg-[#F6EFE4] text-[2.2rem]"
                              aria-hidden="true"
                            >
                              {cat.icon}
                            </span>
                          )}
                          {item.image && (
                            <span
                              className="absolute bottom-2 right-2 bg-dark/70 text-white font-ui text-[.62rem] rounded-full px-2 py-0.5 leading-none"
                              aria-hidden="true"
                            >
                              {item.photo ? "⤢ Photo de la maison" : "⤢ Visuel d'illustration"}
                            </span>
                          )}
                        </button>
                        <div className="p-4 pt-3 flex flex-col flex-1">
                          <h4 className="text-[.98rem] font-bold leading-snug mb-1">
                            {item.name}
                          </h4>
                          {item.desc && (
                            <p className="text-[.8rem] text-muted flex-1">{item.desc}</p>
                          )}
                          <div className="flex items-center justify-between gap-2 mt-3">
                            {inCart > 0 ? (
                              <div className="flex items-center gap-2 font-ui text-[.85rem]">
                                <button
                                  onClick={() => removeItem(id)}
                                  aria-label={`Retirer ${item.name}`}
                                  className="w-7 h-7 rounded-full bg-[#F1E8DA] hover:bg-[#E4D9C8] leading-none cursor-pointer text-base flex items-center justify-center transition-colors"
                                >
                                  −
                                </button>
                                <b>{inCart}</b>
                                <button
                                  onClick={() => addItem(id)}
                                  aria-label={`Ajouter ${item.name}`}
                                  className="w-7 h-7 rounded-full bg-[#F1E8DA] hover:bg-[#E4D9C8] leading-none cursor-pointer text-base flex items-center justify-center transition-colors"
                                >
                                  +
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => addItem(id)}
                                className="font-ui font-bold bg-dark hover:bg-gold hover:text-dark btn-anim text-white rounded-full py-2 px-4 text-[.8rem] cursor-pointer"
                              >
                                Commander
                              </button>
                            )}
                            {item.photo && (
                              <span
                                className="font-ui text-[.6rem] tracking-[.1em] uppercase text-gold whitespace-nowrap"
                                title="Photo réelle de la maison"
                              >
                                ✓ photo maison
                              </span>
                            )}
                          </div>
                        </div>
                      </article>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          ))}

          <Reveal>
            <p className="text-center text-muted italic text-[.85rem] mt-10">
              Tous les prix sont affichés en boutique — pour toute commande
              spécifique, écrivez-nous sur WhatsApp.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ============ SPÉCIAL RAMADAN ============ */}
      <section className="py-16 px-5">
        <div className="max-w-[1080px] mx-auto">
          <Reveal className="text-center">
            <h2 className="text-[clamp(1.6rem,5.5vw,2.4rem)]">
              Spécial Ramadan
            </h2>
            <span className="section-divider" aria-hidden="true" />
            <p className="text-center text-muted italic mt-3 mb-9 text-[clamp(.85rem,3vw,1rem)]">
              Notre sélection salée spéciale ftour — commandée la veille, prête
              le jour J
            </p>
          </Reveal>
          <div className="grid gap-8 lg:grid-cols-2 items-center max-w-[900px] mx-auto">
            <Reveal>
              <div className="map-frame">
                <Image
                  src="/images/ftour.webp"
                  alt="Sélection salée spéciale ftour"
                  width={1344}
                  height={768}
                  className="w-full h-auto"
                />
              </div>
            </Reveal>
            <Reveal delay={150}>
              <div className="card-shadow bg-white rounded-2xl p-6">
                <h3 className="text-xl font-bold mb-2">Sélection salée ftour</h3>
                <p className="text-muted text-[.95rem] mb-4">
                  Sandwichs gourmands, mini-burgers, quiches, pizzas — et nos
                  bouchées faites maison : pastillas, briouates et plus.
                </p>
                <div className="flex justify-between font-ui text-[.95rem] py-2 border-b border-dashed border-[#E4D9C8]">
                  <span>Plateaux &amp; commandes en gros</span>
                  <b className="text-gold">Sur demande</b>
                </div>
                <div className="flex justify-between font-ui text-[.95rem] py-2">
                  <span>Commande recommandée</span>
                  <b className="text-gold">24h à l&apos;avance</b>
                </div>
                <a
                  href={waLink(MSG_FTOUR)}
                  target="_blank"
                  rel="noopener"
                  className="font-ui font-bold inline-block bg-wa hover:opacity-90 btn-anim text-white rounded-full px-6 py-3 mt-5 text-[.95rem]"
                >
                  Commander ma sélection ftour
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============ MARQUEE ============ */}
      <div
        className="marquee bg-dark border-y border-gold/15 py-3.5"
        aria-hidden="true"
      >
        <div className="marquee-track font-ui text-gold/90 text-[clamp(.7rem,2.6vw,.85rem)] tracking-[.3em] uppercase">
          {[0, 1].map((half) => (
            <div
              key={half}
              className="flex items-center gap-10 pr-10 whitespace-nowrap"
            >
              {MARQUEE.map((w, i) => (
                <span key={i} className="flex items-center gap-10">
                  {w}
                  <span className="text-gold/50">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ============ GRANDES OCCASIONS ============ */}
      <section className="bg-dark text-creamtext py-16 px-5">
        <div className="max-w-[1080px] mx-auto grid gap-10 lg:grid-cols-2 items-center">
          <Reveal>
            <div className="map-frame">
              <Image
                src="/images/buffet.webp"
                alt="Buffet de pâtisserie de mariage"
                width={1344}
                height={768}
                className="w-full h-auto"
              />
            </div>
          </Reveal>
          <Reveal delay={150}>
            <div>
              <h2 className="text-white text-[clamp(1.6rem,5.5vw,2.4rem)] text-left">
                Vos grandes occasions
              </h2>
              <span className="section-divider left" aria-hidden="true" />
              <blockquote className="text-[clamp(1.05rem,3.8vw,1.35rem)] italic text-[#EDE4D8] border-l-2 border-gold pl-4 mt-4">
                « Les plus beaux moments méritent une touche d&apos;élégance. »
                Mariages, fiançailles, anniversaires — jusqu&apos;à 300 pièces
                et plus, préparées chez nous.
                <footer className="font-ui not-italic text-[.8rem] text-muted mt-3">
                  — Pâtisserie Lanjaron, Maârif
                </footer>
              </blockquote>
              <ul className="mt-6 space-y-2.5 text-[clamp(.9rem,3vw,1rem)]">
                {[
                  "Plateaux sucrés et salés sur mesure",
                  "Devis rapide par WhatsApp, sans déplacement",
                  "Livraison disponible 8h–22h, 6j/7",
                ].map((li) => (
                  <li key={li} className="pl-7 relative">
                    <span className="absolute left-0 text-gold font-bold">
                      ✓
                    </span>
                    {li}
                  </li>
                ))}
              </ul>
              <a
                href={waLink(MSG_DEVIS)}
                target="_blank"
                rel="noopener"
                className="font-ui font-bold inline-block bg-wa hover:opacity-90 btn-anim text-white rounded-full px-6 py-3 mt-7 text-[.95rem]"
              >
                Demander un devis événement
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ OÙ NOUS TROUVER ============ */}
      <section id="infos" className="py-16 px-5">
        <div className="max-w-[1080px] mx-auto">
          <Reveal className="text-center">
            <h2 className="text-[clamp(1.6rem,5.5vw,2.4rem)]">
              Où nous trouver
            </h2>
            <span className="section-divider" aria-hidden="true" />
            <p className="text-center text-muted italic mt-3 mb-9 text-[clamp(.85rem,3vw,1rem)]">
              Au cœur du Maârif, depuis 1968
            </p>
          </Reveal>
          <div className="grid gap-6 grid-cols-[repeat(auto-fit,minmax(220px,1fr))] max-w-[860px] mx-auto">
            {[
              {
                title: "Adresse",
                body: (
                  <>
                    16, place du Puy de Dôme
                    <br />
                    Maârif, Casablanca
                  </>
                ),
              },
              {
                title: "Horaires",
                body: (
                  <>
                    Ouvert 7j/7, 7h–21h
                    <br />
                    Livraison 8h–22h, 6j/7
                  </>
                ),
              },
              {
                title: "Contact",
                body: (
                  <>
                    WhatsApp : 06 64 22 36 27
                    <br />
                    Tél. boutique : 05 22 25 04 90
                  </>
                ),
              },
            ].map((card, i) => (
              <Reveal key={card.title} delay={i * 120} className="h-full">
                <div className="border border-gold/35 rounded-2xl p-5 h-full">
                  <h3 className="font-ui text-gold text-[.8rem] tracking-[.2em] uppercase mb-2">
                    {card.title}
                  </h3>
                  <p className="text-[.95rem]">{card.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal>
            <div className="flex gap-3 justify-center flex-wrap mt-7">
              <a
                href="https://www.google.com/maps/dir/?api=1&destination=33.584713%2C-7.636078"
                target="_blank"
                rel="noopener"
                className="font-ui font-bold bg-dark hover:bg-gold hover:text-dark btn-anim text-white rounded-full px-6 py-3 text-[.88rem]"
              >
                📍 Itinéraire — Google Maps
              </a>
              <a
                href="https://www.openstreetmap.org/directions?to=33.584713%2C-7.636078"
                target="_blank"
                rel="noopener"
                className="font-ui font-bold border-[1.5px] border-dark text-dark hover:bg-gold hover:text-dark hover:border-gold btn-anim rounded-full px-6 py-3 text-[.88rem]"
              >
                OpenStreetMap
              </a>
              <a
                href={GOOGLE_RATING_URL}
                target="_blank"
                rel="noopener"
                className="font-ui font-bold border-[1.5px] border-gold text-gold hover:bg-gold hover:text-dark btn-anim rounded-full px-6 py-3 text-[.88rem]"
              >
                ★ Avis Google
              </a>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="map-frame max-w-[860px] mt-7 mx-auto">
              <iframe
                src="https://www.openstreetmap.org/export/embed.html?bbox=-7.6421%2C33.5812%2C-7.6301%2C33.5882&layer=mapnik&marker=33.5847%2C-7.6361"
                title="Carte — Pâtisserie Lanjaron, Maârif, Casablanca"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-[300px] border-0 block"
              />
            </div>
            <p className="font-ui text-[.75rem] text-muted text-center max-w-[860px] mt-3 mx-auto">
              Carte OpenStreetMap — le bouton Itinéraire ouvre l&apos;application
              Plans / Google Maps de votre téléphone.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ============ VOTRE AVIS GOOGLE ============ */}
      <section id="avis" className="py-16 px-5">
        <div className="max-w-[860px] mx-auto">
          <Reveal>
            <div className="card-shadow bg-white rounded-2xl border border-gold/35 p-8 text-center">
              <span className="kicker font-ui text-gold text-[clamp(.6rem,2.4vw,.8rem)]">
                Votre avis
              </span>
              <h2 className="text-[clamp(1.6rem,5.5vw,2.4rem)] mt-2">
                Vous avez aimé&nbsp;?
              </h2>
              <span className="section-divider" aria-hidden="true" />
              <p
                className="font-ui text-gold text-[clamp(1.4rem,5vw,1.9rem)] tracking-[.18em] leading-none mt-1"
                aria-hidden="true"
              >
                ★★★★★
              </p>
              <p className="text-muted italic text-[clamp(.85rem,3vw,1rem)] mt-3 mb-6 max-w-[540px] mx-auto">
                Quelques secondes pour vous, un immense soutien pour notre
                maison de famille : laissez un avis sur Google Maps et aidez
                d&apos;autres gourmands à nous trouver.
              </p>
              <a
                href={GOOGLE_RATING_URL}
                target="_blank"
                rel="noopener"
                className="font-ui font-bold inline-block bg-gold hover:opacity-90 btn-anim text-dark rounded-full px-7 py-3.5 text-[clamp(.9rem,3.5vw,1.05rem)] shadow-[0_6px_18px_rgba(0,0,0,.15)]"
              >
                ★ Laisser un avis sur Google Maps
              </a>
              <p className="font-ui text-[.72rem] text-muted mt-4">
                Merci d&apos;avance — chaque avis compte énormément pour nous.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ FOOTER ============ */}
      <footer className="bg-[#1A0F09] text-[#B7A895] text-center py-7 px-4 font-ui text-[.8rem]">
        <p>
          <b className="text-white">Pâtisserie Lanjaron</b> — 16, place du Puy de
          Dôme, Maârif, Casablanca — Depuis 1968
        </p>
        <p className="mt-2">
          Pâtisserie · Boulangerie · Chocolaterie · Glacerie · Traiteur
        </p>
        <p className="mt-2">
          <a
            href={GOOGLE_RATING_URL}
            target="_blank"
            rel="noopener"
            className="text-gold underline decoration-gold/60 hover:text-white transition-colors"
          >
            ★ Laisser un avis sur Google Maps
          </a>
        </p>
      </footer>

      {/* ============ LIGHTBOX PHOTO ============ */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Photo : ${lightbox.name}`}
          className="fixed inset-0 z-[80] bg-dark/90 backdrop-blur-sm flex items-center justify-center p-4 cursor-zoom-out"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative max-w-[min(92vw,760px)] max-h-[86vh] w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative w-full h-full bg-white rounded-2xl overflow-hidden card-shadow">
              <div className="relative w-full aspect-square max-h-[62vh] mx-auto">
                <Image
                  src={lightbox.src}
                  alt={lightbox.name}
                  fill
                  className="object-contain"
                  sizes="92vw"
                />
              </div>
              <div className="p-4 text-center">
                <h4 className="font-serif font-bold text-[1.05rem]">{lightbox.name}</h4>
                {lightbox.desc && (
                  <p className="text-muted text-[.85rem] mt-1">{lightbox.desc}</p>
                )}
              </div>
            </div>
            <button
              onClick={() => setLightbox(null)}
              aria-label="Fermer"
              className="absolute -top-3 -right-3 w-9 h-9 rounded-full bg-dark text-white font-ui font-bold text-lg shadow-lg cursor-pointer border border-gold/50 hover:bg-gold hover:text-dark transition-colors"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* ============ TOAST ============ */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          className="toast font-ui fixed left-1/2 z-[70] bg-dark text-white rounded-full px-5 py-2.5 text-[.85rem] shadow-[0_10px_28px_rgba(0,0,0,.35)] border border-gold/40 flex items-center gap-2 transition-[bottom] duration-300"
          style={{ bottom: cartCount > 0 ? "80px" : "28px" }}
        >
          <span className="text-wa font-bold">✓</span> {toast.msg}
        </div>
      )}

      {/* ============ WHATSAPP FLOAT ============ */}
      {cartCount === 0 && (
        <a
          href={WA_BASE}
          target="_blank"
          rel="noopener"
          className="wa-pulse fixed right-4 bottom-[74px] z-50 bg-wa hover:opacity-90 btn-anim text-white font-ui font-bold rounded-full px-5 py-3 text-[.9rem] shadow-[0_8px_20px_rgba(0,0,0,.3)]"
        >
          WhatsApp
        </a>
      )}

      {/* ============ BASKET ============ */}
      {cartCount > 0 && (
        <div className="basket-anim fixed left-0 right-0 bottom-0 z-[60] bg-dark text-white font-ui py-3 px-4 flex items-center justify-center flex-wrap gap-4">
          <div
            key={cartCount}
            className="basket-pop flex items-center gap-2 flex-wrap justify-center max-w-[55vw] text-[.85rem] text-[#E4D9C8]"
          >
            {Object.entries(cart).map(([id, n]) => {
              const it = ITEM_INDEX[id];
              return (
                <span
                  key={id}
                  className="flex items-center gap-1.5 bg-white/10 rounded-full px-3 py-1"
                >
                  <button
                    onClick={() => removeItem(id)}
                    aria-label={`Retirer ${it?.name}`}
                    className="w-5 h-5 rounded-full bg-white/15 hover:bg-white/30 leading-none cursor-pointer text-base flex items-center justify-center transition-colors"
                  >
                    −
                  </button>
                  <span>
                    {n}× {it?.name}
                  </span>
                  <button
                    onClick={() => addItem(id)}
                    aria-label={`Ajouter ${it?.name}`}
                    className="w-5 h-5 rounded-full bg-white/15 hover:bg-white/30 leading-none cursor-pointer text-base flex items-center justify-center transition-colors"
                  >
                    +
                  </button>
                </span>
              );
            })}
          </div>
          <a
            href={waLink(orderMessage())}
            target="_blank"
            rel="noopener"
            className="bg-wa hover:opacity-90 btn-anim text-white font-bold rounded-full px-5 py-2.5 text-[.95rem]"
          >
            Commander sur WhatsApp
          </a>
        </div>
      )}
      {/* ============ DEMO BADGE ============ */}
      <div
        className={`font-ui fixed left-2.5 z-[55] bg-white border border-gold rounded-[10px] px-3 py-1.5 text-[.65rem] leading-[1.45] shadow-[0_4px_12px_rgba(0,0,0,.15)] max-w-[calc(100vw-20px)] transition-[bottom] duration-300 ${
          cartCount > 0 ? "bottom-[68px]" : "bottom-2.5"
        }`}
      >
        <b className="text-gold">MAQUETTE DE DÉMONSTRATION</b> — offerte par
        Chouaib ·{" "}
        <a
          href="tel:0782546309"
          className="underline decoration-gold/60 hover:text-gold transition-colors"
        >
          07 82 54 63 09
        </a>
      </div>
    </main>
  );
}
