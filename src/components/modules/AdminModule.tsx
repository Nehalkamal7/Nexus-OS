import React, { useState } from "react";
import { Server, Database, Cpu, Activity, ShieldCheck, Terminal, AlertCircle } from "lucide-react";
import { SystemMetric } from "../../types";

interface AdminModuleProps {
  metrics: SystemMetric;
}

export const AdminModule: React.FC<AdminModuleProps> = ({ metrics }) => {
  const [logs, setLogs] = useState([
    "[SYSTEM KERNEL] 12:10:02 - Redis Cluster Failover Health Check Passed.",
    "[AUTH SAML] 12:08:42 - Single Sign-On session validated for user u-101.",
    "[NOVA ENGINE] 12:05:11 - Gemini 3.6 Flash tokens processed in 182ms.",
  ]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm">
        <div>
          <div className="text-xs font-semibold text-[#929AAB]">Kernel Infrastructure & Admin</div>
          <div className="text-xl font-bold text-[#393E46]">Real-time Cluster Health ({metrics.uptimePercent}% Uptime)</div>
        </div>

        <span className="flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-xl bg-[#16A34A]/10 text-[#16A34A]">
          <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-ping" />
          <span>All Nodes Healthy</span>
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white border border-[#E5E5E5] rounded-2xl shadow-nexus-sm space-y-2">
          <div className="flex justify-between text-xs text-[#929AAB]">
            <span>Server CPU Load</span>
            <Cpu className="w-4 h-4 text-[#393E46]" />
          </div>
          <div className="text-2xl font-bold text-[#393E46]">{metrics.serverCpu}%</div>
          <div className="w-full h-1.5 bg-[#E5E5E5] rounded-full overflow-hidden">
            <div className="h-full bg-[#393E46]" style={{ width: `${metrics.serverCpu}%` }} />
          </div>
        </div>

        <div className="p-4 bg-white border border-[#E5E5E5] rounded-2xl shadow-nexus-sm space-y-2">
          <div className="flex justify-between text-xs text-[#929AAB]">
            <span>RAM Memory Usage</span>
            <Server className="w-4 h-4 text-[#393E46]" />
          </div>
          <div className="text-2xl font-bold text-[#393E46]">{metrics.serverMemory}%</div>
          <div className="w-full h-1.5 bg-[#E5E5E5] rounded-full overflow-hidden">
            <div className="h-full bg-[#393E46]" style={{ width: `${metrics.serverMemory}%` }} />
          </div>
        </div>

        <div className="p-4 bg-white border border-[#E5E5E5] rounded-2xl shadow-nexus-sm space-y-2">
          <div className="flex justify-between text-xs text-[#929AAB]">
            <span>DB Connections</span>
            <Database className="w-4 h-4 text-[#393E46]" />
          </div>
          <div className="text-2xl font-bold text-[#393E46]">{metrics.dbConnections} active</div>
          <div className="text-[10px] text-[#16A34A] font-semibold">PostgreSQL v16 Pool</div>
        </div>

        <div className="p-4 bg-white border border-[#E5E5E5] rounded-2xl shadow-nexus-sm space-y-2">
          <div className="flex justify-between text-xs text-[#929AAB]">
            <span>Redis Latency</span>
            <Activity className="w-4 h-4 text-[#393E46]" />
          </div>
          <div className="text-2xl font-bold text-[#393E46]">{metrics.redisLatencyMs} ms</div>
          <div className="text-[10px] text-[#16A34A] font-semibold">Cluster v7 Sub-millisecond</div>
        </div>
      </div>

      {/* Live Terminal Stream */}
      <div className="p-6 bg-[#393E46] text-[#EEEEEE] rounded-3xl font-mono text-xs shadow-nexus-md space-y-3">
        <div className="flex justify-between items-center border-b border-white/10 pb-2">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-amber-300" />
            <span className="font-bold text-amber-300">Live Infrastructure Kernel Log Stream</span>
          </div>
          <button
            onClick={() =>
              setLogs([
                `[MANUAL AUDIT] ${new Date().toLocaleTimeString()} - Health ping requested.`,
                ...logs,
              ])
            }
            className="text-[10px] bg-white/10 px-2 py-0.5 rounded hover:bg-white/20"
          >
            Trigger Audit Ping
          </button>
        </div>

        <div className="space-y-1.5 max-h-48 overflow-y-auto">
          {logs.map((log, idx) => (
            <div key={idx} className="text-[11px] text-[#929AAB] hover:text-white transition-colors">
              {log}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
