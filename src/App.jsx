import React, { useState, useEffect } from 'react';
import { supabase } from './supabase';
import Toast from './components/Toast';
import Login from './pages/Login';
import DashboardLayout from './pages/DashboardLayout';

export default function App() {
  const [user, setUser] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    showToast('Signed out', 'info');
  };

  return (
    <>
      <Toast toast={toast} />
      {!user ? (
        <Login showToast={showToast} />
      ) : (
        <DashboardLayout currentUser={user} handleLogout={handleLogout} showToast={showToast} />
      )}
    </>
  );
}
