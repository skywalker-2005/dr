import { pairs } from "./drawings.js";
import stats from "./recap.json";

const media = (file) => import.meta.env.BASE_URL + "media/" + file;
export const palette = {
  page: "#100e19",
  accent: "#ffdb26",
  text: "#12101e",
  secondary: "#fa1749",
};
const tracks = [
  [60, 67, 72, 76, 64, 71, 74, 67],
  [57, 64, 69, 72, 60, 67, 76, 72],
  [53, 60, 69, 72, 55, 62, 71, 74],
  [60, 64, 67, 71, 57, 64, 72, 76],
];
const number = (n) => n.toLocaleString("ru-RU");
const title = (text) => ({ type: "title", text });
const caption = (text) => ({ type: "caption", text });
const ranking = (items) => ({ type: "ranking", items });

// Примеры. Замени строки и расставь их по местам.
export const viewerPhrases = [
  "Я еду",
  "Выхожу",
  "Задержусь",
  "Кушать будешь?",
  "Кrrrrrонштадт",
  "На пампе",
];

export const heroWords = [
  "Надёжный",
  "Смешной",
  "Заботливый",
  "Лёгкий на подъём",
  "Свой",
];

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
  blocks: [{ type: "video-message", src, from, index, total: clips.length }],
}));

export const stories = [
  {
    id: "cover",
    art: "заставка",
    label: "Выпуск 22, декабрь 2026",
    blocks: [{ type: "masthead" }],
  },
  {
    id: "words",
    art: "музей",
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
    label: "Слово друзьям",
    bubble: "Это всё про тебя!",
    blocks: [title("Топ слов о тебе"), { type: "fan-list", items: heroWords }],
  },
  {
    id: "places",
    art: "Калязин",
    label: "География года",
    groups: [
      {
        image: media("Калязин.png"),
        city: "Калязин",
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
        places: [
          ["Санкт-Петербург", "bridge"],
          ["Карелия", "pine"],
          ["Чебоксары", "bay"],
          ["Проня", "river"],
          ["Рязань", "bell"],
        ],
      },
      {
        image: media("ставрополь.png"),
        city: "Ставрополь",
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
    id: "memories",
    art: "зима_в_лагере",
    label: "Кадры года",
    bubble: "Вся команда в сборе!",
    blocks: [
      title("Свои люди"),
      {
        type: "photo-grid",
        items: [
          {
            src: media("зима_в_лагере.png"),
            label: "Зима в лагере",
            shape: "tall",
          },
          { src: media("вожатые_лагерь.png"), label: "Вожатые" },
          { src: media("отряд_лагерь.png"), label: "Наш отряд" },
        ],
      },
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
          label: "Премьера",
          bubble: "Звук погромче!",
          blocks: [{ type: "artists" }],
        },
        ...greetings,
      ]
    : []),
  {
    id: "totem",
    art: "Калязин",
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
    label: "Продолжение следует",
    bubble: "GO, да?",
    blocks: [
      title("С днём\nрождения,\nТёмчик!"),
      {
        type: "paragraph",
        text: "Тебе 22! Пусть рядом всегда будут люди, которые на любое твоё «го?» отвечают «да!» ещё до того, как узнают план.",
      },
      caption("Обнимаем! Твои друзья ♥"),
    ],
  },
].map((story, index) => ({
  duration: 0,
  music: { notes: tracks[index % tracks.length], fade: 0.8 },
  ...story,
  image: story.art ? media(story.art + ".png") : null,
}));
