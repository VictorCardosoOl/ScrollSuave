import { motion } from "motion/react";
import { cn } from "@/lib/utils";

interface FlipLinkProps {
  text: string;
  className?: string;
}

const DURATION = 0.25;
const STAGGER = 0.022;

/**
 * Editorial character-by-character vertical flip hover micro-interaction.
 * Safe for single-line navigation links and footer links.
 */
export function FlipLink({ text, className }: FlipLinkProps) {
  const chars = text.split("");

  return (
    <motion.span
      initial="initial"
      whileHover="hovered"
      className={cn(
        "relative inline-block overflow-hidden whitespace-nowrap leading-[1.2]",
        className,
      )}
    >
      <span className="inline-block" aria-hidden="true">
        {chars.map((char, i) => (
          <motion.span
            key={`top-${i}`}
            variants={{
              initial: { y: 0 },
              hovered: { y: "-100%" },
            }}
            transition={{
              duration: DURATION,
              ease: "easeInOut",
              delay: STAGGER * i,
            }}
            className="inline-block"
          >
            {char === " " ? "\u00A0" : char}
          </motion.span>
        ))}
      </span>
      <span className="absolute inset-0 inline-block font-semibold" aria-hidden="true">
        {chars.map((char, i) => (
          <motion.span
            key={`bot-${i}`}
            variants={{
              initial: { y: "100%" },
              hovered: { y: 0 },
            }}
            transition={{
              duration: DURATION,
              ease: "easeInOut",
              delay: STAGGER * i,
            }}
            className="inline-block"
          >
            {char === " " ? "\u00A0" : char}
          </motion.span>
        ))}
      </span>
      <span className="sr-only">{text}</span>
    </motion.span>
  );
}
