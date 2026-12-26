"use client";

import { useLang } from "@/components/contexts/lang";
import type { Lang } from "@/lib/i18n";
import { ACCURACY, CUTS, ERRORS, LATENCY, USERS } from "@/lib/stt-benchmark";
import { Bar, Figure, Legend } from "./figure";

export { DecoderRace } from "./decoder-race";

/** Uzbek uses a decimal comma. */
const number = (value: number, digits: number, lang: Lang) =>
  lang === "uz" ? value.toFixed(digits).replace(".", ",") : value.toFixed(digits);

export function LatencyChart() {
  const { lang } = useLang();
  const text = {
    uz: {
      title: "Jonli matnning bitta yangilanishi, soniya",
      subtitle: "Bitta T4, bitta yuklangan model, 3 ta yozuv, usullar navbatma-navbat. Qisqasi yaxshi.",
      before: "v1: noldan yozish",
      after: "v3: tekshirib davom etish",
      note: "44 ta yangilanish, shundan 6 tasi yakuniy matn. Matnlar ikkala usulda bir xil chiqdi: oraliq 24/24, yakuniy 3/3.",
    },
    en: {
      title: "One update of the live text, seconds",
      subtitle: "One T4, one loaded model, 3 recordings, the methods take turns. Shorter is better.",
      before: "v1: write from scratch",
      after: "v3: check and continue",
      note: "44 updates, 6 of them final. Both methods gave the same text: 24/24 partial and 3/3 final.",
    },
  }[lang];
  return (
    <Figure title={text.title} subtitle={text.subtitle} note={text.note}>
      <Legend before={text.before} after={text.after} />
      <dl className="space-y-5">
        {LATENCY.map((row) => (
          <div key={row.label.en}>
            <dt className="mb-1.5 text-sm">{row.label[lang]}</dt>
            <dd className="space-y-0.5">
              <Bar value={row.before} max={1.58} text={`${number(row.before, 2, lang)} s`} />
              <Bar value={row.after} max={1.58} text={`${number(row.after, 2, lang)} s`} strong />
            </dd>
          </div>
        ))}
      </dl>
    </Figure>
  );
}

export function AccuracyChart() {
  const { lang } = useLang();
  const text = {
    uz: {
      title: "Bitta model, uch xil WER",
      subtitle: "Xato soʻzlar ulushi, foiz. Model oʻzgarmagan, faqat oʻlchash usuli oʻzgargan.",
      note: "Koʻk chiziq — 95% ishonch oraligʻi: 11,6–19,7%. Raqamsiz yozuvlar — toʻgʻri matnida birorta ham raqam belgisi yoʻqlari.",
    },
    en: {
      title: "One model, three WERs",
      subtitle: "Share of wrong words, percent. The model did not change, only the way of measuring.",
      note: "The blue line is the 95% interval: 11.6–19.7%. “Without digits” means that the reference text has no digit characters.",
    },
  }[lang];
  return (
    <Figure title={text.title} subtitle={text.subtitle} note={text.note}>
      <dl className="space-y-5">
        {ACCURACY.map((row, i) => (
          <div key={row.label.en}>
            <dt className="mb-1.5 text-sm">{row.label[lang]}</dt>
            <dd>
              <Bar value={row.value} max={25.4} range={row.range} text={`${number(row.value, 1, lang)}%`} strong={i > 0} />
            </dd>
          </div>
        ))}
      </dl>
    </Figure>
  );
}

