import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Briefcase, Calendar, CheckCircle } from 'lucide-react';

export const StudentDashboard = () => {
  const { profile } = useAuth();
  const [stats, setStats] = useState({
    applied: 0,
    shortlisted: 0,
    selected: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      if (!profile?.uid) return;
      try {
        const q = query(collection(db, 'applications'), where('userId', '==', profile.uid));
        const snapshot = await getDocs(q);
        
        let applied = 0, shortlisted = 0, selected = 0;
        
        snapshot.forEach((doc) => {
          const status = doc.data().status;
          applied++;
          if (status === 'shortlisted' || status === 'interview') shortlisted++;
          if (status === 'selected') selected++;
        });
        
        setStats({ applied, shortlisted, selected });
      } catch (error) {
        console.error("Error fetching student stats:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchStats();
  }, [profile]);

  if (loading) return <div className="text-gray-500">Loading dashboard...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Welcome back, {profile?.name} 👋</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl border shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
            <Briefcase className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Total Applied</p>
            <p className="text-2xl font-bold text-gray-900">{stats.applied}</p>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl border shadow-sm flex items-center gap-4">
          <div className="p-3 bg-orange-50 text-orange-600 rounded-lg">
            <Calendar className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">In Progress / Shortlisted</p>
            <p className="text-2xl font-bold text-gray-900">{stats.shortlisted}</p>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl border shadow-sm flex items-center gap-4">
          <div className="p-3 bg-green-50 text-green-600 rounded-lg">
            <CheckCircle className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Offers Received</p>
            <p className="text-2xl font-bold text-gray-900">{stats.selected}</p>
          </div>
        </div>
      </div>
      
      <div className="bg-white p-6 rounded-xl border shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h2>
        {stats.applied === 0 ? (
          <p className="text-gray-500 text-sm">You haven't applied to any jobs yet. Check the Job Board to get started!</p>
        ) : (
          <p className="text-gray-500 text-sm">Your recent application updates will appear here.</p>
        )}
      </div>
    </div>
  );
};
