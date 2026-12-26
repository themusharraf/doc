# Allnc

[allnc.uz](https://www.allnc.uz): AI, backend, tizim dizayni va blockchain haqida oʻzbek va ingliz tilidagi muhandislik blogi. Next.js 15, MDX, Tailwind CSS.

## Ishga tushirish

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # simulyatsiya, sxema, tarjima va qidiruv testlari
npm run build    # tiplar va lint ham tekshiriladi
```

## Maqola qoʻshish

`contents/tizim`, `contents/blogs`, `contents/docs` yoki `contents/blockchains` papkasida `.mdx` fayl yarating. Fayl nomi URL boʻladi. Inglizcha tarjimasi shu nom bilan `contents/en/<papka>` ga qoʻyiladi. Test har maqolaning ikkala tilda borligini tekshiradi.

```yaml
---
title: "Maqola sarlavhasi"
topic: databases            # web | computer | ai | databases | systems | python | blockchain
description: "Bir gapda: oʻquvchi nimani oʻrganadi."
date: 14-06-2025            # kun-oy-yil
authors:
  - handle: github-nomi
    username: Ism
    handleUrl: "https://github.com/github-nomi"
---
```

Matnni `##` sarlavhasidan boshlang. Mundarija, oʻqish vaqti, ulashish rasmi, qidiruv, RSS va sitemap avtomatik yangilanadi.

“Tizim” boʻlimidagi har maqolaning jonli sxemasi bor. U `lib/systems.ts` da fayl nomi bilan bir xil kalit ostida yoziladi, tartibi esa `lib/site.ts` dagi `SYSTEM_PARTS` da.

## Vizuallar

Maqolada interaktiv sxema, 3D sahna, vaqt chizigʻi, taqqoslash va bosqichli kod ishlatish mumkin. Qoʻllanma: [docs/visuals.md](docs/visuals.md). Namuna: `contents/blogs/rag-qanday-ishlaydi.mdx`.

## Tillar

Oʻzbekcha manzillar oʻzgarmagan (`/tizim/cpu`), inglizchasi `/en` bilan boshlanadi (`/en/tizim/cpu`). Umumiy matnlar `lib/i18n.ts` da.

## Tuzilishi

- `lib/content.ts`: maqolalarni oʻqish va MDX render
- `lib/site.ts`: mavzular, boʻlimlar va bosh sahifadagi oʻqish yoʻllari
- `lib/systems.ts`, `lib/system-layout.ts`, `components/system-stage`: jonli sxemalar (maʼlumot, joylashuv, WebGL)
- `lib/traffic-sim.ts`: bosh sahifadagi yuk balanslash simulyatsiyasi
- `components/server-scene`: bosh sahifadagi 3D server (WebGL shader), holatlari `lib/server-pose.ts` da
