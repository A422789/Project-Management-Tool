import React from 'react';
import { useLocation, Link } from 'react-router-dom';

function Breadcrumbs() {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  return (
    <nav className="flex items-center space-x-1 text-xs text-gray-400 font-medium select-none">
      <Link to="/" className="hover:text-purple-brand transition-colors duration-200">
        home
      </Link>
      {pathnames.map((name, index) => {
        const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`;
        const isLast = index === pathnames.length - 1;

        return (
          <React.Fragment key={name}>
            <span className="text-gray-300">/</span>
            {isLast ? (
              <span className="text-gray-600 font-semibold">{name}</span>
            ) : (
              <Link to={routeTo} className="hover:text-purple-brand transition-colors duration-200">
                {name}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

export default Breadcrumbs;
