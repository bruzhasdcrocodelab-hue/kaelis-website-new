import Link from "@/components/reading/ReadingLink";

export default function en(name: string) {
  return {
    skip: "Skip to content",
    navigation: "On this page",
    nav: {
      meaning: "Meaning",
      love: "Relationships",
      yes: "Yes or no",
      day: "Card of the day",
      work: "Work",
      pairs: "Combinations",
      example: "Example",
      faq: "Questions",
    },
    hero: {
      suffix: "— Tarot card meaning",
      deck: "KaelisAI deck",
      flip: "Turn the card over",
      lead: `${name} in Tarot represents the ability to turn an idea into action.`,
      intro:
        "Upright, this card suggests that you already have everything you need to begin. Reversed, it can point to untapped potential or empty promises.",
      sections: {
        major: "Major Arcana",
        wands: "Wands",
        cups: "Cups",
        swords: "Swords",
        pentacles: "Pentacles",
      },
    },
    meaning: `${name} Tarot card meaning`,
    upright: {
      keywords: "Willpower, skill, initiative",
      text: (
        <>
          <Link href="/tarot/cards/the-fool">The Fool</Link> has just decided to
          try something new. The Magician has already laid out the tools. When
          this card comes up in a reading, take a look at the skills you already
          have.
        </>
      ),
      example:
        "Suppose you want to switch careers and are looking at yet another course. The upright Magician suggests putting together three samples of your work first and showing them to a potential employer.",
    },
    reversed: {
      keywords: "Doubt, trickery, manipulation",
      text: "With the Magician reversed, words and actions don’t match. The meaning depends on who takes the initiative and what gets in their way.",
      example:
        "In the obstacle position, the card might describe a fear of showing your finished work. In the position of a partner’s intentions, it could mean they’re trying to convince you a project is nearly done when they have nothing to show yet.",
    },
    yes: {
      heading: `${name} — yes or no?`,
      answer: "Probably yes, if the first step is yours to take.",
      text: " If you ask “Should I text first?”, the upright Magician supports taking the initiative. If you ask “Will he text me?”, the choice is his. One card can’t promise a message.",
      note: "The reversed Magician often suggests waiting, especially if you’re tempted to write just to test his reaction or make him jealous.",
    },
    day: {
      heading: `${name} as the card of the day`,
      answer: "Today is a good day to show your work.",
      text: " If you’ve been discussing an idea with a colleague for a while, send them a draft. Ask which part they’d like to try first.",
      note: "If the Magician is reversed, think about the promises you’ve already made. Before taking on another task, work out which of the earlier ones you can finish today.",
    },
    love: {
      heading: `${name} in relationships`,
      label: "Love",
      question:
        "“He texts me every day since our date, but he hasn’t suggested a second one. How does he feel about me?”",
      action: "Between Us spread",
      href: "/tarot/love/between-us",
      sections: [
        {
          title: "What does the Magician mean in a reading about feelings?",
          text: "The Magician can suggest attraction. He might enjoy flirting and surprising you. It’s hard to tell from this card alone how deep his feelings go.",
        },
        {
          title: "Thoughts and intentions",
          text: "In the thoughts position, the Magician can describe someone thinking of ways to catch your interest. In the intentions position, he may want to choose the right moment and occasion for your next meeting.",
        },
        {
          title: "Actions",
          text: "Here, flirting may turn into a real invitation. “I remember you love jazz. There’s a concert on Friday. Want to go?” That’s one way the upright Magician might show up.",
        },
        {
          title: "When the Magician is reversed",
          text: (
            <>
              He may enjoy your attention as long as it stays in messages. If a
              date fell through, did he suggest another day? If you’re always
              the one taking the initiative, explore it in{" "}
              <Link href="/tarot/love/reciprocity">
                the Mutual Feelings spread
              </Link>
              .
            </>
          ),
        },
      ],
    },
    work: {
      heading: `${name} in career and finances`,
      label: "Work and money",
      question: "“Will I get the job if I don’t have much experience?”",
      action: "Career spread",
      href: "/tarot/work/career",
      sections: [
        {
          title: "At a job interview",
          text: "If the Magician appears in the outcome position, you have a chance to show what you can do even with limited experience. If they ask whether you can negotiate, explain how you won back a client and what you agreed on. The reversed Magician warns against downplaying your contribution or taking credit for the whole team’s work.",
        },
        {
          title: "Money matters",
          text: "The Magician often points to earning money from your own skills. If friends already ask you to edit their photos, it may be time to discuss your first paid commission.",
        },
      ],
    },
    purchase: (
      <>
        In <Link href="/tarot/money/purchase">a reading about a purchase</Link>,
        the reversed Magician draws attention to sales tactics. If a course
        promises personal mentoring, ask who will review your work and how
        often.
      </>
    ),
    pairs: {
      heading: `${name} with other cards`,
      intro: "Choose a second card to see how the meaning of the pair changes.",
      label: "Second card",
      and: "and",
      link: (other: string) => `${other} Tarot card meaning`,
      items: [
        {
          slug: "the-hierophant",
          id: "hierophant",
          question: "“Could I teach others?”",
          text: "The Magician knows the craft, and the Hierophant knows how to pass it on. Together they can suggest moving from practice to teaching. Walk a beginner through one task. Can they tackle a similar one on their own afterward?",
        },
        {
          slug: "the-hanged-man",
          id: "hanged",
          question: "“Should I contact the client again?”",
          text: "The Magician invites you to take the initiative, while the Hanged Man suggests a change of perspective. Before sending a third email, reread the first. Perhaps the client asked about deadlines and you sent the presentation twice.",
        },
        {
          slug: "seven-of-wands",
          id: "seven",
          question: "“How should I present my idea?”",
          text: "The Magician shows that you know how to bring your idea to life. The Seven of Wands adds resistance from others. If your colleagues doubt that the new method is faster, use one task to show how much time it saves.",
        },
        {
          slug: "the-high-priestess",
          id: "priestess",
          question: "“Why did he go quiet after our date?”",
          text: "The Magician recalls how easily he struck up a conversation. The High Priestess leaves his motives open. Silence after a lively first date doesn’t necessarily mean he lost interest. Suggest meeting again to get a clearer picture.",
        },
        {
          slug: "the-fool",
          id: "fool",
          question: "“Am I ready to start my own business?”",
          text: "The Magician has professional experience and the Fool is trying a new role. Perhaps you’ve baked for friends for years and now a stranger wants to pay you. Start with a small order that lets you test the whole process.",
        },
      ],
    },
    example: {
      label: "Three-card reading example",
      heading: "Should I text first after an argument?",
      bottom: "Bottom of the deck",
      answer: "The three cards’ answer",
      text: "Yes, if you’re ready to listen. The Magician supports taking the first step. The Five of Swords shows how easy it is to start arguing over who was right again. The Page of Cups suggests opening the conversation by admitting you lost your temper.",
      note: "The card at the bottom of the deck",
      detail:
        "The Four of Swords helps you decide when to write. If your draft still lists all the ways you were hurt, put it aside. Once you’re ready to talk, try opening with these words.",
      quote:
        "“I interrupted you yesterday and never let you finish. Can we talk it through calmly today?”",
      action: "Ask your own question in a three-card reading",
    },
    symbols: {
      label: "Symbolism",
      heading: "What’s on the Magician’s table?",
      intro:
        "In the KaelisAI deck, both of the Magician’s hands point to the table. The symbols of all four suits are there. Imagine you want to open a small workshop.",
      text: "In the classic Rider–Waite–Smith deck, the Magician raises a wand to the sky and points to the ground with the other hand. The gesture connects an idea to its realization. In the KaelisAI version, the objects under the Magician’s hands convey that meaning.",
      items: [
        {
          title: "Wand",
          text: "The desire to get started and make your first sample.",
        },
        {
          title: "Cup",
          text: "Enjoyment of the work and a feel for your customers’ tastes.",
        },
        {
          title: "Sword",
          text: "Deciding which orders to accept and which to decline.",
        },
        {
          title: "Pentacle",
          text: "Tools, materials and money for the first batch.",
        },
      ],
    },
    person: {
      heading: `${name} as a person`,
      text: "This person can get others excited about an idea and show how it works straight away. They’re the first in the group to plan a trip, find tickets and arrange accommodation. The Magician’s weakness appears when they’re so sure of the plan that they forget to ask where everyone wants to go.",
    },
    advice: {
      heading: "Advice from the card",
      text: "Ask yourself which parts of the situation are up to you. If you’re waiting for your manager to notice your work, gather your results and suggest a meeting. If the Magician is reversed, check that you can deliver before making a promise.",
    },
    faq: [
      {
        question: "Is the Magician the first or second arcana card?",
        answer:
          "The Magician bears the Roman numeral I. In the Rider–Waite–Smith deck, numbering starts with the Fool at 0. The Magician is therefore second in the deck and the first numbered Major Arcana card after zero.",
      },
      {
        question: "Does the reversed Magician always mean deception?",
        answer:
          "No. Imagine someone with a finished portfolio who spends months hesitating to send it to an employer. Here the reversed Magician describes a fear of showing their skills. Manipulation is a more fitting interpretation when there’s already a gap between promises and actions.",
      },
      {
        question: "How can I tell which of us the Magician describes?",
        answer:
          "Look at the question assigned to that position. In “How does he see me?”, the Magician describes the impression you make. In “What does he want?”, it may describe his wish to set the pace of the relationship.",
      },
      {
        question: "How is the Magician different from the Fool?",
        answer:
          "The Fool is willing to try something new before understanding how it works. The Magician already knows how to get a result. The Fool signs up for a first photography lesson. The Magician sets up the lights, chooses an angle and takes a photo for a client.",
      },
      {
        question:
          "Which planet and zodiac sign are associated with the Magician?",
        answer:
          "In the Golden Dawn system, the Magician corresponds to Mercury, hence the associations with speech, dexterity and negotiation. Gemini and Virgo are connected indirectly through Mercury, their ruling planet in astrology.",
      },
    ],
    pager: {
      label: "Other cards",
      previous: "Previous card",
      next: "Next card",
    },
  };
}
