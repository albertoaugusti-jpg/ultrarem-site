import type { Lang } from "@/lib/i18n";

// Area imprese: testi della pagina /imprese e della fascia in Home, in tutte le lingue del sito.

type Item = { t: string; p: string };

export type ImpreseContent = {
  nav: string;
  door: { bizK: string; bizT: string; bizP: string; enter: string };
  hero: { k: string; t: string; lead: string; cta: string; cta2: string };
  soul: { k: string; t: string; p: string[] };
  me: { k: string; t: string; p: string; sign: string; cta: string };
  psy: { k: string; t: string; p: string[] };
  success: { k: string; t: string; p: string };
  scale: { k: string; t: string; p: string; items: Item[] };
  how: { k: string; t: string; items: Item[] };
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
    soul: {
      k: "L'anima di ciò che fai",
      t: "Tutti ti vendono la tecnologia. Nessuno cerca l'anima di quello che fai.",
      p: [
        "La tecnologia ce l'abbiamo anche noi (e prima o poi l'avranno tutti). Quello che nessuno ti offre è il senso che ti guida, le ragioni che trasformano un'idea in un oggetto: una pulsione che ogni imprenditore ha dentro di sé e che raramente trova le parole per uscire. Noi la facciamo emergere.",
        "Conta, perché il cliente compra una storia oltre a un prodotto. Un piatto si mangia prima con gli occhi che con la bocca; l'impresa italiana vive di qualità e di fiducia, che nasce dal racconto di chi quel prodotto lo ha voluto, pensato e difeso.",
        "Una stufa a pellet si confronta riga per riga con quelle dei concorrenti, finché a decidere resta il prezzo; perché siano stati scelti quei materiali e che cosa l'azienda non cambierebbe mai per venderla a meno, invece, può raccontarlo soltanto chi a quella stufa ha dedicato anni di lavoro (per aspera ad astra, appunto).",
      ],
    },
    me: {
      k: "L'ho visto su di me",
      t: "Quando racconto UltraRem io, il prodotto cambia.",
      p: "Me lo sento dire spesso: «se lo vendi tu è un conto, perché lo conosci a menadito e ne hai il cuore; se lo vende un altro non è la stessa cosa». Hanno ragione ed è lo stesso per ogni imprenditore, che quasi sempre è il miglior commerciale della propria azienda. Per questo sul nostro sito sono io a presentare UltraRem, attraverso il mio avatar: chi arriva può farmi le domande che mi farebbe di persona, anche quando sono altrove.",
      sign: "Alberto Augusti, ideatore di UltraRem",
      cta: "Parla con il mio avatar",
    },
    psy: {
      k: "Perché uno psicologo",
      t: "Un prodotto somiglia a chi lo ha fatto.",
      p: [
        "La storia che un imprenditore sa raccontare di sé è quasi sempre quella ufficiale, ripetuta mille volte a banche, clienti e giornalisti e col tempo diventata liscia come un sasso di fiume. È vera, ma somiglia a quella di tutti.",
        "Lo psicologo non cerca un personaggio da vendere; cerca la persona di cui il prodotto è il riflesso, con la sua cura, la sua ostinazione, i suoi gusti e le scelte fatte quando non convenivano. Quando chi parla e ciò che si vende sono coerenti, il cliente lo sente ed è lì che nasce la fiducia.",
        "Il giornalista cerca la notizia e il copywriter lo slogan; lo psicologo cerca la persona ed è l'unico davanti al quale l'imprenditore abbassa la guardia. Con lui decide anche che cosa resta tra le mura dell'azienda e che cosa può parlare al cliente.",
      ],
    },
    success: {
      k: "Una celebrazione",
      t: "Raccontare come ci si è arrivati è celebrare un successo.",
      p: "Ogni impresa che dura è un successo, costruito tra dubbi, cadute e ripartenze. Raccontato da un'agenzia rischia di sembrare autocelebrazione; raccontato dalla voce di chi l'ha costruito, con le sue parole, diventa un esempio che cambia (e non di poco) il modo in cui clienti, collaboratori e nuovi assunti guardano l'azienda.",
    },
    scale: {
      k: "Scalabile per natura",
      t: "Ti racconti una volta, la tua voce risponde ovunque.",
      p: "L'imprenditore si racconta una volta sola; la sua voce risponde nello stesso momento al cliente sul sito, al commerciale in fiera e al nuovo assunto in formazione, sempre coerente e senza stancarsi. Cresce con l'azienda, perché nel tempo si possono aggiungere voci, materiali e canali.",
      items: [
        { t: "Accanto ai commerciali", p: "In fiera, in showroom o durante una trattativa il commerciale ha con sé la voce dell'imprenditore e il cliente può chiedere direttamente a lui perché le cose si fanno così." },
        { t: "Sul sito", p: "Accanto alla pagina «Chi siamo» i visitatori incontrano chi ha costruito l'azienda e possono fargli domande. È racconto d'impresa e trova posto nel budget di comunicazione." },
        { t: "Nella formazione", p: "I nuovi assunti imparano la cultura dell'azienda dalla fonte e possono tornare a chiedere ogni volta che serva." },
        { t: "Nell'assistenza", p: "L'avatar indica al cliente chi chiamare e, con il modulo tecnico, risponde anche sui prodotti citando la documentazione aziendale; sui temi di sicurezza rimanda subito all'assistenza." },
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
    soul: {
      k: "The soul of what you do",
      t: "Everyone sells you technology. Nobody looks for the soul of what you do.",
      p: [
        "We have the technology too (and sooner or later everyone will). What nobody offers you is the sense that guides you, the reasons that turn an idea into an object: a drive every entrepreneur carries inside and that rarely finds the words to come out. We bring it out.",
        "It matters, because customers buy a story as well as a product. We eat with our eyes before our mouths, and Italian business lives on quality and trust, which is born from the account of whoever wanted, designed and defended that product.",
        "A pellet stove can be compared line by line with its competitors until price decides; why those materials were chosen and what the company would never change just to sell it cheaper can only be told by someone who has devoted years to that stove (per aspera ad astra, as it were).",
      ],
    },
    me: {
      k: "I've seen it myself",
      t: "When I tell the UltraRem story myself, the product changes.",
      p: "I hear it often: \"when you sell it, it's one thing, because you know it inside out and you have its heart; when someone else sells it, it's not the same\". They are right, and the same is true of every entrepreneur, who is almost always the best salesperson in their own company. That is why on our website I present UltraRem myself, through my avatar: anyone who arrives can ask me what they would ask me in person, even when I am elsewhere.",
      sign: "Alberto Augusti, creator of UltraRem",
      cta: "Talk to my avatar",
    },
    psy: {
      k: "Why a psychologist",
      t: "A product resembles the person who made it.",
      p: [
        "The story an entrepreneur can tell about themselves is almost always the official one, repeated a thousand times to banks, customers and journalists until it has become as smooth as a river stone. It is true, but it sounds like everyone else's.",
        "The psychologist is not looking for a character to sell; they look for the person the product reflects, with their care, their stubbornness, their tastes and the choices made when they did not pay. When the one speaking and what is being sold are consistent, customers feel it, and that is where trust is born.",
        "The journalist looks for the news and the copywriter for the slogan; the psychologist looks for the person, and is the only one in front of whom the entrepreneur lowers their guard. Together they also decide what stays within the company walls and what can speak to customers.",
      ],
    },
    success: {
      k: "A celebration",
      t: "Telling how you got here is celebrating a success.",
      p: "Every company that lasts is a success, built through doubts, falls and fresh starts. Told by an agency, it risks sounding like self-praise; told in the voice of the person who built it, in their own words, it becomes an example that changes (and not by a little) the way customers, staff and new hires look at the company.",
    },
    scale: {
      k: "Scalable by nature",
      t: "Tell your story once, and your voice answers everywhere.",
      p: "The entrepreneur tells their story just once; their voice answers at the same moment the customer on the website, the salesperson at a trade fair and the new hire in training, always consistent and never tired. It grows with the company, because voices, materials and channels can be added over time.",
      items: [
        { t: "Beside your sales team", p: "At a trade fair, in the showroom or during a negotiation, the salesperson has the entrepreneur's voice at hand and customers can ask them directly why things are done this way." },
        { t: "On the website", p: "Next to the \"About us\" page, visitors meet the person who built the company and can ask them questions. It is corporate storytelling and belongs in the communication budget." },
        { t: "In training", p: "New hires learn the company culture from the source and can come back with questions whenever they need." },
        { t: "In customer support", p: "The avatar tells customers whom to call and, with the technical module, also answers questions about products citing company documentation; on safety matters it refers them straight to support." },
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
    offer: {
      t: "A tailored proposal.",
      p: "Every company has its own story; that is why the proposal is built after a first, no-obligation meeting, based on three things: how many voices to tell (the entrepreneur, a partner, a successor), where the story needs to work and how much material there is to preserve.",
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
    soul: {
      k: "L'âme de ce que vous faites",
      t: "Tout le monde vous vend de la technologie. Personne ne cherche l'âme de ce que vous faites.",
      p: [
        "La technologie, nous l'avons aussi (et tôt ou tard tout le monde l'aura). Ce que personne ne vous offre, c'est le sens qui vous guide, les raisons qui transforment une idée en objet : une pulsion que chaque entrepreneur porte en lui et qui trouve rarement les mots pour sortir. Nous la faisons émerger.",
        "C'est important, car le client achète une histoire autant qu'un produit. Un plat se mange d'abord avec les yeux, et l'entreprise italienne vit de qualité et de confiance, une confiance qui naît du récit de celui qui a voulu, conçu et défendu ce produit.",
        "Un poêle à granulés se compare ligne par ligne à ceux des concurrents, jusqu'à ce que le prix décide ; pourquoi ces matériaux et ce que l'entreprise ne changerait jamais pour le vendre moins cher, seul peut le raconter celui qui a consacré des années à ce poêle (per aspera ad astra, justement).",
      ],
    },
    me: {
      k: "Je l'ai vécu",
      t: "Quand c'est moi qui raconte UltraRem, le produit change.",
      p: "On me le dit souvent : « quand c'est toi qui le vends, c'est une chose, parce que tu le connais par cœur et que tu en as l'âme ; quand c'est un autre, ce n'est pas pareil ». C'est vrai, et c'est vrai pour chaque entrepreneur, qui est presque toujours le meilleur commercial de sa propre entreprise. C'est pourquoi, sur notre site, c'est moi qui présente UltraRem à travers mon avatar : chacun peut me poser les questions qu'il me poserait en personne, même quand je suis ailleurs.",
      sign: "Alberto Augusti, créateur d'UltraRem",
      cta: "Parler avec mon avatar",
    },
    psy: {
      k: "Pourquoi un psychologue",
      t: "Un produit ressemble à celui qui l'a fait.",
      p: [
        "L'histoire qu'un entrepreneur sait raconter de lui-même est presque toujours l'histoire officielle, répétée mille fois aux banques, aux clients et aux journalistes, devenue avec le temps lisse comme un galet. Elle est vraie, mais elle ressemble à celle de tous.",
        "Le psychologue ne cherche pas un personnage à vendre ; il cherche la personne dont le produit est le reflet, avec son soin, son obstination, ses goûts et les choix faits quand ils n'étaient pas rentables. Quand celui qui parle et ce qui se vend sont cohérents, le client le sent, et c'est là que naît la confiance.",
        "Le journaliste cherche l'information et le rédacteur le slogan ; le psychologue cherche la personne, et c'est le seul devant qui l'entrepreneur baisse la garde. Avec lui, il décide aussi de ce qui reste entre les murs de l'entreprise et de ce qui peut parler au client.",
      ],
    },
    success: {
      k: "Une célébration",
      t: "Raconter comment on y est arrivé, c'est célébrer un succès.",
      p: "Chaque entreprise qui dure est un succès, construit entre doutes, chutes et nouveaux départs. Raconté par une agence, il risque de sembler de l'autocélébration ; raconté par la voix de celui qui l'a bâti, avec ses mots, il devient un exemple qui change (et pas qu'un peu) la façon dont clients, collaborateurs et nouvelles recrues regardent l'entreprise.",
    },
    scale: {
      k: "Évolutif par nature",
      t: "Vous vous racontez une fois, votre voix répond partout.",
      p: "L'entrepreneur se raconte une seule fois ; sa voix répond au même moment au client sur le site, au commercial sur un salon et à la nouvelle recrue en formation, toujours cohérente et sans se lasser. Elle grandit avec l'entreprise, car on peut ajouter avec le temps des voix, des documents et des canaux.",
      items: [
        { t: "Aux côtés des commerciaux", p: "Sur un salon, en showroom ou pendant une négociation, le commercial a avec lui la voix de l'entrepreneur et le client peut lui demander directement pourquoi les choses se font ainsi." },
        { t: "Sur le site", p: "À côté de la page « Qui sommes-nous », les visiteurs rencontrent celui qui a bâti l'entreprise et peuvent lui poser des questions. C'est du récit d'entreprise, qui trouve sa place dans le budget de communication." },
        { t: "Dans la formation", p: "Les nouvelles recrues apprennent la culture de l'entreprise à la source et peuvent revenir poser des questions chaque fois que nécessaire." },
        { t: "Au service client", p: "L'avatar indique au client qui appeler et, avec le module technique, répond aussi sur les produits en citant la documentation de l'entreprise ; sur les questions de sécurité, il renvoie immédiatement au service d'assistance." },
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
    offer: {
      t: "Une proposition sur mesure.",
      p: "Chaque entreprise a son histoire ; c'est pourquoi la proposition se construit après un premier rendez-vous sans engagement, selon trois choses : combien de voix raconter (l'entrepreneur, un associé, celui qui reprend le flambeau), où le récit doit travailler et combien de matériel il faut conserver.",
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
    soul: {
      k: "Die Seele dessen, was Sie tun",
      t: "Alle verkaufen Ihnen Technologie. Niemand sucht die Seele dessen, was Sie tun.",
      p: [
        "Die Technologie haben auch wir (und früher oder später werden alle sie haben). Was Ihnen niemand bietet, ist der Sinn, der Sie leitet, die Gründe, die eine Idee in ein Produkt verwandeln: ein Antrieb, den jeder Unternehmer in sich trägt und der selten die Worte findet, um hinauszugelangen. Wir bringen ihn zum Vorschein.",
        "Das zählt, denn Kunden kaufen eine Geschichte ebenso wie ein Produkt. Das Auge isst mit, und das italienische Unternehmertum lebt von Qualität und Vertrauen, einem Vertrauen, das aus der Erzählung dessen entsteht, der dieses Produkt gewollt, entwickelt und verteidigt hat.",
        "Einen Pelletofen vergleicht man Zeile für Zeile mit der Konkurrenz, bis der Preis entscheidet; warum gerade diese Materialien und was das Unternehmen nie ändern würde, nur um ihn billiger zu verkaufen, kann nur erzählen, wer diesem Ofen Jahre gewidmet hat (per aspera ad astra, eben).",
      ],
    },
    me: {
      k: "Ich habe es selbst erlebt",
      t: "Wenn ich UltraRem selbst erzähle, verändert sich das Produkt.",
      p: "Ich höre es oft: „Wenn du es verkaufst, ist es etwas anderes, weil du es in- und auswendig kennst und sein Herz hast; verkauft es ein anderer, ist es nicht dasselbe.“ Das stimmt, und es gilt für jeden Unternehmer, der fast immer der beste Verkäufer seines eigenen Unternehmens ist. Deshalb stelle ich UltraRem auf unserer Website selbst vor, mit meinem Avatar: Wer kommt, kann mir die Fragen stellen, die er mir persönlich stellen würde, auch wenn ich woanders bin.",
      sign: "Alberto Augusti, Erfinder von UltraRem",
      cta: "Mit meinem Avatar sprechen",
    },
    psy: {
      k: "Warum Psychologie",
      t: "Ein Produkt ähnelt dem, der es gemacht hat.",
      p: [
        "Die Geschichte, die ein Unternehmer über sich erzählen kann, ist fast immer die offizielle, tausendmal wiederholt vor Banken, Kunden und Journalisten und mit der Zeit glatt geworden wie ein Flusskiesel. Sie ist wahr, aber sie klingt wie die aller anderen.",
        "Die Psychologin oder der Psychologe sucht keine Figur, die sich verkaufen lässt; sie suchen den Menschen, dessen Spiegel das Produkt ist, mit seiner Sorgfalt, seiner Beharrlichkeit, seinem Geschmack und den Entscheidungen, die sich nicht lohnten. Wenn der, der spricht, und das, was verkauft wird, zusammenpassen, spürt der Kunde es, und dort entsteht Vertrauen.",
        "Der Journalist sucht die Nachricht und der Texter den Slogan; die Psychologie sucht den Menschen, und nur vor ihr lässt der Unternehmer die Deckung fallen. Gemeinsam wird auch entschieden, was im Unternehmen bleibt und was zum Kunden sprechen darf.",
      ],
    },
    success: {
      k: "Eine Würdigung",
      t: "Zu erzählen, wie man hierher kam, heißt einen Erfolg zu feiern.",
      p: "Jedes Unternehmen, das Bestand hat, ist ein Erfolg, gebaut aus Zweifeln, Rückschlägen und Neuanfängen. Von einer Agentur erzählt, wirkt es leicht wie Eigenlob; mit der Stimme und den Worten dessen erzählt, der es aufgebaut hat, wird es zu einem Vorbild, das (und nicht wenig) verändert, wie Kunden, Mitarbeitende und neue Kollegen das Unternehmen sehen.",
    },
    scale: {
      k: "Von Natur aus skalierbar",
      t: "Sie erzählen einmal, Ihre Stimme antwortet überall.",
      p: "Der Unternehmer erzählt nur einmal; seine Stimme antwortet im selben Moment dem Kunden auf der Website, dem Verkäufer auf der Messe und dem neuen Kollegen in der Schulung, immer stimmig und ohne zu ermüden. Sie wächst mit dem Unternehmen, denn mit der Zeit lassen sich Stimmen, Material und Kanäle ergänzen.",
      items: [
        { t: "Neben dem Vertrieb", p: "Auf der Messe, im Showroom oder in einer Verhandlung hat der Verkäufer die Stimme des Unternehmers dabei, und der Kunde kann ihn direkt fragen, warum die Dinge so gemacht werden." },
        { t: "Auf der Website", p: "Neben der Seite „Über uns“ begegnen Besucher dem Menschen, der das Unternehmen aufgebaut hat, und können ihm Fragen stellen. Das ist Unternehmenserzählung und gehört ins Kommunikationsbudget." },
        { t: "In der Schulung", p: "Neue Mitarbeitende lernen die Unternehmenskultur aus erster Hand und können jederzeit erneut fragen." },
        { t: "Im Kundenservice", p: "Der Avatar sagt dem Kunden, wen er anrufen soll, und beantwortet mit dem technischen Modul auch Fragen zu den Produkten, mit Verweis auf die Unterlagen des Unternehmens; bei Sicherheitsfragen verweist er sofort an den Kundendienst." },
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
    offer: {
      t: "Ein individuelles Angebot.",
      p: "Jedes Unternehmen hat seine eigene Geschichte; deshalb entsteht das Angebot nach einem ersten, unverbindlichen Gespräch auf Grundlage von drei Dingen: wie viele Stimmen erzählt werden (der Unternehmer, ein Gesellschafter, ein Nachfolger), wo die Erzählung wirken soll und wie viel Material aufzubewahren ist.",
      cta: "Termin anfragen",
      cta2: "Schreiben Sie uns",
      credits: "Interviewprotokoll entwickelt mit der Universität Padua · Technologie von QBT Sagl, Schweiz",
    },
  },
};
