/**
 * Contenus initiaux officiels de KlyroIA.
 * Ils alimentent la base de données lors du `npm run db:seed` puis sont
 * gérés depuis l'espace d'administration.
 */

export const DEFAULT_SETTINGS: Record<string, string> = {
  "company.name": "KlyroIA",
  "company.tagline": "L'intelligence au service de vos ambitions.",
  "company.email": "support@klyroia.com",
  "company.phone": "+243 812 622 804",
  "company.whatsapp": "243812622804",
  "company.address": "Kinshasa, République démocratique du Congo",
  "company.founded": "13 janvier 2026",
  "company.founder": "Scotty Kif",
  "social.facebook": "https://www.facebook.com/share/1FY9uUqwF2/?mibextid=wwXIfr",
  "social.linkedin": "https://www.linkedin.com/company/klyroia/",
  "social.whatsappChannel": "https://whatsapp.com/channel/0029VbCDRlT9cDDS6Bbzd42L",
  "social.whatsappChannelFounder": "https://whatsapp.com/channel/0029Vb8oFWwGufIoNC6u6p16",
  "company.founderTitle": "Ingénieur IA, entrepreneur, coach, formateur et créateur de solutions digitales",

  "home.heroTitle": "Nous transformons les entreprises grâce à l'intelligence artificielle.",
  "home.heroSubtitle":
    "Agents IA, automatisation intelligente et solutions numériques : KlyroIA conçoit les technologies qui permettent aux entreprises de travailler plus intelligemment, d'accélérer leur croissance et de préparer leur avenir.",
  "home.missionTitle": "Construire l'infrastructure intelligente des entreprises de demain",
  "home.missionText":
    "KlyroIA accompagne les entreprises, les entrepreneurs, les institutions et les organisations dans leur transformation numérique. Nous concevons des agents intelligents, des systèmes automatisés et des logiciels sur mesure qui réduisent les tâches manuelles, fluidifient les opérations et ouvrent de nouvelles opportunités de croissance.",

  "about.history":
    "KlyroIA a été fondée le 13 janvier 2026 à Kinshasa, en République démocratique du Congo, par Scotty Kif. L'entreprise est née d'un constat simple : l'intelligence artificielle transforme la manière dont les organisations travaillent partout dans le monde, et les entreprises africaines doivent pouvoir en tirer pleinement parti, avec des solutions conçues pour leurs réalités. Dès sa première année, KlyroIA a accompagné ses premiers clients et livré ses premières réalisations.",
  "about.identity":
    "KlyroIA est une entreprise technologique spécialisée dans la conception, le développement et l'intégration de solutions basées sur l'intelligence artificielle. Nous ne nous limitons pas à la création de sites internet ou à la fourniture de services numériques : notre ambition est de construire des infrastructures technologiques intelligentes qui transforment réellement le fonctionnement des entreprises.",
  "about.mission":
    "Accompagner les entreprises, les entrepreneurs, les institutions et les organisations dans leur transformation numérique grâce à des technologies intelligentes, des systèmes automatisés et des solutions logicielles innovantes.",
  "about.vision":
    "Devenir une référence de l'intelligence artificielle appliquée aux entreprises, depuis Kinshasa vers l'Afrique et l'international, en rendant les technologies intelligentes accessibles, utiles et mesurables pour chaque organisation.",
  "about.objective":
    "Faire de l'intelligence artificielle un levier concret de croissance pour chaque organisation que nous accompagnons, en livrant des solutions utiles, fiables et réellement adoptées par les équipes.",
  "about.approach":
    "Chaque projet commence par la compréhension de vos opérations. Nous identifions les tâches à forte valeur d'automatisation, concevons une solution adaptée, la développons avec rigueur, puis l'intégrons à vos outils existants et accompagnons vos équipes dans son adoption.",
  "about.founderPhoto": "/images/scotty-kif-portrait.webp",
  "about.founderBio":
    "Scotty Kif est le fondateur et président-directeur général de KlyroIA. Ingénieur IA, entrepreneur, coach, formateur et créateur de solutions digitales, il a créé l'entreprise en janvier 2026 avec la conviction que l'intelligence artificielle peut devenir un levier de performance concret pour les entreprises et les organisations, en République démocratique du Congo comme à l'international. Il pilote la vision, la stratégie et le développement de KlyroIA, et accompagne lui-même dirigeants et équipes dans l'adoption de l'IA.",
};

