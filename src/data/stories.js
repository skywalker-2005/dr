import { pairs } from "./drawings.js";
import stats from "./recap.json";

const media = (file) => import.meta.env.BASE_URL + "media/" + file;
export const palette = {
  page: "#100e19",
  accent: "#ffdb26",
  text: "#12101e",
  secondary: "#fa1749",
};
const number = (n) => n.toLocaleString("ru-RU");
const title = (text) => ({ type: "title", text });
const caption = (text) => ({ type: "caption", text });
const ranking = (items) => ({ type: "ranking", items });

// Примеры. Замени строки и расставь их по местам.
export const viewerPhrases = [
  "Я еду",
  "Выхожу",
  "Задержусь",
  "Карамыр",
  "Кушать будешь?",
  "Кrrrrrонштадт",
  "На пампе",
  "Айда",
];

export const heroWords = [
  "Исполнительный",
  "Небритый",
  "Дисциплинированный",
  "Кайфовый",
  "Чувашия",
  "Целеустремлённый",
  "Рассудительность",
  "Отзывчивый",
  "Эмпатичный",
  "Вечное желание помочь при возможности",
  "Энергичный",
  "Стратег",
  "Энергичность",
  "Настойчивость",
  "Внимательный и внимающий",
];

// Снимки из public/media. Порядок задаёт начальную раскладку.
export const memoryPhotos = [
  { src: media("зима_в_лагере.png"), label: "Зима в лагере" },
  { src: media("вожатые_лагерь.png"), label: "Вожатые" },
  { src: media("канаш.png"), label: "Канаш" },
  { src: media("архыз.png"), label: "Архыз" },
  { src: media("отряд_лагерь.png"), label: "Наш отряд" },
  { src: media("друзья_лагерь.png"), label: "Друзья в лагере" },
  { src: media("Калязин.png"), label: "Калязин" },
  { src: media("Калязин паук.png"), label: "Калязин паук" },
  { src: media("питер.png"), label: "Питер" },
  { src: media("эрмитаж.png"), label: "Эрмитаж" },
  { src: media("ставрополь.png"), label: "Ставрополь" },
  { src: media("парк Канаш.png"), label: "Парк в Канаше" },
  { src: media("спортзал.png"), label: "Спортзал" },
  { src: media("спортзал в сити.png"), label: "Спортзал в Сити" },
  { src: media("школа21.png"), label: "Школа 21" },
  { src: media("лагерь_интуиций.png"), label: "Лагерь интуиций" },
  { src: media("хей зе полисмен.png"), label: "Хей, зе полисмен!" },
  { src: media("переселение.png"), label: "Переселение" },
  { src: media("усатый_сыщик.png"), label: "Усатый сыщик" },
  { src: media("сибирское_здоровье.png"), label: "Сибирское здоровье" },
  { src: media("музей.png"), label: "Музей" },
  { src: media("сигма.png"), label: "Сигма" },
  { src: media("выпускной.png"), label: "Выпускной" },
];

export const favoriteSpots = [
  "Туалет",
  "Офисы Яндекса",
  "Спортзал",
  "Университет",
  "Массаж",
  "Бассейн",
];

const cloud = (items) => ({
  type: "word-cloud",
  words: items.map((text, i) => ({
    text,
    size: ["lg", "md", "xl", "md", "lg", "sm"][i % 6],
    tilt: [-5, 4, -2, 3, -4, 5][i % 6],
    color: ["#ffda29", "#93fdfa", "#fff1dc", "#ff93b9", "#c7a8ff"][i % 5],
  })),
});

const clips = Object.entries(
  import.meta.glob("../../public/media/video/*.{mp4,MP4}", {
    eager: true,
    query: "?url",
    import: "default",
  }),
)
  .map(([path, src]) => ({
    src,
    from: path
      .split("/")
      .pop()
      .replace(/\.mp4$/i, ""),
  }))
  .sort((a, b) => a.from.localeCompare(b.from, "ru", { numeric: true }));

const greetings = clips.map(({ src, from }, index) => ({
  id: "greeting-" + index,
  theme: "greeting",
  music: null,
  blocks: [{ type: "video-message", src, from }],
}));

