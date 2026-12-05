import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-emerald-500/20 bg-[#020503] py-6 text-center text-xs font-mono text-emerald-500/60 print:hidden">
      <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
        <p className="tracking-wider uppercase">
          DECODE &bull; DISCOVER &bull; DOMINATE &mdash; CIPHER X: FLIGHT VX1998
        </p>
        <p className="text-emerald-100/40">
          Organised by UX Club, VIT Bhopal University &bull; samVITya 2026
        </p>
      </div>
    </footer>
  );
};
