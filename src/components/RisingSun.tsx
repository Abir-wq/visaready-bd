// The readiness meter: a red sun (both the Bangladeshi and Japanese flags have one)
// rising over the horizon. 0% = still below the horizon, 100% = fully risen.

const HORIZON = 64;
const RADIUS = 26;
const RISEN_Y = 32; // centre of the sun at 100%
const HIDDEN_Y = HORIZON + RADIUS + 2; // centre at 0%, just out of sight

export function RisingSun({ percent, label }: { percent: number; label: string }) {
  const clamped = Math.min(100, Math.max(0, percent));
  // Move the sun up with a transform, so the change can animate smoothly.
  const lift = ((HIDDEN_Y - RISEN_Y) * clamped) / 100;

  return (
    <svg
      viewBox="0 0 120 72"
      className="h-16 w-auto shrink-0 sm:h-20"
      role="img"
      aria-label={label}
    >
      <defs>
        <clipPath id="above-horizon">
          <rect x="0" y="0" width="120" height={HORIZON} />
        </clipPath>
      </defs>

      {/* Where the sun will be when everything is ready */}
      <circle
        cx="60"
        cy={RISEN_Y}
        r={RADIUS}
        fill="none"
        stroke="white"
        strokeOpacity="0.28"
        strokeDasharray="3 4"
      />

      <g clipPath="url(#above-horizon)">
        <circle
          cx="60"
          cy={HIDDEN_Y}
          r={RADIUS}
          className="fill-sun motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out"
          style={{ transform: `translateY(-${lift}px)` }}
        />
      </g>

      <line x1="0" x2="120" y1={HORIZON} y2={HORIZON} stroke="white" strokeOpacity="0.55" />
    </svg>
  );
}
