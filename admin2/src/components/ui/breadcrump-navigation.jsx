import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'; // Adjusted path to match your shadcn/ui setup
import { Award } from 'lucide-react';

// Configuration for custom labels and icons
const breadcrumbConfig = {
  '/': { label: 'Home', icon: <Award className="h-4 w-4 text-primary-600" /> },
  '/dashboard': { label: 'Dashboard', icon: <Award className="h-4 w-4 text-primary-600" /> },
  '/dashboard/student-details': { label: 'Student Internship Details' },
  '/dashboard/fetch-details': { label: 'Student Onboard' },
  '/dashboard/performance': { label: 'Performance' },
  '/dashboard/placement-details': { label: 'Placement Details' },
  '/dashboard/final-record': { label: 'Final Record' },
  '/dashboard/edit-internship': { label: 'Edit Internship' },
  '/dashboard/add-internship': { label: 'Internship Form' },
};

// Utility to convert path segment to readable label
const formatLabel = (segment) => {
  if (!segment) return 'Home';
  return segment
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

export function BreadcrumbNavigation({ customItems = [] }) {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  // Build breadcrumb items
  const items = [
    // Always include Home as the root
    {
      href: '/',
      label: breadcrumbConfig['/']?.label || 'Home',
      icon: breadcrumbConfig['/']?.icon,
    },
    // Dynamically generate items for each path segment
    ...pathnames.map((segment, index) => {
      const href = `/${pathnames.slice(0, index + 1).join('/')}`;
      const config = breadcrumbConfig[href] || {};
      return {
        href,
        label: config.label || formatLabel(segment),
        icon: config.icon,
      };
    }),
  ];

  // Merge customItems if provided (allows overriding specific items)
  const mergedItems = customItems.length > 0 ? customItems : items;

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {mergedItems.map((item, index) => {
          const isLast = index === mergedItems.length - 1;
          return (
            <React.Fragment key={index}>
              <BreadcrumbItem>
                {item.href && !isLast ? (
                  <BreadcrumbLink asChild>
                    <Link to={item.href}>
                      {item.icon ? (
                        <>
                          {item.icon}
                          <span className="ml-2">{item.label}</span>
                        </>
                      ) : (
                        item.label
                      )}
                    </Link>
                  </BreadcrumbLink>
                ) : (
                  <BreadcrumbPage>
                    {item.icon ? (
                      <>
                        {item.icon}
                        <span className="ml-2">{item.label}</span>
                      </>
                    ) : (
                      item.label
                    )}
                  </BreadcrumbPage>
                )}
              </BreadcrumbItem>
              {!isLast && <BreadcrumbSeparator />}
            </React.Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

BreadcrumbNavigation.propTypes = {
  customItems: PropTypes.arrayOf(
    PropTypes.shape({
      href: PropTypes.string,
      label: PropTypes.string.isRequired,
      icon: PropTypes.node,
    })
  ),
};

BreadcrumbNavigation.defaultProps = {
  customItems: [],
};