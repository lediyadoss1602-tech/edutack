import React, { useState } from 'react';
import { BarChart3, TrendingUp } from 'lucide-react';
import {
  formatReadableDate,
  formatShortDayLabel,
  formatWeekdayShort,
} from '../../utils/dateUtils.js';

export function AttendanceCharts({ series = [], hasStudents = false }) {
  const [hoveredBarIdx, setHoveredBarIdx] = useState(null);
  const [hoveredPointIdx, setHoveredPointIdx] = useState(null);

  const hasAnyRecorded = series.some((d) => d.recorded > 0);
  const maxCount = Math.max(
    1,
    ...series.map((d) => Math.max(d.present, d.absent))
  );

  // Percentage line chart coordinates
  const svgW = 520;
  const svgH = 210;
  const pad = { top: 20, right: 20, bottom: 38, left: 42 };
  const plotW = svgW - pad.left - pad.right;
  const plotH = svgH - pad.top - pad.bottom;

  const points = series.map((d, idx) => {
    const x =
      series.length <= 1
        ? pad.left + plotW / 2
        : pad.left + (idx / (series.length - 1)) * plotW;
    const y =
      d.recorded > 0
        ? pad.top + plotH - (Math.min(100, Math.max(0, d.percentage)) / 100) * plotH
        : null;
    return { ...d, x, y, idx };
  });

  const validPoints = points.filter((p) => p.y !== null);
  const linePath = validPoints
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    validPoints.length >= 2
      ? `${linePath} L ${validPoints[validPoints.length - 1].x.toFixed(1)} ${(
          pad.top + plotH
        ).toFixed(1)} L ${validPoints[0].x.toFixed(1)} ${(pad.top + plotH).toFixed(
          1
        )} Z`
      : '';

  const thresholdY = pad.top + plotH - 0.75 * plotH;

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      {/* Weekly Present vs Absent Grouped Bar Chart */}
      <section className="surface-card flex flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F2137]/8 text-[#0F2137]">
                <BarChart3 className="h-4 w-4" />
              </div>
              <h2 className="text-base font-semibold text-[#0F2137]">
                Weekly Attendance Overview
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Present vs absent comparison over the last 7 working days
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#0F2137]" />
              Present
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#D0A049]" />
              Absent
            </span>
          </div>
        </div>

        {!hasAnyRecorded ? (
          <div className="flex flex-1 flex-col items-center justify-center py-14 text-center">
            <BarChart3 className="h-9 w-9 text-slate-300" />
            <div className="mt-2.5 text-sm font-semibold text-slate-700">
              No attendance data for this period
            </div>
            <p className="mt-1 max-w-xs text-xs text-slate-500">
              {hasStudents
                ? 'Mark attendance for the selected filters to populate the weekly comparison chart.'
                : 'Enroll students and record attendance to view live weekly trends.'}
            </p>
          </div>
        ) : (
          <div className="relative mt-5 flex-1">
            {hoveredBarIdx !== null && series[hoveredBarIdx] && (
              <div className="pointer-events-none mb-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-[#0F2137] px-3 py-1.5 text-xs text-white shadow-sm">
                <span className="font-medium text-[#F0D5A0]">
                  {formatReadableDate(series[hoveredBarIdx].date)}
                </span>
                <span className="font-mono tabular-nums">
                  {series[hoveredBarIdx].present} Present ·{' '}
                  {series[hoveredBarIdx].absent} Absent
                  {series[hoveredBarIdx].late > 0
                    ? ` · ${series[hoveredBarIdx].late} Late`
                    : ''}
                </span>
              </div>
            )}
            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full min-w-[340px] h-auto"
                role="img"
                aria-label="Weekly present versus absent attendance bar chart"
              >
                {/* Horizontal gridlines */}
                {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                  const y = pad.top + plotH - frac * plotH;
                  const val = Math.round(frac * maxCount);
                  return (
                    <g key={frac}>
                      <line
                        x1={pad.left}
                        x2={svgW - pad.right}
                        y1={y}
                        y2={y}
                        stroke="#E2E8F0"
                        strokeDasharray={frac === 0 ? undefined : '3 3'}
                      />
                      <text
                        x={pad.left - 8}
                        y={y + 4}
                        textAnchor="end"
                        fontSize="10"
                        fill="#64748B"
                        className="font-mono"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}

                {/* Grouped bars */}
                {series.map((d, idx) => {
                  const groupW = plotW / Math.max(1, series.length);
                  const cx = pad.left + groupW * idx + groupW / 2;
                  const barW = Math.min(18, Math.max(10, groupW * 0.28));
                  const gap = 4;
                  const pH = d.present > 0 ? Math.max(4, (d.present / maxCount) * plotH) : 0;
                  const aH = d.absent > 0 ? Math.max(4, (d.absent / maxCount) * plotH) : 0;
                  const isHovered = hoveredBarIdx === idx;

                  return (
                    <g
                      key={d.date}
                      onMouseEnter={() => setHoveredBarIdx(idx)}
                      onMouseLeave={() => setHoveredBarIdx(null)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={pad.left + groupW * idx + 2}
                        y={pad.top}
                        width={groupW - 4}
                        height={plotH}
                        rx="6"
                        fill={isHovered ? 'rgba(15, 33, 55, 0.045)' : 'transparent'}
                      />
                      {/* Present Bar */}
                      {pH > 0 && (
                        <rect
                          x={cx - barW - gap / 2}
                          y={pad.top + plotH - pH}
                          width={barW}
                          height={pH}
                          rx="4"
                          fill={isHovered ? '#1E4068' : '#0F2137'}
                          style={{ transition: 'height 350ms ease, y 350ms ease, fill 150ms ease' }}
                        />
                      )}
                      {/* Absent Bar */}
                      {aH > 0 && (
                        <rect
                          x={cx + gap / 2}
                          y={pad.top + plotH - aH}
                          width={barW}
                          height={aH}
                          rx="4"
                          fill={isHovered ? '#B8862D' : '#D0A049'}
                          style={{ transition: 'height 350ms ease, y 350ms ease, fill 150ms ease' }}
                        />
                      )}
                      {/* X-axis label */}
                      <text
                        x={cx}
                        y={svgH - 20}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight={isHovered ? '700' : '500'}
                        fill={isHovered ? '#0F2137' : '#64748B'}
                      >
                        {formatWeekdayShort(d.date)}
                      </text>
                      <text
                        x={cx}
                        y={svgH - 7}
                        textAnchor="middle"
                        fontSize="9.5"
                        fill="#94A3B8"
                        className="font-mono"
                      >
                        {formatShortDayLabel(d.date)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        )}
      </section>

      {/* Attendance Percentage Graph */}
      <section className="surface-card flex flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F7EFE0] text-[#9A6E1F]">
                <TrendingUp className="h-4 w-4" />
              </div>
              <h2 className="text-base font-semibold text-[#0F2137]">
                Attendance Percentage Trend
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Daily attendance rate with the 75% minimum requirement marker
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200/70 px-2.5 py-0.5 text-[11px] font-semibold text-[#9A6E1F]">
            <span className="h-0.5 w-3 bg-[#B8862D] inline-block" />
            75% Target
          </span>
        </div>

        {!hasAnyRecorded ? (
          <div className="flex flex-1 flex-col items-center justify-center py-14 text-center">
            <TrendingUp className="h-9 w-9 text-slate-300" />
            <div className="mt-2.5 text-sm font-semibold text-slate-700">
              No trend data yet
            </div>
            <p className="mt-1 max-w-xs text-xs text-slate-500">
              Once attendance records are saved, the percentage graph will automatically plot each working day.
            </p>
          </div>
        ) : (
          <div className="relative mt-5 flex-1">
            {hoveredPointIdx !== null && points[hoveredPointIdx] && (
              <div className="pointer-events-none mb-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-[#0F2137] px-3 py-1.5 text-xs text-white shadow-sm">
                <span className="font-medium text-[#F0D5A0]">
                  {formatReadableDate(points[hoveredPointIdx].date)}
                </span>
                <span className="font-mono tabular-nums">
                  {points[hoveredPointIdx].recorded > 0
                    ? `${points[hoveredPointIdx].percentage.toFixed(1)}% (${points[hoveredPointIdx].present}/${points[hoveredPointIdx].recorded})`
                    : 'Not marked'}
                </span>
              </div>
            )}
            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full min-w-[340px] h-auto"
                role="img"
                aria-label="Attendance percentage trend line chart"
              >
                <defs>
                  <linearGradient id="edutrackPctArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0F2137" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#0F2137" stopOpacity="0.01" />
                  </linearGradient>
                </defs>

                {/* Gridlines */}
                {[0, 25, 50, 75, 100].map((val) => {
                  const y = pad.top + plotH - (val / 100) * plotH;
                  return (
                    <g key={val}>
                      <line
                        x1={pad.left}
                        x2={svgW - pad.right}
                        y1={y}
                        y2={y}
                        stroke={val === 75 ? '#D0A049' : '#E2E8F0'}
                        strokeWidth={val === 75 ? 1.25 : 1}
                        strokeDasharray={val === 0 ? undefined : val === 75 ? '5 4' : '3 3'}
                      />
                      <text
                        x={pad.left - 8}
                        y={y + 4}
                        textAnchor="end"
                        fontSize="10"
                        fontWeight={val === 75 ? '600' : '400'}
                        fill={val === 75 ? '#9A6E1F' : '#64748B'}
                        className="font-mono"
                      >
                        {val}%
                      </text>
                    </g>
                  );
                })}

                {/* Area fill */}
                {areaPath && <path d={areaPath} fill="url(#edutrackPctArea)" />}

                {/* Line */}
                {linePath && (
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#0F2137"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {/* 75% subtle label */}
                <text
                  x={svgW - pad.right - 2}
                  y={thresholdY - 5}
                  textAnchor="end"
                  fontSize="9.5"
                  fontWeight="600"
                  fill="#9A6E1F"
                >
                  75% min
                </text>

                {/* Data points & X labels */}
                {points.map((p) => {
                  const isHovered = hoveredPointIdx === p.idx;
                  const dotColor =
                    p.y === null
                      ? '#CBD5E1'
                      : p.percentage >= 75
                      ? '#15803D'
                      : p.percentage >= 65
                      ? '#D0A049'
                      : '#DC2626';

                  return (
                    <g
                      key={p.date}
                      onMouseEnter={() => setHoveredPointIdx(p.idx)}
                      onMouseLeave={() => setHoveredPointIdx(null)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={p.x - 20}
                        y={pad.top}
                        width={40}
                        height={plotH}
                        fill="transparent"
                      />
                      {p.y !== null && (
                        <>
                          {isHovered && (
                            <circle
                              cx={p.x}
                              cy={p.y}
                              r="9"
                              fill="rgba(15,33,55,0.1)"
                            />
                          )}
                          <circle
                            cx={p.x}
                            cy={p.y}
                            r={isHovered ? '5.5' : '4.5'}
                            fill={dotColor}
                            stroke="#FFFFFF"
                            strokeWidth="2"
                          />
                        </>
                      )}
                      <text
                        x={p.x}
                        y={svgH - 20}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight={isHovered ? '700' : '500'}
                        fill={isHovered ? '#0F2137' : '#64748B'}
                      >
                        {formatWeekdayShort(p.date)}
                      </text>
                      <text
                        x={p.x}
                        y={svgH - 7}
                        textAnchor="middle"
                        fontSize="9.5"
                        fill="#94A3B8"
                        className="font-mono"
                      >
                        {formatShortDayLabel(p.date)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
