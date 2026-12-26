import { type Lang, UI } from "@/lib/i18n";
import { TOPIC_REVIEWS } from "@/lib/topics";
import { ZONES } from "@/lib/zones";

/** The whole article in three answers, before the details. */
export function TopicReview({ slug, lang }: { slug: string; lang: Lang }) {
  const ui = UI[lang];
  const { zone, role, fact, limit } = TOPIC_REVIEWS[slug];
  return (
    <section aria-label={ui.review} className="container">
      <dl className="mx-auto grid max-w-[63rem] gap-8 border-y py-8 md:grid-cols-3 md:gap-10">
        <div>
          <dt className="text-sm text-muted-foreground">{ui.reviewRole}</dt>
          <dd className="mt-2 text-pretty text-lg leading-snug">{role[lang]}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">{ui.reviewFact}</dt>
          <dd className="mt-1">
            <span className="block text-3xl font-semibold tracking-[-0.03em]" style={{ color: ZONES[zone] }}>{fact.value[lang]}</span>
            <span className="mt-1 block text-pretty leading-snug">{fact.label[lang]}</span>
          </dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">{ui.reviewLimit}</dt>
          <dd className="mt-2 text-pretty text-lg leading-snug">{limit[lang]}</dd>
        </div>
      </dl>
    </section>
  );
}
