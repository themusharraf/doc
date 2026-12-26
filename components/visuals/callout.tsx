import { CheckIcon, LightbulbIcon, TriangleAlertIcon } from "lucide-react";
import type { ReactNode } from "react";

const KINDS = {
  insight: { icon: LightbulbIcon, tone: "text-primary" },
  warning: { icon: TriangleAlertIcon, tone: "text-[#ffb454]" },
  takeaway: { icon: CheckIcon, tone: "text-[#a996ff]" },
};

export function VisualCallout({
  title,
  type = "insight",
  children,
}: {
  title: string;
  type?: keyof typeof KINDS;
  children: ReactNode;
}) {
  if (!(type in KINDS)) throw new Error(`<VisualCallout>: unknown type "${type}". Use one of: ${Object.keys(KINDS).join(", ")}`);
  const { icon: Icon, tone } = KINDS[type];
  return (
    <aside className="visual-frame my-8 flex gap-4 rounded-2xl border p-5 sm:p-6">
      <Icon aria-hidden className={`mt-1 h-5 w-5 shrink-0 ${tone}`} />
      <div className="min-w-0 [&>:last-child]:mb-0 [&>p]:mt-1">
        <p className="!mt-0 font-semibold text-foreground">{title}</p>
        {children}
      </div>
    </aside>
  );
}
