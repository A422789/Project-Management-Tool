import React from 'react';
import { motion } from 'framer-motion';

/**
 * Shared layout shell for authentication pages (Login, Register).
 * Provides the gradient background, animated orbs, glassmorphism card,
 * and the TrelloBoard logo. Pages inject their feature component via `children`.
 */
function AuthLayout({ children }) {
  const cardVariants = {
    hidden: { opacity: 0, y: 40, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { type: 'spring', stiffness: 100, damping: 15, duration: 0.6 }
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 }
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

  const orbVariants = {
    animate: (i) => ({
      scale: [1, 1.2, 1],
      opacity: [0.2, 0.4, 0.2],
      transition: {
        duration: 4 + i,
        repeat: Infinity,
        ease: 'easeInOut'
      }
    })
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-purple-darker via-purple-brand to-blue-brand p-4 relative overflow-hidden">
      {/* Animated decorative orbs */}
      <motion.div
        className="absolute top-[-10%] left-[-5%] w-72 h-72 bg-purple-light/25 rounded-full blur-3xl"
        custom={0}
        variants={orbVariants}
        animate="animate"
      />
      <motion.div
        className="absolute bottom-[-10%] right-[-5%] w-96 h-96 bg-blue-brand/25 rounded-full blur-3xl"
        custom={1}
        variants={orbVariants}
        animate="animate"
      />
      <motion.div
        className="absolute top-1/2 left-1/4 w-48 h-48 bg-blue-lighter/15 rounded-full blur-2xl"
        custom={2}
        variants={orbVariants}
        animate="animate"
      />

      {/* Glassmorphism card */}
      <motion.div
        className="bg-white/95 backdrop-blur-sm p-10 rounded-2xl shadow-[0_25px_50px_-12px_rgba(100,80,140,0.35)] w-full max-w-md text-center relative z-10 border border-purple-lighter/20"
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        whileHover={{
          y: -4,
          boxShadow: '0 32px 64px -16px rgba(100,80,140,0.45)',
          transition: { duration: 0.3 }
        }}
      >
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Logo */}
          <motion.div
            className="flex items-center justify-center mb-8 gap-3"
            variants={itemVariants}
          >
            <motion.div
              className="w-10 h-10 bg-gradient-to-br from-purple-brand to-blue-brand rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-purple-brand/30"
              whileHover={{ rotate: [0, -10, 10, 0], transition: { duration: 0.5 } }}
            >
              P
            </motion.div>
            <div className="text-2xl font-extrabold bg-gradient-to-r from-purple-brand to-blue-brand bg-clip-text text-transparent tracking-tight">
              ProjectFlow
            </div>
          </motion.div>

          {/* Feature content injected here */}
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
}

export default AuthLayout;
