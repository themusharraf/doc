import type { Timeline } from "./types.ts";

export const TIMELINES: Record<string, Timeline> = {
  "relay-debug": {
    title: { uz: "Xatoga olib borgan yoʻl", en: "The road to the bug" },
    summary: { uz: "Har qadamda nima bilganim va qaysi taxmin tushib qolgani.", en: "What I learned at each step and which guess dropped out." },
    steps: [
      {
        title: { uz: "Alomat", en: "The symptom" },
        text: { uz: "1–5-chiroqlar yonib qolgan, 6-chiroq yonmaydi. Dastur esa xato koʻrsatmayapti: port ochiq, baytlar yozilgan.", en: "Lamps 1–5 are stuck on, lamp 6 stays dark. The app reports no error: the port is open and the bytes are written." },
      },
      {
        title: { uz: "Taxmin: kanallar 0 dan boshlanadi", en: "Guess: channels start at 0" },
        text: { uz: "Eski dasturning sinov faylida 2-kanal yonida “3-stol” degan izoh bor edi. Bu 6-chiroqni tushuntirardi. Notoʻgʻri chiqdi.", en: "A test file of the old program had the comment “table 3” next to channel 2. That would explain lamp 6. It was wrong." },
        sample: "serial_send(0x01, 2, 'COM4', 9600); // turn ON table #3",
      },
      {
        title: { uz: "Dastursiz sinov", en: "A test without the app" },
        text: { uz: "PowerShell portni xuddi dasturimdek, DTRʼsiz ochdi va hamma kanalga “oʻch” yubordi. Hech narsa oʻzgarmadi. Demak, gap kanalda emas.", en: "PowerShell opened the port just like my app, without DTR, and sent “off” to every channel. Nothing changed. So the channels were not the problem." },
        sample: { uz: "DTR False\nHammasiga OʻCHIRISH → yoniq: 1,2,3,4,5", en: "DTR False\nOFF to all → lit: 1,2,3,4,5" },
      },
      {
        title: { uz: "Faqat port sozlamasini oʻzgartirish", en: "Changing only the port settings" },
        text: { uz: "Oʻsha baytlar, oʻsha port, faqat DTR va RTS yoqilgan. 1-stol yondi va oʻchdi, 6-stol ham yondi.", en: "The same bytes, the same port, only with DTR and RTS up. Table 1 went on and off, and table 6 lit up too." },
        sample: { uz: "1-stolni yoqish → yondi\n6-stolni yoqish → yondi\n1-stolni oʻchirish → oʻchdi", en: "table 1 on → lit\ntable 6 on → lit\ntable 1 off → dark" },
      },
      {
        title: { uz: "Avval test, keyin tuzatish", en: "The test first, then the fix" },
        text: { uz: "Test xatoni raqamda koʻrsatdi, tuzatish ikki bit boʻldi.", en: "The test showed the bug as a number, and the fix was two bits." },
        sample: "Expected: <4113>\n  Actual: <1>",
      },
    ],
  },
  "rag-answer": {
    title: { uz: "Model javobni qanday yozadi", en: "How the model writes the answer" },
    summary: { uz: "Bitta savol misolida: modelga nima boradi va undan nima qaytadi.", en: "One question as an example: what goes into the model and what comes back." },
    steps: [
      {
        title: { uz: "Prompt yigʻiladi", en: "The prompt is built" },
        text: { uz: "Koʻrsatma, raqamlangan boʻlaklar va savol birga qoʻyiladi. Raqam keyin manbani koʻrsatish uchun kerak.", en: "Instructions, numbered chunks and the question are put together. The numbers are needed later for citations." },
        sample: {
          uz: "Faqat quyidagi matnlarga tayan. Javob yoʻq boʻlsa, “topilmadi” de.\n[1] Tovarni 14 kun ichida qaytarish mumkin.\n[2] Pul 3 ish kunida qaytadi.\nSavol: buyurtmani qancha vaqtda qaytarsa boʻladi?",
          en: "Use only the texts below. If there is no answer, say “not found”.\n[1] Items can be returned within 14 days.\n[2] Refunds take 3 working days.\nQuestion: how long do I have to return an order?",
        },
      },
      {
        title: { uz: "Model promptni oʻqiydi", en: "The model reads the prompt" },
        text: { uz: "Hamma token parallel qayta ishlanadi (prefill). Kontekst uzun boʻlsa, birinchi soʻz kechroq keladi.", en: "All tokens are processed in parallel (prefill). The longer the context, the later the first word arrives." },
      },
      {
        title: { uz: "Javob tokenma-token chiqadi", en: "The answer comes out token by token" },
        text: { uz: "Har yangi token oldingilariga tayanadi. Foydalanuvchi matnni yozilayotgan paytda koʻradi.", en: "Every new token depends on the ones before it. The user sees the text while it is written." },
        sample: { uz: "Buyurtmani 14 kun ichida qaytarish mumkin [1].", en: "You can return an order within 14 days [1]." },
      },
      {
        title: { uz: "Manba tekshiriladi", en: "The source is checked" },
        text: { uz: "Backend [1] raqami haqiqatan berilgan boʻlak ekanini tekshiradi va uni havolaga aylantiradi. Bu javob toʻgʻriligini kafolatlamaydi, lekin oʻquvchi uni tekshira oladi.", en: "The backend checks that [1] is a chunk that was really given and turns it into a link. This does not prove the answer, but lets the reader check it." },
      },
    ],
  },
  "http-request": {
    title: { uz: "HTTP soʻrov bosqichlari", en: "Stages of an HTTP request" },
    summary: { uz: "Yangi ulanishda bosqichlar shu tartibda keladi.", en: "The order of the stages on a new connection." },
    steps: [
      { title: { uz: "DNS", en: "DNS" }, text: { uz: "Domen IP manzilga aylanadi.", en: "The domain becomes an IP address." }, sample: "example.com → 203.0.113.10" },
      { title: { uz: "Ulanish", en: "Connection" }, text: { uz: "TCP va TLS 1.3 uchun odatda ikki marta borib kelish kerak. HTTP/3 da bittasi yetadi.", en: "TCP plus TLS 1.3 usually needs two round trips. HTTP/3 needs one." } },
      { title: { uz: "Soʻrov", en: "Request" }, text: { uz: "Metod, manzil va sarlavhalar yuboriladi.", en: "The method, path and headers are sent." }, sample: "GET /blog HTTP/1.1\nHost: example.com" },
      { title: { uz: "Javob", en: "Response" }, text: { uz: "Holat kodi, sarlavhalar va tana qaytadi.", en: "A status code, headers and a body come back." }, sample: "HTTP/1.1 200 OK\nContent-Type: text/html" },
    ],
  },
  "tls-handshake": {
    title: { uz: "TLS 1.3 kelishuvi", en: "The TLS 1.3 handshake" },
    summary: { uz: "Bitta borib-kelishda ikki notanish tomon umumiy kalitga ega boʻladi.", en: "In one round trip two strangers get a shared key." },
    steps: [
      { title: { uz: "ClientHello", en: "ClientHello" }, text: { uz: "Brauzer qoʻllaydigan shifrlar roʻyxatini va ochiq qiymatini yuboradi.", en: "The browser sends the list of ciphers it supports and its public value." }, sample: "TLS_AES_128_GCM_SHA256, X25519: 8f2a…" },
      { title: { uz: "ServerHello", en: "ServerHello" }, text: { uz: "Server shifrni tanlaydi va oʻz ochiq qiymatini yuboradi. Shu paytdan ikkalasida ham umumiy kalit bor.", en: "The server chooses a cipher and sends its own public value. From now on both sides have the shared key." } },
      { title: { uz: "Sertifikat va imzo", en: "Certificate and signature" }, text: { uz: "Server ularni endi shifrlangan holda yuboradi. Kuzatuvchi sertifikatni ham koʻrmaydi.", en: "The server sends them already encrypted. An observer does not see the certificate either." } },
      { title: { uz: "Tekshiruv", en: "The check" }, text: { uz: "Brauzer domen, muddat, imzo va ishonch zanjirini tekshiradi, keyin Finished xabarini yuboradi.", en: "The browser checks the domain, the dates, the signature and the chain of trust, then sends Finished." } },
      { title: { uz: "Maʼlumot", en: "Data" }, text: { uz: "Finished bilan birga birinchi HTTP soʻrovi ham ketishi mumkin.", en: "The first HTTP request can leave together with Finished." }, sample: "GET / HTTP/1.1" },
    ],
  },
  "memory-distance": {
    title: { uz: "Xotiragacha boʻlgan masofa", en: "The distance to memory" },
    summary: { uz: "Vaqtni sekinlashtiramiz: L1 keshdan oʻqish 1 soniya boʻlsa, qolganlari qancha kutadi?", en: "Let us slow time down: if a read from L1 took 1 second, how long would the others take?" },
    steps: [
      { title: { uz: "L1 kesh: 1 soniya", en: "L1 cache: 1 second" }, text: { uz: "Stol ustidagi varaqqa qarash. Aslida 4 takt.", en: "A look at the sheet on your desk. In reality 4 cycles." } },
      { title: { uz: "L2 kesh: 3,5 soniya", en: "L2 cache: 3.5 seconds" }, text: { uz: "Tortmani ochish. Aslida 14 takt.", en: "Opening a drawer. In reality 14 cycles." } },
      { title: { uz: "L3 kesh: 12 soniya", en: "L3 cache: 12 seconds" }, text: { uz: "Xonadagi javonga borish. Aslida 50 takt atrofida.", en: "Walking to the shelf in the room. In reality around 50 cycles." } },
      { title: { uz: "RAM: bir yarim daqiqadan koʻp", en: "RAM: more than a minute and a half" }, text: { uz: "Qoʻshni xonaga borib kelish. 5 GHz yadroda 78 ns taxminan 390 takt.", en: "A trip to the next room. On a 5 GHz core 78 ns is about 390 cycles." } },
      { title: { uz: "SSD: bir sutkacha", en: "SSD: about a day" }, text: { uz: "Boshqa shahardan pochta kutish. Oʻqish 70 mikrosekund deb olingan, bu 350 000 takt.", en: "Waiting for mail from another city. Taking a read as 70 microseconds, that is 350,000 cycles." } },
    ],
  },
  "ssd-write": {
    title: { uz: "Bitta yozuvning umri", en: "The life of one write" },
    summary: { uz: "Bir faylni ikki marta saqladingiz. Disk ichida nima boʻladi?", en: "You saved the same file twice. What happens inside the disk?" },
    steps: [
      { title: { uz: "Birinchi yozuv", en: "The first write" }, text: { uz: "Kontroller maʼlumotni boʻsh sahifaga yozadi va manzil jadvaliga joyini belgilaydi.", en: "The controller writes the data to an empty page and records the place in the address table." }, sample: { uz: "100-blok → chip 3, blok 12, sahifa 7", en: "block 100 → chip 3, block 12, page 7" } },
      { title: { uz: "Ikkinchi yozuv", en: "The second write" }, text: { uz: "Eski sahifa ustidan yozib boʻlmaydi. Yangi nusxa boshqa boʻsh sahifaga tushadi.", en: "The old page cannot be overwritten. The new copy goes to another empty page." }, sample: { uz: "100-blok → chip 5, blok 40, sahifa 2", en: "block 100 → chip 5, block 40, page 2" } },
      { title: { uz: "Eski nusxa bekor boʻladi", en: "The old copy becomes invalid" }, text: { uz: "U hali joy egallab turibdi, lekin jadval unga endi koʻrsatmaydi.", en: "It still takes up space, but the table no longer points to it." } },
      { title: { uz: "Tozalash", en: "Cleaning" }, text: { uz: "Boʻsh joy kamayganda kontroller blokdagi kerakli sahifalarni boshqa joyga koʻchiradi. Siz yozmagan yozuvlar shu yerda paydo boʻladi.", en: "When free space runs low, the controller moves the pages that are still needed. This is where writes you did not make come from." } },
      { title: { uz: "Blok oʻchiriladi", en: "The block is erased" }, text: { uz: "Butun blok birdan tozalanadi va yana yozishga tayyor. Har oʻchirish uni ozgina yemiradi.", en: "The whole block is cleared at once and is ready for writing again. Every erase wears it a little." } },
    ],
  },
  "queue-delivery": {
    title: { uz: "Vazifa ikki marta kelsa", en: "When a task arrives twice" },
    summary: { uz: "Email ishchisi aynan yuborgan zahoti yiqildi. Mijoz ikkita xat oladimi?", en: "The email worker crashed right after sending. Will the client get two emails?" },
    steps: [
      { title: { uz: "Vazifa navbatga tushadi", en: "The task enters the queue" }, text: { uz: "Buyurtma bilan bitta tranzaksiyada yoziladi, shuning uchun yoʻqolmaydi.", en: "It is written in the same transaction as the order, so it cannot be lost." }, sample: { uz: "{ id: 881, turi: \"xat\", buyurtma: 1007 }", en: "{ id: 881, type: \"email\", order: 1007 }" } },
      { title: { uz: "Ishchi xatni yuboradi", en: "The worker sends the email" }, text: { uz: "Xat ketdi, lekin ishchi navbatga “bajarildi” deyishga ulgurmay yiqildi.", en: "The email is out, but the worker crashed before telling the queue “done”." } },
      { title: { uz: "Vazifa qayta beriladi", en: "The task is given again" }, text: { uz: "Navbat tasdiq olmadi, shuning uchun vazifani boshqa ishchiga beradi. Bu xato emas, kafolatning narxi.", en: "The queue got no confirmation, so it hands the task to another worker. This is not a bug, it is the price of the guarantee." } },
      { title: { uz: "Raqam tekshiriladi", en: "The id is checked" }, text: { uz: "Ishchi 881-xat yuborilganini saqlangan belgidan koʻradi va uni oʻtkazib yuboradi.", en: "The worker sees from a saved mark that email 881 was sent and skips it." } },
      { title: { uz: "Qoladigan tirqish", en: "The gap that remains" }, text: { uz: "Belgi xatdan keyin yoziladi, demak oradagi yiqilishda takror baribir mumkin. Uni faqat raqamni eslab qoladigan email xizmati toʻliq yopadi.", en: "The mark is saved after the email, so a crash in between can still cause a repeat. Only an email service that remembers the id closes the gap fully." } },
    ],
  },
  "speech-to-text": {
    title: { uz: "Bitta soʻzning yoʻli", en: "The path of one word" },
    summary: { uz: "“Salom” dedingiz. Matn paydo boʻlguncha nima oʻtadi?", en: "You said “salom”. What happens before the text appears?" },
    steps: [
      { title: { uz: "Toʻlqin songa aylanadi", en: "The wave becomes numbers" }, text: { uz: "Mikrofon havo bosimini sekundiga 16 000 marta oʻlchaydi.", en: "The microphone measures air pressure 16,000 times a second." }, sample: { uz: "0,5 soniya = 8 000 ta son", en: "0.5 seconds = 8,000 numbers" } },
      { title: { uz: "Sonlar rasmga aylanadi", en: "The numbers become a picture" }, text: { uz: "Har 10 ms uchun 80 ta chastota kuchi topiladi. Chiqqan rasm mel-spektrogramma deyiladi.", en: "Every 10 ms gets the strength of 80 frequency bands. The picture is called a mel spectrogram." }, sample: { uz: "50 kadr × 80 chastota", en: "50 frames × 80 bands" } },
      { title: { uz: "Kodlovchi tinglaydi", en: "The encoder listens" }, text: { uz: "Har kadr qoʻshnilari bilan birga tushuniladi: “s” dan keyin kelgan tovush uning maʼnosini aniqlaydi.", en: "Each frame is understood together with its neighbours: the sound after “s” makes its meaning clear." } },
      { title: { uz: "Dekoder yozadi", en: "The decoder writes" }, text: { uz: "Eng ehtimolli matn boʻlaklari birma-bir tanlanadi.", en: "The most likely pieces of text are chosen one by one." }, sample: { uz: "sa + lom → salom", en: "sa + lom → salom" } },
    ],
  },
  "text-to-speech": {
    title: { uz: "Yozuvdan ovozgacha", en: "From writing to voice" },
    summary: { uz: "Klassik neyron TTS uch bosqichdan iborat. Bittasi xato qilsa, keyingisi uni tuzata olmaydi.", en: "A classic neural TTS has three stages. If one makes a mistake, the next cannot fix it." },
    steps: [
      { title: { uz: "Matnni tayyorlash", en: "Preparing the text" }, text: { uz: "Son, qisqartma va belgilar oʻqiladigan soʻzlarga, keyin tovushlarga aylanadi.", en: "Numbers, abbreviations and symbols become words, and then sounds." }, sample: { uz: "5 kg olma → besh kilogramm olma", en: "5 kg olma → besh kilogramm olma" } },
      { title: { uz: "Akustik model", en: "The acoustic model" }, text: { uz: "Tovushlardan mel-spektrogramma chizadi: qaysi tovush qancha davom etadi va qanday ohangda.", en: "It draws a mel spectrogram from the sounds: how long each lasts and at what pitch." } },
      { title: { uz: "Vokoder", en: "The vocoder" }, text: { uz: "Spektrogrammadan sekundiga, masalan, 24 000 nuqtali toʻlqin yasaydi. Karnay aynan shuni chaladi.", en: "It turns the spectrogram into a wave of, for example, 24,000 points a second. This is what the speaker plays." } },
    ],
  },
};
