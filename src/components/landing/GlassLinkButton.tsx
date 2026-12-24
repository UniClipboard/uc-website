"use client";

import type { ReactNode } from "react";

import {
  GlassButton,
  type GlassButtonProps,
} from "@/components/liquid-glass/glass-button";
import { Link } from "@/i18n/intent-link";

type Props = {
  href: string;
  children: ReactNode;
  external?: boolean;
  prefetch?: boolean;
} & Pick<
  GlassButtonProps,
  "material" | "size" | "tint" | "pull" | "icon" | "iconPosition" | "className"
>;

/**
 * Client-side wrapper for `<GlassButton asChild>` with Next.js `<Link>` / `<a>`.
 * Required when invoking `GlassButton asChild` from a React Server Component,
 * because `GlassButton` uses `React.Children.only` + `cloneElement`.
 */
export function GlassLinkButton({
  href,
  children,
  external = false,
  prefetch,
  ...glassProps
}: Props) {
  if (external) {
    return (
      <GlassButton asChild {...glassProps}>
        <a href={href} target="_blank" rel="noopener noreferrer">
          {children}
        </a>
      </GlassButton>
    );
  }

  if (href.startsWith("#")) {
    return (
      <GlassButton asChild {...glassProps}>
        <a href={href}>{children}</a>
      </GlassButton>
    );
  }

  return (
    <GlassButton asChild {...glassProps}>
      <Link href={href} prefetch={prefetch}>
        {children}
      </Link>
    </GlassButton>
  );
}
