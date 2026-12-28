import type { Dictionary } from "./en";

const es = {
  header: {
    logo: "Kaelis AI",
    nav: {
      tarotSpreads: "Tiradas de tarot",
      tarotCards: "Cartas del tarot",
      articles: "Artículos",
      plans: "Planes",
      faq: "Preguntas frecuentes",
      termsOfUse: "Condiciones de uso"
    },
    allTarotSpreads: "Todas las tiradas",
    tarotReading: "Tirada de tarot",
    account: "Cuenta",
  },
  auth: {
    signUp: "Crear cuenta",
    logIn: "Iniciar sesión",
    fullName: "Nombre completo",
    checkingAccount: "Comprobando tu cuenta…",
    profileAuthRequired: "Inicia sesión o crea una cuenta para ver tu perfil.",
    profileAuthAction: "Iniciar sesión o registrarse",
    googleUnavailable: "El inicio de sesión con Google no está disponible ahora. Inténtalo más tarde.",
    submitting: "Espera…",
    requestFailed: "No se pudo completar la solicitud. Inténtalo de nuevo.",
    passwordMismatch: "Las contraseñas no coinciden.",
    email: "Correo electrónico",
    password: "Contraseña",
    confirmPassword: "Confirmar contraseña",
    forgotPassword: "¿Olvidaste la contraseña?",
    continueWithGoogle: "Continuar con Google",
    alreadyHaveAccount: "¿Ya tienes una cuenta?",
    noAccount: "¿No tienes una cuenta?",
    or: "o",
    showPassword: "Mostrar contraseña",
    hidePassword: "Ocultar contraseña",
  },
  plansPage: {
    eyebrow: "Planes y precios",
    title: "Elige tu plan",
    subtitle: "Encuentra el plan que mejor se adapte a cómo quieres usar Kaelis.",
    currentPlan: "Tu plan",
    availablePlan: "Plan",
    choosePlan: "Elegir plan",
    freePlan: "Gratis",
    loading: "Cargando planes…",
    loadError: "No se pudieron cargar los planes. Inténtalo de nuevo.",
    empty: "No hay planes disponibles ahora mismo.",
    retry: "Intentar de nuevo",
    purchaseUnavailable: "La compra del plan aún no está disponible.",
    accountCheckError: "No se pudo comprobar tu cuenta. Inténtalo de nuevo.",
    checkingAccount: "Comprobando tu cuenta…",
    mockPlanOneName: "Plan demo Premium",
    mockPlanTwoName: "Plan demo Ultimate",
    mockPlanDescription: "Plan de ejemplo temporal para previsualizar las tarjetas.",
    mockBenefitOne: "Más tiradas de tarot",
    mockBenefitTwo: "Acceso ampliado a funciones",
    mockBenefitThree: "Acceso prioritario a nuevas funciones",
  },
  hero: {
    titleLine1: "Tu guía",
    titleToThe: "por el mundo del",
    titleHighlight: "Tarot",
    titleWorld: "",
    description: "Tiradas de tarot con IA para ganar claridad, orientarte y conocerte mejor.",
    cta: "Elige una tirada para empezar",
    ctaHover: "Hacer una tirada"
  },
  readingConfirmation: {
    leaveMessage: "Si sales, se borrará tu pregunta y se perderá la tirada en curso.",
    leaveConfirm: "Salir de la tirada",
    title: "¿Quieres continuar?",
    message: "Si cambias de tirada, se borrarán tu pregunta y la tirada actual.",
    confirm: "Cambiar de tirada",
    cancel: "Seguir con la tirada"
  },
  notFound: {
    eyebrow: "Error 404",
    title: "Página no encontrada",
    description: "La página que buscas no existe o ha cambiado de dirección.",
    action: "Volver al inicio"
  },
  error: {
    eyebrow: "Algo ha salido mal",
    title: "No se pudo cargar la página",
    description: "Vuelve a intentarlo. Si el problema continúa, regresa al inicio.",
    action: "Reintentar"
  },
  cards: {
    love: "Amor",
    yesNo: "Sí o no",
    oneCard: "Una carta",
    threeCards: "Tres cartas",
    work: "Trabajo",
    family: "Familia",
    money: "Dinero"
  },
  topBlock: {
    eyebrow: "Con IA",
    titleLine1: "Conócete mejor,",
    titleLine2: "paso a paso",
    description: "Explora tus pensamientos, emociones y hábitos con reflexiones guiadas por IA, tiradas personalizadas y herramientas de autoconocimiento."
  },
  categoriesList: {
    eyebrow: "Explora",
    title: "Temas",
    description: "Elige un tema, como el amor, el trabajo o una decisión. En su página podrás escribir tu pregunta o abrir una tirada para una situación concreta."
  },
  categoryCopy: {
    question: "Tu pregunta:",
    getReading: "Ver mi tirada",
    tryQuestion: "Prueba con una pregunta",
    aboutCard: "Más sobre esta carta",
    learnHeading: "Cómo funciona la tirada «{name}»",
    explore: "Explora las tiradas de tarot: {name}",
    spreadsHeading: "Elige una tirada: {name}",
    spreadsDescription: "Encuentra una tirada que encaje con la pregunta que quieres explorar.",
    heroDescription: "Haz tu propia pregunta sobre citas o relaciones, o elige una tirada para tu situación.",
    breadcrumbs: "Ruta de navegación"
  },
  categoryPage: {
    categoryLabel: "Tema",
    returnToMain: "Volver al tarot",
    returnToPrefix: "Volver a",
    getYourReadings: "Hacer una tirada",
    topBlock: {
      changeQuestion: "Cambiar la pregunta",
      categoryPrefix: "Tema:",
      askTitle: "Haz una pregunta",
      askDescription: "Céntrate en una situación. Puedes omitir nombres y otros datos que identifiquen a las personas.",
      placeholder: "Escribe tu pregunta…",
      continue: "Continuar",
      chooseTitle: "Elige {count} {cards}",
      loadingMessages: [
        {
          title: "Leyendo las señales",
          description: "Las cartas se alinean"
        },
        {
          title: "Susurros del destino",
          description: "Tu mensaje empieza a revelarse"
        },
        {
          title: "Más allá de lo evidente",
          description: "Lo oculto empieza a tomar forma"
        }
      ],
      cardWordOne: "carta",
      cardWordFew: "cartas",
      cardWordMany: "cartas",
      chooseDescription: "Esta es la pregunta que quiero hacerle al tarot.",
      findTitle: "Encuentra respuestas",
      revealTitle: "Tu respuesta está en las estrellas",
      readingAnswer: "Respuesta",
      closeCard: "Cerrar los detalles de la carta",
      tapToReveal: "Toca una carta para darle la vuelta",
      answerQuestion: "Ver la respuesta",
      truthTitle: "La verdad",
      truthDescription: "Esta es la pregunta que quiero hacerle al tarot.",
      startOver: "Empezar de nuevo",
      moreInfo: "Más información",
      cardDescription: "El Caballero de Bastos habla de energía, pasión y ganas de lanzarse a la aventura. Señala el impulso de ir tras un objetivo y te invita a actuar con audacia.",
      analyst: "Analista",
      guides: {
        analyst: "Analista",
        witch: "Bruja",
        psychologist: "Psicólogo",
        friend: "Amigo"
      },
      guideDescriptions: {
        analyst: "Una lectura precisa, lógica y basada en datos",
        witch: "Arquetipos del inconsciente y coincidencias significativas",
        psychologist: "Patrones de pensamiento y conducta",
        friend: "Una mirada sincera, cálida y empática"
      }
    }
  },
  footer: {
    logo: "Kaelis AI",
    links: {
      childrensPrivacyPolicy: "Privacidad infantil",
      refundSubscriptionPolicy: "Reembolsos y suscripciones",
      privacyPolicy: "Política de privacidad"
    }
  },
  cookieConsent: {
    title: "Cookies y analítica",
    description: "Con tu permiso, usamos cookies analíticas para saber cómo se utiliza el sitio. Si no aceptas, aún podemos enviar algunas señales de medición sin cookies.",
    policy: "Política de privacidad",
    accept: "Aceptar la analítica",
    reject: "Rechazar"
  },
  termsOfUse: {
    eyebrow: "Información legal"
  },
  articles: {
    latest: "Últimos artículos",
    recommended: "Sigue leyendo",
    read: "Leer el artículo",
    all: "Todos los artículos",
    title: "Artículos",
    description: "Descubre prácticas místicas y amplía tus conocimientos con nuestros artículos especializados.",
    searchPlaceholder: "Buscar artículos…",
    clearSearch: "Borrar la búsqueda",
    empty: "No se encontraron artículos",
    allCategories: "Todos los temas",
    found: "Resultados",
    published: "Publicado"
  }
} satisfies Dictionary;

export default es;
