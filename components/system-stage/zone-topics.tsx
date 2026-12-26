import Link from "next/link";
import { useLang } from "@/components/contexts/lang";
import { localize } from "@/lib/i18n";
import { TOPIC_REVIEWS } from "@/lib/topics";
import { type Zone, ZONES } from "@/lib/zones";

/** The topics of one part of the system: what each does and the number to remember. */
export function ZoneTopics({ zone }: { zone: Zone }) {
  const { lang } = useLang();
  const topics = Object.entries(TOPIC_REVIEWS).filter(([, it]) => it.zone === zone);
  return (
    <ul className="mt-6 grid gap-x-8 sm:grid-cols-2 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
      {topics.map(([slug, topic]) => (
        <li key={slug} className="border-t">
          <Link href={localize(`/tizim/${slug}`, lang)} className="group block py-4">
            <span className="text-lg font-semibold group-hover:underline group-hover:underline-offset-4" style={{ color: ZONES[zone] }}>
              {topic.name}
            </span>
            <span className="mt-1 block text-pretty text-[0.9375rem] leading-snug text-muted-foreground">{topic.role[lang]}</span>
            <span className="mt-2 block text-pretty text-[0.9375rem] leading-snug">
              <strong className="font-semibold">{topic.fact.value[lang]}</strong> {topic.fact.label[lang]}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
