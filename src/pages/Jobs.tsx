import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { collection, onSnapshot, query, addDoc, serverTimestamp, doc, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../lib/firebase';
import { Briefcase, Building, Clock, IndianRupee, UploadCloud, X } from 'lucide-react';

export const Jobs = () => {
  const { profile } = useAuth();
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Admin form state
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ company: '', role: '', ctc: '', deadline: '', description: '', eligibility: '' });

  // Apply Modal state
  const [applyingToJob, setApplyingToJob] = useState<string | null>(null);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'jobs'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const jobsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setJobs(jobsData);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handlePostJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    try {
      await addDoc(collection(db, 'jobs'), {
        ...formData,
        adminId: profile.uid,
        status: 'open',
        createdAt: serverTimestamp(),
        deadline: new Date(formData.deadline).toISOString(),
      });
      setShowForm(false);
      setFormData({ company: '', role: '', ctc: '', deadline: '', description: '', eligibility: '' });
    } catch (error) {
      console.error("Error posting job:", error);
    }
  };

  const submitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !applyingToJob || !resumeFile) return;
    
    setUploading(true);
    try {
      // 1. Upload Resume to Storage
      const storageRef = ref(storage, `resumes/${profile.uid}/${applyingToJob}_${resumeFile.name}`);
      await uploadBytes(storageRef, resumeFile);
      const downloadUrl = await getDownloadURL(storageRef);

      // 2. Save Application to Firestore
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
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Job Board</h1>
        {profile?.role === 'admin' && (
          <button 
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            {showForm ? 'Cancel' : 'Post New Job'}
          </button>
        )}
      </div>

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

      {/* Apply Modal */}
      {applyingToJob && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md relative shadow-2xl">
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
                  accept=".pdf"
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

      <div className="grid grid-cols-1 gap-4">
        {jobs.length === 0 && <p className="text-gray-500">No jobs posted yet.</p>}
        {jobs.map(job => (
          <div key={job.id} className="bg-white p-6 rounded-xl border shadow-sm hover:shadow-md transition-shadow flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-indigo-500" />
                {job.role}
              </h3>
              <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-gray-600">
                <span className="flex items-center gap-1"><Building className="w-4 h-4" /> {job.company}</span>
                <span className="flex items-center gap-1"><IndianRupee className="w-4 h-4" /> {job.ctc}</span>
                <span className="flex items-center gap-1 text-red-500"><Clock className="w-4 h-4" /> Deadline: {new Date(job.deadline).toLocaleDateString()}</span>
              </div>
              <p className="mt-3 text-sm text-gray-700 line-clamp-2">{job.description}</p>
            </div>
            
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
