"use client";

import { type ReactNode, useCallback } from "react";

const variantMap = {
  "fade-up": "translateY(28px)",
  "fade-in": "none",
  "scale-up": "scale(0.96)",
} as const;

function useEntrance(
  transform: string,
  delay: number,
  duration: number,
  stagger?: number,
) {
  return useCallback(
    (element: HTMLElement | null) => {
      if (
        !element?.animate ||
        !window.IntersectionObserver ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }

      let wasOffscreen = false;
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) {
          wasOffscreen = true;
          return;
        }
        observer.disconnect();
        if (!wasOffscreen) return;

        const targets =
          stagger === undefined
            ? [element]
            : element.querySelectorAll("[data-stagger-child]");
        targets.forEach((target, index) => {
          target.animate(
            [
              { opacity: 0, transform },
              { opacity: 1, transform: "none" },
            ],
            {
              duration: duration * 1000,
              delay: (delay + index * (stagger ?? 0)) * 1000,
              easing: "ease",
              fill: "backwards",
            },
          );
        });
      });
      observer.observe(element);
      return () => observer.disconnect();
    },
    [delay, duration, stagger, transform],
  );
}

type AnimateInProps = {
  children: ReactNode;
  variant?: keyof typeof variantMap;
  delay?: number;
  duration?: number;
  className?: string;
  as?: "div" | "section" | "aside" | "footer";
};

export function AnimateIn({
  children,
  variant = "fade-up",
  delay = 0,
  duration = 0.7,
  className,
  as: Component = "div",
}: AnimateInProps) {
  const ref = useEntrance(variantMap[variant], delay, duration);

  return (
    <Component ref={ref} className={className}>
      {children}
    </Component>
  );
}

type StaggerProps = {
  children: ReactNode;
  stagger?: number;
  delay?: number;
  className?: string;
  as?: "div" | "section" | "ul";
};

export function StaggerIn({
  children,
  stagger = 0.1,
  delay = 0,
  className,
  as: Component = "div",
}: StaggerProps) {
  const ref = useEntrance("translateY(20px)", delay, 0.7, stagger);

  return (
    <Component ref={ref} className={className}>
      {children}
    </Component>
  );
}

export function StaggerChild({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div data-stagger-child="" className={className}>
      {children}
    </div>
  );
}
