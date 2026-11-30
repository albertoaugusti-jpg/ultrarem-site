import { useLang } from "@/lib/i18n";
import { prova } from "@/content/prova";
import { ProvaPage } from "@/components/TrialForm";

export default function ProvaMarinai() {
  const { lang } = useLang();
  const t = (prova[lang] ?? prova.it).marinai;
  return <ProvaPage product="marinai" t={t} backHref="/percorsi/i-marinai-del-tempo" />;
}
