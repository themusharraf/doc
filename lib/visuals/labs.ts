import type { Lang, Text } from "../i18n.ts";

/** A small model of a system: the reader moves the inputs, the bars show the result. */
export type LabInput = { id: string; name: Text; min: number; max: number; step: number; start: number; unit?: Text };
export type LabRow = { name: Text; value: Text; /** 0..1, length of the bar. */ share: number; tone?: "good" | "bad" | "quiet" };
export type LabResult = { rows: LabRow[]; verdict: Text; tone: "good" | "bad" };
export type Lab = {
  title: Text;
  summary: Text;
  note?: Text;
  inputs: LabInput[];
  run: (values: Record<string, number>) => LabResult;
};

const t = (uz: string, en = uz): Text => ({ uz, en });

/** 12345.6 -> "12 345,6" in Uzbek and "12,345.6" in English. Four digits stay together, as in the articles. */
export function formatNumber(value: number, digits: number, lang: Lang) {
  const [whole, rest] = value.toFixed(digits).split(".");
  const grouped = whole.length < 5 ? whole : whole.replace(/\B(?=(\d{3})+$)/g, lang === "uz" ? "\u00a0" : ",");
  return rest ? grouped + (lang === "uz" ? "," : ".") + rest : grouped;
}
/** A number with a unit, in both languages. */
const n = (value: number, digits = 0, unitUz = "", unitEn = unitUz): Text => ({
  uz: formatNumber(value, digits, "uz") + unitUz,
  en: formatNumber(value, digits, "en") + unitEn,
});
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const MS = t(" ms");

