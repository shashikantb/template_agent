'use client';

import { useState, useEffect, useCallback } from "react";
import { AGENT_TEMPLATES, AgentTemplate } from "@/lib/templates";
import QADashboard from "./QADashboard";
import DashboardLayout from "./DashboardLayout";
import AgentCard from "./AgentCard";
import { Plus, Search, Filter, LayoutGrid, List as ListIcon, UserPlus, Trash2, Edit, ShieldAlert, AlertTriangle, CheckCircle, Network, Cpu, Zap, Lock, FileText, Download } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Agent {
  id: string;
  name: string;
  description: string;
  systemPrompt: string;
}

interface ExtendedAgent extends Agent {
  status: string;
  type: string;
  model: string;
  lastRun?: string | Date;
  successRate?: number;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export default function TeamDashboard({ teamId }: { teamId: string; userId: string }) {
  const [activeTab, setActiveTab] = useState('agents');
  const [agents, setAgents] = useState<Agent[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  
  // Creation / Editing State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  
  // Template State
  const [selectedTemplate, setSelectedTemplate] = useState<AgentTemplate | null>(null);
  const [templateParams, setTemplateParams] = useState<Record<string, string | boolean>>({});
  const [testingAgent, setTestingAgent] = useState<Agent | null>(null);

  // Agent Form (Manual or Template)
  const [agentName, setAgentName] = useState("");
  const [agentDesc, setAgentDesc] = useState("");
  const [agentPrompt, setAgentPrompt] = useState("");
  const [useTemplate, setUseTemplate] = useState(true);

  // User Form
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userPassword, setUserPassword] = useState("");
  const [userRole, setUserRole] = useState("AGENT_USER");
  const [loading, setLoading] = useState(false);

  const fetchAgents = useCallback(async () => {
    const res = await fetch(`/api/agents?teamId=${teamId}`);
    if (res.ok) setAgents(await res.json());
  }, [teamId]);

  const fetchUsers = useCallback(async () => {
    const res = await fetch(`/api/users?teamId=${teamId}`);
    if (res.ok) setUsers(await res.json());
  }, [teamId]);

  useEffect(() => {
    fetchAgents();
    fetchUsers();
  }, [fetchAgents, fetchUsers]);

  // Reset form when switching modes
  useEffect(() => {
    if (useTemplate) {
      if (!selectedTemplate) {
        setAgentName("");
        setAgentDesc("");
        setAgentPrompt("");
      }
    } else {
      setAgentName("");
      setAgentDesc("");
      setAgentPrompt("");
    }
  }, [useTemplate, selectedTemplate]);

  // Update prompt when template params change
  useEffect(() => {
    if (useTemplate && selectedTemplate) {
      const prompt = selectedTemplate.generateSystemPrompt(templateParams);
      setAgentPrompt(prompt);
      setAgentName(selectedTemplate.name);
      setAgentDesc(selectedTemplate.description);
    }
  }, [selectedTemplate, templateParams, useTemplate]);

  const handleTemplateSelect = (template: AgentTemplate) => {
    setSelectedTemplate(template);
    const defaults: Record<string, string | boolean> = {};
    template.parameters.forEach(p => {
      defaults[p.name] = p.defaultValue !== undefined ? p.defaultValue : '';
    });
    setTemplateParams(defaults);
    setUseTemplate(true);
    setIsCreateModalOpen(true);
  };
  
  const handleParamChange = (name: string, value: string | boolean) => {
    setTemplateParams(prev => ({ ...prev, [name]: value }));
  };

  const handleCreateAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: agentName, description: agentDesc, systemPrompt: agentPrompt, teamId }),
      });
      if (res.ok) {
        setAgentName("");
        setAgentDesc("");
        setAgentPrompt("");
        setSelectedTemplate(null);
        setTemplateParams({});
        fetchAgents();
        setIsCreateModalOpen(false);
        // alert("Agent created!"); // Removed alert for cleaner UX
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: userName, email: userEmail, password: userPassword, role: userRole, teamId }),
      });
      if (res.ok) {
        setUserName("");
        setUserEmail("");
        setUserPassword("");
        fetchUsers();
        // alert("User created!");
      } else {
        alert("Failed to create user");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Enhance agents with mock data for the UI
  const enhancedAgents: ExtendedAgent[] = agents.map((agent, index) => ({
    ...agent,
    status: index % 3 === 0 ? 'DRAFT' : 'ACTIVE',
    type: index % 2 === 0 ? 'TEMPLATE' : 'CUSTOM',
    model: index % 2 === 0 ? 'GPT-4-Turbo' : 'Claude-3-Opus',
    lastRun: index % 3 === 1 ? new Date(Date.now() - 1000 * 60 * 60 * 2) : undefined, // 2 hours ago
    successRate: index % 3 === 1 ? 98 : undefined,
  }));

  return (
    <DashboardLayout activeTab={activeTab} onTabChange={setActiveTab}>
      
      {/* --- AGENTS TAB --- */}
      {activeTab === 'agents' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Your Agents</h2>
              <p className="text-slate-500 dark:text-slate-400">Manage and monitor your AI workforce</p>
            </div>
            <button 
              onClick={() => {
                setUseTemplate(false);
                setSelectedTemplate(null);
                setIsCreateModalOpen(true);
              }}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 transition shadow-md shadow-indigo-200 dark:shadow-none"
            >
              <Plus size={20} />
              Create Agent
            </button>
          </div>

          {/* Filters / Search Bar (Visual only for now) */}
          <div className="flex gap-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search agents..." 
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <button className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 bg-white dark:bg-slate-900">
              <Filter size={18} /> Filter
            </button>
          </div>

          {/* Agents Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {enhancedAgents.map(agent => (
              <AgentCard 
                key={agent.id} 
                agent={agent} 
                onRun={() => setTestingAgent(agent)}
                onConfigure={() => {
                  // Pre-fill for editing (simplified)
                  setAgentName(agent.name);
                  setAgentDesc(agent.description);
                  setAgentPrompt(agent.systemPrompt);
                  setUseTemplate(false);
                  setIsCreateModalOpen(true);
                }}
                onLogs={() => {}}
              />
            ))}
            
            {/* Empty State if no agents */}
            {agents.length === 0 && (
              <div className="col-span-full flex flex-col items-center justify-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-400">
                <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
                  <BotIcon size={32} className="text-slate-300 dark:text-slate-600" />
                </div>
                <p className="text-lg font-medium text-slate-600 dark:text-slate-400">No agents found</p>
                <p className="text-sm">Create your first agent to get started</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- TEMPLATES TAB --- */}
      {activeTab === 'templates' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Agent Templates</h2>
              <p className="text-slate-500 dark:text-slate-400">Jumpstart your development with pre-built agents</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {AGENT_TEMPLATES.map(template => (
              <div 
                key={template.id}
                onClick={() => handleTemplateSelect(template)}
                className="group cursor-pointer bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-500 hover:shadow-lg transition-all duration-200"
              >
                <div className="w-12 h-12 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                  <LayoutGrid size={24} />
                </div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">{template.name}</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm mb-4 line-clamp-2">{template.description}</p>
                <div className="flex items-center text-indigo-600 dark:text-indigo-400 text-sm font-medium">
                  Use Template <span className="ml-1 transition-transform group-hover:translate-x-1">&rarr;</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- ANALYTICS TAB --- */}
      {activeTab === 'analytics' && (
        <div className="space-y-8">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Performance Analytics</h2>
              <p className="text-slate-500 dark:text-slate-400">Insights into your agent fleet's performance and cost.</p>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition shadow-sm">
                <FileText size={16} /> Export Report (PDF)
            </button>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: 'Total Runs', value: '12,405', trend: '+12%', color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-900/30' },
              { label: 'Success Rate', value: '98.2%', trend: '+0.5%', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/30' },
              { label: 'Avg Latency', value: '1.2s', trend: '-150ms', color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/30' },
              { label: 'Est. Cost', value: '$45.20', trend: '+$12', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/30' }
            ].map((stat, i) => (
              <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-2">{stat.label}</p>
                <div className="flex items-end justify-between">
                   <h3 className="text-3xl font-bold text-slate-800 dark:text-white">{stat.value}</h3>
                   <span className={`text-xs font-bold px-2 py-1 rounded-full ${stat.bg} ${stat.color}`}>
                     {stat.trend}
                   </span>
                </div>
              </div>
            ))}
          </div>

          {/* Charts Row (Mock Visuals) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-slate-800 dark:text-white mb-6">Daily Requests</h3>
              <div className="h-64 flex items-end justify-between gap-2 px-2">
                {[40, 65, 45, 80, 55, 90, 70].map((h, i) => (
                  <div key={i} className="w-full bg-indigo-50 dark:bg-indigo-900/20 rounded-t-lg relative group">
                    <div 
                      className="absolute bottom-0 left-0 right-0 bg-indigo-500 dark:bg-indigo-600 rounded-t-lg transition-all duration-500" 
                      style={{ height: `${h}%` }}
                    ></div>
                    <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs text-slate-400">
                      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-slate-800 dark:text-white mb-6">Token Usage by Model</h3>
              <div className="space-y-4">
                {[
                  { name: 'GPT-4-Turbo', val: 75, color: 'bg-indigo-500' },
                  { name: 'Claude-3-Opus', val: 45, color: 'bg-purple-500' },
                  { name: 'Llama-3-70B', val: 30, color: 'bg-emerald-500' },
                  { name: 'Mistral-Large', val: 15, color: 'bg-amber-500' }
                ].map((item, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-slate-700 dark:text-slate-300">{item.name}</span>
                      <span className="text-slate-500 dark:text-slate-400">{item.val}k tokens</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className={`h-full ${item.color} rounded-full`} style={{ width: `${(item.val / 80) * 100}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- LOGS TAB --- */}
      {activeTab === 'logs' && (
        <div className="space-y-6">
           <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">System Logs</h2>
              <p className="text-slate-500 dark:text-slate-400">Real-time execution logs from all agents.</p>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition shadow-sm">
                <Download size={16} /> Download CSV
            </button>
          </div>
          <div className="bg-slate-900 rounded-xl overflow-hidden border border-slate-800 font-mono text-sm">
             <div className="bg-slate-800 px-4 py-2 border-b border-slate-700 flex gap-4 text-slate-400 text-xs">
                <span>Timestamp</span>
                <span>Level</span>
                <span>Source</span>
                <span>Message</span>
             </div>
             <div className="p-4 space-y-2 max-h-[600px] overflow-auto">
               {[
                 { time: '10:42:01', level: 'INFO', source: 'Orchestrator', msg: 'Job #8829 started for Agent-01', color: 'text-blue-400' },
                 { time: '10:42:05', level: 'WARN', source: 'Guardrail', msg: 'PII detected in prompt context (masked)', color: 'text-amber-400' },
                 { time: '10:42:08', level: 'INFO', source: 'LLM-Gateway', msg: 'Request sent to GPT-4-Turbo (240 tokens)', color: 'text-blue-400' },
                 { time: '10:42:12', level: 'INFO', source: 'LLM-Gateway', msg: 'Response received (1.2s latency)', color: 'text-emerald-400' },
                 { time: '10:42:15', level: 'ERR ', source: 'Tool-Exec', msg: 'Timeout connecting to search API', color: 'text-red-400' },
               ].map((log, i) => (
                 <div key={i} className="flex gap-4 hover:bg-slate-800/50 p-1 rounded">
                    <span className="text-slate-500 w-20 shrink-0">{log.time}</span>
                    <span className={`${log.color} w-10 shrink-0 font-bold`}>{log.level}</span>
                    <span className="text-slate-400 w-24 shrink-0 truncate">{log.source}</span>
                    <span className="text-slate-300">{log.msg}</span>
                 </div>
               ))}
             </div>
          </div>
        </div>
      )}

      {/* --- SETTINGS TAB (Users) --- */}
      {activeTab === 'settings' && (
        <div className="max-w-4xl mx-auto space-y-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 mb-6">Team Settings</h2>
            
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-semibold text-lg flex items-center gap-2">
                  <UserPlus size={20} className="text-slate-400" />
                  Team Members
                </h3>
              </div>
              
              <div className="p-6 bg-slate-50 border-b border-slate-100">
                <form onSubmit={handleCreateUser} className="flex gap-4 items-end">
                  <div className="flex-1 space-y-1">
                    <label className="text-xs font-medium text-slate-500">Name</label>
                    <input
                      type="text"
                      placeholder="John Doe"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      className="w-full p-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                      required
                    />
                  </div>
                  <div className="flex-1 space-y-1">
                    <label className="text-xs font-medium text-slate-500">Email</label>
                    <input
                      type="email"
                      placeholder="john@example.com"
                      value={userEmail}
                      onChange={(e) => setUserEmail(e.target.value)}
                      className="w-full p-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                      required
                    />
                  </div>
                  <div className="flex-1 space-y-1">
                    <label className="text-xs font-medium text-slate-500">Password</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={userPassword}
                      onChange={(e) => setUserPassword(e.target.value)}
                      className="w-full p-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                      required
                    />
                  </div>
                  <div className="w-40 space-y-1">
                    <label className="text-xs font-medium text-slate-500">Role</label>
                    <select
                      value={userRole}
                      onChange={(e) => setUserRole(e.target.value)}
                      className="w-full p-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                      <option value="AGENT_USER">User</option>
                      <option value="TEAM_ADMIN">Admin</option>
                    </select>
                  </div>
                  <button type="submit" disabled={loading} className="bg-indigo-600 text-white p-2 rounded-lg hover:bg-indigo-700 transition mb-[1px]">
                    <Plus size={20} />
                  </button>
                </form>
              </div>

              <div className="divide-y divide-slate-100">
                {users.map(user => (
                  <div key={user.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-sm">
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-medium text-slate-800">{user.name}</div>
                        <div className="text-xs text-slate-500">{user.email}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        user.role === 'TEAM_ADMIN' 
                          ? 'bg-purple-100 text-purple-700' 
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {user.role === 'TEAM_ADMIN' ? 'Admin' : 'User'}
                      </span>
                      <button className="text-slate-400 hover:text-red-500 transition">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
                
                {users.length === 0 && (
                  <div className="p-8 text-center text-slate-500">
                    No users found. Invite your team members!
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- GOVERNANCE TAB --- */}
      {activeTab === 'governance' && (
        <div className="space-y-6">
          <div>
             <h2 className="text-2xl font-bold text-slate-800 mb-2">Governance & Safety</h2>
             <p className="text-slate-500">Manage guardrails, compliance policies, and safety protocols.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Guardrails Configuration */}
            <div className="lg:col-span-2 space-y-6">
               <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                 <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                   <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                     <ShieldAlert size={18} className="text-indigo-600" />
                     Active Guardrails
                   </h3>
                   <button className="text-sm text-indigo-600 font-medium hover:text-indigo-700">
                     + Add Rule
                   </button>
                 </div>
                 <div className="divide-y divide-slate-100">
                   {[
                     { name: 'PII Protection', desc: 'Detects and masks personally identifiable information', status: 'active', level: 'Strict' },
                     { name: 'Topic Restriction', desc: 'Prevents agents from discussing politics or medical advice', status: 'active', level: 'Moderate' },
                     { name: 'Code Sandbox', desc: 'Ensures all generated code runs in isolated environments', status: 'active', level: 'Strict' },
                     { name: 'Profanity Filter', desc: 'Blocks offensive language in input and output', status: 'paused', level: 'Basic' },
                   ].map((rule, i) => (
                     <div key={i} className="p-4 flex items-center justify-between">
                       <div className="flex gap-4">
                         <div className={`mt-1 w-2 h-2 rounded-full ${rule.status === 'active' ? 'bg-emerald-500' : 'bg-slate-300'}`}></div>
                         <div>
                           <div className="font-medium text-slate-800">{rule.name}</div>
                           <div className="text-sm text-slate-500">{rule.desc}</div>
                         </div>
                       </div>
                       <div className="flex items-center gap-4">
                         <span className="text-xs font-medium px-2 py-1 bg-slate-100 text-slate-600 rounded-md uppercase tracking-wider">
                           {rule.level}
                         </span>
                         <label className="relative inline-flex items-center cursor-pointer">
                           <input type="checkbox" className="sr-only peer" checked={rule.status === 'active'} readOnly />
                           <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
                         </label>
                       </div>
                     </div>
                   ))}
                 </div>
               </div>

               {/* Recent Violations */}
               <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                 <div className="p-4 border-b border-slate-100 bg-red-50/30">
                   <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                     <AlertTriangle size={18} className="text-red-500" />
                     Recent Violations
                   </h3>
                 </div>
                 <div className="p-4">
                   <div className="space-y-3">
                     {[
                       { agent: 'CustomerSupport-Bot', rule: 'PII Protection', time: '10 mins ago', action: 'Blocked' },
                       { agent: 'DataAnalyst-01', rule: 'Code Sandbox', time: '1 hour ago', action: 'Flagged' },
                       { agent: 'Writer-Pro', rule: 'Topic Restriction', time: '3 hours ago', action: 'Blocked' },
                     ].map((v, i) => (
                       <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                         <div className="flex items-center gap-3">
                           <div className="w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold text-xs">!</div>
                           <div>
                             <div className="text-sm font-medium text-slate-800">{v.rule} violation</div>
                             <div className="text-xs text-slate-500">by {v.agent} • {v.time}</div>
                           </div>
                         </div>
                         <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded">
                           {v.action}
                         </span>
                       </div>
                     ))}
                   </div>
                 </div>
               </div>
            </div>

            {/* Compliance Score */}
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-xl p-6 text-white shadow-lg">
                <div className="flex items-center gap-2 mb-4 opacity-80">
                  <ShieldAlert size={20} />
                  <span className="font-medium">Safety Score</span>
                </div>
                <div className="text-5xl font-bold mb-2">94<span className="text-2xl opacity-60">/100</span></div>
                <div className="text-sm opacity-80 mb-6">Your agent fleet is compliant with most safety standards.</div>
                
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs mb-1 opacity-90">
                      <span>PII Compliance</span>
                      <span>100%</span>
                    </div>
                    <div className="h-1.5 bg-black/20 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-400 w-full"></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1 opacity-90">
                      <span>Output Safety</span>
                      <span>92%</span>
                    </div>
                    <div className="h-1.5 bg-black/20 rounded-full overflow-hidden">
                      <div className="h-full bg-yellow-400 w-[92%]"></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                <h3 className="font-semibold text-slate-800 mb-4">Quick Actions</h3>
                <div className="space-y-2">
                  <button className="w-full text-left px-4 py-3 rounded-lg bg-slate-50 hover:bg-slate-100 text-sm font-medium text-slate-700 transition flex items-center gap-2">
                    <Lock size={16} /> Update API Keys
                  </button>
                  <button className="w-full text-left px-4 py-3 rounded-lg bg-slate-50 hover:bg-slate-100 text-sm font-medium text-slate-700 transition flex items-center gap-2">
                    <FileText size={16} /> Export Audit Log
                  </button>
                  <button className="w-full text-left px-4 py-3 rounded-lg bg-slate-50 hover:bg-slate-100 text-sm font-medium text-slate-700 transition flex items-center gap-2">
                    <ShieldAlert size={16} /> Emergency Stop All
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- MODELS / ROUTING TAB --- */}
      {activeTab === 'models' && (
        <div className="space-y-6">
          <div>
             <h2 className="text-2xl font-bold text-slate-800 mb-2">Model Routing</h2>
             <p className="text-slate-500">Configure which LLMs power your agents and manage API providers.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Routing Rules */}
            <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
               <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                 <div>
                   <h3 className="font-semibold text-slate-800 text-lg">Routing Logic</h3>
                   <p className="text-sm text-slate-500">Rules are evaluated in order from top to bottom.</p>
                 </div>
                 <button className="text-sm bg-indigo-50 text-indigo-600 px-3 py-2 rounded-lg font-medium hover:bg-indigo-100 transition">
                   + New Rule
                 </button>
               </div>
               
               <div className="divide-y divide-slate-100">
                 {[
                   { name: 'Complex Reasoning', condition: 'Input complexity > High', target: 'GPT-4-Turbo', cost: 'High' },
                   { name: 'Code Generation', condition: 'Task type == Coding', target: 'Claude-3-Opus', cost: 'High' },
                   { name: 'General Chat', condition: 'Default Fallback', target: 'GPT-3.5-Turbo', cost: 'Low' },
                   { name: 'Internal Knowledge', condition: 'Tag == Internal', target: 'Llama-3-70B (Local)', cost: 'Zero' },
                 ].map((rule, i) => (
                   <div key={i} className="p-6 flex items-center gap-4 hover:bg-slate-50 transition group cursor-pointer">
                      <div className="text-slate-300 font-mono text-sm">0{i+1}</div>
                      <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition">
                        <Network size={20} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-slate-800">{rule.name}</span>
                          <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-500 border border-slate-200 font-mono">
                            IF {rule.condition}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <span>Route to:</span>
                          <span className="font-medium text-slate-700 flex items-center gap-1">
                            <Cpu size={14} /> {rule.target}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                         <div className={`text-xs font-bold px-2 py-1 rounded uppercase ${
                           rule.cost === 'High' ? 'bg-amber-50 text-amber-700' : 
                           rule.cost === 'Low' ? 'bg-emerald-50 text-emerald-700' : 
                           'bg-slate-100 text-slate-600'
                         }`}>
                           {rule.cost} Cost
                         </div>
                      </div>
                      <Edit size={16} className="text-slate-300 opacity-0 group-hover:opacity-100 transition" />
                   </div>
                 ))}
               </div>
            </div>

            {/* Provider Status */}
            <div className="space-y-6">
               <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                 <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                   <Zap size={18} className="text-amber-500" />
                   Provider Status
                 </h3>
                 <div className="space-y-4">
                   {[
                     { name: 'OpenAI', status: 'Operational', latency: '240ms', color: 'text-emerald-600' },
                     { name: 'Anthropic', status: 'Operational', latency: '310ms', color: 'text-emerald-600' },
                     { name: 'Azure OpenAI', status: 'Degraded', latency: '890ms', color: 'text-amber-600' },
                     { name: 'Local (Ollama)', status: 'Offline', latency: '-', color: 'text-red-500' },
                   ].map((p, i) => (
                     <div key={i} className="flex items-center justify-between text-sm">
                       <div className="flex items-center gap-2">
                         <div className={`w-2 h-2 rounded-full ${
                           p.status === 'Operational' ? 'bg-emerald-500' : 
                           p.status === 'Degraded' ? 'bg-amber-500' : 'bg-red-500'
                         }`}></div>
                         <span className="font-medium text-slate-700">{p.name}</span>
                       </div>
                       <div className="text-slate-500 font-mono text-xs">{p.latency}</div>
                     </div>
                   ))}
                 </div>
                 <div className="mt-6 pt-4 border-t border-slate-100">
                   <button className="w-full py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition">
                     Manage API Keys
                   </button>
                 </div>
               </div>
            </div>
          </div>
        </div>
      )}

      {/* --- CREATE AGENT MODAL --- */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <h3 className="text-xl font-bold text-slate-800">
                  {selectedTemplate ? `New ${selectedTemplate.name} Agent` : 'Create Custom Agent'}
                </h3>
                <button onClick={() => setIsCreateModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
              </div>
              
              <div className="p-6 overflow-y-auto flex-1">
                <form id="create-agent-form" onSubmit={handleCreateAgent} className="space-y-6">
                  {useTemplate && selectedTemplate && (
                    <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-4 mb-6">
                      <h4 className="text-sm font-bold text-indigo-900 mb-3 uppercase tracking-wider">Configuration</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {selectedTemplate.parameters.map(param => (
                          <div key={param.name}>
                            <label className="block text-xs font-semibold text-indigo-700 mb-1">
                              {param.label}
                            </label>
                            {param.type === 'select' ? (
                              <select
                                value={String(templateParams[param.name] ?? '')}
                                onChange={(e) => handleParamChange(param.name, e.target.value)}
                                className="w-full p-2 text-sm border border-indigo-200 rounded-md bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                              >
                                {param.options?.map(opt => (
                                  <option key={opt} value={opt}>{opt}</option>
                                ))}
                              </select>
                            ) : param.type === 'boolean' ? (
                              <select
                                value={templateParams[param.name] ? 'true' : 'false'}
                                onChange={(e) => handleParamChange(param.name, e.target.value === 'true')}
                                className="w-full p-2 text-sm border border-indigo-200 rounded-md bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                              >
                                <option value="true">Yes</option>
                                <option value="false">No</option>
                              </select>
                            ) : (
                              <input
                                type="text"
                                value={String(templateParams[param.name] ?? '')}
                                onChange={(e) => handleParamChange(param.name, e.target.value)}
                                className="w-full p-2 text-sm border border-indigo-200 rounded-md bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Agent Name</label>
                      <input
                        type="text"
                        value={agentName}
                        onChange={(e) => setAgentName(e.target.value)}
                        className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                        placeholder="e.g. Code Reviewer Bot"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                      <input
                        type="text"
                        value={agentDesc}
                        onChange={(e) => setAgentDesc(e.target.value)}
                        className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                        placeholder="What does this agent do?"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        System Prompt
                        {useTemplate && <span className="ml-2 text-xs text-slate-400 font-normal">(Auto-generated from template)</span>}
                      </label>
                      <textarea
                        value={agentPrompt}
                        onChange={(e) => setAgentPrompt(e.target.value)}
                        className={`w-full p-3 border rounded-lg font-mono text-sm h-40 focus:ring-2 focus:ring-indigo-500 outline-none ${
                          useTemplate ? 'bg-slate-50 text-slate-600' : 'bg-white'
                        }`}
                        readOnly={useTemplate}
                      />
                    </div>
                  </div>
                </form>
              </div>

              <div className="p-4 border-t border-slate-100 flex justify-end gap-3 bg-slate-50">
                <button 
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:text-slate-800 font-medium"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  form="create-agent-form"
                  disabled={loading}
                  className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 transition shadow-lg shadow-indigo-200"
                >
                  {loading ? 'Creating...' : 'Create Agent'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- TEST AGENT MODAL --- */}
      <AnimatePresence>
        {testingAgent && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-7xl h-[90vh] flex flex-col overflow-hidden border border-slate-800"
            >
              <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-white">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                    <BotIcon size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-slate-800">{testingAgent.name}</h3>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                      Online • v1.0.2
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => setTestingAgent(null)}
                  className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-100 rounded-lg transition"
                >
                  ✕
                </button>
              </div>
              <div className="flex-1 overflow-hidden bg-slate-50">
                <QADashboard agent={testingAgent} />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </DashboardLayout>
  );
}

// Simple Icon Wrapper for missed import
function BotIcon({ size = 24, className }: { size?: number, className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M12 8V4H8" />
      <rect width="16" height="12" x="4" y="8" rx="2" />
      <path d="M2 14h2" />
      <path d="M20 14h2" />
      <path d="M15 13v2" />
      <path d="M9 13v2" />
    </svg>
  );
}

