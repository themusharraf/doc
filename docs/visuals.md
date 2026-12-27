# Vizuallar qoʻllanmasi

Muallif maqolada faqat teg yozadi, React kodi kerak emas. Maʼlumot `lib/visuals` da, koʻrinish `components/visuals` da turadi. Toʻliq namuna: `contents/blogs/rag-qanday-ishlaydi.mdx`.

## Teglar

MDX ichida atributlar faqat matn boʻladi: `type="embedding"` ishlaydi, `lines={3}` ishlamaydi. Notoʻgʻri nom yozilsa, build toʻxtaydi va mavjud nomlarni koʻrsatadi.

| Teg | Atributlar | Vazifasi |
| --- | --- | --- |
| `VisualDiagram` | `type` | Sxema, oʻquvchi bosqichlarni oʻzi tanlaydi |
| `VisualFlow` | `type` | Xuddi shu sxemalar, oʻzi yuradi |
| `Visual3D` | `scene` | Interaktiv 3D model |
| `VisualTimeline` | `type` | Ketma-ket jarayon |
| `VisualComparison` | `left`, `right` | Ikki yondashuv va qaysi vaziyatda qaysi biri |
| `VisualLab` | `type` | Oʻquvchi qiymatni suradi, natija darhol oʻzgaradi |
| `VisualCode` | `title`, `summary` | Bosqichma-bosqich tushuntirilgan kod |
| `VisualCallout` | `title`, `type` | `insight`, `warning` yoki `takeaway` |
| `VisualHero` | `preset`, `title` | Maqola ichidagi keng rasm |

Mavjud nomlar:

- `VisualDiagram`, `VisualFlow`: `rag-ingestion`, `embedding`, `rag-retrieval`, `rag-pipeline`, `neural-network`, `request-lifecycle`, `microservices`, `relay-command`
- `Visual3D`: `vector-search`, `neural-network`
- `VisualTimeline`: `rag-answer`, `http-request`, `tls-handshake`, `memory-distance`, `ssd-write`, `queue-delivery`, `speech-to-text`, `text-to-speech`, `relay-debug`
- `VisualComparison`: `RAG` / `Fine-tuning`, `CPU` / `GPU`, `SQL` / `NoSQL`, `REST` / `GraphQL`, `Monolith` / `Microservices`, `SSR` / `CSR`, `Container` / `VM`, `SRAM` / `DRAM`
- `VisualLab`: `frame-budget`, `idempotency`, `round-trips`, `key-exchange`, `little-law`, `cache`, `scheduler`, `amdahl`, `memory-speed`, `write-amplification`, `token-speed`, `temperature`, `wer`, `real-time-factor`

Maqola muqovasi frontmatterda yoziladi, ikkala tilda bir xil: `hero: rag`.

Kod uchun bitta kod bloki va bosqichlar:

````mdx
<VisualCode title="Yigʻindi" summary="Bosqichni tanlang.">

```python
total = 0
for n in [1, 2, 3]:
    total += n
print(total)
```

<CodeStep lines="2-3" title="Sikl">
Har son yigʻindiga qoʻshiladi.
</CodeStep>

<CodeStep lines="4" title="Natija" output="6">
Yigʻindi ekranga chiqadi.
</CodeStep>

</VisualCode>
````

`lines` da `2,5-7` koʻrinishi ham ishlaydi. `output` ga kodni ishga tushirib olingan haqiqiy natijani yozing.

## Yangi vizual qoʻshish

**Sxema.** `lib/visuals/graphs.ts` dagi `GRAPHS` ga yozuv qoʻshing. `at: [ustun, qator]` joyni bildiradi, telefonda ustun va qator almashadi. `steps[].paths` faqat `links` dagi yoʻllardan yuradi.

**Vaqt chizigʻi va taqqoslash.** `timelines.ts` va `comparisons.ts`.

**Interaktiv model.** `labs.ts` dagi `LABS` ga `inputs` va `run` yozing. `run` faqat hisoblaydi: qatorlar (`share` 0 dan 1 gacha) va xulosa matni. Formulani `note` da ayting.

**Tizim boʻlimi.** Mavzu rangi va qisqa sharhi `lib/topics.ts` da, ranglar `lib/zones.ts` da. Yangi mavzuga ikkalasi ham, muqova ham kerak, testlar buni tekshiradi.

**3D sahna.** Avval savol bering: uchinchi oʻlcham nimani tushuntiradi? Agar javob boʻlmasa, sxema yetadi. Kerak boʻlsa:

