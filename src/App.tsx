import React, { useState, useEffect } from "react";
import { ModuleType, Workspace, AuthScreenType } from "./types";
import {
  currentUser,
  mockWorkspaces,
  mockKpis,
  mockProjects,
  mockTasks,
  mockDeals,
  mockEmployees,
  mockLeaveRequests,
  mockInvoices,
  mockInventory,
  mockDocs,
  mockCalendarEvents,
  mockChatChannels,
  mockChatMessages,
  mockPlugins,
  mockSystemMetrics,
} from "./data/mockData";

import { Sidebar } from "./components/layout/Sidebar";
import { Header } from "./components/layout/Header";
import { CommandPalette } from "./components/layout/CommandPalette";
import { NovaDrawer } from "./components/nova/NovaDrawer";
import { AuthOverlay } from "./components/auth/AuthOverlay";

import { ExecutiveDashboard } from "./components/modules/ExecutiveDashboard";
import { ProjectsModule } from "./components/modules/ProjectsModule";
import { CrmModule } from "./components/modules/CrmModule";
import { HrModule } from "./components/modules/HrModule";
import { FinanceModule } from "./components/modules/FinanceModule";
import { InventoryModule } from "./components/modules/InventoryModule";
import { DocumentsModule } from "./components/modules/DocumentsModule";
import { CalendarModule } from "./components/modules/CalendarModule";
import { ChatModule } from "./components/modules/ChatModule";
import { ReportsModule } from "./components/modules/ReportsModule";
import { MarketplaceModule } from "./components/modules/MarketplaceModule";
import { SettingsModule } from "./components/modules/SettingsModule";
import { AdminModule } from "./components/modules/AdminModule";
import { UserProfileModule } from "./components/modules/UserProfileModule";
import { DesignSystemModule } from "./components/modules/DesignSystemModule";
import { NovaModule } from "./components/modules/NovaModule";

export default function App() {
  const [activeModule, setActiveModule] = useState<ModuleType>("dashboard");
  const [activeWorkspace, setActiveWorkspace] = useState<Workspace>(mockWorkspaces[0]);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isNovaOpen, setIsNovaOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [authScreen, setAuthScreen] = useState<AuthScreenType | null>(null);

  const handleOpenAuth = (screen: AuthScreenType) => {
    setAuthScreen(screen);
  };

  const handleCloseAuth = () => {
    setAuthScreen(null);
  };

  // Keyboard shortcut listener (Cmd+K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="h-screen w-full bg-[#F7F7F7] text-[#393E46] font-sans antialiased flex flex-col md:flex-row overflow-hidden selection:bg-[#393E46] selection:text-white">
      {/* Sidebar Navigation */}
      <Sidebar
        activeModule={activeModule}
        onSelectModule={(mod) => {
          setActiveModule(mod);
          setIsMobileSidebarOpen(false);
        }}
        workspaces={mockWorkspaces}
        activeWorkspace={activeWorkspace}
        onSelectWorkspace={setActiveWorkspace}
        currentUser={currentUser}
        collapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onOpenAuth={handleOpenAuth}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-y-auto">
        {/* Header */}
        <Header
          activeModule={activeModule}
          currentUser={currentUser}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          onOpenNova={() => setIsNovaOpen(true)}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onOpenAuth={handleOpenAuth}
          novaOpen={isNovaOpen}
        />

        {/* Dynamic View Canvas */}
        <main className="flex-1 p-3 sm:p-6 md:p-8 max-w-7xl w-full mx-auto space-y-6 pb-16">
          {activeModule === "dashboard" && (
            <ExecutiveDashboard
              kpis={mockKpis}
              projects={mockProjects}
              meetings={mockCalendarEvents}
              currentUser={currentUser}
              onNavigateModule={setActiveModule}
              onOpenNova={() => setIsNovaOpen(true)}
            />
          )}

          {activeModule === "nova" && (
            <NovaModule
              currentUser={currentUser}
              onOpenDrawer={() => setIsNovaOpen(true)}
            />
          )}

          {activeModule === "projects" && (
            <ProjectsModule
              projects={mockProjects}
              tasks={mockTasks}
              teamUsers={mockEmployees.map((e) => ({
                id: e.id,
                name: e.name,
                email: e.email,
                avatar: e.avatar,
                role: e.role,
                department: e.department,
                status: "active" as const,
              }))}
            />
          )}

          {activeModule === "crm" && <CrmModule deals={mockDeals} />}

          {activeModule === "hr" && (
            <HrModule employees={mockEmployees} leaveRequests={mockLeaveRequests} />
          )}

          {activeModule === "finance" && <FinanceModule invoices={mockInvoices} />}

          {activeModule === "inventory" && <InventoryModule inventory={mockInventory} />}

          {activeModule === "documents" && <DocumentsModule docs={mockDocs} />}

          {activeModule === "calendar" && <CalendarModule events={mockCalendarEvents} />}

          {activeModule === "chat" && (
            <ChatModule
              channels={mockChatChannels}
              messages={mockChatMessages}
              currentUser={currentUser}
            />
          )}

          {activeModule === "reports" && <ReportsModule />}

          {activeModule === "marketplace" && <MarketplaceModule plugins={mockPlugins} />}

          {activeModule === "settings" && <SettingsModule />}

          {activeModule === "admin" && <AdminModule metrics={mockSystemMetrics} />}

          {activeModule === "profile" && <UserProfileModule currentUser={currentUser} />}

          {activeModule === "design_system" && <DesignSystemModule />}
        </main>
      </div>

      {/* Drawers & Modals */}
      <NovaDrawer
        isOpen={isNovaOpen}
        onClose={() => setIsNovaOpen(false)}
        activeModule={activeModule}
        currentUser={currentUser}
      />

      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onSelectModule={(mod) => {
          setActiveModule(mod);
          setIsCommandPaletteOpen(false);
        }}
      />

      {authScreen && (
        <AuthOverlay
          screen={authScreen}
          onClose={handleCloseAuth}
          onSelectScreen={setAuthScreen}
        />
      )}
    </div>
  );
}
