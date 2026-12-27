import type { Graph } from "./types.ts";

/** Diagrams for <VisualDiagram> and <VisualFlow>. */
export const GRAPHS: Record<string, Graph> = {
  "rag-ingestion": {
    title: { uz: "Hujjat qidiruvga qanday tayyorlanadi", en: "How a document is prepared for search" },
    summary: {
      uz: "Bu ish savoldan oldin, oldindan bajariladi. Hujjat oʻzgarsa, u uchun qayta ishga tushadi.",
      en: "This work happens before any question. It runs again for a document when that document changes.",
    },
    nodes: {
      files: {
        name: { uz: "Hujjatlar", en: "Documents" }, kind: "document", at: [0, 0],
        note: { uz: "PDF, wiki sahifa, chat tarixi, baza yozuvi. Manba qanday boʻlsa, javob ham shunday boʻladi.", en: "PDF files, wiki pages, chat history, database rows. Answers are only as good as these sources." },
      },
      parse: {
        name: { uz: "Tozalash", en: "Clean up" }, kind: "service", at: [1, 0],
        note: { uz: "Matn ajratib olinadi, menyu va kolontitullar tashlanadi. Jadvallarni alohida tekshiring, ular eng koʻp buziladi.", en: "Text is extracted, menus and page footers are dropped. Check tables separately, they break most often." },
      },
      chunk: {
        name: { uz: "Boʻlaklash", en: "Split" }, kind: "service", at: [2, 0],
        note: { uz: "Matn sarlavha va xatboshi boʻyicha boʻlaklarga boʻlinadi. Juda kichik boʻlak kontekstni yoʻqotadi, juda kattasi qidiruvni xiralashtiradi.", en: "Text is split by headings and paragraphs. Chunks that are too small lose context, too large ones blur the search." },
      },
      embed: {
        name: { uz: "Embedding modeli", en: "Embedding model" }, kind: "model", at: [3, 0],
        note: { uz: "Har boʻlakni bitta vektorga aylantiradi. Savol uchun ham aynan shu model ishlatiladi.", en: "Turns each chunk into one vector. The very same model must be used for questions." },
      },
      vectors: {
        name: { uz: "Vektor indeksi", en: "Vector index" }, kind: "store", at: [4, 0],
        note: { uz: "Yaqin vektorlarni tez topadigan indeks, masalan HNSW.", en: "An index that finds close vectors quickly, HNSW for example." },
      },
      meta: {
        name: { uz: "Matn va manba", en: "Text and source" }, kind: "store", at: [2, 1],
        note: { uz: "Boʻlakning asl matni, havolasi, sanasi va kim koʻra olishi. Vektordan matnni tiklab boʻlmaydi, shuning uchun u alohida saqlanadi.", en: "The original text of the chunk, its link, date and who may read it. A vector cannot be turned back into text, so the text is stored too." },
      },
    },
    links: [["files", "parse"], ["parse", "chunk"], ["chunk", "embed"], ["embed", "vectors"], ["chunk", "meta"]],
    steps: [
      {
        title: { uz: "Matnni ajratib olish", en: "Extract the text" },
        text: { uz: "Turli formatdagi fayllardan toza matn olinadi.", en: "Clean text is taken out of files in different formats." },
        paths: [["files", "parse"]],
      },
      {
        title: { uz: "Boʻlaklarga boʻlish", en: "Split into chunks" },
        text: { uz: "Bitta boʻlak bitta fikrni saqlasa yaxshi: qidiruv butun faylni emas, boʻlakni topadi.", en: "One chunk should hold one idea, because search returns chunks and not whole files." },
        paths: [["parse", "chunk"]],
      },
      {
        title: { uz: "Matn va manbani saqlash", en: "Keep the text and its source" },
        text: { uz: "Asl matn, havola va ruxsatlar yoziladi. Javobda manba koʻrsatish shunga tayanadi.", en: "The original text, link and permissions are stored. Citations in the answer depend on them." },
        paths: [["chunk", "meta"]],
      },
      {
        title: { uz: "Vektorni indekslash", en: "Index the vector" },
        text: { uz: "Boʻlak vektorga aylanadi va indeksga qoʻshiladi. Endi uni maʼnosi boʻyicha topish mumkin.", en: "The chunk becomes a vector and joins the index. It can now be found by meaning." },
        paths: [["chunk", "embed", "vectors"]],
      },
    ],
  },

  embedding: {
    title: { uz: "Gap vektorga qanday aylanadi", en: "How a sentence becomes a vector" },
    summary: {
      uz: "Embedding modeli matnni oʻqiydi, lekin javob yozmaydi. U sonlar qatorini qaytaradi.",
      en: "An embedding model reads text but does not write an answer. Its output is a row of numbers.",
    },
    nodes: {
      text: {
        name: { uz: "Matn", en: "Text" }, kind: "document", at: [0, 0],
        note: { uz: "“Buyurtmani qaytarish” kabi istalgan matn, model qabul qiladigan uzunlikkacha.", en: "Any text, such as “returning an order”, up to the length the model accepts." },
      },
      tokens: {
        name: { uz: "Tokenlar", en: "Tokens" }, kind: "service", at: [1, 0],
        note: { uz: "Matn lugʻatdagi boʻlaklarga ajraladi, har biriga raqam beriladi.", en: "The text is cut into pieces from a vocabulary, each with its own number." },
      },
      encoder: {
        name: { uz: "Transformer", en: "Transformer" }, kind: "model", at: [2, 0],
        note: { uz: "Har tokenga atrofidagi soʻzlarni hisobga olgan vektor beradi: “olma” meva yoki feʼl ekani shu yerda farqlanadi.", en: "Gives each token a vector that depends on the words around it, so “bank” of a river differs from a “bank” with money." },
      },
      pool: {
        name: { uz: "Birlashtirish", en: "Pooling" }, kind: "service", at: [3, 0],
        note: { uz: "Tokenlar vektorlari bittaga yigʻiladi: oʻrtachasi yoki maxsus token olinadi. Usulni model belgilaydi.", en: "Token vectors are merged into one: their mean, or one special token. The model defines which." },
      },
      vector: {
        name: { uz: "Vektor", en: "Vector" }, kind: "result", at: [4, 0],
        note: { uz: "Odatda bir necha yuz yoki bir necha ming son. Uzunligi 1 ga keltirilsa, skalyar koʻpaytma kosinus oʻxshashligiga teng boʻladi.", en: "Usually a few hundred to a few thousand numbers. Scaled to length 1, a dot product equals the cosine similarity." },
      },
    },
    links: [["text", "tokens"], ["tokens", "encoder"], ["encoder", "pool"], ["pool", "vector"]],
    steps: [
      {
        title: { uz: "Tokenlarga ajratish", en: "Split into tokens" },
        text: { uz: "Model harflarni emas, token raqamlarini oladi.", en: "The model receives token numbers, not letters." },
        paths: [["text", "tokens"]],
      },
      {
        title: { uz: "Kontekstni oʻqish", en: "Read the context" },
        text: { uz: "Eʼtibor mexanizmi har tokenni qolganlari bilan bogʻlaydi.", en: "Attention relates every token to the others." },
        paths: [["tokens", "encoder"]],
      },
      {
        title: { uz: "Bitta vektorga yigʻish", en: "Merge into one vector" },
        text: { uz: "Gap uzun yoki qisqa boʻlsin, natija bir xil uzunlikda. Shu sababli ularni solishtirish mumkin.", en: "Long or short, every sentence gives a vector of the same length, so they can be compared." },
        paths: [["encoder", "pool", "vector"]],
      },
    ],
  },

  "rag-retrieval": {
    title: { uz: "Kerakli boʻlaklar qanday tanlanadi", en: "How the right chunks are chosen" },
    summary: {
      uz: "Ikki qidiruv bir-birini toʻldiradi, keyin sekinroq, lekin aniqroq model eng yaxshilarini ajratadi.",
      en: "Two searches complement each other, then a slower but more precise model keeps the best results.",
    },
    nodes: {
      question: {
        name: { uz: "Savol", en: "Question" }, kind: "person", at: [0, 0],
        note: { uz: "Suhbat boʻlsa, savol avval mustaqil gapga aylantiriladi: “u qancha turadi?” oʻzi hech narsani topmaydi.", en: "In a chat the question is first rewritten to stand alone: “how much is it?” finds nothing by itself." },
      },
      embed: {
        name: { uz: "Embedding", en: "Embedding" }, kind: "model", at: [1, 0],
        note: { uz: "Hujjatlar uchun ishlatilgan modelning oʻzi.", en: "The same model that was used for the documents." },
      },
      vectors: {
        name: { uz: "Maʼno boʻyicha", en: "Search by meaning" }, kind: "store", at: [2, 0],
        note: { uz: "Boshqa soʻzlar bilan yozilgan, lekin maʼnosi yaqin boʻlaklarni topadi.", en: "Finds chunks that use other words for the same meaning." },
      },
      words: {
        name: { uz: "Soʻz boʻyicha", en: "Search by words" }, kind: "store", at: [1, 1],
        note: { uz: "BM25 kabi oddiy qidiruv. Mahsulot kodi, ism yoki xato raqamini vektordan yaxshiroq topadi.", en: "Classic search such as BM25. Better than vectors at product codes, names and error numbers." },
      },
      merge: {
        name: { uz: "Birlashtirish", en: "Merge" }, kind: "service", at: [3, 1],
        note: { uz: "Ikki roʻyxat oʻrinlariga qarab birlashtiriladi va ruxsati yoʻq hujjatlar chiqarib tashlanadi.", en: "Two lists are merged by rank, and documents the user may not read are removed." },
      },
      rerank: {
        name: { uz: "Qayta saralash", en: "Rerank" }, kind: "model", at: [4, 1],
        note: { uz: "Savol va boʻlakni birga oʻqib, mosligini baholaydi. Sekinroq, shuning uchun faqat oʻnlab nomzodga ishlatiladi.", en: "Reads the question together with a chunk and scores the match. Slower, so it only sees dozens of candidates." },
      },
      context: {
        name: { uz: "Kontekst", en: "Context" }, kind: "result", at: [4, 0],
        note: { uz: "Modelga beriladigan bir necha boʻlak va ularning manbalari.", en: "A few chunks with their sources, ready for the model." },
      },
    },
    links: [["question", "embed"], ["embed", "vectors"], ["question", "words"], ["vectors", "merge"], ["words", "merge"], ["merge", "rerank"], ["rerank", "context"]],
    steps: [
      {
        title: { uz: "Ikki xil qidirish", en: "Search in two ways" },
        text: { uz: "Bir vaqtda maʼno boʻyicha ham, aniq soʻz boʻyicha ham qidiriladi.", en: "Meaning and exact words are searched at the same time." },
        paths: [["question", "embed", "vectors"], ["question", "words"]],
      },
      {
        title: { uz: "Roʻyxatlarni birlashtirish", en: "Merge the lists" },
        text: { uz: "Ikkala roʻyxatda ham yuqori turgan boʻlak oldinga chiqadi.", en: "A chunk that ranks high in both lists moves to the front." },
        paths: [["vectors", "merge"], ["words", "merge"]],
      },
      {
        title: { uz: "Eng moslarini qoldirish", en: "Keep the best matches" },
        text: { uz: "Qayta saralash bir necha boʻlakni qoldiradi. Ortiqcha matn javobni yaxshilamaydi, narxni oshiradi.", en: "Reranking keeps a few chunks. Extra text raises the cost and does not improve the answer." },
        paths: [["merge", "rerank", "context"]],
      },
    ],
  },

  "rag-pipeline": {
    title: { uz: "RAG boshidan oxirigacha", en: "RAG from end to end" },
    summary: {
      uz: "Yuqori qator oldindan ishlaydi, pastkisi har savolda. Ular vektor bazasida uchrashadi.",
      en: "The top row runs in advance, the bottom row runs for every question. They meet at the vector database.",
    },
    nodes: {
      docs: {
        name: { uz: "Hujjatlar", en: "Documents" }, kind: "document", at: [0, 0],
        note: { uz: "Kompaniya bilimi. Modelni qayta oʻqitmasdan yangilanadi.", en: "The knowledge of the company. It is updated without training the model again." },
      },
      chunk: {
        name: { uz: "Boʻlaklash", en: "Split" }, kind: "service", at: [1, 0],
        note: { uz: "Hujjat maʼnoli boʻlaklarga boʻlinadi.", en: "A document is split into meaningful chunks." },
      },
      embed: {
        name: { uz: "Embedding modeli", en: "Embedding model" }, kind: "model", at: [2, 0],
        note: { uz: "Boʻlaklar va savollar uchun bitta model.", en: "One model for both chunks and questions." },
      },
      db: {
        name: { uz: "Vektor bazasi", en: "Vector database" }, kind: "store", at: [3, 0],
        note: { uz: "Vektor, matn va manbani saqlaydi, eng yaqinlarini qaytaradi.", en: "Stores vectors, text and sources, and returns the closest ones." },
      },
      user: {
        name: { uz: "Foydalanuvchi", en: "User" }, kind: "person", at: [0, 1],
        note: { uz: "Savolni oddiy tilda yozadi.", en: "Asks a question in plain language." },
      },
      app: {
        name: { uz: "Backend", en: "Backend" }, kind: "service", at: [1, 1],
        note: { uz: "Jarayonni boshqaradi: ruxsatni tekshiradi, qidiradi, promptni yigʻadi.", en: "Runs the process: checks permissions, searches, builds the prompt." },
      },
      prompt: {
        name: { uz: "Prompt", en: "Prompt" }, kind: "document", at: [3, 1],
        note: { uz: "Koʻrsatma, topilgan boʻlaklar va savol bitta matnda.", en: "Instructions, the chunks that were found and the question in one text." },
      },
      llm: {
        name: { uz: "LLM", en: "LLM" }, kind: "model", at: [4, 1],
        note: { uz: "Javobni berilgan matnga tayanib yozadi. Ogʻirliklari oʻzgarmaydi.", en: "Writes the answer from the given text. Its weights do not change." },
      },
      answer: {
        name: { uz: "Javob va manba", en: "Answer and sources" }, kind: "result", at: [4, 0],
        note: { uz: "Javob manba havolasi bilan qaytadi, foydalanuvchi uni tekshira oladi.", en: "The answer comes back with links, so the user can check it." },
      },
    },
    links: [["docs", "chunk"], ["chunk", "embed"], ["embed", "db"], ["user", "app"], ["app", "embed"], ["app", "prompt"], ["db", "prompt"], ["prompt", "llm"], ["llm", "answer"]],
    steps: [
      {
        title: { uz: "Oldindan: hujjatlarni indekslash", en: "In advance: index the documents" },
        text: { uz: "Hujjatlar boʻlaklanadi, vektorga aylanadi va bazaga yoziladi.", en: "Documents are split, turned into vectors and written to the database." },
        paths: [["docs", "chunk", "embed", "db"]],
      },
      {
        title: { uz: "Savolni vektorga aylantirish", en: "Turn the question into a vector" },
        text: { uz: "Savol oʻsha embedding modelidan oʻtadi, shuning uchun u hujjatlar bilan bitta fazoda turadi.", en: "The question goes through the same embedding model, so it lands in the same space as the documents." },
        paths: [["user", "app", "embed", "db"]],
      },
      {
        title: { uz: "Promptni yigʻish", en: "Build the prompt" },
        text: { uz: "Bazadan topilgan boʻlaklar savolga qoʻshiladi.", en: "Chunks from the database are added to the question." },
        paths: [["db", "prompt"], ["app", "prompt"]],
      },
      {
        title: { uz: "Javob yozish", en: "Write the answer" },
        text: { uz: "Model javobni shu matnga tayanib yozadi va manbalarni koʻrsatadi.", en: "The model writes the answer from this text and names its sources." },
        paths: [["prompt", "llm", "answer"]],
      },
    ],
  },

  "neural-network": {
    title: { uz: "Neyron tarmoq qanday oʻrganadi", en: "How a neural network learns" },
    summary: { uz: "Oldinga hisoblash, xatoni oʻlchash, ogʻirliklarni ozgina surish. Bu aylana juda koʻp takrorlanadi.", en: "Compute forward, measure the error, move the weights a little. This loop repeats many times." },
    nodes: {
      input: { name: { uz: "Kirish", en: "Input" }, kind: "document", at: [0, 0], note: { uz: "Rasm, matn yoki ovoz sonlar koʻrinishida beriladi.", en: "An image, text or sound, as numbers." } },
      hidden: { name: { uz: "Yashirin qatlam", en: "Hidden layer" }, kind: "model", at: [1, 0], note: { uz: "Kirishlarni ogʻirliklarga koʻpaytirib qoʻshadi, keyin nochiziqli funksiyadan oʻtkazadi.", en: "Multiplies inputs by weights, adds them up and applies a non-linear function." } },
      output: { name: { uz: "Chiqish qatlami", en: "Output layer" }, kind: "model", at: [2, 0], note: { uz: "Oxirgi qatlam javobni kerakli shaklga keltiradi.", en: "The last layer shapes the answer." } },
      guess: { name: { uz: "Taxmin", en: "Prediction" }, kind: "result", at: [3, 0], note: { uz: "Masalan: 82% mushuk.", en: "For example: 82% cat." } },
      loss: { name: { uz: "Xato", en: "Loss" }, kind: "check", at: [4, 0], note: { uz: "Taxmin toʻgʻri javobdan qancha uzoqligini bitta son bilan oʻlchaydi.", en: "Measures how far the prediction is from the truth as one number." } },
      truth: { name: { uz: "Toʻgʻri javob", en: "Right answer" }, kind: "document", at: [4, 1], note: { uz: "Oʻqitish maʼlumotidagi belgi.", en: "The label in the training data." } },
      grad: { name: { uz: "Gradient", en: "Gradient" }, kind: "service", at: [3, 1], note: { uz: "Har ogʻirlik xatoga qanday taʼsir qilganini koʻrsatadi. Oxirgi qatlamdan birinchisiga qarab hisoblanadi.", en: "Shows how each weight affected the error. It is computed from the last layer back to the first." } },
      step: { name: { uz: "Optimizator", en: "Optimizer" }, kind: "service", at: [2, 1], note: { uz: "Ogʻirliklarni xatoni kamaytiradigan tomonga ozgina suradi.", en: "Moves the weights a little in the direction that lowers the error." } },
    },
    links: [["input", "hidden"], ["hidden", "output"], ["output", "guess"], ["guess", "loss"], ["truth", "loss"], ["loss", "grad"], ["grad", "step"], ["step", "output"], ["step", "hidden"]],
    steps: [
      { title: { uz: "Oldinga hisoblash", en: "Forward pass" }, text: { uz: "Maʼlumot qatlamlardan oʻtib taxminga aylanadi.", en: "Data passes through the layers and becomes a prediction." }, paths: [["input", "hidden", "output", "guess"]] },
      { title: { uz: "Xatoni oʻlchash", en: "Measure the error" }, text: { uz: "Taxmin toʻgʻri javob bilan solishtiriladi.", en: "The prediction is compared with the right answer." }, paths: [["guess", "loss"], ["truth", "loss"]] },
      { title: { uz: "Aybni taqsimlash", en: "Share the blame" }, text: { uz: "Backpropagation xatoni har ogʻirlikka taqsimlaydi.", en: "Backpropagation assigns a share of the error to each weight." }, paths: [["loss", "grad"]] },
      { title: { uz: "Ogʻirliklarni surish", en: "Move the weights" }, text: { uz: "Kichik qadam qoʻyiladi va hammasi boshidan boshlanadi.", en: "A small step is made and everything starts again." }, paths: [["grad", "step", "output"], ["step", "hidden"]] },
    ],
  },

  "relay-command": {
    title: { uz: "“Boshlash” tugmasidan chiroqqacha", en: "From the Start button to the lamp" },
    summary: { uz: "Orqaga yoʻl yoʻq: Arduino javob qaytarmaydi. Dastur faqat baytlar yozilganini biladi.", en: "There is no way back: the Arduino does not answer. The app only knows that the bytes were written." },
    nodes: {
      cashier: { name: { uz: "Kassir", en: "Cashier" }, kind: "person", at: [0, 0], note: { uz: "Stolni boshlaydi yoki yakunlaydi. Chiroq haqida oʻylamaydi.", en: "Starts or finishes a table and does not think about lamps." } },
      db: { name: "SQLite", kind: "store", at: [1, 0], note: { uz: "Ochiq sessiyalar shu yerda. Chiroq holati alohida saqlanmaydi, u sessiyadan kelib chiqadi.", en: "Open sessions live here. The state of a lamp is not stored, it follows from the session." } },
      lights: { name: { uz: "Chiroq xizmati", en: "Lamp service" }, kind: "service", at: [2, 0], note: { uz: "Har soniyada ochiq sessiyalarni oxirgi buyruqlar bilan solishtiradi, farqini yuboradi.", en: "Every second it compares the open sessions with the last commands and sends the difference." } },
      port: { name: "COM3", kind: "queue", at: [3, 0], note: { uz: "USB orqali serial port: 9600 bod, 8N1. Xato aynan uni ochish usulida edi.", en: "A serial port over USB: 9600 baud, 8N1. The bug was in the way it was opened." } },
      arduino: { name: "Arduino", kind: "service", at: [4, 0], note: { uz: "4 baytni oʻqiydi va kerakli releni almashtiradi. Undagi dasturga tegmadim.", en: "Reads 4 bytes and switches the right relay. I did not touch its firmware." } },
      lamp: { name: { uz: "Rele va lampa", en: "Relay and lamp" }, kind: "result", at: [4, 1], note: { uz: "220 V tomoni. Lampa kuygan boʻlsa, dastur buni bilmaydi.", en: "The 220 V side. If the bulb is dead, the app does not know." } },
    },
    links: [["cashier", "db"], ["db", "lights"], ["lights", "port"], ["port", "arduino"], ["arduino", "lamp"]],
    steps: [
      { title: { uz: "Sessiya ochiladi", en: "A session opens" }, text: { uz: "Stol bazada “ochiq” boʻladi. Hisob shu paytdan yuradi, chiroq ishlasa ham, ishlamasa ham.", en: "The table becomes “open” in the database. The bill runs from now on, with or without the lamp." }, paths: [["cashier", "db"]] },
      { title: { uz: "Farq topiladi", en: "The difference is found" }, text: { uz: "Xizmat stol ochiq, chirogʻiga esa “oʻch” deyilganini koʻradi.", en: "The service sees an open table whose lamp was last told to be off." }, paths: [["db", "lights"]] },
      { title: { uz: "4 bayt ketadi", en: "Four bytes leave" }, text: { uz: "AA 01 03 55: 3-stol chirogʻini yoq.", en: "AA 01 03 55: light the lamp of table 3." }, paths: [["lights", "port", "arduino"]] },
      { title: { uz: "Rele almashadi", en: "The relay switches" }, text: { uz: "Chiroq yonadi. Buyruq yoʻlda yoʻqolsa, 30 soniyadan keyingi takror uni tuzatadi.", en: "The lamp lights up. If the command was lost, the repeat 30 seconds later mends it." }, paths: [["arduino", "lamp"]] },
    ],
  },
  "request-lifecycle": {
    title: { uz: "Soʻrovning yoʻli", en: "The life of a request" },
    summary: { uz: "Havolani bosgandan sahifa ochilguncha nima ishlaydi.", en: "What works between a click and an open page." },
    nodes: {
      browser: { name: { uz: "Brauzer", en: "Browser" }, kind: "person", at: [0, 0], note: { uz: "Manzilni tahlil qiladi, avval oʻz keshini tekshiradi.", en: "Parses the address and checks its own cache first." } },
      dns: { name: "DNS", kind: "service", at: [0, 1], note: { uz: "Domen nomini IP manzilga aylantiradi. Javob keshlanadi.", en: "Turns a domain name into an IP address. The answer is cached." } },
      cdn: { name: "CDN", kind: "store", at: [1, 0], note: { uz: "Rasm, stil va skriptlarni foydalanuvchiga yaqin serverdan beradi.", en: "Serves images, styles and scripts from a server near the user." } },
      balancer: { name: { uz: "Balanslagich", en: "Load balancer" }, kind: "service", at: [2, 0], note: { uz: "Soʻrovni ishlayotgan serverlardan biriga yuboradi.", en: "Sends the request to one of the healthy servers." } },
      backend: { name: "Backend", kind: "service", at: [3, 0], note: { uz: "Foydalanuvchini tekshiradi, mantiqni bajaradi, javobni yigʻadi.", en: "Checks the user, runs the logic and builds the response." } },
      cache: { name: { uz: "Kesh", en: "Cache" }, kind: "store", at: [3, 1], note: { uz: "Tez-tez soʻraladigan javobni xotirada saqlaydi.", en: "Keeps frequently requested answers in memory." } },
      db: { name: { uz: "Baza", en: "Database" }, kind: "store", at: [4, 0], note: { uz: "Doimiy maʼlumot. Keshda topilmaganda murojaat qilinadi.", en: "Permanent data. It is asked when the cache has no answer." } },
    },
    links: [["browser", "dns"], ["browser", "cdn"], ["cdn", "balancer"], ["balancer", "backend"], ["backend", "cache"], ["backend", "db"]],
    steps: [
      { title: { uz: "Manzilni topish", en: "Find the address" }, text: { uz: "Brauzer DNSʼdan IP manzilni oladi.", en: "The browser gets the IP address from DNS." }, paths: [["browser", "dns"], ["dns", "browser"]] },
      { title: { uz: "Serverga yetib borish", en: "Reach the server" }, text: { uz: "CDNʼda tayyor javob boʻlmasa, soʻrov ichkariga oʻtadi.", en: "If the CDN has no ready answer, the request goes further in." }, paths: [["browser", "cdn", "balancer", "backend"]] },
      { title: { uz: "Maʼlumotni olish", en: "Get the data" }, text: { uz: "Avval kesh, topilmasa baza.", en: "The cache first, then the database." }, paths: [["backend", "cache"], ["backend", "db"]] },
      { title: { uz: "Javob qaytarish", en: "Send the response" }, text: { uz: "Javob oʻsha yoʻl bilan qaytadi, brauzer sahifani chizadi.", en: "The response returns the same way and the browser draws the page." }, paths: [["backend", "balancer", "cdn", "browser"]] },
    ],
  },

  microservices: {
    title: { uz: "Mikroservislarda bitta buyurtma", en: "One order in microservices" },
    summary: { uz: "Shoshilinch ish darhol, qolgani navbat orqali bajariladi.", en: "Urgent work is done at once, the rest goes through a queue." },
    nodes: {
      client: { name: "Frontend", kind: "person", at: [0, 0], note: { uz: "Faqat gateway bilan gaplashadi.", en: "Talks only to the gateway." } },
      gateway: { name: "API gateway", kind: "service", at: [1, 0], note: { uz: "Yagona kirish nuqtasi: yoʻnaltirish, limit, log.", en: "The single entry point: routing, limits, logs." } },
      auth: { name: { uz: "Auth xizmati", en: "Authentication" }, kind: "check", at: [1, 1], note: { uz: "Token haqiqiyligini va foydalanuvchi huquqini tekshiradi.", en: "Checks the token and what the user may do." } },
      orders: { name: { uz: "Buyurtmalar", en: "Orders" }, kind: "service", at: [2, 0], note: { uz: "Oʻz bazasiga ega mustaqil servis.", en: "An independent service with its own database." } },
      ordersDb: { name: { uz: "Buyurtma bazasi", en: "Orders database" }, kind: "store", at: [3, 0], note: { uz: "Boshqa servislar unga toʻgʻridan-toʻgʻri kirmaydi.", en: "Other services never touch it directly." } },
      queue: { name: { uz: "Xabarlar navbati", en: "Message queue" }, kind: "queue", at: [2, 1], note: { uz: "Qabul qiluvchi vaqtincha ishlamasa ham xabarni saqlaydi. Xabar ikki marta kelishi mumkin, buni hisobga oling.", en: "Keeps the message while a receiver is down. A message may arrive twice, so plan for it." } },
      payments: { name: { uz: "Toʻlov", en: "Payments" }, kind: "service", at: [3, 1], note: { uz: "Navbatdan oʻqiydi, toʻlovni bir marta yechadi.", en: "Reads from the queue and charges exactly once." } },
      bank: { name: { uz: "Toʻlov bazasi", en: "Payments database" }, kind: "store", at: [4, 1], note: { uz: "Toʻlovlar tarixi.", en: "The history of payments." } },
    },
    links: [["client", "gateway"], ["gateway", "auth"], ["gateway", "orders"], ["orders", "ordersDb"], ["orders", "queue"], ["queue", "payments"], ["payments", "bank"]],
    steps: [
      { title: { uz: "Kirish va tekshiruv", en: "Entry and check" }, text: { uz: "Gateway soʻrovni qabul qiladi va foydalanuvchini tekshiradi.", en: "The gateway accepts the request and checks the user." }, paths: [["client", "gateway", "auth"]] },
      { title: { uz: "Buyurtmani saqlash", en: "Save the order" }, text: { uz: "Buyurtma yoziladi, foydalanuvchi darhol javob oladi.", en: "The order is written and the user gets an answer at once." }, paths: [["gateway", "orders", "ordersDb"]] },
      { title: { uz: "Xabar qoldirish", en: "Leave a message" }, text: { uz: "“Buyurtma yaratildi” xabari navbatga tushadi.", en: "An “order created” message goes to the queue." }, paths: [["orders", "queue"]] },
      { title: { uz: "Toʻlovni bajarish", en: "Take the payment" }, text: { uz: "Toʻlov servisi oʻz tezligida ishlaydi va natijani yozadi.", en: "The payment service works at its own pace and writes the result." }, paths: [["queue", "payments", "bank"]] },
    ],
  },
};
