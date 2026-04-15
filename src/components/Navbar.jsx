import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { auth } from '../firebase/config';
import { LogOut, LayoutDashboard, BookOpen, Users, MessageSquare, Settings, ShieldCheck } from 'lucide-react';

export default function Navbar() {
  const { user, role, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/login');
  };

  if (!user) return null;

  const navItems = isAdmin ? [
    { path: '/coach', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/coach/students', label: 'Students', icon: Users },
    { path: '/coach/messages', label: 'Messages', icon: MessageSquare },
    { path: '/coach/settings', label: 'Settings', icon: Settings },
  ] : [
    { path: '/student', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/student/messages', label: 'Messages', icon: MessageSquare },
  ];

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center gap-8">
            <Link to={isAdmin ? '/coach' : '/student'} className="flex items-center gap-2">
              <div className="w-8 h-8 bg-dut-teal rounded-lg flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-slate-900 hidden sm:block">DUT Chess Academy</span>
            </Link>
            
            <div className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all ${
                      isActive ? 'bg-teal-50 text-dut-teal' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col items-end mr-2">
              <span className="text-sm font-bold text-slate-900">{user.email?.split('@')[0]}</span>
              <span className="text-[10px] uppercase tracking-wider font-bold text-dut-teal">{role}</span>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
