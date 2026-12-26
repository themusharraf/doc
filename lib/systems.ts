import type { Text } from "./i18n";
import type { Zone } from "./zones";

/** Pictures on top of the nodes, drawn by components/system-stage/shader.ts. */
export const KINDS = [
  "chip", "cells", "cores", "wave", "spectrum", "bars", "rows", "rack",
  "cipher", "pages", "screen", "net", "pipeline", "globe", "table", "clock", "lock",
] as const;
export type Kind = (typeof KINDS)[number];

/** "ask" is a request, "reply" an answer, "fail" something that went wrong. */
export const TONES = ["ask", "reply", "fail"] as const;
export type Tone = (typeof TONES)[number];

export type Node = {
  at: [column: number, row: number];
  kind: Kind;
  name: string | Text;
  /** Article of the System section that explains this node. */
  article?: string;
};

/** Nodes that a signal visits one after another. */
export type Flow = { path: string[]; tone?: Tone };

export type Step = {
  title: Text;
  text: Text;
  flows: Flow[];
  /** Nodes that work without any signal. */
  busy?: string[];
  /** Part of the system this step is about; its topics are listed under the text. */
  zone?: Zone;
};

export type System = {
  nodes: Record<string, Node>;
  /** "corner" links run along the row of the first node and turn once. */
  links: [from: string, to: string, shape?: "corner"][];
  steps: Step[];
  /** Time for one step, when it has more to read than usual. */
  seconds?: number;
};

const t = (uz: string, en: string): Text => ({ uz, en });

