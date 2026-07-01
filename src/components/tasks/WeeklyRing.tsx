import { useEffect, useRef } from 'react';

interface WeeklyRingProps {
  percent: number; // 0–100
  size?: number;
  strokeWidth?: number;
}

export function WeeklyRing({ percent, size = 72, strokeWidth = 6 }: WeeklyRingProps) {
  const circleRef = useRef<SVGCircleElement>(null);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const ringColor =
    percent === 100
      ? '#10b981'   // green
      : percent >= 50
      ? '#f59e0b'   // amber
      : percent > 0
      ? '#8b5cf6'   // purple
      : '#374151';  // grey (empty)

  useEffect(() => {
    if (!circleRef.current) return;
    const offset = circumference - (percent / 100) * circumference;
    circleRef.current.style.strokeDashoffset = String(offset);
  }, [percent, circumference]);

  return (
    // relative wrapper so the % label can be absolutely centred
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        style={{ position: 'absolute', top: 0, left: 0, transform: 'rotate(-90deg)' }}
      >
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={strokeWidth}
        />
        {/* Animated progress arc */}
        <circle
          ref={circleRef}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={ringColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
          style={{
            transition: 'stroke-dashoffset 0.9s cubic-bezier(0.4,0,0.2,1), stroke 0.4s ease',
          }}
        />
      </svg>

      {/* Centre percentage label */}
      <span
        className="relative z-10 text-[11px] font-bold leading-none"
        style={{ color: ringColor }}
      >
        {percent}%
      </span>
    </div>
  );
}
