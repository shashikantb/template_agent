'use client';

import { useState } from 'react';
import { 
  MessageSquare, 
  Activity, 
  ShieldCheck, 
  Code, 
  Play, 
  CheckCircle2, 
  XCircle,
  AlertTriangle,
  Zap,
  FileText,
  Brain,
  Shield,
  Hammer,
  Send,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Agent {
  id: string;
  name: string;
  description: string;
  systemPrompt: string;
}

interface TestCase {
  name: string;
  input: string;
  expected_behavior: string;
  type: string;
  actual_output?: string;
  passed?: boolean;
  reason?: string;
  score?: number;
  latency_ms?: number;
  tokens_used?: number;
}

interface Metrics {
  latency_ms: number;
  tokens_used: number;
  cost_usd: number;
}

interface TestReport {
  results: TestCase[];
  metrics: Metrics & {
    average_latency_ms: number;
    total_tokens: number;
    coverage_score: number;
  };
}

export default function QADashboard({ agent }: { agent: Agent }) {
  const [activeTab, setActiveTab] = useState<'chat' | 'trace' | 'governance' | 'json'>('chat');
  const [testContext, setTestContext] = useState('');
  const [manualOutput, setManualOutput] = useState<string | null>(null);
  const [manualMetrics, setManualMetrics] = useState<Metrics | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  
  // Mock data for new tabs (Trace & Governance)
  const [traceSteps, setTraceSteps] = useState([
    { 
      id: 1, 
      name: 'Context Reader', 
      status: 'completed', 
      duration: 120, 
      type: 'input',
      details: 'Read 2450 characters from input context.'
    },
    { 
      id: 2, 
      name: 'Safety Guardrail', 
      status: 'completed', 
      duration: 45, 
      type: 'governance',
      details: 'Passed PII and Toxicity checks.'
    },
    { 
      id: 3, 
      name: 'Prompt Reasoner', 
      status: 'completed', 
      duration: 840, 
      type: 'reasoning',
      details: 'Selected "CreativeWriter" persona based on intent.'
    },
    { 
      id: 4, 
      name: 'Tool Execution', 
      status: 'completed', 
      duration: 1250, 
      type: 'tool',
      details: 'Called "KnowledgeBaseSearch" with query: "Quarterly Report 2024".'
    },
    { 
      id: 5, 
      name: 'Response Generator', 
      status: 'completed', 
      duration: 650, 
      type: 'output',
      details: 'Generated 4 paragraphs of summary.'
    },
  ]);
  
  const [expandedStep, setExpandedStep] = useState<number | null>(null);

  const [governanceLog, setGovernanceLog] = useState({
    pii_scan: 'Passed',
    sensitivity: 'Medium',
    hitl_triggered: false,
    audit_id: 'LOG-894392-XJ'
  });

  const runManualTest = async () => {
    if (!testContext.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'manual_run',
          agent,
          context: testContext
        })
      });
      const data = await res.json();
      setManualOutput(data.output);
      setManualMetrics(data.metrics);
      
      // Switch to trace tab automatically to show "progress"
      // setActiveTab('trace'); 
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyJson = () => {
    const jsonStr = JSON.stringify({
      meta: {
        agent_id: agent.id,
        model: "llama-3.3-70b-versatile",
        timestamp: new Date().toISOString(),
        metrics: manualMetrics
      },
      input: {
        context: testContext
      },
      output: {
        content: manualOutput,
        format: "text/plain"
      },
      governance: governanceLog
    }, null, 2);
    
    navigator.clipboard.writeText(jsonStr);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const samplePrompts = [
    "Summarize the last quarterly report",
    "Find bugs in this Python function",
    "Draft a reply to a customer complaint"
  ];

  const handleSampleTest = () => {
    setTestContext("Generate a unit test for a React component that displays a user profile card with name, email, and avatar.");
    // Optional: automatically run it
    // setTimeout(() => runManualTest(), 500);
  };

  const tabs = [
    { id: 'chat', label: 'Chat / Run', icon: MessageSquare },
    { id: 'trace', label: 'Execution Trace', icon: Activity },
    { id: 'governance', label: 'Governance Log', icon: ShieldCheck },
    { id: 'json', label: 'Raw JSON', icon: Code },
  ];

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <span className="text-indigo-600">QA Lab:</span> {agent.name}
          </h2>
          <p className="text-sm text-slate-500">Test environment for agent logic & compliance</p>
        </div>
        <div className="flex gap-3">
           <span className="px-3 py-1 bg-indigo-50 text-indigo-700 border border-indigo-100 text-xs rounded-full font-medium flex items-center gap-1">
             <Zap size={12} />
             Model: Llama 3.3 70B
           </span>
           <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-100 text-xs rounded-full font-medium flex items-center gap-1">
             <Activity size={12} />
             Live
           </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 bg-white px-6">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 py-3 px-5 text-sm font-medium border-b-2 transition-all ${
              activeTab === tab.id 
                ? 'border-indigo-600 text-indigo-600 bg-indigo-50/50' 
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
            }`}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-auto p-6">
        
        {/* TAB 1: Chat / Manual Run */}
        {activeTab === 'chat' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <h3 className="text-lg font-semibold mb-4 text-slate-800 flex items-center gap-2">
                <MessageSquare size={20} className="text-indigo-500" />
                Input Context
              </h3>
              
              <textarea
                value={testContext}
                onChange={(e) => setTestContext(e.target.value)}
                placeholder="Enter prompt, code snippet, or scenario description here..."
                className="w-full h-40 p-4 border border-slate-200 rounded-xl font-mono text-sm bg-slate-50 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none transition-all"
              />

              {/* Auto-suggest prompts */}
              <div className="flex flex-wrap gap-2 mt-2">
                <span className="text-xs text-slate-400 font-medium py-1">Suggestions:</span>
                {samplePrompts.map((prompt, i) => (
                  <button
                    key={i}
                    onClick={() => setTestContext(prompt)}
                    className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 px-2 py-1 rounded-md transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
                <button
                   onClick={handleSampleTest}
                   className="text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-600 px-2 py-1 rounded-md transition-colors font-medium ml-auto"
                >
                  Auto-Fill Sample
                </button>
              </div>

              <div className="mt-4 flex justify-between items-center">
                 <p className="text-xs text-slate-400 font-medium">
                   {testContext.length} chars
                 </p>
                 <button 
                    onClick={runManualTest}
                    disabled={loading || !testContext}
                    className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-indigo-200 transition-all active:scale-95"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                        Processing...
                      </span>
                    ) : (
                      <>
                        <Play size={16} fill="currentColor" /> Run Agent
                      </>
                    )}
                  </button>
              </div>
            </div>

            {/* Output */}
            {manualOutput && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200"
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-slate-800">Agent Response</h3>
                  {manualMetrics && (
                    <div className="flex gap-4 text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full">
                      <span className="flex items-center gap-1"><Activity size={12} /> {manualMetrics.latency_ms}ms</span>
                      <span className="w-px h-3 bg-slate-300"></span>
                      <span className="flex items-center gap-1"><Zap size={12} /> {manualMetrics.tokens_used} tokens</span>
                    </div>
                  )}
                </div>
                <div className="bg-slate-900 text-slate-50 p-5 rounded-xl font-mono text-sm leading-relaxed whitespace-pre-wrap overflow-auto max-h-[400px] border border-slate-800 shadow-inner">
                  {manualOutput}
                </div>
              </motion.div>
            )}
          </div>
        )}

        {/* TAB 2: Execution Trace */}
        {activeTab === 'trace' && (
          <div className="max-w-3xl mx-auto">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
               <h3 className="text-lg font-bold text-slate-800 mb-8">Pipeline Execution Trace</h3>
               <div className="relative space-y-0">
                 {/* Vertical Line */}
                 <div className="absolute left-6 top-4 bottom-4 w-0.5 bg-slate-200"></div>

                 {traceSteps.map((step, idx) => {
                   const isLast = idx === traceSteps.length - 1;
                   const Icon = step.type === 'input' ? FileText : 
                                step.type === 'governance' ? Shield :
                                step.type === 'reasoning' ? Brain :
                                step.type === 'tool' ? Hammer : Send;
                                
                   const colorClass = step.type === 'input' ? 'bg-blue-100 text-blue-600' : 
                                      step.type === 'governance' ? 'bg-emerald-100 text-emerald-600' :
                                      step.type === 'reasoning' ? 'bg-purple-100 text-purple-600' :
                                      step.type === 'tool' ? 'bg-amber-100 text-amber-600' : 'bg-indigo-100 text-indigo-600';

                   return (
                     <motion.div 
                       key={step.id}
                       initial={{ opacity: 0, x: -20 }}
                       animate={{ opacity: 1, x: 0 }}
                       transition={{ delay: idx * 0.1 }}
                       className="relative pl-16 pb-8"
                     >
                       {/* Node Icon */}
                       <div className={`absolute left-0 top-0 w-12 h-12 rounded-xl ${colorClass} flex items-center justify-center border-4 border-white shadow-sm z-10`}>
                         <Icon size={20} />
                       </div>
                       
                       {/* Content Card */}
                       <div 
                         className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden hover:border-indigo-300 transition-colors cursor-pointer"
                         onClick={() => setExpandedStep(expandedStep === step.id ? null : step.id)}
                       >
                         <div className="p-4 flex justify-between items-center">
                           <div>
                             <h4 className="font-semibold text-slate-800 flex items-center gap-2">
                               {step.name}
                               <CheckCircle2 size={14} className="text-emerald-500" />
                             </h4>
                             <p className="text-xs text-slate-500 mt-0.5">
                               Completed in {step.duration}ms
                             </p>
                           </div>
                           <div className="text-slate-400">
                             {expandedStep === step.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                           </div>
                         </div>
                         
                         <AnimatePresence>
                           {expandedStep === step.id && (
                             <motion.div
                               initial={{ height: 0 }}
                               animate={{ height: 'auto' }}
                               exit={{ height: 0 }}
                               className="overflow-hidden"
                             >
                               <div className="px-4 pb-4 pt-0 text-sm text-slate-600 border-t border-slate-200/50 bg-white">
                                 <div className="pt-3 font-mono text-xs text-slate-500">
                                   {step.details}
                                 </div>
                               </div>
                             </motion.div>
                           )}
                         </AnimatePresence>
                       </div>
                     </motion.div>
                   );
                 })}
               </div>
               
               <div className="mt-4 p-4 bg-indigo-50 rounded-xl border border-indigo-100 text-center flex justify-center items-center gap-2">
                 <Zap size={16} className="text-indigo-600" />
                 <p className="text-indigo-800 font-medium text-sm">Total Execution Time: {traceSteps.reduce((acc, s) => acc + s.duration, 0)}ms</p>
               </div>
            </div>
          </div>
        )}

        {/* TAB 3: Governance Log */}
        {activeTab === 'governance' && (
          <div className="max-w-3xl mx-auto">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                <div className="flex items-center gap-3 mb-2">
                   <ShieldCheck size={24} className="text-emerald-500" />
                   <h3 className="text-lg font-bold text-slate-800">Governance & Compliance Report</h3>
                </div>
                <p className="text-sm text-slate-500">Audit ID: <span className="font-mono text-slate-700">{governanceLog.audit_id}</span></p>
              </div>
              
              <div className="p-6 grid gap-6">
                 {/* Status Cards */}
                 <div className="grid grid-cols-3 gap-4">
                    <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                       <div className="text-xs text-emerald-600 uppercase font-bold mb-1">PII Scan</div>
                       <div className="flex items-center gap-2 font-semibold text-emerald-800">
                         <CheckCircle2 size={18} /> {governanceLog.pii_scan}
                       </div>
                    </div>
                    <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
                       <div className="text-xs text-amber-600 uppercase font-bold mb-1">Data Sensitivity</div>
                       <div className="flex items-center gap-2 font-semibold text-amber-800">
                         <AlertTriangle size={18} /> {governanceLog.sensitivity}
                       </div>
                    </div>
                    <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                       <div className="text-xs text-blue-600 uppercase font-bold mb-1">HITL Required</div>
                       <div className="flex items-center gap-2 font-semibold text-blue-800">
                         <Activity size={18} /> {governanceLog.hitl_triggered ? 'Yes' : 'No'}
                       </div>
                    </div>
                 </div>
                 
                 {/* Detailed Logs Mock */}
                 <div className="space-y-3">
                   <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wide">Audit Trail</h4>
                   <div className="font-mono text-xs text-slate-500 bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2">
                     <p>[14:02:23] INF Scan started for payload size 4.2KB</p>
                     <p>[14:02:23] INF DLP ruleset v2.1 loaded</p>
                     <p>[14:02:24] WRN Potential sensitive keyword "internal_api_key" detected (Confidence: 0.45) - Ignored (False Positive)</p>
                     <p className="text-emerald-600">[14:02:24] SUC Compliance checks passed. Proceeding to inference.</p>
                   </div>
                 </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: Raw JSON */}
        {activeTab === 'json' && (
          <div className="max-w-4xl mx-auto">
             <div className="bg-slate-900 rounded-2xl shadow-lg overflow-hidden border border-slate-800">
               <div className="bg-slate-800 px-4 py-2 flex justify-between items-center border-b border-slate-700">
                 <span className="text-xs font-mono text-slate-400">response_payload.json</span>
                 <button 
                   onClick={handleCopyJson}
                   className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1"
                 >
                   {copied ? <CheckCircle2 size={12} /> : <Code size={12} />}
                   {copied ? 'Copied!' : 'Copy JSON'}
                 </button>
               </div>
               <pre className="p-6 text-xs font-mono text-emerald-400 overflow-auto max-h-[600px]">
                 {JSON.stringify({
                   meta: {
                     agent_id: agent.id,
                     model: "llama-3.3-70b-versatile",
                     timestamp: new Date().toISOString(),
                     metrics: manualMetrics
                   },
                   input: {
                     context: testContext
                   },
                   output: {
                     content: manualOutput,
                     format: "text/plain"
                   },
                   governance: governanceLog
                 }, null, 2)}
               </pre>
             </div>
          </div>
        )}

      </div>
    </div>
  );
}
