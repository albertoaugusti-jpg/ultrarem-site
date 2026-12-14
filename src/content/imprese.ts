import type { Lang } from "@/lib/i18n";

// Area imprese: testi della pagina /imprese e delle due porte in Home, in tutte le lingue del sito.
// I nomi dei livelli (Essential, Professional, Enterprise) restano uguali in ogni lingua.

type Item = { t: string; p: string };
type Tier = { name: string; sub: string; list: string[] };

export type ImpreseContent = {
  nav: string;
  door: { privK: string; privT: string; privP: string; bizK: string; bizT: string; bizP: string; enter: string };
  hero: { k: string; t: string; lead: string; cta: string; cta2: string };
  why: { k: string; t: string; p: string[] };
  steps: { k: string; t: string; items: Item[] };
  uses: { k: string; t: string; items: Item[] };
  method: { k: string; t: string; items: Item[] };
  tiers: { k: string; t: string; intro: string; items: Tier[]; techT: string; techP: string; techRule: string };
  rules: { k: string; t: string; items: Item[] };
  team: { k: string; items: string[] };
  offer: { t: string; p: string; cta: string; cta2: string };
};

export const MAIL_IMPRESE = "mailto:contatti@ultrarem.eu?subject=UltraRem%20per%20le%20imprese";

