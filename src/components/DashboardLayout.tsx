
'use client';

import { 
  Bot, 
  Settings, 
  BarChart3, 
  FileText, 
  ShieldAlert, 
  LayoutDashboard,
  LogOut,
  User,
  Activity,
  Network,
  Sun,
  Moon
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useTheme } from 'next-themes';
import Link from 'next/link';
import { motion } from 'framer-motion';

import GovernanceBanner from './GovernanceBanner';

export default function DashboardLayout({ 
  children,
  activeTab = 'agents',
  onTabChange
}: { 
  children: React.ReactNode;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}) {
  const { data: session } = useSession();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [internalTab, setInternalTab] = useState('agents');

  // Avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);
  
  const currentTab = onTabChange ? activeTab : internalTab;
  const handleTabChange = (tab: string) => {
    if (onTabChange) {
      onTabChange(tab);
    } else {
      setInternalTab(tab);
    }
  };

  const navItems = [
    { id: 'agents', label: 'Agents', icon: Bot },
    { id: 'templates', label: 'Templates', icon: LayoutDashboard },
    { id: 'models', label: 'Model Routing', icon: Network },
    { id: 'governance', label: 'Governance', icon: ShieldAlert },
    { id: 'logs', label: 'Logs', icon: FileText },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shadow-xl z-20 border-r border-slate-800">
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center text-white font-bold">
            AI
          </div>
          <span className="text-xl font-bold text-white tracking-tight">AgentFactory</span>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleTabChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                currentTab === item.id 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50' 
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.label}</span>
              {currentTab === item.id && (
                <motion.div
                  layoutId="active-pill"
                  className="ml-auto w-1.5 h-1.5 rounded-full bg-white"
                />
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-slate-800/50 mb-2">
            <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400">
              <User size={16} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{session?.user?.name}</p>
              <p className="text-xs text-slate-500 truncate">{session?.user?.email}</p>
            </div>
          </div>
          <button 
            onClick={() => signOut()}
            className="w-full flex items-center gap-3 px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header / Health Status */}
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-8 shadow-sm z-10 transition-colors duration-300">
          <div className="flex items-center gap-8">
            <h1 className="text-xl font-semibold text-slate-800 dark:text-white">
              {navItems.find(i => i.id === currentTab)?.label || 'Dashboard'}
            </h1>
            
            {/* System Health Indicators */}
            <div className="flex items-center gap-6 text-sm">
               <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-100 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                  </span>
                  <span className="font-medium">LLM Online</span>
               </div>
               
               <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                  <Activity size={14} />
                  <span>Latency: <span className="font-mono text-slate-700 dark:text-slate-200">142ms</span></span>
               </div>
               
               <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                  <Bot size={14} />
                  <span>Agents: <span className="font-mono text-slate-700 dark:text-slate-200">8 Active</span></span>
               </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
             {mounted && (
               <button
                 onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                 className="p-2 rounded-lg text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                 title="Toggle Dark Mode"
               >
                 {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
               </button>
             )}
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
          <GovernanceBanner />
          <div className="p-8">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
