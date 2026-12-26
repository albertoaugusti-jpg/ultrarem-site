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


const measurementId = "G-4GETZMJFLT";
const preferenceKey = "ultrarem-analytics";
const disableKey = `ga-disable-${measurementId}` as const;
type AnalyticsPreference = "accepted" | "declined";
type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  [disableKey]?: boolean;
};

function Analytics() {
  const [path] = useLocation();
  const [preference, setPreference] = useState<AnalyticsPreference>();
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const lastPage = useRef<string | undefined>(undefined);
  const { lang } = useLang();
  const isItalian = lang === "it";

  useEffect(() => {
    try {
      const saved = localStorage.getItem(preferenceKey);
      if (saved === "accepted" || saved === "declined") setPreference(saved);
    } catch {
      // The visitor can still choose for the current page if storage is unavailable.
    }
    setReady(true);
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

  function choose(choice: AnalyticsPreference) {
    if (choice === "declined") {
      (window as AnalyticsWindow)[disableKey] = true;
      for (const name of ["_ga", "_ga_4GETZMJFLT"]) {
        for (const domain of ["", "; Domain=ultrarem.eu"]) {
          document.cookie = `${name}=; Max-Age=0; Path=/${domain}`;
        }
      }
    }
    try {
      localStorage.setItem(preferenceKey, choice);
    } catch {
      // Keep the choice in memory for the current page.
    }
    setPreference(choice);
    setOpen(false);
  }

  if (!ready) return null;

  if (preference && !open) {
    return (
      <button type="button" onClick={() => setOpen(true)}
        className="fixed bottom-3 left-3 z-40 rounded border border-neutral-300 bg-white px-3 py-1 text-xs text-neutral-800">
        {isItalian ? "Preferenze cookie" : "Cookie preferences"}
      </button>
    );
  }

  return (
    <section aria-label={isItalian ? "Preferenze cookie" : "Cookie preferences"}
      className="fixed inset-x-3 bottom-3 z-50 max-w-lg rounded-lg border border-neutral-300 bg-white p-4 text-sm text-neutral-900 shadow-lg">
      <p>{isItalian
        ? "Con il tuo consenso usiamo i cookie di Google Analytics per misurare le visite al sito. Puoi cambiare scelta in qualsiasi momento."
        : "With your consent, we use Google Analytics cookies to measure site visits. You can change your choice at any time."}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="rounded border border-neutral-500 px-3 py-2"
          onClick={() => choose("declined")}>{isItalian ? "Rifiuta" : "Decline"}</button>
        <button type="button" className="rounded border border-neutral-500 px-3 py-2"
          onClick={() => choose("accepted")}>{isItalian ? "Accetta" : "Accept"}</button>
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
