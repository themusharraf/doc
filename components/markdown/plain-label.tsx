"use client";

import { useLang } from "@/components/contexts/lang";

export default function PlainLabel() {
  return useLang().ui.plainText;
}
