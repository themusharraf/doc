import { articleRoute } from "@/components/article-page";
import { articleImage, imageSize } from "@/lib/og";

export const alt = "BuildBlock";
export const size = imageSize;
export const contentType = "image/png";
export const generateStaticParams = articleRoute("tizim").generateStaticParams;

export default function Image(props: Parameters<typeof articleImage>[1]) {
  return articleImage("tizim", props);
}
