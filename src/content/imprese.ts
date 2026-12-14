import type { Lang } from "@/lib/i18n";

// Area imprese: testi della pagina /imprese e della fascia in Home, in tutte le lingue del sito.

type Item = { t: string; p: string };

export type ImpreseContent = {
  nav: string;
  door: { bizK: string; bizT: string; bizP: string; enter: string };
  hero: { k: string; t: string; lead: string; cta: string; cta2: string };
  story: { k: string; t: string; p: string[] };
  psy: { k: string; t: string; p: string[] };
  how: { k: string; t: string; items: Item[] };
  uses: { k: string; t: string; items: Item[] };
  self: { k: string; t: string; p: string; cta: string };
  offer: { t: string; p: string; cta: string; cta2: string; credits: string };
};

export const MAIL_IMPRESE = "mailto:contatti@ultrarem.eu?subject=UltraRem%20per%20le%20imprese";

export const imprese: Record<Lang, ImpreseContent> = {
  it: {
    nav: "Per le imprese",
    door: {
      bizK: "Area imprese",
      bizT: "La voce degli imprenditori",
      bizP: "Nessuno vende la tua impresa come te. UltraRem porta la tua voce accanto a chiunque la racconti.",
      enter: "Entra",
    },
    hero: {
      k: "La voce degli imprenditori",
      t: "Nessuno vende la tua impresa come te.",
      lead: "UltraRem porta la tua voce accanto a chiunque la racconti: sul sito, ai commerciali, ai nuovi assunti e ai clienti, anche quando tu non sei nella stanza.",
      cta: "Richiedi un incontro",
      cta2: "Come funziona",
    },
    story: {
      k: "La storia",
      t: "Il cliente compra una storia, oltre a un prodotto.",
      p: [
        "Un piatto si mangia prima con gli occhi che con la bocca; allo stesso modo un prodotto si sceglie anche per la storia che si porta dietro. L'impresa italiana vive di qualità e di fiducia; le informazioni sul prodotto sono ovunque (schede tecniche, cataloghi, confronti in rete), mentre la fiducia la costruisce il racconto di chi quel prodotto lo ha voluto, pensato e difeso.",
        "Una stufa a pellet si può confrontare riga per riga con quelle dei concorrenti, finché a decidere resta il prezzo. Perché siano stati scelti quei materiali, quali errori siano stati corretti e che cosa l'azienda non cambierebbe mai per venderla a meno, invece, può raccontarlo soltanto chi a quella stufa ha dedicato anni di lavoro (per aspera ad astra, appunto).",
        "Di storie confezionate, scritte da un'agenzia dopo mezz'ora di incontro, il mercato è pieno e il cliente ha imparato a diffidarne. Per questo ogni imprenditore si sente dire la stessa cosa: «se lo vendi tu è un'altra storia». Chi ha costruito l'azienda ne porta il cuore e il cliente lo sente, anche quando non saprebbe spiegarselo; l'imprenditore però non può essere dappertutto. UltraRem lo mette accanto a chiunque venda per lui.",
      ],
    },
    psy: {
      k: "Perché uno psicologo",
      t: "La storia che conta sta sotto quella ufficiale.",
      p: [
        "La storia che un imprenditore sa raccontare di sé è quasi sempre quella ufficiale, ripetuta mille volte a banche, clienti e giornalisti e col tempo diventata liscia come un sasso di fiume. È vera, ma somiglia a quella di tutti.",
        "La fiducia nasce da ciò che sta sotto: il primo tentativo andato male, il cliente perso per non abbassare la qualità, la scelta fatta quando non conveniva. Per arrivarci serve qualcuno che sappia ascoltare senza avere un prodotto da confezionare. Il giornalista cerca la notizia e il copywriter lo slogan; lo psicologo cerca la persona ed è l'unico davanti al quale l'imprenditore abbassa la guardia.",
        "È sempre con lo psicologo che l'imprenditore decide che cosa resta tra le mura dell'azienda e che cosa può parlare al cliente.",
      ],
    },
    how: {
      k: "Come funziona",
      t: "Dall'intervista alla voce che risponde.",
      items: [
        { t: "L'intervista", p: "Una serie di incontri con uno psicologo della rete UltraRem, registrati anche in video, sulle scelte, sui valori e sul modo di lavorare." },
        { t: "Il racconto approvato", p: "Dalle interviste nasce il racconto dell'impresa, che l'imprenditore rilegge, corregge e approva." },
        { t: "Un'IA che non inventa", p: "È configurata soltanto su quel racconto. Risponde con le parole dell'imprenditore e, quando una cosa non è stata detta, lo dichiara invece di riempire il vuoto, perché una frase inventata a nome dell'impresa peserebbe quanto una vera." },
        { t: "La voce e il volto", p: "Un avatar con cui si dialoga per iscritto o a voce. La tecnologia si aggiorna nel tempo; il racconto resta all'impresa." },
      ],
    },
    uses: {
      k: "Dove lavora",
      t: "Ovunque qualcuno parli della tua impresa.",
      items: [
        { t: "Accanto ai commerciali", p: "In fiera, in showroom o durante una trattativa il commerciale ha con sé la voce dell'imprenditore e il cliente può chiedere direttamente a lui perché le cose si fanno così." },
        { t: "Sul sito", p: "Accanto alla pagina «Chi siamo» i visitatori incontrano chi ha costruito l'azienda e possono fargli domande. È racconto d'impresa e trova posto nel budget di comunicazione." },
        { t: "Nella formazione", p: "I nuovi assunti imparano la cultura dell'azienda dalla fonte e possono tornare a chiedere ogni volta che serva." },
        { t: "Nell'assistenza", p: "L'avatar indica al cliente chi chiamare e, con il modulo tecnico, risponde anche sui prodotti citando la documentazione aziendale; sui temi di sicurezza rimanda subito all'assistenza." },
      ],
    },
    self: {
      k: "Lo usiamo anche noi",
      t: "Il primo imprenditore a usarlo è stato chi l'ha ideato.",
      p: "Anche ad Alberto Augusti, che ha ideato UltraRem, capita di sentirsi dire che se a venderla è lui è un'altra cosa. Per questo sul nostro sito è il suo avatar a spiegare che cos'è UltraRem a chi arriva: provalo e fagli le domande che faresti a lui.",
      cta: "Parla con l'avatar",
    },
    offer: {
      t: "Una proposta su misura.",
      p: "Ogni impresa ha la sua storia; per questo la proposta si costruisce dopo un primo incontro senza impegno in base a tre cose: quante voci raccontare (l'imprenditore, un socio, chi raccoglie il testimone), dove deve lavorare il racconto e quanto materiale c'è da custodire.",
      cta: "Richiedi un incontro",
      cta2: "Scrivici",
      credits: "Protocollo d'intervista sviluppato con l'Università di Padova · Tecnologia QBT Sagl, Svizzera",
    },
  },

  en: {
    nav: "For business",
    door: {
      bizK: "Business",
      bizT: "The voice of entrepreneurs",
      bizP: "Nobody sells your company like you do. UltraRem puts your voice beside anyone who talks about it.",
      enter: "Enter",
    },
    hero: {
      k: "The voice of entrepreneurs",
      t: "Nobody sells your company like you do.",
      lead: "UltraRem puts your voice beside anyone who talks about your company: on the website, with your sales team, with new hires and with customers, even when you are not in the room.",
      cta: "Request a meeting",
      cta2: "How it works",
    },
    story: {
      k: "The story",
      t: "Customers buy a story, not just a product.",
      p: [
        "We eat with our eyes before our mouths, and we choose a product for the story it carries too. Italian business lives on quality and trust; product information is everywhere (data sheets, catalogues, online comparisons), while trust is built by the account of whoever wanted, designed and defended that product.",
        "A pellet stove can be compared line by line with its competitors until price decides. Why those materials were chosen, which mistakes were corrected and what the company would never change just to sell it cheaper can only be told by someone who has devoted years to that stove (per aspera ad astra, as it were).",
        "The market is full of packaged stories written by an agency after a half-hour meeting, and customers have learned to distrust them. That is why every entrepreneur hears the same thing: \"when you sell it, it's a different story\". Whoever built the company carries its heart and customers feel it, even when they couldn't explain why; but the entrepreneur cannot be everywhere. UltraRem puts them beside anyone who sells for them.",
      ],
    },
    psy: {
      k: "Why a psychologist",
      t: "The story that matters lies beneath the official one.",
      p: [
        "The story an entrepreneur can tell about themselves is almost always the official one, repeated a thousand times to banks, customers and journalists until it has become as smooth as a river stone. It is true, but it sounds like everyone else's.",
        "Trust comes from what lies beneath: the first attempt that failed, the customer lost rather than lowering quality, the choice made when it did not pay. Getting there takes someone who can listen without a product to package. The journalist looks for the news and the copywriter for the slogan; the psychologist looks for the person, and is the only one in front of whom the entrepreneur lowers their guard.",
        "It is always with the psychologist that the entrepreneur decides what stays within the company walls and what can speak to customers.",
      ],
    },
    how: {
      k: "How it works",
      t: "From the interview to a voice that answers.",
      items: [
        { t: "The interview", p: "A series of meetings with a psychologist from the UltraRem network, also recorded on video, about choices, values and ways of working." },
        { t: "The approved account", p: "The interviews become the company's account, which the entrepreneur reads, corrects and approves." },
        { t: "An AI that doesn't invent", p: "It is configured on that account alone. It answers in the entrepreneur's words and, when something was not said, says so instead of filling the gap, because an invented sentence spoken on the company's behalf would weigh as much as a true one." },
        { t: "Voice and face", p: "An avatar you can talk to in writing or by voice. The technology is updated over time; the story stays with the company." },
      ],
    },
    uses: {
      k: "Where it works",
      t: "Wherever someone talks about your company.",
      items: [
        { t: "Beside your sales team", p: "At a trade fair, in the showroom or during a negotiation, the salesperson has the entrepreneur's voice at hand, and customers can ask them directly why things are done this way." },
        { t: "On the website", p: "Next to the \"About us\" page, visitors meet the person who built the company and can ask them questions. It is corporate storytelling and belongs in the communication budget." },
        { t: "In training", p: "New hires learn the company culture from the source and can come back with questions whenever they need." },
        { t: "In customer support", p: "The avatar tells customers whom to call and, with the technical module, also answers questions about products citing company documentation; on safety matters it refers them straight to support." },
      ],
    },
    self: {
      k: "We use it ourselves",
      t: "The first entrepreneur to use it was the one who conceived it.",
      p: "Alberto Augusti, who conceived UltraRem, also hears that when he sells it himself it is a different thing. That is why on our website it is his avatar that explains what UltraRem is: try it and ask the questions you would ask him.",
      cta: "Talk to the avatar",
    },
    offer: {
      t: "A tailored proposal.",
      p: "Every company has its own story, and the proposal is built after a first, no-obligation meeting, based on three things: how many voices to tell (the entrepreneur, a partner, a successor), where the story needs to work and how much material there is to preserve.",
      cta: "Request a meeting",
      cta2: "Write to us",
      credits: "Interview protocol developed with the University of Padua · Technology by QBT Sagl, Switzerland",
    },
  },

  fr: {
    nav: "Entreprises",
    door: {
      bizK: "Espace entreprises",
      bizT: "La voix des entrepreneurs",
      bizP: "Personne ne vend votre entreprise comme vous. UltraRem met votre voix aux côtés de tous ceux qui la racontent.",
      enter: "Entrer",
    },
    hero: {
      k: "La voix des entrepreneurs",
      t: "Personne ne vend votre entreprise comme vous.",
      lead: "UltraRem met votre voix aux côtés de tous ceux qui racontent votre entreprise : sur le site, auprès des commerciaux, des nouvelles recrues et des clients, même quand vous n'êtes pas dans la pièce.",
      cta: "Demander un rendez-vous",
      cta2: "Comment ça marche",
    },
    story: {
      k: "L'histoire",
      t: "Le client achète une histoire, pas seulement un produit.",
      p: [
        "Un plat se mange d'abord avec les yeux, et un produit se choisit aussi pour l'histoire qu'il porte. L'entreprise italienne vit de qualité et de confiance ; les informations sur le produit sont partout (fiches techniques, catalogues, comparateurs en ligne), tandis que la confiance naît du récit de celui qui a voulu, conçu et défendu ce produit.",
        "Un poêle à granulés peut être comparé ligne par ligne à ceux des concurrents, jusqu'à ce que le prix décide. Pourquoi ces matériaux, quelles erreurs ont été corrigées et ce que l'entreprise ne changerait jamais pour le vendre moins cher, seul peut le raconter celui qui a consacré des années à ce poêle (per aspera ad astra, justement).",
        "Le marché est plein d'histoires préfabriquées, écrites par une agence après une demi-heure de rendez-vous, et les clients ont appris à s'en méfier. C'est pourquoi chaque entrepreneur s'entend dire la même chose : « quand c'est toi qui le vends, c'est autre chose ». Celui qui a bâti l'entreprise en porte le cœur et le client le sent, même sans savoir l'expliquer ; mais l'entrepreneur ne peut pas être partout. UltraRem le place aux côtés de tous ceux qui vendent pour lui.",
      ],
    },
    psy: {
      k: "Pourquoi un psychologue",
      t: "L'histoire qui compte est sous l'histoire officielle.",
      p: [
        "L'histoire qu'un entrepreneur sait raconter de lui-même est presque toujours l'histoire officielle, répétée mille fois aux banques, aux clients et aux journalistes, devenue avec le temps lisse comme un galet. Elle est vraie, mais elle ressemble à celle de tous.",
        "La confiance naît de ce qui est dessous : la première tentative ratée, le client perdu pour ne pas baisser la qualité, le choix fait quand il n'était pas rentable. Pour y arriver, il faut quelqu'un qui sache écouter sans avoir de produit à emballer. Le journaliste cherche l'information et le rédacteur le slogan ; le psychologue cherche la personne, et c'est le seul devant qui l'entrepreneur baisse la garde.",
        "C'est toujours avec le psychologue que l'entrepreneur décide de ce qui reste entre les murs de l'entreprise et de ce qui peut parler au client.",
      ],
    },
    how: {
      k: "Comment ça marche",
      t: "De l'entretien à une voix qui répond.",
      items: [
        { t: "L'entretien", p: "Une série de rencontres avec un psychologue du réseau UltraRem, également filmées, sur les choix, les valeurs et la façon de travailler." },
        { t: "Le récit approuvé", p: "Des entretiens naît le récit de l'entreprise, que l'entrepreneur relit, corrige et approuve." },
        { t: "Une IA qui n'invente pas", p: "Elle est configurée uniquement sur ce récit. Elle répond avec les mots de l'entrepreneur et, quand une chose n'a pas été dite, elle le signale au lieu de combler le vide, car une phrase inventée au nom de l'entreprise pèserait autant qu'une vraie." },
        { t: "La voix et le visage", p: "Un avatar avec lequel on dialogue par écrit ou à voix haute. La technologie évolue ; le récit reste à l'entreprise." },
      ],
    },
    uses: {
      k: "Où il travaille",
      t: "Partout où l'on parle de votre entreprise.",
      items: [
        { t: "Aux côtés des commerciaux", p: "Sur un salon, en showroom ou pendant une négociation, le commercial a avec lui la voix de l'entrepreneur, et le client peut lui demander directement pourquoi les choses se font ainsi." },
        { t: "Sur le site", p: "À côté de la page « Qui sommes-nous », les visiteurs rencontrent celui qui a bâti l'entreprise et peuvent lui poser des questions. C'est du récit d'entreprise, qui trouve sa place dans le budget de communication." },
        { t: "Dans la formation", p: "Les nouvelles recrues apprennent la culture de l'entreprise à la source et peuvent revenir poser des questions chaque fois que nécessaire." },
        { t: "Au service client", p: "L'avatar indique au client qui appeler et, avec le module technique, répond aussi sur les produits en citant la documentation de l'entreprise ; sur les questions de sécurité, il renvoie immédiatement au service d'assistance." },
      ],
    },
    self: {
      k: "Nous l'utilisons aussi",
      t: "Le premier entrepreneur à l'utiliser est celui qui l'a imaginé.",
      p: "Alberto Augusti, qui a imaginé UltraRem, s'entend lui aussi dire que lorsqu'il la vend lui-même, c'est autre chose. C'est pourquoi, sur notre site, c'est son avatar qui explique ce qu'est UltraRem : essayez-le et posez-lui les questions que vous lui poseriez.",
      cta: "Parler avec l'avatar",
    },
    offer: {
      t: "Une proposition sur mesure.",
      p: "Chaque entreprise a son histoire, et la proposition se construit après un premier rendez-vous sans engagement, selon trois choses : combien de voix raconter (l'entrepreneur, un associé, celui qui reprend le flambeau), où le récit doit travailler et combien de matériel il faut conserver.",
      cta: "Demander un rendez-vous",
      cta2: "Nous écrire",
      credits: "Protocole d'entretien élaboré avec l'Université de Padoue · Technologie QBT Sagl, Suisse",
    },
  },

  de: {
    nav: "Für Unternehmen",
    door: {
      bizK: "Unternehmen",
      bizT: "Die Stimme der Unternehmer",
      bizP: "Niemand verkauft Ihr Unternehmen so wie Sie. UltraRem stellt Ihre Stimme jedem zur Seite, der davon erzählt.",
      enter: "Eintreten",
    },
    hero: {
      k: "Die Stimme der Unternehmer",
      t: "Niemand verkauft Ihr Unternehmen so wie Sie.",
      lead: "UltraRem stellt Ihre Stimme jedem zur Seite, der von Ihrem Unternehmen erzählt: auf der Website, im Vertrieb, bei neuen Mitarbeitenden und bei Kunden, auch wenn Sie nicht im Raum sind.",
      cta: "Termin anfragen",
      cta2: "So funktioniert es",
    },
    story: {
      k: "Die Geschichte",
      t: "Kunden kaufen eine Geschichte, nicht nur ein Produkt.",
      p: [
        "Das Auge isst mit, und ein Produkt wählt man auch wegen der Geschichte, die es mitbringt. Das italienische Unternehmertum lebt von Qualität und Vertrauen; Produktinformationen gibt es überall (Datenblätter, Kataloge, Vergleiche im Netz), Vertrauen aber entsteht durch die Erzählung dessen, der dieses Produkt gewollt, entwickelt und verteidigt hat.",
        "Einen Pelletofen kann man Zeile für Zeile mit der Konkurrenz vergleichen, bis der Preis entscheidet. Warum gerade diese Materialien, welche Fehler korrigiert wurden und was das Unternehmen nie ändern würde, nur um ihn billiger zu verkaufen, kann nur erzählen, wer diesem Ofen Jahre gewidmet hat (per aspera ad astra, eben).",
        "Der Markt ist voller fertig verpackter Geschichten, die eine Agentur nach einer halben Stunde Gespräch geschrieben hat, und Kunden haben gelernt, ihnen zu misstrauen. Deshalb hört jeder Unternehmer denselben Satz: „Wenn du es verkaufst, ist es etwas anderes.“ Wer das Unternehmen aufgebaut hat, trägt sein Herz in sich, und der Kunde spürt es, auch wenn er es nicht erklären könnte; doch der Unternehmer kann nicht überall sein. UltraRem stellt ihn jedem zur Seite, der für ihn verkauft.",
      ],
    },
    psy: {
      k: "Warum Psychologie",
      t: "Die Geschichte, die zählt, liegt unter der offiziellen.",
      p: [
        "Die Geschichte, die ein Unternehmer über sich erzählen kann, ist fast immer die offizielle, tausendmal wiederholt vor Banken, Kunden und Journalisten und mit der Zeit glatt geworden wie ein Flusskiesel. Sie ist wahr, aber sie klingt wie die aller anderen.",
        "Vertrauen entsteht aus dem, was darunter liegt: der erste gescheiterte Versuch, der Kunde, den man verlor, statt die Qualität zu senken, die Entscheidung, die sich nicht lohnte. Dorthin gelangt nur, wer zuhören kann, ohne ein Produkt verpacken zu müssen. Der Journalist sucht die Nachricht und der Texter den Slogan; die Psychologin oder der Psychologe sucht den Menschen, und nur vor ihnen lässt der Unternehmer die Deckung fallen.",
        "Gemeinsam mit der Psychologin oder dem Psychologen entscheidet der Unternehmer auch, was im Unternehmen bleibt und was zum Kunden sprechen darf.",
      ],
    },
    how: {
      k: "So funktioniert es",
      t: "Vom Interview zur Stimme, die antwortet.",
      items: [
        { t: "Das Interview", p: "Eine Reihe von Gesprächen mit einer Psychologin oder einem Psychologen aus dem UltraRem-Netzwerk, auch auf Video aufgezeichnet, über Entscheidungen, Werte und Arbeitsweise." },
        { t: "Die freigegebene Erzählung", p: "Aus den Interviews entsteht die Erzählung des Unternehmens, die der Unternehmer liest, korrigiert und freigibt." },
        { t: "Eine KI, die nichts erfindet", p: "Sie ist ausschließlich auf diese Erzählung konfiguriert. Sie antwortet mit den Worten des Unternehmers und sagt offen, wenn etwas nicht erzählt wurde, statt die Lücke zu füllen, denn ein im Namen des Unternehmens erfundener Satz wöge so schwer wie ein wahrer." },
        { t: "Stimme und Gesicht", p: "Ein Avatar, mit dem man schriftlich oder mündlich spricht. Die Technik wird mit der Zeit erneuert; die Erzählung bleibt beim Unternehmen." },
      ],
    },
    uses: {
      k: "Wo es wirkt",
      t: "Überall, wo jemand von Ihrem Unternehmen spricht.",
      items: [
        { t: "Neben dem Vertrieb", p: "Auf der Messe, im Showroom oder in einer Verhandlung hat der Verkäufer die Stimme des Unternehmers dabei, und der Kunde kann ihn direkt fragen, warum die Dinge so gemacht werden." },
        { t: "Auf der Website", p: "Neben der Seite „Über uns“ begegnen Besucher dem Menschen, der das Unternehmen aufgebaut hat, und können ihm Fragen stellen. Das ist Unternehmenserzählung und gehört ins Kommunikationsbudget." },
        { t: "In der Schulung", p: "Neue Mitarbeitende lernen die Unternehmenskultur aus erster Hand und können jederzeit erneut fragen." },
        { t: "Im Kundenservice", p: "Der Avatar sagt dem Kunden, wen er anrufen soll, und beantwortet mit dem technischen Modul auch Fragen zu den Produkten, mit Verweis auf die Unterlagen des Unternehmens; bei Sicherheitsfragen verweist er sofort an den Kundendienst." },
      ],
    },
    self: {
      k: "Wir nutzen es selbst",
      t: "Der erste Unternehmer, der es nutzte, war sein Erfinder.",
      p: "Auch Alberto Augusti, der UltraRem erdacht hat, hört oft, dass es etwas anderes ist, wenn er es selbst verkauft. Deshalb erklärt auf unserer Website sein Avatar, was UltraRem ist: Probieren Sie es aus und stellen Sie ihm die Fragen, die Sie ihm stellen würden.",
      cta: "Mit dem Avatar sprechen",
    },
    offer: {
      t: "Ein individuelles Angebot.",
      p: "Jedes Unternehmen hat seine eigene Geschichte, und das Angebot entsteht nach einem ersten, unverbindlichen Gespräch auf Grundlage von drei Dingen: wie viele Stimmen erzählt werden (der Unternehmer, ein Gesellschafter, ein Nachfolger), wo die Erzählung wirken soll und wie viel Material aufzubewahren ist.",
      cta: "Termin anfragen",
      cta2: "Schreiben Sie uns",
      credits: "Interviewprotokoll entwickelt mit der Universität Padua · Technologie von QBT Sagl, Schweiz",
    },
  },
};
