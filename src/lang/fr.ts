import type { Dictionary } from "./en";

const fr = {
  header: {
    logo: "Kaelis AI",
    nav: {
      tarotSpreads: "Tirages de tarot",
      tarotCards: "Cartes du tarot",
      articles: "Articles",
      plans: "Offres",
      faq: "FAQ",
      termsOfUse: "Conditions d’utilisation"
    },
    allTarotSpreads: "Tous les tirages de tarot",
    tarotReading: "Tirage de tarot",
    account: "Compte",
  },
  auth: {
    signUp: "Créer un compte",
    logIn: "Se connecter",
    fullName: "Nom complet",
    checkingAccount: "Vérification de votre compte…",
    profileAuthRequired: "Connectez-vous ou créez un compte pour voir votre profil.",
    profileAuthAction: "Se connecter ou s’inscrire",
    googleUnavailable: "La connexion Google est temporairement indisponible. Réessayez plus tard.",
    submitting: "Veuillez patienter…",
    requestFailed: "La demande a échoué. Veuillez réessayer.",
    passwordMismatch: "Les mots de passe ne correspondent pas.",
    email: "E-mail",
    password: "Mot de passe",
    confirmPassword: "Confirmer le mot de passe",
    forgotPassword: "Mot de passe oublié ?",
    continueWithGoogle: "Continuer avec Google",
    alreadyHaveAccount: "Vous avez déjà un compte ?",
    noAccount: "Vous n’avez pas de compte ?",
    or: "ou",
    showPassword: "Afficher le mot de passe",
    hidePassword: "Masquer le mot de passe",
  },
  plansPage: {
    eyebrow: "Offres et tarifs",
    title: "Choisissez votre offre",
    subtitle: "Trouvez l’offre qui correspond à votre utilisation de Kaelis.",
    currentPlan: "Votre offre",
    availablePlan: "Offre",
    choosePlan: "Choisir cette offre",
    freePlan: "Gratuit",
    loading: "Chargement des offres…",
    loadError: "Impossible de charger les offres. Veuillez réessayer.",
    empty: "Aucune offre n’est disponible pour le moment.",
    retry: "Réessayer",
    purchaseUnavailable: "L’achat d’une offre n’est pas encore disponible.",
    accountCheckError: "Impossible de vérifier votre compte. Veuillez réessayer.",
    checkingAccount: "Vérification de votre compte…",
    mockPlanOneName: "Offre démo Premium",
    mockPlanTwoName: "Offre démo Ultimate",
    mockPlanDescription: "Offre temporaire pour prévisualiser les cartes.",
    mockBenefitOne: "Plus de tirages de tarot",
    mockBenefitTwo: "Accès étendu aux fonctionnalités",
    mockBenefitThree: "Accès prioritaire aux nouvelles fonctionnalités",
  },
  hero: {
    titleLine1: "Votre guide",
    titleToThe: "dans le monde du",
    titleHighlight: "Tarot",
    titleWorld: "",
    description: "Des tirages de tarot avec l’IA pour y voir plus clair, trouver des repères et mieux vous connaître.",
    cta: "Choisissez un tirage pour commencer",
    ctaHover: "Commencer le tirage"
  },
  readingConfirmation: {
    leaveMessage: "Si vous quittez la page, votre question et le tirage en cours seront effacés.",
    leaveConfirm: "Quitter le tirage",
    title: "Voulez-vous continuer ?",
    message: "Si vous changez de tirage, votre question et le tirage en cours seront effacés.",
    confirm: "Changer de tirage",
    cancel: "Poursuivre le tirage"
  },
  notFound: {
    eyebrow: "Erreur 404",
    title: "Page introuvable",
    description: "La page que vous cherchez n’existe plus ou a été déplacée.",
    action: "Retour à l’accueil"
  },
  error: {
    eyebrow: "Une erreur est survenue",
    title: "Impossible de charger la page",
    description: "Réessayez. Si le problème persiste, retournez à l’accueil.",
    action: "Réessayer"
  },
  cards: {
    love: "Amour",
    yesNo: "Oui ou non",
    oneCard: "Une carte",
    threeCards: "Trois cartes",
    work: "Travail",
    family: "Famille",
    money: "Argent"
  },
  topBlock: {
    eyebrow: "Avec l’IA",
    titleLine1: "Mieux vous connaître,",
    titleLine2: "pas à pas",
    description: "Explorez vos pensées, vos émotions et vos habitudes avec des réflexions guidées par l’IA, des tirages personnalisés et des exercices d’introspection."
  },
  categoriesList: {
    eyebrow: "Explorer",
    title: "Thèmes",
    description: "Choisissez un thème comme l’amour, le travail ou une décision. Sur sa page, posez votre question ou ouvrez un tirage adapté à votre situation."
  },
  categoryCopy: {
    question: "Votre question :",
    getReading: "Voir mon tirage",
    tryQuestion: "Essayez une question",
    aboutCard: "En savoir plus sur cette carte",
    learnHeading: "Comment fonctionne le tirage « {name} » ?",
    explore: "Explorer les tirages de tarot : {name}",
    spreadsHeading: "Choisissez un tirage de tarot : {name}",
    spreadsDescription: "Trouvez un tirage adapté à la question que vous souhaitez explorer.",
    heroDescription: "Posez votre propre question sur les rencontres ou les relations, ou choisissez un tirage adapté à votre situation.",
    breadcrumbs: "Fil d’Ariane"
  },
  categoryPage: {
    categoryLabel: "Thème",
    returnToMain: "Retour au tarot",
    returnToPrefix: "Retour vers",
    getYourReadings: "Commencer le tirage",
    topBlock: {
      changeQuestion: "Modifier la question",
      categoryPrefix: "Thème :",
      askTitle: "Posez une question",
      askDescription: "Concentrez-vous sur une situation. Vous pouvez omettre les noms et tout détail permettant d’identifier quelqu’un.",
      placeholder: "Écrivez votre question…",
      continue: "Continuer",
      chooseTitle: "Choisissez {count} {cards}",
      loadingMessages: [
        {
          title: "Lire les signes",
          description: "Les cartes s’alignent"
        },
        {
          title: "Les murmures du destin",
          description: "Votre message se dessine"
        },
        {
          title: "Voir au-delà des apparences",
          description: "L’invisible prend forme"
        }
      ],
      cardWordOne: "carte",
      cardWordFew: "cartes",
      cardWordMany: "cartes",
      chooseDescription: "Voici la question que je souhaite poser au tarot.",
      findTitle: "Trouvez des réponses",
      revealTitle: "Votre réponse se lit dans les étoiles",
      readingAnswer: "Réponse",
      closeCard: "Fermer les détails de la carte",
      tapToReveal: "Touchez la carte pour la retourner",
      answerQuestion: "Voir la réponse",
      truthTitle: "La vérité",
      truthDescription: "Voici la question que je souhaite poser au tarot.",
      startOver: "Recommencer",
      moreInfo: "En savoir plus",
      cardDescription: "Le Cavalier de Bâtons évoque l’énergie, la passion et le goût de l’aventure. Il traduit l’élan qui vous pousse vers un objectif et vous invite à agir avec audace.",
      analyst: "Analyste",
      guides: {
        analyst: "Analyste",
        witch: "Sorcière",
        psychologist: "Psychologue",
        friend: "Ami"
      },
      guideDescriptions: {
        analyst: "Une analyse logique et précise, fondée sur les données",
        witch: "Archétypes de l’inconscient et coïncidences porteuses de sens",
        psychologist: "Schémas de pensée et de comportement",
        friend: "Un regard sincère, bienveillant et empathique"
      }
    }
  },
  footer: {
    logo: "Kaelis AI",
    links: {
      childrensPrivacyPolicy: "Confidentialité des enfants",
      refundSubscriptionPolicy: "Remboursements et abonnements",
      privacyPolicy: "Politique de confidentialité"
    }
  },
  cookieConsent: {
    title: "Cookies et mesure d’audience",
    description: "Avec votre accord, nous utilisons des cookies de mesure d’audience pour comprendre comment le site est utilisé. Sans cet accord, des signaux de mesure limités peuvent être envoyés sans cookies.",
    policy: "Politique de confidentialité",
    accept: "Accepter la mesure d’audience",
    reject: "Refuser"
  },
  termsOfUse: {
    eyebrow: "Informations légales"
  },
  articles: {
    latest: "Derniers articles",
    recommended: "À lire aussi",
    read: "Lire l’article",
    all: "Tous les articles",
    title: "Articles",
    description: "Découvrez les pratiques mystiques et approfondissez vos connaissances grâce à nos articles spécialisés.",
    searchPlaceholder: "Rechercher un article…",
    clearSearch: "Effacer la recherche",
    empty: "Aucun article trouvé",
    allCategories: "Toutes les catégories",
    found: "Résultats",
    published: "Publié"
  }
} satisfies Dictionary;

export default fr;
