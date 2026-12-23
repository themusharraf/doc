"use client";

import { useEffect } from "react";
import { useLang } from "@/components/contexts/lang";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { ui } = useLang();
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container max-w-3xl py-24">
      <h1 className="text-5xl font-semibold tracking-[-0.035em] sm:text-7xl">{ui.errorTitle}</h1>
      <p className="mt-4 text-lg text-muted-foreground">
        {ui.errorText}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 h-12 rounded-full bg-foreground px-7 font-medium text-background"
      >
        {ui.reload}
      </button>
    </div>
  );
}
