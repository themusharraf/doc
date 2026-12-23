import { sectionRoute } from "@/components/section-page";

const route = sectionRoute("blog");

export const generateMetadata = route.generateMetadata;
export default route.Page;