1. `lib/visuals/scenes.ts` dagi `SCENES` ga matn;
2. `components/visuals/scenes/` da sahna, `SceneCanvas` ichida;
3. `components/visuals/stage.tsx` ga ulash.

`three` faqat vizual ekranga yaqinlashganda yuklanadi. Kadrlar faqat oʻzgarish boʻlganda chiziladi, buni buzmang.

**Muqova.** Rasmni qoʻying va `HEROES` ga `image`, `alt`, `category` yozing. RAG muqovasi `scripts/covers/rag.html` dagi sahnadan, "Tizim" mavzulari muqovalari `scripts/covers/topics.js` dan chizilgan:

```bash
npm run visuals:cover -- rag public/visuals/ai/rag-hero.webp
npm run visuals:cover -- topics:cpu public/visuals/infrastructure/cpu.webp
```

Buyruqqa Google Chrome kerak. Boshqa joyda boʻlsa, `CHROME_PATH` ni bering.

Har qanday oʻzgarishdan keyin `npm test`: sxema yoʻllari, chiziqlar kesishishi, ikkala til va fayllar tekshiriladi.

## Rasm qoidalari

- Manba 3840×2160, WebP yoki AVIF. Ikonka va sxema SVG, model GLB.
- Joyi: `public/visuals/<mavzu>/<nom>.webp`. Mavzular: `ai`, `programming`, `architecture`, `infrastructure`, `cybersecurity`, `databases`, `cloud`. Papka birinchi fayl bilan yaratiladi.
- Rasm faqat `next/image` orqali chiqadi, telefon kichik nusxani oladi.
- Asosiy obyekt oʻngda, sarlavha uchun chap tomon boʻsh, rasm ichida matn yoʻq.
- Ranglar `styles/globals.css` dagi oʻzgaruvchilardan olinadi.

## Tezlik qoidalari

- **Ogʻir sahna kech yuklanadi.** `useNear` (`components/gl/use-near.ts`) sahna bir ekran yaqinlashganda va brauzer boʻsh paytda ruxsat beradi. Matn serverda chiziladi va sahnani kutmaydi.
- **Bir vaqtda bitta sahna.** WebGL sahna `watchScene` (`lib/spotlight.ts`) orqali ishlaydi: ekranda eng koʻp joy olgani harakatlanadi, qolganlari oxirgi kadrda turadi.
- **Kadr chegarasi.** `createPace` (`lib/frame-pace.ts`) 120 Hz ekranda har ikkinchi kadrni chizadi. Kadrlar kechiksa, avval sifat pasayadi, keyin 30 kadrga tushadi.
- **Telefon.** Piksel zichligi 1,5 dan oshmaydi (`startScale`), zarracha soni 40 ming.
- **Zaxira.** Grafik chip boʻlmasa, `openCanvas` sahna oʻrniga yengil CSS yoki SVG koʻrinishni qoldiradi.
- **Tozalash.** Sahna olib tashlanganda shader, bufer va tekstura oʻchiriladi, `closeCanvas` chizish buferini boʻshatadi.
- **Shader** natijasini faqat `whenLinked` dan keyin soʻrang, aks holda sahifa kompilyatsiya tugaguncha qotadi.

Maqsad: Lighthouse Performance 90+, Accessibility va SEO 95+, CLS < 0,1, INP < 200 ms, LCP < 2,5 s.

## Vizual reja

```bash
npm run visuals:plan -- blog/rag-qanday-ishlaydi          # tarmoqsiz, qoidalar boʻyicha
npm run visuals:plan -- blog/rag-qanday-ishlaydi --model  # Claude orqali
```

Natija `visual-plans/<nom>.json` ga qoralama boʻlib tushadi. Sayt bu faylni oʻqimaydi. Har vizualning holati koddan aniqlanadi:

- `ready`: preset bor, tegni yozsangiz boʻladi;
- `needs-config`: maʼlumot yozish kerak;
- `needs-image`: hozircha faqat rasm uchun prompt bor;
- `needs-scene`: 3D sahna hali yozilmagan.

Koʻrib chiqqach, `review` ni `{"status": "approved", "by": "ism", "date": "2026-12-27"}` qiling. Tasdiqlangan reja qayta yozilmaydi.

Tarmoqsiz rejim faqat `lib/visuals/planner.ts` dagi mavzularni taniydi. `--model` rejimi maqola matnini Anthropic APIʼga yuboradi va pullik. Kirish:

```bash
ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
```

Kalitni `.env.local` ga yozsangiz, uni buyruqqa oʻzingiz bering: `node --env-file=.env.local --experimental-strip-types scripts/visual-plan.ts <maqola> --model`.