export const stories = [
  {
    id: "cover",
    art: "заставка",
    music: { src: media("all.mp3"), volume: 0.7, fade: 0.6, loop: true },
    label: "Выпуск 22, декабрь 2026",
    blocks: [{ type: "masthead" }],
  },
  {
    id: "words",
    art: "музей",
    focus: "50% 40%",
    label: "Словарь героя",
    bubble: "Это что там?",
    blocks: [
      title("Топ слов"),
      ranking(stats.words),
      caption("Слова от трёх букв, а того самого тут точно не будет)"),
    ],
  },
  {
    id: "pon",
    art: "сигма",
    focus: "50% 56%",
    label: "Секретная способность",
    bubble: "П" + "о".repeat(stats.longestPon) + "н!",
    blocks: [
      title("Килопон!"),
      {
        type: "paragraph",
        text:
          "За год ты написал «пон» " +
          number(stats.pon) +
          " раза. Вот твоя тройка лидеров.",
      },
      ranking(stats.variants),
      caption(
        "Рекорд растяжки — " + stats.longestPon + " букв «о» в одном «пон».",
      ),
    ],
  },
  {
    id: "stickers",
    art: "спортзал",
    extraArt: "спортзал в сити",
    label: "Вместо тысячи слов",
    bubble: "Лови ещё один!",
    blocks: [
      title("Топ стикеров"),
      {
        type: "stickers",
        items: stats.stickers.map((s) => ({
          ...s,
          src: media("top/" + s.name),
        })),
      },
      caption("Пять любимчиков из " + stats.sent + " отправленных стикеров."),
    ],
  },
  {
    id: "phrases",
    art: "усатый_сыщик",
    extraArt: "хей зе полисмен",
    label: "По мнению телезрителей",
    bubble: "Цитирую дословно!",
    blocks: [
      title("Топ фраз"),
      { type: "fan-list", items: viewerPhrases, quotes: true },
    ],
  },
  {
    id: "traits",
    art: "друзья_лагерь",
    extraArt: "парк Канаш",
    label: "Слово друзьям",
    bubble: "Это всё про тебя!",
    blocks: [title("Топ слов о тебе"), cloud(heroWords)],
  },
  {
    id: "places",
    art: "Калязин",
    label: "География года",
    groups: [
      {
        image: media("Калязин.png"),
        city: "Калязин",
        focus: "50% 59%",
        places: [
          ["Калязин", "bell"],
          ["Ставрополь", "arch"],
          ["Канаш", "train"],
          ["Казань", "mosque"],
          ["Москва", "tower"],
        ],
      },
      {
        image: media("питер.png"),
        city: "Санкт-Петербург",
        focus: "50% 38%",
        places: [
          ["Санкт-Петербург", "bridge"],
          ["Карелия", "pine"],
          ["Чебоксары", "bay"],
          ["Проня", "river"],
          ["Рязань", "bell"],
        ],
      },
      {
        image: media("архыз.png"),
        city: "Архыз",
        focus: "50% 34%",
        tag: "На Кавказ!",
        places: [
          ["Кисловодск", "arch"],
          ["Ессентуки", "spring"],
          ["Пятигорск", "mountains"],
          ["Архыз", "peak"],
          ["Минеральные Воды", "plane"],
        ],
      },
    ],
    blocks: [title("Топ мест"), { type: "places" }],
  },
  {
    id: "spots",
    art: "сибирское_здоровье",
    extraArt: "переселение",
    label: "Постоянный гость",
    bubble: "А куда сегодня?",
    blocks: [title("Топ посещаемых мест"), cloud(favoriteSpots)],
  },
  {
    id: "memories",
    blocks: [
      title("Кадры года"),
      { type: "photo-pile", items: memoryPhotos, effect: "none" },
    ],
  },
  {
    id: "game",
    art: "школа21",
    label: "Мини-игра",
    bubble: "Угадай автора!",
    blocks: [title("Кто рисовал?"), { type: "match-game", pairs }],
  },
  ...(clips.length
    ? [
        {
          id: "artists",
          art: "лагерь_интуиций",
          focus: "50% 38%",
          label: "Премьера",
          bubble: "Звук погромче!",
          blocks: [{ type: "artists" }],
        },
        ...greetings,
      ]
    : []),
  {
    id: "totem",
    art: "Калязин паук",
    label: "Лаборатория № 18",
    bubble: "Кажется, меня укусили…",
    blocks: [
      title("Твой тотем"),
      { type: "totem", date: "18.12.2004", src: media("паук.png") },
    ],
  },
  {
    id: "finale",
    art: "выпускной",
    gallery: ["выпускной", "Калязин", "Калязин паук", "вожатые_лагерь"].map(
      (name) => memoryPhotos.find((item) => item.src === media(name + ".png")),
    ),
    label: "Продолжение следует",
    bubble: "GO, да?",
    blocks: [
      title("С днём\nрождения,\nТёмчик!"),
      {
        type: "paragraph",
        text: "Тебе 22! Пусть рядом всегда будут люди, которые на любое твоё «го?» отвечают «да!» ещё до того, как узнают план :)",
      },
      caption("Обнимаем! Твои друзья ♥"),
    ],
  },
  {
    id: "back",
    blocks: [{ type: "back-cover", src: media("паук.png") }],
  },
].map((story) => ({
  duration: 0,
  ...story,
  extraImage: story.extraArt ? media(story.extraArt + ".png") : null,
  image: story.art ? media(story.art + ".png") : null,
}));
