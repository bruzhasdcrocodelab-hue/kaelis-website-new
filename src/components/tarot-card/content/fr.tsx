export default function fr(name: string) {
  return {
    skip: "Aller au contenu",
    navigation: "Sur cette page",
    nav: {
      meaning: "Signification",
      yes: "Oui ou non",
      day: "Carte du jour",
      pairs: "Combinaisons",
      example: "Exemple",
      faq: "Questions"
    },
    hero: {
      suffix: "– signification dans le tarot",
      deck: "Jeu KaelisAI",
      flip: "Retourner la carte",
      sections: {
        major: "Arcanes majeurs",
        wands: "Bâtons",
        cups: "Coupes",
        swords: "Épées",
        pentacles: "Deniers"
      }
    },
    meaning: `${name} : signification de la carte`,
    yes: {
      heading: `${name} : oui ou non ?`
    },
    day: {
      heading: `${name} comme carte du jour`
    },
    pairs: {
      heading: `${name} en combinaison avec d’autres cartes`,
      intro: "Choisissez une deuxième carte pour voir comment le sens de la paire évolue.",
      label: "Deuxième carte",
      and: "et",
      link: (other: string) => `${other} : signification dans le tarot`
    },
    example: {
      label: "Exemple de tirage à trois cartes",
      bottom: "Dessous du paquet",
      answer: "La réponse des trois cartes",
      note: "La carte du dessous du paquet",
      action: "Posez votre question dans un tirage à trois cartes"
    },
    symbols: {
      label: "Symbolisme"
    },
    person: {
      heading: `${name} en tant que personne`
    },
    advice: {
      heading: "Le conseil de la carte"
    },
    pager: {
      label: "Autres cartes",
      previous: "Carte précédente",
      next: "Carte suivante"
    }
  };
}
