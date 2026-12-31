import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { Link } from "wouter";
import {
  Page,
  Photo,
  Wrap,
  personaSrc,
  kicker,
  btn,
  BODONI,
  V_RED,
  V_RED2,
  V_RED3,
  V_CREAM,
  V_GOLD,
  V_IVORY,
  V_INK,
  COURIER,
  SERIF,
} from "@/components/Mag";
import { useHome, SLUGS } from "@/content/useHome";
import { useLang } from "@/lib/i18n";
import { GuideBox } from "@/components/GuideBox";
import { imprese } from "@/content/imprese";
import { heroPref } from "@/lib/heroPref";

const grid = (min: number, gap = 24): CSSProperties => ({
  display: "grid",
  gridTemplateColumns: `repeat(auto-fit, minmax(min(${min}px, 100%), 1fr))`,
  gap,
});

const block: CSSProperties = {
  display: "block",
  color: "inherit",
  textDecoration: "none",
};

// --- helpers di stile "Vintage", locali a questa pagina: la home per ora è l'unica
// pagina con questa veste, menu e footer restano quelli di sempre (Mag.tsx) ---
const vk = (color = V_GOLD): CSSProperties => ({ ...kicker(color), fontFamily: COURIER });
const vbtn = (bg: string, fg: string, border?: string): CSSProperties => ({ ...btn(bg, fg, border), fontFamily: COURIER });
const vRule = (color = V_GOLD): CSSProperties => ({ width: 56, height: 3, background: color, margin: "10px 0 0" });

const GUIDES = [
  null, // Diario di bordo: card nascosta dalla vetrina, non serve un racconto qui
  {
    // Racconto nato per il Diario di bordo; resta agganciato al personaggio (Steno),
    // mostrato ora qui perché I naviganti ha preso il posto di Diario come primo gradino visibile.
    name: "Steno",
    image: "guida-diario.png",
    pdf: "/Steno_e_la_Balena.pdf",
    title: "Steno e la Balena",
  },
  {
    name: "Nemo",
    image: "guida-marinai.png",
    pdf: "/Nemo_e_il_cuore_della_nave.pdf",
    title: "Nemo e il cuore della nave",
  },
  {
    name: "Haddock",
    image: "guida-capitani.png",
    pdf: "/Haddock_e_la_Tigre.pdf",
    title: "Haddock e la Tigre",
  },
];

function Zone({
  k,
  title,
  sub,
  a,
  b,
  children,
}: {
  k: string;
  title: string;
  sub?: string;
  a?: { href: string; label: string };
  b?: { href: string; label: string };
  children?: ReactNode;
}) {
  return (
    <section style={{ background: V_IVORY, color: V_INK, padding: "clamp(36px,6vw,64px) 0" }}>
      <Wrap>
        {k && <div style={vk(V_RED)}>{k}</div>}
        <div style={vRule(V_RED)} />
        {title && (
          <h2
            style={{
              margin: "18px 0 0",
              fontFamily: BODONI,
              fontWeight: 900,
              fontSize: "clamp(28px,4.2vw,46px)",
              lineHeight: 1.06,
              letterSpacing: -1,
              maxWidth: 900,
              color: V_INK,
            }}
          >
            {title}
          </h2>
        )}
        {sub && (
          <p
            style={{
              margin: "14px 0 24px",
              maxWidth: 760,
              fontFamily: SERIF,
              fontSize: 17,
              lineHeight: 1.6,
            }}
          >
            {sub}
          </p>
        )}

        {children}

        {(a || b) && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 24 }}>
            {a && (
              <Link href={a.href}>
                <span style={vbtn(V_RED, V_CREAM)}>{a.label}</span>
              </Link>
            )}
            {b && (
              <Link href={b.href}>
                <span style={vbtn("transparent", V_INK, `2px solid ${V_INK}`)}>{b.label}</span>
              </Link>
            )}
          </div>
        )}
      </Wrap>
    </section>
  );
}

