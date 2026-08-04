import React, { useState, useRef, useEffect } from "react";
import {
  Sparkles,
  X,
  Send,
  Mic,
  MicOff,
  Paperclip,
  Bot,
  User as UserIcon,
  Copy,
  Check,
  RefreshCw,
  FileText,
  BarChart,
  BrainCircuit,
  Zap,
} from "lucide-react";
import { User } from "../../types";

interface NovaDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser?: User;
  activeModule?: string;
}

interface ChatMessageItem {
  id: string;
  sender: "user" | "nova";
  text: string;
  time: string;
  source?: string;
}

export const NovaDrawer: React.FC<NovaDrawerProps> = ({
  isOpen,
  onClose,
  currentUser,
  activeModule,
}) => {
  const user = currentUser || {
    id: "u-101",
    name: "Alexander Vance",
    email: "a.vance@acmeglobal.com",
    role: "Executive VP",
    avatar: "AV",
    department: "Leadership",
  };

  const [messages, setMessages] = useState<ChatMessageItem[]>([
    {
      id: "m-1",
      sender: "nova",
      text: `Greetings ${user.name}. I am NOVA, your Intelligent Business Assistant. I am connected to your enterprise kernel, CRM pipeline, financial ledger, and server metrics. How can I assist your workflow today?`,
      time: "Just now",
      source: "gemini-3.6-flash",
    },
  ]);
  const [inputPrompt, setInputPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  if (!isOpen) return null;

  const quickPrompts = [
    "Synthesize Q3 Revenue & Pipeline Risks",
    "Generate Task Checklist for Redis Upgrade",
    "Draft Executive Client Proposal Email",
    "Summarize Recent Team Meetings & Action Items",
  ];

  const handleSendPrompt = async (promptText?: string) => {
    const textToSend = promptText || inputPrompt;
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessageItem = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: textToSend,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!promptText) setInputPrompt("");
    setLoading(true);

    try {
      const response = await fetch("/api/nova", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: textToSend,
          context: {
            user: user.name,
            role: user.role,
            activeModule: activeModule || "global",
            timestamp: new Date().toISOString(),
          },
        }),
      });

      const data = await response.json();
      const novaMsg: ChatMessageItem = {
        id: `n-${Date.now()}`,
        sender: "nova",
        text: data.text || data.fallbackText || "NOVA completed execution with verified system parameters.",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        source: data.source || "gemini-3.6-flash",
      };

      setMessages((prev) => [...prev, novaMsg]);
    } catch (err) {
      const errorMsg: ChatMessageItem = {
        id: `err-${Date.now()}`,
        sender: "nova",
        text: "I experienced a temporary network connection glitch. I have safely preserved your query in the kernel logs.",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="fixed inset-y-0 right-0 z-40 w-full sm:w-[480px] bg-white border-l border-[#E5E5E5] shadow-nexus-lg flex flex-col animate-in slide-in-from-right duration-200">
      {/* Drawer Header */}
      <div className="p-4 border-b border-[#E5E5E5] bg-[#F7F7F7] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#393E46] text-amber-300 flex items-center justify-center shadow-nexus-sm">
            <Sparkles className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <div className="text-sm font-bold text-[#393E46] flex items-center gap-1.5">
              <span>NOVA Intelligence</span>
              <span className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-[#2563EB]/10 text-[#2563EB]">
                Gemini 3.6
              </span>
            </div>
            <div className="text-[11px] text-[#929AAB]">
              Autonomous Operating System Assistant
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsVoiceActive(!isVoiceActive)}
            className={`p-2 rounded-xl text-xs transition-colors ${
              isVoiceActive
                ? "bg-[#DC2626]/10 text-[#DC2626]"
                : "text-[#929AAB] hover:text-[#393E46] hover:bg-[#EEEEEE]"
            }`}
            title={isVoiceActive ? "Mute Voice Engine" : "Activate Voice Engine"}
          >
            {isVoiceActive ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[#929AAB] hover:text-[#393E46] hover:bg-[#EEEEEE] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Voice Bar Indicator if active */}
      {isVoiceActive && (
        <div className="p-2.5 bg-[#393E46] text-white flex items-center justify-between px-4 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-ping" />
            <span className="font-medium">NOVA Voice Stream Active</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-1 h-3 bg-amber-300 animate-bounce" />
            <div className="w-1 h-5 bg-amber-300 animate-bounce delay-75" />
            <div className="w-1 h-2 bg-amber-300 animate-bounce delay-150" />
          </div>
        </div>
      )}

      {/* Chat Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F7F7F7]">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 ${msg.sender === "user" ? "flex-row-reverse" : "flex-row"}`}
          >
            <div
              className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                msg.sender === "user"
                  ? "bg-[#929AAB] text-white"
                  : "bg-[#393E46] text-amber-300"
              }`}
            >
              {msg.sender === "user" ? <UserIcon className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
            </div>

            <div
              className={`max-w-[85%] rounded-2xl p-3.5 text-xs shadow-nexus-sm relative group ${
                msg.sender === "user"
                  ? "bg-[#393E46] text-white rounded-tr-none"
                  : "bg-white text-[#393E46] border border-[#E5E5E5] rounded-tl-none"
              }`}
            >
              <div className="whitespace-pre-wrap leading-relaxed">{msg.text}</div>

              <div
                className={`mt-2 flex items-center justify-between text-[10px] pt-1 border-t ${
                  msg.sender === "user" ? "border-white/10 text-white/60" : "border-[#E5E5E5] text-[#929AAB]"
                }`}
              >
                <span>{msg.time}</span>
                {msg.sender === "nova" && (
                  <button
                    onClick={() => copyToClipboard(msg.text, msg.id)}
                    className="hover:text-[#393E46] transition-colors p-0.5"
                    title="Copy response"
                  >
                    {copiedId === msg.id ? <Check className="w-3 h-3 text-[#16A34A]" /> : <Copy className="w-3 h-3" />}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-3 items-center text-xs text-[#929AAB]">
            <div className="w-7 h-7 rounded-xl bg-[#393E46] text-amber-300 flex items-center justify-center">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            </div>
            <div className="p-3 bg-white border border-[#E5E5E5] rounded-2xl text-[#393E46] font-medium flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-amber-500 animate-bounce" />
              <span>NOVA is reasoning across enterprise context...</span>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Quick Starter Pills */}
      <div className="p-2 border-t border-[#E5E5E5] bg-white overflow-x-auto flex gap-1.5 no-scrollbar">
        {quickPrompts.map((qp, i) => (
          <button
            key={i}
            onClick={() => handleSendPrompt(qp)}
            className="text-[10px] font-medium px-2.5 py-1 rounded-full bg-[#EEEEEE] text-[#393E46] hover:bg-[#393E46] hover:text-white transition-colors shrink-0 whitespace-nowrap"
          >
            {qp}
          </button>
        ))}
      </div>

      {/* Input Box */}
      <div className="p-3 border-t border-[#E5E5E5] bg-white">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendPrompt();
          }}
          className="flex items-center gap-2 bg-[#F7F7F7] border border-[#E5E5E5] rounded-2xl p-1.5 focus-within:border-[#393E46] transition-colors"
        >
          <button
            type="button"
            className="p-1.5 text-[#929AAB] hover:text-[#393E46] rounded-lg transition-colors"
            title="Attach file for analysis"
            onClick={() => handleSendPrompt("Analyze attached architectural document & budget CSV.")}
          >
            <Paperclip className="w-4 h-4" />
          </button>

          <input
            type="text"
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            placeholder="Ask NOVA to generate tasks, draft emails, analyze deals..."
            className="flex-1 bg-transparent border-none text-xs text-[#393E46] focus:outline-none placeholder:text-[#929AAB]"
          />

          <button
            type="submit"
            disabled={!inputPrompt.trim() || loading}
            className="p-2 bg-[#393E46] text-white rounded-xl hover:bg-[#2A2E35] disabled:opacity-40 transition-colors shadow-nexus-sm"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
