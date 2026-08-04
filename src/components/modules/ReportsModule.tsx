import React, { useState } from "react";
import { BarChart3, Download, Sparkles, Filter, FileSpreadsheet, RefreshCw } from "lucide-react";

export const ReportsModule: React.FC = () => {
  const [reportType, setReportType] = useState("executive");
  const [generating, setGenerating] = useState(false);

  const handleExport = (format: "csv" | "json") => {
    const data = "Report,Metric,Value\nARR,Growth,18.4%\nMargin,Operating,76.2%";
    const blob = new Blob([data], { type: format === "csv" ? "text/csv" : "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nexusos_report_${reportType}.${format}`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm">
        <div>
          <div className="text-xs font-semibold text-[#929AAB]">Analytics & AI Reports</div>
          <div className="text-xl font-bold text-[#393E46]">Autonomous Business Intelligence</div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleExport("csv")}
            className="px-3.5 py-2 bg-[#EEEEEE] text-[#393E46] rounded-xl text-xs font-bold flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={() => handleExport("json")}
            className="px-3.5 py-2 bg-[#393E46] text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-4 h-4" /> Export JSON
          </button>
        </div>
      </div>

      <div className="p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm space-y-4">
        <div className="flex gap-2">
          {["executive", "financial", "sales", "hr_ops"].map((t) => (
            <button
              key={t}
              onClick={() => setReportType(t)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize ${
                reportType === t ? "bg-[#393E46] text-white" : "bg-[#F7F7F7] text-[#393E46]"
              }`}
            >
              {t.replace("_", " ")} Report
            </button>
          ))}
        </div>

        <div className="p-6 bg-[#F7F7F7] border border-[#E5E5E5] rounded-2xl space-y-3 text-xs text-[#393E46]">
          <div className="font-bold text-sm">NOVA AI Synthesized Insights for {reportType.toUpperCase()}</div>
          <p className="leading-relaxed text-[#929AAB]">
            Operating margins remain strong at 76.2%. The Q3 pipeline shows zero concentration risk, with enterprise contract values distributed across BioHealth Global, Global Financial Corp, and AeroTech.
          </p>
        </div>
      </div>
    </div>
  );
};
