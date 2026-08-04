import React, { useState } from "react";
import { Building2, Star, Download, CheckCircle2, Plus, Search } from "lucide-react";
import { PluginItem } from "../../types";

interface MarketplaceProps {
  plugins: PluginItem[];
}

export const MarketplaceModule: React.FC<MarketplaceProps> = ({ plugins: initialPlugins }) => {
  const [plugins, setPlugins] = useState<PluginItem[]>(initialPlugins);

  const toggleInstall = (id: string) => {
    setPlugins(
      plugins.map((p) => (p.id === id ? { ...p, installed: !p.installed } : p))
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm">
        <div>
          <div className="text-xs font-semibold text-[#929AAB]">Plugin Marketplace & Extensions</div>
          <div className="text-xl font-bold text-[#393E46]">Ecosystem Integrations</div>
        </div>
        <button
          onClick={() => alert("Publish Plugin Developer Console")}
          className="px-4 py-2 bg-[#393E46] text-white rounded-xl text-xs font-bold"
        >
          Publish Plugin
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {plugins.map((plug) => (
          <div
            key={plug.id}
            className="p-5 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm space-y-3 hover:border-[#393E46] transition-colors"
          >
            <div className="flex justify-between items-start">
              <div>
                <div className="font-bold text-sm text-[#393E46]">{plug.name}</div>
                <div className="text-[11px] text-[#929AAB]">by {plug.developer} • {plug.category}</div>
              </div>
              <span className="flex items-center gap-1 text-xs font-bold text-amber-500">
                <Star className="w-3.5 h-3.5 fill-amber-400" /> {plug.rating}
              </span>
            </div>

            <p className="text-xs text-[#393E46] leading-relaxed">{plug.description}</p>

            <div className="flex justify-between items-center border-t border-[#E5E5E5] pt-3 text-xs">
              <span className="text-[#929AAB]">{plug.downloads} installs</span>
              <button
                onClick={() => toggleInstall(plug.id)}
                className={`px-3 py-1.5 rounded-xl font-bold text-xs ${
                  plug.installed
                    ? "bg-[#16A34A]/10 text-[#16A34A]"
                    : "bg-[#393E46] text-white hover:bg-[#2A2E35]"
                }`}
              >
                {plug.installed ? "Installed ✓" : "Install Plugin"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
