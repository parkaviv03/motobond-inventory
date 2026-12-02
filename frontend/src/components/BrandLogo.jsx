import React from 'react';

export default function BrandLogo({ dark = false, subtitle = '' }) {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0B192C] ring-1 ring-white/15 shadow-sm">
        <svg viewBox="0 0 40 40" className="h-6 w-6" fill="none" aria-hidden="true">
          <circle cx="20" cy="20" r="11" stroke="#3B82F6" strokeWidth="3.5" />
          <circle cx="20" cy="20" r="4.5" fill="#F8FAFC" />
          <path d="M20 9H33" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </div>
      <div className="leading-tight">
        <span
          className={`block text-[15px] font-bold tracking-tight ${
            dark ? 'text-white' : 'text-slate-900'
          }`}
        >
          Motobond <span className="font-semibold text-blue-500">Industries</span>
        </span>
        {subtitle ? (
          <span
            className={`block text-[11px] font-medium tracking-wide uppercase ${
              dark ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            {subtitle}
          </span>
        ) : null}
      </div>
    </div>
  );
}
