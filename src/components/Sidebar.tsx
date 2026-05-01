import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Briefcase, FileText, Users, LogOut } from 'lucide-react';
import clsx from 'clsx';

export const Sidebar = () => {
  const { profile, logout } = useAuth();
  const location = useLocation();

  const studentLinks = [
    { name: 'Dashboard', path: '/student/dashboard', icon: LayoutDashboard },
    { name: 'Job Board', path: '/jobs', icon: Briefcase },
    { name: 'My Applications', path: '/student/applications', icon: FileText },
  ];

  const adminLinks = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Manage Jobs', path: '/jobs', icon: Briefcase },
    { name: 'All Applicants', path: '/admin/applications', icon: Users },
  ];

  const links = profile?.role === 'admin' ? adminLinks : studentLinks;

  return (
    <div className="w-64 bg-white border-r h-[calc(100vh-4rem)] flex flex-col fixed left-0 top-16">
      <div className="flex-1 py-6 flex flex-col gap-2 px-4">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname.startsWith(link.path);
          
          return (
            <Link
              key={link.path}
              to={link.path}
              className={clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors',
                isActive 
                  ? 'bg-indigo-50 text-indigo-700' 
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              )}
            >
              <Icon className={clsx('w-5 h-5', isActive ? 'text-indigo-700' : 'text-gray-400')} />
              {link.name}
            </Link>
          );
        })}
      </div>
      
      <div className="p-4 border-t">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium text-red-600 hover:bg-red-50 transition-colors w-full"
        >
          <LogOut className="w-5 h-5 text-red-500" />
          Logout
        </button>
      </div>
    </div>
  );
};
