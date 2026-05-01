import { useAuth } from '../context/AuthContext';
import { GraduationCap } from 'lucide-react';

export const Navbar = () => {
  const { profile } = useAuth();

  return (
    <nav className="h-16 bg-white border-b fixed top-0 w-full z-10 flex items-center justify-between px-6">
      <div className="flex items-center gap-2">
        <div className="bg-indigo-600 p-1.5 rounded-lg">
          <GraduationCap className="w-6 h-6 text-white" />
        </div>
        <span className="text-xl font-bold text-gray-900 tracking-tight">CampusConnect</span>
      </div>
      
      {profile && (
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm font-medium text-gray-900">{profile.name}</p>
            <p className="text-xs text-gray-500 capitalize">{profile.role}</p>
          </div>
          <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
            {profile.name.charAt(0).toUpperCase()}
          </div>
        </div>
      )}
    </nav>
  );
};
