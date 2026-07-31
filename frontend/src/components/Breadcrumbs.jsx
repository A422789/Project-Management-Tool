import { useLocation, Link, useParams } from 'react-router-dom';

function Breadcrumbs() {
  const location = useLocation();
  const { projectId } = useParams();
  const pathnames = location.pathname.split('/').filter((x) => x);

  return (
    <nav className="flex items-center space-x-1 text-xs text-gray-400 font-medium select-none">
      <Link to="/" className="hover:text-purple-brand transition-colors duration-200">
        home
      </Link>
      {pathnames.map((name, index) => {
        const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`;
        const isLast = index === pathnames.length - 1;

        // If pathname matches the projectId, show the text instead of the ID
        const displayLabel = name === projectId ? 'project details' : name;

        return (
          <span key={name} className="flex items-center space-x-1">
            <span className="text-gray-300">/</span>
            {isLast ? (
              <span className="text-gray-600 font-semibold">{displayLabel}</span>
            ) : (
              <Link to={routeTo} className="hover:text-purple-brand transition-colors duration-200">
                {displayLabel}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}

export default Breadcrumbs;
