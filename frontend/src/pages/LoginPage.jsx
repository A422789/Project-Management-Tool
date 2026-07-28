import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import AuthLayout from '../features/auth/components/AuthLayout';
import LoginForm from '../features/auth/components/LoginForm';

/**
 * LoginPage — thin page shell for the Router.
 * Composes AuthLayout (background, card, logo) with LoginForm (business logic).
 */
function LoginPage() {
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring', stiffness: 120, damping: 12 }
    }
  };

  return (
    <AuthLayout>
      <LoginForm />

      <motion.div
        className="mt-8 border-t border-gray-100 pt-5 text-sm text-gray-500"
        variants={itemVariants}
      >
        <span>New to ProjectFlow? </span>
        <Link
          to="/register"
          className="text-blue-brand font-semibold no-underline transition-all duration-200 hover:text-purple-brand hover:underline"
        >
          Create an account
        </Link>
      </motion.div>
    </AuthLayout>
  );
}

export default LoginPage;
