import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import { registerSchema } from '../schemas/authSchemas';

/**
 * RegisterForm — the core auth feature component for registration.
 * Uses React Hook Form + Zod for validation.
 * Designed to be reusable: can be placed in a page, modal, or any container.
 */
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const { register: registerApi } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, touchedFields },
    watch,
  } = useForm({
    resolver: zodResolver(registerSchema),
    mode: 'onTouched',
    defaultValues: {
      username: '',
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data) => {
    try {
      setServerError('');
      setSuccessMessage('');
      await registerApi(data.username, data.email, data.password);
      setSuccessMessage('Account created successfully! Redirecting to login...');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      setServerError(err.response?.data?.message || 'Something went wrong during registration');
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring', stiffness: 120, damping: 12 }
    }
  };

  const errorVariants = {
    hidden: { opacity: 0, y: -8, height: 0 },
    visible: { opacity: 1, y: 0, height: 'auto', transition: { type: 'spring', stiffness: 200, damping: 20 } },
    exit: { opacity: 0, y: -8, height: 0, transition: { duration: 0.15 } },
  };

  // Helper to determine input border style
  const getInputClassName = (fieldName) => {
    const base = 'w-full px-4 py-3 text-sm rounded-xl border-2 bg-gray-50 text-gray-800 outline-none transition-all duration-200 focus:bg-white focus:ring-4 placeholder:text-gray-300';
    if (errors[fieldName]) {
      return `${base} border-red-400 focus:border-red-500 focus:ring-red-100`;
    }
    if (touchedFields[fieldName] && !errors[fieldName]) {
      return `${base} border-green-400 focus:border-green-500 focus:ring-green-100`;
    }
    return `${base} border-gray-200 focus:border-purple-brand focus:ring-purple-glow`;
  };

  // Helper for label color
  const getLabelClassName = (fieldName) => {
    const base = 'block text-xs font-bold mb-2 uppercase tracking-widest transition-colors duration-200';
    if (errors[fieldName]) return `${base} text-red-500`;
    if (touchedFields[fieldName]) return `${base} text-green-600`;
    return `${base} text-gray-400`;
  };

  // Password strength indicator
  const password = watch('password');
  const getPasswordStrength = () => {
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
  };
  const strength = getPasswordStrength();

  return (
    <>
      <motion.h2
        className="text-lg font-semibold mb-6 text-gray-500 tracking-wide"
        variants={itemVariants}
      >
        Sign up for your account
      </motion.h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        {/* Alerts */}
        <AnimatePresence>
          {serverError && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-3.5 text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl text-left flex items-start gap-2"
            >
              <span className="text-sm leading-none">⚠️</span>
              <span>{serverError}</span>
            </motion.div>
          )}

          {successMessage && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-3.5 text-xs text-green-600 bg-green-50 border border-green-200 rounded-xl text-left flex items-start gap-2"
            >
              <span className="text-sm leading-none">✅</span>
              <span>{successMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Username Field */}
        <motion.div className="text-left" variants={itemVariants}>
          <label htmlFor="register-username" className={getLabelClassName('username')}>
            Username
          </label>
          <input
            type="text"
            id="register-username"
            placeholder="Enter username"
            autoComplete="username"
            {...register('username')}
            className={getInputClassName('username')}
          />
          <AnimatePresence mode="wait">
            {errors.username && (
              <motion.p
                key="username-error"
                className="mt-1.5 text-xs text-red-500 font-medium flex items-center gap-1"
                variants={errorVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <span>⚠</span> {errors.username.message}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Email Field */}
        <motion.div className="text-left" variants={itemVariants}>
          <label htmlFor="register-email" className={getLabelClassName('email')}>
            Email
          </label>
          <input
            type="email"
            id="register-email"
            placeholder="Enter email address"
            autoComplete="email"
            {...register('email')}
            className={getInputClassName('email')}
          />
          <AnimatePresence mode="wait">
            {errors.email && (
              <motion.p
                key="email-error"
                className="mt-1.5 text-xs text-red-500 font-medium flex items-center gap-1"
                variants={errorVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <span>⚠</span> {errors.email.message}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Password Field */}
        <motion.div className="text-left" variants={itemVariants}>
          <label htmlFor="register-password" className={getLabelClassName('password')}>
            Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              id="register-password"
              placeholder="Create password"
              autoComplete="new-password"
              {...register('password')}
              className={`${getInputClassName('password')} pr-12`}
            />
            <motion.button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-purple-brand transition-colors duration-200 focus:outline-none"
              whileTap={{ scale: 0.85 }}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              <AnimatePresence mode="wait" initial={false}>
                {showPassword ? (
                  <motion.svg
                    key="eye-off"
                    initial={{ opacity: 0, rotate: -10 }}
                    animate={{ opacity: 1, rotate: 0 }}
                    exit={{ opacity: 0, rotate: 10 }}
                    transition={{ duration: 0.15 }}
                    xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
                    fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                  >
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </motion.svg>
                ) : (
                  <motion.svg
                    key="eye"
                    initial={{ opacity: 0, rotate: 10 }}
                    animate={{ opacity: 1, rotate: 0 }}
                    exit={{ opacity: 0, rotate: -10 }}
                    transition={{ duration: 0.15 }}
                    xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
                    fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                  >
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </motion.svg>
                )}
              </AnimatePresence>
            </motion.button>
          </div>

          {/* Password Strength Bar */}
          <AnimatePresence>
            {password && (
              <motion.div
                className="mt-2"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <div className="flex gap-1.5 mb-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <motion.div
                      key={i}
                      className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i <= strength.level ? strength.color : 'bg-gray-200'
                        }`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ delay: i * 0.05, type: 'spring', stiffness: 200 }}
                    />
                  ))}
                </div>
                <p className={`text-xs font-medium ${strength.level <= 2 ? 'text-red-500' :
                    strength.level <= 3 ? 'text-yellow-600' :
                      strength.level <= 4 ? 'text-blue-500' : 'text-green-600'
                  }`}>
                  {strength.text}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {errors.password && (
              <motion.p
                key="password-error"
                className="mt-1.5 text-xs text-red-500 font-medium flex items-center gap-1"
                variants={errorVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <span>⚠</span> {errors.password.message}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Submit Button */}
        <motion.div variants={itemVariants}>
          <motion.button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 bg-gradient-to-r from-purple-brand to-blue-brand text-white border-none rounded-xl text-base font-bold cursor-pointer mt-2 shadow-lg shadow-purple-brand/30 disabled:opacity-60 disabled:cursor-not-allowed"
            whileHover={!isSubmitting ? {
              scale: 1.02,
              boxShadow: '0 20px 40px -8px rgba(100,80,140,0.5)',
              y: -2
            } : {}}
            whileTap={!isSubmitting ? { scale: 0.98, y: 0 } : {}}
            transition={{ type: 'spring', stiffness: 300, damping: 15 }}
          >
            {isSubmitting ? 'Creating account...' : 'Sign Up'}
          </motion.button>
        </motion.div>
      </form>
    </>
  );
}

export default RegisterForm;
