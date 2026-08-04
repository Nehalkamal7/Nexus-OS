import React from "react";
import {
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Calendar,
  Clock,
  Briefcase,
  Users,
  CheckCircle2,
  AlertTriangle,
  Play,
  FileText,
  Plus,
  BarChart2,
  PieChart,
} from "lucide-react";
import { KpiMetric, Project, CalendarEvent, User, ModuleType } from "../../types";

interface ExecutiveDashboardProps {
  kpis: KpiMetric[];
  projects: Project[];
  meetings: CalendarEvent[];
  currentUser: User;
  onNavigateModule: (m: ModuleType) => void;
  onOpenNova: () => void;
}

export const ExecutiveDashboard: React.FC<ExecutiveDashboardProps> = ({
  kpis,
  projects,
  meetings,
  currentUser,
  onNavigateModule,
  onOpenNova,
}) => {
  return (
    <div className="space-y-6">
      {/* Top Welcome Banner & AI Insights Header */}
      <div className="p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#929AAB]">
            <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
            <span>NexusOS Kernel v4.2 Active</span>
            <span>•</span>
            <span>Organization: Acme Global HQ</span>
          </div>
          <h2 className="text-xl font-bold text-[#393E46] tracking-tight mt-1">
            Good afternoon, {currentUser.name}
          </h2>
          <p className="text-xs text-[#929AAB] mt-0.5">
            Enterprise systems are operating smoothly. 3 critical milestones on track for Q3 deployment.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenNova}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#393E46] text-white rounded-2xl text-xs font-semibold hover:bg-[#2A2E35] transition-colors shadow-nexus-sm"
          >
            <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
            <span>Ask NOVA AI Insight</span>
          </button>
          <button
            onClick={() => onNavigateModule("reports")}
            className="px-4 py-2.5 bg-[#EEEEEE] text-[#393E46] rounded-2xl text-xs font-semibold hover:bg-[#E5E5E5] transition-colors"
          >
            Executive Report
          </button>
        </div>
      </div>

      {/* KPI Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => (
          <div
            key={idx}
            className="p-5 bg-white border border-[#E5E5E5] rounded-2xl shadow-nexus-sm space-y-3 hover:border-[#929AAB] transition-all"
          >
            <div className="flex items-center justify-between text-xs text-[#929AAB]">
              <span className="font-medium truncate">{kpi.label}</span>
              <span
                className={`flex items-center text-[11px] font-bold px-1.5 py-0.5 rounded ${
                  kpi.isPositive
                    ? "bg-[#16A34A]/10 text-[#16A34A]"
                    : "bg-[#DC2626]/10 text-[#DC2626]"
                }`}
              >
                {kpi.isPositive ? (
                  <ArrowUpRight className="w-3 h-3 mr-0.5" />
                ) : (
                  <ArrowDownRight className="w-3 h-3 mr-0.5" />
                )}
                {kpi.change}
              </span>
            </div>

            <div className="text-2xl font-bold text-[#393E46] tracking-tight">
              {kpi.value}
            </div>

            {/* Sparkline visualization */}
            <div className="flex items-end gap-1 h-8 pt-1">
              {kpi.trendData.map((val, i) => {
                const max = Math.max(...kpi.trendData);
                const heightPercent = Math.round((val / max) * 100);
                return (
                  <div
                    key={i}
                    className="flex-1 bg-[#393E46]/20 rounded-t hover:bg-[#393E46] transition-colors"
                    style={{ height: `${heightPercent}%` }}
                    title={`Val: ${val}`}
                  />
                );
              })}
            </div>

            <div className="text-[10px] text-[#929AAB]">{kpi.timeframe}</div>
          </div>
        ))}
      </div>

      {/* Middle Grid: Revenue & Cashflow Chart + AI Executive Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* SVG Interactive Financial Chart */}
        <div className="lg:col-span-2 p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
            <div>
              <h3 className="text-sm font-bold text-[#393E46]">Q3 ARR & Revenue Growth Curve</h3>
              <p className="text-xs text-[#929AAB]">Monthly recurring revenue vs operating expenses ($ Millions)</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 font-medium text-[#393E46]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#393E46]" /> Revenue
              </span>
              <span className="flex items-center gap-1.5 font-medium text-[#929AAB]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#929AAB]" /> Expenses
              </span>
            </div>
          </div>

          {/* Clean SVG Area Chart */}
          <div className="h-64 w-full relative pt-4">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 500 180">
              <defs>
                <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#393E46" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#393E46" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line x1="0" y1="30" x2="500" y2="30" stroke="#E5E5E5" strokeDasharray="3 3" />
              <line x1="0" y1="80" x2="500" y2="80" stroke="#E5E5E5" strokeDasharray="3 3" />
              <line x1="0" y1="130" x2="500" y2="130" stroke="#E5E5E5" strokeDasharray="3 3" />

              {/* Expenses Line */}
              <path
                d="M 0 140 Q 125 130 250 110 T 500 90"
                fill="none"
                stroke="#929AAB"
                strokeWidth="2"
                strokeDasharray="4 4"
              />

              {/* Revenue Line */}
              <path
                d="M 0 150 Q 100 110 200 90 T 350 40 T 500 20 L 500 180 L 0 180 Z"
                fill="url(#chartGrad)"
              />
              <path
                d="M 0 150 Q 100 110 200 90 T 350 40 T 500 20"
                fill="none"
                stroke="#393E46"
                strokeWidth="3"
              />

              {/* Data points */}
              <circle cx="0" cy="150" r="4" fill="#393E46" />
              <circle cx="125" cy="115" r="4" fill="#393E46" />
              <circle cx="250" cy="80" r="4" fill="#393E46" />
              <circle cx="375" cy="35" r="4" fill="#393E46" />
              <circle cx="500" cy="20" r="5" fill="#16A34A" />
            </svg>

            {/* X-Axis labels */}
            <div className="flex justify-between text-[11px] font-medium text-[#929AAB] pt-2 border-t border-[#E5E5E5]">
              <span>May</span>
              <span>Jun</span>
              <span>Jul</span>
              <span>Aug</span>
              <span>Sep (Proj)</span>
            </div>
          </div>
        </div>

        {/* AI Insight & Meeting Digest */}
        <div className="space-y-4">
          {/* AI Card */}
          <div className="p-5 bg-[#393E46] text-white rounded-3xl shadow-nexus-md space-y-3 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  NOVA AI Executive Digest
                </span>
              </div>
              <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-white/80">
                Live Analysis
              </span>
            </div>

            <p className="text-xs leading-relaxed text-[#EEEEEE]">
              "Pipeline velocity increased by 14% following the Global Financial Corp proposal. Inventory stock for Edge Servers is optimal, but low fiber transceiver stock in Frankfurt requires reorder."
            </p>

            <button
              onClick={onOpenNova}
              className="w-full py-2 bg-white text-[#393E46] rounded-xl text-xs font-bold hover:bg-[#EEEEEE] transition-colors"
            >
              Generate Complete Action Items
            </button>
          </div>

          {/* Upcoming Meetings Card */}
          <div className="p-5 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm space-y-3">
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-2">
              <h4 className="text-xs font-bold text-[#393E46]">Today's Meetings</h4>
              <button
                onClick={() => onNavigateModule("calendar")}
                className="text-[11px] text-[#2563EB] hover:underline"
              >
                View Calendar
              </button>
            </div>

            <div className="space-y-2">
              {meetings.slice(0, 2).map((m) => (
                <div key={m.id} className="p-2.5 bg-[#F7F7F7] rounded-xl border border-[#E5E5E5] text-xs">
                  <div className="font-semibold text-[#393E46] truncate">{m.title}</div>
                  <div className="flex items-center gap-2 text-[10px] text-[#929AAB] mt-1">
                    <Clock className="w-3 h-3" />
                    <span>{m.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Active Projects & Quick Action Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Projects Table */}
        <div className="lg:col-span-2 p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3">
            <div>
              <h3 className="text-sm font-bold text-[#393E46]">Active Core Projects</h3>
              <p className="text-xs text-[#929AAB]">Milestones, budget tracking, and execution status</p>
            </div>
            <button
              onClick={() => onNavigateModule("projects")}
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              All Projects & Kanban →
            </button>
          </div>

          <div className="space-y-3">
            {projects.map((p) => (
              <div
                key={p.id}
                className="p-3 bg-[#F7F7F7] border border-[#E5E5E5] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-bold text-[#393E46]">
                    <span>{p.name}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#EEEEEE] text-[#929AAB]">
                      {p.code}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#929AAB]">
                    Owner: {p.owner.name} • End Date: {p.endDate}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-32 space-y-1">
                    <div className="flex justify-between text-[10px] font-semibold text-[#393E46]">
                      <span>Progress</span>
                      <span>{p.progress}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-[#E5E5E5] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#393E46] rounded-full"
                        style={{ width: `${p.progress}%` }}
                      />
                    </div>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      p.status === "on_track"
                        ? "bg-[#16A34A]/10 text-[#16A34A]"
                        : p.status === "at_risk"
                        ? "bg-[#DC2626]/10 text-[#DC2626]"
                        : "bg-[#2563EB]/10 text-[#2563EB]"
                    }`}
                  >
                    {p.status.replace("_", " ").toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Action Pinned Widgets */}
        <div className="p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm space-y-4">
          <h3 className="text-sm font-bold text-[#393E46] border-b border-[#E5E5E5] pb-3">
            Executive Quick Controls
          </h3>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              onClick={() => onNavigateModule("finance")}
              className="p-3 bg-[#F7F7F7] border border-[#E5E5E5] hover:border-[#393E46] rounded-2xl text-left space-y-1.5 transition-colors group cursor-pointer"
            >
              <FileText className="w-4 h-4 text-[#393E46] group-hover:scale-110 transition-transform" />
              <div className="font-semibold text-[#393E46]">Issue Invoice</div>
              <div className="text-[10px] text-[#929AAB]">Create client invoice</div>
            </button>

            <button
              onClick={() => onNavigateModule("projects")}
              className="p-3 bg-[#F7F7F7] border border-[#E5E5E5] hover:border-[#393E46] rounded-2xl text-left space-y-1.5 transition-colors group cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#393E46] group-hover:scale-110 transition-transform" />
              <div className="font-semibold text-[#393E46]">New Task</div>
              <div className="text-[10px] text-[#929AAB]">Add to sprint backlog</div>
            </button>

            <button
              onClick={() => onNavigateModule("crm")}
              className="p-3 bg-[#F7F7F7] border border-[#E5E5E5] hover:border-[#393E46] rounded-2xl text-left space-y-1.5 transition-colors group cursor-pointer"
            >
              <Users className="w-4 h-4 text-[#393E46] group-hover:scale-110 transition-transform" />
              <div className="font-semibold text-[#393E46]">New Deal</div>
              <div className="text-[10px] text-[#929AAB]">Log CRM pipeline opportunity</div>
            </button>

            <button
              onClick={() => onNavigateModule("admin")}
              className="p-3 bg-[#F7F7F7] border border-[#E5E5E5] hover:border-[#393E46] rounded-2xl text-left space-y-1.5 transition-colors group cursor-pointer"
            >
              <BarChart2 className="w-4 h-4 text-[#393E46] group-hover:scale-110 transition-transform" />
              <div className="font-semibold text-[#393E46]">Infra Health</div>
              <div className="text-[10px] text-[#929AAB]">Inspect cluster metrics</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