export function ErrorsChart() {
  const { lang } = useLang();
  const text = {
    uz: {
      title: "257 ta xato nimadan iborat",
      subtitle: "100 ta yozuv, 1679 ta soʻz. Model soʻzni deyarli yoʻqotmaydi, uni boshqacha yozadi.",
      note: "60 ta ortiqcha soʻzning 52 tasi raqam qatnashgan yozuvlarda: “1979” etalonda bitta soʻz, model yozganda esa bir nechta.",
    },
    en: {
      title: "What the 257 errors are",
      subtitle: "100 recordings, 1679 words. The model hardly ever loses a word, it writes it differently.",
      note: "52 of the 60 extra words are in recordings with numbers: “1979” is one word in the reference and several when the model spells it out.",
    },
  }[lang];
  return (
    <Figure title={text.title} subtitle={text.subtitle} note={text.note}>
      <dl className="space-y-4">
        {ERRORS.map((row) => (
          <div key={row.label.en}>
            <dt className="mb-1.5 text-sm">{row.label[lang]}</dt>
            <dd>
              <Bar value={row.value} max={89} text={String(row.value)} strong />
            </dd>
          </div>
        ))}
      </dl>
    </Figure>
  );
}

export function CutsChart() {
  const { lang } = useLang();
  const text = {
    uz: {
      title: "Uzun nutqni kesish narxi",
      subtitle: "10 daqiqalik nutq har 12 soniyada kesilgan. WER, foiz.",
      lost: (count: number) => `${count} ta soʻz yoʻqolgan`,
      note: "“Yoʻqolgan” — kesish joyidan 3 soʻz oldin yoki keyin tushib qolgan soʻzlar. Raqamsiz yozuvlar, 1013 ta soʻz.",
    },
    en: {
      title: "What cutting long speech costs",
      subtitle: "Ten minutes of speech cut every 12 seconds. WER, percent.",
      lost: (count: number) => `${count} ${count === 1 ? "word" : "words"} lost`,
      note: "“Lost” counts words missing within 3 words of a cut. Recordings without digits, 1013 words.",
    },
  }[lang];
  return (
    <Figure title={text.title} subtitle={text.subtitle} note={text.note}>
      <dl className="space-y-4">
        {CUTS.map((row) => (
          <div key={row.label.en}>
            <dt className="mb-1.5 text-sm">
              {row.label[lang]}
              {row.lost !== undefined && <span className="text-muted-foreground">, {text.lost(row.lost)}</span>}
            </dt>
            <dd>
              <Bar value={row.value} max={13.2} text={`${number(row.value, 1, lang)}%`} strong={row.lost === 0} />
            </dd>
          </div>
        ))}
      </dl>
    </Figure>
  );
}

export function UsersChart() {
  const { lang } = useLang();
  const text = {
    uz: {
      title: "Bitta T4 nechta odamni koʻtaradi",
      subtitle: "Tovushdan oraliq matngacha, P50, soniya. Hamma 1 soniyalik pauzalar bilan tinmay gapiradi.",
      before: "sinovning birinchi yarmi",
      after: "ikkinchi yarmi",
      row: (users: number, busy: number) => `${users} kishi, GPU navbati ${busy}% band`,
      note: "Ikkinchi yarmida kechikish oshsa, tizim ulgurmayapti. Har holat taxminan 1 daqiqa. Ovozning kelishi simulyatsiya, hisoblash vaqti haqiqiy, tarmoq kirmagan.",
    },
    en: {
      title: "How many people one T4 can serve",
      subtitle: "From sound to partial text, P50, seconds. Everyone speaks without rest, with 1-second pauses.",
      before: "first half of the test",
      after: "second half",
      row: (users: number, busy: number) => `${users} ${users === 1 ? "person" : "people"}, GPU queue ${busy}% busy`,
      note: "If the delay grows in the second half, the system cannot keep up. Each case lasts about a minute. The arrival of audio is simulated, the compute time is real, the network is not included.",
    },
  }[lang];
  return (
    <Figure title={text.title} subtitle={text.subtitle} note={text.note}>
      <Legend before={text.before} after={text.after} />
      <dl className="space-y-5">
        {USERS.map((row) => (
          <div key={row.users}>
            <dt className="mb-1.5 text-sm">{text.row(row.users, row.busy)}</dt>
            <dd className="space-y-0.5">
              <Bar value={row.first} max={2.67} text={`${number(row.first, 2, lang)} s`} />
              <Bar value={row.second} max={2.67} text={`${number(row.second, 2, lang)} s`} strong />
            </dd>
          </div>
        ))}
      </dl>
    </Figure>
  );
}