export const SETTINGS_GROUPS: { title: string; description: string; keys: { key: string; label: string; multiline?: boolean }[] }[] = [
  {
    title: "Coordonnées officielles",
    description: "Informations affichées dans l'en-tête, le pied de page et la page Contact.",
    keys: [
      { key: "company.name", label: "Nom de l'entreprise" },
      { key: "company.tagline", label: "Slogan" },
      { key: "company.email", label: "Adresse e-mail publique" },
      { key: "company.phone", label: "Téléphone (affiché)" },
      { key: "company.whatsapp", label: "Numéro WhatsApp (chiffres uniquement, indicatif inclus)" },
      { key: "company.address", label: "Localisation" },
      { key: "company.founded", label: "Date de création" },
      { key: "company.founder", label: "Fondateur et PDG" },
      { key: "social.facebook", label: "Lien Facebook" },
      { key: "social.linkedin", label: "Lien LinkedIn" },
      { key: "social.whatsappChannel", label: "Chaîne WhatsApp KlyroIA" },
      { key: "social.whatsappChannelFounder", label: "Chaîne WhatsApp du fondateur" },
      { key: "company.founderTitle", label: "Titre du fondateur" },
    ],
  },
  {
    title: "Page d'accueil",
    description: "Message principal et présentation de la mission.",
    keys: [
      { key: "home.heroTitle", label: "Titre principal", multiline: true },
      { key: "home.heroSubtitle", label: "Sous-titre", multiline: true },
      { key: "home.missionTitle", label: "Titre de la section mission" },
      { key: "home.missionText", label: "Texte de la section mission", multiline: true },
    ],
  },
  {
    title: "Page À propos",
    description: "Histoire, identité, mission, vision, approche et présentation du fondateur.",
    keys: [
      { key: "about.history", label: "Notre histoire", multiline: true },
      { key: "about.identity", label: "Notre identité", multiline: true },
      { key: "about.mission", label: "Notre mission", multiline: true },
      { key: "about.vision", label: "Notre vision", multiline: true },
      { key: "about.objective", label: "Notre objectif", multiline: true },
      { key: "about.approach", label: "Notre approche", multiline: true },
      { key: "about.founderBio", label: "Présentation du fondateur", multiline: true },
      { key: "about.founderPhoto", label: "Photo du fondateur (adresse /images/… ou /media/… copiée depuis la Médiathèque)" },
    ],
  },
];

export type ServiceSeed = {
  slug: string;
  title: string;
  icon: string;
  summary: string;
  description: string;
  offerings: string[];
  benefits: string[];
  useCases: string[];
  seoTitle: string;
  seoDescription: string;
};

