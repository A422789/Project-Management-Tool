import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, test, expect, vi, beforeEach } from 'vitest';
import LoginForm from '../../src/features/auth/components/LoginForm';
import RegisterForm from '../../src/features/auth/components/RegisterForm';
import { useAuth } from '../../src/features/auth/useAuth';
import { useNavigate } from 'react-router-dom';

// Mock useNavigate and useAuth hooks
vi.mock('react-router-dom', () => ({
  useNavigate: vi.fn(),
}));

vi.mock('../../src/features/auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

// Mock framer-motion to avoid animation issues in jsdom environment
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }) => <div {...props}>{children}</div>,
    h2: ({ children, ...props }) => <h2 {...props}>{children}</h2>,
  },
  AnimatePresence: ({ children }) => <>{children}</>,
}));

describe('Authentication Forms Unit Tests', () => {
  let mockLogin;
  let mockRegister;
  let mockNavigate;

  beforeEach(() => {
    vi.clearAllMocks();
    mockLogin = vi.fn();
    mockRegister = vi.fn();
    mockNavigate = vi.fn();

    useAuth.mockReturnValue({
      login: mockLogin,
      register: mockRegister,
    });

    useNavigate.mockReturnValue(mockNavigate);
  });

  describe('LoginForm', () => {
    test('should validate empty fields and show error message', async () => {
      render(<LoginForm />);

      const submitButton = screen.getByRole('button', { name: /log in/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/email is required/i)).toBeInTheDocument();
      });
      expect(mockLogin).not.toHaveBeenCalled();
    });

    test('should trigger login function and navigate on success', async () => {
      mockLogin.mockResolvedValueOnce({ success: true });
      render(<LoginForm />);

      const emailInput = screen.getByPlaceholderText(/enter email address/i);
      const passwordInput = screen.getByPlaceholderText(/enter password/i);
      const submitButton = screen.getByRole('button', { name: /log in/i });

      fireEvent.change(emailInput, { target: { value: 'user@example.com' } });
      fireEvent.change(passwordInput, { target: { value: 'password123' } });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockLogin).toHaveBeenCalledWith('user@example.com', 'password123');
      });
      expect(mockNavigate).toHaveBeenCalledWith('/projects');
    });

    test('should show error message when login fails', async () => {
      mockLogin.mockRejectedValueOnce({
        response: { data: { message: 'Invalid email or password' } }
      });
      render(<LoginForm />);

      const emailInput = screen.getByPlaceholderText(/enter email address/i);
      const passwordInput = screen.getByPlaceholderText(/enter password/i);
      const submitButton = screen.getByRole('button', { name: /log in/i });

      fireEvent.change(emailInput, { target: { value: 'wrong@example.com' } });
      fireEvent.change(passwordInput, { target: { value: 'wrongpass' } });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/invalid email or password/i)).toBeInTheDocument();
      });
    });
  });

  describe('RegisterForm', () => {
    test('should validate input constraints and display errors', async () => {
      render(<RegisterForm />);

      const submitButton = screen.getByRole('button', { name: /sign up/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/username must be at least 3 characters/i)).toBeInTheDocument();
      });
      expect(mockRegister).not.toHaveBeenCalled();
    });

    test('should dynamically calculate and show password strength', async () => {
      render(<RegisterForm />);

      const passwordInput = screen.getByPlaceholderText(/create password/i);
      
      // Weak password
      fireEvent.change(passwordInput, { target: { value: '123' } });
      expect(screen.getByText(/weak/i)).toBeInTheDocument();

      // Stronger password
      fireEvent.change(passwordInput, { target: { value: 'P@ssword12345' } });
      expect(screen.getByText(/strong/i)).toBeInTheDocument();
    });

    test('should call register function and redirect to login page on success', async () => {
      mockRegister.mockResolvedValueOnce({ success: true });
      render(<RegisterForm />);

      const usernameInput = screen.getByPlaceholderText(/enter username/i);
      const emailInput = screen.getByPlaceholderText(/enter email address/i);
      const passwordInput = screen.getByPlaceholderText(/create password/i);
      const submitButton = screen.getByRole('button', { name: /sign up/i });

      fireEvent.change(usernameInput, { target: { value: 'testuser' } });
      fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
      fireEvent.change(passwordInput, { target: { value: 'P@ssword123' } });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockRegister).toHaveBeenCalledWith('testuser', 'test@example.com', 'P@ssword123');
        expect(screen.getByText(/account created successfully/i)).toBeInTheDocument();
      });

      // Wait for the real 2-second redirect timeout to complete
      await new Promise((resolve) => setTimeout(resolve, 2100));
      expect(mockNavigate).toHaveBeenCalledWith('/login');
    }, 10000);
  });
});
