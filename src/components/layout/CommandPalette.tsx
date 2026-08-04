import React, { useState, useEffect } from "react";
import {
  Search,
  Command,
  ArrowRight,
  Kanban,
  Users,
  Receipt,
  Sparkles,
  FileText,
  UserCheck,
  Package,
  Settings,
  X,
} from "lucide-react";
import { ModuleType } from "../../types";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectModule?: (module: ModuleType) => void;
  onNavigate?: (module: ModuleType) => void;
  onExecuteAction?: (actionName: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onSelectModule,
  onNavigate,
  onExecuteAction,
}) => {
  const [query, setQuery] = useState("");

  const handleSelectModule = (mod: ModuleType) => {
    if (onSelectModule) onSelectModule(mod);
    if (onNavigate) onNavigate(mod);
    onClose();
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          setQuery("");
        }
      }
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const items = [
    { type: "module", id: "dashboard", name: "Go to Executive Dashboard", category: "Core Navigation", icon: Command },
    { type: "module", id: "nova", name: "Open NOVA AI Assistant", category: "AI & Intelligence", icon: Sparkles },
    { type: "module", id: "projects", name: "Go to Projects & Sprints Kanban", category: "Core Navigation", icon: Kanban },
    { type: "module", id: "crm", name: "Go to CRM & Sales Pipeline", category: "Core Navigation", icon: Users },
    { type: "module", id: "hr", name: "Go to HR Personnel & Org Chart", category: "Core Navigation", icon: UserCheck },
    { type: "module", id: "finance", name: "Go to Finance & Invoice Manager", category: "Core Navigation", icon: Receipt },
    { type: "module", id: "inventory", name: "Go to Inventory & Warehouses", category: "Core Navigation", icon: Package },
    { type: "module", id: "design_system", name: "Inspect Design System UI Kit", category: "Design System", icon: Settings },
    { type: "action", id: "create_task", name: "Quick Action: Create New Task", category: "Quick Actions", icon: FileText },
    { type: "action", id: "generate_invoice", name: "Quick Action: Generate Client Invoice", category: "Quick Actions", icon: Receipt },
    { type: "action", id: "ai_summary", name: "Quick Action: Run NOVA Executive AI Summary", category: "AI & Intelligence", icon: Sparkles },
  ];

  const filteredItems = items.filter((item) =>
    item.name.toLowerCase().includes(query.toLowerCase()) ||
    item.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-[#393E46]/40 backdrop-blur-xs flex items-start justify-center pt-20 p-4">
      <div className="w-full max-w-xl bg-white border border-[#E5E5E5] rounded-2xl shadow-nexus-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Search Input Bar */}
        <div className="p-4 border-b border-[#E5E5E5] flex items-center gap-3 bg-[#F7F7F7]">
          <Search className="w-5 h-5 text-[#929AAB]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command, jump to a module, or ask NOVA AI..."
            autoFocus
            className="w-full bg-transparent border-none text-sm font-medium text-[#393E46] focus:outline-none placeholder:text-[#929AAB]"
          />
          <button
            onClick={onClose}
            className="p-1 text-[#929AAB] hover:text-[#393E46] rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Command Items List */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filteredItems.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#929AAB]">
              No matching commands or entities found for "{query}".
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={idx}
                  onClick={() => {
                    if (item.type === "module") {
                      handleSelectModule(item.id as ModuleType);
                    } else {
                      if (onExecuteAction) onExecuteAction(item.name);
                      onClose();
                    }
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-[#F7F7F7] text-left transition-colors group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#EEEEEE] group-hover:bg-[#393E46] group-hover:text-white text-[#393E46] flex items-center justify-center transition-colors">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-[#393E46]">
                        {item.name}
                      </div>
                      <div className="text-[10px] text-[#929AAB]">
                        {item.category}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#929AAB] group-hover:text-[#393E46] transition-colors" />
                </button>
              );
            })
          )}
        </div>

        {/* Footer Hint */}
        <div className="p-2.5 bg-[#EEEEEE] border-t border-[#E5E5E5] flex items-center justify-between text-[11px] text-[#929AAB]">
          <span>Tip: Use <kbd className="px-1 py-0.5 bg-white rounded border border-[#E5E5E5] text-[10px] font-mono">Cmd+K</kbd> anywhere to open search</span>
          <span>Press <kbd className="px-1 py-0.5 bg-white rounded border border-[#E5E5E5] text-[10px] font-mono">Esc</kbd> to exit</span>
        </div>
      </div>
    </div>
  );
};