export const DEFAULT_SERVICES: ServiceSeed[] = [
  {
    slug: "agents-ia",
    title: "Agents IA intelligents",
    icon: "bot",
    summary:
      "Des assistants conversationnels qui comprennent vos clients, répondent à leurs questions et accomplissent des tâches automatiquement, 24 h/24.",
    description:
      "Nous concevons et développons des agents conversationnels et des assistants intelligents capables d'interagir avec vos clients, de comprendre leurs demandes et d'effectuer différentes tâches de manière autonome. Chaque agent est configuré selon vos besoins : répondre aux questions, qualifier les prospects, accompagner les clients, collecter des informations et automatiser certaines opérations.",
    offerings: [
      "Agents IA pour WhatsApp",
      "Assistants IA pour les sites web",
      "Agents IA de service client",
      "Agents IA commerciaux",
      "Agents IA de prospection B2B",
      "Agents IA pour la prise de rendez-vous",
      "Agents IA pour les hôtels et établissements d'hébergement",
      "Agents IA pour les restaurants",
      "Agents IA pour les cliniques et centres médicaux",
      "Agents IA pour les salles de sport",
      "Assistants IA personnalisés pour les entreprises",
    ],
    benefits: [
      "Disponibilité permanente, y compris en dehors des heures d'ouverture",
      "Réponses cohérentes, alignées sur vos informations et votre ton",
      "Qualification des demandes avant transmission à vos équipes",
      "Collecte structurée des informations clients",
    ],
    useCases: [
      "Répondre automatiquement aux questions fréquentes sur WhatsApp",
      "Qualifier un prospect et transmettre le dossier à un commercial",
      "Planifier un rendez-vous et envoyer une confirmation",
      "Accompagner un client dans le suivi de sa commande",
    ],
    seoTitle: "Agents IA intelligents pour WhatsApp, sites web et service client",
    seoDescription:
      "KlyroIA conçoit des agents IA sur mesure : WhatsApp, site web, service client, prospection B2B et prise de rendez-vous pour les entreprises en RDC et à l'international.",
  },
  {
    slug: "automatisation",
    title: "Automatisation des entreprises",
    icon: "workflow",
    summary:
      "Des systèmes qui prennent en charge les tâches répétitives et connectent vos outils pour libérer du temps à vos équipes.",
    description:
      "Nous concevons des systèmes d'automatisation qui permettent aux entreprises de gagner du temps et d'améliorer leurs performances opérationnelles. Nous analysons vos processus, identifions les tâches répétitives et mettons en place des workflows intelligents qui relient vos applications entre elles.",
    offerings: [
      "Automatisation des processus commerciaux",
      "Automatisation de la prospection",
      "Automatisation des campagnes de communication",
      "Automatisation des e-mails",
      "Automatisation WhatsApp",
      "Automatisation de la gestion des commandes",
      "Automatisation du traitement des demandes clients",
      "Automatisation des tâches administratives",
      "Connexion entre différentes applications et plateformes",
      "Workflows intelligents",
      "Automatisation des opérations internes",
    ],
    benefits: [
      "Moins de saisies manuelles et d'erreurs de transcription",
      "Des processus plus rapides et traçables",
      "Des équipes recentrées sur les tâches à forte valeur",
      "Des outils qui communiquent enfin entre eux",
    ],
    useCases: [
      "Enregistrer automatiquement chaque nouvelle demande dans votre CRM",
      "Envoyer des relances e-mail ou WhatsApp au bon moment",
      "Générer et transmettre un bon de commande dès sa validation",
      "Produire des rapports d'activité sans intervention manuelle",
    ],
    seoTitle: "Automatisation des processus d'entreprise et workflows intelligents",
    seoDescription:
      "Automatisez prospection, e-mails, WhatsApp, commandes et tâches administratives avec KlyroIA. Des workflows intelligents qui connectent vos applications.",
  },
  {
    slug: "sites-web-plateformes",
    title: "Sites web et plateformes numériques",
    icon: "globe",
    summary:
      "Des sites, applications web et plateformes SaaS à l'architecture moderne, pensés pour la performance et l'expérience utilisateur.",
    description:
      "Nous concevons et développons des solutions web professionnelles adaptées aux besoins de chaque entreprise. Chaque projet bénéficie d'une architecture moderne, d'une interface intuitive, d'un référencement soigné et d'une expérience utilisateur professionnelle sur ordinateur comme sur mobile.",
    offerings: [
      "Sites web institutionnels",
      "Sites web professionnels",
      "Landing pages commerciales",
      "Sites e-commerce",
      "Plateformes SaaS",
      "Applications web",
      "Portails clients",
      "Plateformes de gestion",
      "Tableaux de bord administratifs",
      "Solutions web personnalisées",
    ],
    benefits: [
      "Architecture moderne, rapide et sécurisée",
      "Conception responsive pour mobile, tablette et ordinateur",
      "Référencement naturel intégré dès la conception",
      "Espace d'administration pour gérer vos contenus",
    ],
    useCases: [
      "Présenter votre entreprise avec un site institutionnel crédible",
      "Vendre en ligne avec une boutique e-commerce",
      "Offrir à vos clients un portail de suivi",
      "Piloter votre activité depuis un tableau de bord",
    ],
    seoTitle: "Création de sites web, e-commerce et plateformes SaaS",
    seoDescription:
      "Sites institutionnels, e-commerce, applications web, portails clients et plateformes SaaS conçus par KlyroIA avec une architecture moderne et performante.",
  },
  {
    slug: "developpement-logiciel",
    title: "Développement logiciel",
    icon: "code",
    summary:
      "Des logiciels métier, CRM intelligents et intégrations API conçus sur mesure pour vos opérations.",
    description:
      "KlyroIA accompagne les entreprises dans la conception de logiciels et de systèmes numériques sur mesure. Nous développons des applications métier robustes, intégrons vos systèmes existants et y ajoutons des capacités d'intelligence artificielle lorsqu'elles apportent une réelle valeur.",
    offerings: [
      "Développement d'applications métier",
      "Logiciels de gestion d'entreprise",
      "Systèmes de gestion des clients",
      "CRM intelligents",
      "Plateformes de gestion commerciale",
      "Systèmes de paiement et d'intégration API",
      "Applications mobiles et web",
      "Solutions de gestion automatisée",
      "Intégration de technologies d'intelligence artificielle",
    ],
    benefits: [
      "Un outil qui épouse vos processus, et non l'inverse",
      "Des données centralisées et sécurisées",
      "Des intégrations avec vos services de paiement et vos API",
      "Une base évolutive qui grandit avec votre organisation",
    ],
    useCases: [
      "Centraliser clients, ventes et suivi dans un CRM sur mesure",
      "Connecter un service de paiement à votre plateforme",
      "Digitaliser un processus interne encore géré sur papier",
      "Ajouter une couche d'IA à un logiciel existant",
    ],
    seoTitle: "Développement de logiciels sur mesure, CRM et intégrations API",
    seoDescription:
      "Applications métier, CRM intelligents, logiciels de gestion, intégrations API et paiements : KlyroIA développe vos solutions logicielles sur mesure.",
  },
  {
    slug: "marketing-digital",
    title: "Community management et marketing digital",
    icon: "megaphone",
    summary:
      "Des stratégies de communication et d'acquisition, renforcées par l'intelligence artificielle, pour développer votre visibilité.",
    description:
      "Nous accompagnons les marques dans leur communication et leur développement numérique. De la stratégie éditoriale à la gestion des campagnes publicitaires, nous combinons créativité et outils d'intelligence artificielle pour gagner en efficacité et en régularité.",
    offerings: [
      "Gestion des réseaux sociaux",
      "Création de stratégies de communication digitale",
      "Création de contenus professionnels",
      "Campagnes publicitaires numériques",
      "Publicité Facebook et Instagram",
      "Acquisition de prospects",
      "Stratégies de visibilité et de croissance",
      "Marketing digital assisté par l'intelligence artificielle",
    ],
    benefits: [
      "Une présence en ligne régulière et cohérente",
      "Des campagnes ciblées vers vos clients potentiels",
      "Des contenus professionnels alignés sur votre image",
      "Une production accélérée grâce aux outils IA",
    ],
    useCases: [
      "Définir une ligne éditoriale et un calendrier de publication",
      "Lancer une campagne Facebook et Instagram de génération de prospects",
      "Connecter les prospects publicitaires à un agent IA de qualification",
      "Produire des visuels et des textes de manière plus efficace",
    ],
    seoTitle: "Community management, publicité Facebook et marketing digital IA",
    seoDescription:
      "Gestion des réseaux sociaux, campagnes Facebook et Instagram, acquisition de prospects et marketing digital assisté par l'IA avec KlyroIA.",
  },
  {
    slug: "formation-ia",
    title: "Formation en intelligence artificielle",
    icon: "graduation",
    summary:
      "Des formations pratiques pour permettre à vos équipes d'exploiter l'IA dans leur travail quotidien.",
    description:
      "KlyroIA propose des formations et un accompagnement destinés aux professionnels, entrepreneurs et organisations souhaitant exploiter le potentiel de l'intelligence artificielle. Nos sessions privilégient la pratique, sur des cas concrets adaptés à votre secteur.",
    offerings: [
      "Introduction à l'intelligence artificielle",
      "Utilisation professionnelle des outils IA",
      "Création d'agents IA",
      "Automatisation avec l'IA",
      "Création de solutions numériques",
      "IA appliquée au marketing",
      "IA appliquée à la gestion des entreprises",
      "Transformation numérique",
    ],
    benefits: [
      "Des équipes autonomes avec les outils IA",
      "Des usages responsables et maîtrisés",
      "Des exercices sur des cas réels de votre activité",
      "Un accompagnement après la formation",
    ],
    useCases: [
      "Former une équipe commerciale à la rédaction assistée par IA",
      "Initier une direction aux enjeux de l'intelligence artificielle",
      "Apprendre à concevoir un premier agent IA",
      "Accompagner des entrepreneurs dans leur digitalisation",
    ],
    seoTitle: "Formation en intelligence artificielle pour entreprises et professionnels",
    seoDescription:
      "Formations pratiques en IA : outils professionnels, création d'agents IA, automatisation, marketing et gestion. Pour entreprises, entrepreneurs et organisations.",
  },
  {
    slug: "conseil-transformation-numerique",
    title: "Conseil en transformation numérique",
    icon: "compass",
    summary:
      "Un regard expert pour identifier vos opportunités technologiques et intégrer l'IA progressivement dans vos activités.",
    description:
      "Nous aidons les organisations à identifier les opportunités technologiques, à moderniser leurs méthodes de travail et à intégrer progressivement l'intelligence artificielle dans leurs activités. Notre démarche part de vos priorités et aboutit à une feuille de route réaliste.",
    offerings: [
      "Audit des processus existants",
      "Identification des tâches automatisables",
      "Conseil en stratégie IA",
      "Accompagnement à la digitalisation",
      "Études de solutions technologiques",
      "Intégration de systèmes intelligents",
    ],
    benefits: [
      "Une vision claire de vos priorités numériques",
      "Des investissements technologiques mieux ciblés",
      "Une feuille de route progressive et réaliste",
      "Un interlocuteur unique de l'audit à l'intégration",
    ],
    useCases: [
      "Cartographier les processus d'un service et repérer les gains possibles",
      "Choisir entre plusieurs solutions logicielles",
      "Définir une stratégie d'adoption de l'IA sur douze mois",
      "Piloter l'intégration d'un nouveau système",
    ],
    seoTitle: "Conseil en transformation numérique et stratégie IA",
    seoDescription:
      "Audit des processus, identification des tâches automatisables, stratégie IA et accompagnement à la digitalisation des organisations avec KlyroIA.",
  },
];

