import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

function MembersDropdown({ users, selected, onChange }) {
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

  const toggle = (id) =>
    onChange(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]);

  const selectedUsers = users.filter((u) => selected.includes(u._id));

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-3 py-2.5 border border-gray-200 rounded-xl bg-white text-sm hover:border-purple-brand/50 focus:border-purple-brand focus:ring-2 focus:ring-purple-brand/20 transition-all cursor-pointer"
      >
        <span className={`text-xs ${selectedUsers.length > 0 ? 'text-gray-700 font-medium' : 'text-gray-400'}`}>
          {selectedUsers.length > 0
            ? `${selectedUsers.length} member${selectedUsers.length > 1 ? 's' : ''} selected`
            : 'Select members...'}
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

      {selectedUsers.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {selectedUsers.map((u) => (
            <span key={u._id} className="inline-flex items-center gap-1 text-[11px] bg-purple-brand/10 text-purple-brand border border-purple-brand/20 rounded-lg px-2 py-0.5 font-medium">
              {u.username}
              <button type="button" onClick={() => toggle(u._id)} className="text-purple-brand/60 hover:text-purple-brand cursor-pointer leading-none text-sm">×</button>
            </span>
          ))}
        </div>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scaleY: 0.95 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={{ opacity: 0, y: -6, scaleY: 0.95 }}
            transition={{ duration: 0.15 }}
            style={{ transformOrigin: 'top' }}
            className="absolute z-50 mt-1.5 w-full bg-white border border-gray-100 rounded-xl shadow-lg overflow-hidden"
          >
            {users.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-4">No users available</p>
            ) : (
              <ul className="max-h-48 overflow-y-auto py-1">
                {users.map((u) => {
                  const isSelected = selected.includes(u._id);
                  return (
                    <li key={u._id}>
                      <button
                        type="button"
                        onClick={() => toggle(u._id)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors duration-100 cursor-pointer ${isSelected ? 'bg-purple-brand/5' : 'hover:bg-gray-50'}`}
                      >
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0 ${isSelected ? 'bg-gradient-to-br from-purple-brand to-blue-brand' : 'bg-gray-200'}`}>
                          {u.username[0].toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-gray-700 truncate">{u.username}</p>
                          <p className="text-[11px] text-gray-400 truncate">{u.email}</p>
                        </div>
                        <div className={`w-4 h-4 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-colors ${isSelected ? 'bg-purple-brand border-purple-brand' : 'border-gray-300'}`}>
                          {isSelected && (
                            <svg xmlns="http://www.w3.org/2000/svg" width="9" height="9" viewBox="0 0 24 24"
                              fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          )}
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default MembersDropdown;
