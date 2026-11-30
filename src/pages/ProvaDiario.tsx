import { useLang } from "@/lib/i18n";
import { prova } from "@/content/prova";
import { ProvaPage } from "@/components/TrialForm";

export default function ProvaDiario() {
  const { lang } = useLang();
  const t = (prova[lang] ?? prova.it).diario;
  return <ProvaPage product="diario" t={t} backHref="/percorsi/diario-di-bordo" />;
}
