import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const UnauthorizedPage: React.FC = () => {
  const { user } = useAuth();

  const getDashboardLink = (): string => {
    if (!user) return '/';
    if (user.role === 'team') return '/team/dashboard';
    if (user.role === 'admin') return '/admin/dashboard';
    return '/volunteer/dashboard';
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 py-20 text-center">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-rose-950/80 border border-rose-800 text-rose-400 font-mono text-xl font-bold mb-6">
        403
      </div>
      <h1 className="text-3xl font-bold text-white mb-2">Access Denied</h1>
      <p className="text-slate-400 max-w-md mb-8 text-sm leading-relaxed">
        You do not have the required permissions to access this area. If you believe this is an error, please verify your login credentials or speak with an event organizer.
      </p>
      <div className="flex space-x-4">
        <Link
          to="/"
          className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-medium text-sm transition"
        >
          Home
        </Link>
        {user && (
          <Link
            to={getDashboardLink()}
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition"
          >
            My Dashboard
          </Link>
        )}
      </div>
    </div>
  );
};
