import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, serverTimestamp } from "firebase/firestore";
import * as dotenv from "dotenv";

// Load environment variables from .env.local
dotenv.config({ path: '.env.local' });

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const mockJobs = [
  {
    company: "Google",
    role: "Software Engineer",
    ctc: "35 LPA",
    eligibility: "B.Tech CSE/IT with 8+ CGPA",
    description: "Looking for passionate engineers to work on scalable distributed systems.",
    deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
    status: "open",
    adminId: "mock_admin_123"
  },
  {
    company: "Microsoft",
    role: "Product Manager",
    ctc: "30 LPA",
    eligibility: "Any branch with excellent communication skills.",
    description: "Drive product vision and work cross-functionally with engineering and design teams.",
    deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    status: "open",
    adminId: "mock_admin_123"
  },
  {
    company: "Amazon",
    role: "SDE-1",
    ctc: "40 LPA",
    eligibility: "B.Tech CSE/IT, strong DSA skills.",
    description: "Join the AWS team to build the future of cloud computing.",
    deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    status: "open",
    adminId: "mock_admin_123"
  },
  {
    company: "TCS",
    role: "System Engineer",
    ctc: "7.5 LPA",
    eligibility: "60% throughout academics.",
    description: "Enterprise software development and maintenance.",
    deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    status: "open",
    adminId: "mock_admin_123"
  }
];

async function seedDatabase() {
  console.log("Starting database seeding...");
  
  try {
    for (const job of mockJobs) {
      await addDoc(collection(db, "jobs"), {
        ...job,
        createdAt: serverTimestamp()
      });
      console.log(`Added mock job: ${job.company} - ${job.role}`);
    }
    console.log("✅ Successfully seeded the database with mock jobs!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
}

seedDatabase();
