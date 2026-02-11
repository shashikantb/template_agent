'use client';

import { useState, useEffect, useCallback } from "react";
import ChatInterface from "./ChatInterface";

interface Agent {
  id: string;
  name: string;
  description: string;
  systemPrompt: string;
}

export default function UserDashboard({ teamId, userId }: { teamId: string, userId: string }) {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);

  const fetchAgents = useCallback(async () => {
    const res = await fetch(`/api/agents?teamId=${teamId}`);
    if (res.ok) setAgents(await res.json());
  }, [teamId]);

  useEffect(() => {
    fetchAgents();
  }, [fetchAgents]);

  if (selectedAgent) {
    return (
      <div>
        <button 
          onClick={() => setSelectedAgent(null)}
          className="mb-4 text-indigo-600 hover:underline"
        >
          &larr; Back to Agents
        </button>
        <ChatInterface agent={selectedAgent} userId={userId} />
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-xl font-semibold mb-6">Select an Agent to Start</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {agents.map((agent) => (
          <div 
            key={agent.id} 
            className="bg-white p-6 rounded-lg shadow cursor-pointer hover:shadow-lg transition border border-transparent hover:border-indigo-500"
            onClick={() => setSelectedAgent(agent)}
          >
            <h3 className="text-lg font-bold mb-2">{agent.name}</h3>
            <p className="text-gray-600 text-sm">{agent.description || "No description provided."}</p>
            <div className="mt-4 text-indigo-600 text-sm font-medium">Launch Agent &rarr;</div>
          </div>
        ))}
      </div>
      {agents.length === 0 && (
        <p className="text-gray-500">No agents available. Ask your admin to create one.</p>
      )}
    </div>
  );
}
