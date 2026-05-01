import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

// Define the valid roles for our system
export type UserRole = 'student' | 'admin' | null;

// The structure of the user profile stored in Firestore
interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
  batch?: string;
}

// Define what our Auth Context provides to the rest of the app
interface AuthContextType {
  user: User | null;         // The Firebase Auth user object
  profile: UserProfile | null; // The custom user data from Firestore
  loading: boolean;          // Prevents rendering before auth state is determined
  logout: () => Promise<void>;
}

// Create the context with default empty values
const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  logout: async () => {},
});

// Custom hook to easily grab auth context anywhere in the app
export const useAuth = () => useContext(AuthContext);

/**
 * AuthProvider Component
 * Wraps the application to provide global access to the current user's session.
 * It listens to Firebase Auth changes and securely fetches their role from Firestore.
 */
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Set up a real-time listener for authentication state changes (login/logout)
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      
      if (firebaseUser) {
        try {
          // If a user is logged in, fetch their custom profile data (like their role)
          const docRef = doc(db, 'users', firebaseUser.uid);
          const docSnap = await getDoc(docRef);
          
          if (docSnap.exists()) {
            setProfile(docSnap.data() as UserProfile);
          } else {
            // If it's a brand new user (e.g. Google Sign-Up), create a default student profile
            const newProfile: UserProfile = {
              uid: firebaseUser.uid,
              name: firebaseUser.displayName || 'New User',
              email: firebaseUser.email || '',
              role: 'student', // Default everyone to student role initially
            };
            await setDoc(docRef, newProfile);
            setProfile(newProfile);
          }
        } catch (error) {
          console.error("Error fetching user profile:", error);
          setProfile(null);
        }
      } else {
        // Clear profile if no user is authenticated
        setProfile(null);
      }
      
      // Stop the loading spinner once the auth check is complete
      setLoading(false);
    });

    // Cleanup the listener when the component unmounts
    return () => unsubscribe();
  }, []);

  // Helper function to handle signing out securely
  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, logout }}>
      {/* Only render the child components once Firebase has finished loading the user state */}
      {!loading && children}
    </AuthContext.Provider>
  );
};
