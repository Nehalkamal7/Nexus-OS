import React, { useState } from "react";
import {
  MessageSquare,
  Send,
  Phone,
  Video,
  Hash,
  Paperclip,
  Smile,
  X,
  Mic,
  MicOff,
} from "lucide-react";
import { ChatChannel, ChatMessage, User } from "../../types";

interface ChatModuleProps {
  channels: ChatChannel[];
  messages: ChatMessage[];
  currentUser: User;
}

export const ChatModule: React.FC<ChatModuleProps> = ({
  channels,
  messages: initialMessages,
  currentUser,
}) => {
  const [activeChannelId, setActiveChannelId] = useState("ch-2");
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [chatInput, setChatInput] = useState("");
  const [activeCall, setActiveCall] = useState<"voice" | "video" | null>(null);

  const activeChannel = channels.find((c) => c.id === activeChannelId) || channels[0];
  const channelMessages = messages.filter((m) => m.channelId === activeChannelId);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: currentUser,
      text: chatInput,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      channelId: activeChannelId,
    };

    setMessages([...messages, newMsg]);
    setChatInput("");
  };

  return (
    <div className="h-[600px] bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm overflow-hidden flex relative">
      {/* Sidebar Channels List */}
      <div className="w-64 border-r border-[#E5E5E5] bg-[#F7F7F7] p-3 space-y-4 shrink-0 flex flex-col">
        <div>
          <div className="px-2 mb-2 text-[10px] font-bold uppercase tracking-wider text-[#929AAB]">
            Team Channels
          </div>
          <div className="space-y-1">
            {channels.map((ch) => (
              <button
                key={ch.id}
                onClick={() => setActiveChannelId(ch.id)}
                className={`w-full flex items-center justify-between p-2 rounded-xl text-xs font-semibold transition-colors ${
                  ch.id === activeChannelId
                    ? "bg-[#393E46] text-white"
                    : "text-[#393E46] hover:bg-[#EEEEEE]"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Hash className="w-3.5 h-3.5" />
                  <span>{ch.name}</span>
                </div>
                {ch.unreadCount > 0 && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#2563EB] text-white">
                    {ch.unreadCount}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chat Messages Panel */}
      <div className="flex-1 flex flex-col">
        {/* Channel Header */}
        <div className="p-4 border-b border-[#E5E5E5] bg-white flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-[#393E46] flex items-center gap-1">
              <Hash className="w-4 h-4 text-[#929AAB]" />
              <span>{activeChannel.name}</span>
            </div>
            <div className="text-[11px] text-[#929AAB]">{activeChannel.topic}</div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveCall("voice")}
              className="p-2 rounded-xl text-[#393E46] hover:bg-[#F7F7F7] border border-[#E5E5E5]"
              title="Start Voice Call"
            >
              <Phone className="w-4 h-4" />
            </button>
            <button
              onClick={() => setActiveCall("video")}
              className="p-2 rounded-xl text-[#393E46] hover:bg-[#F7F7F7] border border-[#E5E5E5]"
              title="Start Video Meeting"
            >
              <Video className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Message Stream */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#F7F7F7]">
          {channelMessages.map((msg) => (
            <div key={msg.id} className="flex items-start gap-3 text-xs">
              <div className="w-8 h-8 rounded-xl bg-[#393E46] text-white flex items-center justify-center font-bold text-xs shrink-0">
                {msg.sender.avatar}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#393E46]">{msg.sender.name}</span>
                  <span className="text-[10px] text-[#929AAB]">{msg.timestamp}</span>
                </div>
                <div className="p-3 bg-white border border-[#E5E5E5] rounded-2xl text-[#393E46]">
                  {msg.text}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSendMessage} className="p-3 border-t border-[#E5E5E5] bg-white flex items-center gap-2">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder={`Message #${activeChannel.name}...`}
            className="flex-1 p-2.5 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-xs text-[#393E46] focus:outline-none"
          />
          <button type="submit" className="p-2.5 bg-[#393E46] text-white rounded-xl">
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Voice/Video Call Overlay Preview */}
      {activeCall && (
        <div className="absolute inset-0 z-50 bg-[#393E46]/90 backdrop-blur-md flex items-center justify-center p-6 text-white text-center">
          <div className="space-y-4">
            <div className="w-20 h-20 rounded-full bg-white/10 mx-auto flex items-center justify-center text-amber-300">
              {activeCall === "voice" ? <Phone className="w-8 h-8 animate-bounce" /> : <Video className="w-8 h-8 animate-bounce" />}
            </div>
            <div className="text-base font-bold">NexusOS Encrypted Enterprise {activeCall === "voice" ? "Voice" : "Video"} Call</div>
            <div className="text-xs text-[#929AAB]">Connected to #{activeChannel.name} • 00:42</div>
            <button
              onClick={() => setActiveCall(null)}
              className="px-6 py-2 bg-[#DC2626] text-white rounded-xl text-xs font-bold"
            >
              End Call
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
