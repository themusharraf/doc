import { SystemStage } from "@/components/system-stage";
import { SystemParts } from "@/components/system-parts";
import { sectionMetadata } from "@/components/section-page";
import { toLang } from "@/lib/i18n";
import { SECTIONS } from "@/lib/site";

export const generateMetadata = sectionMetadata("tizim");

export default async function SystemPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = toLang((await params).lang);
  const { title, description } = SECTIONS.tizim;
  return (
    <>
      <div className="bg-background text-white">
        <div className="container pt-16 sm:pt-24">
          <div className="mx-auto max-w-[63rem]">
            <h1 className="text-5xl font-semibold tracking-[-0.035em] sm:text-7xl">{title[lang]}</h1>
            <p className="mt-4 max-w-[44rem] text-lg text-muted-foreground sm:text-xl">{description[lang]}</p>
          </div>
        </div>
        <SystemStage name="map" />
      </div>
      <div className="container py-20 sm:py-28">
        <SystemParts lang={lang} />
      </div>
    </>
  );
}