export const LABS: Record<string, Lab> = {
  "frame-budget": {
    title: t("Kadr byudjeti", "The frame budget"),
    summary: t("Bitta JavaScript vazifasini uzaytiring va nechta kadr yoʻqolishini koʻring.", "Make one JavaScript task longer and see how many frames are lost."),
    inputs: [
      { id: "task", name: t("Vazifa davomiyligi", "Length of the task"), min: 2, max: 400, step: 2, start: 120, unit: MS },
      { id: "hz", name: t("Ekran chastotasi", "Screen refresh rate"), min: 60, max: 120, step: 60, start: 60, unit: t(" Hz") },
    ],
    run({ task, hz }) {
      const budget = 1000 / hz;
      const lost = Math.floor(task / budget);
      return {
        rows: [
          { name: t("Bitta kadrga ajratilgan vaqt", "Time for one frame"), value: n(budget, 1, " ms"), share: budget / 400, tone: "quiet" },
          { name: t("Vazifa asosiy oqimni band qiladi", "The task holds the main thread"), value: n(task, 0, " ms"), share: task / 400, tone: lost ? "bad" : "good" },
        ],
        tone: lost ? "bad" : "good",
        verdict: lost === 0
          ? t("Vazifa kadrga sigʻdi, harakat silliq.", "The task fits into a frame, motion stays smooth.")
          : task > 200
            ? t(`${lost} ta kadr yoʻqoldi. Shu payt tugma bosilsa, javob 200 ms chegarasidan ham kechikadi.`, `${lost} frames lost. A click at this moment misses the 200 ms limit too.`)
            : t(`${lost} ta kadr yoʻqoldi. Vazifani boʻlaklarga ajrating.`, `${lost} ${lost === 1 ? "frame" : "frames"} lost. Split the task into parts.`),
      };
    },
  },

  idempotency: {
    title: t("Qayta urinish va ikki karra toʻlov", "Retries and double payment"),
    summary: t("Server toʻlovni bajardi, lekin javob yoʻlda yoʻqoldi. Mijoz necha marta qayta urinadi?", "The server took the payment but the reply was lost. How many times does the client retry?"),
    note: t("Eng yomon holat: har urinish serverga yetib boradi, faqat javoblar yoʻqoladi.", "The worst case: every attempt reaches the server and only the replies are lost."),
    inputs: [
      { id: "retries", name: t("Qayta urinishlar", "Retries"), min: 0, max: 5, step: 1, start: 2 },
      { id: "price", name: t("Buyurtma narxi", "Price of the order"), min: 50, max: 500, step: 10, start: 180, unit: t(" ming soʻm", " thousand soʻm") },
    ],
    run({ retries, price }) {
      const times = retries + 1;
      return {
        rows: [
          { name: t("Kalitsiz yechiladi", "Charged without a key"), value: n(price * times, 0, " ming soʻm", " thousand soʻm"), share: times / 6, tone: retries ? "bad" : "good" },
          { name: t("Idempotency-Key bilan", "With an Idempotency-Key"), value: n(price, 0, " ming soʻm", " thousand soʻm"), share: 1 / 6, tone: "good" },
        ],
        tone: retries ? "bad" : "good",
        verdict: retries
          ? t(`Kalitsiz mijozdan ${times} marta pul yechiladi. Kalit bilan server birinchi javobni qaytaradi.`, `Without a key the client pays ${times} times. With a key the server returns the first answer.`)
          : t("Birinchi urinish yetib keldi, farq yoʻq. Qayta urinishni qoʻshib koʻring.", "The first attempt was enough, no difference. Add a retry."),
      };
    },
  },

  "round-trips": {
    title: t("Birinchi baytgacha qancha yoʻl", "The way to the first byte"),
    summary: t("Server qancha uzoq boʻlsa, har borib-kelish shuncha qimmat. Masofani oʻzgartiring.", "The farther the server, the more every round trip costs. Change the distance."),
    note: t("Faqat tarmoq yoʻli hisoblangan: DNS va serverning oʻz vaqti kirmagan.", "Only the network path is counted, without DNS and the server's own time."),
    inputs: [{ id: "rtt", name: t("Borib-kelish vaqti (RTT)", "Round trip time (RTT)"), min: 5, max: 300, step: 5, start: 100, unit: MS }],
    run({ rtt }) {
      const row = (name: Text, trips: number, tone: LabRow["tone"]): LabRow => ({
        name, tone, share: (trips * rtt) / 1200, value: n(trips * rtt, 0, ` ms, ${trips} RTT`),
      });
      return {
        rows: [
          row(t("TCP + TLS 1.2"), 4, "bad"),
          row(t("TCP + TLS 1.3"), 3, "quiet"),
          row(t("HTTP/3 (QUIC)"), 2, "good"),
          row(t("Ochiq turgan ulanish", "A connection already open"), 1, "good"),
        ],
        tone: rtt > 100 ? "bad" : "good",
        verdict: t(
          `Ulanishni qayta ishlatish ${2 * rtt} ms tejaydi (TLS 1.3 ga nisbatan). CDN esa RTTʼning oʻzini kamaytiradi.`,
          `Reusing the connection saves ${2 * rtt} ms compared with TLS 1.3. A CDN makes the RTT itself shorter.`,
        ),
      };
    },
  },

  "key-exchange": {
    title: t("Umumiy kalitni oʻzingiz yarating", "Create the shared key yourself"),
    summary: t("Ikki tomonning maxfiy sonini tanlang. Tarmoqqa faqat ochiq qiymatlar chiqadi.", "Choose the secret number of each side. Only the public values go over the network."),
    note: t("p = 23, g = 5: oʻquv misoli. Haqiqiy TLSʼda sonlar shunchalik kattaki, maxfiysini topib boʻlmaydi.", "p = 23, g = 5 is a teaching example. In real TLS the numbers are so large that the secret cannot be found."),
    inputs: [
      { id: "browser", name: t("Brauzer siri", "Secret of the browser"), min: 1, max: 21, step: 1, start: 6 },
      { id: "server", name: t("Server siri", "Secret of the server"), min: 1, max: 21, step: 1, start: 15 },
    ],
    run({ browser, server }) {
      const power = (base: number, times: number) => {
        let result = 1;
        for (let i = 0; i < times; i++) result = (result * base) % 23;
        return result;
      };
      const [a, b] = [power(5, browser), power(5, server)];
      const [left, right] = [power(b, browser), power(a, server)];
      return {
        rows: [
          { name: t("Tarmoqda koʻrinadi: brauzerdan", "Seen on the network: from the browser"), value: n(a), share: a / 22, tone: "quiet" },
          { name: t("Tarmoqda koʻrinadi: serverdan", "Seen on the network: from the server"), value: n(b), share: b / 22, tone: "quiet" },
          { name: t("Brauzer hisoblagan kalit", "Key computed by the browser"), value: n(left), share: left / 22, tone: "good" },
          { name: t("Server hisoblagan kalit", "Key computed by the server"), value: n(right), share: right / 22, tone: "good" },
        ],
        tone: "good",
        verdict: left === a || left === b
          ? t(`Kalit ${left} ochiq qiymatlardan biriga tasodifan teng chiqdi. Sonlar kichikligi uchun shunday boʻladi, haqiqiy TLSʼda bunga ehtimol yoʻq hisobi.`, `The key ${left} equals one of the public values by chance. It happens because the numbers are small; in real TLS the odds are practically zero.`)
          : t(`Ikkalasida ham kalit ${left}, lekin u tarmoqdan oʻtmadi.`, `Both sides have the key ${left}, and it never crossed the network.`),
      };
    },
  },

  "little-law": {
    title: t("Server bu yukni koʻtaradimi", "Can the server carry this load"),
    summary: t("Kelish tezligi, bitta soʻrov vaqti va sigʻimni oʻzgartiring.", "Change the arrival rate, the time of one request and the capacity."),
    note: t("Littl qonuni: ichidagi soʻrovlar = kelish tezligi × oʻrtacha vaqt.", "Little's law: requests inside = arrival rate × average time."),
    inputs: [
      { id: "rate", name: t("Soʻrovlar", "Requests"), min: 10, max: 500, step: 10, start: 200, unit: t(" ta/s", "/s") },
      { id: "time", name: t("Bitta soʻrov vaqti", "Time of one request"), min: 10, max: 500, step: 10, start: 150, unit: MS },
      { id: "capacity", name: t("Birga bajara oladi", "Handles at once"), min: 5, max: 100, step: 5, start: 40, unit: t(" ta", "") },
    ],
    run({ rate, time, capacity }) {
      const inside = (rate * time) / 1000;
      const load = inside / capacity;
      const scale = Math.max(100, inside);
      return {
        rows: [
          { name: t("Ichida oʻrtacha", "Inside on average"), value: n(inside, 1, " ta", ""), share: inside / scale, tone: load >= 0.8 ? "bad" : "good" },
          { name: t("Sigʻim", "Capacity"), value: n(capacity, 0, " ta", ""), share: capacity / scale, tone: "quiet" },
        ],
        tone: load >= 0.8 ? "bad" : "good",
        verdict: load >= 1
          ? t(`Sigʻimning ${Math.round(load * 100)}% i kerak: navbat toʻxtovsiz oʻsadi.`, `It needs ${Math.round(load * 100)}% of the capacity: the queue grows without end.`)
          : load >= 0.8
            ? t(`Yuk ${Math.round(load * 100)}%. Hozircha ulguradi, lekin ozgina sakrashda kechikish keskin oshadi.`, `The load is ${Math.round(load * 100)}%. It copes for now, but a small spike makes the delay jump.`)
            : t(`Yuk ${Math.round(load * 100)}%, zaxira bor.`, `The load is ${Math.round(load * 100)}%, there is room to spare.`),
      };
    },
  },

  cache: {
    title: t("Kesh qancha yordam beradi", "How much a cache helps"),
    summary: t("Javoblarning qancha qismi keshdan topilishini oʻzgartiring.", "Change the share of answers found in the cache."),
    note: t("Keshdan oʻqish 1 ms deb olingan. Topilmasa, avval kesh, keyin baza soʻraladi.", "A cache read is taken as 1 ms. On a miss the cache is asked first and then the database."),
    inputs: [
      { id: "hit", name: t("Keshdan topildi", "Found in the cache"), min: 0, max: 99, step: 1, start: 80, unit: t("%") },
      { id: "db", name: t("Baza javobi", "Answer of the database"), min: 5, max: 200, step: 5, start: 50, unit: MS },
    ],
    run({ hit, db }) {
      const miss = (100 - hit) / 100;
      const average = 1 + miss * db;
      return {
        rows: [
          { name: t("Keshsiz", "Without a cache"), value: n(db, 0, " ms"), share: db / 201, tone: "quiet" },
          { name: t("Kesh bilan oʻrtacha", "Average with a cache"), value: n(average, 1, " ms"), share: average / 201, tone: average < db ? "good" : "bad" },
          { name: t("Bazaga yetadigan soʻrovlar", "Requests that reach the database"), value: n(100 - hit, 0, "%"), share: miss, tone: miss > 0.5 ? "bad" : "good" },
        ],
        tone: average < db ? "good" : "bad",
        verdict: average < db
          ? t(`Oʻrtacha ${formatNumber(db / average, 1, "uz")} barobar tez. Lekin har ${Math.round(1 / miss)}-soʻrov baribir ${db + 1} ms kutadi.`, `${formatNumber(db / average, 1, "en")} times faster on average. Still, one request in ${Math.round(1 / miss)} waits ${db + 1} ms.`)
          : t("Hech narsa topilmasa, kesh faqat qoʻshimcha qadam boʻladi.", "If nothing is found, the cache is only an extra step."),
      };
    },
  },

  scheduler: {
    title: t("Yadrolarni boʻlishish", "Sharing the cores"),
    summary: t("Toʻxtovsiz hisoblaydigan oqimlar soni yadrolardan oshsa, nima boʻladi?", "What happens when there are more busy threads than cores?"),
    note: t("Hamma oqim teng muhim va faqat hisob bilan band. Almashish narxi hisobga olinmagan, amalda natija biroz yomonroq.", "All threads are equally important and only calculate. The cost of switching is left out, so reality is a little worse."),
    inputs: [
      { id: "threads", name: t("Faol oqimlar", "Busy threads"), min: 1, max: 64, step: 1, start: 24 },
      { id: "cores", name: t("Yadrolar", "Cores"), min: 1, max: 16, step: 1, start: 8 },
    ],
    run({ threads, cores }) {
      const share = Math.min(1, cores / threads);
      return {
        rows: [
          { name: t("Har oqimga yadro vaqti", "Core time for each thread"), value: n(share * 100, 0, "%"), share, tone: share < 0.5 ? "bad" : "good" },
          { name: t("Band yadrolar", "Cores in use"), value: { uz: `${Math.min(cores, threads)} / ${cores}`, en: `${Math.min(cores, threads)} / ${cores}` }, share: Math.min(1, threads / cores), tone: "quiet" },
          { name: t("1 soniyalik hisob tugaydi", "One second of work takes"), value: n(1 / share, 1, " s"), share: clamp(1 / share / 16), tone: share < 0.5 ? "bad" : "good" },
        ],
        tone: share < 1 ? "bad" : "good",
        verdict: share < 1
          ? t("Oqim qoʻshish ishni tezlashtirmaydi: yadrolar band, qolganlar navbat kutadi.", "More threads do not speed up the work: the cores are full and the rest wait in turn.")
          : t("Har oqimga alohida yadro yetadi, hech kim kutmaydi.", "Every thread gets its own core and nobody waits."),
      };
    },
  },

  amdahl: {
    title: t("Koʻp yadro qayerda toʻxtaydi", "Where more cores stop helping"),
    summary: t("Dasturning boʻlinmaydigan qismini va yadrolar sonini oʻzgartiring.", "Change the part of the program that cannot be split and the number of cores."),
    note: t("Amdal qonuni: tezlanish = 1 / (s + (1 − s) / n).", "Amdahl's law: speedup = 1 / (s + (1 − s) / n)."),
    inputs: [
      { id: "cores", name: t("Yadrolar", "Cores"), min: 1, max: 128, step: 1, start: 32 },
      { id: "serial", name: t("Boʻlinmaydigan qism", "Part that cannot be split"), min: 1, max: 50, step: 1, start: 10, unit: t("%") },
    ],
    run({ cores, serial }) {
      const s = serial / 100;
      const speed = 1 / (s + (1 - s) / cores);
      const scale = Math.max(cores, 1 / s);
      return {
        rows: [
          { name: t("Orzu: har yadro toʻliq foyda beradi", "The dream: every core pays off"), value: n(cores, 0, "×"), share: cores / scale, tone: "quiet" },
          { name: t("Haqiqiy tezlanish", "Real speedup"), value: n(speed, 1, "×"), share: speed / scale, tone: speed < cores / 2 ? "bad" : "good" },
          { name: t("Cheksiz yadroda ham chegara", "The limit with endless cores"), value: n(1 / s, 1, "×"), share: 1 / s / scale, tone: "quiet" },
        ],
        tone: speed < cores / 2 ? "bad" : "good",
        verdict: t(`Yadrolar oʻrtacha ${Math.round((speed / cores) * 100)}% foyda beryapti.`, `On average the cores are ${Math.round((speed / cores) * 100)}% useful.`),
      };
    },
  },

  "memory-speed": {
    title: t("Xotira tezligi ikki sondan iborat", "Memory speed is two numbers"),
    summary: t("Kanal qoʻshing va CLʼni oʻzgartiring: biri oqimni, ikkinchisi kutishni belgilaydi.", "Add a channel and change CL: one sets the flow, the other the wait."),
    note: t("Nazariy qiymatlar. CL faqat ochiq qatordan oʻqish vaqti, toʻliq kechikish 70–100 ns atrofida.", "Theoretical values. CL covers only a read from an open row, the full delay is around 70–100 ns."),
    inputs: [
      { id: "speed", name: t("Modul tezligi", "Module speed"), min: 3200, max: 8400, step: 400, start: 5600, unit: t(" MT/s") },
      { id: "channels", name: t("Kanallar", "Channels"), min: 1, max: 4, step: 1, start: 2 },
      { id: "cl", name: t("CL, takt", "CL, cycles"), min: 16, max: 50, step: 2, start: 36 },
    ],
    run({ speed, channels, cl }) {
      const bandwidth = (speed * 8 * channels) / 1000;
      const wait = (cl / (speed / 2)) * 1000;
      return {
        rows: [
          { name: t("Oʻtkazuvchanlik", "Bandwidth"), value: n(bandwidth, 1, " GB/s"), share: bandwidth / 268.8, tone: "good" },
          { name: t("Ustun kechikishi", "Column latency"), value: n(wait, 1, " ns"), share: wait / 31.25, tone: "bad" },
        ],
        tone: "good",
        verdict: channels === 1
          ? t("Ikkinchi modul oʻtkazuvchanlikni ikki barobar oshiradi, kechikish esa oʻzgarmaydi.", "A second module doubles the bandwidth, the latency stays the same.")
          : t(`${channels} kanal oqimni ${channels} barobar oshirdi, kechikish esa bitta moduldagidek qoldi.`, `${channels} channels gave ${channels} times the flow, but the latency is that of one module.`),
      };
    },
  },

  "write-amplification": {
    title: t("Toʻla disk nega sekin", "Why a full disk is slow"),
    summary: t("Tozalanadigan blokda qancha kerakli sahifa qolganini oʻzgartiring.", "Change how many pages of a cleaned block are still needed."),
    note: t("Soddalashtirilgan hisob: 1 / (1 − kerakli sahifalar ulushi). Haqiqiy diskda yashirin zaxira joy yordam beradi.", "A simplified formula: 1 / (1 − share of needed pages). Real disks have hidden spare space that helps."),
    inputs: [{ id: "valid", name: t("Hali kerakli sahifalar", "Pages still needed"), min: 0, max: 95, step: 5, start: 50, unit: t("%") }],
    run({ valid }) {
      const written = 1 / (1 - valid / 100);
      return {
        rows: [
          { name: t("Siz yozdingiz", "You wrote"), value: n(1, 0, " GB"), share: 1 / 20, tone: "quiet" },
          { name: t("Chiplarga yozildi", "Written to the chips"), value: n(written, 1, " GB"), share: written / 20, tone: written > 3 ? "bad" : "good" },
        ],
        tone: written > 3 ? "bad" : "good",
        verdict: written > 3
          ? t(`Har 1 GB uchun yana ${formatNumber(written - 1, 1, "uz")} GB koʻchirildi: disk sekinlashadi va tezroq yemiriladi.`, `Each 1 GB moved another ${formatNumber(written - 1, 1, "en")} GB: the disk slows down and wears out sooner.`)
          : t("Boʻsh joy koʻp, tozalash arzon.", "Plenty of free space, cleaning is cheap."),
      };
    },
  },

  "token-speed": {
    title: t("Bitta GPUʼda javob tezligi", "Answer speed on one GPU"),
    summary: t("Model hajmini va aniqlikni oʻzgartiring. Har token uchun hamma ogʻirlik bir marta oʻqiladi.", "Change the size and precision of the model. Every token reads all the weights once."),
    note: t("H100 SXM: 80 GB, 3350 GB/s. Bitta soʻrov uchun nazariy yuqori chegara, KV kesh hisobga olinmagan.", "H100 SXM: 80 GB, 3350 GB/s. The theoretical maximum for one request, without the KV cache."),
    inputs: [
      { id: "params", name: t("Parametrlar", "Parameters"), min: 7, max: 120, step: 1, start: 8, unit: t(" mlrd", " billion") },
      { id: "bits", name: t("Bitta ogʻirlik", "One weight"), min: 4, max: 16, step: 4, start: 16, unit: t(" bit", " bits") },
    ],
    run({ params, bits }) {
      const size = (params * bits) / 8;
      const speed = 3350 / size;
      const fits = size <= 80;
      return {
        rows: [
          { name: t("Ogʻirliklar hajmi", "Size of the weights"), value: n(size, size < 10 ? 1 : 0, " GB"), share: clamp(size / 80), tone: fits ? "quiet" : "bad" },
          { name: t("Yuqori chegara", "Upper limit"), value: fits ? n(speed, 0, " token/s", " tokens/s") : t("sigʻmaydi", "does not fit"), share: fits ? speed / 1000 : 0, tone: "good" },
        ],
        tone: fits ? "good" : "bad",
        verdict: fits
          ? t("Aniqlikni ikki barobar kamaytirsangiz, tezlik chegarasi ikki barobar oshadi.", "Halve the precision and the speed limit doubles.")
          : t("Model 80 GB ga sigʻmaydi: bir nechta GPUʼga boʻlish yoki aniqlikni kamaytirish kerak.", "The model does not fit into 80 GB: split it between GPUs or lower the precision."),
      };
    },
  },

  temperature: {
    title: t("Harorat tanlovni qanday oʻzgartiradi", "How temperature changes the choice"),
    summary: t("“Uchrashuv soat …” gapining davomi. Haroratni oshirib koʻring.", "The next word of “The meeting is at …”. Raise the temperature."),
    note: t("Ballar misol uchun olingan: 4, 3 va 1. Ehtimol softmax bilan hisoblanadi.", "The scores are an example: 4, 3 and 1. The chances are computed with softmax."),
    inputs: [{ id: "heat", name: t("Harorat", "Temperature"), min: 0.1, max: 2, step: 0.1, start: 1 }],
    run({ heat }) {
      const words: [Text, number][] = [[t("beshda", "five"), 4], [t("oltida", "six"), 3], [t("kechqurun", "night"), 1]];
      const weights = words.map(([, score]) => Math.exp(score / heat));
      const total = weights.reduce((sum, it) => sum + it, 0);
      const chance = weights.map((it) => it / total);
      return {
        rows: words.map(([name], i) => ({ name, value: n(chance[i] * 100, 0, "%"), share: chance[i], tone: i === 0 ? "good" : "quiet" })),
        tone: "good",
        verdict: heat <= 0.5
          ? t("Model deyarli doim eng ehtimolli soʻzni tanlaydi. Kod va aniq javob uchun qulay.", "The model almost always takes the most likely word. Good for code and exact answers.")
          : heat >= 1.5
            ? t("Kam ehtimolli soʻzlarga ham imkon ochildi: matn xilma-xil, xato xavfi ham koʻproq.", "Unlikely words get a chance: the text is more varied and mistakes are more likely.")
            : t("Oʻrtacha muvozanat: birinchi soʻz ustun, lekin yagona emas.", "A middle way: the first word leads but is not the only one."),
      };
    },
  },

  wer: {
    title: t("WER qanday hisoblanadi", "How WER is computed"),
    summary: t("Xatolarni qoʻshing va foiz qanday oʻsishini koʻring.", "Add mistakes and watch the rate grow."),
    note: t("WER = (almashgan + tushib qolgan + ortiqcha) / toʻgʻri matndagi soʻzlar. Shuning uchun u 100% dan ham oshishi mumkin.", "WER = (replaced + missing + extra) / words in the correct text. That is why it can go above 100%."),
    inputs: [
      { id: "words", name: t("Toʻgʻri matndagi soʻzlar", "Words in the correct text"), min: 8, max: 60, step: 1, start: 20 },
      { id: "replaced", name: t("Almashgan", "Replaced"), min: 0, max: 4, step: 1, start: 1 },
      { id: "missing", name: t("Tushib qolgan", "Missing"), min: 0, max: 4, step: 1, start: 1 },
      { id: "extra", name: t("Ortiqcha", "Extra"), min: 0, max: 4, step: 1, start: 0 },
    ],
    run({ words, replaced, missing, extra }) {
      const errors = replaced + missing + extra;
      const rate = errors / words;
      return {
        rows: [
          { name: t("Toʻgʻri tanilgan soʻzlar", "Words recognized correctly"), value: { uz: `${words - replaced - missing} / ${words}`, en: `${words - replaced - missing} / ${words}` }, share: (words - replaced - missing) / words, tone: "quiet" },
          { name: t("WER"), value: n(rate * 100, 1, "%"), share: clamp(rate), tone: rate > 0.1 ? "bad" : "good" },
        ],
        tone: rate > 0.1 ? "bad" : "good",
        verdict: errors === 0
          ? t("Xato yoʻq.", "No mistakes.")
          : t(`${errors} ta xato. Foiz qaysi soʻz buzilganini aytmaydi: “beshda” oʻrniga “oltida” ham bitta xato.`, `${errors} ${errors === 1 ? "mistake" : "mistakes"}. The rate does not say which word broke: “six” instead of “five” is also one mistake.`),
      };
    },
  },

  "real-time-factor": {
    title: t("Ovoz uzilib qoladimi", "Will the voice break up"),
    summary: t("Ovoz uzunligi va uni yaratishga ketgan vaqtni solishtiring.", "Compare the length of the sound with the time needed to create it."),
    note: t("RTF = yaratish vaqti / ovoz uzunligi. Oqimli ijroda ovoz yaratilishi bilan qoʻyiladi.", "RTF = time to create / length of the sound. In streaming the sound plays while it is being created."),
    inputs: [
      { id: "sound", name: t("Ovoz uzunligi", "Length of the sound"), min: 1, max: 30, step: 1, start: 10, unit: t(" s") },
      { id: "work", name: t("Yaratish vaqti", "Time to create"), min: 1, max: 30, step: 1, start: 2, unit: t(" s") },
    ],
    run({ sound, work }) {
      const rtf = work / sound;
      return {
        rows: [
          { name: t("Ijro", "Playback"), value: n(sound, 0, " s"), share: sound / 30, tone: "quiet" },
          { name: t("Yaratish", "Creation"), value: n(work, 0, " s"), share: work / 30, tone: rtf >= 1 ? "bad" : "good" },
          { name: t("RTF"), value: n(rtf, 2), share: clamp(rtf), tone: rtf >= 1 ? "bad" : "good" },
        ],
        tone: rtf >= 1 ? "bad" : "good",
        verdict: rtf > 1
          ? t(`Ijro yaratishdan oʻzib ketadi: jami ${work - sound} s jimlik paydo boʻladi.`, `Playback overtakes creation: ${work - sound} s of silence appear in total.`)
          : rtf === 1
            ? t("Zaxira yoʻq: eng kichik kechikish ham eshitiladi.", "No reserve: even the smallest delay will be heard.")
            : t(`Ovoz ${formatNumber(1 / rtf, 1, "uz")} barobar tez yaralyapti, ijro uzilmaydi.`, `The sound is created ${formatNumber(1 / rtf, 1, "en")} times faster than it plays, so there are no gaps.`),
      };
    },
  },
};
