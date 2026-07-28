import React from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../auth/hooks/useAuth';
import { useNavigate } from 'react-router-dom';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const username = user?.username || 'user';
  const email = user?.email || '';

  const initials = username
    .split('_')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="h-16 flex items-center justify-between px-6 bg-white border-b border-gray-100 shadow-sm flex-shrink-0 z-10"
    >
      {/* Left: App Title / Branding */}
      <div className="flex flex-col justify-center">
        <h1 className="text-base font-bold text-gray-800 leading-none">Project Management</h1>
        <p className="text-xs text-gray-400 mt-0.5">{today}</p>
      </div>

      {/* Right: User menu */}
      <div className="flex items-center gap-3">
        {/* Notifications */}
        <motion.button
          whileTap={{ scale: 0.92 }}
          className="relative w-9 h-9 flex items-center justify-center rounded-xl bg-gray-50
            text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-all duration-200 border border-gray-100"
          aria-label="Notifications"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
        </motion.button>

        <div className="w-px h-6 bg-gray-200" />

        {/* User Info */}
        <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-brand to-blue-brand
            flex items-center justify-center text-white text-xs font-bold shadow-md shadow-purple-brand/30 flex-shrink-0">
            {initials}
          </div>
          <div className="hidden md:flex flex-col text-left">
            <span className="text-xs font-semibold text-gray-700 leading-none">{username}</span>
            <span className="text-xs text-gray-400 mt-0.5">{email}</span>
          </div>
        </div>

        <div className="w-px h-6 bg-gray-200" />

        {/* Logout Button */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleLogout}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-100 text-red-500 hover:bg-red-50 text-xs font-semibold transition-all duration-200 cursor-pointer"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          Logout
        </motion.button>
      </div>
    </motion.header>
  );
}

export default Navbar;