function Play() {
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        transform: "translate(-50%,-50%)",
        width: 76,
        height: 76,
        borderRadius: "50%",
        background: V_RED3,
        border: `3px solid ${V_CREAM}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          marginLeft: 6,
          borderStyle: "solid",
          borderWidth: "13px 0 13px 22px",
          borderColor: `transparent transparent transparent ${V_CREAM}`,
        }}
      />
    </div>
  );
}

function Tile({
  href,
  img,
  k,
  title,
  text,
  label,
  solid,
}: {
  href: string;
  img: string;
  k: string;
  title: string;
  text: string;
  label: string;
  solid?: boolean;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <Link href={href} style={{ ...block, position: "relative" }}>
        <Photo name={img} ar="16 / 10" frame={false} />
        <Play />
      </Link>

      <div style={vk(V_GOLD)}>{k}</div>

      <h2
        style={{
          margin: 0,
          fontFamily: BODONI,
          fontWeight: 900,
          fontSize: "clamp(28px,3.6vw,42px)",
          lineHeight: 1.05,
          letterSpacing: -1,
          color: V_CREAM,
        }}
      >
        {title}
      </h2>

      <p
        style={{
          margin: 0,
          fontFamily: SERIF,
          fontSize: 17,
          lineHeight: 1.55,
          opacity: 0.9,
          color: V_CREAM,
          flexGrow: 1,
        }}
      >
        {text}
      </p>

      <div>
        <Link href={href}>
          <span style={solid ? vbtn(V_CREAM, V_INK) : vbtn("transparent", V_CREAM, `2px solid ${V_CREAM}`)}>{label}</span>
        </Link>
      </div>
    </div>
  );
}

export default function Home() {
  const { cover, ladder, who, ui } = useHome();
  const { lang } = useLang();
  const door = imprese[lang].door;
  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const [heroMuted, setHeroMuted] = useState(true);
  const [heroPaused, setHeroPaused] = useState(false);
  const [tvHover, setTvHover] = useState(false);
  const [tvOn, setTvOn] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setTvOn(true), 3200);
    return () => clearTimeout(t);
  }, []);
  // Una volta passato il cursore sulla TV, la hero torna alla versione precedente
  // (senza TV) e ci resta per tutta la navigazione, finché non si ricarica la pagina.
  const [oldHero, setOldHero] = useState(heroPref.oldHero);
  const revertToOldHero = () => {
    heroPref.oldHero = true;
    setOldHero(true);
  };
  const [showHeroCover, setShowHeroCover] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setShowHeroCover(false), 2600);
    return () => clearTimeout(t);
  }, []);
  const toggleHeroSound = () => {
    const el = heroVideoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setHeroMuted(el.muted);
  };
  const toggleHeroPlayback = () => {
    const el = heroVideoRef.current;
    if (!el) return;
    if (el.paused) void el.play();
    else el.pause();
  };
  const homeCopy = {
    it: { intro: "Tre modi di raccontarti, con i nomi della navigazione.", cta: "Raccogli i tuoi ricordi, racconta la tua storia e ritrovala attraverso le tue domande." },
    en: { intro: "Three ways to tell your story, inspired by navigation.", cta: "Gather your memories, tell your story and explore it through your questions." },
    fr: { intro: "Trois façons de raconter votre histoire, inspirées de la navigation.", cta: "Rassemblez vos souvenirs, racontez votre histoire et retrouvez-la à travers vos questions." },
    de: { intro: "Drei Wege, Ihre Geschichte zu erzählen, inspiriert von der Seefahrt.", cta: "Sammeln Sie Ihre Erinnerungen, erzählen Sie Ihre Geschichte und entdecken Sie sie durch Ihre Fragen wieder." },
  }[lang];

  const viandanteAlt = {
    it: "Un viandante con la valigia a un bivio, tra un faro, una nave e una casa",
    en: "A traveller with a suitcase at a crossroads, between a lighthouse, a ship and a house",
    fr: "Un voyageur avec une valise à un carrefour, entre un phare, un navire et une maison",
    de: "Ein Wanderer mit Koffer an einer Kreuzung, zwischen einem Leuchtturm, einem Schiff und einem Haus",
  }[lang];

  const chain = {
    it: {
      k: "Raccontarsi è antico",
      t: "Da sempre una storia vive finché qualcuno la racconta.",
      f: [
        ["Il griot", "La memoria vive nella voce di chi la tramanda.", "Un giovane uomo sotto un albero, in un villaggio africano, al tramonto"],
        ["Gli amanuensi", "Il racconto diventa pagina e attraversa i secoli.", "Un monaco amanuense scrive con la penna d'oca in un chiostro"],
        ["Gutenberg", "La stampa moltiplica le parole e le porta a molti.", "Un tipografo solleva un foglio appena stampato accanto al torchio"],
        ["UltraRem", "La storia che hai raccontato si apre alle domande.", "Una donna parla con un avatar sul portatile, contrassegnato come intelligenza artificiale"],
      ],
      p: [
        "Di Kunta Kinte ci è arrivato il nome perché un griot lo ripeté per due secoli. Poi la pagina e la stampa hanno moltiplicato le parole, a costo di separarle dalla voce e dal volto di chi le aveva dette.",
        "Oggi l'intelligenza artificiale permette di rimettere insieme ciò che i secoli avevano diviso: un racconto che fai tu, da vivo, con le tue parole, la tua voce e il tuo volto, e a cui chi verrà potrà fare domande.",
      ],
      quote: { text: "La cura di stabilire e guidare la generazione che viene dopo di noi.", by: "Erik Erikson, psicologo" },
    },
    en: {
      k: "Telling a life is ancient",
      t: "A story has always lived for as long as someone tells it.",
      f: [
        ["The griot", "Memory lives in the voice of those who hand it down.", "A young man under a tree in an African village at sunset"],
        ["The scribes", "The story becomes a page and crosses the centuries.", "A monk writing with a quill in a cloister"],
        ["Gutenberg", "Print multiplies words and carries them to many.", "A printer holding up a freshly printed sheet beside the press"],
        ["UltraRem", "The story you told opens up to questions.", "A woman talking with an avatar on a laptop, marked as artificial intelligence"],
      ],
      p: [
        "We know Kunta Kinte's name because a griot repeated it for two centuries. Then the page and the printing press multiplied words, at the cost of separating them from the voice and face of those who had spoken them.",
        "Today artificial intelligence can put back together what the centuries had divided: a story you tell yourself, while you are alive, in your own words, voice and face, and that those who come after can ask questions of.",
      ],
      quote: { text: "Concern for establishing and guiding the next generation.", by: "Erik Erikson, psychologist" },
    },
    fr: {
      k: "Se raconter est ancien",
      t: "Une histoire vit depuis toujours tant que quelqu'un la raconte.",
      f: [
        ["Le griot", "La mémoire vit dans la voix de ceux qui la transmettent.", "Un jeune homme sous un arbre dans un village africain, au coucher du soleil"],
        ["Les copistes", "Le récit devient page et traverse les siècles.", "Un moine copiste écrit à la plume dans un cloître"],
        ["Gutenberg", "L'imprimerie multiplie les mots et les porte au plus grand nombre.", "Un imprimeur lève une feuille tout juste imprimée près de la presse"],
        ["UltraRem", "L'histoire que vous avez racontée s'ouvre aux questions.", "Une femme parle avec un avatar sur un ordinateur portable, signalé comme intelligence artificielle"],
      ],
      p: [
        "Le nom de Kunta Kinte nous est parvenu parce qu'un griot l'a répété pendant deux siècles. Puis la page et l'imprimerie ont multiplié les mots, au prix de les séparer de la voix et du visage de ceux qui les avaient prononcés.",
        "Aujourd'hui, l'intelligence artificielle permet de réunir ce que les siècles avaient séparé : un récit que vous faites vous-même, de votre vivant, avec vos mots, votre voix et votre visage, et auquel ceux qui viendront pourront poser des questions.",
      ],
      quote: { text: "Le souci d'établir et de guider la génération suivante.", by: "Erik Erikson, psychologue" },
    },
    de: {
      k: "Erzählen ist uralt",
      t: "Eine Geschichte lebt seit jeher, solange jemand sie erzählt.",
      f: [
        ["Der Griot", "Erinnerung lebt in der Stimme derer, die sie weitergeben.", "Ein junger Mann unter einem Baum in einem afrikanischen Dorf bei Sonnenuntergang"],
        ["Die Kopisten", "Die Erzählung wird zur Seite und überdauert die Jahrhunderte.", "Ein Mönch schreibt mit der Feder in einem Kreuzgang"],
        ["Gutenberg", "Der Buchdruck vervielfältigt die Worte und trägt sie zu vielen.", "Ein Drucker hält einen frisch gedruckten Bogen neben der Presse hoch"],
        ["UltraRem", "Die Geschichte, die Sie erzählt haben, öffnet sich für Fragen.", "Eine Frau spricht mit einem Avatar auf dem Laptop, gekennzeichnet als künstliche Intelligenz"],
      ],
      p: [
        "Der Name Kunta Kintes ist uns überliefert, weil ein Griot ihn zwei Jahrhunderte lang wiederholte. Dann haben Seite und Buchdruck die Worte vervielfältigt, um den Preis, sie von Stimme und Gesicht derer zu trennen, die sie gesprochen hatten.",
        "Heute erlaubt es die künstliche Intelligenz, wieder zusammenzufügen, was die Jahrhunderte getrennt hatten: eine Erzählung, die Sie selbst zu Lebzeiten gestalten, mit Ihren Worten, Ihrer Stimme und Ihrem Gesicht, und der künftige Menschen Fragen stellen können.",
      ],
      quote: { text: "Die Sorge, die nächste Generation zu begründen und zu führen.", by: "Erik Erikson, Psychologe" },
    },
  }[lang];
  const chainImg = ["premessa-griot", "premessa-amanuensi", "premessa-gutenberg", "premessa-ultrarem"];

  const toneStyle = (tone: string) => {
    if (tone === "red") return { bg: V_RED3, fg: V_CREAM, border: V_GOLD };
    if (tone === "dark") return { bg: V_INK, fg: V_CREAM, border: V_GOLD };
    return { bg: V_IVORY, fg: V_INK, border: V_RED };
  };

  return (
    <Page>
      <div>
        {/* Area imprese in evidenza: fascia sotto il menu */}
        <section style={{ background: V_INK, color: V_CREAM }}>
          <Wrap>
            <Link href="/imprese">
              <div style={{ cursor: "pointer", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "10px 28px", padding: "18px 0" }}>
                <div style={vk(V_GOLD)}>{door.bizK}</div>
                <div style={{ flex: "1 1 420px", display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "4px 14px" }}>
                  <span style={{ fontFamily: BODONI, fontWeight: 900, fontSize: "clamp(22px,2.4vw,28px)", lineHeight: 1.1 }}>{door.bizT}</span>
                  <span style={{ fontSize: 16, lineHeight: 1.5, color: "rgba(243,230,204,0.75)" }}>{door.bizP}</span>
                </div>
                <span style={vbtn("transparent", V_CREAM, `2px solid ${V_CREAM}`)}>{door.enter} →</span>
              </div>
            </Link>
          </Wrap>
        </section>

        {oldHero ? (
        <section
          style={{
            position: "relative",
            overflow: "hidden",
            minHeight: "min(88vh, 780px)",
            display: "flex",
            alignItems: "flex-end",
          }}
        >
          <video
            ref={heroVideoRef}
            autoPlay
            muted
            loop
            playsInline
            poster="/img/rivista/cover.jpg"
            onClick={toggleHeroPlayback}
            onPlay={() => setHeroPaused(false)}
            onPause={() => setHeroPaused(true)}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center",
              zIndex: 0,
              cursor: "pointer",
            }}
          >
            <source src="/video/ultrarem-interviste-hero.mp4?v=2" type="video/mp4" />
          </video>

          {/* L'illustrazione resta in vista qualche secondo prima di sfumare nel video,
              così non viene bruciata subito dall'autoplay */}
          <img
            src="/img/rivista/cover.jpg"
            alt=""
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "right center",
              zIndex: 1,
              opacity: showHeroCover ? 1 : 0,
              transition: "opacity 1400ms ease",
              pointerEvents: "none",
            }}
          />

          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(42,26,18,0.25) 0%, rgba(42,26,18,0.60) 65%, rgba(42,26,18,0.85) 100%)",
              zIndex: 2,
            }}
          />

          <button
            type="button"
            onClick={toggleHeroPlayback}
            aria-label={heroPaused ? ui.videoResume : ui.videoPause}
            style={{
              position: "absolute",
              left: "clamp(16px,3vw,32px)",
              bottom: "clamp(16px,3vw,32px)",
              zIndex: 4,
              ...vbtn("rgba(42,26,18,0.55)", V_CREAM, `1px solid ${V_GOLD}`),
            }}
          >
            {heroPaused ? ui.videoResume : ui.videoPause}
          </button>

          <button
            type="button"
            onClick={toggleHeroSound}
            aria-label={heroMuted ? ui.soundOn : ui.soundOff}
            style={{
              position: "absolute",
              right: "clamp(16px,3vw,32px)",
              bottom: "clamp(16px,3vw,32px)",
              zIndex: 4,
              ...vbtn("rgba(42,26,18,0.55)", V_CREAM, `1px solid ${V_GOLD}`),
            }}
          >
            {heroMuted ? ui.soundOn : ui.soundOff}
          </button>

          <Wrap>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 18,
                maxWidth: 760,
                color: V_CREAM,
              }}
            >
              <div style={vk(V_GOLD)}>{cover.kicker}</div>

              <h1
                style={{
                  margin: 0,
                  fontFamily: BODONI,
                  fontWeight: 900,
                  fontSize: "clamp(40px,5.6vw,72px)",
                  lineHeight: 1,
                  letterSpacing: -2,
                }}
              >
                {cover.title}
                <span
                  style={{
                    color: V_GOLD,
                    fontStyle: "italic",
                    fontWeight: 500,
                  }}
                >
                  {cover.titleAccent}
                </span>
              </h1>

              <p
                style={{
                  margin: 0,
                  fontStyle: "italic",
                  fontSize: 22,
                }}
              >
                {cover.lead}
              </p>

              <p
                style={{
                  margin: 0,
                  fontFamily: COURIER,
                  fontWeight: 700,
                  fontSize: 15,
                  letterSpacing: "0.02em",
                  borderLeft: `4px solid ${V_GOLD}`,
                  paddingLeft: 14,
                }}
              >
                {cover.what}
              </p>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 4 }}>
                <Link href="/il-progetto">
                  <span style={vbtn(V_CREAM, V_INK)}>{ui.ctaProject}</span>
                </Link>

                <Link href="/il-progetto#avatar">
                  <span style={vbtn("transparent", V_CREAM, `2px solid ${V_CREAM}`)}>{ui.talk}</span>
                </Link>
              </div>
            </div>
          </Wrap>
        </section>
        ) : (
        <section style={{ background: V_RED }}>
          <div style={grid(420, 0)}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                padding: "clamp(32px,6vw,64px) clamp(24px,5vw,56px)",
                background: V_RED3,
                color: V_CREAM,
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 620 }}>
                <div style={vk(V_GOLD)}>{cover.kicker}</div>

                <h1
                  style={{
                    margin: 0,
                    fontFamily: BODONI,
                    fontWeight: 900,
                    fontSize: "clamp(36px,4.6vw,64px)",
                    lineHeight: 1,
                    letterSpacing: -2,
                  }}
                >
                  {cover.title}
                  <span
                    style={{
                      color: V_GOLD,
                      fontStyle: "italic",
                      fontWeight: 500,
                    }}
                  >
                    {cover.titleAccent}
                  </span>
                </h1>

                <p
                  style={{
                    margin: 0,
                    fontStyle: "italic",
                    fontSize: 21,
                  }}
                >
                  {cover.lead}
                </p>

                <p
                  style={{
                    margin: 0,
                    fontFamily: COURIER,
                    fontWeight: 700,
                    fontSize: 15,
                    letterSpacing: "0.02em",
                    borderLeft: `4px solid ${V_GOLD}`,
                    paddingLeft: 14,
                  }}
                >
                  {cover.what}
                </p>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 4 }}>
                  <Link href="/il-progetto">
                    <span style={vbtn(V_CREAM, V_INK)}>{ui.ctaProject}</span>
                  </Link>

                  <Link href="/il-progetto#avatar">
                    <span style={vbtn("transparent", V_CREAM, `2px solid ${V_CREAM}`)}>{ui.talk}</span>
                  </Link>
                </div>

                {/* Televisione vintage con il video vero dentro: qui sotto, non sopra
                    l'illustrazione, così non la copre. Lo schermo resta spento qualche
                    secondo e poi si accende con una dissolvenza. */}
                <div style={{ display: "flex", alignItems: "flex-end", gap: 14, marginTop: 10 }}>
                  <div
                    role="button"
                    tabIndex={0}
                    aria-label={heroPaused ? ui.videoResume : ui.videoPause}
                    onClick={toggleHeroPlayback}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        toggleHeroPlayback();
                      }
                    }}
                    onMouseEnter={() => {
                      setTvHover(true);
                      revertToOldHero();
                    }}
                    onMouseLeave={() => setTvHover(false)}
                    onFocus={() => setTvHover(true)}
                    onBlur={() => setTvHover(false)}
                    style={{
                      width: 231,
                      flex: "0 0 auto",
                      cursor: "pointer",
                      transform: tvHover ? "scale(1.12)" : "scale(1)",
                      transformOrigin: "bottom left",
                      transition: "transform 350ms ease",
                      filter: tvHover
                        ? "drop-shadow(0 16px 26px rgba(0,0,0,0.45))"
                        : "drop-shadow(0 8px 14px rgba(0,0,0,0.3))",
                    }}
                  >
                    <div style={{ position: "relative", aspectRatio: "900 / 728" }}>
                      <img
                        src="/img/rivista/tv-vintage-cutout.png"
                        alt=""
                        aria-hidden="true"
                        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
                      />
                      <div
                        style={{
                          position: "absolute",
                          left: "6.53%",
                          top: "27.79%",
                          width: "74.92%",
                          height: "51.08%",
                          overflow: "hidden",
                          background: "#0c0c0c",
                        }}
                      >
                        <video
                          ref={heroVideoRef}
                          autoPlay
                          muted
                          loop
                          playsInline
                          onPlay={() => setHeroPaused(false)}
                          onPause={() => setHeroPaused(true)}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            display: "block",
                            opacity: tvOn ? 1 : 0,
                            transition: "opacity 1200ms ease",
                          }}
                        >
                          <source src="/video/ultrarem-interviste-hero.mp4?v=2" type="video/mp4" />
                        </video>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={toggleHeroSound}
                    aria-label={heroMuted ? ui.soundOn : ui.soundOff}
                    style={{ ...vbtn("transparent", V_CREAM, `1px solid ${V_CREAM}`), fontSize: 11, padding: "7px 10px" }}
                  >
                    {heroMuted ? ui.soundOn : ui.soundOff}
                  </button>
                </div>

                {/* Cartello vintage per spingere all'apertura del video (stesso punto
                    di arrivo della tile "Guarda il video" più sotto nella pagina) */}
                <div
                  role="button"
                  tabIndex={0}
                  aria-label={ui.video}
                  onClick={revertToOldHero}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      revertToOldHero();
                    }
                  }}
                >
                  <img
                    src="/img/rivista/guarda-video-btn.png"
                    alt={ui.video}
                    style={{
                      display: "block",
                      width: "min(230px, 100%)",
                      height: "auto",
                      cursor: "pointer",
                      filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.35))",
                    }}
                  />
                </div>
              </div>
            </div>

            <div style={{ position: "relative", overflow: "hidden", minHeight: "clamp(260px, 42vw, 520px)", background: V_RED3 }}>
              <img
                src="/img/rivista/tre-generazioni-cutout.png"
                alt="Un bambino, un adulto e un anziano, uniti da un filo dorato"
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  objectPosition: "right bottom",
                  display: "block",
                }}
              />
            </div>
          </div>
        </section>
        )}

        <section style={{ background: V_RED2, padding: "clamp(36px,6vw,64px) 0" }}>
          <Wrap>
            <div style={vk(V_GOLD)}>{chain.k}</div>
            <div style={vRule()} />
            <h2
              style={{
                margin: "18px 0 22px",
                fontFamily: BODONI,
                fontWeight: 900,
                fontSize: "clamp(28px,4.2vw,46px)",
                lineHeight: 1.06,
                letterSpacing: -1,
                maxWidth: 900,
                color: V_CREAM,
              }}
            >
              {chain.t}
            </h2>

            <div style={grid(250, 2)}>
              {chain.f.map(([name, text, alt], i) => (
                <figure key={name} style={{ margin: 0, position: "relative", minWidth: 0, border: `3px solid ${V_GOLD}`, boxSizing: "border-box" }}>
                  <Photo name={chainImg[i]} ar="3 / 4" alt={alt} frame={false} />
                  <figcaption
                    style={{
                      position: "absolute",
                      left: 0,
                      right: 0,
                      bottom: 0,
                      padding: "14px 14px 16px",
                      background: "linear-gradient(to top, rgba(42,26,18,0.9) 15%, rgba(42,26,18,0.25) 70%, transparent)",
                    }}
                  >
                    <div style={{ ...kicker(i === 3 ? V_GOLD : V_CREAM), fontFamily: BODONI, fontWeight: 900, fontSize: 18, textTransform: "none", letterSpacing: 0 }}>{name}</div>
                    <div style={{ fontSize: 13.5, lineHeight: 1.35, color: V_CREAM, opacity: 0.92 }}>{text}</div>
                  </figcaption>
                </figure>
              ))}
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 36, marginTop: 36, alignItems: "flex-end" }}>
              <div style={{ flex: "2 1 460px", display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 14, fontSize: 19, lineHeight: 1.65, color: V_CREAM }}>
                  {chain.p.map((x) => (
                    <p key={x} style={{ margin: 0 }}>{x}</p>
                  ))}
                </div>

                <blockquote
                  style={{
                    margin: "22px 0 0",
                    borderLeft: `3px solid ${V_GOLD}`,
                    padding: "4px 24px",
                    fontFamily: BODONI,
                    fontStyle: "italic",
                    fontSize: "clamp(20px,2.6vw,27px)",
                    lineHeight: 1.3,
                    color: V_CREAM,
                  }}
                >
                  {chain.quote.text}
                  <footer style={{ ...kicker(V_GOLD), fontStyle: "normal", marginTop: 12 }}>{chain.quote.by}</footer>
                </blockquote>
              </div>

              <img
                src="/img/rivista/erikson-cutout.png"
                alt="Ritratto in stile vintage di un anziano signore con farfallino bolo"
                style={{ flex: "1 1 220px", maxWidth: 280, width: "100%", height: "auto", display: "block", alignSelf: "flex-end" }}
              />
            </div>
          </Wrap>
        </section>

        <section style={{ background: V_INK, color: V_CREAM, padding: "clamp(32px,5vw,56px) 0" }}>
          <Wrap>
            <div style={{ ...grid(340, 40), alignItems: "stretch" }}>
              <Tile href="/il-progetto#avatar" img="riempitivo2" k={ui.talk} title={ui.avatarTitle} text={ui.avatarText} label={ui.talk} solid />
              <Tile href="/il-progetto#video" img="cultura" k={ui.video} title={ui.videoTitle} text={ui.videoText} label={ui.video} />
            </div>
          </Wrap>
        </section>

        <section style={{ background: V_RED, padding: "clamp(36px,6vw,64px) 0" }}>
          <Wrap>
            <div style={vk(V_GOLD)}>{ladder.kicker}</div>
            <div style={vRule()} />
            <h2
              style={{
                margin: "18px 0 22px",
                fontFamily: BODONI,
                fontWeight: 900,
                fontSize: "clamp(28px,4.2vw,46px)",
                lineHeight: 1.06,
                letterSpacing: -1,
                maxWidth: 900,
                color: V_CREAM,
              }}
            >
              {ui.ladderTitle}
            </h2>

            <p style={{ margin: "0 0 24px", maxWidth: 780, fontSize: 17, lineHeight: 1.6, color: V_CREAM }}>{homeCopy.intro}</p>

            <div style={grid(280, 20)}>
              {ladder.steps.map((s, i) => {
                if (s.hidden) return null; // gradino nascosto dalla vetrina (resta raggiungibile dal suo indirizzo diretto)
                const guide = GUIDES[i];
                const href = `/percorsi/${SLUGS[i]}`;
                const t = toneStyle(s.tone);

                return (
                  <article
                    key={s.name}
                    style={{
                      border: `2px solid ${t.border}`,
                      background: t.bg,
                      color: t.fg,
                      padding: 24,
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                    }}
                  >
                    <Link href={href} style={block} aria-label={`Scopri ${s.name}`}>
                      <Photo name={s.img} ar="3 / 2" frame={false} />
                    </Link>

                    <div style={vk(t.fg === V_INK ? V_RED : V_GOLD)}>{s.tag}</div>

                    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16 }}>
                      <div style={{ flex: "1 1 160px", minWidth: 0 }}>
                        <Link href={href} style={block}>
                          <h2
                            style={{
                              margin: 0,
                              fontFamily: BODONI,
                              fontWeight: 900,
                              fontSize: 28,
                              lineHeight: 1.1,
                              minHeight: 62,
                            }}
                          >
                            {s.name}
                          </h2>
                        </Link>
                      </div>

                      {guide && (
                        <figure style={{ margin: 0, marginLeft: "auto", flex: "0 0 120px", width: 120, textAlign: "center" }}>
                          <a href={guide.pdf} download aria-label={`Scarica ${guide.title}, PDF`} style={block}>
                            <img
                              src={`/img/rivista/${guide.image}`}
                              alt={`Ritratto di ${guide.name}`}
                              width={110}
                              height={110}
                              loading="lazy"
                              style={{ display: "block", width: 110, height: 110, margin: "0 auto", objectFit: "contain" }}
                            />

                            <figcaption
                              style={{
                                marginTop: 8,
                                fontFamily: COURIER,
                                fontWeight: 700,
                                fontSize: 17,
                                letterSpacing: "0.04em",
                                color: t.fg === V_INK ? V_RED : V_GOLD,
                              }}
                            >
                              {guide.name}
                            </figcaption>

                            <span
                              style={{
                                display: "inline-block",
                                marginTop: 9,
                                padding: "7px 8px",
                                border: `1px solid ${t.fg}`,
                                fontFamily: COURIER,
                                fontWeight: 700,
                                fontSize: 12.5,
                                lineHeight: 1.3,
                                letterSpacing: "0.01em",
                              }}
                            >
                              Leggi la mia storia ↓
                            </span>
                          </a>
                          <p
                            style={{
                              margin: "6px 0 0",
                              fontFamily: COURIER,
                              fontSize: 10.5,
                              letterSpacing: "0.03em",
                              opacity: 0.7,
                            }}
                          >
                            Personaggio di fantasia
                          </p>
                        </figure>
                      )}
                    </div>

                    <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.55, flexGrow: 1 }}>{s.lead}</p>

                    <Link href={href} style={{ ...block, alignSelf: "flex-start", marginTop: 4 }}>
                      <span
                        style={{
                          fontFamily: COURIER,
                          fontWeight: 700,
                          fontSize: 13,
                          letterSpacing: "0.1em",
                          textTransform: "uppercase",
                          textDecoration: "underline",
                          textUnderlineOffset: 4,
                        }}
                      >
                        {ui.learn} →
                      </span>
                    </Link>
                  </article>
                );
              })}
            </div>

            <div style={{ marginTop: 24 }}>
              <Link href="/come-funziona">
                <span style={vbtn(V_CREAM, V_INK)}>{ui.ladderBtn}</span>
              </Link>
            </div>
          </Wrap>
        </section>

        <Zone
          k={who.kicker}
          title={who.title}
          sub={ui.whoText}
          a={{ href: "/fondatori", label: ui.whoBtn }}
          b={{ href: "/ricerca", label: ui.ricBtn }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
            {[...who.founders, ...who.science]
              .filter((f) => !f.name.includes("Ines"))
              .map((f) => (
                <div
                  key={f.name}
                  title={f.name}
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: "50%",
                    overflow: "hidden",
                    position: "relative",
                    background: "#fff",
                    border: `2px solid ${V_GOLD}`,
                    boxSizing: "border-box",
                  }}
                >
                  <img
                    src={personaSrc(f.ini)}
                    alt={f.name}
                    style={{ position: "absolute", width: 72, height: 72, left: 0, top: 0, maxWidth: "none" }}
                  />
                </div>
              ))}
          </div>
        </Zone>

        <GuideBox slugs={["domande-da-fare-ai-nonni", "come-raccontare-la-propria-vita", "regalo-genitori-anziani-natale"]} />

        <section style={{ background: V_IVORY, color: V_INK }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(0,1.15fr) minmax(0,1fr)",
              alignItems: "stretch",
              minHeight: 380,
            }}
          >
            <div style={{ position: "relative", overflow: "hidden" }}>
              <Photo name="home-viandante" ar="4 / 3" alt={viandanteAlt} frame={false} pos="right center" />
            </div>
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "40px 48px", maxWidth: 560 }}>
              <div style={vk(V_RED)}>{ui.ctaTitle}</div>
              <h2
                style={{
                  margin: "14px 0 0",
                  fontFamily: BODONI,
                  fontWeight: 900,
                  fontSize: "clamp(26px,3.2vw,38px)",
                  lineHeight: 1.08,
                  color: V_INK,
                }}
              >
                {homeCopy.cta}
              </h2>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 24 }}>
                <Link href="/come-funziona">
                  <span style={vbtn(V_RED, V_CREAM)}>{ui.ctaA}</span>
                </Link>
                <Link href="/contatti">
                  <span style={vbtn("transparent", V_INK, `2px solid ${V_INK}`)}>{ui.ctaB}</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </Page>
  );
}
