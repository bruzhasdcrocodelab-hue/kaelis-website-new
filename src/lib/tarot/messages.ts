import type { Locale } from "@/lang";
export const readingMessages = {
  en: { generating: "Generating…", loading: "Loading…", retry: "Try again", error: "Could not complete the request. Please try again.", waiting: "The answer is taking longer than expected. Check again.", unavailable: "Live connection is unavailable. Please try again.", zoomIn: "Zoom in", zoomOut: "Zoom out", reset: "Reset view", noArt: "Card image unavailable", noDescription: "Card interpretation is being generated." },
  ru: { generating: "Генерация…", loading: "Загрузка…", retry: "Повторить", error: "Не удалось выполнить запрос. Попробуйте ещё раз.", waiting: "Ответ готовится дольше обычного. Проверьте ещё раз.", unavailable: "Соединение недоступно. Попробуйте ещё раз.", zoomIn: "Приблизить", zoomOut: "Отдалить", reset: "Сбросить масштаб", noArt: "Изображение карты недоступно", noDescription: "Интерпретация карты готовится." },
  uk: { generating: "Генерація…", loading: "Завантаження…", retry: "Повторити", error: "Не вдалося виконати запит. Спробуйте ще раз.", waiting: "Відповідь готується довше, ніж зазвичай. Перевірте ще раз.", unavailable: "З’єднання недоступне. Спробуйте ще раз.", zoomIn: "Наблизити", zoomOut: "Віддалити", reset: "Скинути масштаб", noArt: "Зображення карти недоступне", noDescription: "Інтерпретація карти готується." },
  es: {
    generating: "Generando…",
    loading: "Cargando…",
    retry: "Reintentar",
    error: "No se pudo completar la solicitud. Inténtalo de nuevo.",
    waiting: "La respuesta tarda más de lo previsto. Vuelve a comprobarlo.",
    unavailable: "La conexión en directo no está disponible. Inténtalo de nuevo.",
    zoomIn: "Acercar",
    zoomOut: "Alejar",
    reset: "Restablecer vista",
    noArt: "Imagen de la carta no disponible",
    noDescription: "Estamos preparando la interpretación de la carta."
  },
  pl: {
    generating: "Generowanie…",
    loading: "Wczytywanie…",
    retry: "Spróbuj ponownie",
    error: "Nie udało się wykonać operacji. Spróbuj ponownie.",
    waiting: "Odpowiedź trwa dłużej, niż oczekiwaliśmy. Sprawdź ponownie.",
    unavailable: "Połączenie na żywo jest niedostępne. Spróbuj ponownie.",
    zoomIn: "Powiększ",
    zoomOut: "Pomniejsz",
    reset: "Przywróć widok",
    noArt: "Ilustracja karty jest niedostępna",
    noDescription: "Trwa przygotowywanie interpretacji karty."
  },
  de: {
    generating: "Wird erstellt…",
    loading: "Lädt…",
    retry: "Erneut versuchen",
    error: "Die Anfrage konnte nicht abgeschlossen werden. Versuche es erneut.",
    waiting: "Die Antwort dauert länger als erwartet. Prüfe erneut.",
    unavailable: "Die Live-Verbindung ist nicht verfügbar. Versuche es erneut.",
    zoomIn: "Vergrößern",
    zoomOut: "Verkleinern",
    reset: "Ansicht zurücksetzen",
    noArt: "Kartenbild nicht verfügbar",
    noDescription: "Die Kartendeutung wird erstellt."
  },
  fr: {
    generating: "Génération…",
    loading: "Chargement…",
    retry: "Réessayer",
    error: "La demande a échoué. Réessayez.",
    waiting: "La réponse prend plus de temps que prévu. Vérifiez à nouveau.",
    unavailable: "La connexion en direct est indisponible. Réessayez.",
    zoomIn: "Agrandir",
    zoomOut: "Réduire",
    reset: "Réinitialiser la vue",
    noArt: "Illustration de la carte indisponible",
    noDescription: "L’interprétation de la carte est en cours de génération."
  },
} satisfies Record<Locale, Record<string, string>>;
