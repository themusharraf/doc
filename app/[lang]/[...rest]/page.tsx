import { notFound } from "next/navigation";

/** Unknown addresses get the not-found page in the language of the site. */
export default function Unknown() {
  notFound();
}
