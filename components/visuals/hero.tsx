import Image from "next/image";
import type { ReactNode } from "react";

type Props = {
  title: string;
  description?: string;
  category: string;
  image: string;
  alt: string;
  /** The article header uses h1; inside the text the title is a plain paragraph. */
  heading?: "h1" | "p";
  children?: ReactNode;
};

/** Full-width article cover. The picture is the largest element on the page, so it loads first. */
export function VisualHero({ title, description, category, image, alt, heading: Heading = "p", children }: Props) {
  const cover = Heading === "h1";
  return (
    <header className={cover ? "visual-hero -mt-14" : "visual-hero not-prose my-10 overflow-hidden rounded-2xl"}>
      <div className="visual-hero-image">
        <Image
          src={image}
          alt={alt}
          fill
          priority={cover}
          fetchPriority={cover ? "high" : undefined}
          // On a phone the picture is cropped by height, so it is wider than the screen.
          sizes={cover ? "(max-width: 640px) 640px, 100vw" : "(min-width: 1024px) 44rem, 640px"}
          className="object-cover object-[72%_50%] sm:object-center"
        />
      </div>
      <div className={cover ? "container relative flex min-h-[min(46rem,92svh)] flex-col justify-end pb-10 pt-[22rem] sm:pt-40" : "relative p-6 pt-56 sm:p-8 sm:pt-64"}>
        <div className={cover ? "mx-auto w-full max-w-[63rem]" : undefined}>
          {/* The article header already names the topic in its byline. */}
          {!cover && <p className="font-medium text-primary">{category}</p>}
          <Heading
            className={
              cover
                ? "mt-3 max-w-[16ch] text-balance text-4xl font-semibold leading-[1.04] tracking-[-0.03em] sm:text-6xl xl:text-7xl"
                : "mt-2 max-w-[24ch] text-balance text-3xl font-semibold leading-tight tracking-[-0.02em]"
            }
          >
            {title}
          </Heading>
          {description && (
            <p className="mt-5 max-w-[46ch] text-pretty text-lg leading-relaxed text-foreground/85">{description}</p>
          )}
          {children}
        </div>
      </div>
    </header>
  );
}
