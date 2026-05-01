🚀 Project: Real-Time Campus Placement Tracker System
🎯 Problem Statement

Students struggle to track:

Which companies are hiring
Application deadlines
Their application status
Peer progress / competition

👉 Build a centralized real-time system for this.

🧱 Core Features
🔐 1. Authentication (Firebase Auth)
Signup/Login (Email + Google)
Role-based access:
Student
Admin (Placement Cell)
🗄️ 2. Job Listings (Firestore)

Admin can:

Add company details
Role, CTC, eligibility
Deadline

Students can:

View listings
Filter/search
🔄 3. Real-Time Updates (Firestore Listeners)
When admin posts a job → appears instantly
Deadline updates → reflect live
Status changes → real-time sync

👉 This is where Firebase shines

📊 4. Application Tracker

Each student can:

Apply to jobs
Track status:
Applied
Shortlisted
Interview
Rejected
Selected
🔔 5. Notifications (Optional Advanced)
New job alert
Deadline reminder
Status update

(Use Firebase Cloud Messaging)

📁 6. Resume Upload (Firebase Storage)
Upload resume
Store file URL in Firestore
📈 7. Dashboard (Key Differentiator)

Student Dashboard:

Applied jobs
Upcoming deadlines
Status summary

Admin Dashboard:

Total applicants
Selection stats
🧠 System Design (Interview Gold)
🔹 Collections (Firestore)
users/
  userId
    name
    email
    role

jobs/
  jobId
    company
    role
    deadline

applications/
  appId
    userId
    jobId
    status
⚙️ Tech Stack
Frontend: React
Backend: Firebase (Auth + Firestore + Storage)
Hosting: Firebase Hosting