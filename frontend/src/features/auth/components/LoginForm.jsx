import { useState, useActionState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../useAuth';
import { useNavigate } from 'react-router-dom';

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 120, damping: 12 } }
};

const inputBaseClass = 'w-full px-4 py-3 text-sm rounded-xl border border-gray-200 bg-gray-50 text-gray-800 outline-none transition-all duration-200 focus:bg-white focus:ring-4 focus:border-purple-brand focus:ring-purple-glow placeholder:text-gray-300';
const labelBaseClass = 'block text-xs font-bold mb-2 uppercase tracking-widest text-gray-400';

function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const [formState, formAction, isPending] = useActionState(
    async (prevState, formData) => {
      const email = formData.get('email')?.trim();
      const password = formData.get('password');

      if (!email) return { error: 'Email is required' };
      if (!password) return { error: 'Password is required' };

      try {
        await login(email, password);
        navigate('/projects');
        return { error: '' };
      } catch (err) {
        return { error: err.response?.data?.message || 'Invalid email or password' };
      }
    },
    { error: '' }
  );

  return (
    <>
      <motion.h2 className="text-lg font-semibold mb-6 text-gray-500 tracking-wide" variants={itemVariants}>
        Log in to your account
      </motion.h2>

      <form action={formAction} className="space-y-5" noValidate>
        <AnimatePresence>
          {formState.error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-3.5 text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl text-left flex items-start gap-2"
            >
              <span>⚠️</span>
              <span>{formState.error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div className="text-left" variants={itemVariants}>
          <label htmlFor="login-email" className={labelBaseClass}>Email</label>
          <input
            name="email"
            type="email"
            id="login-email"
            placeholder="Enter email address"
            className={inputBaseClass}
          />
        </motion.div>

        <motion.div className="text-left" variants={itemVariants}>
          <label htmlFor="login-password" className={labelBaseClass}>Password</label>
          <div className="relative">
            <input
              name="password"
              type={showPassword ? 'text' : 'password'}
              id="login-password"
              placeholder="Enter password"
              className={`${inputBaseClass} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-purple-brand transition-colors duration-200 focus:outline-none cursor-pointer"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                </svg>
              )}
            </button>
          </div>
        </motion.div>

        <motion.div variants={itemVariants}>
          <button
            type="submit"
            disabled={isPending}
            className="w-full py-3.5 bg-gradient-to-r from-purple-brand to-blue-brand text-white border-none rounded-xl text-base font-bold cursor-pointer mt-2 shadow-lg shadow-purple-brand/30 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isPending ? 'Logging in...' : 'Log In'}
          </button>
        </motion.div>
      </form>
    </>
  );
}

export default LoginForm;
