export default function pl(name: string) {
  return {
    skip: "Przejdź do treści",
    navigation: "Na tej stronie",
    nav: {
      meaning: "Znaczenie",
      yes: "Tak czy nie",
      day: "Karta dnia",
      pairs: "Połączenia",
      example: "Przykład",
      faq: "Pytania"
    },
    hero: {
      suffix: "— znaczenie w tarocie",
      deck: "Talia KaelisAI",
      flip: "Odwróć kartę",
      sections: {
        major: "Wielkie Arkana",
        wands: "Buławy",
        cups: "Kielichy",
        swords: "Miecze",
        pentacles: "Denary"
      }
    },
    meaning: `${name}: znaczenie karty`,
    yes: {
      heading: `${name}: tak czy nie?`
    },
    day: {
      heading: `${name} jako karta dnia`
    },
    pairs: {
      heading: `${name} w połączeniu z innymi kartami`,
      intro: "Wybierz drugą kartę, aby zobaczyć, jak zmienia się znaczenie pary.",
      label: "Druga karta",
      and: "i",
      link: (other: string) => `${other}: znaczenie karty`
    },
    example: {
      label: "Przykład rozkładu z trzech kart",
      bottom: "Spód talii",
      answer: "Odpowiedź trzech kart",
      note: "Karta na spodzie talii",
      action: "Zadaj własne pytanie w rozkładzie z trzech kart"
    },
    symbols: {
      label: "Symbolika"
    },
    person: {
      heading: `${name} jako osoba`
    },
    advice: {
      heading: "Wskazówka od karty"
    },
    pager: {
      label: "Inne karty",
      previous: "Poprzednia karta",
      next: "Następna karta"
    }
  };
}
