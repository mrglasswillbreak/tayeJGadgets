"use client";

import {
  motion,
  useAnimationControls,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "framer-motion";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type RevealOnScrollProps = Readonly<{
  children: ReactNode;
  className?: string;
  amount?: number;
  offset?: number;
  delay?: number;
  duration?: number;
}>;

export function RevealOnScroll({
  children,
  className,
  amount = 0.2,
  offset = 24,
  delay = 0,
  duration = 0.45,
}: RevealOnScrollProps) {
  const controls = useAnimationControls();
  const { scrollY } = useScroll();
  const lastScrollYRef = useRef(0);
  const [direction, setDirection] = useState<"up" | "down">("down");
  const shouldReduceMotion = useReducedMotion();

  useMotionValueEvent(scrollY, "change", (current) => {
    const previous = lastScrollYRef.current;
    if (current > previous) {
      setDirection("down");
    } else if (current < previous) {
      setDirection("up");
    }
    lastScrollYRef.current = current;
  });

  useEffect(() => {
    if (shouldReduceMotion) {
      controls.set("visible");
      return;
    }

    controls.set(direction === "down" ? "hiddenDown" : "hiddenUp");
  }, [controls, direction, shouldReduceMotion]);

  return (
    <motion.div
      className={cn(className)}
      initial={shouldReduceMotion ? "visible" : "hiddenDown"}
      animate={controls}
      viewport={{ amount, once: false }}
      onViewportEnter={() => {
        controls.start("visible");
      }}
      onViewportLeave={() => {
        controls.start(direction === "down" ? "exitUp" : "exitDown");
      }}
      variants={{
        hiddenDown: { opacity: 0, y: offset },
        hiddenUp: { opacity: 0, y: -offset },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration, ease: [0.22, 1, 0.36, 1], delay },
        },
        exitUp: {
          opacity: 0,
          y: -offset,
          transition: { duration: duration * 0.65, ease: "easeOut" },
        },
        exitDown: {
          opacity: 0,
          y: offset,
          transition: { duration: duration * 0.65, ease: "easeOut" },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

type StaggerRevealProps = Readonly<{
  children: ReactNode;
  className?: string;
  amount?: number;
  stagger?: number;
}>;

export function StaggerReveal({
  children,
  className,
  amount = 0.2,
  stagger = 0.08,
}: StaggerRevealProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className={cn(className)}
      initial={shouldReduceMotion ? "visible" : "hidden"}
      whileInView="visible"
      viewport={{ amount, once: false }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: shouldReduceMotion ? 0 : stagger,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export const staggerItemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
};
