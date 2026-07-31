import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

function AssignedToDropdown({ members, selected, onChange }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedUser = members.find((m) => m._id === selected);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-3 py-2.5 border border-gray-200 rounded-xl bg-white text-sm hover:border-purple-brand/50 focus:border-purple-brand focus:ring-2 focus:ring-purple-brand/20 transition-all cursor-pointer"
      >
        <span className={`text-xs ${selectedUser ? 'text-gray-700 font-medium' : 'text-gray-400'}`}>
          {selectedUser ? selectedUser.username : 'Assign to...'}
        </span>
        <motion.svg
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24"
          fill="none" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
        >
          <polyline points="6 9 12 15 18 9" />
        </motion.svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scaleY: 0.95 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={{ opacity: 0, y: -6, scaleY: 0.95 }}
            transition={{ duration: 0.15 }}
            style={{ transformOrigin: 'top' }}
            className="absolute z-50 mt-1.5 w-full bg-white border border-gray-100 rounded-xl shadow-lg overflow-y-auto max-h-40"
          >
            <ul className="py-1">
              <li>
                <button
                  type="button"
                  onClick={() => { onChange(null); setOpen(false); }}
                  className="w-full px-3 py-2 text-xs text-left text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  Unassigned
                </button>
              </li>
              {members.map((m) => (
                <li key={m._id}>
                  <button
                    type="button"
                    onClick={() => { onChange(m); setOpen(false); }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors duration-100 cursor-pointer ${selected === m._id ? 'bg-purple-brand/5 font-semibold' : 'hover:bg-gray-50'}`}
                  >
                    <div className="w-7 h-7 rounded-lg bg-gray-200 flex items-center justify-center text-gray-700 text-[10px] font-bold">
                      {m.username[0].toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-700 truncate">{m.username}</p>
                      <p className="text-[11px] text-gray-400 truncate">{m.email}</p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default AssignedToDropdown;
