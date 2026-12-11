import { Link } from "wouter";
import { Page, Hero, Sec, RED } from "@/components/Mag";

export default function NotFound() {
  return <Page>
    <Hero k="Pagina non trovata" title="Questa pagina non c’è." lead="L’indirizzo potrebbe essere cambiato, oppure contenere un errore di battitura. Puoi ripartire da qui." />
    <Sec k="Da dove ripartire" title="Alcune strade possibili">
      <ul>
        <li><Link href="/" style={{ color: RED }}>La pagina iniziale di UltraRem</Link></li>
        <li><Link href="/come-funziona" style={{ color: RED }}>Come funziona l’autobiografia interattiva</Link></li>
        <li><Link href="/storie" style={{ color: RED }}>Storie e guide per cominciare a raccontarti</Link></li>
        <li><Link href="/contatti" style={{ color: RED }}>Scrivici</Link></li>
      </ul>
    </Sec>
  </Page>;
}
