"use client";

import { CheckIcon, CopyIcon } from "lucide-react";
import { useState } from "react";
import { useLang } from "@/components/contexts/lang";

export default function Copy({ content }: { content: string }) {
  const { ui } = useLang();
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="flex h-9 items-center gap-2 rounded-md px-3 hover:bg-white/10"
    >
      {copied ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
      {copied ? ui.copied : ui.copy}
    </button>
  );
}
