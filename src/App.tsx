/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { Camera, MapPin, LayoutDashboard, LogOut, ShieldAlert, Shield, Activity, CheckCircle2, Clock, Users, ArrowRightLeft } from 'lucide-react';
import { api } from './services/api';

// Pages
import CitizenDashboard from './pages/CitizenDashboard';
import CitizenReportForm from './components/CitizenReportForm';
import AdminDashboard from './components/AdminDashboard';
import ThemeToggle from './components/ThemeToggle';
import LanguageToggle from './components/LanguageToggle';
import { LanguageProvider } from './components/LanguageContext';

export default function App() {
  const [user, setUser] = useState<{ _id: string; name: string; role: string; phone: string } | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('fixmycity_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogin = async (phone: string, role: string) => {
    try {
      const data = await api.login(phone, role);
      setUser(data.user);
      localStorage.setItem('fixmycity_user', JSON.stringify(data.user));
    } catch (e) {
      alert('Login failed');
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('fixmycity_user');
  };

  const toggleDemoRole = async () => {
    if (!user) return;
    const newRole = user.role === 'CITIZEN' ? 'ADMIN' : 'CITIZEN';
    const newPhone = newRole === 'CITIZEN' ? '9876543210' : '1111111111';
    await handleLogin(newPhone, newRole);
  };

  if (!user) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <LanguageProvider>
      <Router>
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-200 flex flex-col font-sans">
          <header className="bg-slate-900 text-white shadow-lg sticky top-0 z-50">
          {/* Top minimal status bar */}
          <div className="bg-slate-950 px-4 sm:px-6 lg:px-8 py-1.5 flex justify-between items-center text-xs font-semibold text-slate-400">
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              KDMC Official Pilot Partner
            </div>
            <div className="flex items-center gap-6 hidden md:flex text-[10px] uppercase tracking-wider">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> 2,451 Total Resolved</span>
              <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-blue-500" /> 18h Avg. Resolution</span>
              <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-rose-500" /> 12 Active Wards</span>
            </div>
          </div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-blue-500 to-blue-700 p-1.5 rounded-lg relative flex items-center justify-center shadow-inner shadow-blue-400/50">
                <Shield className="h-6 w-6 text-white" />
                <MapPin className="h-3 w-3 text-white absolute mt-0.5" fill="currentColor" />
              </div>
              <div className="flex flex-col">
                <h1 className="text-xl font-bold tracking-tight leading-none text-white">FixMyCity</h1>
                <p className="text-[10px] text-blue-300 uppercase tracking-widest font-bold mt-0.5">Snap. Report. Resolve.</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium hidden sm:block text-slate-300 border-r border-slate-700 pr-4">
                Welcome, <span className="text-white font-bold">{user.name}</span>
              </span>
              
              <button
                onClick={toggleDemoRole}
                className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs font-bold transition-all shadow-sm group"
                title="Switch between Citizen and Admin roles for demo"
              >
                <ArrowRightLeft className="w-3.5 h-3.5 text-blue-400 group-hover:rotate-180 transition-transform duration-300" />
                {user.role === 'CITIZEN' ? 'Switch to Admin' : 'Switch to Citizen'}
              </button>

              <LanguageToggle />
              <ThemeToggle />

              <button 
                onClick={handleLogout}
                className="p-2 hover:bg-rose-900/50 rounded-full transition-colors text-slate-400 hover:text-rose-400"
                title="Secure Logout"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
          <Routes>
            {user.role === 'CITIZEN' ? (
              <>
                <Route path="/" element={<CitizenDashboard user={user} />} />
                <Route path="/report" element={<CitizenReportForm user={user} />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </>
            ) : (
              <>
                <Route path="/admin" element={<AdminDashboard user={user} />} />
                <Route path="*" element={<Navigate to="/admin" replace />} />
              </>
            )}
          </Routes>
        </main>
      </div>
    </Router>
    </LanguageProvider>
  );
}

function LoginScreen({ onLogin }: { onLogin: (phone: string, role: string) => void }) {
  const [phone, setPhone] = useState('9876543210');
  const [role, setRole] = useState('CITIZEN');

  return (
    <div className="min-h-screen flex items-center justify-center relative bg-slate-900">
      {/* Background Image */}
      <div 
        className="absolute inset-0 z-0 opacity-30 mix-blend-overlay"
        style={{
          backgroundImage: 'url("https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&q=80")',
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/90 to-slate-900/40 z-0" />
      
      <div className="max-w-md w-full bg-white/10 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl p-8 sm:p-10 z-10 relative">
        <div className="flex justify-center mb-6">
          <div className="bg-gradient-to-br from-blue-500 to-blue-700 p-4 rounded-2xl shadow-xl shadow-blue-900/50 relative flex items-center justify-center">
            <Shield className="h-10 w-10 text-white" />
            <MapPin className="h-4 w-4 text-white absolute mt-1" fill="currentColor" />
          </div>
        </div>
        <h2 className="text-3xl font-extrabold text-center text-white mb-2 tracking-tight">FixMyCity <span className="text-blue-400 font-light">| KDMC</span></h2>
        <p className="text-center text-slate-400 mb-8 font-medium text-sm">Snap. Report. Resolve. The official civic resolution platform.</p>
        
        <form onSubmit={(e) => { e.preventDefault(); onLogin(phone, role); }} className="space-y-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Mobile Number</label>
            <input 
              type="tel" 
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 block w-full rounded-xl bg-slate-900/50 border border-slate-700 text-white placeholder-slate-500 shadow-inner p-3.5 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Access Role</label>
            <select 
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                setPhone(e.target.value === 'CITIZEN' ? '9876543210' : '1111111111');
              }}
              className="mt-1 block w-full rounded-xl bg-slate-900/50 border border-slate-700 text-white shadow-inner p-3.5 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all outline-none appearance-none cursor-pointer font-medium"
            >
              <option value="CITIZEN">Citizen (Report Issues)</option>
              <option value="ADMIN">KDMC Official (Triage & Resolve)</option>
            </select>
          </div>
          <button 
            type="submit"
            className="w-full flex justify-center py-4 px-4 rounded-xl shadow-lg shadow-blue-900/20 text-sm font-bold text-white bg-blue-600 hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-blue-500 transition-all active:scale-[0.98] mt-4"
          >
            Access Portal
          </button>
        </form>
      </div>
    </div>
  );
}
