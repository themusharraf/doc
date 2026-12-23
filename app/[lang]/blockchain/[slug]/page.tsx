import { articleRoute } from "@/components/article-page";

const route = articleRoute("blockchain");

export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
