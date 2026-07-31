import { Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import AuthLayout from '../features/auth/components/AuthLayout';
import LoginForm from '../features/auth/components/LoginForm';
import { useAuth } from '../features/auth/useAuth';

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 120, damping: 12 }
  }
};

function LoginPage() {
  const { isAuthenticated, loading } = useAuth();

  if (!loading && isAuthenticated) {
    return <Navigate to="/projects" replace />;
  }

  return (
    <AuthLayout>
      <LoginForm />

      <motion.div
        className="mt-8 border-t border-gray-100 pt-5 text-sm text-gray-500 text-left"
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
