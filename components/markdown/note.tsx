import { cn } from "@/lib/utils";
import clsx from "clsx";
import { PropsWithChildren } from "react";

type NoteProps = PropsWithChildren & {
  title?: string;
  type?: "note" | "danger" | "warning" | "success";
};

export default function Note({
  children,
  title = "Note",
  type = "note",
}: NoteProps) {
  const noteClassNames = clsx({
    "bg-stone-950/25": type == "note",
    "bg-red-950 border-red-900":
      type === "danger",
    "bg-orange-950 border-orange-900":
      type === "warning",
    "bg-green-950 border-green-900":
      type === "success",
  });

  return (
    <div
      className={cn(
        "border rounded-md px-5 pb-0.5 mt-5 mb-7 text-sm tracking-wide",
        noteClassNames
      )}
    >
      <p className="font-bold -mb-2.5">{title}:</p> {children}
    </div>
  );
}
