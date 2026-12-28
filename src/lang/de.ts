import type { Dictionary } from "./en";

const de = {
  header: {
    logo: "Kaelis AI",
    nav: {
      tarotSpreads: "Tarot-Legungen",
      tarotCards: "Tarotkarten",
      articles: "Artikel",
      plans: "Tarife",
      faq: "Häufige Fragen",
      termsOfUse: "Nutzungsbedingungen"
    },
    allTarotSpreads: "Alle Tarot-Legungen",
    tarotReading: "Tarot-Legung",
    account: "Konto",
  },
  auth: {
    signUp: "Registrieren",
    logIn: "Anmelden",
    fullName: "Vollständiger Name",
    checkingAccount: "Konto wird überprüft…",
    profileAuthRequired: "Melde dich an oder erstelle ein Konto, um dein Profil zu sehen.",
    profileAuthAction: "Anmelden oder registrieren",
    googleUnavailable: "Die Google-Anmeldung ist derzeit nicht verfügbar. Bitte versuche es später erneut.",
    submitting: "Bitte warten…",
    requestFailed: "Die Anfrage konnte nicht abgeschlossen werden. Bitte versuche es erneut.",
    passwordMismatch: "Die Passwörter stimmen nicht überein.",
    email: "E-Mail",
    password: "Passwort",
    confirmPassword: "Passwort bestätigen",
    forgotPassword: "Passwort vergessen?",
    continueWithGoogle: "Mit Google fortfahren",
    alreadyHaveAccount: "Hast du schon ein Konto?",
    noAccount: "Noch kein Konto?",
    or: "oder",
    showPassword: "Passwort anzeigen",
    hidePassword: "Passwort verbergen",
  },
  plansPage: {
    eyebrow: "Tarife und Preise",
    title: "Wähle deinen Tarif",
    subtitle: "Finde den Tarif, der zu deiner Nutzung von Kaelis passt.",
    currentPlan: "Dein Tarif",
    availablePlan: "Tarif",
    choosePlan: "Tarif wählen",
    freePlan: "Kostenlos",
    loading: "Tarife werden geladen…",
    loadError: "Die Tarife konnten nicht geladen werden. Bitte versuche es erneut.",
    empty: "Derzeit sind keine Tarife verfügbar.",
    retry: "Erneut versuchen",
    purchaseUnavailable: "Der Kauf eines Tarifs ist noch nicht verfügbar.",
    accountCheckError: "Dein Konto konnte nicht geprüft werden. Bitte versuche es erneut.",
    checkingAccount: "Konto wird überprüft…",
    mockPlanOneName: "Premium-Demotarif",
    mockPlanTwoName: "Ultimate-Demotarif",
    mockPlanDescription: "Ein temporärer Beispieltarif zur Vorschau der Tarifkarten.",
    mockBenefitOne: "Mehr Tarotlegungen",
    mockBenefitTwo: "Erweiterter Funktionszugriff",
    mockBenefitThree: "Bevorzugter Zugriff auf neue Funktionen",
  },
  hero: {
    titleLine1: "Dein Weg",
    titleToThe: "in die",
    titleHighlight: "Tarotwelt",
    titleWorld: "",
    description: "Tarot-Legungen mit KI, die dir helfen, Klarheit zu gewinnen, Orientierung zu finden und dich selbst besser kennenzulernen.",
    cta: "Wähle eine Legung für den Einstieg",
    ctaHover: "Legung starten"
  },
  readingConfirmation: {
    leaveMessage: "Wenn du die Seite verlässt, gehen deine Frage und die begonnene Legung verloren.",
    leaveConfirm: "Legung verlassen",
    title: "Bist du sicher?",
    message: "Wenn du die Legung wechselst, werden deine Frage und die aktuelle Legung gelöscht.",
    confirm: "Legung wechseln",
    cancel: "Legung fortsetzen"
  },
  notFound: {
    eyebrow: "Fehler 404",
    title: "Seite nicht gefunden",
    description: "Die gesuchte Seite existiert nicht oder wurde verschoben.",
    action: "Zur Startseite"
  },
  error: {
    eyebrow: "Etwas ist schiefgelaufen",
    title: "Die Seite konnte nicht geladen werden",
    description: "Versuche es erneut. Wenn das Problem weiterhin besteht, kehre zur Startseite zurück.",
    action: "Erneut versuchen"
  },
  cards: {
    love: "Liebe",
    yesNo: "Ja oder Nein",
    oneCard: "Eine Karte",
    threeCards: "Drei Karten",
    work: "Beruf",
    family: "Familie",
    money: "Geld"
  },
  topBlock: {
    eyebrow: "Mit KI",
    titleLine1: "Lerne dich kennen,",
    titleLine2: "Schritt für Schritt",
    description: "Erkunde deine Gedanken, Gefühle und Gewohnheiten mit KI-gestützter Reflexion, persönlichen Legungen und Übungen zur Selbstwahrnehmung."
  },
  categoriesList: {
    eyebrow: "Entdecken",
    title: "Themen",
    description: "Wähle ein Thema wie Liebe, Beruf oder eine Entscheidung. Auf der Themenseite kannst du eine eigene Frage stellen oder eine Legung für eine bestimmte Situation öffnen."
  },
  categoryCopy: {
    question: "Deine Frage:",
    getReading: "Meine Legung anzeigen",
    tryQuestion: "Probiere eine Frage aus",
    aboutCard: "Mehr über diese Karte",
    learnHeading: "So funktioniert die Legung „{name}“",
    explore: "Tarot-Legungen entdecken: {name}",
    spreadsHeading: "Wähle eine Tarot-Legung: {name}",
    spreadsDescription: "Finde eine Legung für die Frage, die dich beschäftigt.",
    heroDescription: "Stell eine eigene Frage zu Dating oder Beziehungen oder wähle eine Legung für deine Situation.",
    breadcrumbs: "Seitennavigation"
  },
  categoryPage: {
    categoryLabel: "Thema",
    returnToMain: "Zurück zum Tarot",
    returnToPrefix: "Zurück zu",
    getYourReadings: "Legung starten",
    topBlock: {
      changeQuestion: "Frage ändern",
      categoryPrefix: "Thema:",
      askTitle: "Stell eine Frage",
      askDescription: "Konzentriere dich auf eine Situation. Namen und andere persönliche Angaben kannst du weglassen.",
      placeholder: "Schreib deine Frage…",
      continue: "Weiter",
      chooseTitle: "Wähle {count} {cards}",
      loadingMessages: [
        {
          title: "Die Zeichen lesen",
          description: "Die Karten ordnen sich"
        },
        {
          title: "Ein Flüstern des Schicksals",
          description: "Deine Botschaft nimmt Form an"
        },
        {
          title: "Hinter das Offensichtliche blicken",
          description: "Das Verborgene nimmt Gestalt an"
        }
      ],
      cardWordOne: "Karte",
      cardWordFew: "Karten",
      cardWordMany: "Karten",
      chooseDescription: "Diese Frage möchte ich den Karten stellen.",
      findTitle: "Finde Antworten",
      revealTitle: "Deine Antwort steht in den Sternen",
      readingAnswer: "Antwort",
      closeCard: "Kartendetails schließen",
      tapToReveal: "Tippe auf die Karte, um sie aufzudecken",
      answerQuestion: "Antwort ansehen",
      truthTitle: "Die Wahrheit",
      truthDescription: "Diese Frage möchte ich den Karten stellen.",
      startOver: "Neu starten",
      moreInfo: "Mehr erfahren",
      cardDescription: "Der Ritter der Stäbe steht für Energie, Leidenschaft und Abenteuerlust. Er zeigt den Drang, ein Ziel zu verfolgen, und lädt dich ein, mutig zu handeln.",
      analyst: "Analyst",
      guides: {
        analyst: "Analyst",
        witch: "Hexe",
        psychologist: "Psychologe",
        friend: "Freund"
      },
      guideDescriptions: {
        analyst: "Präzise, logische Analyse anhand von Daten",
        witch: "Archetypen des Unterbewusstseins und bedeutsame Zufälle",
        psychologist: "Denk- und Verhaltensmuster",
        friend: "Ein ehrlicher, warmherziger und einfühlsamer Blick"
      }
    }
  },
  footer: {
    logo: "Kaelis AI",
    links: {
      childrensPrivacyPolicy: "Datenschutz für Kinder",
      refundSubscriptionPolicy: "Erstattungen und Abos",
      privacyPolicy: "Datenschutzerklärung"
    }
  },
  cookieConsent: {
    title: "Cookies und Analyse",
    description: "Mit deiner Einwilligung verwenden wir Analyse-Cookies, um die Nutzung unserer Website zu verstehen. Ohne Einwilligung können weiterhin in begrenztem Umfang Analysesignale ohne Cookies gesendet werden.",
    policy: "Datenschutzerklärung",
    accept: "Analyse zulassen",
    reject: "Ablehnen"
  },
  termsOfUse: {
    eyebrow: "Rechtliche Hinweise"
  },
  articles: {
    latest: "Neueste Artikel",
    recommended: "Weiterlesen",
    read: "Artikel lesen",
    all: "Alle Artikel",
    title: "Artikel",
    description: "Entdecke mystische Praktiken und vertiefe dein Wissen mit unseren Fachartikeln.",
    searchPlaceholder: "Artikel suchen…",
    clearSearch: "Suche leeren",
    empty: "Keine Artikel gefunden",
    allCategories: "Alle Kategorien",
    found: "Ergebnisse",
    published: "Veröffentlicht"
  }
} satisfies Dictionary;

export default de;
