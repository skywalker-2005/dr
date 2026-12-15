// Здесь собраны все истории. Меняй текст, цифры и пути к своим файлам.
// duration — время показа в секундах; 0 отключает автоперелистывание.
export const stories = [
  {
    id: "cover",
    duration: 8,
    theme: "cover",
    blocks: [
      { type: "eyebrow", text: "ТВОЙ ГОД В ЗВУКЕ" },
      {
        type: "title",
        text: "Это был\nтвой год.",
        accent: "И он звучал громко.",
      },
      { type: "cover-art", emoji: "✳", label: "SPECIAL EDITION" },
      { type: "caption", text: "Листай — дальше самое интересное" },
    ],
  },
  {
    id: "numbers",
    duration: 9,
    theme: "numbers",
    blocks: [
      { type: "eyebrow", text: "01 / ЦИФРЫ НЕ ВРУТ" },
      { type: "title", text: "Год, который\nбыл на твоей волне" },
      {
        type: "stat-grid",
        items: [
          {
            value: "12",
            unit: "месяцев",
            label: "в главной роли",
            tone: "lime",
          },
          {
            value: "148",
            unit: "встреч",
            label: "которые стали историями",
            tone: "pink",
          },
          {
            value: "∞",
            unit: "поводов",
            label: "собраться вместе",
            tone: "violet",
          },
          {
            value: "1",
            unit: "ты",
            label: "и это лучший хит года",
            tone: "orange",
          },
        ],
      },
      { type: "caption", text: "Цифры примерные. Любовь — настоящая." },
    ],
  },
  {
    id: "words",
    duration: 9,
    theme: "words",
    blocks: [
      { type: "eyebrow", text: "02 / СЛОВАРНЫЙ ЗАПАС" },
      { type: "title", text: "Топ слов\nэтого года" },
      {
        type: "word-cloud",
        words: [
          { text: "ну давай", size: "xl", tilt: -5 },
          { text: "легендарно", size: "md", tilt: 3 },
          { text: "я на минутку", size: "sm", tilt: -2 },
          { text: "закажем?", size: "lg", tilt: 4 },
          { text: "ахахах", size: "md", tilt: -4 },
          { text: "я еду", size: "sm", tilt: 2 },
          { text: "уже bbbду", size: "md", tilt: 1 },
        ],
      },
      { type: "caption", text: "Распознано по воспоминаниям друзей 🤝" },
    ],
  },
  {
    id: "memories",
    duration: 10,
    theme: "memories",
    blocks: [
      { type: "eyebrow", text: "03 / КАДРЫ, КОТОРЫЕ ОСТАНУТСЯ" },
      { type: "title", text: "Моменты\nна повторе" },
      {
        type: "photo-grid",
        items: [
          {
            src: "/media/moment-01.jpg",
            alt: "Фото с друзьями",
            label: "тот самый вечер",
            shape: "tall",
          },
          {
            src: "/media/moment-02.jpg",
            alt: "Фото с поездки",
            label: "куда глаза глядят",
            shape: "wide",
          },
          {
            src: "/media/moment-03.jpg",
            alt: "Смешной момент",
            label: "без контекста",
            shape: "square",
          },
        ],
      },
      { type: "caption", text: "Замени заглушки на ваши фотографии" },
    ],
  },
  {
    id: "match-game",
    duration: 0,
    theme: "game",
    blocks: [
      { type: "eyebrow", text: "04 / МИНИ-ИГРА" },
      { type: "title", text: "Узнаешь,\nкто это снял?" },
      {
        type: "match-game",
        pairs: [
          { image: "/media/quiz-01.jpg", alt: "Фото 1", person: "Маша" },
          { image: "/media/quiz-02.jpg", alt: "Фото 2", person: "Даня" },
          { image: "/media/quiz-03.jpg", alt: "Фото 3", person: "Лиза" },
        ],
      },
      { type: "caption", text: "Сначала выбери фото, потом автора" },
    ],
  },
  {
    id: "video",
    duration: 0,
    theme: "video",
    blocks: [
      { type: "eyebrow", text: "05 / ПЕРЕДАЧА ИЗ ТЁПЛЫХ РУК" },
      { type: "title", text: "У тебя\nесть кое-что" },
      {
        type: "video-message",
        src: "/media/greeting.mp4",
        poster: "/media/greeting-cover.jpg",
        from: "Твои любимые люди",
      },
      { type: "caption", text: "Тут будет видео-поздравление 🎬" },
    ],
  },
  {
    id: "custo,",
    duration: 0,
    theme: "custim",
    blocks: [
      { type: "eyebrow", text: "И ЕЩЁ ОДИН ТРЕК НА БИС" },
      { type: "title", text: "С днём\nрожденияss!" },
      {
        type: "paragraph",
        text: "Пусть впереди будет ещё больше своих людей, спонтанных планов и моментов, которые хочется прожить снова.",
      },
      { type: "cover-art", emoji: "♥", label: "С ЛЮБОВЬЮ, ТВОИ" },
      {
        type: "caption",
        text: "Сделано с любовью и небольшим количеством статистики",
      },
    ],
  },
  {
    id: "finale",
    duration: 0,
    theme: "finale",
    blocks: [
      { type: "eyebrow", text: "И ЕЩЁ ОДИН ТРЕК НА БИС" },
      { type: "title", text: "С днём\nрождения!" },
      {
        type: "paragraph",
        text: "Пусть впереди будет ещё больше своих людей, спонтанных планов и моментов, которые хочется прожить снова.",
      },
      { type: "cover-art", emoji: "♥", label: "С ЛЮБОВЬЮ, ТВОИ" },
      {
        type: "caption",
        text: "Сделано с любовью и небольшим количеством статистики",
      },
    ],
  },
];
