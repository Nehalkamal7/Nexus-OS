import React, { useState } from "react";
import { Settings, Shield, Key, CreditCard, Users, Lock, Eye, EyeOff, Plus, Trash2 } from "lucide-react";

export const SettingsModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"workspace" | "roles" | "api_keys" | "billing">("workspace");
  const [showKey, setShowKey] = useState(false);
  const [apiKeys, setApiKeys] = useState([
    { id: "k-1", name: "Production Kernel Key", key: "nx_live_9921a8f0923e1", created: "2026-01-15" },
    { id: "k-2", name: "Staging Webhook Key", key: "nx_test_448100a982f1", created: "2026-05-10" },
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm">
        <div>
          <div className="text-xs font-semibold text-[#929AAB]">Governance & Administration</div>
          <div className="text-xl font-bold text-[#393E46]">Workspace Governance & API Tokens</div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab("workspace")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
              activeTab === "workspace" ? "bg-[#393E46] text-white" : "bg-[#F7F7F7] text-[#393E46]"
            }`}
          >
            Workspace Info
          </button>
          <button
            onClick={() => setActiveTab("roles")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
              activeTab === "roles" ? "bg-[#393E46] text-white" : "bg-[#F7F7F7] text-[#393E46]"
            }`}
          >
            Roles & Matrix
          </button>
          <button
            onClick={() => setActiveTab("api_keys")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
              activeTab === "api_keys" ? "bg-[#393E46] text-white" : "bg-[#F7F7F7] text-[#393E46]"
            }`}
          >
            API Keys & Webhooks
          </button>
          <button
            onClick={() => setActiveTab("billing")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
              activeTab === "billing" ? "bg-[#393E46] text-white" : "bg-[#F7F7F7] text-[#393E46]"
            }`}
          >
            Billing
          </button>
        </div>
      </div>

      {activeTab === "workspace" && (
        <div className="p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm space-y-4 max-w-2xl">
          <h3 className="text-sm font-bold text-[#393E46]">Organization Parameters</h3>
          <div className="space-y-3 text-xs">
            <div>
              <label className="font-semibold text-[#393E46] block mb-1">Organization Name</label>
              <input
                type="text"
                defaultValue="Acme Global HQ"
                className="w-full p-2.5 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-[#393E46]"
              />
            </div>
            <div>
              <label className="font-semibold text-[#393E46] block mb-1">Primary Domain</label>
              <input
                type="text"
                defaultValue="acmeglobal.com"
                className="w-full p-2.5 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-[#393E46]"
              />
            </div>
            <button className="px-4 py-2 bg-[#393E46] text-white rounded-xl font-bold">
              Save Workspace Details
            </button>
          </div>
        </div>
      )}

      {activeTab === "api_keys" && (
        <div className="p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-[#393E46]">API Credentials & Access Tokens</h3>
            <button
              onClick={() => {
                const newK = {
                  id: `k-${Date.now()}`,
                  name: "New Integration Token",
                  key: `nx_live_${Math.random().toString(36).substring(2, 12)}`,
                  created: "2026-08-04",
                };
                setApiKeys([...apiKeys, newK]);
              }}
              className="px-3 py-1.5 bg-[#393E46] text-white rounded-xl text-xs font-bold"
            >
              + Generate Token
            </button>
          </div>

          <div className="space-y-2">
            {apiKeys.map((k) => (
              <div key={k.id} className="p-3 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-[#393E46]">{k.name}</div>
                  <div className="font-mono text-[11px] text-[#929AAB]">
                    {showKey ? k.key : "••••••••••••••••••••••••••••"}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowKey(!showKey)}
                    className="p-1 text-[#929AAB] hover:text-[#393E46]"
                  >
                    {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => setApiKeys(apiKeys.filter((x) => x.id !== k.id))}
                    className="p-1 text-[#DC2626]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "billing" && (
        <div className="p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm space-y-4 max-w-xl">
          <h3 className="text-sm font-bold text-[#393E46]">Current Plan: Enterprise Tier</h3>
          <p className="text-xs text-[#929AAB]">
            Includes unlimited workspace seats, dedicated SLA 99.99%, and server-side Gemini 3.6 Flash AI Assistant.
          </p>
          <div className="p-4 bg-[#F7F7F7] border border-[#E5E5E5] rounded-2xl text-xs font-bold text-[#393E46]">
            Next Billing Date: September 1, 2026 ($120,000 / year)
          </div>
        </div>
      )}
    </div>
  );
};
