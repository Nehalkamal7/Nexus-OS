import React, { useState } from "react";
import {
  Users,
  UserCheck,
  Calendar,
  CheckCircle2,
  XCircle,
  Building,
  Briefcase,
  Search,
  Plus,
  DollarSign,
  ChevronRight,
} from "lucide-react";
import { Employee, LeaveRequest } from "../../types";

interface HrModuleProps {
  employees: Employee[];
  leaveRequests: LeaveRequest[];
}

export const HrModule: React.FC<HrModuleProps> = ({
  employees,
  leaveRequests: initialLeaveRequests,
}) => {
  const [activeTab, setActiveTab] = useState<"directory" | "orgchart" | "leave" | "payroll">("directory");
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(initialLeaveRequests);
  const [searchQuery, setSearchQuery] = useState("");

  const handleApproveLeave = (id: string, status: "Approved" | "Rejected") => {
    setLeaveRequests(
      leaveRequests.map((l) => (l.id === id ? { ...l, status } : l))
    );
  };

  const filteredEmployees = employees.filter(
    (e) =>
      e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Header & Tab Controls */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm">
        <div>
          <div className="text-xs font-semibold text-[#929AAB]">Human Resources & Organization</div>
          <div className="text-xl font-bold text-[#393E46] tracking-tight">
            {employees.length} Active Personnel Across 5 Departments
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab("directory")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
              activeTab === "directory" ? "bg-[#393E46] text-white" : "bg-[#F7F7F7] text-[#393E46]"
            }`}
          >
            Employee Directory
          </button>
          <button
            onClick={() => setActiveTab("orgchart")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
              activeTab === "orgchart" ? "bg-[#393E46] text-white" : "bg-[#F7F7F7] text-[#393E46]"
            }`}
          >
            Org Chart Tree
          </button>
          <button
            onClick={() => setActiveTab("leave")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
              activeTab === "leave" ? "bg-[#393E46] text-white" : "bg-[#F7F7F7] text-[#393E46]"
            }`}
          >
            Leave Approvals ({leaveRequests.filter((l) => l.status === "Pending").length})
          </button>
          <button
            onClick={() => setActiveTab("payroll")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
              activeTab === "payroll" ? "bg-[#393E46] text-white" : "bg-[#F7F7F7] text-[#393E46]"
            }`}
          >
            Payroll Summary
          </button>
        </div>
      </div>

      {/* TAB 1: EMPLOYEE DIRECTORY */}
      {activeTab === "directory" && (
        <div className="p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-xs w-72">
              <Search className="w-3.5 h-3.5 text-[#929AAB]" />
              <input
                type="text"
                placeholder="Search employee, title, department..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent border-none focus:outline-none text-[#393E46]"
              />
            </div>
            <button
              onClick={() => alert("Add Employee Form")}
              className="px-3.5 py-2 bg-[#393E46] text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Add Employee
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredEmployees.map((emp) => (
              <div
                key={emp.id}
                className="p-4 bg-[#F7F7F7] border border-[#E5E5E5] rounded-2xl space-y-3 hover:border-[#393E46] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#393E46] text-white flex items-center justify-center font-bold text-xs shadow-nexus-sm">
                    {emp.avatar}
                  </div>
                  <div>
                    <div className="font-bold text-xs text-[#393E46]">{emp.name}</div>
                    <div className="text-[11px] text-[#929AAB]">{emp.role}</div>
                  </div>
                </div>

                <div className="text-[11px] text-[#393E46] space-y-1 border-t border-[#E5E5E5] pt-2">
                  <div>Department: <span className="font-semibold">{emp.department}</span></div>
                  <div>Email: <span className="text-[#2563EB]">{emp.email}</span></div>
                  <div>Status: <span className="font-bold text-[#16A34A]">{emp.status}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: ORGANIZATION CHART */}
      {activeTab === "orgchart" && (
        <div className="p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm space-y-6">
          <h3 className="text-sm font-bold text-[#393E46]">Executive Reporting Hierarchy</h3>
          <div className="flex flex-col items-center space-y-6">
            {/* CTO Level */}
            <div className="p-4 bg-[#393E46] text-white rounded-2xl w-64 text-center shadow-nexus-md space-y-1">
              <div className="font-bold text-xs">Alexander Vance</div>
              <div className="text-[10px] text-amber-300 font-medium">Chief Technology Officer</div>
            </div>

            <div className="w-0.5 h-6 bg-[#E5E5E5]" />

            {/* Direct Reports Level */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 w-full">
              {employees.filter((e) => e.managerId === "emp-101").map((sub) => (
                <div
                  key={sub.id}
                  className="p-3 bg-[#F7F7F7] border border-[#E5E5E5] rounded-2xl text-center space-y-1 text-xs"
                >
                  <div className="font-bold text-[#393E46]">{sub.name}</div>
                  <div className="text-[10px] text-[#929AAB]">{sub.role}</div>
                  <div className="text-[9px] font-semibold px-2 py-0.5 bg-white rounded border border-[#E5E5E5] text-[#393E46] inline-block mt-1">
                    {sub.department}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: LEAVE APPROVALS */}
      {activeTab === "leave" && (
        <div className="p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm space-y-4">
          <h3 className="text-sm font-bold text-[#393E46]">Pending Leave & Absence Requests</h3>
          <div className="space-y-3">
            {leaveRequests.map((req) => (
              <div
                key={req.id}
                className="p-4 bg-[#F7F7F7] border border-[#E5E5E5] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-bold text-[#393E46]">{req.employeeName}</div>
                  <div className="text-[11px] text-[#929AAB]">
                    Type: {req.type} • Dates: {req.startDate} to {req.endDate} ({req.days} Days)
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {req.status === "Pending" ? (
                    <>
                      <button
                        onClick={() => handleApproveLeave(req.id, "Approved")}
                        className="px-3 py-1.5 bg-[#16A34A] text-white rounded-xl text-xs font-bold hover:bg-[#15803D]"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleApproveLeave(req.id, "Rejected")}
                        className="px-3 py-1.5 bg-[#DC2626] text-white rounded-xl text-xs font-bold hover:bg-[#B91C1C]"
                      >
                        Reject
                      </button>
                    </>
                  ) : (
                    <span
                      className={`font-bold px-2.5 py-1 rounded-xl text-xs ${
                        req.status === "Approved"
                          ? "bg-[#16A34A]/10 text-[#16A34A]"
                          : "bg-[#DC2626]/10 text-[#DC2626]"
                      }`}
                    >
                      {req.status}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: PAYROLL SUMMARY */}
      {activeTab === "payroll" && (
        <div className="p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm space-y-4">
          <h3 className="text-sm font-bold text-[#393E46]">Monthly Executive Payroll Budget</h3>
          <div className="p-4 bg-[#F7F7F7] border border-[#E5E5E5] rounded-2xl space-y-2 text-xs">
            {employees.map((e) => (
              <div key={e.id} className="flex justify-between py-1.5 border-b border-[#E5E5E5] last:border-none">
                <span className="font-semibold text-[#393E46]">{e.name} ({e.role})</span>
                <span className="font-mono font-bold text-[#393E46]">${e.salary.toLocaleString()} / year</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
