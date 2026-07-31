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

function getPasswordStrength(password) {
  if (!password) return { level: 0, text: '', color: '' };
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;

  if (score <= 2) return { level: score, text: 'Weak', color: 'bg-red-400' };
  if (score <= 3) return { level: score, text: 'Fair', color: 'bg-yellow-400' };
  if (score <= 4) return { level: score, text: 'Good', color: 'bg-blue-400' };
  return { level: score, text: 'Strong', color: 'bg-green-500' };
}

function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const { register: registerApi } = useAuth();
  const navigate = useNavigate();

  const strength = getPasswordStrength(passwordInput);

  const [formState, formAction, isPending] = useActionState(
    async (prevState, formData) => {
      const username = formData.get('username')?.trim();
      const email = formData.get('email')?.trim();
      const password = formData.get('password');

      if (!username || username.length < 3) return { error: 'Username must be at least 3 characters' };
      if (!email) return { error: 'Email is required' };
      if (!password || password.length < 8) return { error: 'Password must be at least 8 characters' };

      try {
        setSuccessMessage('');
        await registerApi(username, email, password);
        setSuccessMessage('Account created successfully! Redirecting to login...');
        setTimeout(() => navigate('/login'), 2000);
        return { error: '' };
      } catch (err) {
        return { error: err.response?.data?.message || 'Something went wrong' };
      }
    },
    { error: '' }
  );

  return (
    <>
      <motion.h2 className="text-lg font-semibold mb-6 text-gray-500 tracking-wide" variants={itemVariants}>
        Sign up for your account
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

          {successMessage && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-3.5 text-xs text-green-600 bg-green-50 border border-green-200 rounded-xl text-left flex items-start gap-2"
            >
              <span>✅</span>
              <span>{successMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div className="text-left" variants={itemVariants}>
          <label htmlFor="register-username" className={labelBaseClass}>Username</label>
          <input
            name="username"
            type="text"
            id="register-username"
            placeholder="Enter username"
            className={inputBaseClass}
          />
        </motion.div>

        <motion.div className="text-left" variants={itemVariants}>
          <label htmlFor="register-email" className={labelBaseClass}>Email</label>
          <input
            name="email"
            type="email"
            id="register-email"
            placeholder="Enter email address"
            className={inputBaseClass}
          />
        </motion.div>

        <motion.div className="text-left" variants={itemVariants}>
          <label htmlFor="register-password" className={labelBaseClass}>Password</label>
          <div className="relative">
            <input
              name="password"
              type={showPassword ? 'text' : 'password'}
              id="register-password"
              placeholder="Create password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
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
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" /><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" /><line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>

          <AnimatePresence>
            {passwordInput && (
              <motion.div
                className="mt-2"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <div className="flex gap-1.5 mb-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div
                      key={i}
                      className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i <= strength.level ? strength.color : 'bg-gray-200'}`}
                    />
                  ))}
                </div>
                <p className={`text-xs font-medium ${strength.level <= 2 ? 'text-red-500' : strength.level <= 3 ? 'text-yellow-600' : strength.level <= 4 ? 'text-blue-500' : 'text-green-600'}`}>
                  {strength.text}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <motion.div variants={itemVariants}>
          <button
            type="submit"
            disabled={isPending}
            className="w-full py-3.5 bg-gradient-to-r from-purple-brand to-blue-brand text-white border-none rounded-xl text-base font-bold cursor-pointer mt-2 shadow-lg shadow-purple-brand/30 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isPending ? 'Creating account...' : 'Sign Up'}
          </button>
        </motion.div>
      </form>
    </>
  );
}

export default RegisterForm;
