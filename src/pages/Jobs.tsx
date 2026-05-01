import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { collection, onSnapshot, query, addDoc, serverTimestamp, doc, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../lib/firebase';
import { Briefcase, Building, Clock, IndianRupee, UploadCloud, X } from 'lucide-react';

/**
 * Jobs Component
 * 
 * Core module of CampusConnect. Serves two distinct purposes based on user role:
 * - Admin: Allows the placement cell to create and post new job opportunities.
 * - Student: Displays a feed of all available jobs and handles the application & resume upload flow.
 */
export const Jobs = () => {
  const { profile } = useAuth();
  
  // State for holding jobs fetched from Firestore
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // States specifically for the Admin "Post Job" form
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ company: '', role: '', ctc: '', deadline: '', description: '', eligibility: '' });

  // States specifically for the Student "Apply & Upload Resume" Modal
  const [applyingToJob, setApplyingToJob] = useState<string | null>(null);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  // Fetch jobs in real-time when the component mounts
  useEffect(() => {
    const q = query(collection(db, 'jobs'));
    
    // onSnapshot creates a persistent connection. 
    // Whenever a job is added/deleted in the database, this callback runs instantly.
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const jobsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setJobs(jobsData);
      setLoading(false);
    });
    
    // Clean up the listener to prevent memory leaks when navigating away
    return () => unsubscribe();
  }, []);

  /**
   * Handles saving a new job opportunity to the database (Admin Only).
   */
  const handlePostJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    try {
      await addDoc(collection(db, 'jobs'), {
        ...formData,
        adminId: profile.uid,
        status: 'open',
        createdAt: serverTimestamp(), // Ensure server consistency for timestamps
        deadline: new Date(formData.deadline).toISOString(),
      });
      
      // Reset the form UI
      setShowForm(false);
      setFormData({ company: '', role: '', ctc: '', deadline: '', description: '', eligibility: '' });
    } catch (error) {
      console.error("Error posting job:", error);
    }
  };

  /**
   * Handles the complex flow of uploading a PDF resume and registering an application (Student Only).
   */
  const submitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !applyingToJob || !resumeFile) return;
    
    setUploading(true);
    try {
      // Step 1: Upload the Resume PDF to Firebase Storage securely
      const storageRef = ref(storage, `resumes/${profile.uid}/${applyingToJob}_${resumeFile.name}`);
      await uploadBytes(storageRef, resumeFile);
      const downloadUrl = await getDownloadURL(storageRef);

      // Step 2: Create an application document linking the student, job, and resume URL
      // We use a composite ID (studentUid_jobId) to prevent duplicate applications
      const appId = `${profile.uid}_${applyingToJob}`;
      await setDoc(doc(db, 'applications', appId), {
        id: appId,
        userId: profile.uid,
        jobId: applyingToJob,
        status: 'applied',
        resumeUrl: downloadUrl,
        appliedAt: serverTimestamp(),
      });
      
      alert('Application and Resume submitted successfully!');
      setApplyingToJob(null);
      setResumeFile(null);
    } catch (error) {
      console.error("Error applying:", error);
      alert('Failed to apply. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <div className="text-gray-500">Loading jobs...</div>;

  return (
    <div>
      {/* Header Area */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Job Board</h1>
        
        {/* Only admins see the button to toggle the job creation form */}
        {profile?.role === 'admin' && (
          <button 
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            {showForm ? 'Cancel' : 'Post New Job'}
          </button>
        )}
      </div>

      {/* Admin Post Job Form Wrapper */}
      {showForm && profile?.role === 'admin' && (
        <div className="bg-white p-6 rounded-xl border shadow-sm mb-8">
          <h2 className="text-lg font-semibold mb-4">Post a New Job Opportunity</h2>
          <form onSubmit={handlePostJob} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input required placeholder="Company Name" className="border p-2 rounded" value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} />
            <input required placeholder="Role / Position" className="border p-2 rounded" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} />
            <input required placeholder="CTC (e.g., 10 LPA)" className="border p-2 rounded" value={formData.ctc} onChange={e => setFormData({...formData, ctc: e.target.value})} />
            <input required type="date" className="border p-2 rounded" value={formData.deadline} onChange={e => setFormData({...formData, deadline: e.target.value})} />
            <textarea required placeholder="Eligibility Criteria" className="border p-2 rounded md:col-span-2" value={formData.eligibility} onChange={e => setFormData({...formData, eligibility: e.target.value})} />
            <textarea required placeholder="Job Description" className="border p-2 rounded md:col-span-2" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
            <div className="md:col-span-2">
              <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium w-full md:w-auto">Post Job</button>
            </div>
          </form>
        </div>
      )}

      {/* Student Apply Modal Wrapper */}
      {applyingToJob && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md relative shadow-2xl">
            {/* Close Modal Button */}
            <button onClick={() => setApplyingToJob(null)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
            
            <h2 className="text-xl font-bold mb-2">Upload Your Resume</h2>
            <p className="text-gray-500 text-sm mb-6">Attach your CV (PDF) to complete your application.</p>
            
            <form onSubmit={submitApplication}>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center mb-6 hover:bg-gray-50 transition-colors">
                <UploadCloud className="w-10 h-10 text-indigo-500 mb-2" />
                <input 
                  type="file" 
                  accept=".pdf" // Restrict to PDF only to prevent arbitrary file execution
                  required
                  onChange={(e) => setResumeFile(e.target.files ? e.target.files[0] : null)}
                  className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                />
              </div>
              <button 
                type="submit" 
                disabled={uploading || !resumeFile}
                className="w-full bg-indigo-600 text-white font-medium py-2.5 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
              >
                {uploading ? 'Uploading & Applying...' : 'Submit Application'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Main Job Feed */}
      <div className="grid grid-cols-1 gap-4">
        {jobs.length === 0 && <p className="text-gray-500">No jobs posted yet.</p>}
        
        {jobs.map(job => (
          <div key={job.id} className="bg-white p-6 rounded-xl border shadow-sm hover:shadow-md transition-shadow flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-indigo-500" />
                {job.role}
              </h3>
              
              {/* Job Metadata Tags */}
              <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-gray-600">
                <span className="flex items-center gap-1"><Building className="w-4 h-4" /> {job.company}</span>
                <span className="flex items-center gap-1"><IndianRupee className="w-4 h-4" /> {job.ctc}</span>
                <span className="flex items-center gap-1 text-red-500"><Clock className="w-4 h-4" /> Deadline: {new Date(job.deadline).toLocaleDateString()}</span>
              </div>
              
              <p className="mt-3 text-sm text-gray-700 line-clamp-2">{job.description}</p>
            </div>
            
            {/* Action button: Only visible to students */}
            {profile?.role === 'student' && (
              <button 
                onClick={() => setApplyingToJob(job.id)}
                className="px-6 py-2 bg-indigo-50 text-indigo-700 font-medium rounded-lg hover:bg-indigo-100 transition-colors whitespace-nowrap"
              >
                Apply Now
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
