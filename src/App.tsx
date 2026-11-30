import { Switch, Route, Redirect, Router as WouterRouter } from "wouter";
import { LanguageProvider } from "@/lib/i18n";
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
import ProvaDiario from "@/pages/ProvaDiario";
import ProvaMarinai from "@/pages/ProvaMarinai";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/il-progetto" component={IlProgetto} />
      <Route path="/per-chi" component={PerChi} />
      <Route path="/come-funziona" component={ComeFunziona} />
      <Route path="/percorsi" component={ComeFunziona} />
      <Route path="/percorsi/:slug" component={Percorso} />
      <Route path="/prova/diario-di-bordo" component={ProvaDiario} />
      <Route path="/prova/i-marinai-del-tempo" component={ProvaMarinai} />
      <Route path="/ricerca" component={Ricerca} />
      <Route path="/guide/:slug" component={Guida} />
      <Route path="/storie" component={Storie} />
      <Route path="/fondatori" component={Fondatori} />
      <Route path="/incontra">{() => <Redirect to="/il-progetto" />}</Route>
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
      </WouterRouter>
    </LanguageProvider>
  );
}

export default App;
