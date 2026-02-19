
export type Status = 'Pending' | 'In Progress' | 'Completed' | 'Delayed' | 'Approved' | 'Rejected';
export type Priority = 'Low' | 'Medium' | 'High' | 'Critical';
export type IssueCategory = 'Safety' | 'Quality' | 'Logistics' | 'Design' | 'Personnel';

export interface Project {
  id: string;
  name: string;
  location: string;
  status: Status;
  progress: number;
  budget: number;
  spent: number;
  startDate: string;
}

export interface MaterialItem {
  id: string;
  name: string;
  brand?: string;
  category: string;
  stockLevel: number;
  unit: string;
  reorderLevel: number;
  unitCost: number;
  lastUpdated: string;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Excess Stock';
}

export interface Indent {
  id: string;
  materialId: string;
  materialName: string;
  requestedBy: string;
  quantity: number;
  date: string;
  status: Status;
}

export interface Worker {
  id: string;
  name: string;
  role: string;
  status: 'Present' | 'Absent' | 'On Leave';
  checkInTime?: string;
  dailyWage: number;
}

export interface Issue {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: 'Open' | 'Resolved' | 'In Review';
  category: IssueCategory;
  assignedTo: string;
  reportedDate: string;
  imageUrl?: string;
}

export interface MaterialTransaction {
  id: string;
  materialId: string;
  materialName: string;
  quantity: number;
  unit: string;
  date: string;
  type: 'Issue' | 'Restock';
  taskId?: string; // Used For
  taskName?: string;
  issuedTo?: string;
  cost: number;
}

// --- Moved from PettyCashView ---
export type TransactionType = 'Credit' | 'Debit';
export interface LedgerEntry {
  id: string;
  type: TransactionType;
  date: string;
  description: string;
  category: string;
  amount: number;
  balanceAfter: number;
  spenderOrSource: string;
  voucherNo?: string;
  referenceId?: string;
  receiptUrl?: string;
  mode?: 'Cash' | 'UPI' | 'Cheque';
}

// --- Moved from BudgetView ---
export interface BudgetItem {
  id: string;
  costCode: string;
  description: string;
  originalEstimate: number;
  revisedBudget: number;
  actualCost: number;
  committedCost: number;
}
export interface BudgetPhase {
  id: string;
  name: string;
  items: BudgetItem[];
}

// --- Moved from ProcurementView ---
export interface PurchaseOrder {
  poNumber: string;
  vendor: string;
  items: string;
  amount: number;
  dateIssued: string;
  expectedDelivery: string;
  status: 'Draft' | 'Sent' | 'Partially Received' | 'Closed' | 'Approved';
  budgetCostCode?: string; // Link to Budget Item
}

// --- Moved from TasksView ---
export type TaskStatus = 'To Do' | 'In Progress' | 'Quality Check' | 'Done';
export type TaskPriority = 'Critical' | 'High' | 'Normal' | 'Low';
export interface ConstructionTask {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  phase: string;
  assignee: string;
  startDate: string;
  dueDate: string;
  estCost: number;
  progress: number;
  materialLink?: string;
  estimatedMaterialQuantity?: number; // For reconciliation
}

export type ViewState = 
  | 'dashboard' | 'analytics' 
  | 'materials' | 'labour' 
  | 'budget' | 'petty-cash' | 'procurement' 
  | 'issues' | 'tasks' | 'documents' | 'schedule'
  | 'chat' | 'scan'
  | 'projects' | 'reports';
