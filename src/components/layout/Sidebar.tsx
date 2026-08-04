import React, { useState } from "react";
import {
  LayoutDashboard,
  Sparkles,
  Kanban,
  Users,
  UserCheck,
  Receipt,
  Package,
  FolderKanban,
  Calendar as CalendarIcon,
  MessageSquare,
  BarChart3,
  Building2,
  Settings,
  Server,
  Palette,
  User as UserIcon,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Shield,
  Briefcase,
  Layers,
  X,
} from "lucide-react";
import { ModuleType, Workspace, User } from "../../types";

interface SidebarProps {
  currentModule?: ModuleType;
  activeModule?: ModuleType;
  onSelectModule: (module: ModuleType) => void;
  workspaces?: Workspace[];
  activeWorkspace?: Workspace;
  onSelectWorkspace?: (ws: Workspace) => void;
  currentUser?: User;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onOpenAuth?: (type: any) => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentModule,
  activeModule,
  onSelectModule,
  workspaces = [],
  activeWorkspace,
  onSelectWorkspace,
  currentUser,
  collapsed,
  onToggleCollapse,
  onOpenAuth,
  isMobileOpen = false,
  onCloseMobile,
}) => {
  const [workspaceDropdownOpen, setWorkspaceDropdownOpen] = useState(false);

  const selectedModule = currentModule || activeModule || "dashboard";
  const currentWs: Workspace = activeWorkspace || workspaces[0] || {
    id: "ws-1",
    name: "Acme Global HQ",
    logo: "AG",
    role: "Owner & Org Admin",
    membersCount: 248,
    plan: "Enterprise",
  };
  const user: User = currentUser || {
    id: "u-101",
    name: "Alexander Vance",
    email: "a.vance@acmeglobal.com",
    role: "Executive VP & COO",
    avatar: "AV",
    department: "Executive Leadership",
    status: "active",
  };

  const handleModuleClick = (mod: ModuleType) => {
    onSelectModule(mod);
    if (onCloseMobile) onCloseMobile();
  };

  const mainNavigation = [
    { id: "dashboard" as ModuleType, label: "Dashboard", icon: LayoutDashboard },
    { id: "nova" as ModuleType, label: "NOVA AI Assistant", icon: Sparkles, badge: "AI" },
    { id: "projects" as ModuleType, label: "Projects & Sprints", icon: Kanban, badge: "4" },
    { id: "crm" as ModuleType, label: "CRM & Deals", icon: Users },
    { id: "hr" as ModuleType, label: "HR & Personnel", icon: UserCheck },
    { id: "finance" as ModuleType, label: "Finance & Invoices", icon: Receipt },
    { id: "inventory" as ModuleType, label: "Inventory & Stock", icon: Package },
  ];

  const workspaceNavigation = [
    { id: "documents" as ModuleType, label: "Documents & Drive", icon: FolderKanban },
    { id: "calendar" as ModuleType, label: "Calendar & Events", icon: CalendarIcon },
    { id: "chat" as ModuleType, label: "Team Chat & Channels", icon: MessageSquare, badge: "3" },
    { id: "reports" as ModuleType, label: "Reports & Analytics", icon: BarChart3 },
    { id: "marketplace" as ModuleType, label: "Plugin Marketplace", icon: Building2 },
  ];

  const adminNavigation = [
    { id: "settings" as ModuleType, label: "Settings & Workspace", icon: Settings },
    { id: "admin" as ModuleType, label: "Infra & Monitoring", icon: Server },
    { id: "design_system" as ModuleType, label: "Design System UI Kit", icon: Palette, badge: "Spec" },
    { id: "profile" as ModuleType, label: "My Profile", icon: UserIcon },
  ];

  const renderSidebarContent = (isMobile: boolean = false) => (
    <>
      {/* Brand Header & Workspace Selector */}
      <div className="p-3 border-b border-[#E5E5E5] relative">
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => setWorkspaceDropdownOpen(!workspaceDropdownOpen)}
            className={`flex items-center gap-2 w-full p-2 rounded-xl text-left transition-colors hover:bg-[#EEEEEE] ${
              collapsed && !isMobile ? "justify-center" : ""
            }`}
          >
            <div className="w-8 h-8 rounded-lg bg-[#393E46] text-white flex items-center justify-center text-xs font-bold shrink-0">
              {currentWs.logo}
            </div>
            {(!collapsed || isMobile) && (
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#393E46] truncate">
                    {currentWs.name}
                  </span>
                  <ChevronDown className="w-4 h-4 text-[#929AAB] shrink-0" />
                </div>
                <span className="text-xs text-[#929AAB] block truncate">
                  {currentWs.role}
                </span>
              </div>
            )}
          </button>

          {isMobile && onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="p-2 text-[#929AAB] hover:text-[#393E46] rounded-xl hover:bg-[#EEEEEE]"
              title="Close Menu"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Workspace Switcher Dropdown */}
        {workspaceDropdownOpen && (!collapsed || isMobile) && (
          <div className="absolute top-14 left-3 right-3 bg-white border border-[#E5E5E5] rounded-xl shadow-nexus-md z-50 p-2 space-y-1">
            <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#929AAB]">
              Switch Workspace
            </div>
            {workspaces.map((ws) => (
              <button
                key={ws.id}
                onClick={() => {
                  if (onSelectWorkspace) onSelectWorkspace(ws);
                  setWorkspaceDropdownOpen(false);
                }}
                className={`w-full flex items-center justify-between p-2 rounded-lg text-xs transition-colors ${
                  ws.id === currentWs.id
                    ? "bg-[#EEEEEE] font-semibold text-[#393E46]"
                    : "hover:bg-[#F7F7F7] text-[#393E46]"
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-[#393E46] text-white flex items-center justify-center text-[10px] font-bold">
                    {ws.logo}
                  </div>
                  <span className="truncate">{ws.name}</span>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#EEEEEE] text-[#393E46]">
                  {ws.plan}
                </span>
              </button>
            ))}
            <div className="pt-1 border-t border-[#E5E5E5] mt-1">
              <button
                onClick={() => {
                  setWorkspaceDropdownOpen(false);
                  if (onOpenAuth) onOpenAuth("onboarding");
                }}
                className="w-full flex items-center gap-2 p-2 rounded-lg text-xs text-[#2563EB] hover:bg-[#F7F7F7] font-medium"
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>+ Create New Workspace</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto p-2 space-y-4">
        {/* Core Suite */}
        <div>
          {(!collapsed || isMobile) && (
            <div className="px-2 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#929AAB]">
              Core Operating Suite
            </div>
          )}
          <div className="space-y-0.5">
            {mainNavigation.map((item) => {
              const Icon = item.icon;
              const isActive = selectedModule === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleModuleClick(item.id)}
                  title={collapsed && !isMobile ? item.label : undefined}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? "bg-[#393E46] text-white shadow-nexus-sm"
                      : "text-[#393E46] hover:bg-[#EEEEEE]"
                  } ${collapsed && !isMobile ? "justify-center px-0" : ""}`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : "text-[#929AAB]"}`} />
                  {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                  {(!collapsed || isMobile) && item.badge && (
                    <span
                      className={`ml-auto text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                        item.badge === "AI"
                          ? "bg-[#2563EB]/10 text-[#2563EB]"
                          : isActive
                          ? "bg-white/20 text-white"
                          : "bg-[#EEEEEE] text-[#393E46]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Workspace Tools */}
        <div>
          {(!collapsed || isMobile) && (
            <div className="px-2 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#929AAB]">
              Workspace Applications
            </div>
          )}
          <div className="space-y-0.5">
            {workspaceNavigation.map((item) => {
              const Icon = item.icon;
              const isActive = selectedModule === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleModuleClick(item.id)}
                  title={collapsed && !isMobile ? item.label : undefined}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? "bg-[#393E46] text-white shadow-nexus-sm"
                      : "text-[#393E46] hover:bg-[#EEEEEE]"
                  } ${collapsed && !isMobile ? "justify-center px-0" : ""}`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : "text-[#929AAB]"}`} />
                  {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                  {(!collapsed || isMobile) && item.badge && (
                    <span className="ml-auto text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-[#EEEEEE] text-[#393E46]">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Admin & System */}
        <div>
          {(!collapsed || isMobile) && (
            <div className="px-2 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#929AAB]">
              Administration & System
            </div>
          )}
          <div className="space-y-0.5">
            {adminNavigation.map((item) => {
              const Icon = item.icon;
              const isActive = selectedModule === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleModuleClick(item.id)}
                  title={collapsed && !isMobile ? item.label : undefined}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? "bg-[#393E46] text-white shadow-nexus-sm"
                      : "text-[#393E46] hover:bg-[#EEEEEE]"
                  } ${collapsed && !isMobile ? "justify-center px-0" : ""}`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : "text-[#929AAB]"}`} />
                  {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                  {(!collapsed || isMobile) && item.badge && (
                    <span className="ml-auto text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-[#393E46]/10 text-[#393E46]">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer User Card & Collapse Toggle */}
      <div className="p-2 border-t border-[#E5E5E5] space-y-1">
        <div
          onClick={() => handleModuleClick("profile")}
          className={`flex items-center gap-2.5 p-2 rounded-xl hover:bg-[#EEEEEE] cursor-pointer transition-colors ${
            collapsed && !isMobile ? "justify-center" : ""
          }`}
        >
          <div className="w-8 h-8 rounded-xl bg-[#393E46] text-white flex items-center justify-center text-xs font-semibold shrink-0 relative">
            {user.avatar}
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#16A34A] border-2 border-[#F7F7F7]" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-[#393E46] truncate">
                {user.name}
              </div>
              <div className="text-[10px] text-[#929AAB] truncate">
                {user.role}
              </div>
            </div>
          )}
        </div>

        {!isMobile && (
          <button
            onClick={onToggleCollapse}
            className="w-full flex items-center justify-center p-2 rounded-xl text-[#929AAB] hover:text-[#393E46] hover:bg-[#EEEEEE] transition-colors"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Sidebar (Sticky, non-overlapping flow) */}
      <aside
        className={`hidden md:flex flex-col sticky top-0 h-screen shrink-0 z-30 bg-[#F7F7F7] border-r border-[#E5E5E5] transition-all duration-300 ease-in-out ${
          collapsed ? "w-16" : "w-64"
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Sidebar Overlay & Drawer */}
      {isMobileOpen && (
        <div className="md:hidden">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity"
          />
          <aside className="fixed top-0 left-0 bottom-0 z-50 w-64 bg-[#F7F7F7] border-r border-[#E5E5E5] flex flex-col shadow-2xl transition-transform duration-300">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};

