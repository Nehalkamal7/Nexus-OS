import React, { useState } from "react";
import {
  Search,
  Sparkles,
  Bell,
  Command,
  ChevronDown,
  Shield,
  Layers,
  HelpCircle,
  Plus,
  CheckCircle2,
  ExternalLink,
  Lock,
  UserCheck,
  Building2,
  ArrowRight,
  Menu,
} from "lucide-react";
import { ModuleType, AuthScreenType, User } from "../../types";

interface HeaderProps {
  currentModule?: ModuleType;
  activeModule?: ModuleType;
  onOpenCommandPalette: () => void;
  onToggleNova?: () => void;
  onOpenNova?: () => void;
  novaOpen?: boolean;
  onOpenAuth?: (screen: AuthScreenType) => void;
  currentUser?: User;
  onOpenMobileSidebar?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentModule,
  activeModule,
  onOpenCommandPalette,
  onToggleNova,
  onOpenNova,
  novaOpen = false,
  onOpenAuth,
  currentUser,
  onOpenMobileSidebar,
}) => {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [authMenuOpen, setAuthMenuOpen] = useState(false);

  const selectedModule = currentModule || activeModule || "dashboard";
  const handleToggleNova = onToggleNova || onOpenNova || (() => {});

  const getModuleTitle = (m: ModuleType) => {
    switch (m) {
      case "dashboard":
        return "Executive Dashboard";
      case "nova":
        return "NOVA AI Assistant & Intelligence Engine";
      case "projects":
        return "Projects, Sprints & Gantt Timeline";
      case "crm":
        return "CRM, Sales Pipeline & Deals";
      case "hr":
        return "HR Personnel & Organization Chart";
      case "finance":
        return "Finance, Invoices & Cash Flow";
      case "inventory":
        return "Inventory & Warehouse Stock";
      case "documents":
        return "Documents, Drive & Versioning";
      case "calendar":
        return "Calendar & Event Scheduler";
      case "chat":
        return "Team Chat & Voice Channels";
      case "reports":
        return "Reports & AI Analytics";
      case "marketplace":
        return "Plugin & Integrations Marketplace";
      case "settings":
        return "Workspace Settings & Governance";
      case "admin":
        return "System Admin & Infra Monitoring";
      case "profile":
        return "User Profile & Security";
      case "design_system":
        return "NexusOS Design System UI Kit";
      default:
        return "Executive Overview";
    }
  };

  const mockNotifications = [
    { id: "n-1", title: "Redis Session Cluster Merged", time: "10 mins ago", type: "success" },
    { id: "n-2", title: "Invoice INV-2026-0891 Paid ($142,500)", time: "1 hour ago", type: "info" },
    { id: "n-3", title: "New Leave Request from Marcus Chen", time: "2 hours ago", type: "warning" },
  ];

  return (
    <header className="h-16 bg-white border-b border-[#E5E5E5] px-3 sm:px-6 flex items-center justify-between sticky top-0 z-20 shadow-nexus-sm shrink-0">
      {/* Left: Mobile Toggle & Module Breadcrumb Title */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        {onOpenMobileSidebar && (
          <button
            onClick={onOpenMobileSidebar}
            className="md:hidden p-1.5 text-[#393E46] hover:bg-[#EEEEEE] rounded-xl cursor-pointer transition-colors shrink-0"
            title="Open Navigation Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <div className="w-2.5 h-2.5 rounded-full bg-[#16A34A] shrink-0" title="System Kernel Operational" />
        <div className="min-w-0">
          <div className="text-[10px] sm:text-xs font-semibold text-[#929AAB] uppercase tracking-wider flex items-center gap-1">
            <span>NexusOS</span>
            <span>/</span>
            <span className="text-[#393E46] truncate">{selectedModule}</span>
          </div>
          <h1 className="text-xs sm:text-base font-bold text-[#393E46] tracking-tight truncate">
            {getModuleTitle(selectedModule)}
          </h1>
        </div>
      </div>

      {/* Right Controls & Search */}
      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        {/* Command Palette Trigger */}
        <button
          onClick={onOpenCommandPalette}
          className="flex items-center gap-2 sm:gap-3 px-2 sm:px-3 py-1.5 bg-[#F7F7F7] hover:bg-[#EEEEEE] border border-[#E5E5E5] rounded-xl text-xs text-[#929AAB] hover:text-[#393E46] transition-all cursor-pointer shadow-nexus-sm"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="font-medium hidden lg:inline">Search entities, commands...</span>
          <div className="flex items-center gap-0.5 px-1.5 py-0.5 bg-white border border-[#E5E5E5] rounded text-[10px] font-mono font-semibold text-[#393E46]">
            <Command className="w-2.5 h-2.5 inline" /> K
          </div>
        </button>

        {/* Auth / Onboarding Flows Quick Switcher */}
        <div className="relative">
          <button
            onClick={() => setAuthMenuOpen(!authMenuOpen)}
            className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 bg-[#F7F7F7] hover:bg-[#EEEEEE] border border-[#E5E5E5] rounded-xl text-xs font-medium text-[#393E46] transition-colors"
          >
            <Shield className="w-3.5 h-3.5 text-[#2563EB]" />
            <span className="hidden sm:inline">Auth Flows</span>
            <ChevronDown className="w-3 h-3 text-[#929AAB]" />
          </button>

          {authMenuOpen && (
            <div className="absolute right-0 top-11 w-52 bg-white border border-[#E5E5E5] rounded-xl shadow-nexus-md z-50 p-1.5 space-y-0.5">
              <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#929AAB]">
                Preview Auth & Setup
              </div>
              <button
                onClick={() => { setAuthMenuOpen(false); if (onOpenAuth) onOpenAuth("login"); }}
                className="w-full flex items-center justify-between p-2 rounded-lg text-xs text-[#393E46] hover:bg-[#F7F7F7]"
              >
                <span>Login Screen</span>
                <Lock className="w-3 h-3 text-[#929AAB]" />
              </button>
              <button
                onClick={() => { setAuthMenuOpen(false); if (onOpenAuth) onOpenAuth("register"); }}
                className="w-full flex items-center justify-between p-2 rounded-lg text-xs text-[#393E46] hover:bg-[#F7F7F7]"
              >
                <span>Register Screen</span>
                <Plus className="w-3 h-3 text-[#929AAB]" />
              </button>
              <button
                onClick={() => { setAuthMenuOpen(false); if (onOpenAuth) onOpenAuth("two_factor"); }}
                className="w-full flex items-center justify-between p-2 rounded-lg text-xs text-[#393E46] hover:bg-[#F7F7F7]"
              >
                <span>Two-Factor Auth (2FA)</span>
                <Shield className="w-3 h-3 text-[#929AAB]" />
              </button>
              <button
                onClick={() => { setAuthMenuOpen(false); if (onOpenAuth) onOpenAuth("org_invitation"); }}
                className="w-full flex items-center justify-between p-2 rounded-lg text-xs text-[#393E46] hover:bg-[#F7F7F7]"
              >
                <span>Org Invitation</span>
                <Building2 className="w-3 h-3 text-[#929AAB]" />
              </button>
              <button
                onClick={() => { setAuthMenuOpen(false); if (onOpenAuth) onOpenAuth("onboarding"); }}
                className="w-full flex items-center justify-between p-2 rounded-lg text-xs text-[#2563EB] font-semibold hover:bg-[#2563EB]/10"
              >
                <span>5-Step Onboarding Wizard</span>
                <ArrowRight className="w-3 h-3 text-[#2563EB]" />
              </button>
            </div>
          )}
        </div>

        {/* Notifications Modal */}
        <div className="relative">
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="p-2 rounded-xl text-[#393E46] hover:bg-[#F7F7F7] border border-transparent hover:border-[#E5E5E5] relative transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4 text-[#393E46]" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#2563EB]" />
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 top-11 w-72 sm:w-80 bg-white border border-[#E5E5E5] rounded-2xl shadow-nexus-lg z-50 p-3 space-y-2">
              <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-2">
                <span className="text-xs font-bold text-[#393E46]">Real-Time Activity Alerts</span>
                <span className="text-[10px] text-[#2563EB] cursor-pointer hover:underline">Mark all read</span>
              </div>
              <div className="space-y-1.5 max-h-64 overflow-y-auto">
                {mockNotifications.map((n) => (
                  <div key={n.id} className="p-2 rounded-xl bg-[#F7F7F7] border border-[#E5E5E5] text-xs">
                    <div className="font-semibold text-[#393E46]">{n.title}</div>
                    <div className="text-[10px] text-[#929AAB] mt-0.5">{n.time}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* NOVA AI Assistant Drawer Button */}
        <button
          onClick={handleToggleNova}
          className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            novaOpen
              ? "bg-[#393E46] text-white shadow-nexus-md"
              : "bg-[#393E46] text-white hover:bg-[#2A2E35] shadow-nexus-sm"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
          <span className="hidden xs:inline">NOVA AI</span>
        </button>
      </div>
    </header>
  );
};

