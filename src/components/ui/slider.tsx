import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { cn } from "@/lib/utils";

/**
 * Editorial Slider with signature coral-rose-violet gradient fill and
 * crisp obsidian-ringed tactile thumb.
 */
const Slider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>
>(({ className, "aria-label": ariaLabel, ...props }, ref) => (
  <SliderPrimitive.Root
    ref={ref}
    className={cn(
      "group relative flex w-full touch-none select-none items-center py-2",
      className,
    )}
    {...props}
  >
    <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-black/15 motion-safe:transition-colors group-hover:bg-black/20">
      <SliderPrimitive.Range className="bg-editorial-gradient absolute h-full motion-safe:transition-all" />
    </SliderPrimitive.Track>
    <SliderPrimitive.Thumb
      aria-label={ariaLabel}
      className={cn(
        "block h-5 w-5 rounded-full border-2 border-[#0B0B0C] bg-white shadow-[0_2px_8px_rgba(11,11,12,0.18)] ring-offset-background",
        "motion-safe:transition-transform motion-safe:duration-150",
        "hover:scale-110 hover:border-[#D96B96] active:scale-120",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        "disabled:pointer-events-none disabled:opacity-50",
      )}
    />
  </SliderPrimitive.Root>
));
Slider.displayName = SliderPrimitive.Root.displayName;

export { Slider };
