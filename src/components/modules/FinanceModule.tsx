import React, { useState } from "react";
import {
  Receipt,
  DollarSign,
  TrendingUp,
  Plus,
  Printer,
  FileText,
  X,
  CheckCircle2,
  Clock,
  AlertCircle,
  Download,
} from "lucide-react";
import { Invoice } from "../../types";

interface FinanceModuleProps {
  invoices: Invoice[];
}

export const FinanceModule: React.FC<FinanceModuleProps> = ({ invoices: initialInvoices }) => {
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);
  const [activeTab, setActiveTab] = useState<"invoices" | "pnl" | "expenses">("invoices");
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);
  const [isNewInvoiceOpen, setIsNewInvoiceOpen] = useState(false);

  // New Invoice Form
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [amount, setAmount] = useState(45000);

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim()) return;

    const newInv: Invoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      clientName,
      clientEmail: clientEmail || "billing@client.com",
      issueDate: new Date().toISOString().split("T")[0],
      dueDate: "2026-09-15",
      amount: Number(amount),
      status: "Pending",
      items: [
        { description: "NexusOS Enterprise SaaS Platform License", quantity: 1, unitPrice: Number(amount), total: Number(amount) },
      ],
    };

    setInvoices([newInv, ...invoices]);
    setClientName("");
    setClientEmail("");
    setIsNewInvoiceOpen(false);
  };

  const totalInvoiced = invoices.reduce((a, b) => a + b.amount, 0);
  const totalPaid = invoices.filter((i) => i.status === "Paid").reduce((a, b) => a + b.amount, 0);

  return (
    <div className="space-y-6">
      {/* Finance Header Stats */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm">
        <div>
          <div className="text-xs font-semibold text-[#929AAB]">Financial Ledger & Billing</div>
          <div className="text-2xl font-bold text-[#393E46] tracking-tight">
            ${totalPaid.toLocaleString()} Paid / ${totalInvoiced.toLocaleString()} Total Invoiced
          </div>
          <div className="text-xs text-[#16A34A] font-semibold mt-0.5">
            100% On-time reconciliation • Zero audit flags
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab("invoices")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
              activeTab === "invoices" ? "bg-[#393E46] text-white" : "bg-[#F7F7F7] text-[#393E46]"
            }`}
          >
            Invoices Table
          </button>
          <button
            onClick={() => setActiveTab("pnl")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
              activeTab === "pnl" ? "bg-[#393E46] text-white" : "bg-[#F7F7F7] text-[#393E46]"
            }`}
          >
            P&L Statement
          </button>

          <button
            onClick={() => setIsNewInvoiceOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#393E46] text-white rounded-xl text-xs font-bold hover:bg-[#2A2E35] transition-colors shadow-nexus-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Issue Invoice</span>
          </button>
        </div>
      </div>

      {/* TAB 1: INVOICES TABLE */}
      {activeTab === "invoices" && (
        <div className="p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E5E5E5] text-[#929AAB] font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-3">Invoice #</th>
                  <th className="py-3 px-3">Client</th>
                  <th className="py-3 px-3">Issue Date</th>
                  <th className="py-3 px-3">Due Date</th>
                  <th className="py-3 px-3">Amount</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5]">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-[#F7F7F7] transition-colors text-[#393E46]">
                    <td className="py-3 px-3 font-mono font-bold">{inv.invoiceNumber}</td>
                    <td className="py-3 px-3 font-semibold">{inv.clientName}</td>
                    <td className="py-3 px-3 text-[#929AAB]">{inv.issueDate}</td>
                    <td className="py-3 px-3 text-[#929AAB]">{inv.dueDate}</td>
                    <td className="py-3 px-3 font-bold">${inv.amount.toLocaleString()}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`font-bold px-2 py-0.5 rounded text-[10px] ${
                          inv.status === "Paid"
                            ? "bg-[#16A34A]/10 text-[#16A34A]"
                            : inv.status === "Overdue"
                            ? "bg-[#DC2626]/10 text-[#DC2626]"
                            : "bg-[#F59E0B]/10 text-[#F59E0B]"
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => setPreviewInvoice(inv)}
                        className="px-2.5 py-1 bg-[#EEEEEE] hover:bg-[#E5E5E5] text-[#393E46] rounded-lg text-[11px] font-bold transition-colors inline-flex items-center gap-1"
                      >
                        <FileText className="w-3 h-3" /> View / Print
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: P&L STATEMENT */}
      {activeTab === "pnl" && (
        <div className="p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm space-y-4 max-w-2xl mx-auto">
          <h3 className="text-sm font-bold text-[#393E46] border-b border-[#E5E5E5] pb-3">
            Q3 Profit & Loss (P&L) Statement
          </h3>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-2 border-b border-[#E5E5E5] font-bold text-[#393E46]">
              <span>Gross Software ARR & Licensing</span>
              <span className="text-[#16A34A]">+$14,280,000</span>
            </div>
            <div className="flex justify-between py-2 border-b border-[#E5E5E5] text-[#393E46]">
              <span>Infrastructure & Cloud Servers (GCP/AWS)</span>
              <span className="text-[#DC2626]">-$1,840,000</span>
            </div>
            <div className="flex justify-between py-2 border-b border-[#E5E5E5] text-[#393E46]">
              <span>Personnel Payroll & Engineering Salaries</span>
              <span className="text-[#DC2626]">-$4,120,000</span>
            </div>
            <div className="flex justify-between py-3 border-t-2 border-[#393E46] font-bold text-sm text-[#393E46]">
              <span>Net Operating Profit</span>
              <span className="text-[#16A34A]">$8,320,000</span>
            </div>
          </div>
        </div>
      )}

      {/* PRINTABLE INVOICE PREVIEW MODAL */}
      {previewInvoice && (
        <div className="fixed inset-0 z-50 bg-[#393E46]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-white border border-[#E5E5E5] rounded-3xl p-6 shadow-nexus-lg space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3 no-print">
              <h3 className="text-sm font-bold text-[#393E46]">Invoice Preview — {previewInvoice.invoiceNumber}</h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 bg-[#393E46] text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" /> Print / Save PDF
                </button>
                <button onClick={() => setPreviewInvoice(null)} className="text-[#929AAB] hover:text-[#393E46]">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Printable Content */}
            <div className="p-6 border border-[#E5E5E5] rounded-2xl bg-white space-y-6 text-xs text-[#393E46]">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-lg font-bold text-[#393E46]">NexusOS Global Inc.</div>
                  <div className="text-[11px] text-[#929AAB]">100 Enterprise Way, Suite 400</div>
                  <div className="text-[11px] text-[#929AAB]">San Francisco, CA 94105</div>
                </div>
                <div className="text-right">
                  <div className="text-base font-bold">{previewInvoice.invoiceNumber}</div>
                  <div className="text-[11px] text-[#929AAB]">Issue Date: {previewInvoice.issueDate}</div>
                  <div className="text-[11px] text-[#929AAB]">Due Date: {previewInvoice.dueDate}</div>
                </div>
              </div>

              <div className="border-t border-[#E5E5E5] pt-3">
                <div className="font-bold text-[#393E46]">Billed To:</div>
                <div className="font-semibold">{previewInvoice.clientName}</div>
                <div className="text-[#929AAB]">{previewInvoice.clientEmail}</div>
              </div>

              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E5E5] font-bold">
                    <th className="py-2">Description</th>
                    <th className="py-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {previewInvoice.items.map((item, idx) => (
                    <tr key={idx} className="border-b border-[#E5E5E5]">
                      <td className="py-2">{item.description}</td>
                      <td className="py-2 text-right font-bold">${item.total.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="text-right font-bold text-base pt-2">
                Total Due: ${previewInvoice.amount.toLocaleString()} USD
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Issue Invoice */}
      {isNewInvoiceOpen && (
        <div className="fixed inset-0 z-50 bg-[#393E46]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white border border-[#E5E5E5] rounded-3xl p-6 shadow-nexus-lg space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3">
              <h3 className="text-sm font-bold text-[#393E46]">Issue Client Invoice</h3>
              <button onClick={() => setIsNewInvoiceOpen(false)} className="text-[#929AAB]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateInvoice} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-[#393E46] block mb-1">Client Name</label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g. BioHealth Global"
                  required
                  className="w-full p-2.5 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-[#393E46] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-[#393E46] block mb-1">Client Billing Email</label>
                <input
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="billing@client.com"
                  className="w-full p-2.5 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-[#393E46] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-[#393E46] block mb-1">Total Amount ($)</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full p-2.5 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-[#393E46]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E5E5]">
                <button
                  type="button"
                  onClick={() => setIsNewInvoiceOpen(false)}
                  className="px-4 py-2 bg-[#EEEEEE] text-[#393E46] rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#393E46] text-white rounded-xl font-bold hover:bg-[#2A2E35]"
                >
                  Create & Send
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
