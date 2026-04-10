import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  action?: ReactNode;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  action,
}: SectionHeadingProps) {
  const centered = align === "center";

  return (
    <div
      className={cn(
        "space-y-4",
        centered ? "mx-auto max-w-3xl text-center" : "max-w-3xl text-left",
      )}
    >
      {eyebrow ? <Badge>{eyebrow}</Badge> : null}
      <div className="space-y-3">
        <h2 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">{title}</h2>
        {description ? (
          <p className="text-sm leading-relaxed text-text-muted sm:text-base">{description}</p>
        ) : null}
      </div>
      {action ? (
        <div className={cn("pt-1", centered ? "flex justify-center" : "flex justify-start")}>
          {action}
        </div>
      ) : null}
    </div>
  );
}
