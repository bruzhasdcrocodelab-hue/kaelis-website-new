export default function de(name: string) {
  return {
    skip: "Zum Inhalt springen",
    navigation: "Auf dieser Seite",
    nav: {
      meaning: "Bedeutung",
      yes: "Ja oder Nein",
      day: "Tageskarte",
      pairs: "Kombinationen",
      example: "Beispiel",
      faq: "Fragen"
    },
    hero: {
      suffix: "– Bedeutung im Tarot",
      deck: "KaelisAI-Deck",
      flip: "Karte umdrehen",
      sections: {
        major: "Große Arkana",
        wands: "Stäbe",
        cups: "Kelche",
        swords: "Schwerter",
        pentacles: "Münzen"
      }
    },
    meaning: `${name}: Bedeutung der Tarotkarte`,
    yes: {
      heading: `${name}: Ja oder Nein?`
    },
    day: {
      heading: `${name} als Tageskarte`
    },
    pairs: {
      heading: `${name} mit anderen Karten`,
      intro: "Wähle eine zweite Karte und entdecke, wie sich die Bedeutung des Paars verändert.",
      label: "Zweite Karte",
      and: "und",
      link: (other: string) => `${other}: Bedeutung im Tarot`
    },
    example: {
      label: "Beispiel einer Drei-Karten-Legung",
      bottom: "Unterseite des Decks",
      answer: "Die Antwort der drei Karten",
      note: "Die unterste Karte im Deck",
      action: "Stell deine Frage in einer Drei-Karten-Legung"
    },
    symbols: {
      label: "Symbolik"
    },
    person: {
      heading: `${name} als Person`
    },
    advice: {
      heading: "Rat der Karte"
    },
    pager: {
      label: "Weitere Karten",
      previous: "Vorherige Karte",
      next: "Nächste Karte"
    }
  };
}
