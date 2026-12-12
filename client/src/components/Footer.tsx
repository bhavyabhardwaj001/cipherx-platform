import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-white/10 bg-[#0d0e10] py-6 text-xs font-mono text-neutral-400 print:hidden">
      <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="tracking-wide text-neutral-300">
          CIPHERX &mdash; FLIGHT VX1998 &bull; UX Design Club, VIT Bhopal University
        </p>
        <div className="flex items-center gap-4 text-[11px]">
          <Link to="/demo" className="hover:text-[#ff4d1c] transition">
            Live Demo
          </Link>
          <Link to="/architecture" className="hover:text-[#ff4d1c] transition">
            Case Study
          </Link>
          <a
            href="https://github.com/bhavyabhardwaj001/cipherx-platform"
            target="_blank"
            rel="noreferrer"
            className="hover:text-white transition"
          >
            GitHub &nearr;
          </a>
        </div>
      </div>
    </footer>
  );
};
