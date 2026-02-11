import { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, ShieldAlert, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function GovernanceBanner() {
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div className="bg-amber-50 border-b border-amber-200 dark:bg-amber-900/20 dark:border-amber-900/50 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-3 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3 flex-1">
            <div className="p-2 bg-amber-100 dark:bg-amber-900/50 rounded-lg text-amber-600 dark:text-amber-500">
              <ShieldAlert size={20} />
            </div>
            <div>
              <p className="font-medium text-amber-900 dark:text-amber-200 text-sm">
                Governance Alert: 3 Agents flagged for PII violations
              </p>
              <p className="text-amber-700 dark:text-amber-400 text-xs hidden sm:block">
                Please review the compliance logs immediately.
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setIsOpen(!isOpen)}
              className="text-amber-700 dark:text-amber-400 hover:text-amber-900 dark:hover:text-amber-200 text-sm font-medium flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors"
            >
              {isOpen ? 'Hide Details' : 'View Details'}
              {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            <button 
              onClick={() => setIsVisible(false)}
              className="p-1.5 text-amber-500 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-200 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="pb-4 pt-2 border-t border-amber-200/50 dark:border-amber-800/30">
                <div className="space-y-2">
                  {[
                    { agent: 'CustomerSupport-Bot', issue: 'PII Leak in output', time: '10m ago' },
                    { agent: 'Sales-Agent-02', issue: 'Topic restriction violation', time: '25m ago' },
                    { agent: 'Data-Analyzer', issue: 'Unsafe code execution attempt', time: '1h ago' },
                  ].map((alert, i) => (
                    <div key={i} className="flex items-center justify-between bg-white dark:bg-slate-900/50 p-3 rounded-lg border border-amber-100 dark:border-amber-900/30">
                      <div className="flex items-center gap-3">
                        <AlertTriangle size={16} className="text-amber-500" />
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{alert.agent}</span>
                        <span className="text-xs text-slate-400">• {alert.time}</span>
                      </div>
                      <span className="text-xs font-medium text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 px-2 py-1 rounded">
                        {alert.issue}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex justify-end">
                   <button className="text-xs font-bold text-amber-700 dark:text-amber-400 hover:underline">
                     Go to Governance Dashboard &rarr;
                   </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
