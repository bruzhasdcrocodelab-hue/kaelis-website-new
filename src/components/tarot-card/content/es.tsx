export default function es(name: string) {
  return {
    skip: "Saltar al contenido",
    navigation: "En esta página",
    nav: {
      meaning: "Significado",
      yes: "Sí o no",
      day: "Carta del día",
      pairs: "Combinaciones",
      example: "Ejemplo",
      faq: "Preguntas"
    },
    hero: {
      suffix: "— significado en el tarot",
      deck: "Baraja KaelisAI",
      flip: "Dar la vuelta a la carta",
      sections: {
        major: "Arcanos mayores",
        wands: "Bastos",
        cups: "Copas",
        swords: "Espadas",
        pentacles: "Oros"
      }
    },
    meaning: `${name}: significado de la carta`,
    yes: {
      heading: `${name}: ¿sí o no?`
    },
    day: {
      heading: `${name} como carta del día`
    },
    pairs: {
      heading: `${name} en combinación con otras cartas`,
      intro: "Elige una segunda carta para ver cómo cambia el significado de la combinación.",
      label: "Segunda carta",
      and: "y",
      link: (other: string) => `${other}: significado en el tarot`
    },
    example: {
      label: "Ejemplo de tirada de tres cartas",
      bottom: "Fondo de la baraja",
      answer: "La respuesta de las tres cartas",
      note: "La carta del fondo de la baraja",
      action: "Haz tu pregunta en una tirada de tres cartas"
    },
    symbols: {
      label: "Simbolismo"
    },
    person: {
      heading: `${name} como persona`
    },
    advice: {
      heading: "El consejo de la carta"
    },
    pager: {
      label: "Otras cartas",
      previous: "Carta anterior",
      next: "Carta siguiente"
    }
  };
}
