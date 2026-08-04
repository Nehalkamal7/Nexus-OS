import React, { useState } from "react";
import {
  Kanban,
  Clock,
  Plus,
  Filter,
  CheckCircle2,
  AlertCircle,
  BarChart,
  User,
  MoreHorizontal,
  Calendar,
  X,
  Tag,
  DollarSign,
  Briefcase,
} from "lucide-react";
import { Project, ProjectTask, TaskStatus, TaskPriority, User as UserType } from "../../types";

interface ProjectsModuleProps {
  projects: Project[];
  tasks: ProjectTask[];
  teamUsers: UserType[];
}

export const ProjectsModule: React.FC<ProjectsModuleProps> = ({
  projects,
  tasks: initialTasks,
  teamUsers,
}) => {
  const [activeTab, setActiveTab] = useState<"kanban" | "gantt" | "sprints" | "risk_budget">("kanban");
  const [tasks, setTasks] = useState<ProjectTask[]>(initialTasks);
  const [selectedTask, setSelectedTask] = useState<ProjectTask | null>(null);
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const [projectList, setProjectList] = useState<Project[]>(projects);
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectCode, setNewProjectCode] = useState("");
  const [newProjectBudget, setNewProjectBudget] = useState("250000");
  const [newProjectOwnerId, setNewProjectOwnerId] = useState(teamUsers[0].id);

  // New task form state
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDesc, setNewTaskDesc] = useState("");
  const [newTaskPriority, setNewTaskPriority] = useState<TaskPriority>("medium");
  const [newTaskAssigneeId, setNewTaskAssigneeId] = useState(teamUsers[0].id);

  const handleMoveTask = (taskId: string, newStatus: TaskStatus) => {
    setTasks(
      tasks.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
    );
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const assignee = teamUsers.find((u) => u.id === newTaskAssigneeId) || teamUsers[0];
    const newTask: ProjectTask = {
      id: `task-${Date.now()}`,
      projectId: projectList[0].id,
      title: newTaskTitle,
      description: newTaskDesc || "Created from NexusOS Kanban workspace.",
      status: "todo",
      priority: newTaskPriority,
      assignee,
      dueDate: "2026-08-30",
      timeLoggedHours: 0,
      timeEstimatedHours: 8,
      tags: ["Sprint Q3", "NexusOS"],
    };

    setTasks([newTask, ...tasks]);
    setNewTaskTitle("");
    setNewTaskDesc("");
    setIsCreateTaskOpen(false);
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;

    const owner = teamUsers.find((u) => u.id === newProjectOwnerId) || teamUsers[0];
    const newProject: Project = {
      id: `proj-${Date.now()}`,
      name: newProjectName,
      code: (newProjectCode || newProjectName.slice(0, 3)).toUpperCase(),
      status: "planning",
      progress: 0,
      owner,
      budget: Number(newProjectBudget) || 0,
      spent: 0,
      startDate: new Date().toISOString().slice(0, 10),
      endDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 90).toISOString().slice(0, 10),
      tasksCount: 0,
      members: [owner],
    };

    setProjectList([newProject, ...projectList]);
    setNewProjectName("");
    setNewProjectCode("");
    setNewProjectBudget("250000");
    setIsCreateProjectOpen(false);
  };

  const columns: { status: TaskStatus; label: string }[] = [
    { status: "backlog", label: "Backlog" },
    { status: "todo", label: "To Do" },
    { status: "in_progress", label: "In Progress" },
    { status: "review", label: "In Review" },
    { status: "done", label: "Done" },
  ];

  return (
    <div className="space-y-6">
      {/* Top Controls & View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab("kanban")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              activeTab === "kanban"
                ? "bg-[#393E46] text-white"
                : "bg-[#F7F7F7] text-[#393E46] hover:bg-[#EEEEEE]"
            }`}
          >
            <Kanban className="w-3.5 h-3.5" />
            <span>Kanban Board</span>
          </button>

          <button
            onClick={() => setActiveTab("gantt")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              activeTab === "gantt"
                ? "bg-[#393E46] text-white"
                : "bg-[#F7F7F7] text-[#393E46] hover:bg-[#EEEEEE]"
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Gantt Chart & Timeline</span>
          </button>

          <button
            onClick={() => setActiveTab("sprints")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              activeTab === "sprints"
                ? "bg-[#393E46] text-white"
                : "bg-[#F7F7F7] text-[#393E46] hover:bg-[#EEEEEE]"
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Sprints & Backlog</span>
          </button>

          <button
            onClick={() => setActiveTab("risk_budget")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              activeTab === "risk_budget"
                ? "bg-[#393E46] text-white"
                : "bg-[#F7F7F7] text-[#393E46] hover:bg-[#EEEEEE]"
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>Risk & Budget Allocation</span>
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={() => setIsCreateProjectOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-400 text-[#393E46] rounded-xl text-xs font-bold hover:bg-amber-300 transition-colors shadow-nexus-sm shrink-0 cursor-pointer"
          title="Create a new project"
        >
          <Plus className="w-4 h-4" />
          <span>New Project</span>
        </button>

        <button
          onClick={() => setIsCreateTaskOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-[#393E46] text-white rounded-xl text-xs font-bold hover:bg-[#2A2E35] transition-colors shadow-nexus-sm shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create Task</span>
        </button>
        </div>
      </div>

      {/* TAB 1: KANBAN BOARD */}
      {activeTab === "kanban" && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 overflow-x-auto pb-4">
          {columns.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.status);
            return (
              <div
                key={col.status}
                className="bg-[#F7F7F7] border border-[#E5E5E5] rounded-3xl p-3 flex flex-col min-h-[500px]"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#E5E5E5]">
                  <span className="text-xs font-bold text-[#393E46]">{col.label}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-[#393E46] border border-[#E5E5E5]">
                    {colTasks.length}
                  </span>
                </div>

                {/* Task Cards */}
                <div className="space-y-3 flex-1 overflow-y-auto">
                  {colTasks.map((task) => (
                    <div
                      key={task.id}
                      onClick={() => setSelectedTask(task)}
                      className="p-3.5 bg-white border border-[#E5E5E5] rounded-2xl shadow-nexus-sm hover:border-[#393E46] transition-all cursor-pointer space-y-2.5"
                    >
                      <div className="flex items-center justify-between text-[10px]">
                        <span
                          className={`font-bold uppercase px-1.5 py-0.5 rounded ${
                            task.priority === "urgent"
                              ? "bg-[#DC2626]/10 text-[#DC2626]"
                              : task.priority === "high"
                              ? "bg-[#F59E0B]/10 text-[#F59E0B]"
                              : "bg-[#2563EB]/10 text-[#2563EB]"
                          }`}
                        >
                          {task.priority}
                        </span>

                        {/* Move status action menu */}
                        <select
                          value={task.status}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) =>
                            handleMoveTask(task.id, e.target.value as TaskStatus)
                          }
                          className="bg-[#F7F7F7] border border-[#E5E5E5] rounded text-[10px] text-[#393E46] px-1 focus:outline-none"
                        >
                          <option value="backlog">Backlog</option>
                          <option value="todo">To Do</option>
                          <option value="in_progress">In Progress</option>
                          <option value="review">Review</option>
                          <option value="done">Done</option>
                        </select>
                      </div>

                      <h4 className="text-xs font-bold text-[#393E46] leading-snug">
                        {task.title}
                      </h4>

                      <p className="text-[11px] text-[#929AAB] line-clamp-2">
                        {task.description}
                      </p>

                      <div className="flex flex-wrap gap-1">
                        {task.tags.map((tag, i) => (
                          <span
                            key={i}
                            className="text-[9px] font-medium px-1.5 py-0.5 rounded bg-[#EEEEEE] text-[#393E46]"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-[#E5E5E5] text-[10px] text-[#929AAB]">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#929AAB]" />
                          <span>{task.timeLoggedHours}h / {task.timeEstimatedHours}h</span>
                        </div>

                        <div className="w-5 h-5 rounded-lg bg-[#393E46] text-white flex items-center justify-center font-bold text-[9px]">
                          {task.assignee.avatar}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: GANTT CHART & TIMELINE */}
      {activeTab === "gantt" && (
        <div className="p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm space-y-4">
          <h3 className="text-sm font-bold text-[#393E46]">Q3 Enterprise Projects Gantt Timeline</h3>
          <div className="space-y-4">
            {projectList.map((p) => (
              <div key={p.id} className="p-4 bg-[#F7F7F7] border border-[#E5E5E5] rounded-2xl space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#393E46]">{p.name} ({p.code})</span>
                  <span className="text-[#929AAB]">{p.startDate} → {p.endDate}</span>
                </div>
                {/* Visual Gantt Bar */}
                <div className="w-full h-4 bg-[#E5E5E5] rounded-full overflow-hidden relative">
                  <div
                    className="h-full bg-[#393E46] rounded-full text-[9px] text-white font-bold flex items-center justify-center"
                    style={{ width: `${p.progress}%` }}
                  >
                    {p.progress}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: SPRINTS & BACKLOG */}
      {activeTab === "sprints" && (
        <div className="p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm space-y-4">
          <h3 className="text-sm font-bold text-[#393E46]">Active Sprint 24 (Sprint Goal: Redis & Kernel Security)</h3>
          <div className="space-y-2">
            {tasks.map((t) => (
              <div key={t.id} className="p-3 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-[#393E46]">{t.title}</div>
                  <div className="text-[10px] text-[#929AAB]">Assignee: {t.assignee.name}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[10px] bg-white px-2 py-0.5 rounded border border-[#E5E5E5]">
                    Est: {t.timeEstimatedHours}h
                  </span>
                  <span className="font-bold text-[#393E46] uppercase">{t.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: RISK & BUDGET ALLOCATION */}
      {activeTab === "risk_budget" && (
        <div className="p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm space-y-4">
          <h3 className="text-sm font-bold text-[#393E46]">Budget vs Actual Expenditure</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projectList.map((p) => (
              <div key={p.id} className="p-4 bg-[#F7F7F7] border border-[#E5E5E5] rounded-2xl space-y-2 text-xs">
                <div className="flex justify-between font-bold text-[#393E46]">
                  <span>{p.name}</span>
                  <span>${p.spent.toLocaleString()} / ${p.budget.toLocaleString()}</span>
                </div>
                <div className="w-full h-2 bg-[#E5E5E5] rounded-full overflow-hidden">
                  <div
                    className={`h-full ${p.spent > p.budget * 0.9 ? "bg-[#DC2626]" : "bg-[#16A34A]"}`}
                    style={{ width: `${Math.min(100, Math.round((p.spent / p.budget) * 100))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal: Create Task */}
      {isCreateTaskOpen && (
        <div className="fixed inset-0 z-50 bg-[#393E46]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white border border-[#E5E5E5] rounded-3xl p-6 shadow-nexus-lg space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3">
              <h3 className="text-sm font-bold text-[#393E46]">Create New Task</h3>
              <button onClick={() => setIsCreateTaskOpen(false)} className="text-[#929AAB] hover:text-[#393E46]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-[#393E46] block mb-1">Task Title</label>
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="e.g. Implement OAuth JWT token refresh"
                  required
                  className="w-full p-2.5 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-xs text-[#393E46] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#393E46] block mb-1">Description</label>
                <textarea
                  value={newTaskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
                  rows={3}
                  placeholder="Provide technical specifications or context..."
                  className="w-full p-2.5 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-xs text-[#393E46] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#393E46] block mb-1">Priority</label>
                  <select
                    value={newTaskPriority}
                    onChange={(e) => setNewTaskPriority(e.target.value as TaskPriority)}
                    className="w-full p-2.5 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-xs text-[#393E46]"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#393E46] block mb-1">Assignee</label>
                  <select
                    value={newTaskAssigneeId}
                    onChange={(e) => setNewTaskAssigneeId(e.target.value)}
                    className="w-full p-2.5 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-xs text-[#393E46]"
                  >
                    {teamUsers.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.department})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E5E5]">
                <button
                  type="button"
                  onClick={() => setIsCreateTaskOpen(false)}
                  className="px-4 py-2 bg-[#EEEEEE] text-[#393E46] rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#393E46] text-white rounded-xl text-xs font-bold hover:bg-[#2A2E35]"
                >
                  Add Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* NEW PROJECT MODAL */}
      {isCreateProjectOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-nexus-lg border border-[#E5E5E5]">
            <div className="flex items-center justify-between p-5 border-b border-[#E5E5E5]">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#393E46]" />
                <h3 className="text-sm font-bold text-[#393E46]">Create New Project</h3>
              </div>
              <button
                onClick={() => setIsCreateProjectOpen(false)}
                className="p-1.5 rounded-lg text-[#929AAB] hover:bg-[#EEEEEE] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="p-5 space-y-4">
              <div>
                <label className="text-[11px] font-bold text-[#393E46] uppercase">Project Name</label>
                <input
                  autoFocus
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="Apollo Platform Rebuild"
                  className="mt-1 w-full px-3 py-2 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-xs text-[#393E46] focus:outline-none focus:border-[#393E46]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-[#393E46] uppercase">Code</label>
                  <input
                    value={newProjectCode}
                    onChange={(e) => setNewProjectCode(e.target.value)}
                    placeholder="APL"
                    className="mt-1 w-full px-3 py-2 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-xs text-[#393E46] focus:outline-none focus:border-[#393E46]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-[#393E46] uppercase">Budget (USD)</label>
                  <input
                    type="number"
                    value={newProjectBudget}
                    onChange={(e) => setNewProjectBudget(e.target.value)}
                    className="mt-1 w-full px-3 py-2 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-xs text-[#393E46] focus:outline-none focus:border-[#393E46]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-[#393E46] uppercase">Project Owner</label>
                <select
                  value={newProjectOwnerId}
                  onChange={(e) => setNewProjectOwnerId(e.target.value)}
                  className="mt-1 w-full px-3 py-2 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-xs text-[#393E46] focus:outline-none focus:border-[#393E46]"
                >
                  {teamUsers.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} — {u.role}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateProjectOpen(false)}
                  className="px-4 py-2 bg-[#EEEEEE] text-[#393E46] rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#393E46] text-white rounded-xl text-xs font-bold hover:bg-[#2A2E35]"
                >
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
