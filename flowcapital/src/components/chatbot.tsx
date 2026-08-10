"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, X, Bot, User, Sparkles, Terminal, MessageSquare, ShieldAlert } from "lucide-react";

interface Message {
  id: string;
  sender: "bot" | "user";
  text: string;
  timestamp: Date;
}

interface ChatbotProps {
  isOpen: boolean;
  onClose: () => void;
}

const QUICK_PROMPTS = [
  { text: "How do I list my SME invoices?", category: "sme" },
  { text: "What APY can I earn as an investor?", category: "investor" },
  { text: "How does the AI credit scoring work?", category: "ai" },
  { text: "What is an Autonomous Factoring Node?", category: "node" }
];

export function Chatbot({ isOpen, onClose }: ChatbotProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      sender: "bot",
      text: "Welcome to FlowCapital. I am Flowy, your Autonomous Factoring Assistant. Ask me anything about invoice tokenization, investor yields, or corporate supply chains!",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const generateBotResponse = (userText: string) => {
    const text = userText.toLowerCase();
    
    if (text.includes("sme") || text.includes("list") || text.includes("upload") || text.includes("factoring")) {
      return "SMEs can upload trade invoices in the SME Dashboard. Once linked, the platform auto-syncs with your ERP ledgers, scores creditworthiness via machine learning, and mints standard ERC-20 receivable tokens ready for instant liquidity pool financing.";
    }
    
    if (text.includes("apy") || text.includes("invest") || text.includes("yield") || text.includes("return")) {
      return "Investors can allocate funds into stablecoin liquidity pools. Yields range between 8% to 15% targeted APY depending on selected risk profiles (Grade A/B/C). All pools are fully collateralized 1-to-1 by certified buyer accounts receivable.";
    }
    
    if (text.includes("ai") || text.includes("scoring") || text.includes("credit") || text.includes("nlp") || text.includes("risk")) {
      return "Our AI Risk Service runs real-time assessments by evaluating invoice face values, buyer payment history, and scraping news articles to apply NLP sentiment analysis. This assigns credit grades instantly to ensure safe pool backing.";
    }
    
    if (text.includes("node") || text.includes("autonomous") || text.includes("factoring node")) {
      return "An Autonomous Factoring Node is a secure blockchain-based smart contract agent. It triggers on-chain escrow releases, distributes capital payouts automatically upon admin verification, and tracks transparency logs.";
    }

    if (text.includes("hello") || text.includes("hi") || text.includes("hey") || text.includes("greetings")) {
      return "Hello! How can I assist you with FlowCapital today? You can ask about our SME factoring pipeline, investor yield brackets, or supply chain settlement times.";
    }

    return "Thank you for asking. FlowCapital is a decentralized AI+Web3 invoice factoring protocol. You can explore the features dynamically via our Interactive User Guide Hub by clicking 'User Guide' in the navbar above!";
  };

  const handleSend = (textToSend?: string) => {
    const text = textToSend || inputValue;
    if (!text.trim()) return;

    // Add user message
    const userMsg: Message = {
      id: Math.random().toString(),
      sender: "user",
      text,
      timestamp: new Date()
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputValue("");

    // Trigger typing effect
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const botMsg: Message = {
        id: Math.random().toString(),
        sender: "bot",
        text: generateBotResponse(text),
        timestamp: new Date()
      };
      setMessages((prev) => [...prev, botMsg]);
    }, 900);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 100, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 50, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 260, damping: 26 }}
          className="fixed bottom-28 right-6 z-50 w-[92vw] sm:w-[400px] h-[550px] rounded-[2rem] border border-white/10 bg-[#030712]/85 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.6)] flex flex-col overflow-hidden"
        >
          {/* Glowing Top Aura */}
          <div className="absolute top-0 inset-x-0 h-20 bg-gradient-to-b from-blue-500/10 to-transparent pointer-events-none"></div>

          {/* Chat Header */}
          <div className="p-4 border-b border-white/5 flex items-center justify-between relative z-10">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="absolute -inset-1 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 opacity-40 blur"></div>
                <img
                  src="/logo.png"
                  alt="Flowy Logo"
                  className="relative w-9 h-9 rounded-xl object-cover border border-white/10"
                />
                <span className="absolute bottom-[-1px] right-[-1px] w-2.5 h-2.5 rounded-full bg-emerald-500 border border-[#030712] animate-pulse"></span>
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white tracking-wide flex items-center gap-1.5">
                  Flowy Assistant
                  <Sparkles className="h-3 w-3 text-blue-400" />
                </h3>
                <span className="text-[9px] uppercase font-bold tracking-widest text-[#38bdf8] block">Autonomous Node</span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-white/5 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 relative z-10 scrollbar-thin scrollbar-thumb-white/5">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-[85%] ${msg.sender === "user" ? "ml-auto flex-row-reverse" : ""}`}
              >
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border shadow-md ${
                    msg.sender === "user"
                      ? "bg-blue-600/25 border-blue-500/35 text-blue-400"
                      : "bg-[#0b0f19] border-white/5 text-slate-300"
                  }`}
                >
                  {msg.sender === "user" ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5 text-[#38bdf8]" />}
                </div>
                <div
                  className={`rounded-2xl p-3 text-xs leading-relaxed ${
                    msg.sender === "user"
                      ? "bg-blue-600 text-white rounded-tr-none shadow-[0_4px_15px_rgba(37,99,235,0.2)]"
                      : "bg-[#0b0f19]/60 border border-white/5 text-slate-300 rounded-tl-none"
                  }`}
                >
                  <p>{msg.text}</p>
                  <span className="text-[8px] font-mono text-slate-500 block mt-1.5 text-right">
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-3 max-w-[85%]">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 bg-[#0b0f19] border border-white/5 text-slate-300">
                  <Bot className="h-3.5 w-3.5 text-[#38bdf8]" />
                </div>
                <div className="bg-[#0b0f19]/60 border border-white/5 text-slate-400 rounded-2xl rounded-tl-none p-3 text-xs flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Prompt Chips */}
          {messages.length === 1 && (
            <div className="px-4 pb-3 flex flex-wrap gap-2 relative z-10">
              {QUICK_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(prompt.text)}
                  className="px-3 py-1.5 rounded-full border border-white/5 bg-[#0b0f19]/50 hover:bg-blue-950/20 hover:border-blue-500/20 text-slate-400 hover:text-[#38bdf8] text-[10px] font-semibold transition-all duration-300 transform hover:scale-[1.02] cursor-pointer"
                >
                  {prompt.text}
                </button>
              ))}
            </div>
          )}

          {/* Chat Input */}
          <div className="p-4 border-t border-white/5 bg-[#080c14]/40 flex gap-2 relative z-10">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Ask Flowy..."
              className="flex-1 bg-[#0b0f19] border border-white/5 hover:border-white/10 focus:border-blue-500/50 focus:outline-none rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 transition-all font-medium"
            />
            <button
              onClick={() => handleSend()}
              className="p-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white transition-colors cursor-pointer shadow-lg shadow-blue-500/25"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
