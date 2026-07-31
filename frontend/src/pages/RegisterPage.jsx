import { Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import AuthLayout from '../features/auth/components/AuthLayout';
import RegisterForm from '../features/auth/components/RegisterForm';
import { useAuth } from '../features/auth/useAuth';

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 120, damping: 12 }
  }
};

function RegisterPage() {
  const { isAuthenticated, loading } = useAuth();

  if (!loading && isAuthenticated) {
    return <Navigate to="/projects" replace />;
  }

  return (
    <AuthLayout>
      <RegisterForm />

      <motion.div
        className="mt-8 border-t border-gray-100 pt-5 text-sm text-gray-500 text-left"
        variants={itemVariants}
      >
        <span>Already have an account? </span>
        <Link
          to="/login"
          className="text-blue-brand font-semibold no-underline transition-all duration-200 hover:text-purple-brand hover:underline"
        >
          Log In
        </Link>
      </motion.div>
    </AuthLayout>
  );
}

export default RegisterPage;
