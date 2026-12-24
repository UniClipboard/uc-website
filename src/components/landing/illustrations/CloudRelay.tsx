import { Laptop, Smartphone } from "lucide-react";
import { useId } from "react";

import { BrandLogo } from "@/components/landing/BrandLogo";

export function CloudRelay() {
  const prefix = useId();

  return (
    <svg
      viewBox="0 0 560 320"
      fill="none"
      className="absolute inset-0 size-full overflow-visible"
      aria-hidden
    >
      <defs>
        <linearGradient id={`${prefix}-blue`} x1=".34" y1="0" x2=".52" y2="1">
          <stop stopColor="#9be4ff" />
          <stop offset=".32" stopColor="#56baff" />
          <stop offset=".72" stopColor="#2084f9" />
          <stop offset="1" stopColor="#0665e5" />
        </linearGradient>
        <linearGradient id={`${prefix}-rim`} x2=".25" y2="1">
          <stop stopColor="#fff" stopOpacity=".96" />
          <stop offset=".44" stopColor="#ebfaff" stopOpacity=".2" />
          <stop offset="1" stopColor="#bdeaff" stopOpacity=".58" />
        </linearGradient>
        <linearGradient id={`${prefix}-ceramic`} x2=".4" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".65" stopColor="#f9fcff" />
          <stop offset="1" stopColor="#e4efff" />
        </linearGradient>
        <filter
          id={`${prefix}-float`}
          x="-80%"
          y="-75%"
          width="260%"
          height="280%"
        >
          <feDropShadow
            dx="0"
            dy="16"
            stdDeviation="16"
            floodColor="#0061cd"
            floodOpacity=".24"
          />
          <feDropShadow
            dx="0"
            dy="4"
            stdDeviation="4"
            floodColor="#0051a9"
            floodOpacity=".12"
          />
        </filter>
        <path
          id={`${prefix}-cloud`}
          d="M205 226a51 51 0 0 1-21-97.5 42 42 0 0 1 46-33.8A72 72 0 0 1 357 125a50.6 50.6 0 0 1-4.5 101Z"
        />
        <path
          id={`${prefix}-spark`}
          d="M0-12Q1-1 11 0Q1 1 0 12Q-1 1-11 0Q-1-1 0-12"
        />
        <g id={`${prefix}-tile`}>
          <rect x="-37" y="-35" width="74" height="74" rx="21" fill="#b4d3fc" />
          <rect
            x="-37"
            y="-37"
            width="74"
            height="74"
            rx="21"
            fill={`url(#${prefix}-ceramic)`}
            stroke="white"
            strokeWidth="2"
          />
        </g>
      </defs>

      <g stroke="var(--route)" transform="rotate(-14 278 164)">
        <ellipse
          cx="278"
          cy="164"
          rx="208"
          ry="89"
          strokeWidth="1.5"
          opacity=".2"
        />
        <ellipse
          cx="278"
          cy="164"
          rx="208"
          ry="89"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="2 10"
          opacity=".66"
        />
        <g fill="var(--apple-blue)" stroke="#f3faff" strokeWidth="3">
          <circle cx="157" cy="91.6" r="6" />
          <circle cx="400" cy="236" r="6" />
        </g>
      </g>

      <g fill="var(--route)">
        <use
          href={`#${prefix}-spark`}
          transform="translate(146 64) scale(.78)"
        />
        <use
          href={`#${prefix}-spark`}
          transform="translate(426 233) scale(.92)"
        />
        <circle cx="179" cy="263" r="3" opacity=".55" />
      </g>
      <g fill="white">
        <use
          href={`#${prefix}-spark`}
          transform="translate(380 55) scale(.68)"
        />
        <use
          href={`#${prefix}-spark`}
          transform="translate(149 250) scale(.55)"
        />
        <use
          href={`#${prefix}-spark`}
          transform="translate(444 214) scale(.45)"
        />
      </g>

      <g filter={`url(#${prefix}-float)`}>
        <use href={`#${prefix}-cloud`} y="5" fill="#0665d6" />
        <use
          href={`#${prefix}-cloud`}
          fill={`url(#${prefix}-blue)`}
          stroke={`url(#${prefix}-rim)`}
          strokeWidth="2.5"
        />
        <g transform="translate(239 111)">
          <BrandLogo variant="glyph" size={80} className="text-white" blink />
        </g>
      </g>

      <g
        transform="translate(78 210) rotate(-10)"
        filter={`url(#${prefix}-float)`}
      >
        <use href={`#${prefix}-tile`} />
        <Smartphone
          x="-19"
          y="-19"
          size={38}
          color="#147bea"
          strokeWidth={1.7}
        />
      </g>
      <g
        transform="translate(476 113) rotate(9)"
        filter={`url(#${prefix}-float)`}
      >
        <use href={`#${prefix}-tile`} />
        <Laptop x="-21" y="-22" size={42} color="#147bea" strokeWidth={1.65} />
      </g>
    </svg>
  );
}
