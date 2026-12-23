import { articleRoute } from "@/components/article-page";

const route = articleRoute("blog");

export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
