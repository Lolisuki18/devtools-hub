import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  size?: number | string;
  withGlow?: boolean;
}

export function BrandLogo({
  className,
  size = 28,
  withGlow = false,
}: BrandLogoProps) {
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center transition-transform hover:scale-105",
        withGlow && "drop-shadow-[0_0_12px_rgba(16,185,129,0.35)]",
        className
      )}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="size-full"
      >
        <defs>
          <linearGradient id="blBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#090d16" />
            <stop offset="100%" stopColor="#022c22" />
          </linearGradient>
          <linearGradient id="blBrandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="50%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <linearGradient id="blSparkGrad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#6ee7b7" />
          </linearGradient>
          <linearGradient id="blBorderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#34d399" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#059669" stopOpacity="0.3" />
          </linearGradient>
        </defs>

        {/* Outer squircle */}
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="16"
          fill="url(#blBgGrad)"
          stroke="url(#blBorderGrad)"
          strokeWidth="2.5"
        />

        {/* Subtle inner highlight rim */}
        <rect
          x="4"
          y="4"
          width="56"
          height="56"
          rx="14"
          stroke="#34d399"
          strokeOpacity="0.15"
          strokeWidth="1"
        />

        {/* Code bracket left < */}
        <path
          d="M 23 21 L 13 32 L 23 43"
          stroke="url(#blBrandGrad)"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Code bracket right > */}
        <path
          d="M 41 21 L 51 32 L 41 43"
          stroke="url(#blBrandGrad)"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Center forge slash / */}
        <path
          d="M 36 17 L 28 47"
          stroke="url(#blSparkGrad)"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Center spark core */}
        <circle cx="32" cy="32" r="2.5" fill="#a7f3d0" />
      </svg>
    </div>
  );
}
