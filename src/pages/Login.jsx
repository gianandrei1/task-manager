import React, { useState } from 'react';
import { supabase } from '../supabase';
import { colors } from '../utils/theme';

export default function Login({ showToast }) {
  const [authMode, setAuthMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [emailError, setEmailError] = useState('');

  const handleAuth = async (e) => {
    e.preventDefault();
    setEmailError('');
    if (!email.trim() || !password.trim()) { showToast('Please enter email and password', 'error'); return; }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setEmailError('Please enter a valid email address.');
      return;
    }
    
    setAuthLoading(true);
    if (authMode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: password.trim() });
      if (error) { 
        showToast(error.message, 'error'); 
      } else { 
        setEmail(''); 
        setPassword(''); 
        showToast('Welcome back!', 'success'); 
      }
    } else {
      const { error } = await supabase.auth.signUp({ email: email.trim(), password: password.trim() });
      if (error) {
        showToast(error.message, 'error');
      } else { 
        showToast('Account created! You can now sign in.', 'success'); 
        setAuthMode('login'); 
      }
    }
    setAuthLoading(false);
  };

  return (
    <div
      className="bg-pattern min-h-screen flex items-center justify-center p-4 antialiased"
      style={{ background: colors.surfaceBright, fontFamily: 'Inter, sans-serif' }}
    >
      <div
        style={{
          background: colors.surfaceContainerLowest,
          border: `1px solid ${colors.outlineVariant}`,
          boxShadow: '0 8px 30px rgba(0,0,0,0.04)',
        }}
        className="w-full max-w-md rounded-xl p-8 relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-1" style={{ background: colors.primary }} />

        <div className="flex flex-col items-center space-y-2 mb-8">
          <div
            style={{ background: colors.primaryContainer, color: colors.onPrimary }}
            className="w-12 h-12 rounded-lg flex items-center justify-center shadow-sm mb-2"
          >
            <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
              task_alt
            </span>
          </div>
          <h1 style={{ color: colors.onSurface, fontSize: '30px', fontWeight: 600, letterSpacing: '-0.01em' }}>
            {authMode === 'login' ? 'Welcome back' : 'Create account'}
          </h1>
          <p style={{ color: colors.onSurfaceVariant, fontSize: '14px' }} className="text-center">
            {authMode === 'login'
              ? 'Enter your credentials to access TaskMaster'
              : 'Sign up to start organizing your tasks'}
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleAuth}>
          <div className="space-y-1.5">
            <label style={{ color: colors.onSurface, fontSize: '14px', fontWeight: 500 }} htmlFor="email" className="block">
              Email address
            </label>
            <div className="relative">
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => { setEmail(e.target.value); setEmailError(''); }}
                placeholder="name@company.com"
                style={{
                  background: colors.surfaceContainerLowest,
                  border: `1px solid ${emailError ? colors.error : colors.outlineVariant}`,
                  color: colors.onSurface,
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '14px',
                }}
                className="w-full h-10 px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3525cd] focus:border-transparent transition-all shadow-sm placeholder:text-[#777587]"
              />
              {emailError && (
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <span className="material-symbols-outlined text-sm" style={{ color: colors.error }}>error</span>
                </div>
              )}
            </div>
            {emailError && (
              <p style={{ color: colors.error, fontSize: '12px' }}>{emailError}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label style={{ color: colors.onSurface, fontSize: '14px', fontWeight: 500 }} htmlFor="password" className="block">
                Password
              </label>
            </div>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              style={{
                background: colors.surfaceContainerLowest,
                border: `1px solid ${colors.outlineVariant}`,
                color: colors.onSurface,
                fontFamily: 'Inter, sans-serif',
                fontSize: '14px',
              }}
              className="w-full h-10 px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3525cd] focus:border-transparent transition-all shadow-sm placeholder:text-[#777587]"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={authLoading}
              style={{ background: colors.primary, color: colors.onPrimary, fontFamily: 'Inter, sans-serif', fontSize: '16px' }}
              className="w-full h-10 font-medium rounded-lg hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#3525cd] transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-60"
            >
              {authLoading ? (
                <span className="material-symbols-outlined animate-spin text-[20px]">progress_activity</span>
              ) : (
                <>
                  <span>{authMode === 'login' ? 'Sign In' : 'Create Account'}</span>
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </>
              )}
            </button>
          </div>
        </form>

        <div className="mt-8 text-center">
          <p style={{ color: colors.onSurfaceVariant, fontSize: '14px' }}>
            {authMode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button
              type="button"
              onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setEmailError(''); }}
              style={{ color: colors.primary, fontWeight: 500 }}
              className="hover:opacity-80 transition-opacity focus:outline-none focus:underline"
            >
              {authMode === 'login' ? 'Register now' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
