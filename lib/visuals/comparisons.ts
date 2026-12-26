import type { Comparison } from "./types.ts";

export const COMPARISONS: Comparison[] = [
  {
    left: "RAG", right: "Fine-tuning",
    title: { uz: "RAG yoki fine-tuning", en: "RAG or fine-tuning" },
    summary: { uz: "RAG modelga nima bilishni beradi, fine-tuning qanday javob berishni oʻrgatadi.", en: "RAG gives the model something to know, fine-tuning teaches it how to respond." },
    rows: [
      { name: { uz: "Nima oʻzgaradi", en: "What changes" }, left: { uz: "Prompt ichidagi maʼlumot", en: "The information in the prompt" }, right: { uz: "Modelning ogʻirliklari", en: "The weights of the model" } },
      { name: { uz: "Yangi maʼlumot", en: "New information" }, left: { uz: "Hujjat qayta indekslansa, yetadi", en: "Indexing the document again is enough" }, right: { uz: "Qayta oʻqitish kerak", en: "Needs another training run" } },
      { name: { uz: "Manba koʻrsatish", en: "Citing sources" }, left: { uz: "Mumkin, boʻlaklar maʼlum", en: "Possible, the chunks are known" }, right: { uz: "Ishonchli usuli yoʻq", en: "No reliable way" } },
      { name: { uz: "Har soʻrov narxi", en: "Cost of a request" }, left: { uz: "Prompt uzayadi, qidiruv qoʻshiladi", en: "A longer prompt plus a search" }, right: { uz: "Prompt qisqa boʻlishi mumkin", en: "The prompt can be short" } },
    ],
    cases: [
      { name: { uz: "Narxlar har kuni oʻzgaradi", en: "Prices change every day" }, pick: "left", why: { uz: "Yangi narx indekslanishi bilan javobda paydo boʻladi.", en: "A new price appears in answers as soon as it is indexed." } },
      { name: { uz: "Javob doim bir xil uslubda boʻlsin", en: "Answers must keep one style" }, pick: "right", why: { uz: "Uslub va format misollardan yaxshi oʻrganiladi. Avval oddiy koʻrsatma yetmasligini tekshiring.", en: "Style and format are learned well from examples. First check that plain instructions are not enough." } },
      { name: { uz: "Soha tili murakkab, hujjatlar ham koʻp", en: "Special language and many documents" }, pick: "both", why: { uz: "Fine-tuning tilni, RAG faktlarni beradi. RAGʼdan boshlash osonroq.", en: "Fine-tuning gives the language, RAG gives the facts. RAG is the easier start." } },
    ],
  },
  {
    left: "SQL", right: "NoSQL",
    title: { uz: "SQL yoki NoSQL", en: "SQL or NoSQL" },
    summary: { uz: "NoSQL bitta texnologiya emas: hujjat, kalit-qiymat, ustunli va graf bazalar bir-biridan ancha farq qiladi.", en: "NoSQL is not one technology: document, key-value, wide-column and graph databases differ a lot." },
    rows: [
      { name: { uz: "Tuzilish", en: "Structure" }, left: { uz: "Jadval va oldindan belgilangan sxema", en: "Tables with a schema set in advance" }, right: { uz: "Koʻpincha moslashuvchan sxema", en: "Usually a flexible schema" } },
      { name: { uz: "Bogʻlanishlar", en: "Relations" }, left: { uz: "JOIN va tashqi kalitlar", en: "JOIN and foreign keys" }, right: { uz: "Maʼlumot koʻpincha birga saqlanadi", en: "Related data is often stored together" } },
      { name: { uz: "Tranzaksiya", en: "Transactions" }, left: { uz: "Bir nechta jadval boʻylab ACID", en: "ACID across several tables" }, right: { uz: "Bazaga bogʻliq, baʼzilarida cheklangan", en: "Depends on the database, limited in some" } },
      { name: { uz: "Kengaytirish", en: "Scaling" }, left: { uz: "Oʻqish nusxalari oson, yozishni boʻlish qiyinroq", en: "Read replicas are easy, splitting writes is harder" }, right: { uz: "Koʻpchiligi boʻlinishga moʻljallangan", en: "Many are designed to be split" } },
    ],
    cases: [
      { name: { uz: "Toʻlov va buyurtmalar", en: "Payments and orders" }, pick: "left", why: { uz: "Tranzaksiya va bogʻlanishlar yaxlitlikni saqlaydi.", en: "Transactions and relations keep the data consistent." } },
      { name: { uz: "Sessiya va kesh", en: "Sessions and cache" }, pick: "right", why: { uz: "Kalit boʻyicha tez oʻqish kerak, bogʻlanish yoʻq.", en: "Fast reads by key, no relations." } },
      { name: { uz: "Aniq bilmayman", en: "Not sure yet" }, pick: "left", why: { uz: "Koʻp loyihaga PostgreSQL yetadi, unda JSON ham bor.", en: "PostgreSQL is enough for most projects and it stores JSON too." } },
    ],
  },
  {
    left: "CPU", right: "GPU",
    title: { uz: "CPU yoki GPU", en: "CPU or GPU" },
    summary: { uz: "CPU bitta ishni tez tugatadi, GPU bir xil ishlarning koʻpini birga bajaradi.", en: "A CPU finishes one task quickly, a GPU does many similar tasks together." },
    rows: [
      { name: { uz: "Yadrolar", en: "Cores" }, left: { uz: "Kam va kuchli", en: "Few and powerful" }, right: { uz: "Minglab va sodda", en: "Thousands of simple ones" } },
      { name: { uz: "Kristall joyi", en: "Die area" }, left: { uz: "Koʻp qismi kesh va boshqaruvga", en: "Mostly cache and control" }, right: { uz: "Koʻp qismi hisob bloklariga", en: "Mostly compute units" } },
      { name: { uz: "Xotirani kutganda", en: "While waiting for memory" }, left: { uz: "Kesh va taxmin bilan kutishni kamaytiradi", en: "Shortens the wait with caches and prediction" }, right: { uz: "Boshqa tayyor oqimlarga oʻtadi", en: "Switches to other threads that are ready" } },
      { name: { uz: "Kuchli tomoni", en: "Strength" }, left: { uz: "Shartlar va ketma-ket mantiq", en: "Branches and sequential logic" }, right: { uz: "Bir xil amalni katta massivga qoʻllash", en: "One operation over a large array" } },
      { name: { uz: "Xotira", en: "Memory" }, left: { uz: "Katta hajm, past kechikish", en: "Large, with low latency" }, right: { uz: "Kichikroq hajm, yuqori oʻtkazuvchanlik", en: "Smaller, with high bandwidth" } },
    ],
    cases: [
      { name: { uz: "Veb-server", en: "Web server" }, pick: "left", why: { uz: "Koʻp kutish va shartlar, kam hisob.", en: "Lots of waiting and branching, little maths." } },
      { name: { uz: "Neyron tarmoqni oʻqitish", en: "Training a neural network" }, pick: "right", why: { uz: "Matritsa koʻpaytirish parallel bajariladi.", en: "Matrix multiplication runs in parallel." } },
      { name: { uz: "LLM xizmati", en: "Serving an LLM" }, pick: "both", why: { uz: "GPU modelni hisoblaydi, CPU tarmoq va tokenlashtirishni bajaradi.", en: "The GPU runs the model, the CPU handles the network and tokenization." } },
    ],
  },
  {
    left: "REST", right: "GraphQL",
    title: { uz: "REST yoki GraphQL", en: "REST or GraphQL" },
    summary: { uz: "RESTʼda javob shaklini server, GraphQLʼda mijoz belgilaydi.", en: "With REST the server decides the shape of the response, with GraphQL the client does." },
    rows: [
      { name: { uz: "Manzillar", en: "Endpoints" }, left: { uz: "Har resurs uchun alohida", en: "One for each resource" }, right: { uz: "Odatda bitta", en: "Usually a single one" } },
      { name: { uz: "Javob hajmi", en: "Response size" }, left: { uz: "Ortiqcha yoki yetishmaydigan maydon boʻlishi mumkin", en: "May have too many or too few fields" }, right: { uz: "Faqat soʻralgan maydonlar", en: "Only the requested fields" } },
      { name: { uz: "Kesh", en: "Caching" }, left: { uz: "HTTP keshi tayyor ishlaydi", en: "HTTP caching works out of the box" }, right: { uz: "Qoʻshimcha ish kerak", en: "Needs extra work" } },
      { name: { uz: "Xavf", en: "Risk" }, left: { uz: "Koʻp ketma-ket soʻrov", en: "Many requests in a row" }, right: { uz: "Ogʻir soʻrov va N+1 muammosi", en: "Heavy queries and the N+1 problem" } },
    ],
    cases: [
      { name: { uz: "Ochiq API", en: "Public API" }, pick: "left", why: { uz: "Sodda, keshlanadi, hammaga tanish.", en: "Simple, cacheable and familiar to everyone." } },
      { name: { uz: "Koʻp ekranli mobil ilova", en: "Mobile app with many screens" }, pick: "right", why: { uz: "Har ekran oʻziga kerakli maydonlarni bitta soʻrovda oladi.", en: "Each screen gets the fields it needs in one request." } },
    ],
  },
  {
    left: "Monolith", right: "Microservices",
    title: { uz: "Monolit yoki mikroservislar", en: "Monolith or microservices" },
    summary: { uz: "Mikroservis kodni emas, jamoalarni ajratadi va evaziga tarmoq muammolarini olib keladi.", en: "Microservices separate teams more than code, and bring network problems in return." },
    rows: [
      { name: { uz: "Joylash", en: "Deployment" }, left: { uz: "Hammasi birga", en: "Everything together" }, right: { uz: "Har servis alohida", en: "Each service on its own" } },
      { name: { uz: "Chaqiruv", en: "Calls" }, left: { uz: "Funksiya, tez va ishonchli", en: "A function, fast and reliable" }, right: { uz: "Tarmoq, kechikadi va uzilishi mumkin", en: "The network, slower and may fail" } },
      { name: { uz: "Tranzaksiya", en: "Transactions" }, left: { uz: "Bitta bazada oddiy", en: "Simple, in one database" }, right: { uz: "Servislararo, murakkab", en: "Across services, complex" } },
      { name: { uz: "Kengaytirish", en: "Scaling" }, left: { uz: "Butun ilova nusxalanadi", en: "The whole application is copied" }, right: { uz: "Faqat yuklangan qism", en: "Only the busy part" } },
    ],
    cases: [
      { name: { uz: "Yangi mahsulot, kichik jamoa", en: "New product, small team" }, pick: "left", why: { uz: "Chegaralar hali nomaʼlum, tez oʻzgartirish muhimroq.", en: "The boundaries are still unknown and quick changes matter more." } },
      { name: { uz: "Koʻp jamoa bir-birini kutib qolmoqda", en: "Many teams block each other" }, pick: "right", why: { uz: "Alohida joylash jamoalarni mustaqil qiladi.", en: "Separate deployments make the teams independent." } },
    ],
  },
  {
    left: "SSR", right: "CSR",
    title: { uz: "SSR yoki CSR", en: "SSR or CSR" },
    summary: { uz: "HTML serverda yoki brauzerda yigʻiladi. Farq birinchi koʻrinish va server ishida.", en: "HTML is built on the server or in the browser. The difference is the first view and the work of the server." },
    rows: [
      { name: { uz: "Birinchi koʻrinish", en: "First view" }, left: { uz: "Mazmun birinchi javobda keladi", en: "The content comes with the first response" }, right: { uz: "JavaScript yuklanib, ishlagach", en: "After JavaScript loads and runs" } },
      { name: { uz: "Keyingi oʻtishlar", en: "Next pages" }, left: { uz: "Yangi HTML yoki maʼlumot soʻraladi", en: "New HTML or data is requested" }, right: { uz: "Tez, faqat maʼlumot soʻraladi", en: "Fast, only data is requested" } },
      { name: { uz: "Server ishi", en: "Server work" }, left: { uz: "Har soʻrovda HTML yigʻadi", en: "Builds HTML for every request" }, right: { uz: "Fayl va maʼlumot beradi", en: "Serves files and data" } },
      { name: { uz: "Qidiruv tizimlari", en: "Search engines" }, left: { uz: "Mazmunni darhol koʻradi", en: "See the content at once" }, right: { uz: "JavaScriptʼni bajarishi kerak", en: "Have to run the JavaScript" } },
    ],
    cases: [
      { name: { uz: "Doʻkon sahifasi", en: "A shop page" }, pick: "left", why: { uz: "Mazmun tez koʻrinishi va qidiruvda chiqishi kerak.", en: "The content must appear fast and be found in search." } },
      { name: { uz: "Ichki boshqaruv paneli", en: "An internal dashboard" }, pick: "right", why: { uz: "Qidiruv kerak emas, foydalanuvchi uni soatlab ochiq tutadi.", en: "No search needed and people keep it open for hours." } },
      { name: { uz: "Doʻkon va jonli savat", en: "A shop with a live cart" }, pick: "both", why: { uz: "Sahifa serverda yigʻiladi, savat brauzerda ishlaydi.", en: "The page is built on the server, the cart works in the browser." } },
    ],
  },
  {
    left: "Container", right: "VM",
    title: { uz: "Konteyner yoki virtual mashina", en: "Container or virtual machine" },
    summary: { uz: "Konteyner yadroni boʻlishadi, virtual mashina oʻz yadrosini olib keladi.", en: "A container shares the kernel, a virtual machine brings its own." },
    rows: [
      { name: { uz: "Yadro", en: "Kernel" }, left: { uz: "Asosiy tizim bilan umumiy", en: "Shared with the host" }, right: { uz: "Alohida", en: "Its own" } },
      { name: { uz: "Ishga tushish", en: "Start" }, left: { uz: "Oddiy jarayondek tez", en: "As fast as a normal process" }, right: { uz: "Butun tizim yuklanadi", en: "A whole system boots" } },
      { name: { uz: "Ajratish", en: "Isolation" }, left: { uz: "Namespace va cgroup", en: "Namespaces and cgroups" }, right: { uz: "Protsessorning virtuallash imkoniyati", en: "Virtualization support of the processor" } },
      { name: { uz: "Zaif joyi", en: "Weak point" }, left: { uz: "Yadrodagi xato hammaga taʼsir qiladi", en: "A kernel bug affects everyone" }, right: { uz: "Koʻproq xotira va joy oladi", en: "Takes more memory and space" } },
    ],
    cases: [
      { name: { uz: "Oʻz xizmatlaringizni joylash", en: "Running your own services" }, pick: "left", why: { uz: "Tez ishga tushadi, bir serverga koʻp sigʻadi.", en: "They start fast and many fit on one server." } },
      { name: { uz: "Begona kodni ishlatish", en: "Running code from strangers" }, pick: "right", why: { uz: "Umumiy yadro bu yerda ortiqcha xavf.", en: "A shared kernel is an extra risk here." } },
      { name: { uz: "Bulutdagi Kubernetes", en: "Kubernetes in the cloud" }, pick: "both", why: { uz: "Konteynerlar odatda virtual mashinalar ichida yuradi.", en: "Containers usually run inside virtual machines." } },
    ],
  },
  {
    left: "SRAM", right: "DRAM",
    title: { uz: "SRAM yoki DRAM", en: "SRAM or DRAM" },
    summary: { uz: "Ikkalasi ham elektrsiz unutadi. Biri tez va qimmat, ikkinchisi zich va arzon.", en: "Both forget without power. One is fast and expensive, the other dense and cheap." },
    rows: [
      { name: { uz: "Bitta bit", en: "One bit" }, left: { uz: "Odatda oltita tranzistor", en: "Usually six transistors" }, right: { uz: "Bitta tranzistor va kondensator", en: "One transistor and a capacitor" } },
      { name: { uz: "Yangilash", en: "Refresh" }, left: { uz: "Kerak emas", en: "Not needed" }, right: { uz: "Har qator muntazam qayta yoziladi", en: "Every row is rewritten regularly" } },
      { name: { uz: "Oʻqish", en: "Reading" }, left: { uz: "Maʼlumotni buzmaydi", en: "Leaves the data intact" }, right: { uz: "Zaryadni buzadi, qayta yozish kerak", en: "Destroys the charge, which has to be restored" } },
      { name: { uz: "Hajm", en: "Size" }, left: { uz: "Megabaytlar", en: "Megabytes" }, right: { uz: "Gigabaytlar", en: "Gigabytes" } },
    ],
    cases: [
      { name: { uz: "Protsessor keshi", en: "Processor cache" }, pick: "left", why: { uz: "Har takt muhim, hajm esa kichik boʻlsa ham yetadi.", en: "Every cycle matters and a small size is enough." } },
      { name: { uz: "Operativ xotira", en: "Main memory" }, pick: "right", why: { uz: "Gigabaytlab joy kerak, narx hal qiladi.", en: "Gigabytes are needed and the price decides." } },
      { name: { uz: "Butun kompyuter", en: "The whole computer" }, pick: "both", why: { uz: "Kichik SRAM tez-tez kerak boʻladigan qismni ushlaydi, qolgani DRAMʼda turadi.", en: "A little SRAM holds what is needed often, the rest stays in DRAM." } },
    ],
  },
];
