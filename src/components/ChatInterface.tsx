'use client';

import { useState, useRef, useEffect } from "react";

interface Agent {
  id: string;
  name: string;
  systemPrompt: string;
}

interface Message {
  role: "user" | "model";
  content: string;
}

export default function ChatInterface({ agent, userId }: { agent: Agent, userId: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Log user id for future reference
    console.log("Chatting as user:", userId);
  }, [userId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = { role: "user" as const, content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage.content,
          history: messages,
          systemPrompt: agent.systemPrompt,
        }),
      });

      if (!res.ok) throw new Error("Failed to send message");

      const data = await res.json();
      const botMessage = { role: "model" as const, content: data.reply };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: "model", content: "Error: Could not get response." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[600px] bg-white border rounded-lg shadow">
      <div className="p-4 border-b bg-gray-50 rounded-t-lg">
        <h3 className="font-bold text-lg">{agent.name}</h3>
        <span className="text-xs text-green-600 font-medium flex items-center gap-1">
          <span className="w-2 h-2 bg-green-500 rounded-full"></span> Online
        </span>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-400 mt-20">
            <p>Start a conversation with {agent.name}...</p>
          </div>
        )}
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] p-3 rounded-lg ${
              msg.role === "user" 
                ? "bg-indigo-600 text-white rounded-br-none" 
                : "bg-gray-100 text-gray-800 rounded-bl-none"
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
             <div className="bg-gray-100 p-3 rounded-lg rounded-bl-none text-gray-500 italic">
               Typing...
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={sendMessage} className="p-4 border-t flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          className="flex-1 p-2 border rounded-md focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          disabled={loading}
        />
        <button 
          type="submit" 
          disabled={loading}
          className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 disabled:bg-indigo-300"
        >
          Send
        </button>
      </form>
    </div>
  );
}
