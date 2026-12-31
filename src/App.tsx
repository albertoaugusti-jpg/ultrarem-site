import { useEffect, useRef, useState } from "react";
import { Switch, Route, Redirect, useLocation, Router as WouterRouter } from "wouter";
import { LanguageProvider, useLang } from "@/lib/i18n";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import IlProgetto from "@/pages/IlProgetto";
import PerChi from "@/pages/PerChi";
import ComeFunziona from "@/pages/ComeFunziona";
import Ricerca from "@/pages/Ricerca";
import Storie from "@/pages/Storie";
import Fondatori from "@/pages/Fondatori";
import Contatti from "@/pages/Contatti";
import Percorso from "@/pages/Percorso";
import { pageHref } from "@/content/seo";
import Seo from "@/components/Seo";
import Guida from "@/pages/Guida";
import Officina from "@/pages/Officina";
import Imprese from "@/pages/Imprese";
import AvatarLanding from "@/pages/AvatarLanding";
import ProvaAvatar from "@/pages/ProvaAvatar";


const measurementId = "G-4GETZMJFLT";
const preferenceKey = "ultrarem-analytics";
const marketingKey = "ultrarem-meta-marketing";
const pixelId = "1360444565884530";
const disableKey = `ga-disable-${measurementId}` as const;
type AnalyticsPreference = "accepted" | "declined";
type PixelFunction = {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push?: PixelFunction;
  loaded?: boolean;
  version?: string;
};
type AnalyticsWindow = Window & {
  fbq?: PixelFunction;
  _fbq?: PixelFunction;
  dataLayer?: unknown[];
  [disableKey]?: boolean;
};

// Only the public homepage is measured by Meta. No personal content,
// form interactions, avatar pages, or advanced matching are sent.
function isPixelLanding() {
  const { pathname, search, hash } = window.location;
  if (pathname !== "/" || hash) return false;
  return Array.from(new URLSearchParams(search).keys()).every(
    key => key === "fbclid" || /^utm_(source|medium|campaign|id|content|term)$/.test(key),
  );
}
function revokePixel() {
  (window as AnalyticsWindow).fbq?.("consent", "revoke");
}
function clearTrackingCookies(names: string[]) {
  for (const name of names) {
    for (const domain of ["", "; Domain=ultrarem.eu", "; Domain=.ultrarem.eu"]) {
      document.cookie = `${name}=; Max-Age=0; Path=/${domain}`;
    }
  }
}

