import type { Hero, SceneText } from "./types.ts";

export const SCENES = {
  "vector-search": {
    title: { uz: "Vektor qidiruv ichida", en: "Inside a vector search" },
    summary: { uz: "Har nuqta bitta boʻlakni bildiradi. Savolni almashtiring: maʼnosi eng yaqin boʻlaklar yonadi.", en: "Every point is a chunk. Change the question and the chunks closest in meaning light up." },
    note: { uz: "Soddalashtirilgan model: haqiqiy vektorda yuzlab oʻlchov boʻladi, bu yerda uchta. Nuqtalar qoʻlda joylangan, oʻxshashlik esa ular orasidagi burchakdan hisoblanadi.", en: "A simplified model: real vectors have hundreds of dimensions, these have three. The points are placed by hand, the similarity is computed from the angle between them." },
  },
  "neural-network": {
    title: { uz: "Kichik neyron tarmoq", en: "A small neural network" },
    summary: { uz: "Tarmoq bitta savolga javob beradi: aynan bitta kalit yoqilganmi? Kalitlarni bosib koʻring.", en: "The network answers one question: is exactly one switch on? Try the switches." },
    note: { uz: "Bu haqiqiy tarmoq: 51 ta ogʻirlik va siljish oldindan oʻqitilgan, hisob brauzeringizda bajariladi.", en: "This is a real network: its 51 weights and biases were trained in advance and the maths runs in your browser." },
  },
} satisfies Record<string, SceneText>;

export type SceneName = keyof typeof SCENES;

export const HEROES: Record<string, Hero> = {
  rag: {
    image: "/visuals/ai/rag-hero.webp",
    category: { uz: "Sunʼiy intellekt", en: "Artificial intelligence" },
    alt: {
      uz: "Nuqtalardan iborat bilim sferasi: savol nuri sirtga tushib, eng yaqin hujjatlarni yoritmoqda",
      en: "A sphere of knowledge made of points: the beam of a question lands on it and lights up the nearest documents",
    },
  },
  frontend: {
    image: "/visuals/programming/frontend.webp",
    category: { uz: "Dasturlash", en: "Programming" },
    alt: { uz: "Sahifaning uch shaffof qatlami: tuzilma, uslub va ekrandagi tayyor koʻrinish", en: "Three transparent layers of a page: structure, style and the finished view on the screen" },
  },
  api: {
    image: "/visuals/programming/api.webp",
    category: { uz: "Dasturlash", en: "Programming" },
    alt: { uz: "Soʻrov bloklari devordagi faqat oʻz shakliga mos darchalardan oʻtmoqda", en: "Request blocks pass through a wall only where an opening fits their shape" },
  },
  backend: {
    image: "/visuals/programming/backend.webp",
    category: { uz: "Dasturlash", en: "Programming" },
    alt: { uz: "Markazdagi mantiq bloki baza, kesh va vazifalar navbati bilan bogʻlangan", en: "A block of logic in the middle, connected to a database, a cache and a queue of tasks" },
  },
  http: {
    image: "/visuals/infrastructure/http.webp",
    category: { uz: "Infratuzilma", en: "Infrastructure" },
    alt: { uz: "Ikki kompyuter orasida soʻrov va javob paketlari yorugʻ iplar boʻylab uchmoqda", en: "Packets of requests and answers fly along bright threads between two computers" },
  },
  server: {
    image: "/visuals/infrastructure/server.webp",
    category: { uz: "Infratuzilma", en: "Infrastructure" },
    alt: { uz: "Serverlar bilan toʻla uchta tokcha, indikatorlari yonib turibdi", en: "Three racks full of servers with glowing indicators" },
  },
  os: {
    image: "/visuals/infrastructure/os.webp",
    category: { uz: "Infratuzilma", en: "Infrastructure" },
    alt: { uz: "Markazda yadro, atrofidagi alohida halqalarda jarayonlar aylanmoqda", en: "The kernel in the centre and processes on separate rings around it" },
  },
  cpu: {
    image: "/visuals/infrastructure/cpu.webp",
    category: { uz: "Infratuzilma", en: "Infrastructure" },
    alt: { uz: "Platadagi protsessor kristali: yonayotgan yadrolar va tilla yoʻllar", en: "A processor die on a board: glowing cores and golden traces" },
  },
  ram: {
    image: "/visuals/infrastructure/ram.webp",
    category: { uz: "Infratuzilma", en: "Infrastructure" },
    alt: { uz: "Ikki xotira moduli: ikkita chipda ochilgan qator tilla rangda yonmoqda", en: "Two memory modules: the open row glows gold in two of the chips" },
  },
  ssd: {
    image: "/visuals/infrastructure/ssd.webp",
    category: { uz: "Infratuzilma", en: "Infrastructure" },
    alt: { uz: "Ustma-ust yacheyka qatlamlari va ulardan oʻtgan tik kanallar", en: "Stacked layers of cells with vertical channels running through them" },
  },
  gpu: {
    image: "/visuals/infrastructure/gpu.webp",
    category: { uz: "Infratuzilma", en: "Infrastructure" },
    alt: { uz: "Yuzlab mayda yadroli katta kristal va ikki yonidagi xotira ustunlari", en: "A large die with hundreds of small cores and stacks of memory on both sides" },
  },
  https: {
    image: "/visuals/cybersecurity/https.webp",
    category: { uz: "Kiberxavfsizlik", en: "Cybersecurity" },
    alt: { uz: "Qulf atrofida nol va birlardan iborat shifr halqalari aylanmoqda", en: "Rings of cipher made of zeros and ones circle a padlock" },
  },
  llm: {
    image: "/visuals/ai/llm.webp",
    category: { uz: "Sunʼiy intellekt", en: "Artificial intelligence" },
    alt: { uz: "Tokenlar qatlamlar orqali koʻtariladi, eʼtibor chiziqlari ularni bogʻlaydi, tepada yangi token paydo boʻladi", en: "Tokens rise through layers joined by lines of attention, and a new token appears at the top" },
  },
  stt: {
    image: "/visuals/ai/stt.webp",
    category: { uz: "Sunʼiy intellekt", en: "Artificial intelligence" },
    alt: { uz: "Ovoz toʻlqini ortida undan hosil boʻlgan spektrogramma relyefi", en: "A sound wave and behind it the relief of the spectrogram made from it" },
  },
  tts: {
    image: "/visuals/ai/tts.webp",
    category: { uz: "Sunʼiy intellekt", en: "Artificial intelligence" },
    alt: { uz: "Matn bloklaridan kengayib chiqayotgan ovoz toʻlqini", en: "A sound wave that spreads out from blocks of text" },
  },
};
