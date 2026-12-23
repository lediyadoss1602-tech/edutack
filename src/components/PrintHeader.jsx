import React from 'react';
import { CollegeCrest } from './CollegeCrest.jsx';
import { COLLEGE_INFO } from '../data/seedData.js';

export function PrintHeader({
  title,
  departmentName,
  metaItems = [],
  alwaysVisible = false,
}) {
  return (
    <div className={alwaysVisible ? 'block' : 'print-only'}>
      <div className="border-b-2 border-[#0F2137] pb-3 mb-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <CollegeCrest className="h-12 w-12 shrink-0" variant="light" />
            <div>
              <h1 className="text-lg font-bold tracking-tight text-[#0F2137] leading-tight">
                {COLLEGE_INFO.name}
              </h1>
              <p className="text-xs text-slate-600 mt-0.5">
                {COLLEGE_INFO.affiliation}
              </p>
              <p className="text-[11px] text-slate-500">{COLLEGE_INFO.address}</p>
            </div>
          </div>
          <div className="text-right text-[11px] text-slate-600 shrink-0">
            <div className="font-semibold text-[#0F2137]">EduTrack Record Sheet</div>
            <div className="font-mono tabular-nums mt-0.5">
              Printed: {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-300 pt-2.5">
          <div>
            <div className="text-sm font-bold text-[#0F2137]">{title}</div>
            {departmentName && (
              <div className="text-xs font-medium text-slate-700 mt-0.5">
                Department: {departmentName}
              </div>
            )}
          </div>
          {metaItems.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-700">
              {metaItems.map((item) => (
                <span key={item.label}>
                  <span className="font-semibold text-[#0F2137]">{item.label}:</span>{' '}
                  <span className="font-mono tabular-nums">{item.value}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function PrintSignatures({ leftLabel = 'Class Advisor', rightLabel = 'Head of Department (HOD)', alwaysVisible = false }) {
  return (
    <div
      className={`print-signatures mt-10 pt-4 ${
        alwaysVisible ? 'block' : 'print-only'
      }`}
    >
      <div className="grid grid-cols-3 gap-8 text-center text-xs text-slate-700">
        <div>
          <div className="h-12 border-b border-dashed border-slate-400" />
          <p className="mt-2 font-semibold text-[#0F2137]">{leftLabel}</p>
          <p className="text-[11px] text-slate-500">Signature & Date</p>
        </div>
        <div>
          <div className="h-12 border-b border-dashed border-slate-400" />
          <p className="mt-2 font-semibold text-[#0F2137]">Attendance Coordinator</p>
          <p className="text-[11px] text-slate-500">Verified By</p>
        </div>
        <div>
          <div className="h-12 border-b border-dashed border-slate-400" />
          <p className="mt-2 font-semibold text-[#0F2137]">{rightLabel}</p>
          <p className="text-[11px] text-slate-500">Signature & Seal</p>
        </div>
      </div>
    </div>
  );
}
