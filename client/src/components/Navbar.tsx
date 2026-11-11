import React from 'react';
import { Link } from 'react-router-dom';

export const Navbar: React.FC = () => {
  return (
    <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center space-x-3 text-white font-bold text-xl tracking-tight hover:opacity-90 transition">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-600 text-white font-mono text-sm font-semibold">
            CX
          </span>
          <span>CipherX</span>
        </Link>

        <nav className="flex items-center space-x-6 text-sm font-medium text-slate-300">
          <Link to="/" className="hover:text-white transition">
            Home
          </Link>
          <span className="text-xs uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-400 font-mono">
            Milestone 1
          </span>
        </nav>
      </div>
    </header>
  );
};
