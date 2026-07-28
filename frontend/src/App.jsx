import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProjectsLayout from './features/projects/components/ProjectsLayout';
import ProjectsPage from './pages/ProjectsPage';
import { AuthProvider } from './features/auth/hooks/useAuth';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Project routes */}
          <Route path="/projects" element={<ProjectsLayout />}>
            <Route index element={<ProjectsPage />} />
          </Route>

          {/* Default route redirects to login */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