function Analytics() {
  const [path] = useLocation();
  const [preference, setPreference] = useState<AnalyticsPreference>();
  const [marketing, setMarketing] = useState<AnalyticsPreference>();
  const [analyticsDraft, setAnalyticsDraft] = useState(false);
  const [marketingDraft, setMarketingDraft] = useState(false);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const lastPage = useRef<string | undefined>(undefined);
  const pixelPage = useRef<string | undefined>(undefined);
  const pixelInitialized = useRef(false);
  const pixelAllowed = useRef(false);
  const { lang } = useLang();
  const isItalian = lang === "it";

  useEffect(() => {
    try {
      const saved = localStorage.getItem(preferenceKey);
      if (saved === "accepted" || saved === "declined") {
        setPreference(saved);
        setAnalyticsDraft(saved === "accepted");
      }
      const savedMarketing = localStorage.getItem(marketingKey);
      if (savedMarketing === "accepted" || savedMarketing === "declined") {
        setMarketing(savedMarketing);
        setMarketingDraft(savedMarketing === "accepted");
      } else if (saved === "declined") {
        // Respect an earlier refusal; never ask it to authorize Meta implicitly.
        setMarketing("declined");
      }
    } catch {
      // The visitor can still choose for the current page if storage is unavailable.
    }
    setReady(true);
    function syncConsent(event: StorageEvent) {
      if (event.key === marketingKey || event.key === null) {
        const accepted = event.key === marketingKey && event.newValue === "accepted";
        if (!accepted) {
          pixelAllowed.current = false;
          revokePixel();
          clearTrackingCookies(["_fbp", "_fbc"]);
        }
        setMarketing(accepted ? "accepted" : "declined");
        setMarketingDraft(accepted);
      }
      if (event.key === preferenceKey || event.key === null) {
        const accepted = event.key === preferenceKey && event.newValue === "accepted";
        if (!accepted) (window as AnalyticsWindow)[disableKey] = true;
        setPreference(accepted ? "accepted" : "declined");
        setAnalyticsDraft(accepted);
      }
    }
    window.addEventListener("storage", syncConsent);
    return () => window.removeEventListener("storage", syncConsent);
  }, []);

  useEffect(() => {
    const analyticsWindow = window as AnalyticsWindow;
    analyticsWindow[disableKey] = preference !== "accepted";
    if (analyticsWindow[disableKey]) {
      lastPage.current = undefined;
      return;
    }

    const pageLocation = window.location.origin + window.location.pathname;
    if (lastPage.current === pageLocation) return;

    const dataLayer = (analyticsWindow.dataLayer ??= []);
    function gtag(..._parameters: unknown[]) {
      dataLayer.push(arguments);
    }

    if (!document.getElementById("ultrarem-analytics-tag")) {
      gtag("js", new Date());
      gtag("config", measurementId, {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        page_location: pageLocation,
      });
      const script = document.createElement("script");
      script.id = "ultrarem-analytics-tag";
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
      document.head.append(script);
    }

    gtag("event", "page_view", {
      page_location: pageLocation,
      page_title: document.title,
    });
    lastPage.current = pageLocation;
  }, [path, preference]);

  useEffect(() => {
    const win = window as AnalyticsWindow;
    pixelAllowed.current = marketing === "accepted" && isPixelLanding();
    if (!pixelAllowed.current) {
      revokePixel();
      pixelPage.current = undefined;
      return;
    }
    const currentPage = window.location.origin + window.location.pathname;
    const firePageView = () => {
      if (!pixelAllowed.current || !isPixelLanding() || pixelPage.current === currentPage) return;
      const fbq = win.fbq;
      if (!fbq) return;
      fbq("consent", "grant");
      if (!pixelInitialized.current) {
        fbq("set", "autoConfig", false, pixelId);
        fbq("init", pixelId);
        pixelInitialized.current = true;
      }
      fbq("trackSingle", pixelId, "PageView");
      pixelPage.current = currentPage;
    };
    if (!win.fbq) {
      const fbq = function (...args: unknown[]) {
        if (fbq.callMethod) fbq.callMethod.apply(fbq, args);
        else fbq.queue.push(args);
      } as PixelFunction;
      fbq.queue = [];
      fbq.push = fbq;
      fbq.loaded = true;
      fbq.version = "2.0";
      win.fbq = fbq;
      win._fbq = fbq;
      fbq("consent", "revoke");
      const script = document.createElement("script");
      script.id = "ultrarem-meta-pixel";
      script.async = true;
      script.src = "https://connect.facebook.net/en_US/fbevents.js";
      script.addEventListener("load", firePageView, { once: true });
      document.head.append(script);
    } else if (win.fbq.callMethod) {
      firePageView();
    } else {
      document.getElementById("ultrarem-meta-pixel")
        ?.addEventListener("load", firePageView, { once: true });
    }
    return () => {
      pixelAllowed.current = false;
      revokePixel();
    };
  }, [path, marketing]);

  function choose(analyticsChoice: AnalyticsPreference, marketingChoice: AnalyticsPreference) {
    if (analyticsChoice === "declined") {
      (window as AnalyticsWindow)[disableKey] = true;
      clearTrackingCookies(["_ga", "_ga_4GETZMJFLT"]);
    }
    if (marketingChoice === "declined") {
      pixelAllowed.current = false;
      revokePixel();
      clearTrackingCookies(["_fbp", "_fbc"]);
    }
    try {
      localStorage.setItem(preferenceKey, analyticsChoice);
      localStorage.setItem(marketingKey, marketingChoice);
    } catch {
      // Keep choices in memory for the current page.
    }
    setPreference(analyticsChoice);
    setMarketing(marketingChoice);
    setAnalyticsDraft(analyticsChoice === "accepted");
    setMarketingDraft(marketingChoice === "accepted");
    setOpen(false);
  }

  if (!ready) return null;

  if (preference && marketing && !open) {
    return (
      <button type="button" onClick={() => {
        setAnalyticsDraft(preference === "accepted");
        setMarketingDraft(marketing === "accepted");
        setOpen(true);
      }}
        className="fixed bottom-3 left-3 z-40 rounded border border-neutral-300 bg-white px-3 py-1 text-xs text-neutral-800">
        {isItalian ? "Preferenze cookie" : "Cookie preferences"}
      </button>
    );
  }

  return (
    <section aria-label={isItalian ? "Preferenze cookie" : "Cookie preferences"}
      className="fixed inset-x-3 bottom-3 z-50 max-h-[85dvh] max-w-lg overflow-y-auto rounded-lg border border-neutral-300 bg-white p-3.5 text-sm text-neutral-900 shadow-lg">
      <p className="font-semibold">{isItalian ? "Preferenze cookie" : "Cookie preferences"}</p>
      <p className="mt-1">{isItalian
        ? "Scegli quali strumenti facoltativi autorizzare. Puoi cambiare scelta in qualsiasi momento."
        : "Choose which optional tools to allow. You can change your choice at any time."}</p>
      <div className="mt-3 divide-y divide-neutral-200 border-y border-neutral-200">
        <div className="relative py-2.5">
          <label className="flex items-start gap-2 pr-20 cursor-pointer">
            <input type="checkbox" className="mt-1 h-4 w-4 shrink-0" checked={analyticsDraft}
              onChange={event => setAnalyticsDraft(event.target.checked)} />
            <span><strong>{isItalian ? "Cookie statistici" : "Analytics cookies"}</strong>
              {" · "}<span className="text-xs text-neutral-600">Google Analytics</span>
              <span className="block text-xs text-neutral-600">{isItalian
                ? "Misurano visite e navigazione." : "Measure visits and navigation."}</span></span>
          </label>
          <details className="text-xs text-neutral-700">
            <summary className="absolute right-0 top-3 cursor-pointer underline underline-offset-2">
              {isItalian ? "Dettagli" : "Details"}
            </summary>
            <p className="mt-2 pl-6">{isItalian
              ? "Google Analytics riceve dati tecnici e statistiche di navigazione per misurare il traffico del sito, solo quando autorizzato."
              : "Google Analytics receives technical and navigation data to measure website traffic, only when authorized."}
              {" "}<a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer"
                className="underline">{isItalian ? "Informativa Google" : "Google privacy policy"}</a></p>
          </details>
        </div>
        <div className="relative py-2.5">
          <label className="flex items-start gap-2 pr-20 cursor-pointer">
            <input type="checkbox" className="mt-1 h-4 w-4 shrink-0" checked={marketingDraft}
              onChange={event => setMarketingDraft(event.target.checked)} />
            <span><strong>{isItalian ? "Cookie pubblicitari" : "Advertising cookies"}</strong>
              {" · "}<span className="text-xs text-neutral-600">Meta Pixel</span>
              <span className="block text-xs text-neutral-600">{isItalian
                ? "Misurano l'efficacia delle inserzioni." : "Measure ad effectiveness."}</span></span>
          </label>
          <details className="text-xs text-neutral-700">
            <summary className="absolute right-0 top-3 cursor-pointer underline underline-offset-2">
              {isItalian ? "Dettagli" : "Details"}
            </summary>
            <p className="mt-2 pl-6">{isItalian
              ? "Solo con il consenso, Meta riceve dati tecnici e la visita alla homepage pubblica, inclusi identificatori pubblicitari e cookie. Non inviamo contenuti di interviste, moduli o avatar."
              : "Only with consent, Meta receives technical data and public homepage visits, including advertising identifiers and cookies. We do not send interview, form or avatar content."}
              {" "}<a href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noopener noreferrer"
                className="underline">{isItalian ? "Informativa Meta" : "Meta privacy policy"}</a></p>
          </details>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="rounded border border-neutral-500 px-3 py-2"
          onClick={() => choose("declined", "declined")}>{isItalian ? "Rifiuta tutti" : "Reject all"}</button>
        <button type="button" className="rounded border border-neutral-500 px-3 py-2"
          onClick={() => choose(analyticsDraft ? "accepted" : "declined", marketingDraft ? "accepted" : "declined")}>
          {isItalian ? "Salva preferenze" : "Save preferences"}</button>
        <button type="button" className="rounded border border-neutral-500 px-3 py-2"
          onClick={() => choose("accepted", "accepted")}>{isItalian ? "Accetta tutti" : "Accept all"}</button>
      </div>
    </section>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/il-progetto" component={IlProgetto} />
      <Route path="/per-chi" component={PerChi} />
      <Route path="/come-funziona" component={ComeFunziona} />
      <Route path="/percorsi" component={ComeFunziona} />
      <Route path="/percorsi/:slug" component={Percorso} />
      <Route path="/ricerca" component={Ricerca} />
      {/* Vecchio indirizzo dell'articolo sul regalo ai genitori, prima che si togliesse il riferimento al Natale. */}
      <Route path="/guide/regalo-genitori-anziani-natale">{() => <Redirect to="/guide/regalo-per-genitori-anziani" />}</Route>
      <Route path="/guide/:slug" component={Guida} />
      <Route path="/imprese" component={Imprese} />
      <Route path="/storie" component={Storie} />
      <Route path="/fondatori" component={Fondatori} />
      <Route path="/avatar" component={AvatarLanding} />
      <Route path="/incontra">{() => <Redirect to="/avatar" />}</Route>
      {/* Pagina interna di prova per il contenuto dell'avatar personale, non linkata dal menu. */}
      <Route path="/prova-avatar" component={ProvaAvatar} />
      <Route path="/contatti" component={Contatti} />
      <Route path="/officina-immagini" component={Officina} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App({ ssrPath }: { ssrPath?: string }) {
  return (
    <LanguageProvider>
      <WouterRouter ssrPath={ssrPath} hrefs={pageHref}>
        <Seo />
        <Router />
        <Analytics />
      </WouterRouter>
    </LanguageProvider>
  );
}

export default App;