export type SectorSeed = { slug: string; name: string; icon: string; summary: string; useCases: string[] };

export const DEFAULT_SECTORS: SectorSeed[] = [
  {
    slug: "entreprises-commerciales",
    name: "Entreprises commerciales",
    icon: "store",
    summary: "Accélérer les ventes et fluidifier la relation client, du premier contact à la commande.",
    useCases: [
      "Agent WhatsApp qui renseigne sur les produits et les prix",
      "Automatisation de la prise et du suivi des commandes",
      "Relances automatiques des clients inactifs",
    ],
  },
  {
    slug: "pme-grandes-entreprises",
    name: "PME et grandes entreprises",
    icon: "building",
    summary: "Moderniser les opérations internes et connecter les outils de chaque service.",
    useCases: [
      "Workflows d'approbation et de reporting automatisés",
      "CRM intelligent partagé entre les équipes",
      "Assistant interne qui répond aux questions des collaborateurs",
    ],
  },
  {
    slug: "hotellerie-tourisme",
    name: "Hôtellerie et tourisme",
    icon: "hotel",
    summary: "Offrir une expérience client réactive, avant, pendant et après le séjour.",
    useCases: [
      "Agent IA de réservation et de renseignements multilingue",
      "Messages automatiques de confirmation et de bienvenue",
      "Collecte des avis clients après le séjour",
    ],
  },
  {
    slug: "restauration",
    name: "Restaurants et restauration",
    icon: "utensils",
    summary: "Gérer réservations et commandes sans saturer les équipes en salle.",
    useCases: [
      "Prise de réservation automatisée sur WhatsApp",
      "Présentation du menu et prise de commande à emporter",
      "Campagnes de fidélisation ciblées",
    ],
  },
  {
    slug: "sante",
    name: "Cliniques et centres médicaux",
    icon: "stethoscope",
    summary: "Simplifier l'accueil des patients et l'organisation des rendez-vous.",
    useCases: [
      "Agent de prise et de rappel de rendez-vous",
      "Réponses aux questions pratiques (horaires, services, accès)",
      "Digitalisation des formulaires d'accueil",
    ],
  },
  {
    slug: "education-formation",
    name: "Éducation et formation",
    icon: "book",
    summary: "Informer les apprenants et automatiser la gestion administrative.",
    useCases: [
      "Assistant d'information pour les inscriptions",
      "Plateforme de gestion des apprenants et des paiements",
      "Communication automatisée avec les familles ou les participants",
    ],
  },
  {
    slug: "immobilier",
    name: "Immobilier",
    icon: "home",
    summary: "Qualifier les demandes et accélérer la mise en relation avec les clients.",
    useCases: [
      "Agent IA qui qualifie acheteurs et locataires",
      "Planification automatique des visites",
      "Portail de suivi des biens et des dossiers",
    ],
  },
  {
    slug: "finance-services",
    name: "Finance et services",
    icon: "landmark",
    summary: "Fiabiliser le traitement des demandes et l'accompagnement des clients.",
    useCases: [
      "Assistant de premier niveau pour les questions fréquentes",
      "Automatisation de la collecte de documents",
      "Tableaux de bord de suivi de l'activité",
    ],
  },
  {
    slug: "entrepreneurs-startups",
    name: "Entrepreneurs et startups",
    icon: "rocket",
    summary: "Lancer plus vite et structurer la croissance avec les bons outils dès le départ.",
    useCases: [
      "Landing page et tunnel d'acquisition automatisé",
      "Prototype de plateforme SaaS ou d'application web",
      "Agent commercial qui répond aux prospects en continu",
    ],
  },
  {
    slug: "eglises",
    name: "Églises et organisations religieuses",
    icon: "landmark",
    summary: "Mieux communiquer avec les fidèles et simplifier l'organisation de la vie de la communauté.",
    useCases: [
      "Annonces et rappels d'événements diffusés automatiquement sur WhatsApp",
      "Gestion des membres, des groupes et des inscriptions",
      "Assistant qui répond aux questions pratiques (horaires, lieux, activités)",
    ],
  },
  {
    slug: "commerces-boutiques",
    name: "Commerces et boutiques",
    icon: "cart",
    summary: "Vendre plus facilement et suivre ses stocks et ses clients sans effort.",
    useCases: [
      "Catalogue et prise de commande sur WhatsApp",
      "Boutique en ligne connectée aux paiements",
      "Relances et promotions envoyées aux bons clients",
    ],
  },
  {
    slug: "salles-de-sport",
    name: "Salles de sport",
    icon: "users",
    summary: "Fidéliser les membres et automatiser les inscriptions et les rappels.",
    useCases: [
      "Inscriptions et réservations de séances en ligne",
      "Rappels d'abonnement et de paiement automatiques",
      "Agent IA qui renseigne sur les formules et les horaires",
    ],
  },
  {
    slug: "organisations-institutions",
    name: "Organisations et institutions",
    icon: "users",
    summary: "Moderniser les services rendus aux publics et l'organisation interne.",
    useCases: [
      "Assistant d'information pour les usagers",
      "Digitalisation des démarches et des demandes",
      "Formation des équipes aux outils d'intelligence artificielle",
    ],
  },
];

