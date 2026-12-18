import React from 'react';
import { Link } from 'react-router-dom';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="flex-1 cipherx-grid-bg flex flex-col items-center justify-center px-4 py-16 text-center text-[#f3ede2]">
      <div className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#17191c] border border-[#ff4d1c]/40 text-[#ff4d1c] font-mono text-2xl font-bold mb-5">
        404
      </div>
      <h1 className="text-3xl font-bold text-[#f3ede2] mb-2">Page Not Found</h1>
      <p className="text-[#9a968e] max-w-md mb-8 text-sm leading-relaxed">
        The requested gate or flight record does not exist. Check the URL or return to the platform home.
      </p>
      <Link
        to="/"
        className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#ff4d1c] hover:bg-[#e84214] text-white font-semibold text-sm transition-colors"
      >
        Back to Home
      </Link>
    </div>
  );
};
