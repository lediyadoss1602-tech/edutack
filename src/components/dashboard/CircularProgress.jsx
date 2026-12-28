import React from 'react';

export function CircularProgress({
  percentage = 0,
  size = 148,
  strokeWidth = 12,
  hasData = true,
  label = 'Attendance',
  sublabel = '',
  dark = false,
}) {
  const clamped = Math.max(0, Math.min(100, Number(percentage) || 0));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = hasData
    ? circumference - (clamped / 100) * circumference
    : circumference;

  const strokeColor = !hasData
    ? dark
      ? 'rgba(255,255,255,0.2)'
      : '#CBD5E1'
    : clamped >= 75
    ? '#15803D'
    : clamped >= 65
    ? '#D0A049'
    : '#DC2626';

  const trackColor = dark ? 'rgba(255,255,255,0.12)' : '#E2E8F0';
  const textColor = dark ? 'text-white' : 'text-[#0F2137]';
  const labelColor = dark ? 'text-slate-300' : 'text-slate-500';

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={
        hasData
          ? `${label}: ${clamped.toFixed(1)} percent`
          : `${label}: no attendance recorded`
      }
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{
            transition: 'stroke-dashoffset 600ms cubic-bezier(0.16, 1, 0.3, 1), stroke 250ms ease',
          }}
        />
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-2">
        <span
          className={`font-mono font-bold tracking-tight tabular-nums leading-none ${textColor}`}
          style={{ fontSize: size >= 130 ? 28 : 18 }}
        >
          {hasData ? `${clamped.toFixed(1)}%` : '—'}
        </span>
        <span className={`mt-1 text-[11px] font-medium leading-tight ${labelColor}`}>
          {label}
        </span>
        {sublabel ? (
          <span className="mt-0.5 text-[10px] font-mono text-[#B8862D]">
            {sublabel}
          </span>
        ) : null}
      </div>
    </div>
  );
}
