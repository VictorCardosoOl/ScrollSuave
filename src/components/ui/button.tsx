import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-full text-sm font-medium tracking-[-0.01em] ring-offset-background transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 active:scale-[0.97] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-45 disabled:hover:translate-y-0",
  {
    variants: {
      variant: {
        default:
          "btn-editorial-primary bg-[#0B0B0C] text-white shadow-[0_2px_8px_-2px_rgba(11,11,12,0.24)]",
        destructive:
          "bg-destructive text-destructive-foreground shadow-xs hover:bg-destructive/90",
        outline:
          "btn-editorial-outline border border-foreground/15 bg-white/95 text-foreground",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/75",
        ghost: "text-foreground hover:bg-foreground/5",
        link: "text-foreground underline-offset-4 hover:underline hover:translate-y-0",
      },
      size: {
        default: "min-h-[44px] sm:min-h-[40px] px-5 py-2",
        sm: "min-h-[44px] sm:min-h-[36px] rounded-full px-4 text-xs sm:text-sm",
        lg: "min-h-[48px] rounded-full px-7 text-sm font-semibold",
        icon: "h-11 w-11 sm:h-10 sm:w-10 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export function applyEditorialPointerCoords(
  event: React.PointerEvent<HTMLElement>,
) {
  const rect = event.currentTarget.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  const x = `${(((event.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`;
  const y = `${(((event.clientY - rect.top) / rect.height) * 100).toFixed(1)}%`;
  event.currentTarget.style.setProperty("--mx", x);
  event.currentTarget.style.setProperty("--my", y);
  if (event.type === "pointerenter") {
    event.currentTarget.style.setProperty("--enter-x", x);
    event.currentTarget.style.setProperty("--enter-y", y);
  }
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      onPointerEnter,
      onPointerMove,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : "button";
    const handlePointerEnter = (event: React.PointerEvent<HTMLButtonElement>) => {
      applyEditorialPointerCoords(event);
      onPointerEnter?.(event);
    };
    const handlePointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
      applyEditorialPointerCoords(event);
      onPointerMove?.(event);
    };
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
