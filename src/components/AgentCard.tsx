
'use client';

import { motion } from 'framer-motion';
import { 
  Play, 
  Settings, 
  FileText, 
  Bot, 
  ShieldCheck, 
  ShieldAlert, 
  Clock, 
  MoreHorizontal,
  UserCheck
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface AgentCardProps {
  agent: {
    id: string;
    name: string;
    description: string;
    status: string; // ACTIVE, DRAFT, DISABLED
    type: string;   // TEMPLATE, CUSTOM
    model: string;
    lastRun?: string | Date;
    successRate?: number;
  };
  onRun: () => void;
  onConfigure: () => void;
  onLogs: () => void;
}

export default function AgentCard({ agent, onRun, onConfigure, onLogs }: AgentCardProps) {
  const isHighRisk = false; // Mock governance check
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="group relative bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100 dark:border-slate-800 overflow-hidden"
    >
      {/* Top Status Bar */}
      <div className="flex justify-between items-start mb-4">
        <div className={cn(
          "w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg",
          agent.type === 'TEMPLATE' ? "bg-gradient-to-br from-indigo-500 to-violet-600" : "bg-gradient-to-br from-emerald-500 to-teal-600"
        )}>
          <Bot size={24} />
        </div>
        
        <div className="flex items-center gap-2">
           {/* Status Badge */}
           <span className={cn(
             "px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide uppercase",
             agent.status === 'ACTIVE' ? "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800" :
             agent.status === 'DRAFT' ? "bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border border-amber-100 dark:border-amber-800" :
             "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
           )}>
             {agent.status}
           </span>
           
           <button className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1">
             <MoreHorizontal size={18} />
           </button>
        </div>
      </div>

      {/* Content */}
      <div className="mb-6">
        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
          {agent.name}
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 h-10 leading-relaxed">
          {agent.description || "No description provided."}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-3 border border-slate-100 dark:border-slate-700">
           <div className="text-xs text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1">
             <Clock size={12} /> Last Run
           </div>
           <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">
             {agent.lastRun ? new Date(agent.lastRun).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'Never'}
           </div>
        </div>
        <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-3 border border-slate-100 dark:border-slate-700">
           <div className="text-xs text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1">
             <ShieldCheck size={12} /> Success
           </div>
           <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">
             {agent.successRate ? `${agent.successRate}%` : 'N/A'}
           </div>
        </div>
      </div>
      
      {/* Footer / Badges */}
      <div className="flex flex-wrap gap-2 mb-6">
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-medium">
           Model: {agent.model.split('-')[0]}
        </span>
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 text-xs font-medium">
           <ShieldAlert size={12} />
           Med Risk
        </span>
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 text-xs font-medium" title="Human-in-the-loop enabled">
           <UserCheck size={12} />
           HITL
        </span>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
        <button 
          onClick={onRun}
          className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded-lg text-sm font-medium transition-colors shadow-md shadow-indigo-200 dark:shadow-none"
        >
          <Play size={16} fill="currentColor" /> Run
        </button>
        
        <button 
          onClick={onConfigure}
          className="p-2 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition-colors border border-transparent hover:border-indigo-100 dark:hover:border-indigo-800"
          title="Configure"
        >
          <Settings size={18} />
        </button>
        
        <button 
          onClick={onLogs}
          className="p-2 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition-colors border border-transparent hover:border-indigo-100 dark:hover:border-indigo-800"
          title="Logs"
        >
          <FileText size={18} />
        </button>
      </div>
    </motion.div>
  );
}
