import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, db } from '../firebase'; // Ensure path is correct
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc, collection, getDocs, limit, query, where } from 'firebase/firestore';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        try {
          let profileData = null;
          const snap = await getDoc(doc(db, "users", u.uid));
          if (snap.exists()) {
            profileData = snap.data();
          } else if (u.email) {
            const emailQuery = query(
              collection(db, "users"),
              where("email", "==", u.email),
              limit(1)
            );
            const emailSnap = await getDocs(emailQuery);
            if (!emailSnap.empty) {
              profileData = emailSnap.docs[0].data();
            }
          }

          if (profileData) {
            setProfile(profileData);
          } else {
            setProfile({ email: u.email || null, role: null, missingRole: true });
          }
        } catch (error) {
          console.error("Error fetching profile:", error);
          setProfile({ email: u.email || null, role: null, missingRole: true });
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const login = (email, password) => signInWithEmailAndPassword(auth, email, password);
  const register = (email, password) => createUserWithEmailAndPassword(auth, email, password);
  const logout = () => signOut(auth);

  // Role management logic
  const role = profile?.role || null;
  const value = {
    user,
    profile,
    loading,
    role,
    isSuperAdmin: role === "superadmin",
    isAdmin: role === "admin",
    isClient: role === "client",
    login,
    register,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}