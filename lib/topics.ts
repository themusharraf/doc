import type { Text } from "./i18n";
import type { Zone } from "./zones";

export type Topic = {
  zone: Zone;
  name: string;
  /** What it does, in one sentence. */
  role: Text;
  /** The number worth remembering. */
  fact: { value: Text; label: Text };
  /** Where it usually slows down or breaks. */
  limit: Text;
};

const t = (uz: string, en = uz): Text => ({ uz, en });

/** Short review of every article of the System section. The numbers are explained in the articles. */
export const TOPIC_REVIEWS: Record<string, Topic> = {
  frontend: {
    zone: "network", name: "Frontend",
    role: t("HTML, CSS va JavaScriptʼni foydalanuvchi koʻradigan kadrga aylantiradi.", "Turns HTML, CSS and JavaScript into the frames a person sees."),
    fact: { value: t("16,7 ms", "16.7 ms"), label: t("60 Hz ekranda bitta kadr uchun vaqt", "time for one frame on a 60 Hz screen") },
    limit: t("Uzoq JavaScript vazifasi asosiy oqimni band qiladi va sahifa bosishga javob bermay qoladi.", "A long JavaScript task holds the main thread and the page stops answering clicks."),
  },
  api: {
    zone: "software", name: "API",
    role: t("Bir dastur boshqasidan nimani va qanday soʻrashi mumkinligini belgilaydi.", "Defines what one program may ask of another, and how."),
    fact: { value: t("1 kalit"), label: t("har amalga: qayta urinish ikkinchi buyurtma yaratmaydi", "per action: a retry does not create a second order") },
    limit: t("Javob yoʻlda yoʻqolsa, mijoz qayta yuboradi. Himoya boʻlmasa, amal ikki marta bajariladi.", "If the reply is lost, the client sends again. Without protection the action happens twice."),
  },
  http: {
    zone: "network", name: "HTTP",
    role: t("Mijoz soʻraydi, server javob beradi: vebdagi har suhbat shu qoidada yuradi.", "The client asks and the server answers: every conversation on the web follows this rule."),
    fact: { value: t("3 RTT"), label: t("yangi ulanishda TCP, TLS 1.3 va soʻrov uchun", "for TCP, TLS 1.3 and the request on a new connection") },
    limit: t("Kechikishni koʻpincha hajm emas, uzoq masofaga borib-kelishlar soni belgilaydi.", "Delay usually comes from the number of round trips over a long distance, not from the size."),
  },
  https: {
    zone: "network", name: "HTTPS",
    role: t("Ochiq tarmoqda suhbatni shifrlaydi va server haqiqiyligini isbotlaydi.", "Encrypts the conversation on an open network and proves who the server is."),
    fact: { value: t("1 RTT"), label: t("TLS 1.3 kelishuvi uchun, TLS 1.2 da ikkita edi", "for the TLS 1.3 handshake, TLS 1.2 needed two") },
    limit: t("Muddati oʻtgan sertifikat saytni toʻxtatadi. Qulf belgisi esa sayt halolligini bildirmaydi.", "An expired certificate stops the site. And the padlock does not mean the site is honest."),
  },
  server: {
    zone: "software", name: "Server",
    role: t("Soʻrovlarni kutadi, bir vaqtda minglab ulanishga xizmat qiladi.", "Waits for requests and serves thousands of connections at once."),
    fact: { value: t("λ × W"), label: t("ichidagi soʻrovlar soni: kelish tezligi × oʻrtacha vaqt", "requests inside: arrival rate × average time") },
    limit: t("Yuk chegaraga yaqinlashganda kechikish asta emas, keskin oshadi.", "Close to full load the delay does not grow slowly, it jumps."),
  },
  backend: {
    zone: "software", name: "Backend",
    role: t("Qoidalarni qoʻllaydi, maʼlumotni saqlaydi va boshqa tizimlar bilan gaplashadi.", "Applies the rules, stores the data and talks to other systems."),
    fact: { value: t("0 yoki 1", "0 or 1"), label: t("tranzaksiya: hammasi bajariladi yoki hech narsa", "a transaction: all of it happens or none of it") },
    limit: t("N+1 soʻrov va yoʻq indeks: baza keraksiz ishni minglab marta bajaradi.", "N+1 queries and missing indexes: the database repeats needless work thousands of times."),
  },
  os: {
    zone: "software", name: "OS",
    role: t("Protsessor va xotirani dasturlar orasida boʻlishtiradi, ularni bir-biridan himoya qiladi.", "Shares the processor and memory between programs and protects them from each other."),
    fact: { value: t("4 KB"), label: t("odatdagi xotira sahifasi, Apple Siliconʼda 16 KB", "a usual memory page, 16 KB on Apple Silicon") },
    limit: t("RAM yetmasa, sahifalar diskka chiqadi va hammasi birdan sekinlashadi.", "When RAM runs out, pages move to the disk and everything slows down at once."),
  },
  cpu: {
    zone: "hardware", name: "CPU",
    role: t("Sodda buyruqlarni sekundiga milliardlab marta bajaradi.", "Runs simple instructions billions of times per second."),
    fact: { value: t("4 takt", "4 cycles"), label: t("L1 keshdan oʻqish. RAMʼdan esa yuzlab takt", "to read from L1 cache. From RAM it takes hundreds") },
    limit: t("Koʻp dasturda yadro hisoblamaydi, xotiradan maʼlumot kelishini kutadi.", "In many programs the core does not calculate, it waits for data from memory."),
  },
  ram: {
    zone: "hardware", name: "RAM",
    role: t("Ishlayotgan dastur va uning maʼlumotini qoʻl ostida ushlab turadi.", "Keeps running programs and their data within reach."),
    fact: { value: t("32 ms"), label: t("ichida DDR5 dagi har qator qayta yoziladi", "is how often every row of DDR5 is rewritten") },
    limit: t("Tasodifiy oʻqishda har safar yangi qator ochiladi, shuning uchun u ketma-ket oʻqishdan sekin.", "Random reads open a new row every time, so they are slower than reading in order."),
  },
  ssd: {
    zone: "hardware", name: "SSD",
    role: t("Maʼlumotni elektrsiz, izolyatsiya ichidagi zaryadda saqlaydi.", "Keeps data without power, as charge behind insulation."),
    fact: { value: t("16 KB"), label: t("sahifa yoziladi, lekin faqat butun blok oʻchiriladi", "is written as a page, but only a whole block can be erased") },
    limit: t("Disk toʻlgan sari bitta yozuv uchun koʻproq eski maʼlumot koʻchiriladi.", "The fuller the disk, the more old data moves for each new write."),
  },
  gpu: {
    zone: "hardware", name: "GPU",
    role: t("Bir xil hisobni minglab son ustida birga bajaradi.", "Does the same calculation on thousands of numbers at once."),
    fact: { value: t("16 896"), label: t("CUDA yadrosi bor bitta H100 (SXM) da", "CUDA cores in one H100 (SXM)") },
    limit: t("AI javob yozayotganda tezlikni odatda hisob emas, xotira oʻtkazuvchanligi cheklaydi.", "While AI writes an answer, memory bandwidth is usually the limit, not compute."),
  },
  llm: {
    zone: "ai", name: "LLM",
    role: t("Berilgan matndan keyin qaysi token kelishi ehtimolini hisoblaydi.", "Calculates how likely each token is to come next."),
    fact: { value: t("128 KB"), label: t("KV kesh har token uchun, Llama 3 8B da", "of KV cache per token in Llama 3 8B") },
    limit: t("Model haqiqatni emas, ehtimolli davomni qidiradi, shuning uchun toʻqib chiqarishi mumkin.", "The model looks for a likely continuation and not for truth, so it can make things up."),
  },
  stt: {
    zone: "ai", name: "STT",
    role: t("Ovoz toʻlqinini spektrogrammaga, uni esa matnga aylantiradi.", "Turns a sound wave into a spectrogram and the spectrogram into text."),
    fact: { value: t("16 kHz"), label: t("sekundiga 16 000 oʻlchov nutqni tushunishga yetadi", "16,000 samples a second are enough to understand speech") },
    limit: t("Shovqin, sheva va gap oxirini notoʻgʻri aniqlash eng koʻp xato beradi.", "Noise, dialects and a wrongly detected end of speech cause most errors."),
  },
  tts: {
    zone: "ai", name: "TTS",
    role: t("Matnni oʻqilishiga keltiradi, ohang tanlaydi va ovoz toʻlqinini yaratadi.", "Prepares the text, chooses the intonation and creates the sound wave."),
    fact: { value: t("RTF < 1"), label: t("ovoz ijrosidan tez yaralsa, nutq uzilmaydi", "if sound is made faster than it plays, speech has no gaps") },
    limit: t("Son, qisqartma va urgʻu: yozuvda oʻqilishi aytilmagan joylar.", "Numbers, abbreviations and stress: places where writing does not say how to read it."),
  },
};
