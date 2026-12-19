"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";

const WA_PHONE = "212664223627";
const WA_BASE = `https://wa.me/${WA_PHONE}`;

function waLink(text: string) {
  return `${WA_BASE}?text=${encodeURIComponent(text)}`;
}

const MSG_ORDER = "Salam ! Je viens du site Lanjaron et je voudrais passer une commande.";
const MSG_FTOUR = "Salam ! Je voudrais commander la sélection salée spéciale ftour.";
const MSG_DEVIS =
  "Salam ! J'organise un événement et je voudrais un devis pour des plateaux.";

interface Product {
  id: string;
  tag: string;
  title: string;
  desc: string;
  price: string;
  priceNote?: string;
  image: string;
}

const PRODUCTS: Product[] = [
  {
    id: "fondant",
    tag: "Signature",
    title: "Fondant au chocolat",
    desc: "Avec sa chantilly et son coulis de chocolat, ou sa glace vanille — le mariage parfait du chaud et du froid.",
    price: "Prix en boutique",
    image: "/images/fondant.jpg",
  },
  {
    id: "opera",
    tag: "Pâtisserie fine",
    title: "Opéra « version Lanjaron\u00A0»",
    desc: "Une douceur fine et élégante : la puissance du café, la douceur du chocolat, notre signature depuis 1968.",
    price: "Prix en boutique",
    image: "/images/opera.jpg",
  },
  {
    id: "pastilla",
    tag: "Traiteur",
    title: "Pastillas Prestige",
    desc: "Pastilla au poulet — poulet fondant, oignons confits, amandes croquantes — ou pastilla poisson dorée et généreuse.",
    price: "Poisson : 399 DH (30 cm) · 599 DH (36 cm) · 799 DH (40 cm) · 999 DH (45 cm)",
    priceNote: "Tarifs affichés en boutique",
    image: "/images/pastilla-prestige.jpg",
  },
  {
    id: "douceurs",
    tag: "Tradition",
    title: "Douceurs marocaines",
    desc: "Cornes de gazelle, douceurs aux amandes et douceurs de l'Aïd — un peu de douceur, beaucoup de tradition, fait maison.",
    price: "Prix en boutique",
    image: "/images/douceurs.jpg",
  },
];

const MARQUEE = [
  "Pâtisserie fine",
  "Boulangerie",
  "Chocolaterie",
  "Glacerie",
  "Traiteur",
  "Fait maison depuis 1968",
];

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
    const p = PRODUCTS.find((x) => x.id === id);
    showToast(p ? `${p.title} ajouté à votre commande` : "Ajouté à votre commande");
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
        const p = PRODUCTS.find((x) => x.id === id);
        return `- ${n}× ${p ? p.title : id}`;
      })
      .join("\n");
    return `Salam ! Je voudrais commander depuis votre site :\n${lines}\n\nNom : \nAdresse de livraison : \nHeure souhaitée : `;
  };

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
          src="/images/hero.jpg"
          alt="Vitrine de la Pâtisserie Lanjaron"
          fill
          priority
          className="object-cover ken-burns"
          sizes="100vw"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(rgba(30,18,10,.78),rgba(30,18,10,.55))",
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
              Voir la carte
            </a>
          </div>
        </div>
      </header>

      {/* ============ HAPPY HOUR STRIP ============ */}
      <div className="happy-hour bg-gold text-dark font-ui font-bold text-center py-2.5 px-4 text-[clamp(.75rem,3vw,1rem)]">
        Happy Hour tous les jours de 16h à 19h — crêpe, gaufre ou pancake au
        chocolat à seulement <span className="hh-price">49&nbsp;DH</span>
      </div>

      {/* ============ NOTRE CARTE ============ */}
      <section id="carte" className="py-16 px-5">
        <div className="max-w-[1080px] mx-auto">
          <Reveal className="text-center">
            <h2 className="text-[clamp(1.6rem,5.5vw,2.4rem)]">Notre carte</h2>
            <span className="section-divider" aria-hidden="true" />
            <p className="text-center text-muted italic mt-3 mb-9 text-[clamp(.85rem,3vw,1rem)]">
              Les incontournables de la maison, préparés chaque matin
            </p>
          </Reveal>
          <div className="grid gap-6 grid-cols-[repeat(auto-fit,minmax(250px,1fr))]">
            {PRODUCTS.map((p, i) => (
              <Reveal key={p.id} delay={i * 110} className="h-full">
                <article className="card-shadow card-hover bg-white rounded-2xl overflow-hidden flex flex-col h-full">
                  <div className="relative aspect-[4/3] w-full overflow-hidden">
                    <Image
                      src={p.image}
                      alt={p.title}
                      fill
                      className="object-cover card-zoom"
                      sizes="(max-width: 640px) 100vw, (max-width: 1080px) 50vw, 25vw"
                    />
                  </div>
                  <div className="p-5 pt-4 flex flex-col flex-1">
                    <span className="font-ui text-[.68rem] tracking-[.14em] uppercase text-gold mb-1.5">
                      {p.tag}
                    </span>
                    <h3 className="text-[1.15rem] font-bold mb-1">{p.title}</h3>
                    <p className="text-[.92rem] text-muted flex-1">{p.desc}</p>
                    <div className="font-ui font-bold text-dark mt-3 mb-2.5 text-sm">
                      {p.price}
                      {p.priceNote && (
                        <small className="block font-normal text-muted text-xs mt-0.5">
                          {p.priceNote}
                        </small>
                      )}
                    </div>
                    <button
                      onClick={() => addItem(p.id)}
                      className="font-ui font-bold bg-dark hover:bg-gold hover:text-dark btn-anim text-white rounded-full py-2.5 cursor-pointer w-full"
                    >
                      Commander
                    </button>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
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
                  src="/images/ftour.jpg"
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
                src="/images/buffet.jpg"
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

      {/* ============ FOOTER ============ */}
      <footer className="bg-[#1A0F09] text-[#B7A895] text-center py-7 px-4 font-ui text-[.8rem]">
        <p>
          <b className="text-white">Pâtisserie Lanjaron</b> — 16, place du Puy de
          Dôme, Maârif, Casablanca — Depuis 1968
        </p>
        <p className="mt-2">
          Pâtisserie · Boulangerie · Chocolaterie · Glacerie · Traiteur
        </p>
      </footer>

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
              const p = PRODUCTS.find((x) => x.id === id);
              return (
                <span
                  key={id}
                  className="flex items-center gap-1.5 bg-white/10 rounded-full px-3 py-1"
                >
                  <button
                    onClick={() => removeItem(id)}
                    aria-label={`Retirer ${p?.title}`}
                    className="w-5 h-5 rounded-full bg-white/15 hover:bg-white/30 leading-none cursor-pointer text-base flex items-center justify-center transition-colors"
                  >
                    −
                  </button>
                  <span>
                    {n}× {p?.title}
                  </span>
                  <button
                    onClick={() => addItem(id)}
                    aria-label={`Ajouter ${p?.title}`}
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
