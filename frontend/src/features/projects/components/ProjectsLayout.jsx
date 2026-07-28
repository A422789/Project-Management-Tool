import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Breadcrumbs from '../../../components/Breadcrumbs';

/**
 * ProjectsLayout — layout shell for projects.
 * Provides a top navbar and main content via <Outlet />.
 */
function ProjectsLayout() {
  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-gray-50">
      {/* Navbar */}
      <Navbar />

      {/* Page content */}
      <main className="flex-1 overflow-y-auto p-6">
        <div className="max-w-7xl mx-auto mb-6">
          <Breadcrumbs />
        </div>

        <Outlet />
      </main>
    </div>
  );
}

export default ProjectsLayout;
