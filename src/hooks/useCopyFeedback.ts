import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { copyToClipboard } from "@/lib/donate";

/**
 * Reusable clipboard copy hook with toast notification and automatic
 * unmount timer cleanup (prevents state updates after unmount).
 */
export function useCopyFeedback(timeoutMs = 2400) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const copy = useCallback(
    async (value: string, toastMessage?: string) => {
      const ok = await copyToClipboard(value);
      if (!ok) return false;
      setCopied(true);
      if (toastMessage) {
        toast.success(toastMessage);
      }
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
        timerRef.current = null;
      }, timeoutMs);
      return true;
    },
    [timeoutMs],
  );

  return { copied, copy };
}
