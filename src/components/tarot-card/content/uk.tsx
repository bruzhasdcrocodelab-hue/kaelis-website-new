export default function uk(name: string) {
  return {
    skip: "До змісту",
    navigation: "На сторінці",
    nav: {
      meaning: "Значення",
      yes: "Так чи ні",
      day: "Карта дня",
      pairs: "Поєднання",
      example: "Приклад",
      faq: "Запитання",
    },
    hero: {
      suffix: "— значення карти Таро",
      deck: "Колода KaelisAI",
      flip: "Перевернути карту",
      sections: {
        major: "Старші аркани",
        wands: "Жезли",
        cups: "Кубки",
        swords: "Мечі",
        pentacles: "Пентаклі",
      },
    },
    meaning: `Значення карти Таро «${name}»`,
    yes: {
      heading: `${name} — так чи ні?`,
    },
    day: {
      heading: `${name} як карта дня`,
    },
    pairs: {
      heading: `${name} у поєднанні з іншими картами`,
      intro: "Виберіть другу карту й подивіться, як змінюється значення пари.",
      label: "Друга карта",
      and: "і",
      link: (other: string) => `Значення карти «${other}»`,
    },
    example: {
      label: "Приклад розкладу «Триплет»",
      bottom: "Дно колоди",
      answer: "Відповідь трьох карт",
      note: "Карта з дна колоди",
      action: "Поставити своє запитання в «Триплеті»",
    },
    symbols: {
      label: "Символіка",
    },
    person: {
      heading: `${name} як особистість`,
    },
    advice: {
      heading: "Порада карти",
    },
    pager: {
      label: "Інші карти",
      previous: "Попередня карта",
      next: "Наступна карта",
    },
  };
}
