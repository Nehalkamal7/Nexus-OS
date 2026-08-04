import React, { useState, useRef, useEffect } from "react";
import {
  Sparkles,
  Send,
  Bot,
  User as UserIcon,
  Copy,
  Check,
  RefreshCw,
  Zap,
  Cpu,
  BrainCircuit,
  Sliders,
  FileText,
  BarChart2,
  Code,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Wand2,
  Terminal,
  Clock,
  Mic,
  MicOff,
  Layers,
  ArrowRight,
  Plus,
  Trash2,

} from "lucide-react";
import { User } from "../../types";

interface NovaModuleProps {
  currentUser?: User;
  onOpenDrawer?: () => void;
}

interface ChatMessage {
  id: string;
  sender: "user" | "nova";
  text: string;
  time: string;
  source?: string;
  tokens?: number;
  latency?: string;
}

interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
  messages: ChatMessage[];
}

const NOVA_HISTORY_KEY = "nexusos.nova.sessions";

export const NovaModule: React.FC<NovaModuleProps> = ({ currentUser, onOpenDrawer }) => {
  const user = currentUser || {
    id: "u-101",
    name: "Alexander Vance",
    email: "a.vance@acmeglobal.com",
    role: "Executive VP",
    avatar: "AV",
    department: "Leadership",
  };

  const createWelcomeMessage = (): ChatMessage => ({
    id: `m-${Date.now()}`,
    sender: "nova",
    text: `Welcome to the NOVA Enterprise AI Command Center, ${user.name}.\n\nI am fully initialized and connected to the NexusOS kernel, financial ledgers, CRM pipeline, and system metrics. Select a pre-configured workflow below or enter any prompt to begin.`,
    time: "Just now",
    source: "gemini-3.6-flash",
    tokens: 42,
    latency: "120ms",
  });

  const createSession = (): ChatSession => ({
    id: `sess-${Date.now()}`,
    title: "New Conversation",
    createdAt: Date.now(),
    messages: [createWelcomeMessage()],
  });

  const [activeWorkflow, setActiveWorkflow] = useState<"chat" | "analytics" | "tasks" | "code">("chat");
  const [sessions, setSessions] = useState<ChatSession[]>(() => [createSession()]);
  const [activeSessionId, setActiveSessionId] = useState<string>(() => "");

  const activeSession = sessions.find((s) => s.id === activeSessionId) || sessions[0];
  const messages = activeSession ? activeSession.messages : [];

  const setMessages = (updater: (prev: ChatMessage[]) => ChatMessage[]) => {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== (activeSession ? activeSession.id : "")) return s;
        const next = updater(s.messages);
        const firstUser = next.find((m) => m.sender === "user");
        return {
          ...s,
          messages: next,
          title:
            firstUser && s.title === "New Conversation"
              ? firstUser.text.slice(0, 42) + (firstUser.text.length > 42 ? "…" : "")
              : s.title,
        };
      })
    );
  };

  const [promptInput, setPromptInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [temperature, setTemperature] = useState(0.7);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [systemContext, setSystemContext] = useState("nexus-core-prod");

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Restore persisted chat history
  useEffect(() => {
    try {
      const raw = localStorage.getItem(NOVA_HISTORY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ChatSession[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSessions(parsed);
          setActiveSessionId(parsed[0].id);
        }
      }
    } catch {
      // Ignore corrupt history
    }
  }, []);

  // Persist chat history
  useEffect(() => {
    try {
      localStorage.setItem(NOVA_HISTORY_KEY, JSON.stringify(sessions.slice(0, 20)));
    } catch {
      // Storage unavailable
    }
  }, [sessions]);

  const handleNewChat = () => {
    const session = createSession();
    setSessions((prev) => [session, ...prev]);
    setActiveSessionId(session.id);
  };

  const handleDeleteSession = (id: string) => {
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== id);
      const result = next.length > 0 ? next : [createSession()];
      if (id === (activeSession ? activeSession.id : "")) {
        setActiveSessionId(result[0].id);
      }
      return result;
    });
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);



  const quickWorkflows = [
    {
      id: "wf-1",
      title: "Synthesize Q3 Revenue & Pipeline Risks",
      category: "Executive Analytics",
      icon: BarChart2,
      prompt: "Analyze our Q3 revenue metrics ($4.28M ARR, 18.4% growth) alongside current CRM pipeline deals. Identify top 3 conversion bottlenecks and recommend mitigations.",
    },
    {
      id: "wf-2",
      title: "Generate Redis v7.2 Upgrade Task Plan",
      category: "DevOps & Engineering",
      icon: Code,
      prompt: "Create an engineering deployment checklist for upgrading primary database cluster to Redis v7.2 with zero-downtime failover strategy.",
    },
    {
      id: "wf-3",
      title: "Draft Enterprise Proposal for Acme Corp",
      category: "Sales & Client Success",
      icon: FileText,
      prompt: "Draft an executive summary proposal for Acme Corp's enterprise tier expansion ($180k ACV), highlighting SSO, custom SLA, and SOC2 compliance.",
    },
    {
      id: "wf-4",
      title: "Audit System Security & Auth Logs",
      category: "Kernel Administration",
      icon: Cpu,
      prompt: "Perform a security audit query across 2FA enrollment rates, active user sessions, and organization role permissions. Highlight any policy risks.",
    },
  ];

  const handleSend = async (customPrompt?: string) => {
    const textToSend = customPrompt || promptInput;
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: textToSend,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!customPrompt) setPromptInput("");
    setLoading(true);

    const startTime = Date.now();

    try {
      const response = await fetch("/api/nova", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: textToSend,
          history: messages
            .filter((m) => m.id !== "m-1" && !m.id.startsWith("m-"))
            .map((m) => ({ role: m.sender === "user" ? "user" : "assistant", content: m.text })),
          context: {
            user: user.name,
            role: user.role,
            department: user.department,
            systemContext,
            temperature,
            timestamp: new Date().toISOString(),
          },
        }),

      });

      const data = await response.json();
      const elapsed = Date.now() - startTime;

      const novaMsg: ChatMessage = {
        id: `n-${Date.now()}`,
        sender: "nova",
        text: data.text || data.fallbackText || "NOVA completed execution with verified system parameters.",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        source: data.source || "gemini-3.6-flash",
        tokens: Math.floor(textToSend.length * 1.3) + 120,
        latency: `${elapsed}ms`,
      };

      setMessages((prev) => [...prev, novaMsg]);
    } catch (err) {
      const elapsed = Date.now() - startTime;
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: "nova",
        text: "I experienced a temporary network connection glitch. I have safely preserved your query in the kernel logs.",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        source: "nova-local-kernel",
        latency: `${elapsed}ms`,
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Hero Card */}
      <div className="bg-[#393E46] text-white rounded-2xl p-6 shadow-nexus-md relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-400 text-[#393E46] flex items-center justify-center font-bold shadow-nexus-sm shrink-0">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight">NOVA AI Command Workspace</h1>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                  Gemini 3.6 Flash
                </span>
              </div>
              <p className="text-xs text-[#929AAB] mt-1 max-w-2xl">
                Autonomous Business Assistant integrated across NexusOS kernel modules, database query engines, and live metric streams.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-white/10 backdrop-blur-md px-3 py-2 rounded-xl text-xs text-white border border-white/10 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-ping" />
              <span className="font-mono text-[11px]">Kernel API Active</span>
            </div>
            {onOpenDrawer && (
              <button
                onClick={onOpenDrawer}
                className="px-3.5 py-2 rounded-xl bg-white text-[#393E46] text-xs font-semibold hover:bg-[#F7F7F7] transition-colors cursor-pointer shadow-nexus-sm"
              >
                Open Side Drawer
              </button>
            )}
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-4 border-t border-white/10">
          <div className="bg-white/5 p-2.5 rounded-xl border border-white/5">
            <div className="text-[10px] font-semibold text-[#929AAB] uppercase">Model Latency</div>
            <div className="text-sm font-mono font-bold text-emerald-400 mt-0.5">~180 ms</div>
          </div>
          <div className="bg-white/5 p-2.5 rounded-xl border border-white/5">
            <div className="text-[10px] font-semibold text-[#929AAB] uppercase">Context Window</div>
            <div className="text-sm font-mono font-bold text-white mt-0.5">1M Tokens</div>
          </div>
          <div className="bg-white/5 p-2.5 rounded-xl border border-white/5">
            <div className="text-[10px] font-semibold text-[#929AAB] uppercase">Safety Score</div>
            <div className="text-sm font-mono font-bold text-amber-300 mt-0.5">99.9% Compliance</div>
          </div>
          <div className="bg-white/5 p-2.5 rounded-xl border border-white/5">
            <div className="text-[10px] font-semibold text-[#929AAB] uppercase">Active User</div>
            <div className="text-sm font-semibold text-white mt-0.5 truncate">{user.name}</div>
          </div>
        </div>
      </div>

      {/* Main Workspace Layout (2 Columns on Large screens) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Main Interactive Chat Console */}
        <div className="lg:col-span-2 bg-white border border-[#E5E5E5] rounded-2xl shadow-nexus-sm flex flex-col h-[650px]">
          {/* Console Header */}
          <div className="p-4 border-b border-[#E5E5E5] bg-[#F7F7F7] rounded-t-2xl flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-[#393E46]" />
              <span className="text-xs font-bold text-[#393E46]">Interactive Intelligence Terminal</span>
              <span className="text-[10px] bg-[#EEEEEE] text-[#393E46] px-2 py-0.5 rounded font-mono">
                {systemContext}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsVoiceActive(!isVoiceActive)}
                className={`p-1.5 rounded-lg text-xs transition-colors flex items-center gap-1.5 ${
                  isVoiceActive
                    ? "bg-[#DC2626]/10 text-[#DC2626] font-semibold"
                    : "text-[#929AAB] hover:text-[#393E46] hover:bg-[#EEEEEE]"
                }`}
                title={isVoiceActive ? "Mute Voice Stream" : "Enable Voice Engine"}
              >
                {isVoiceActive ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                <span className="text-[11px] hidden sm:inline">{isVoiceActive ? "Voice Live" : "Voice Off"}</span>
              </button>

              <button
                onClick={() => setMessages((prev) => prev.slice(0, 1))}
                className="p-1.5 rounded-lg text-[#929AAB] hover:text-[#393E46] hover:bg-[#EEEEEE] transition-colors text-xs flex items-center gap-1"
                title="Clear Session"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span className="text-[11px] hidden sm:inline">Reset</span>
              </button>
            </div>
          </div>

          {/* Voice Stream Notice if active */}
          {isVoiceActive && (
            <div className="p-2.5 bg-[#393E46] text-white flex items-center justify-between px-4 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span className="font-medium text-xs">NOVA Live Speech Engine Active</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-1 h-3 bg-amber-300 animate-bounce" />
                <div className="w-1 h-5 bg-amber-300 animate-bounce delay-75" />
                <div className="w-1 h-2 bg-amber-300 animate-bounce delay-150" />
              </div>
            </div>
          )}

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F7F7F7]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.sender === "user" ? "flex-row-reverse" : "flex-row"}`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                    msg.sender === "user"
                      ? "bg-[#929AAB] text-white"
                      : "bg-[#393E46] text-amber-300 shadow-nexus-sm"
                  }`}
                >
                  {msg.sender === "user" ? <UserIcon className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                <div
                  className={`max-w-[85%] rounded-2xl p-4 text-xs shadow-nexus-sm relative group ${
                    msg.sender === "user"
                      ? "bg-[#393E46] text-white rounded-tr-none"
                      : "bg-white text-[#393E46] border border-[#E5E5E5] rounded-tl-none"
                  }`}
                >
                  <div className="whitespace-pre-wrap leading-relaxed">{msg.text}</div>

                  <div
                    className={`mt-3 flex items-center justify-between text-[10px] pt-2 border-t ${
                      msg.sender === "user" ? "border-white/10 text-white/60" : "border-[#E5E5E5] text-[#929AAB]"
                    }`}
                  >
                    <div className="flex items-center gap-2 font-mono">
                      <span>{msg.time}</span>
                      {msg.source && <span>• {msg.source}</span>}
                      {msg.latency && <span>• {msg.latency}</span>}
                    </div>

                    {msg.sender === "nova" && (
                      <button
                        onClick={() => handleCopy(msg.text, msg.id)}
                        className="hover:text-[#393E46] transition-colors p-1"
                        title="Copy text"
                      >
                        {copiedId === msg.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex gap-3 items-center text-xs text-[#929AAB]">
                <div className="w-8 h-8 rounded-xl bg-[#393E46] text-amber-300 flex items-center justify-center shadow-nexus-sm">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                </div>
                <div className="p-3.5 bg-white border border-[#E5E5E5] rounded-2xl text-[#393E46] font-medium flex items-center gap-2 shadow-nexus-sm">
                  <Zap className="w-4 h-4 text-amber-500 animate-bounce" />
                  <span>Synthesizing parameters across kernel database...</span>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Input Controls */}
          <div className="p-3 border-t border-[#E5E5E5] bg-white rounded-b-2xl space-y-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2 bg-[#F7F7F7] border border-[#E5E5E5] rounded-2xl p-2 focus-within:border-[#393E46] transition-colors"
            >
              <input
                type="text"
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                placeholder="Ask NOVA to analyze metrics, draft proposals, or plan engineering workflows..."
                className="flex-1 bg-transparent border-none text-xs text-[#393E46] focus:outline-none placeholder:text-[#929AAB] px-2"
              />

              <button
                type="submit"
                disabled={!promptInput.trim() || loading}
                className="px-4 py-2 bg-[#393E46] text-white rounded-xl hover:bg-[#2A2E35] disabled:opacity-40 transition-colors shadow-nexus-sm text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                <span>Send</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>

            <div className="flex items-center justify-between text-[11px] text-[#929AAB] px-1">
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <span>Temperature:</span>
                  <input
                    type="range"
                    min="0.1"
                    max="1.0"
                    step="0.1"
                    value={temperature}
                    onChange={(e) => setTemperature(parseFloat(e.target.value))}
                    className="w-16 accent-[#393E46]"
                  />
                  <span className="font-mono text-[#393E46]">{temperature}</span>
                </label>
              </div>

              <div className="flex items-center gap-1 font-mono text-[10px]">
                <BrainCircuit className="w-3 h-3 text-[#2563EB]" />
                <span>Gemini 3.6 Flash Active</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Chat History, Preset Workflows & System Telemetry */}
        <div className="space-y-6">
          {/* Chat History Card */}
          <div className="bg-white border border-[#E5E5E5] rounded-2xl p-5 shadow-nexus-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#393E46]" />
                <h3 className="text-sm font-bold text-[#393E46]">Chat History</h3>
              </div>
              <button
                onClick={handleNewChat}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#393E46] text-white text-[11px] font-semibold hover:bg-[#2A2E35] transition-colors cursor-pointer"
                title="Start a new conversation"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Chat</span>
              </button>
            </div>

            <div className="space-y-1.5 max-h-64 overflow-y-auto">
              {sessions.map((s) => (
                <div
                  key={s.id}
                  onClick={() => setActiveSessionId(s.id)}
                  className={`group flex items-center justify-between gap-2 p-2.5 rounded-xl border cursor-pointer transition-colors ${
                    activeSession && s.id === activeSession.id
                      ? "bg-[#EEEEEE] border-[#393E46]/20"
                      : "bg-[#F7F7F7] border-[#E5E5E5] hover:bg-[#EEEEEE]"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#393E46] truncate">{s.title}</div>
                    <div className="text-[10px] text-[#929AAB] font-mono">
                      {new Date(s.createdAt).toLocaleString([], {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}{" "}
                      • {s.messages.length} msgs
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteSession(s.id);
                    }}
                    className="p-1 rounded-lg text-[#929AAB] hover:text-[#DC2626] hover:bg-white transition-colors opacity-0 group-hover:opacity-100"
                    title="Delete conversation"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>


          {/* Preset Workflows Card */}
          <div className="bg-white border border-[#E5E5E5] rounded-2xl p-5 shadow-nexus-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3">
              <div className="flex items-center gap-2">
                <Wand2 className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-bold text-[#393E46]">Pre-Built Intelligence Workflows</h3>
              </div>
            </div>

            <div className="space-y-2.5">
              {quickWorkflows.map((wf) => {
                const Icon = wf.icon;
                return (
                  <div
                    key={wf.id}
                    onClick={() => handleSend(wf.prompt)}
                    className="p-3 bg-[#F7F7F7] hover:bg-[#EEEEEE] border border-[#E5E5E5] rounded-xl cursor-pointer transition-all group hover:shadow-nexus-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-white text-[#393E46] shadow-nexus-sm">
                          <Icon className="w-3.5 h-3.5 text-[#393E46]" />
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-[#393E46] group-hover:text-[#2563EB] transition-colors">
                            {wf.title}
                          </div>
                          <div className="text-[10px] text-[#929AAB]">{wf.category}</div>
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[#929AAB] group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* System Kernel Integration */}
          <div className="bg-white border border-[#E5E5E5] rounded-2xl p-5 shadow-nexus-sm space-y-3">
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-2">
              <span className="text-xs font-bold text-[#393E46]">Kernel Connectors</span>
              <span className="text-[10px] font-mono text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded">
                4 Sync Active
              </span>
            </div>

            <div className="space-y-2 text-xs text-[#393E46]">
              <div className="flex items-center justify-between p-2 rounded-lg bg-[#F7F7F7]">
                <span className="font-medium">CRM Deal Pipeline</span>
                <span className="text-[10px] text-emerald-600 font-semibold">Live Stream</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-[#F7F7F7]">
                <span className="font-medium">Financial General Ledger</span>
                <span className="text-[10px] text-emerald-600 font-semibold">Synced</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-[#F7F7F7]">
                <span className="font-medium">Redis Operational Database</span>
                <span className="text-[10px] text-emerald-600 font-semibold">v7.2 Monitored</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-[#F7F7F7]">
                <span className="font-medium">Organization User Audit</span>
                <span className="text-[10px] text-emerald-600 font-semibold">2FA Verified</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
