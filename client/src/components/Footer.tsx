import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 py-8 text-center text-sm text-slate-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
        <p>CipherX Event Platform &bull; Theme-Independent Event Base</p>
        <p className="text-xs text-slate-600">
          Foundation Milestone &bull; Authentication &amp; Game engine available in upcoming milestones.
        </p>
      </div>
    </footer>
  );
};
