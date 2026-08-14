import React, { useState } from 'react';
import { colors } from '../utils/theme';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import MyTasks from './MyTasks';
import Users from './Users';

export default function DashboardLayout({ currentUser, handleLogout, showToast }) {
  const [activeView, setActiveView] = useState('tasks'); // 'tasks' | 'users'
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div style={{ background: colors.surface, fontFamily: 'Inter, sans-serif', color: colors.onSurface }} className="min-h-screen">
      {/* Sidebar */}
      <Sidebar user={currentUser} onLogout={handleLogout} activeView={activeView} onNavChange={setActiveView} />

      {/* Top Bar */}
      <TopBar searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      {/* Main Content */}
      <main className="ml-[280px] p-8 min-h-[calc(100vh-64px)] pb-12">
        {activeView === 'tasks' && <MyTasks currentUser={currentUser} showToast={showToast} />}
        {activeView === 'users' && <Users currentUser={currentUser} />}
      </main>
    </div>
  );
}
