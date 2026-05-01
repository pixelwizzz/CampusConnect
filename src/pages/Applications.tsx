import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { collection, onSnapshot, query, where, doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { ExternalLink } from 'lucide-react';
import clsx from 'clsx';

/**
 * Applications Component
 * 
 * This component acts as the main tracker for the placement drive:
 * - Admin view: Renders a master list of all student applications across all companies,
 *   allowing admins to change the status (e.g. Applied -> Interview -> Selected).
 * - Student view: Renders a personalized list showing only the jobs the specific student
 *   has applied for and their current live statuses.
 */
export const Applications = () => {
  const { profile } = useAuth();
  
  // State for holding real-time application records
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Set up the listener whenever the user's profile loads
  useEffect(() => {
    if (!profile) return;
    
    // Determine the query scope based on user role
    // Admins need to see the entire collection. Students only see their own `userId`.
    const q = profile.role === 'admin' 
      ? query(collection(db, 'applications'))
      : query(collection(db, 'applications'), where('userId', '==', profile.uid));

    // Listen to the Firestore collection to push updates instantly to the UI
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const appsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setApplications(appsData);
      setLoading(false);
    });

    // Detach the listener to save resources when navigating away
    return () => unsubscribe();
  }, [profile]);

  /**
   * Updates the status of a specific application.
   * This is triggered by the Admin dropdown menu and synced immediately.
   */
  const updateStatus = async (appId: string, newStatus: string) => {
    try {
      // We only need to update the specific 'status' field, rather than overwriting the document
      await updateDoc(doc(db, 'applications', appId), { status: newStatus });
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  // Helper dictionary to map statuses to their respective UI tailwind colors
  const statusColors: Record<string, string> = {
    applied: 'bg-blue-100 text-blue-800',
    shortlisted: 'bg-orange-100 text-orange-800',
    interview: 'bg-purple-100 text-purple-800',
    rejected: 'bg-red-100 text-red-800',
    selected: 'bg-green-100 text-green-800'
  };

  if (loading) return <div className="text-gray-500">Loading applications...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        {profile?.role === 'admin' ? 'All Applications' : 'My Applications'}
      </h1>

      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          
          {/* Table Headers */}
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Job ID</th>
              {/* Only admins need to see the student ID column */}
              {profile?.role === 'admin' && (
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student ID</th>
              )}
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Resume</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              {/* Only admins have action controls */}
              {profile?.role === 'admin' && (
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              )}
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="bg-white divide-y divide-gray-200">
            {applications.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-4 text-center text-sm text-gray-500">No applications found.</td>
              </tr>
            )}
            
            {applications.map((app) => (
              <tr key={app.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{app.jobId}</td>
                
                {profile?.role === 'admin' && (
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{app.userId}</td>
                )}
                
                {/* Resume URL Link */}
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  {app.resumeUrl ? (
                    <a href={app.resumeUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-900 flex items-center gap-1 font-medium">
                      View PDF <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="text-gray-400">Not provided</span>
                  )}
                </td>
                
                {/* Status Pill Badge */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={clsx("px-2.5 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full capitalize", statusColors[app.status] || 'bg-gray-100 text-gray-800')}>
                    {app.status}
                  </span>
                </td>
                
                {/* Admin Status Dropdown Control */}
                {profile?.role === 'admin' && (
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <select 
                      value={app.status}
                      onChange={(e) => updateStatus(app.id, e.target.value)}
                      className="mt-1 block w-full pl-3 pr-10 py-1 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                    >
                      <option value="applied">Applied</option>
                      <option value="shortlisted">Shortlisted</option>
                      <option value="interview">Interview</option>
                      <option value="rejected">Rejected</option>
                      <option value="selected">Selected</option>
                    </select>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
