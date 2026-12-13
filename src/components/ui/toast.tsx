import { type KeyboardEvent, type MouseEvent, useRef } from "react";
import { Toaster as Sonner, toast } from "sonner";

export function Toaster() {
  const rootRef = useRef<HTMLDivElement>(null);

  // Sonner dismisses one toast only through its close button, and its toast
  // elements carry no id to call `toast.dismiss(id)` with. So the button stays
  // mounted but hidden, and a click anywhere on the toast drives it. `!` beats
  // sonner's own `[data-sonner-toast] [data-close-button] { display: flex }`.
  const dismissToastFromTarget = (target: EventTarget | null) => {
    if (!(target instanceof Element) || target.closest("button")) return;

    const clickedToast = target.closest("[data-sonner-toast]");
    if (!clickedToast || !rootRef.current?.contains(clickedToast)) return;

    clickedToast.querySelector<HTMLButtonElement>("[data-close-button]")?.click();
  };

  const dismissClickedToast = (event: MouseEvent<HTMLDivElement>) => {
    dismissToastFromTarget(event.target);
  };

  const dismissKeyedToast = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape" || event.key === "Enter" || event.key === " ") {
      dismissToastFromTarget(event.target);
    }
  };

  return (
    <div
      ref={rootRef}
      className="contents"
      onClick={dismissClickedToast}
      onKeyDown={dismissKeyedToast}
    >
      <Sonner
        theme="light"
        closeButton
        position="bottom-right"
        duration={1500}
        toastOptions={{
          classNames: { closeButton: "!hidden" },
          style: {
            background: "hsl(var(--card))",
            color: "hsl(var(--foreground))",
            border: "1px solid hsl(var(--border))",
            width: "min(300px, calc(100vw - 2rem))",
            padding: "10px 14px",
          },
          className: "text-xs shadow-lg",
        }}
      />
    </div>
  );
}

export { toast };
