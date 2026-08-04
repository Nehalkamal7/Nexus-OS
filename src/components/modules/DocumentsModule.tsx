import React, { useState } from "react";
import { Folder, FileText, CheckCircle2, Clock, Upload, Eye, X, Shield } from "lucide-react";
import { DocItem } from "../../types";

interface DocumentsModuleProps {
  docs: DocItem[];
}

export const DocumentsModule: React.FC<DocumentsModuleProps> = ({ docs }) => {
  const [selectedDoc, setSelectedDoc] = useState<DocItem | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm">
        <div>
          <div className="text-xs font-semibold text-[#929AAB]">Enterprise Document Management</div>
          <div className="text-xl font-bold text-[#393E46]">Version Control & Approval Workflows</div>
        </div>
        <button
          onClick={() => alert("Document Upload Wizard")}
          className="px-4 py-2 bg-[#393E46] text-white rounded-xl text-xs font-bold flex items-center gap-2"
        >
          <Upload className="w-4 h-4" /> Upload Artifact
        </button>
      </div>

      <div className="p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm space-y-4">
        <div className="space-y-4">
          {docs.map((folder) => (
            <div key={folder.id} className="p-4 bg-[#F7F7F7] border border-[#E5E5E5] rounded-2xl space-y-3">
              <div className="flex items-center gap-2 font-bold text-xs text-[#393E46]">
                <Folder className="w-4 h-4 text-[#929AAB]" />
                <span>{folder.name}</span>
              </div>

              <div className="pl-6 space-y-2">
                {folder.children?.map((file) => (
                  <div
                    key={file.id}
                    className="p-3 bg-white border border-[#E5E5E5] rounded-xl flex items-center justify-between text-xs hover:border-[#393E46] transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#2563EB]" />
                      <span className="font-semibold text-[#393E46]">{file.name}</span>
                      <span className="text-[10px] text-[#929AAB]">({file.size})</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[10px] bg-[#EEEEEE] px-2 py-0.5 rounded font-bold text-[#393E46]">
                        {file.version}
                      </span>
                      <span className="text-[10px] font-bold text-[#16A34A]">{file.status}</span>
                      <button
                        onClick={() => setSelectedDoc(file)}
                        className="px-2.5 py-1 bg-[#F7F7F7] hover:bg-[#EEEEEE] text-[#393E46] rounded-lg text-[11px] font-bold"
                      >
                        Preview
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedDoc && (
        <div className="fixed inset-0 z-50 bg-[#393E46]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white border border-[#E5E5E5] rounded-3xl p-6 shadow-nexus-lg space-y-4">
            <div className="flex justify-between items-center border-b border-[#E5E5E5] pb-3">
              <h3 className="text-sm font-bold text-[#393E46]">{selectedDoc.name}</h3>
              <button onClick={() => setSelectedDoc(null)} className="text-[#929AAB]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-8 bg-[#F7F7F7] rounded-2xl text-center space-y-2">
              <Shield className="w-8 h-8 text-[#16A34A] mx-auto" />
              <div className="text-xs font-bold text-[#393E46]">Encrypted Enterprise Artifact</div>
              <div className="text-[11px] text-[#929AAB]">Author: {selectedDoc.author} • Updated: {selectedDoc.updatedAt}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
