import React, { useState } from "react";
import {
  Palette,
  Type,
  LayoutGrid,
  Box,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Info,
  Copy,
  Download,
  FileCode,
  Sparkles,
} from "lucide-react";

export const DesignSystemModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"colors" | "typography" | "components" | "page_states" | "export">("colors");
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  const colors = [
    { name: "Primary Background", hex: "#F7F7F7", usage: "Main canvas background" },
    { name: "Secondary Background", hex: "#EEEEEE", usage: "Card background & subtle hover states" },
    { name: "Primary Text / Dark Accent", hex: "#393E46", usage: "Headings, body text, primary button fill" },
    { name: "Primary Accent / Border", hex: "#929AAB", usage: "Borders, secondary text, muted icons" },
    { name: "Success Green", hex: "#16A34A", usage: "On track, paid invoices, positive KPIs" },
    { name: "Warning Amber", hex: "#F59E0B", usage: "At risk status, pending approvals" },
    { name: "Danger Red", hex: "#DC2626", usage: "Delayed status, critical alerts, delete actions" },
    { name: "Info Blue", hex: "#2563EB", usage: "Interactive links, selected tabs, info badges" },
  ];

  const handleCopyHex = (hex: string) => {
    navigator.clipboard.writeText(hex);
    setCopiedToken(hex);
    setTimeout(() => setCopiedToken(null), 1500);
  };

  const handleExportTokensJson = () => {
    const tokens = {
      nexusOS: {
        color: colors.reduce((acc, c) => ({ ...acc, [c.name.replaceAll(" ", "")]: c.hex }), {}),
        radii: { card: "16px", control: "12px", pill: "9999px" },
        typography: { fontFamily: "Inter, Geist, sans-serif", headingWeight: 700, bodyWeight: 400 },
      },
    };
    const blob = new Blob([JSON.stringify(tokens, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "nexusos-design-tokens.json";
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Design System Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm">
        <div>
          <div className="text-xs font-semibold text-[#929AAB]">NexusOS Core Design System v4.0</div>
          <div className="text-xl font-bold text-[#393E46]">Enterprise UI Component & Token Library</div>
        </div>

        <button
          onClick={handleExportTokensJson}
          className="px-4 py-2 bg-[#393E46] text-white rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-[#2A2E35] transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4" /> Export Tokens for Figma
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[#E5E5E5] pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab("colors")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === "colors" ? "bg-[#393E46] text-white" : "bg-[#F7F7F7] text-[#393E46]"
          }`}
        >
          Color Tokens
        </button>
        <button
          onClick={() => setActiveTab("typography")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === "typography" ? "bg-[#393E46] text-white" : "bg-[#F7F7F7] text-[#393E46]"
          }`}
        >
          Typography Scale
        </button>
        <button
          onClick={() => setActiveTab("components")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === "components" ? "bg-[#393E46] text-white" : "bg-[#F7F7F7] text-[#393E46]"
          }`}
        >
          UI Components
        </button>
        <button
          onClick={() => setActiveTab("page_states")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === "page_states" ? "bg-[#393E46] text-white" : "bg-[#F7F7F7] text-[#393E46]"
          }`}
        >
          System Page States (404/500)
        </button>
      </div>

      {/* TAB 1: COLOR TOKENS */}
      {activeTab === "colors" && (
        <div className="p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {colors.map((c, i) => (
              <div
                key={i}
                onClick={() => handleCopyHex(c.hex)}
                className="p-4 bg-[#F7F7F7] border border-[#E5E5E5] rounded-2xl space-y-3 cursor-pointer hover:border-[#393E46] transition-all group"
              >
                <div
                  className="w-full h-16 rounded-xl border border-black/10 shadow-inner flex items-end justify-end p-2"
                  style={{ backgroundColor: c.hex }}
                >
                  <span className="text-[10px] font-mono font-bold bg-white/90 text-[#393E46] px-1.5 py-0.5 rounded shadow-xs">
                    {c.hex}
                  </span>
                </div>

                <div>
                  <div className="font-bold text-xs text-[#393E46] flex items-center justify-between">
                    <span>{c.name}</span>
                    {copiedToken === c.hex ? (
                      <span className="text-[10px] text-[#16A34A] font-bold">Copied!</span>
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#929AAB] group-hover:text-[#393E46]" />
                    )}
                  </div>
                  <div className="text-[10px] text-[#929AAB] mt-0.5">{c.usage}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: TYPOGRAPHY SCALE */}
      {activeTab === "typography" && (
        <div className="p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm space-y-6">
          <div className="space-y-4 text-[#393E46]">
            <div className="border-b border-[#E5E5E5] pb-3">
              <span className="text-[10px] font-bold text-[#929AAB] uppercase">Display Heading 1 (32px Bold)</span>
              <h1 className="text-3xl font-bold tracking-tight">NexusOS Kernel Workspace</h1>
            </div>

            <div className="border-b border-[#E5E5E5] pb-3">
              <span className="text-[10px] font-bold text-[#929AAB] uppercase">Section Heading 2 (20px Bold)</span>
              <h2 className="text-xl font-bold tracking-tight">Executive Performance & Milestones</h2>
            </div>

            <div className="border-b border-[#E5E5E5] pb-3">
              <span className="text-[10px] font-bold text-[#929AAB] uppercase">Card Title 3 (14px Semibold)</span>
              <h3 className="text-sm font-semibold">Q3 Financial Revenue Growth Curve</h3>
            </div>

            <div className="border-b border-[#E5E5E5] pb-3">
              <span className="text-[10px] font-bold text-[#929AAB] uppercase">Body Text (12px Regular)</span>
              <p className="text-xs leading-relaxed text-[#393E46]">
                The NexusOS design philosophy emphasizes zero cognitive overhead, generous whitespace, strict high-contrast typography, and zero flashy glassmorphism effects.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: UI COMPONENTS CATALOG */}
      {activeTab === "components" && (
        <div className="p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm space-y-6">
          {/* Buttons */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-[#393E46] uppercase tracking-wider">Button Variations</h4>
            <div className="flex flex-wrap items-center gap-3">
              <button className="px-4 py-2 bg-[#393E46] text-white rounded-xl text-xs font-bold shadow-nexus-sm hover:bg-[#2A2E35]">
                Primary Solid
              </button>
              <button className="px-4 py-2 bg-[#EEEEEE] text-[#393E46] rounded-xl text-xs font-bold hover:bg-[#E5E5E5]">
                Secondary Neutral
              </button>
              <button className="px-4 py-2 bg-transparent border border-[#929AAB] text-[#393E46] rounded-xl text-xs font-bold hover:bg-[#F7F7F7]">
                Outline Border
              </button>
              <button className="px-4 py-2 bg-[#DC2626] text-white rounded-xl text-xs font-bold hover:bg-[#B91C1C]">
                Destructive Action
              </button>
            </div>
          </div>

          {/* Form Controls */}
          <div className="space-y-2 pt-4 border-t border-[#E5E5E5]">
            <h4 className="text-xs font-bold text-[#393E46] uppercase tracking-wider">Input Controls</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Default state..."
                className="p-2.5 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-xs text-[#393E46]"
              />
              <input
                type="text"
                defaultValue="Focused state"
                className="p-2.5 bg-white border-2 border-[#393E46] rounded-xl text-xs text-[#393E46]"
              />
              <input
                type="text"
                defaultValue="Error state"
                className="p-2.5 bg-white border-2 border-[#DC2626] rounded-xl text-xs text-[#DC2626]"
              />
            </div>
          </div>

          {/* Toast Notification Previews */}
          <div className="space-y-2 pt-4 border-t border-[#E5E5E5]">
            <h4 className="text-xs font-bold text-[#393E46] uppercase tracking-wider">Toast Alert Notifications</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-white border border-[#E5E5E5] rounded-2xl shadow-nexus-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                <span className="font-semibold text-[#393E46]">Invoice INV-2026-9041 issued successfully</span>
              </div>
              <div className="p-3 bg-white border border-[#E5E5E5] rounded-2xl shadow-nexus-sm flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#DC2626]" />
                <span className="font-semibold text-[#393E46]">Low transceiver stock detected in Frankfurt</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SYSTEM PAGE STATES (404/500/MAINTENANCE) */}
      {activeTab === "page_states" && (
        <div className="space-y-6">
          {/* 404 Preview */}
          <div className="p-8 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm text-center space-y-3">
            <div className="text-4xl font-mono font-bold text-[#393E46]">404</div>
            <div className="text-sm font-bold text-[#393E46]">Module Resource Not Found</div>
            <p className="text-xs text-[#929AAB] max-w-sm mx-auto">
              The requested NexusOS route does not exist in this workspace kernel or was moved.
            </p>
            <button className="px-4 py-2 bg-[#393E46] text-white rounded-xl text-xs font-bold">
              Return to Executive Dashboard
            </button>
          </div>

          {/* Maintenance Preview */}
          <div className="p-8 bg-[#393E46] text-white rounded-3xl shadow-nexus-md text-center space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 mx-auto flex items-center justify-center text-amber-300">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div className="text-base font-bold">NexusOS Kernel Upgrading to v4.3</div>
            <p className="text-xs text-[#EEEEEE] max-w-sm mx-auto">
              Scheduled kernel security patch in progress. Operations will resume in 3 minutes.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