export const imprese: Record<Lang, ImpreseContent> = {
  it: {
    nav: "Per le imprese",
    door: {
      privK: "Area privata",
      privT: "La tua storia",
      privP: "Racconta la tua vita con uno psicologo e lasciala a chi vuoi, con le tue parole.",
      bizK: "Area imprese",
      bizT: "La voce degli imprenditori",
      bizP: "Il racconto di chi guida l'azienda, in un avatar che lavora sul sito, nella formazione e nell'assistenza ai clienti.",
      enter: "Entra",
    },
    hero: {
      k: "UltraRem per le imprese",
      t: "La voce degli imprenditori, al servizio delle loro aziende.",
      lead: "Intervistiamo l'imprenditore insieme a uno psicologo, ne raccogliamo la storia, le scelte e i valori; poi li rendiamo consultabili attraverso un avatar che risponde a clienti, collaboratori e nuovi assunti.",
      cta: "Richiedi un incontro",
      cta2: "Vedi le soluzioni",
    },
    why: {
      k: "Il racconto d'impresa",
      t: "Le persone comprano anche le ragioni di un prodotto.",
      p: [
        "Una stufa a pellet si può descrivere con la sua scheda tecnica (potenza, consumi, rendimento), che il cliente confronta con quelle dei concorrenti. Oppure la si può far raccontare a chi l'ha progettata: perché ha scelto quei materiali, quali errori ha corretto, che cosa non è disposto a cambiare per venderla a meno.",
        "Il secondo racconto è quello che crea fiducia e può farlo soltanto chi al prodotto ha dedicato anni di lavoro (per aspera ad astra, appunto). UltraRem lo raccoglie e lo mette a disposizione dell'azienda, perché chiunque possa chiederlo direttamente all'imprenditore, sul sito o in azienda.",
      ],
    },
    steps: {
      k: "Come lavoriamo",
      t: "Quattro passaggi, dall'intervista all'avatar.",
      items: [
        { t: "Intervista", p: "Uno psicologo della rete UltraRem, con un protocollo costruito insieme all'Università di Padova, intervista l'imprenditore sull'origine dell'impresa, sulle scelte decisive, sui valori e sul modo di lavorare. Gli incontri vengono registrati anche in video." },
        { t: "Corpus", p: "Dalle interviste nasce il corpus, il racconto ordinato dell'impresa attraverso chi la guida. L'imprenditore lo rilegge, lo corregge e lo approva prima che venga pubblicato." },
        { t: "IA dedicata", p: "Configuriamo un'intelligenza artificiale soltanto su quel corpus; risponde con ciò che l'imprenditore ha detto, segue i temi approfonditi nell'intervista e, quando un argomento non è stato trattato, lo dichiara." },
        { t: "Avatar", p: "Il racconto prende la voce e il volto dell'imprenditore in un avatar con cui si dialoga per iscritto o a voce, sul sito aziendale o in un ambiente riservato." },
      ],
    },
    uses: {
      k: "A che cosa serve",
      t: "Tre impieghi per lo stesso racconto.",
      items: [
        { t: "Sito aziendale", p: "Accanto alla pagina «Chi siamo», i visitatori possono chiedere all'imprenditore perché l'azienda lavori in un certo modo e ricevere risposte coerenti con la sua storia. È racconto d'impresa e rientra nel budget di comunicazione, insieme al video istituzionale e al catalogo." },
        { t: "Formazione", p: "Commerciali e nuovi assunti imparano la cultura aziendale dalla fonte e possono tornare a fare domande ogni volta che serva: come si scelgono i fornitori, che cosa distingue il prodotto, che cosa l'azienda non fa per principio." },
        { t: "Assistenza", p: "L'avatar orienta il cliente che ha un problema e gli indica chi chiamare. Con il modulo tecnico risponde anche sulle caratteristiche dei prodotti, citando la documentazione aziendale." },
      ],
    },
    method: {
      k: "Il metodo",
      t: "Perché uno psicologo e perché un'IA dedicata.",
      items: [
        { t: "Lo psicologo", p: "Serve a far emergere la mentalità e i valori che hanno guidato l'impresa, che spesso sono scelte di vita prima ancora che commerciali. Un professionista dell'ascolto porta l'imprenditore oltre le frasi già pronte delle presentazioni aziendali." },
        { t: "L'IA dedicata", p: "Non è un assistente generico; non cerca di trattenere l'utente né di compiacerlo, dà informazioni seguendo i percorsi dell'intervista e resta fedele al corpus approvato." },
        { t: "L'avatar", p: "È lo strumento con cui il racconto si presenta. Il valore sta nell'intervista e nella configurazione dell'IA, per cui l'avatar si può aggiornare quando la tecnologia migliora senza rifare il lavoro." },
      ],
    },
    tiers: {
      k: "Le soluzioni",
      t: "Tre livelli, una proposta su misura.",
      intro: "I livelli descrivono che cosa comprende il servizio. Il preventivo dipende dal materiale da raccogliere e custodire; lo costruiamo insieme all'azienda dopo un primo incontro.",
      items: [
        { name: "Essential", sub: "Il racconto dell'imprenditore sul sito", list: ["Intervista all'imprenditore con lo psicologo", "Corpus approvato dall'imprenditore", "IA dedicata e avatar dialogante", "Integrazione nel sito aziendale", "Licenza d'uso e custodia annuale"] },
        { name: "Professional", sub: "Sito e formazione interna", list: ["Tutto ciò che comprende Essential", "Intervista estesa con riprese in studio", "Ambiente riservato per la formazione di commerciali e nuovi assunti", "Materiali d'archivio dell'impresa (documenti, fotografie, video)", "Modulo tecnico disponibile su richiesta"] },
        { name: "Enterprise", sub: "Più voci, tutti i canali", list: ["Tutto ciò che comprende Professional", "Più protagonisti (soci, eredi, figure chiave)", "Archivio multimediale dell'impresa custodito da UltraRem", "Modulo tecnico per l'assistenza clienti incluso", "Aggiornamenti periodici del racconto"] },
      ],
      techT: "Il modulo tecnico",
      techP: "L'azienda fornisce e mantiene aggiornate schede tecniche, manuali e procedure di assistenza; l'avatar li usa per rispondere e cita sempre il documento da cui prende l'informazione.",
      techRule: "Sui temi di sicurezza l'avatar non fa diagnosi e rimanda subito all'assistenza dell'azienda.",
    },
    rules: {
      k: "Regole chiare",
      t: "Licenza, diritti e dati.",
      items: [
        { t: "Licenza d'uso", p: "L'azienda paga per usare l'avatar nei canali concordati; il canone annuale comprende la custodia del corpus e la manutenzione del servizio." },
        { t: "Diritti sull'intervista", p: "Come per un'intervista giornalistica, i diritti restano a UltraRem sulla base della liberatoria dell'imprenditore, al quale restano comunque i diritti sui propri dati personali." },
        { t: "Dati personali", p: "Trattiamo i dati secondo il GDPR, con informative e consensi dedicati per l'imprenditore e per chi dialoga con l'avatar." },
        { t: "Trasparenza", p: "In linea con l'AI Act europeo, chi parla con l'avatar sa sempre di dialogare con un'intelligenza artificiale." },
      ],
    },
    team: {
      k: "Chi c'è dietro",
      items: ["Protocollo d'intervista costruito con l'Università di Padova (Prof.ssa Ines Testoni)", "Rete di venti psicologi coordinata dal Dott. Michele Galgani", "Tecnologia sviluppata con QBT Sagl, Svizzera", "Primo percorso completato, con avatar consegnato"],
    },
    offer: {
      t: "Parliamone.",
      p: "Un primo incontro senza impegno, per capire quale materiale raccogliere, in quali canali usare l'avatar e quale livello sia più adatto alla vostra azienda.",
      cta: "Richiedi un incontro",
      cta2: "Scrivici",
    },
  },

  en: {
    nav: "For business",
    door: {
      privK: "Personal",
      privT: "Your story",
      privP: "Tell your life with a psychologist and leave it to whoever you choose, in your own words.",
      bizK: "Business",
      bizT: "The voice of entrepreneurs",
      bizP: "The story of the person who leads the company, in an avatar that works on your website, in training and in customer support.",
      enter: "Enter",
    },
    hero: {
      k: "UltraRem for business",
      t: "The voice of entrepreneurs, working for their companies.",
      lead: "We interview the entrepreneur together with a psychologist, gather their story, choices and values, and make them available through an avatar that answers customers, staff and new hires.",
      cta: "Request a meeting",
      cta2: "See the solutions",
    },
    why: {
      k: "The company story",
      t: "People also buy the reasons behind a product.",
      p: [
        "A pellet stove can be described by its data sheet (output, consumption, efficiency), which customers compare with those of competitors. Or it can be explained by the person who designed it: why those materials were chosen, which mistakes were corrected, what they would never change just to sell it cheaper.",
        "The second account is the one that builds trust, and only someone who has devoted years to the product can give it (per aspera ad astra, as it were). UltraRem gathers it and makes it available to the company, so that anyone can ask the entrepreneur directly, on the website or inside the company.",
      ],
    },
    steps: {
      k: "How we work",
      t: "Four steps, from interview to avatar.",
      items: [
        { t: "Interview", p: "A psychologist from the UltraRem network, using a protocol developed with the University of Padua, interviews the entrepreneur about the origins of the company, the key decisions, its values and its way of working. Sessions are also recorded on video." },
        { t: "Corpus", p: "The interviews become the corpus, an organised account of the company through the person who leads it. The entrepreneur reads, corrects and approves it before it is published." },
        { t: "Dedicated AI", p: "We configure an artificial intelligence on that corpus alone; it answers with what the entrepreneur actually said, follows the themes explored in the interview and states clearly when a topic was not covered." },
        { t: "Avatar", p: "The story takes on the entrepreneur's voice and face in an avatar you can talk to in writing or by voice, on the company website or in a private environment." },
      ],
    },
    uses: {
      k: "What it is for",
      t: "Three uses for the same story.",
      items: [
        { t: "Company website", p: "Alongside the \"About us\" page, visitors can ask the entrepreneur why the company works the way it does and receive answers consistent with its history. It is corporate storytelling and belongs in the communication budget, next to the corporate video and the catalogue." },
        { t: "Training", p: "Sales staff and new hires learn the company culture from the source and can come back with questions whenever they need: how suppliers are chosen, what sets the product apart, what the company will not do on principle." },
        { t: "Customer support", p: "The avatar guides customers with a problem and tells them whom to call. With the technical module it also answers questions on product features, citing the company's documentation." },
      ],
    },
    method: {
      k: "The method",
      t: "Why a psychologist, and why a dedicated AI.",
      items: [
        { t: "The psychologist", p: "Brings out the mindset and values that have guided the company, which are often life choices before they are business ones. A professional listener takes the entrepreneur beyond the ready-made phrases of corporate presentations." },
        { t: "The dedicated AI", p: "It is not a generic assistant; it does not try to keep users hooked or to please them, it gives information along the lines explored in the interview and stays faithful to the approved corpus." },
        { t: "The avatar", p: "It is the tool through which the story is presented. The value lies in the interview and in the AI configuration, so the avatar can be upgraded as technology improves without redoing the work." },
      ],
    },
    tiers: {
      k: "Solutions",
      t: "Three levels, one tailored proposal.",
      intro: "The levels describe what the service includes. The quote depends on the material to be gathered and preserved, and we build it together with the company after a first meeting.",
      items: [
        { name: "Essential", sub: "The entrepreneur's story on your website", list: ["Interview with the entrepreneur, led by a psychologist", "Corpus approved by the entrepreneur", "Dedicated AI and conversational avatar", "Integration into the company website", "Annual licence and custody"] },
        { name: "Professional", sub: "Website and internal training", list: ["Everything in Essential", "Extended interview with studio filming", "Private environment for training sales staff and new hires", "Company archive material (documents, photos, video)", "Technical module available on request"] },
        { name: "Enterprise", sub: "More voices, every channel", list: ["Everything in Professional", "Several protagonists (partners, successors, key figures)", "Company multimedia archive held in custody by UltraRem", "Technical module for customer support included", "Periodic updates of the story"] },
      ],
      techT: "The technical module",
      techP: "The company provides and keeps up to date data sheets, manuals and support procedures; the avatar uses them to answer and always cites the document the information comes from.",
      techRule: "On any safety matter the avatar makes no diagnosis and immediately refers the customer to the company's support service.",
    },
    rules: {
      k: "Clear rules",
      t: "Licence, rights and data.",
      items: [
        { t: "Licence", p: "The company pays to use the avatar in the agreed channels; the annual fee covers custody of the corpus and maintenance of the service." },
        { t: "Interview rights", p: "As with a journalistic interview, the rights remain with UltraRem on the basis of the entrepreneur's release, while the entrepreneur always keeps the rights to their personal data." },
        { t: "Personal data", p: "We process data under the GDPR, with dedicated notices and consents for the entrepreneur and for anyone talking to the avatar." },
        { t: "Transparency", p: "In line with the European AI Act, anyone talking to the avatar always knows they are dealing with an artificial intelligence." },
      ],
    },
    team: {
      k: "Who is behind it",
      items: ["Interview protocol developed with the University of Padua (Prof. Ines Testoni)", "Network of twenty psychologists coordinated by Dr Michele Galgani", "Technology developed with QBT Sagl, Switzerland", "First journey completed, avatar delivered"],
    },
    offer: {
      t: "Let's talk.",
      p: "A first meeting with no obligation, to understand what material to gather, in which channels to use the avatar and which level best suits your company.",
      cta: "Request a meeting",
      cta2: "Write to us",
    },
  },

  fr: {
    nav: "Entreprises",
    door: {
      privK: "Espace privé",
      privT: "Votre histoire",
      privP: "Racontez votre vie avec un psychologue et laissez-la à qui vous voulez, avec vos propres mots.",
      bizK: "Espace entreprises",
      bizT: "La voix des entrepreneurs",
      bizP: "Le récit de celui qui dirige l'entreprise, dans un avatar qui travaille sur le site, dans la formation et au service client.",
      enter: "Entrer",
    },
    hero: {
      k: "UltraRem pour les entreprises",
      t: "La voix des entrepreneurs, au service de leurs entreprises.",
      lead: "Nous interviewons l'entrepreneur avec un psychologue, nous recueillons son histoire, ses choix et ses valeurs, et nous les rendons accessibles grâce à un avatar qui répond aux clients, aux collaborateurs et aux nouvelles recrues.",
      cta: "Demander un rendez-vous",
      cta2: "Voir les solutions",
    },
    why: {
      k: "Le récit d'entreprise",
      t: "On achète aussi les raisons d'un produit.",
      p: [
        "Un poêle à granulés peut se décrire par sa fiche technique (puissance, consommation, rendement), que le client compare avec celles des concurrents. Ou bien on peut le faire raconter par celui qui l'a conçu : pourquoi ces matériaux, quelles erreurs ont été corrigées, ce qu'il refuse de changer pour le vendre moins cher.",
        "Le second récit est celui qui crée la confiance, et seul peut le faire celui qui a consacré des années au produit (per aspera ad astra, justement). UltraRem le recueille et le met à la disposition de l'entreprise, pour que chacun puisse le demander directement à l'entrepreneur, sur le site ou en interne.",
      ],
    },
    steps: {
      k: "Notre méthode de travail",
      t: "Quatre étapes, de l'entretien à l'avatar.",
      items: [
        { t: "Entretien", p: "Un psychologue du réseau UltraRem, avec un protocole élaboré avec l'Université de Padoue, interroge l'entrepreneur sur l'origine de l'entreprise, les choix décisifs, les valeurs et la façon de travailler. Les rencontres sont aussi filmées." },
        { t: "Corpus", p: "Des entretiens naît le corpus, le récit ordonné de l'entreprise à travers celui qui la dirige. L'entrepreneur le relit, le corrige et l'approuve avant sa publication." },
        { t: "IA dédiée", p: "Nous configurons une intelligence artificielle uniquement sur ce corpus ; elle répond avec ce que l'entrepreneur a dit, suit les thèmes approfondis pendant l'entretien et signale quand un sujet n'a pas été abordé." },
        { t: "Avatar", p: "Le récit prend la voix et le visage de l'entrepreneur dans un avatar avec lequel on dialogue par écrit ou à voix haute, sur le site de l'entreprise ou dans un espace réservé." },
      ],
    },
    uses: {
      k: "À quoi ça sert",
      t: "Trois usages pour un même récit.",
      items: [
        { t: "Site de l'entreprise", p: "À côté de la page « Qui sommes-nous », les visiteurs peuvent demander à l'entrepreneur pourquoi l'entreprise travaille d'une certaine manière et recevoir des réponses cohérentes avec son histoire. C'est du récit d'entreprise, qui trouve sa place dans le budget de communication, avec la vidéo institutionnelle et le catalogue." },
        { t: "Formation", p: "Les commerciaux et les nouvelles recrues apprennent la culture de l'entreprise à la source et peuvent revenir poser des questions chaque fois que nécessaire : comment on choisit les fournisseurs, ce qui distingue le produit, ce que l'entreprise ne fait pas par principe." },
        { t: "Service client", p: "L'avatar oriente le client qui rencontre un problème et lui indique qui appeler. Avec le module technique, il répond aussi sur les caractéristiques des produits, en citant la documentation de l'entreprise." },
      ],
    },
    method: {
      k: "La méthode",
      t: "Pourquoi un psychologue et pourquoi une IA dédiée.",
      items: [
        { t: "Le psychologue", p: "Il fait émerger la mentalité et les valeurs qui ont guidé l'entreprise, souvent des choix de vie avant d'être des choix commerciaux. Un professionnel de l'écoute amène l'entrepreneur au-delà des formules toutes faites des présentations." },
        { t: "L'IA dédiée", p: "Ce n'est pas un assistant générique ; elle ne cherche ni à retenir l'utilisateur ni à lui plaire, elle donne des informations selon les parcours de l'entretien et reste fidèle au corpus approuvé." },
        { t: "L'avatar", p: "C'est l'outil par lequel le récit se présente. La valeur réside dans l'entretien et dans la configuration de l'IA : l'avatar peut donc être mis à jour quand la technologie progresse, sans refaire le travail." },
      ],
    },
    tiers: {
      k: "Les solutions",
      t: "Trois niveaux, une proposition sur mesure.",
      intro: "Les niveaux décrivent ce que comprend le service. Le devis dépend du matériel à recueillir et à conserver, et nous le construisons avec l'entreprise après un premier rendez-vous.",
      items: [
        { name: "Essential", sub: "Le récit de l'entrepreneur sur le site", list: ["Entretien de l'entrepreneur avec le psychologue", "Corpus approuvé par l'entrepreneur", "IA dédiée et avatar conversationnel", "Intégration au site de l'entreprise", "Licence d'utilisation et conservation annuelles"] },
        { name: "Professional", sub: "Site et formation interne", list: ["Tout ce que comprend Essential", "Entretien approfondi avec tournage en studio", "Espace réservé pour la formation des commerciaux et des nouvelles recrues", "Archives de l'entreprise (documents, photos, vidéos)", "Module technique disponible sur demande"] },
        { name: "Enterprise", sub: "Plusieurs voix, tous les canaux", list: ["Tout ce que comprend Professional", "Plusieurs protagonistes (associés, successeurs, figures clés)", "Archive multimédia de l'entreprise conservée par UltraRem", "Module technique pour le service client inclus", "Mises à jour périodiques du récit"] },
      ],
      techT: "Le module technique",
      techP: "L'entreprise fournit et tient à jour fiches techniques, manuels et procédures d'assistance ; l'avatar s'en sert pour répondre et cite toujours le document d'où provient l'information.",
      techRule: "Sur toute question de sécurité, l'avatar ne pose aucun diagnostic et renvoie immédiatement au service d'assistance de l'entreprise.",
    },
    rules: {
      k: "Des règles claires",
      t: "Licence, droits et données.",
      items: [
        { t: "Licence d'utilisation", p: "L'entreprise paie pour utiliser l'avatar sur les canaux convenus ; la redevance annuelle comprend la conservation du corpus et la maintenance du service." },
        { t: "Droits sur l'entretien", p: "Comme pour une interview journalistique, les droits restent à UltraRem sur la base de l'autorisation signée par l'entrepreneur, qui conserve dans tous les cas les droits sur ses données personnelles." },
        { t: "Données personnelles", p: "Nous traitons les données conformément au RGPD, avec des informations et des consentements dédiés pour l'entrepreneur et pour ceux qui dialoguent avec l'avatar." },
        { t: "Transparence", p: "Conformément à l'AI Act européen, celui qui parle avec l'avatar sait toujours qu'il dialogue avec une intelligence artificielle." },
      ],
    },
    team: {
      k: "Qui est derrière",
      items: ["Protocole d'entretien élaboré avec l'Université de Padoue (Pr Ines Testoni)", "Réseau de vingt psychologues coordonné par le Dr Michele Galgani", "Technologie développée avec QBT Sagl, Suisse", "Premier parcours achevé, avatar livré"],
    },
    offer: {
      t: "Parlons-en.",
      p: "Un premier rendez-vous sans engagement, pour comprendre quel matériel recueillir, sur quels canaux utiliser l'avatar et quel niveau convient le mieux à votre entreprise.",
      cta: "Demander un rendez-vous",
      cta2: "Nous écrire",
    },
  },

  de: {
    nav: "Für Unternehmen",
    door: {
      privK: "Privat",
      privT: "Ihre Geschichte",
      privP: "Erzählen Sie Ihr Leben mit einer Psychologin oder einem Psychologen und hinterlassen Sie es, wem Sie möchten, in Ihren eigenen Worten.",
      bizK: "Unternehmen",
      bizT: "Die Stimme der Unternehmer",
      bizP: "Die Geschichte der Person, die das Unternehmen führt, in einem Avatar, der auf der Website, in der Schulung und im Kundenservice arbeitet.",
      enter: "Eintreten",
    },
    hero: {
      k: "UltraRem für Unternehmen",
      t: "Die Stimme der Unternehmer im Dienst ihrer Unternehmen.",
      lead: "Wir interviewen den Unternehmer gemeinsam mit einer Psychologin oder einem Psychologen, halten seine Geschichte, seine Entscheidungen und Werte fest und machen sie über einen Avatar zugänglich, der Kunden, Mitarbeitenden und neuen Kollegen antwortet.",
      cta: "Termin anfragen",
      cta2: "Lösungen ansehen",
    },
    why: {
      k: "Unternehmensgeschichte",
      t: "Menschen kaufen auch die Gründe hinter einem Produkt.",
      p: [
        "Einen Pelletofen kann man mit seinem Datenblatt beschreiben (Leistung, Verbrauch, Wirkungsgrad), das der Kunde mit denen der Konkurrenz vergleicht. Oder man lässt ihn von dem erklären, der ihn entwickelt hat: warum gerade diese Materialien, welche Fehler korrigiert wurden, was er nie ändern würde, nur um ihn billiger zu verkaufen.",
        "Die zweite Erzählung schafft Vertrauen, und nur wer dem Produkt Jahre gewidmet hat, kann sie geben (per aspera ad astra, eben). UltraRem hält sie fest und stellt sie dem Unternehmen zur Verfügung, damit jeder den Unternehmer direkt fragen kann, auf der Website oder im Unternehmen.",
      ],
    },
    steps: {
      k: "So arbeiten wir",
      t: "Vier Schritte, vom Interview zum Avatar.",
      items: [
        { t: "Interview", p: "Eine Psychologin oder ein Psychologe aus dem UltraRem-Netzwerk interviewt den Unternehmer nach einem mit der Universität Padua entwickelten Protokoll: über die Anfänge des Unternehmens, die entscheidenden Weichenstellungen, die Werte und die Arbeitsweise. Die Gespräche werden auch auf Video aufgezeichnet." },
        { t: "Corpus", p: "Aus den Interviews entsteht der Corpus, die geordnete Geschichte des Unternehmens aus Sicht der Person, die es führt. Der Unternehmer liest ihn, korrigiert ihn und gibt ihn frei, bevor er veröffentlicht wird." },
        { t: "Eigene KI", p: "Wir konfigurieren eine künstliche Intelligenz ausschließlich auf diesen Corpus; sie antwortet mit dem, was der Unternehmer gesagt hat, folgt den im Interview vertieften Themen und sagt offen, wenn ein Thema nicht behandelt wurde." },
        { t: "Avatar", p: "Die Geschichte erhält Stimme und Gesicht des Unternehmers in einem Avatar, mit dem man schriftlich oder mündlich spricht, auf der Unternehmenswebsite oder in einem geschützten Bereich." },
      ],
    },
    uses: {
      k: "Wofür es dient",
      t: "Drei Einsatzbereiche für dieselbe Geschichte.",
      items: [
        { t: "Unternehmenswebsite", p: "Neben der Seite „Über uns“ können Besucher den Unternehmer fragen, warum das Unternehmen so arbeitet, wie es arbeitet, und erhalten Antworten, die zu seiner Geschichte passen. Das ist Unternehmenskommunikation und gehört ins Kommunikationsbudget, neben Imagefilm und Katalog." },
        { t: "Schulung", p: "Vertrieb und neue Mitarbeitende lernen die Unternehmenskultur aus erster Hand und können jederzeit erneut fragen: wie Lieferanten ausgewählt werden, was das Produkt auszeichnet, was das Unternehmen aus Prinzip nicht tut." },
        { t: "Kundenservice", p: "Der Avatar orientiert Kunden mit einem Problem und sagt ihnen, wen sie anrufen sollen. Mit dem technischen Modul beantwortet er auch Fragen zu den Produkteigenschaften und zitiert dabei die Unterlagen des Unternehmens." },
      ],
    },
    method: {
      k: "Die Methode",
      t: "Warum Psychologie und warum eine eigene KI.",
      items: [
        { t: "Die Psychologin, der Psychologe", p: "Sie bringen die Haltung und die Werte zum Vorschein, die das Unternehmen geprägt haben und oft Lebensentscheidungen sind, bevor sie geschäftliche werden. Ein Profi im Zuhören führt den Unternehmer über die fertigen Sätze der Firmenpräsentationen hinaus." },
        { t: "Die eigene KI", p: "Sie ist kein allgemeiner Assistent; sie versucht weder, Nutzer festzuhalten, noch ihnen zu gefallen, gibt Auskunft entlang der Themen des Interviews und bleibt dem freigegebenen Corpus treu." },
        { t: "Der Avatar", p: "Er ist das Werkzeug, mit dem sich die Geschichte zeigt. Der Wert liegt im Interview und in der Konfiguration der KI, daher lässt sich der Avatar mit dem technischen Fortschritt erneuern, ohne die Arbeit zu wiederholen." },
      ],
    },
    tiers: {
      k: "Die Lösungen",
      t: "Drei Stufen, ein individuelles Angebot.",
      intro: "Die Stufen beschreiben, was der Service umfasst. Das Angebot hängt vom Material ab, das gesammelt und aufbewahrt werden soll, und wir erstellen es gemeinsam mit dem Unternehmen nach einem ersten Gespräch.",
      items: [
        { name: "Essential", sub: "Die Geschichte des Unternehmers auf der Website", list: ["Interview mit dem Unternehmer, geführt von Psychologin oder Psychologe", "Vom Unternehmer freigegebener Corpus", "Eigene KI und dialogfähiger Avatar", "Einbindung in die Unternehmenswebsite", "Jährliche Nutzungslizenz und Aufbewahrung"] },
        { name: "Professional", sub: "Website und interne Schulung", list: ["Alles aus Essential", "Ausführliches Interview mit Studioaufnahmen", "Geschützter Bereich für die Schulung von Vertrieb und neuen Mitarbeitenden", "Archivmaterial des Unternehmens (Dokumente, Fotos, Videos)", "Technisches Modul auf Anfrage"] },
        { name: "Enterprise", sub: "Mehrere Stimmen, alle Kanäle", list: ["Alles aus Professional", "Mehrere Protagonisten (Gesellschafter, Nachfolger, Schlüsselpersonen)", "Multimedia-Archiv des Unternehmens, verwahrt von UltraRem", "Technisches Modul für den Kundenservice inklusive", "Regelmäßige Aktualisierung der Geschichte"] },
      ],
      techT: "Das technische Modul",
      techP: "Das Unternehmen stellt Datenblätter, Handbücher und Serviceabläufe bereit und hält sie aktuell; der Avatar nutzt sie für seine Antworten und nennt immer das Dokument, aus dem die Information stammt.",
      techRule: "Bei allen Sicherheitsfragen stellt der Avatar keine Diagnose und verweist sofort an den Kundendienst des Unternehmens.",
    },
    rules: {
      k: "Klare Regeln",
      t: "Lizenz, Rechte und Daten.",
      items: [
        { t: "Nutzungslizenz", p: "Das Unternehmen zahlt für die Nutzung des Avatars in den vereinbarten Kanälen; die Jahresgebühr umfasst die Aufbewahrung des Corpus und die Wartung des Dienstes." },
        { t: "Rechte am Interview", p: "Wie bei einem journalistischen Interview bleiben die Rechte auf Grundlage der Einwilligung des Unternehmers bei UltraRem; dem Unternehmer bleiben in jedem Fall die Rechte an seinen personenbezogenen Daten." },
        { t: "Personenbezogene Daten", p: "Wir verarbeiten Daten gemäß DSGVO, mit eigenen Hinweisen und Einwilligungen für den Unternehmer und für alle, die mit dem Avatar sprechen." },
        { t: "Transparenz", p: "Im Einklang mit dem europäischen AI Act weiß jeder, der mit dem Avatar spricht, dass er mit einer künstlichen Intelligenz kommuniziert." },
      ],
    },
    team: {
      k: "Wer dahintersteht",
      items: ["Interviewprotokoll, entwickelt mit der Universität Padua (Prof. Ines Testoni)", "Netzwerk von zwanzig Psychologinnen und Psychologen, koordiniert von Dr. Michele Galgani", "Technologie entwickelt mit QBT Sagl, Schweiz", "Erster Weg abgeschlossen, Avatar übergeben"],
    },
    offer: {
      t: "Sprechen wir darüber.",
      p: "Ein erstes, unverbindliches Gespräch, um zu klären, welches Material gesammelt werden soll, in welchen Kanälen der Avatar eingesetzt wird und welche Stufe am besten zu Ihrem Unternehmen passt.",
      cta: "Termin anfragen",
      cta2: "Schreiben Sie uns",
    },
  },
};
