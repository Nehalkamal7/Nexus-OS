export type ModuleType =
  | "dashboard"
  | "nova"
  | "projects"
  | "crm"
  | "hr"
  | "finance"
  | "inventory"
  | "documents"
  | "calendar"
  | "chat"
  | "reports"
  | "analytics"
  | "marketplace"
  | "settings"
  | "admin"
  | "profile"
  | "design_system";

export type AuthScreenType =
  | "none"
  | "login"
  | "register"
  | "forgot_password"
  | "reset_password"
  | "verify_email"
  | "two_factor"
  | "org_invitation"
  | "onboarding";

export interface Workspace {
  id: string;
  name: string;
  logo: string;
  role: string;
  membersCount: number;
  plan: "Free" | "Pro" | "Enterprise";
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: string;
  department: string;
  status: "active" | "away" | "offline";
}

// KPI Stats
export interface KpiMetric {
  label: string;
  value: string;
  change: string;
  isPositive: boolean;
  timeframe: string;
  trendData: number[];
}

// Projects & Tasks
export type TaskStatus = "backlog" | "todo" | "in_progress" | "review" | "done";
export type TaskPriority = "low" | "medium" | "high" | "urgent";

export interface ProjectTask {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee: User;
  dueDate: string;
  timeLoggedHours: number;
  timeEstimatedHours: number;
  tags: string[];
}

export interface Project {
  id: string;
  name: string;
  code: string;
  status: "planning" | "active" | "on_track" | "at_risk" | "completed";
  progress: number;
  owner: User;
  budget: number;
  spent: number;
  startDate: string;
  endDate: string;
  tasksCount: number;
  members: User[];
}

// CRM
export type DealStage = "lead" | "contacted" | "proposal" | "negotiation" | "closed_won" | "closed_lost";

export interface CrmDeal {
  id: string;
  title: string;
  companyName: string;
  contactName: string;
  email: string;
  value: number;
  stage: DealStage;
  probability: number;
  expectedClose: string;
  owner: string;
}

// HR
export interface Employee {
  id: string;
  name: string;
  role: string;
  department: string;
  email: string;
  phone: string;
  avatar: string;
  status: "Active" | "On Leave" | "Remote";
  joinDate: string;
  salary: number;
  managerId?: string;
}

export interface LeaveRequest {
  id: string;
  employeeName: string;
  type: "Annual" | "Sick" | "Parental" | "Unpaid";
  startDate: string;
  endDate: string;
  days: number;
  status: "Pending" | "Approved" | "Rejected";
}

// Finance
export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientName: string;
  clientEmail: string;
  issueDate: string;
  dueDate: string;
  amount: number;
  status: "Paid" | "Pending" | "Overdue" | "Draft";
  items: { description: string; quantity: number; unitPrice: number; total: number }[];
}

// Inventory
export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  warehouse: string;
  stockQty: number;
  reorderPoint: number;
  unitPrice: number;
  status: "In Stock" | "Low Stock" | "Out of Stock";
}

// Documents
export interface DocItem {
  id: string;
  name: string;
  type: "file" | "folder";
  size?: string;
  updatedAt: string;
  author: string;
  version: string;
  status?: "Draft" | "In Review" | "Approved";
  children?: DocItem[];
}

// Calendar
export interface CalendarEvent {
  id: string;
  title: string;
  time: string;
  date: string; // YYYY-MM-DD
  type: "meeting" | "task" | "deadline" | "reminder";
  attendees: string[];
  location?: string;
}

// Chat
export interface ChatMessage {
  id: string;
  sender: User;
  text: string;
  timestamp: string;
  channelId: string;
  attachments?: { name: string; size: string; url: string }[];
  reactions?: { emoji: string; count: number }[];
}

export interface ChatChannel {
  id: string;
  name: string;
  type: "channel" | "dm";
  unreadCount: number;
  topic?: string;
}

// Marketplace
export interface PluginItem {
  id: string;
  name: string;
  developer: string;
  category: string;
  description: string;
  rating: number;
  downloads: string;
  installed: boolean;
  icon: string;
}

// System Infra / Admin
export interface SystemMetric {
  serverCpu: number; // %
  serverMemory: number; // %
  dbConnections: number;
  redisLatencyMs: number;
  activeWorkers: number;
  errorRatePercent: number;
  uptimePercent: number;
}