export const SYSTEMS: Record<string, System> = {
  map: {
    nodes: {
      frontend: { at: [0, 1], kind: "screen", name: "Frontend", article: "frontend" },
      http: { at: [1, 0], kind: "globe", name: "HTTP", article: "http" },
      https: { at: [1, 2], kind: "cipher", name: "HTTPS", article: "https" },
      server: { at: [2, 1], kind: "rack", name: "Server", article: "server" },
      api: { at: [3, 0], kind: "table", name: "API", article: "api" },
      backend: { at: [3, 1], kind: "rows", name: "Backend", article: "backend" },
      os: { at: [3, 2], kind: "clock", name: "OS", article: "os" },
      cpu: { at: [4, 0], kind: "pipeline", name: "CPU", article: "cpu" },
      ram: { at: [4, 1], kind: "cells", name: "RAM", article: "ram" },
      ssd: { at: [4, 2], kind: "pages", name: "SSD", article: "ssd" },
      gpu: { at: [5, 1], kind: "cores", name: "GPU", article: "gpu" },
      stt: { at: [6, 0], kind: "spectrum", name: "STT", article: "stt" },
      llm: { at: [6, 1], kind: "net", name: "LLM", article: "llm" },
      tts: { at: [6, 2], kind: "wave", name: "TTS", article: "tts" },
    },
    links: [
      ["frontend", "http"], ["frontend", "https"], ["http", "server"], ["https", "server"],
      ["server", "api"], ["server", "backend"], ["server", "os"], ["api", "cpu"],
      ["backend", "ram"], ["os", "ssd"], ["cpu", "gpu"], ["ram", "gpu"], ["ssd", "gpu"],
      ["gpu", "stt"], ["gpu", "llm"], ["gpu", "tts"],
    ],
    seconds: 11,
    steps: [
      {
        zone: "network",
        title: t("Tarmoq: bosish yoʻlga chiqadi", "Network: a click sets off"),
        text: t(
          "Brauzer bosishni soʻrovga aylantiradi. Avval ulanish ochiladi, HTTPS kalit kelishadi, keyin soʻrovning oʻzi ketadi. Server 100 ms uzoqda boʻlsa, yangi ulanishda birinchi javobgacha kamida 300 ms oʻtadi.",
          "The browser turns a click into a request. First a connection opens, HTTPS agrees on a key, and then the request itself leaves. If the server is 100 ms away, a new connection needs at least 300 ms before the first answer.",
        ),
        flows: [{ path: ["frontend", "http", "server"] }, { path: ["frontend", "https", "server"] }],
      },
      {
        zone: "software",
        title: t("Dastur: qaror qabul qilinadi", "Software: a decision is made"),
        text: t(
          "API soʻrov shartnomaga mosligini tekshiradi, backend qoidalarni qoʻllaydi va bazaga yozadi. OS shu paytda protsessor vaqti va xotirani yuzlab dastur orasida boʻlishtirib turadi.",
          "The API checks that the request fits the contract, the backend applies the rules and writes to the database. Meanwhile the OS shares processor time and memory between hundreds of programs.",
        ),
        flows: [{ path: ["server", "api"] }, { path: ["server", "backend"] }, { path: ["server", "os"] }],
      },
      {
        zone: "hardware",
        title: t("Qurilma: buyruqlar bajariladi", "Hardware: instructions run"),
        text: t(
          "Har qator kod oxirida CPU buyruqlariga aylanadi. Yaqin keshdan oʻqish 4 takt, RAMʼdan oʻqish esa yuzlab takt oladi, SSD undan ham uzoq. Shuning uchun tezlikni koʻpincha hisob emas, maʼlumotning yoʻli belgilaydi.",
          "Every line of code ends up as CPU instructions. Reading from the nearest cache takes 4 cycles, from RAM hundreds, and the SSD is farther still. That is why speed is often set by the path of the data and not by the maths.",
        ),
        flows: [{ path: ["api", "cpu"] }, { path: ["backend", "ram"] }, { path: ["os", "ssd"] }],
      },
      {
        zone: "ai",
        title: t("Sunʼiy intellekt: GPU ishga tushadi", "AI: the GPU takes over"),
        text: t(
          "Model ogʻirliklari GPU xotirasiga yuklanadi va minglab yadro bir xil hisobni birga bajaradi. STT ovozni matnga aylantiradi, LLM javobni tokenma-token yozadi, TTS uni ovoz qilib oʻqiydi.",
          "The weights of the model are loaded into GPU memory and thousands of cores do the same maths together. STT turns speech into text, the LLM writes an answer token by token and TTS reads it aloud.",
        ),
        flows: [{ path: ["ram", "gpu", "stt"] }, { path: ["ram", "gpu", "llm"] }, { path: ["ram", "gpu", "tts"] }],
      },
    ],
  },

  frontend: {
    nodes: {
      html: { at: [0, 0], kind: "rows", name: "HTML" },
      css: { at: [0, 2], kind: "rows", name: "CSS" },
      dom: { at: [1, 0], kind: "net", name: "DOM" },
      js: { at: [1, 1], kind: "pipeline", name: "JavaScript" },
      cssom: { at: [1, 2], kind: "table", name: "CSSOM" },
      tree: { at: [2, 1], kind: "net", name: t("Render daraxti", "Render tree") },
      layout: { at: [3, 1], kind: "screen", name: t("Joylashuv", "Layout") },
      paint: { at: [4, 1], kind: "cores", name: t("Chizish", "Paint") },
      screen: { at: [5, 1], kind: "screen", name: t("Ekran", "Screen") },
    },
    links: [
      ["html", "dom"], ["css", "cssom"], ["js", "dom"], ["dom", "tree"], ["cssom", "tree"],
      ["tree", "layout"], ["layout", "paint"], ["paint", "screen"],
    ],
    steps: [
      {
        title: t("HTML oʻqiladi", "HTML is parsed"),
        text: t("Brauzer HTML matnini teglar daraxtiga, yaʼni DOMʼga aylantiradi.", "The browser turns the HTML text into a tree of elements, the DOM."),
        flows: [{ path: ["html", "dom"] }],
      },
      {
        title: t("CSS oʻqiladi", "CSS is parsed"),
        text: t("Uslublar CSSOMʼga yigʻiladi. U tayyor boʻlmaguncha brauzer odatda sahifani chizmaydi.", "Styles are collected into the CSSOM. Until it is ready the browser normally paints nothing."),
        flows: [{ path: ["css", "cssom"] }],
      },
      {
        title: t("JavaScript ishlaydi", "JavaScript runs"),
        text: t("Kod DOMʼni oʻzgartiradi: tugmani yoqadi, roʻyxatga yangi qator qoʻshadi.", "Code changes the DOM: it enables a button or adds a row to a list."),
        flows: [{ path: ["js", "dom"], tone: "reply" }],
      },
      {
        title: t("Oʻrni hisoblanadi", "Layout"),
        text: t("DOM va CSSOM birlashadi, keyin har elementning oʻrni va oʻlchami topiladi.", "The DOM and CSSOM are combined, then every element gets its position and size."),
        flows: [{ path: ["dom", "tree", "layout"] }, { path: ["cssom", "tree", "layout"] }],
      },
      {
        title: t("Kadr chiziladi", "A frame is drawn"),
        text: t("Qatlamlar chizilib, bitta kadrga yigʻiladi. 60 Hz ekranda bunga 16,7 ms bor.", "Layers are painted and combined into one frame. A 60 Hz screen allows 16.7 ms for it."),
        flows: [{ path: ["layout", "paint", "screen"], tone: "reply" }],
      },
    ],
  },

  api: {
    nodes: {
      web: { at: [0, 0], kind: "screen", name: t("Sayt", "Website") },
      mobile: { at: [0, 1], kind: "screen", name: t("Mobil ilova", "Mobile app") },
      partner: { at: [0, 2], kind: "rack", name: t("Hamkor tizim", "Partner system") },
      gateway: { at: [1, 1], kind: "lock", name: t("Ruxsat", "Access check") },
      endpoint: { at: [2, 1], kind: "table", name: "Endpoint" },
      logic: { at: [3, 1], kind: "pipeline", name: t("Mantiq", "Logic") },
      data: { at: [4, 1], kind: "pages", name: t("Baza", "Database") },
    },
    links: [
      ["web", "gateway"], ["mobile", "gateway"], ["partner", "gateway"],
      ["gateway", "endpoint"], ["endpoint", "logic"], ["logic", "data"],
    ],
    steps: [
      {
        title: t("Bitta shartnoma", "One contract"),
        text: t("Sayt, ilova va hamkor bir xil manzilga bir xil shaklda soʻrov yuboradi.", "The website, the app and the partner send the same kind of request to the same address."),
        flows: [{ path: ["web", "gateway"] }, { path: ["mobile", "gateway"] }, { path: ["partner", "gateway"] }],
      },
      {
        title: t("Ruxsat tekshiriladi", "Access is checked"),
        text: t("Token tekshiriladi. Kim ekaningiz nomaʼlum boʻlsa 401, ruxsat boʻlmasa 403 qaytadi.", "The token is checked. An unknown caller gets 401, a caller without permission gets 403."),
        flows: [{ path: ["gateway", "mobile"], tone: "fail" }],
        busy: ["gateway"],
      },
      {
        title: t("Maʼlumot tekshiriladi", "Input is checked"),
        text: t("Endpoint maydonlar va turlarni shartnoma bilan solishtiradi. Mos kelmasa, 400 yoki 422.", "The endpoint compares fields and types with the contract. A mismatch gives 400 or 422."),
        flows: [{ path: ["mobile", "gateway", "endpoint"] }],
      },
      {
        title: t("Ish bajariladi", "The work is done"),
        text: t("Mantiq qoidalarni qoʻllaydi va bazaga murojaat qiladi. Mijoz buni koʻrmaydi.", "The logic applies the rules and talks to the database. The client does not see this part."),
        flows: [{ path: ["endpoint", "logic", "data"] }],
      },
      {
        title: t("Javob qaytadi", "The answer returns"),
        text: t("Status kodi va JSON qaytadi. Ichki tuzilma oʻzgarsa ham, javob shakli oʻzgarmaydi.", "A status code and JSON come back. The inside may change, the shape of the answer may not."),
        flows: [{ path: ["data", "logic", "endpoint", "gateway", "mobile"], tone: "reply" }],
      },
    ],
  },

  http: {
    nodes: {
      browser: { at: [0, 1], kind: "screen", name: t("Brauzer", "Browser") },
      dns: { at: [1, 0], kind: "globe", name: "DNS" },
      cdn: { at: [2, 1], kind: "cells", name: t("CDN kesh", "CDN cache") },
      server: { at: [3, 1], kind: "rack", name: t("Server", "Server") },
      app: { at: [4, 1], kind: "rows", name: t("Dastur", "Application") },
    },
    links: [["browser", "dns"], ["browser", "cdn"], ["cdn", "server"], ["server", "app"]],
    steps: [
      {
        title: t("Manzil topiladi", "Finding the address"),
        text: t("DNS domen nomini IP manzilga aylantiradi. Javob bir muddat keshda turadi.", "DNS turns the domain name into an IP address. The answer is cached for a while."),
        flows: [{ path: ["browser", "dns"] }, { path: ["dns", "browser"], tone: "reply" }],
      },
      {
        title: t("Ulanish ochiladi", "Opening a connection"),
        text: t("HTTP/1.1 va HTTP/2 TCP ustida, HTTP/3 esa UDP ustidagi QUICʼda ishlaydi.", "HTTP/1.1 and HTTP/2 run on TCP, HTTP/3 runs on QUIC over UDP."),
        flows: [{ path: ["browser", "cdn"] }, { path: ["cdn", "browser"], tone: "reply" }],
      },
      {
        title: t("Soʻrov ketadi", "The request is sent"),
        text: t("Soʻrovda metod, yoʻl va sarlavhalar bor: GET /tizim/http. Nusxasi boʻlsa, CDN oʻzi javob beradi.", "A request has a method, a path and headers: GET /tizim/http. With a copy, the CDN answers itself."),
        flows: [{ path: ["browser", "cdn"] }],
      },
      {
        title: t("Server javob tayyorlaydi", "The server prepares it"),
        text: t("Keshda nusxa boʻlmasa, soʻrov asosiy serverga boradi va dastur javob yaratadi.", "Without a cached copy the request goes to the origin server, where the application builds the answer."),
        flows: [{ path: ["cdn", "server", "app"] }],
      },
      {
        title: t("Javob keladi", "The response arrives"),
        text: t("Status kodi, sarlavhalar va tana keladi. Cache-Control uni qancha saqlashni aytadi.", "A status code, headers and a body arrive. Cache-Control says how long to keep them."),
        flows: [{ path: ["app", "server", "cdn", "browser"], tone: "reply" }],
      },
    ],
  },

  https: {
    nodes: {
      browser: { at: [0, 1], kind: "screen", name: t("Brauzer", "Browser") },
      browserKey: { at: [0, 0], kind: "lock", name: t("Umumiy kalit", "Shared key") },
      roots: { at: [0, 2], kind: "table", name: t("Ishonchli CAʼlar", "Trusted CAs") },
      network: { at: [1, 1], kind: "cipher", name: t("Ochiq tarmoq", "Open network") },
      server: { at: [2, 1], kind: "rack", name: "Server" },
      serverKey: { at: [2, 0], kind: "lock", name: t("Umumiy kalit", "Shared key") },
      certificate: { at: [2, 2], kind: "rows", name: t("Sertifikat", "Certificate") },
    },
    links: [
      ["browser", "browserKey"], ["browser", "roots"], ["browser", "network"],
      ["network", "server"], ["server", "serverKey"], ["server", "certificate"],
    ],
    steps: [
      {
        title: t("Salomlashuv", "Client hello"),
        text: t("Brauzer qoʻllaydigan shifrlarini va kalit almashish uchun ochiq qismini yuboradi.", "The browser sends the ciphers it supports and its public part of the key exchange."),
        flows: [{ path: ["browser", "network", "server"] }],
      },
      {
        title: t("Umumiy kalit", "Shared key"),
        text: t("Server oʻz ochiq qismini qaytaradi. Ikki tomon bir xil kalitni alohida hisoblaydi.", "The server returns its own public part. Both sides compute the same key separately."),
        flows: [
          { path: ["server", "network", "browser", "browserKey"], tone: "reply" },
          { path: ["server", "serverKey"], tone: "reply" },
        ],
      },
      {
        title: t("Sertifikat", "Certificate"),
        text: t("Server sertifikat va imzoni yuboradi. TLS 1.3 da ular shifrlangan holda keladi.", "The server sends its certificate and a signature. In TLS 1.3 they arrive already encrypted."),
        flows: [{ path: ["certificate", "server", "network", "browser"], tone: "reply" }],
      },
      {
        title: t("Tekshiruv", "Verification"),
        text: t("Brauzer imzoni, domen nomini, muddatni va ishonchli CAʼgacha boʻlgan zanjirni tekshiradi.", "The browser checks the signature, the domain, the dates and the chain up to a trusted CA."),
        flows: [{ path: ["browser", "roots"] }],
      },
      {
        title: t("Shifrlangan suhbat", "Encrypted traffic"),
        text: t("Endi HTTP shu kalit bilan shifrlanadi. Tarmoqdagi kuzatuvchi mazmunni oʻqiy olmaydi.", "Now HTTP is encrypted with this key. Someone watching the network cannot read the content."),
        flows: [
          { path: ["browser", "network", "server"] },
          { path: ["server", "network", "browser"], tone: "reply" },
        ],
        busy: ["browserKey", "serverKey"],
      },
    ],
  },

  server: {
    nodes: {
      clients: { at: [0, 1], kind: "globe", name: t("Mijozlar", "Clients") },
      balancer: { at: [1, 1], kind: "bars", name: t("Balanslovchi", "Load balancer") },
      one: { at: [2, 0], kind: "rack", name: t("1-server", "Server 1") },
      two: { at: [2, 1], kind: "rack", name: t("2-server", "Server 2") },
      three: { at: [2, 2], kind: "rack", name: t("3-server", "Server 3") },
      database: { at: [3, 1], kind: "table", name: t("Baza", "Database") },
      replica: { at: [4, 1], kind: "pages", name: t("Baza nusxasi", "Replica") },
    },
    links: [
      ["clients", "balancer"], ["balancer", "one"], ["balancer", "two"], ["balancer", "three"],
      ["one", "database"], ["two", "database"], ["three", "database"], ["database", "replica"],
    ],
    steps: [
      {
        title: t("Soʻrovlar keladi", "Requests arrive"),
        text: t("Server 443-portda kutadi. Mijozlar unga bitta umumiy manzil orqali murojaat qiladi.", "The server listens on port 443. Clients reach it through one shared address."),
        flows: [{ path: ["clients", "balancer"] }],
      },
      {
        title: t("Yuk boʻlinadi", "Load is shared"),
        text: t("Balanslovchi soʻrovlarni ishlab turgan serverlar orasida taqsimlaydi.", "The load balancer spreads requests over the servers that are up."),
        flows: [{ path: ["balancer", "one"] }, { path: ["balancer", "two"] }, { path: ["balancer", "three"] }],
      },
      {
        title: t("Soʻrov bajariladi", "Requests are handled"),
        text: t("Jarayon soʻrovni oʻqiydi va bazadan maʼlumot oladi. Vaqtning koʻpi kutishga ketadi.", "A process reads the request and asks the database. Most of the time is spent waiting."),
        flows: [{ path: ["one", "database"] }, { path: ["two", "database"] }, { path: ["three", "database"] }],
      },
      {
        title: t("Server yiqiladi", "A server fails"),
        text: t("3-server tekshiruvga javob bermadi. Yangi soʻrovlar endi faqat qolgan ikkitasiga boradi.", "Server 3 missed its health check. New requests now go only to the other two."),
        flows: [
          { path: ["three", "balancer"], tone: "fail" },
          { path: ["balancer", "one"] },
          { path: ["balancer", "two"] },
        ],
      },
      {
        title: t("Maʼlumot nusxalanadi", "Data is copied"),
        text: t("Yozuv ikkinchi bazaga ham boradi. Asosiysi ishdan chiqsa, nusxa oʻrnini egallaydi.", "Writes also go to a second database. If the primary fails, the replica can take over."),
        flows: [{ path: ["database", "replica"], tone: "reply" }],
      },
    ],
  },

  backend: {
    nodes: {
      client: { at: [0, 1], kind: "screen", name: t("Mijoz", "Client") },
      router: { at: [1, 1], kind: "lock", name: t("Kirish nuqtasi", "Entry point") },
      cache: { at: [2, 0], kind: "cells", name: t("Kesh", "Cache") },
      logic: { at: [2, 1], kind: "pipeline", name: t("Biznes mantiq", "Business logic") },
      queue: { at: [2, 2], kind: "bars", name: t("Navbat", "Queue") },
      database: { at: [3, 1], kind: "table", name: t("Baza", "Database") },
      worker: { at: [3, 2], kind: "rack", name: t("Fon ishchisi", "Worker") },
      mail: { at: [4, 2], kind: "globe", name: t("Email xizmati", "Email service") },
    },
    links: [
      ["client", "router"], ["router", "logic"], ["logic", "cache"], ["logic", "database"],
      ["logic", "queue"], ["queue", "worker"], ["worker", "mail"],
    ],
    steps: [
      {
        title: t("Kirish", "Entry"),
        text: t("Soʻrov kerakli funksiyaga yoʻnaltiriladi, foydalanuvchi va kiritilgan maʼlumot tekshiriladi.", "The request is routed to the right function, and the user and the input are checked."),
        flows: [{ path: ["client", "router", "logic"] }],
      },
      {
        title: t("Avval kesh", "Cache first"),
        text: t("Javob keshda boʻlsa, bazaga bormaydi. Boʻlmasa, bazadan olinib keshga yoziladi.", "If the answer is cached, the database is skipped. Otherwise it is read and then cached."),
        flows: [{ path: ["logic", "cache"] }, { path: ["cache", "logic"], tone: "reply" }],
      },
      {
        title: t("Tranzaksiya", "Transaction"),
        text: t("Buyurtma va qoldiq birga oʻzgaradi. Bittasi oʻtmasa, ikkalasi ham bekor boʻladi.", "The order and the stock change together. If one fails, both are undone."),
        flows: [{ path: ["logic", "database"] }],
      },
      {
        title: t("Tez javob", "A quick answer"),
        text: t("Sekin ish navbatga qoʻyiladi va foydalanuvchi uni kutmasdan javob oladi.", "Slow work goes to a queue, and the user gets an answer without waiting for it."),
        flows: [{ path: ["logic", "queue"] }, { path: ["logic", "router", "client"], tone: "reply" }],
      },
      {
        title: t("Fon ishi", "Background work"),
        text: t("Ishchi email yuboradi. Xato boʻlsa, qayta urinadi. Shuning uchun ish takrorga chidamli boʻlishi kerak.", "A worker sends the email and retries on failure, so the job must be safe to repeat."),
        flows: [{ path: ["queue", "worker", "mail"] }],
      },
    ],
  },

  os: {
    nodes: {
      browser: { at: [0, 0], kind: "screen", name: t("Brauzer", "Browser") },
      editor: { at: [0, 1], kind: "rows", name: t("Muharrir", "Editor") },
      player: { at: [0, 2], kind: "wave", name: t("Pleyer", "Player") },
      calls: { at: [1, 1], kind: "lock", name: t("Tizim chaqiruvi", "System calls") },
      scheduler: { at: [2, 0], kind: "clock", name: t("Rejalashtirgich", "Scheduler") },
      memory: { at: [2, 1], kind: "table", name: t("Xotira boshqaruvi", "Memory manager") },
      files: { at: [2, 2], kind: "net", name: t("Fayl tizimi", "File system") },
      cpu: { at: [3, 0], kind: "pipeline", name: "CPU" },
      ram: { at: [3, 1], kind: "cells", name: "RAM" },
      ssd: { at: [3, 2], kind: "pages", name: "SSD" },
    },
    links: [
      ["browser", "calls"], ["editor", "calls"], ["player", "calls"], ["calls", "scheduler"],
      ["calls", "memory"], ["calls", "files"], ["scheduler", "cpu"], ["memory", "ram"], ["files", "ssd"],
    ],
    steps: [
      {
        title: t("Dastur soʻraydi", "A program asks"),
        text: t("Dastur qurilmaga oʻzi tega olmaydi. U tizim chaqiruvi orqali yadrodan soʻraydi.", "A program cannot touch the hardware itself. It asks the kernel with a system call."),
        flows: [{ path: ["browser", "calls"] }, { path: ["editor", "calls"] }, { path: ["player", "calls"] }],
      },
      {
        title: t("CPU vaqti", "CPU time"),
        text: t("Rejalashtirgich oqimlarni yadrolarga navbat bilan qoʻyadi. Almashish millisekundlarda boʻladi.", "The scheduler puts threads on the cores in turns, switching within milliseconds."),
        flows: [{ path: ["calls", "scheduler", "cpu"] }],
      },
      {
        title: t("Xotira", "Memory"),
        text: t("Har jarayon oʻz virtual manzillarini koʻradi. Sahifa jadvali ularni RAMʼga bogʻlaydi.", "Each process sees its own virtual addresses. Page tables map them to RAM."),
        flows: [{ path: ["calls", "memory", "ram"] }],
      },
      {
        title: t("Fayl", "Files"),
        text: t("Fayl tizimi nomni diskdagi bloklarga aylantiradi. Tez-tez oʻqilgani RAMʼda saqlanadi.", "The file system turns a name into blocks on the disk. Often-read data stays in RAM."),
        flows: [{ path: ["calls", "files", "ssd"] }],
      },
      {
        title: t("Uzilish", "Interrupt"),
        text: t("Disk tayyor boʻlganda CPUʼga signal beradi. Yadro kutib turgan dasturni uygʻotadi.", "When the disk is ready it signals the CPU. The kernel wakes the program that was waiting."),
        flows: [{ path: ["ssd", "files", "calls", "editor"], tone: "reply" }],
      },
    ],
  },

  cpu: {
    nodes: {
      ram: { at: [0, 1], kind: "cells", name: "RAM" },
      shared: { at: [1, 1], kind: "cells", name: t("L2 va L3 kesh", "L2 and L3 cache") },
      code: { at: [2, 0], kind: "rows", name: t("Buyruq keshi", "Code cache") },
      data: { at: [2, 2], kind: "table", name: t("Maʼlumot keshi", "Data cache") },
      decode: { at: [3, 0], kind: "pipeline", name: t("Dekoder", "Decoder") },
      registers: { at: [3, 2], kind: "bars", name: t("Registrlar", "Registers") },
      units: { at: [4, 1], kind: "cores", name: t("Hisob bloklari", "Execution units") },
    },
    links: [
      ["ram", "shared"], ["shared", "code"], ["shared", "data"], ["code", "decode"],
      ["data", "registers"], ["decode", "units"], ["registers", "units"],
    ],
    steps: [
      {
        title: t("Olish", "Fetch"),
        text: t("Yadro navbatdagi buyruqlarni keshdan oladi. Shart boʻlsa, qaysi tomonga ketishini taxmin qiladi.", "The core fetches the next instructions from cache and guesses which way a branch will go."),
        flows: [{ path: ["code", "decode"] }],
      },
      {
        title: t("Dekodlash", "Decode"),
        text: t("Buyruq ichki mayda amallarga ajratiladi va boʻsh hisob blokiga beriladi.", "An instruction is split into small internal operations and sent to a free unit."),
        flows: [{ path: ["decode", "units"] }],
      },
      {
        title: t("Maʼlumot kutiladi", "Waiting for data"),
        text: t("Son keshda boʻlmasa, RAMʼdan keladi. Bu yuzlab takt davom etishi mumkin.", "A value that is not in cache comes from RAM. That can take hundreds of cycles."),
        flows: [{ path: ["ram", "shared", "data", "registers"], tone: "fail" }],
      },
      {
        title: t("Bajarish", "Execute"),
        text: t("Bir nechta blok birga hisoblaydi. Maʼlumoti tayyor buyruq navbatni kutmaydi.", "Several units work at once. An instruction whose data is ready does not wait in line."),
        flows: [{ path: ["registers", "units"] }],
        busy: ["units"],
      },
      {
        title: t("Yozish", "Write back"),
        text: t("Natija registrga, keyin keshga yoziladi. Tashqaridan hammasi tartib bilan bajarilgandek koʻrinadi.", "The result goes to a register, later to cache. From outside, everything looks done in order."),
        flows: [{ path: ["units", "registers", "data"], tone: "reply" }],
      },
    ],
  },

  ram: {
    nodes: {
      controller: { at: [0, 1], kind: "pipeline", name: t("Kontroller", "Controller") },
      decoder: { at: [1, 0], kind: "bars", name: t("Qator tanlagich", "Row decoder") },
      cells: { at: [2, 0], kind: "cells", name: t("Yacheykalar", "Memory cells") },
      buffer: { at: [2, 1], kind: "rows", name: t("Qator buferi", "Row buffer") },
      refresh: { at: [3, 1], kind: "clock", name: t("Yangilash", "Refresh") },
    },
    links: [["controller", "decoder"], ["decoder", "cells"], ["cells", "buffer"], ["buffer", "controller"], ["refresh", "cells"]],
    steps: [
      {
        title: t("Qator ochiladi", "A row is opened"),
        text: t("Kontroller manzilni bank, qator va ustunga ajratadi, keyin butun qatorni ochadi.", "The controller splits the address into bank, row and column, then opens the whole row."),
        flows: [{ path: ["controller", "decoder", "cells"] }],
      },
      {
        title: t("Buferga oʻtadi", "Into the buffer"),
        text: t("Kondensatorlardagi kuchsiz zaryad kuchaytiriladi va qator buferga tushadi.", "The tiny charge in the capacitors is amplified, and the row lands in the buffer."),
        flows: [{ path: ["cells", "buffer"] }],
      },
      {
        title: t("Ustun oʻqiladi", "A column is read"),
        text: t("Kerakli baytlar paket boʻlib qaytadi. Shu qatordagi keyingi oʻqish ancha tez.", "The needed bytes return as a burst. The next read from the same row is much faster."),
        flows: [{ path: ["buffer", "controller"], tone: "reply" }],
      },
      {
        title: t("Qator yopiladi", "The row is closed"),
        text: t("Boshqa qator kerak boʻlsa, avval joriysi yopiladi. Tasodifiy oʻqish shu sababli sekinroq.", "Another row needs the current one to be closed first. That is why random reads are slower."),
        flows: [{ path: ["buffer", "cells"], tone: "fail" }],
      },
      {
        title: t("Zaryad yangilanadi", "Charge is refreshed"),
        text: t("Zaryad sizib chiqadi. Har qator DDR4 da 64 ms, DDR5 da 32 ms ichida bir marta yangilanadi.", "Charge leaks away. Every row is refreshed once in 64 ms in DDR4 and once in 32 ms in DDR5."),
        flows: [{ path: ["refresh", "cells"], tone: "reply" }],
      },
    ],
  },

  ssd: {
    nodes: {
      os: { at: [0, 1], kind: "clock", name: "OS" },
      controller: { at: [1, 1], kind: "pipeline", name: t("Kontroller", "Controller") },
      map: { at: [1, 0], kind: "table", name: t("Manzil jadvali", "Address map") },
      one: { at: [2, 0], kind: "pages", name: t("1-NAND chip", "NAND chip 1") },
      two: { at: [2, 1], kind: "pages", name: t("2-NAND chip", "NAND chip 2") },
      three: { at: [2, 2], kind: "pages", name: t("3-NAND chip", "NAND chip 3") },
      spare: { at: [3, 1], kind: "cells", name: t("Boʻsh blok", "Free block") },
    },
    links: [["os", "controller"], ["controller", "map"], ["controller", "one"], ["controller", "two"], ["controller", "three"], ["two", "spare"]],
    steps: [
      {
        title: t("Buyruq keladi", "A command arrives"),
        text: t("OS oʻqish va yozish buyruqlarini NVMe navbatlariga qoʻyadi, SSD ularni birga bajaradi.", "The OS puts read and write commands into NVMe queues, and the SSD works on many at once."),
        flows: [{ path: ["os", "controller"] }],
      },
      {
        title: t("Manzil topiladi", "Address lookup"),
        text: t("OS bergan manzil haqiqiy joy emas. Jadval uning qaysi chip va sahifada ekanini aytadi.", "The address from the OS is not the real place. The map tells which chip and page hold it."),
        flows: [{ path: ["controller", "map"] }, { path: ["map", "controller"], tone: "reply" }],
      },
      {
        title: t("Birga oʻqiladi", "Parallel access"),
        text: t("Maʼlumot chiplarga tarqatilgan, shuning uchun bir nechta chip bir vaqtda ishlaydi.", "Data is spread over the chips, so several of them work at the same time."),
        flows: [
          { path: ["one", "controller", "os"], tone: "reply" },
          { path: ["two", "controller", "os"], tone: "reply" },
          { path: ["three", "controller", "os"], tone: "reply" },
        ],
      },
      {
        title: t("Yangi joyga yozish", "Writing elsewhere"),
        text: t("Toʻla sahifa ustiga yozib boʻlmaydi. Yangi nusxa boʻsh sahifaga tushadi, eskisi bekor boʻladi.", "A used page cannot be overwritten. The new copy goes to a free page, the old one becomes stale."),
        flows: [{ path: ["os", "controller", "three"] }, { path: ["controller", "map"] }],
      },
      {
        title: t("Tozalash", "Clean-up"),
        text: t("Kerakli sahifalar boʻsh blokka koʻchiriladi, keyin eski blok butunligicha oʻchiriladi.", "Pages still in use are moved to a free block, then the old block is erased as a whole."),
        flows: [{ path: ["two", "spare"], tone: "fail" }],
      },
    ],
  },

  gpu: {
    nodes: {
      cpu: { at: [0, 1], kind: "pipeline", name: "CPU" },
      scheduler: { at: [1, 1], kind: "clock", name: t("Ish taqsimlagich", "Work scheduler") },
      one: { at: [2, 0], kind: "cores", name: t("1-hisob bloki", "Compute unit 1") },
      two: { at: [2, 1], kind: "cores", name: t("2-hisob bloki", "Compute unit 2") },
      many: { at: [2, 2], kind: "cores", name: t("132-hisob bloki", "Compute unit 132") },
      cache: { at: [3, 1], kind: "table", name: t("L2 kesh", "L2 cache") },
      memory: { at: [4, 1], kind: "cells", name: t("HBM xotira", "HBM memory") },
    },
    links: [
      ["cpu", "scheduler"], ["scheduler", "one"], ["scheduler", "two"], ["scheduler", "many"],
      ["one", "cache"], ["two", "cache"], ["many", "cache"], ["cache", "memory"],
    ],
    steps: [
      {
        title: t("CPU ish beradi", "The CPU sends work"),
        text: t("CPU maʼlumotni GPU xotirasiga yuboradi va qaysi dasturni ishga tushirishni aytadi.", "The CPU copies data to GPU memory and says which program to start."),
        flows: [{ path: ["cpu", "scheduler"] }],
      },
      {
        title: t("Ish boʻlinadi", "Work is divided"),
        text: t("Taqsimlagich minglab oqimni hisob bloklariga tarqatadi. H100 (SXM) da bunday blok 132 ta.", "The scheduler spreads thousands of threads over the compute units. An H100 (SXM) has 132."),
        flows: [{ path: ["scheduler", "one"] }, { path: ["scheduler", "two"] }, { path: ["scheduler", "many"] }],
      },
      {
        title: t("Maʼlumot keladi", "Data arrives"),
        text: t("Sonlar kristall yonidagi HBMʼdan L2 kesh orqali yadrolarga yetib boradi.", "Numbers travel from the HBM next to the die through the L2 cache to the cores."),
        flows: [
          { path: ["memory", "cache", "one"], tone: "reply" },
          { path: ["memory", "cache", "two"], tone: "reply" },
          { path: ["memory", "cache", "many"], tone: "reply" },
        ],
      },
      {
        title: t("Bitta buyruq, 32 oqim", "One instruction, 32 threads"),
        text: t("Guruhdagi 32 oqim bir xil buyruqni har xil sonlar ustida birga bajaradi.", "A group of 32 threads runs the same instruction together on different numbers."),
        flows: [],
        busy: ["one", "two", "many"],
      },
      {
        title: t("Natija yoziladi", "Results are stored"),
        text: t("Natija xotiraga qaytadi. Koʻp AI hisobida tezlikni aynan shu xotira yoʻli cheklaydi.", "Results go back to memory. In many AI workloads this path sets the speed limit."),
        flows: [
          { path: ["one", "cache", "memory"] },
          { path: ["two", "cache", "memory"] },
          { path: ["many", "cache", "memory"] },
        ],
      },
    ],
  },

  llm: {
    nodes: {
      text: { at: [0, 1], kind: "rows", name: t("Savol", "Prompt") },
      tokens: { at: [1, 1], kind: "table", name: t("Tokenlar", "Tokens") },
      attention: { at: [2, 1], kind: "net", name: t("Eʼtibor", "Attention") },
      cache: { at: [2, 2], kind: "cells", name: t("KV kesh", "KV cache") },
      mlp: { at: [3, 1], kind: "cores", name: t("MLP qatlam", "MLP layer") },
      chances: { at: [4, 1], kind: "bars", name: t("Ehtimollar", "Probabilities") },
      answer: { at: [4, 0], kind: "rows", name: t("Javob", "Answer") },
    },
    links: [
      ["text", "tokens"], ["tokens", "attention"], ["attention", "mlp"], ["attention", "cache"],
      ["mlp", "chances"], ["chances", "answer"], ["answer", "tokens", "corner"],
    ],
    steps: [
      {
        title: t("Matn boʻlinadi", "Text is split"),
        text: t("Matn tokenlarga ajratiladi. Har token raqamga, keyin sonlar vektoriga aylanadi.", "Text is cut into tokens. Each token becomes a number, then a vector."),
        flows: [{ path: ["text", "tokens"] }],
      },
      {
        title: t("Eʼtibor", "Attention"),
        text: t("Har token oʻzidan oldingi tokenlarga qarab, qaysi biri muhimligini hisoblaydi.", "Each token looks at the tokens before it and works out which of them matter."),
        flows: [{ path: ["tokens", "attention"] }, { path: ["attention", "cache"] }],
      },
      {
        title: t("Qatlamlar", "Layers"),
        text: t("Eʼtibor va MLP juftligi oʻnlab marta takrorlanadi. Vektorlar har safar aniqlashadi.", "Attention and MLP repeat dozens of times, refining the vectors each time."),
        flows: [{ path: ["attention", "mlp"] }],
        busy: ["attention", "mlp"],
      },
      {
        title: t("Keyingi token", "The next token"),
        text: t("Model lugʻatdagi har token uchun ehtimol beradi, ulardan bittasi tanlanadi.", "The model gives a probability to every token in its vocabulary, and one is chosen."),
        flows: [{ path: ["mlp", "chances", "answer"], tone: "reply" }],
      },
      {
        title: t("Takrorlash", "Repeat"),
        text: t("Yangi token boshiga qaytadi va hammasi qaytadan. KV kesh eski hisobni takrorlamaydi.", "The new token goes back to the start. The KV cache saves the work already done."),
        flows: [{ path: ["answer", "tokens", "attention"], tone: "reply" }, { path: ["cache", "attention"] }],
      },
    ],
  },

  stt: {
    nodes: {
      microphone: { at: [0, 1], kind: "wave", name: t("Mikrofon", "Microphone") },
      vad: { at: [0, 0], kind: "bars", name: t("Nutq bormi? (VAD)", "Speech? (VAD)") },
      spectrum: { at: [1, 1], kind: "spectrum", name: t("Mel-spektrogramma", "Mel spectrogram") },
      encoder: { at: [2, 1], kind: "net", name: t("Kodlovchi", "Encoder") },
      decoder: { at: [3, 1], kind: "bars", name: t("Dekoder", "Decoder") },
      text: { at: [4, 1], kind: "rows", name: t("Matn", "Text") },
    },
    links: [["microphone", "vad"], ["microphone", "spectrum"], ["spectrum", "encoder"], ["encoder", "decoder"], ["decoder", "text"]],
    steps: [
      {
        title: t("Ovoz raqamga aylanadi", "Sound becomes numbers"),
        text: t("Mikrofon havo bosimini oʻlchaydi. Nutq modellariga odatda sekundiga 16 000 oʻlchov beriladi.", "The microphone measures air pressure. Speech models usually get 16,000 samples a second."),
        flows: [{ path: ["microphone", "vad"] }],
        busy: ["microphone"],
      },
      {
        title: t("Ovoz surati", "A picture of sound"),
        text: t("Har 10 ms da qaysi chastota qancha kuchli ekani hisoblanadi. Natija rasmga oʻxshaydi.", "Every 10 ms the strength of each frequency is computed. The result looks like a picture."),
        flows: [{ path: ["microphone", "spectrum"] }],
      },
      {
        title: t("Kodlovchi tinglaydi", "The encoder listens"),
        text: t("Neyron tarmoq har boʻlakni atrofidagi tovushlar bilan birga oʻqiydi.", "A neural network reads each piece together with the sounds around it."),
        flows: [{ path: ["spectrum", "encoder"] }],
        busy: ["encoder"],
      },
      {
        title: t("Dekoder tanlaydi", "The decoder chooses"),
        text: t("Dekoder tovushga va oldingi soʻzlarga qarab, eng ehtimolli matnni tanlaydi.", "The decoder picks the most likely text from the sound and the words before it."),
        flows: [{ path: ["encoder", "decoder"] }],
      },
      {
        title: t("Matn chiqadi", "Text appears"),
        text: t("Oqimli tizim matnni gap tugamasdan beradi va keyingi soʻzlarga qarab tuzatib boradi.", "A streaming system shows text before the sentence ends and corrects it as more words come."),
        flows: [{ path: ["decoder", "text"], tone: "reply" }],
      },
    ],
  },

  tts: {
    nodes: {
      text: { at: [0, 1], kind: "rows", name: t("Matn", "Text") },
      normal: { at: [1, 1], kind: "table", name: t("Oʻqilishi", "Reading") },
      sample: { at: [1, 0], kind: "globe", name: t("Ovoz namunasi", "Voice profile") },
      acoustic: { at: [2, 1], kind: "spectrum", name: t("Akustik model", "Acoustic model") },
      vocoder: { at: [3, 1], kind: "net", name: t("Vokoder", "Vocoder") },
      speaker: { at: [4, 1], kind: "wave", name: t("Karnay", "Speaker") },
    },
    links: [["text", "normal"], ["normal", "acoustic"], ["sample", "acoustic"], ["acoustic", "vocoder"], ["vocoder", "speaker"]],
    steps: [
      {
        title: t("Matn tayyorlanadi", "Text is prepared"),
        text: t("“5 kg” yozuvi “besh kilogramm” boʻlib yoziladi, keyin tovushlarga ajratiladi.", "“5 kg” is written out as “five kilograms”, then split into sounds."),
        flows: [{ path: ["text", "normal"] }],
      },
      {
        title: t("Ovoz tanlanadi", "A voice is chosen"),
        text: t("Soʻzlovchining tembri vektor sifatida beriladi. Matn oʻsha-oʻsha, ovoz boshqa.", "The speaker's timbre is given as a vector. The text stays the same, the voice changes."),
        flows: [{ path: ["sample", "acoustic"] }],
      },
      {
        title: t("Ohang rejasi", "Melody and timing"),
        text: t("Akustik model har tovushning davomiyligi va ohangini topib, spektrogramma chizadi.", "The acoustic model finds the length and pitch of each sound and draws a spectrogram."),
        flows: [{ path: ["normal", "acoustic"] }],
        busy: ["acoustic"],
      },
      {
        title: t("Toʻlqin yasaladi", "The wave is built"),
        text: t("Vokoder spektrogrammani toʻlqinga aylantiradi: sekundiga, masalan, 24 000 nuqta.", "The vocoder turns the spectrogram into a wave: 24,000 points a second, for example."),
        flows: [{ path: ["acoustic", "vocoder"] }],
        busy: ["vocoder"],
      },
      {
        title: t("Ovoz eshitiladi", "Sound plays"),
        text: t("Birinchi boʻlak tayyor boʻlishi bilan yangraydi, qolgani ijro davomida yaratiladi.", "The first piece plays as soon as it is ready, the rest is made during playback."),
        flows: [{ path: ["vocoder", "speaker"], tone: "reply" }],
      },
    ],
  },
};
