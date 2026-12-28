import type { Dictionary } from "./en";

const pl = {
  header: {
    logo: "Kaelis AI",
    nav: {
      tarotSpreads: "Rozkłady tarota",
      tarotCards: "Karty tarota",
      articles: "Artykuły",
      plans: "Plany",
      faq: "FAQ",
      termsOfUse: "Warunki użytkowania"
    },
    allTarotSpreads: "Wszystkie rozkłady tarota",
    tarotReading: "Rozkład tarota",
    account: "Konto",
  },
  auth: {
    signUp: "Utwórz konto",
    logIn: "Zaloguj się",
    fullName: "Imię i nazwisko",
    checkingAccount: "Sprawdzanie konta…",
    profileAuthRequired: "Zaloguj się lub utwórz konto, aby zobaczyć profil.",
    profileAuthAction: "Zaloguj się lub zarejestruj",
    googleUnavailable: "Logowanie przez Google jest teraz niedostępne. Spróbuj później.",
    submitting: "Proszę czekać…",
    requestFailed: "Nie udało się wykonać żądania. Spróbuj ponownie.",
    passwordMismatch: "Hasła nie są takie same.",
    email: "Adres e-mail",
    password: "Hasło",
    confirmPassword: "Potwierdź hasło",
    forgotPassword: "Nie pamiętasz hasła?",
    continueWithGoogle: "Kontynuuj z Google",
    alreadyHaveAccount: "Masz już konto?",
    noAccount: "Nie masz konta?",
    or: "lub",
    showPassword: "Pokaż hasło",
    hidePassword: "Ukryj hasło",
  },
  plansPage: {
    eyebrow: "Plany i ceny",
    title: "Wybierz swój plan",
    subtitle: "Znajdź plan dopasowany do sposobu, w jaki chcesz korzystać z Kaelis.",
    currentPlan: "Twój plan",
    availablePlan: "Plan",
    choosePlan: "Wybierz plan",
    freePlan: "Bezpłatny",
    loading: "Wczytywanie planów…",
    loadError: "Nie udało się wczytać planów. Spróbuj ponownie.",
    empty: "Obecnie nie ma dostępnych planów.",
    retry: "Spróbuj ponownie",
    purchaseUnavailable: "Zakup planu nie jest jeszcze dostępny.",
    accountCheckError: "Nie udało się sprawdzić konta. Spróbuj ponownie.",
    checkingAccount: "Sprawdzanie konta…",
    mockPlanOneName: "Plan demonstracyjny Premium",
    mockPlanTwoName: "Plan demonstracyjny Ultimate",
    mockPlanDescription: "Tymczasowy przykładowy plan do podglądu kart.",
    mockBenefitOne: "Więcej rozkładów tarota",
    mockBenefitTwo: "Szerszy dostęp do funkcji",
    mockBenefitThree: "Priorytetowy dostęp do nowych funkcji",
  },
  hero: {
    titleLine1: "Twój przewodnik",
    titleToThe: "po świecie",
    titleHighlight: "Tarota",
    titleWorld: "",
    description: "Rozkłady tarota z AI, które pomagają spojrzeć jaśniej na sytuację, znaleźć kierunek i lepiej poznać siebie.",
    cta: "Wybierz rozkład na początek",
    ctaHover: "Zrób rozkład"
  },
  readingConfirmation: {
    leaveMessage: "Jeśli wyjdziesz, pytanie i rozpoczęty rozkład zostaną usunięte.",
    leaveConfirm: "Opuść rozkład",
    title: "Czy na pewno?",
    message: "Zmiana rozkładu spowoduje usunięcie pytania i bieżącego rozkładu.",
    confirm: "Zmień rozkład",
    cancel: "Kontynuuj rozkład"
  },
  notFound: {
    eyebrow: "Błąd 404",
    title: "Nie znaleziono strony",
    description: "Szukana strona nie istnieje lub została przeniesiona.",
    action: "Wróć na stronę główną"
  },
  error: {
    eyebrow: "Coś poszło nie tak",
    title: "Nie udało się wczytać strony",
    description: "Spróbuj ponownie. Jeśli problem nie ustąpi, wróć na stronę główną.",
    action: "Spróbuj ponownie"
  },
  cards: {
    love: "Miłość",
    yesNo: "Tak czy nie",
    oneCard: "Jedna karta",
    threeCards: "Trzy karty",
    work: "Praca",
    family: "Rodzina",
    money: "Pieniądze"
  },
  topBlock: {
    eyebrow: "Z pomocą AI",
    titleLine1: "Poznaj siebie lepiej,",
    titleLine2: "krok po kroku",
    description: "Przyjrzyj się swoim myślom, emocjom i nawykom dzięki refleksji z pomocą AI, osobistym rozkładom i ćwiczeniom uważności."
  },
  categoriesList: {
    eyebrow: "Odkrywaj",
    title: "Tematy",
    description: "Wybierz temat, na przykład miłość, pracę lub decyzję. Na stronie tematu zadasz pytanie własnymi słowami lub otworzysz rozkład na konkretną sytuację."
  },
  categoryCopy: {
    question: "Twoje pytanie:",
    getReading: "Otrzymaj rozkład",
    tryQuestion: "Wypróbuj pytanie",
    aboutCard: "Więcej o tej karcie",
    learnHeading: "Jak działa rozkład „{name}”",
    explore: "Poznaj rozkłady tarota: {name}",
    spreadsHeading: "Wybierz rozkład tarota: {name}",
    spreadsDescription: "Znajdź rozkład odpowiedni do pytania, któremu chcesz się przyjrzeć.",
    heroDescription: "Zadaj własne pytanie o randki lub relacje albo wybierz rozkład pasujący do Twojej sytuacji.",
    breadcrumbs: "Ścieżka nawigacji"
  },
  categoryPage: {
    categoryLabel: "Temat",
    returnToMain: "Wróć do tarota",
    returnToPrefix: "Wróć do",
    getYourReadings: "Zrób rozkład",
    topBlock: {
      changeQuestion: "Zmień pytanie",
      categoryPrefix: "Temat:",
      askTitle: "Zadaj pytanie",
      askDescription: "Skup się na jednej sytuacji. Możesz pominąć imiona i inne dane pozwalające kogoś rozpoznać.",
      placeholder: "Wpisz swoje pytanie…",
      continue: "Dalej",
      chooseTitle: "Wybierz {count} {cards}",
      loadingMessages: [
        {
          title: "Odczytujemy znaki",
          description: "Karty układają się w całość"
        },
        {
          title: "Szept losu",
          description: "Twoja wiadomość nabiera kształtu"
        },
        {
          title: "Spojrzenie w głąb",
          description: "To, co ukryte, nabiera kształtu"
        }
      ],
      cardWordOne: "kartę",
      cardWordFew: "karty",
      cardWordMany: "kart",
      chooseDescription: "O to chcę zapytać karty.",
      findTitle: "Znajdź odpowiedzi",
      revealTitle: "Odpowiedź kryje się w gwiazdach",
      readingAnswer: "Odpowiedź",
      closeCard: "Zamknij szczegóły karty",
      tapToReveal: "Dotknij karty, żeby ją odkryć",
      answerQuestion: "Zobacz odpowiedź",
      truthTitle: "Prawda",
      truthDescription: "O to chcę zapytać karty.",
      startOver: "Zacznij od nowa",
      moreInfo: "Więcej informacji",
      cardDescription: "Rycerz Buław symbolizuje energię, pasję i gotowość na przygodę. Pokazuje, że masz zapał, by ruszyć za swoim celem, i zachęca do odważnego działania.",
      analyst: "Analityk",
      guides: {
        analyst: "Analityk",
        witch: "Wiedźma",
        psychologist: "Psycholog",
        friend: "Przyjaciel"
      },
      guideDescriptions: {
        analyst: "Precyzyjna, logiczna analiza oparta na danych",
        witch: "Archetypy podświadomości i znaczące zbiegi okoliczności",
        psychologist: "Wzorce myślenia i zachowania",
        friend: "Szczere spojrzenie pełne ciepła i zrozumienia"
      }
    }
  },
  footer: {
    logo: "Kaelis AI",
    links: {
      childrensPrivacyPolicy: "Prywatność dzieci",
      refundSubscriptionPolicy: "Zwroty i subskrypcje",
      privacyPolicy: "Polityka prywatności"
    }
  },
  cookieConsent: {
    title: "Pliki cookie i analityka",
    description: "Za Twoją zgodą używamy analitycznych plików cookie, aby zrozumieć, jak używana jest witryna. Bez zgody mogą być przesyłane ograniczone dane analityczne bez użycia plików cookie.",
    policy: "Polityka prywatności",
    accept: "Zgadzam się na analitykę",
    reject: "Odrzuć"
  },
  termsOfUse: {
    eyebrow: "Informacje prawne"
  },
  articles: {
    latest: "Najnowsze artykuły",
    recommended: "Czytaj dalej",
    read: "Przeczytaj artykuł",
    all: "Wszystkie artykuły",
    title: "Artykuły",
    description: "Poznaj praktyki mistyczne i rozwijaj wiedzę dzięki artykułom naszych ekspertów.",
    searchPlaceholder: "Szukaj artykułów…",
    clearSearch: "Wyczyść wyszukiwanie",
    empty: "Brak artykułów",
    allCategories: "Wszystkie kategorie",
    found: "Wyniki",
    published: "Opublikowano"
  }
} satisfies Dictionary;

export default pl;
