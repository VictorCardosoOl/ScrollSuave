import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface Props {
  htmlFor?: string;
  title: string;
  description?: string;
  trailing?: ReactNode;
  children: ReactNode;
}

export function SettingRow({ htmlFor, title, description, trailing, children }: Props) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
      <div className="min-w-0 flex-1 basis-[180px]">
        <Label htmlFor={htmlFor} className="text-sm font-medium text-foreground">
          {title}
        </Label>
        {description && (
          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      <div
        className={cn(
          "flex max-w-full items-center gap-3",
          trailing ? "w-full sm:w-auto" : "shrink-0",
        )}
      >
        {children}
        {trailing && (
          <span className="shrink-0 text-right font-mono text-xs tabular-nums whitespace-nowrap text-muted-foreground sm:min-w-[7.5rem]">
            {trailing}
          </span>
        )}
      </div>
    </div>
  );
}
