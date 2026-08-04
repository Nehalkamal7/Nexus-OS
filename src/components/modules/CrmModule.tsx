import React, { useState } from "react";
import {
  Users,
  DollarSign,
  Briefcase,
  TrendingUp,
  Plus,
  Mail,
  Phone,
  Building,
  FileText,
  X,
  CheckCircle2,
  Calendar,
} from "lucide-react";
import { CrmDeal, DealStage } from "../../types";

interface CrmModuleProps {
  deals: CrmDeal[];
}

export const CrmModule: React.FC<CrmModuleProps> = ({ deals: initialDeals }) => {
  const [deals, setDeals] = useState<CrmDeal[]>(initialDeals);
  const [activeTab, setActiveTab] = useState<"pipeline" | "contacts" | "quotation">("pipeline");
  const [isNewDealOpen, setIsNewDealOpen] = useState(false);
  const [quoteDeal, setQuoteDeal] = useState<CrmDeal | null>(null);

  // New Deal Form State
  const [title, setTitle] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [value, setValue] = useState(250000);
  const [stage, setStage] = useState<DealStage>("lead");

  const stages: { id: DealStage; label: string }[] = [
    { id: "lead", label: "Leads & Prospects" },
    { id: "contacted", label: "Contacted" },
    { id: "proposal", label: "Proposal Sent" },
    { id: "negotiation", label: "In Negotiation" },
    { id: "closed_won", label: "Closed Won" },
  ];

  const handleCreateDeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newDeal: CrmDeal = {
      id: `deal-${Date.now()}`,
      title,
      companyName: companyName || "Prospective Client",
      contactName: contactName || "Decision Maker",
      email: email || "contact@client.com",
      value: Number(value),
      stage,
      probability: stage === "closed_won" ? 100 : 50,
      expectedClose: "2026-09-30",
      owner: "Alexander Vance",
    };

    setDeals([newDeal, ...deals]);
    setTitle("");
    setCompanyName("");
    setIsNewDealOpen(false);
  };

  const totalPipelineValue = deals.reduce((acc, d) => acc + d.value, 0);

  return (
    <div className="space-y-6">
      {/* CRM Header Stats & Actions */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm">
        <div>
          <div className="text-xs font-semibold text-[#929AAB]">Sales Operations & CRM</div>
          <div className="text-2xl font-bold text-[#393E46] tracking-tight">
            ${totalPipelineValue.toLocaleString()} Pipeline Total
          </div>
          <div className="text-xs text-[#929AAB] mt-0.5">
            {deals.length} active enterprise opportunities across 5 stages
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab("pipeline")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
              activeTab === "pipeline" ? "bg-[#393E46] text-white" : "bg-[#F7F7F7] text-[#393E46]"
            }`}
          >
            Pipeline Board
          </button>
          <button
            onClick={() => setActiveTab("contacts")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
              activeTab === "contacts" ? "bg-[#393E46] text-white" : "bg-[#F7F7F7] text-[#393E46]"
            }`}
          >
            Companies & Contacts
          </button>

          <button
            onClick={() => setIsNewDealOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#16A34A] text-white rounded-xl text-xs font-bold hover:bg-[#15803D] transition-colors shadow-nexus-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Deal</span>
          </button>
        </div>
      </div>

      {/* TAB 1: PIPELINE STAGES BOARD */}
      {activeTab === "pipeline" && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 overflow-x-auto pb-4">
          {stages.map((stg) => {
            const stageDeals = deals.filter((d) => d.stage === stg.id);
            const stageTotal = stageDeals.reduce((a, b) => a + b.value, 0);

            return (
              <div
                key={stg.id}
                className="bg-[#F7F7F7] border border-[#E5E5E5] rounded-3xl p-3 flex flex-col min-h-[480px]"
              >
                <div className="pb-2 border-b border-[#E5E5E5] mb-2 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#393E46]">{stg.label}</span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white border border-[#E5E5E5]">
                      {stageDeals.length}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono font-bold text-[#929AAB]">
                    ${stageTotal.toLocaleString()}
                  </div>
                </div>

                <div className="space-y-3 flex-1 overflow-y-auto">
                  {stageDeals.map((deal) => (
                    <div
                      key={deal.id}
                      className="p-3.5 bg-white border border-[#E5E5E5] rounded-2xl shadow-nexus-sm hover:border-[#393E46] transition-all space-y-2.5"
                    >
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-bold text-[#393E46] truncate">{deal.companyName}</span>
                        <span className="font-bold text-[#16A34A]">{deal.probability}% Win</span>
                      </div>

                      <h4 className="text-xs font-bold text-[#393E46] leading-snug">
                        {deal.title}
                      </h4>

                      <div className="text-base font-bold text-[#393E46]">
                        ${deal.value.toLocaleString()}
                      </div>

                      <div className="text-[10px] text-[#929AAB] space-y-0.5 border-t border-[#E5E5E5] pt-2">
                        <div>Contact: {deal.contactName}</div>
                        <div>Close: {deal.expectedClose}</div>
                      </div>

                      <button
                        onClick={() => {
                          setQuoteDeal(deal);
                          setActiveTab("quotation");
                        }}
                        className="w-full py-1.5 bg-[#F7F7F7] hover:bg-[#EEEEEE] text-[#393E46] rounded-xl text-[10px] font-bold border border-[#E5E5E5] flex items-center justify-center gap-1 transition-colors"
                      >
                        <FileText className="w-3 h-3 text-[#393E46]" />
                        <span>Generate Quotation</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: COMPANIES & CONTACTS */}
      {activeTab === "contacts" && (
        <div className="p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm space-y-4">
          <h3 className="text-sm font-bold text-[#393E46]">Enterprise Client Roster</h3>
          <div className="space-y-2">
            {deals.map((d) => (
              <div key={d.id} className="p-4 bg-[#F7F7F7] border border-[#E5E5E5] rounded-2xl flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-[#393E46]">{d.companyName}</div>
                  <div className="text-[10px] text-[#929AAB]">Primary Executive Contact: {d.contactName} ({d.email})</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-[#393E46]">${d.value.toLocaleString()}</div>
                  <div className="text-[10px] text-[#16A34A] uppercase font-bold">{d.stage}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: QUOTATION GENERATOR */}
      {activeTab === "quotation" && quoteDeal && (
        <div className="p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm space-y-4 max-w-2xl mx-auto">
          <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3">
            <div>
              <h3 className="text-sm font-bold text-[#393E46]">Quotation & Statement of Work</h3>
              <p className="text-xs text-[#929AAB]">Prepared for {quoteDeal.companyName}</p>
            </div>
            <button
              onClick={() => setActiveTab("pipeline")}
              className="text-xs font-bold text-[#2563EB]"
            >
              Back to Pipeline
            </button>
          </div>

          <div className="p-6 border border-[#E5E5E5] rounded-2xl bg-[#F7F7F7] space-y-4 text-xs">
            <div className="flex justify-between border-b border-[#E5E5E5] pb-3">
              <div>
                <div className="font-bold text-[#393E46]">NexusOS Core Enterprise License</div>
                <div className="text-[#929AAB]">Quote Ref: QTE-2026-{quoteDeal.id}</div>
              </div>
              <div className="text-right font-bold text-[#393E46]">
                ${quoteDeal.value.toLocaleString()} USD
              </div>
            </div>

            <p className="text-[#393E46] leading-relaxed">
              This quotation covers the implementation of NexusOS Intelligent Business Operating System for {quoteDeal.companyName}, including high-availability server cluster provisioning, dedicated SAML 2.0 SSO, and NOVA AI custom assistant fine-tuning.
            </p>

            <div className="pt-2 flex justify-end gap-2">
              <button
                onClick={() => alert("Quote Sent via Email!")}
                className="px-4 py-2 bg-[#393E46] text-white rounded-xl text-xs font-bold hover:bg-[#2A2E35]"
              >
                Send Quotation PDF to Client
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: New Deal */}
      {isNewDealOpen && (
        <div className="fixed inset-0 z-50 bg-[#393E46]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white border border-[#E5E5E5] rounded-3xl p-6 shadow-nexus-lg space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3">
              <h3 className="text-sm font-bold text-[#393E46]">Add CRM Opportunity</h3>
              <button onClick={() => setIsNewDealOpen(false)} className="text-[#929AAB] hover:text-[#393E46]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateDeal} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-[#393E46] block mb-1">Deal Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Acme Corp 1,000 Seat Expansion"
                  required
                  className="w-full p-2.5 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-[#393E46] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-[#393E46] block mb-1">Company Name</label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Acme Corp"
                  className="w-full p-2.5 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-[#393E46] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#393E46] block mb-1">Estimated Value ($)</label>
                  <input
                    type="number"
                    value={value}
                    onChange={(e) => setValue(Number(e.target.value))}
                    className="w-full p-2.5 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-[#393E46]"
                  />
                </div>

                <div>
                  <label className="font-semibold text-[#393E46] block mb-1">Initial Stage</label>
                  <select
                    value={stage}
                    onChange={(e) => setStage(e.target.value as DealStage)}
                    className="w-full p-2.5 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-[#393E46]"
                  >
                    <option value="lead">Lead</option>
                    <option value="contacted">Contacted</option>
                    <option value="proposal">Proposal</option>
                    <option value="negotiation">Negotiation</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E5E5]">
                <button
                  type="button"
                  onClick={() => setIsNewDealOpen(false)}
                  className="px-4 py-2 bg-[#EEEEEE] text-[#393E46] rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#393E46] text-white rounded-xl font-bold hover:bg-[#2A2E35]"
                >
                  Save Opportunity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
