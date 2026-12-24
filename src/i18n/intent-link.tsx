"use client";

import { type ComponentProps, useState } from "react";

import { Link as IntlLink } from "./navigation";

export function Link({
  prefetch,
  onPointerEnter,
  onFocus,
  ...props
}: ComponentProps<typeof IntlLink>) {
  const [interested, setInterested] = useState(false);

  return (
    <IntlLink
      {...props}
      prefetch={prefetch ?? (interested ? undefined : false)}
      onPointerEnter={(event) => {
        setInterested(true);
        onPointerEnter?.(event);
      }}
      onFocus={(event) => {
        setInterested(true);
        onFocus?.(event);
      }}
    />
  );
}
