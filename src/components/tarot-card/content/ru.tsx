export default function ru(name: string) {
  return {
    skip: "К содержанию",
    navigation: "На странице",
    nav: {
      meaning: "Значение",
      yes: "Да или нет",
      day: "Карта дня",
      pairs: "Сочетания",
      example: "Пример",
      faq: "Вопросы",
    },
    hero: {
      suffix: "— значение карты Таро",
      deck: "Колода KaelisAI",
      flip: "Перевернуть карту",
      sections: {
        major: "Старшие арканы",
        wands: "Жезлы",
        cups: "Кубки",
        swords: "Мечи",
        pentacles: "Пентакли",
      },
    },
    meaning: `Значение карты Таро «${name}»`,
    yes: {
      heading: `${name} — да или нет?`,
    },
    day: {
      heading: `${name} как карта дня`,
    },
    pairs: {
      heading: `${name} в сочетании с другими картами`,
      intro: "Выберите вторую карту и посмотрите, как меняется смысл пары.",
      label: "Вторая карта",
      and: "и",
      link: (other: string) => `Значение карты «${other}»`,
    },
    example: {
      label: "Пример расклада «Триплет»",
      bottom: "Дно колоды",
      answer: "Ответ трёх карт",
      note: "Карта со дна колоды",
      action: "Задать свой вопрос в «Триплете»",
    },
    symbols: {
      label: "Символика",
    },
    person: {
      heading: `${name} как личность`,
    },
    advice: {
      heading: "Совет карты",
    },
    pager: {
      label: "Другие карты",
      previous: "Предыдущая карта",
      next: "Следующая карта",
    },
  };
}