export const DEFAULT_POSTS = [
  {
    slug: "lancement-de-klyroia",
    title: "KlyroIA : une nouvelle entreprise technologique dédiée à l'intelligence artificielle à Kinshasa",
    category: "Actualités KlyroIA",
    excerpt:
      "Fondée le 13 janvier 2026 à Kinshasa, KlyroIA accompagne les entreprises dans leur transformation numérique grâce aux agents IA, à l'automatisation et au développement de solutions sur mesure.",
    content: `KlyroIA a été fondée le **13 janvier 2026** à Kinshasa, en République démocratique du Congo, par Scotty Kif. Sa vocation : aider les entreprises, les entrepreneurs, les institutions et les organisations à tirer parti de l'intelligence artificielle dans leur fonctionnement quotidien.

## Une approche fondée sur trois piliers

Notre travail repose sur trois piliers complémentaires :

- **L'intelligence artificielle**, pour concevoir des agents et des assistants capables de comprendre et de traiter les demandes.
- **L'automatisation intelligente**, pour prendre en charge les tâches répétitives et connecter les outils entre eux.
- **L'innovation et le développement technologique**, pour construire des plateformes et des logiciels adaptés à chaque organisation.

## Ce que nous proposons

KlyroIA intervient sur sept domaines : les agents IA intelligents, l'automatisation des entreprises, la création de sites web et de plateformes numériques, le développement logiciel, le community management et le marketing digital, la formation en intelligence artificielle et le conseil en transformation numérique.

## Et maintenant ?

Nous développons également nos propres produits technologiques, qui seront présentés sur ce site au fil de leur lancement. Pour échanger sur votre projet, [contactez notre équipe](/contact).`,
  },
];
