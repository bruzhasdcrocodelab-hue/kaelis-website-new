export default function en(name: string) {
  return {
    skip: "Skip to content",
    navigation: "On this page",
    nav: {
      meaning: "Meaning",
      yes: "Yes or no",
      day: "Card of the day",
      pairs: "Combinations",
      example: "Example",
      faq: "Questions",
    },
    hero: {
      suffix: "— Tarot card meaning",
      deck: "KaelisAI deck",
      flip: "Turn the card over",
      sections: {
        major: "Major Arcana",
        wands: "Wands",
        cups: "Cups",
        swords: "Swords",
        pentacles: "Pentacles",
      },
    },
    meaning: `${name} Tarot card meaning`,
    yes: {
      heading: `${name} — yes or no?`,
    },
    day: {
      heading: `${name} as the card of the day`,
    },
    pairs: {
      heading: `${name} with other cards`,
      intro: "Choose a second card to see how the meaning of the pair changes.",
      label: "Second card",
      and: "and",
      link: (other: string) => `${other} Tarot card meaning`,
    },
    example: {
      label: "Three-card reading example",
      bottom: "Bottom of the deck",
      answer: "The three cards’ answer",
      note: "The card at the bottom of the deck",
      action: "Ask your own question in a three-card reading",
    },
    symbols: {
      label: "Symbolism",
    },
    person: {
      heading: `${name} as a person`,
    },
    advice: {
      heading: "Advice from the card",
    },
    pager: {
      label: "Other cards",
      previous: "Previous card",
      next: "Next card",
    },
  };
}
