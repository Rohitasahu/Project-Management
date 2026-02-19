
import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { MaterialsView } from './components/MaterialsView';
import { LabourView, LabourProfile } from './components/LabourView'; // Import Type
import { IssuesView } from './components/IssuesView';
import { PettyCashView } from './components/PettyCashView';
import { AnalyticsView } from './components/AnalyticsView';
import { BudgetView } from './components/BudgetView';
import { ProcurementView } from './components/ProcurementView';
import { TasksView } from './components/TasksView';
import { DocumentsView } from './components/DocumentsView';
import { ScheduleView } from './components/ScheduleView';
import { ProjectsView } from './components/ProjectsView';
import { ChatView } from './components/ChatView'; // Import Chat
import { 
  ViewState, 
  LedgerEntry, 
  MaterialItem, 
  BudgetPhase, 
  PurchaseOrder, 
  ConstructionTask,
  Issue,
  MaterialTransaction 
} from './types';
import { MOCK_MATERIALS, MOCK_ISSUES, MOCK_WORKERS } from './constants';

// --- INITIAL DATA ---

const INITIAL_LEDGER: LedgerEntry[] = [
  { id: 'TX-100', type: 'Credit', date: '2024-05-01', description: 'Opening Balance May', category: 'Funds In', amount: 15000, balanceAfter: 15000, spenderOrSource: 'Head Office', mode: 'Cheque', referenceId: 'CHQ-9981' },
];

const INITIAL_BUDGET_PHASES: BudgetPhase[] = [
  {
    id: 'PH-01',
    name: 'Phase 1: Substructure',
    items: [
      { id: 'B-101', costCode: '01-100', description: 'Excavation & Earthwork', originalEstimate: 1200000, revisedBudget: 1250000, actualCost: 1240000, committedCost: 0 },
      { id: 'B-102', costCode: '01-200', description: 'Site Overheads (Material)', originalEstimate: 800000, revisedBudget: 800000, actualCost: 750000, committedCost: 20000 },
      { id: 'B-103', costCode: '01-300', description: 'Site Labour (General)', originalEstimate: 500000, revisedBudget: 500000, actualCost: 0, committedCost: 0 },
    ]
  },
];

const INITIAL_POS: PurchaseOrder[] = [
  { poNumber: 'PO-2024-089', vendor: 'Shree Balaji Traders', items: 'Ambuja Cement (PPC)', amount: 245000, dateIssued: '2024-05-15', expectedDelivery: '2024-05-22', status: 'Sent', budgetCostCode: '01-200' },
  { poNumber: 'PO-2024-088', vendor: 'Jindal Steel', items: 'Tata Tiscon 12mm Rebar', amount: 850000, dateIssued: '2024-05-12', expectedDelivery: '2024-05-18', status: 'Partially Received', budgetCostCode: '01-100' },
];

const INITIAL_TASKS: ConstructionTask[] = [
  {
    id: 'T-101', title: 'Pour Foundation Slab', description: 'Concrete work', status: 'In Progress', priority: 'Critical', phase: 'Substructure', assignee: 'Ramesh', startDate: '2024-05-01', dueDate: '2024-05-05', estCost: 45000, progress: 50, materialLink: 'Cement', estimatedMaterialQuantity: 50
  },
];

// Extend Mock Workers with LabourProfile specific fields if needed
const ENRICHED_WORKERS: LabourProfile[] = MOCK_WORKERS.map(w => ({
    ...w,
    mobile: '9876543210',
    aadhaar: 'XXXX',
    contractor: 'Direct',
    todayStatus: w.status === 'Present' ? 'P' : w.status === 'Absent' ? 'A' : 'P',
    otHours: 0,
    totalDaysWorked: 20,
    totalEarned: w.dailyWage * 20,
    totalAdvances: 5000,
    balance: (w.dailyWage * 20) - 5000,
    history: []
}));

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');

  // --- GLOBAL STATE ---
  const [materials, setMaterials] = useState<MaterialItem[]>(MOCK_MATERIALS);
  const [budgetPhases, setBudgetPhases] = useState<BudgetPhase[]>(INITIAL_BUDGET_PHASES);
  const [ledger, setLedger] = useState<LedgerEntry[]>(INITIAL_LEDGER);
  const [orders, setOrders] = useState<PurchaseOrder[]>(INITIAL_POS);
  const [tasks, setTasks] = useState<ConstructionTask[]>(INITIAL_TASKS);
  
  // Newly Lifted State
  const [issues, setIssues] = useState<Issue[]>(MOCK_ISSUES);
  const [workers, setWorkers] = useState<LabourProfile[]>(ENRICHED_WORKERS);
  const [materialTransactions, setMaterialTransactions] = useState<MaterialTransaction[]>([]);

  // --- RIPPLE HANDLERS ---

  // 1. Petty Cash -> Budget
  const handleRecordExpense = (entry: LedgerEntry) => {
    setLedger([...ledger, entry]);
    if (entry.type === 'Debit') {
       setBudgetPhases(prev => prev.map(phase => ({
          ...phase,
          items: phase.items.map(item => {
             if (item.description.includes('Overheads') && entry.category === 'Material') {
                return { ...item, actualCost: item.actualCost + entry.amount };
             }
             return item;
          })
       })));
    }
  };

  const handleAddFunds = (entry: LedgerEntry) => {
    setLedger([...ledger, entry]);
  };

  // 2. Procurement (PO) -> Inventory & Budget
  const handleUpdatePO = (updatedPO: PurchaseOrder) => {
    const oldPO = orders.find(o => o.poNumber === updatedPO.poNumber);
    setOrders(prev => prev.map(o => o.poNumber === updatedPO.poNumber ? updatedPO : o));

    // TRIGGER: When PO is APPROVED -> Update Budget Committed Cost
    if (updatedPO.status === 'Approved' && oldPO?.status !== 'Approved') {
        if (updatedPO.budgetCostCode) {
            setBudgetPhases(prev => prev.map(phase => ({
                ...phase,
                items: phase.items.map(item => {
                    if (item.costCode === updatedPO.budgetCostCode) {
                        const newCommitted = item.committedCost + updatedPO.amount;
                        alert(`BACKEND TRIGGER SIMULATION:\nPO ${updatedPO.poNumber} Approved.\nUpdated Budget Code ${item.costCode}:\nCommitted Cost increased by ₹${updatedPO.amount.toLocaleString()} to ₹${newCommitted.toLocaleString()}`);
                        return { ...item, committedCost: newCommitted };
                    }
                    return item;
                })
            })));
        } else {
            console.warn("PO Approved but no Budget Cost Code linked.");
        }
    }

    if (updatedPO.status === 'Closed' && oldPO?.status !== 'Closed') {
        const materialToUpdate = materials.find(m => updatedPO.items.includes(m.name) || m.name.includes(updatedPO.items));
        if (materialToUpdate) {
            const quantityToAdd = 500; 
            handleUpdateStock(materialToUpdate.id, materialToUpdate.stockLevel + quantityToAdd);
            alert(`RIPPLE EFFECT: PO Closed. Added ${quantityToAdd} ${materialToUpdate.unit} to ${materialToUpdate.name} inventory.`);
        }
    }
  };

  // 3. Inventory -> General Update
  const handleUpdateStock = (itemId: string, newStock: number) => {
    setMaterials(prev => prev.map(m => m.id === itemId ? { ...m, stockLevel: newStock } : m));
  };

  const handleAddMaterial = (item: MaterialItem) => {
    setMaterials([...materials, item]);
  };

  // 4. Tasks -> Inventory (Consumption)
  const handleUpdateTask = (updatedTask: ConstructionTask) => {
    const oldTask = tasks.find(t => t.id === updatedTask.id);

    // MATERIAL RECONCILIATION LOGIC
    // Trigger: Task Status changes to 'Done'
    if (updatedTask.status === 'Done' && oldTask?.status !== 'Done' && updatedTask.materialLink) {
        const materialToConsume = materials.find(m => m.name.includes(updatedTask.materialLink!));
        const requiredQty = updatedTask.estimatedMaterialQuantity || 50; // Default if not set

        if (materialToConsume) {
            // CHECK: Is Stock Sufficient?
            if (materialToConsume.stockLevel < requiredQty) {
                // ACTION: Prevent Update & Alert
                alert(`🚫 BLOCKING ACTION: Insufficient Stock!\n\nCannot mark task "${updatedTask.title}" as Complete.\n\nRequired: ${requiredQty} ${materialToConsume.unit}\nAvailable: ${materialToConsume.stockLevel} ${materialToConsume.unit}\n\nPlease procure materials first.`);
                return; // <--- This prevents the state update
            }
            
            // ACTION: Deduct Stock
            handleUpdateStock(materialToConsume.id, materialToConsume.stockLevel - requiredQty);
            alert(`✅ MATERIAL RECONCILIATION: Task Done.\n\nDeducted ${requiredQty} ${materialToConsume.unit} from ${materialToConsume.name}.\nRemaining Stock: ${materialToConsume.stockLevel - requiredQty} ${materialToConsume.unit}`);
        } else {
            console.warn(`Material link '${updatedTask.materialLink}' not found in inventory.`);
        }
    }

    // Only proceed if check passes
    setTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t));
  };

  const handleAddTask = (task: ConstructionTask) => {
    setTasks([...tasks, task]);
  };

  // 5. Issues & Labour Handlers
  const handleAddIssue = (issue: Issue) => setIssues([...issues, issue]);
  const handleUpdateIssue = (updatedIssue: Issue) => setIssues(prev => prev.map(i => i.id === updatedIssue.id ? updatedIssue : i));
  
  const handleUpdateWorker = (updatedWorker: LabourProfile) => setWorkers(prev => prev.map(w => w.id === updatedWorker.id ? updatedWorker : w));
  const handleAddWorker = (worker: LabourProfile) => setWorkers([...workers, worker]);

  // CRON JOB SIMULATION: Daily Labour Cost Update
  const runDailyLabourCostUpdate = () => {
    // 1. Calculate Total Daily Cost based on Attendance
    const todayCost = workers.reduce((total, worker) => {
        // Assuming 'Present' means full day wage
        if (worker.status === 'Present') {
            return total + worker.dailyWage;
        }
        return total;
    }, 0);

    if (todayCost === 0) {
        alert("CRON JOB SKIPPED: No workers present today.");
        return;
    }

    // 2. Update Budget 'Actual Cost'
    let updated = false;
    setBudgetPhases(prev => prev.map(phase => ({
        ...phase,
        items: phase.items.map(item => {
            // Target the 'Site Labour' budget item
            if (item.description.includes('Labour')) {
                updated = true;
                return { ...item, actualCost: item.actualCost + todayCost };
            }
            return item;
        })
    })));

    if (updated) {
        alert(`✅ CRON JOB EXECUTED: End of Day Process\n\nTotal Labour Cost Today: ₹${todayCost.toLocaleString()}\nAdded to 'Site Labour' Budget Actuals.`);
    } else {
        alert("⚠️ CRON JOB FAILED: Could not find 'Site Labour' budget item.");
    }
  };

  // 6. Material Consumption Handler (Manual Issue)
  const handleIssueMaterial = (transaction: MaterialTransaction) => {
    // 1. Deduct Stock
    setMaterials(prev => prev.map(m => {
        if (m.id === transaction.materialId) {
            const newStock = m.stockLevel - transaction.quantity;
            // Check Low Stock Alert
            if (newStock <= m.reorderLevel) {
                alert(`⚠️ LOW STOCK ALERT: ${m.name} is now below reorder level!`);
            }
            return { 
                ...m, 
                stockLevel: newStock,
                status: newStock <= 0 ? 'Out of Stock' : newStock <= m.reorderLevel ? 'Low Stock' : 'In Stock'
            };
        }
        return m;
    }));

    // 2. Record Transaction
    setMaterialTransactions([...materialTransactions, transaction]);

    // 3. Update Budget (Actual Spent)
    // Assuming '01-200' is the general material cost code, or we could map it dynamically
    // For this demo, we'll add it to "Site Overheads (Material)" which is 01-200
    setBudgetPhases(prev => prev.map(phase => ({
        ...phase,
        items: phase.items.map(item => {
            if (item.costCode === '01-200') { // Hardcoded for demo, normally dynamic
                return { ...item, actualCost: item.actualCost + transaction.cost };
            }
            return item;
        })
    })));

    alert(`✅ ISSUED: ${transaction.quantity} ${transaction.unit} of ${transaction.materialName}.\n💰 Cost: ₹${transaction.cost} added to Budget.`);
  };

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard': return <Dashboard materials={materials} tasks={tasks} />;
      case 'analytics': return <AnalyticsView />;
      case 'materials': return <MaterialsView 
                                  materials={materials} 
                                  tasks={tasks}
                                  onUpdateStock={handleUpdateStock} 
                                  onAddMaterial={handleAddMaterial} 
                                  onIssueMaterial={handleIssueMaterial}
                                />;
      
      // Pass props to LabourView
      case 'labour': return <LabourView workers={workers} onUpdateWorker={handleUpdateWorker} onAddWorker={handleAddWorker} onRunDailyJob={runDailyLabourCostUpdate} />;
      
      // Pass props to IssuesView
      case 'issues': return <IssuesView issues={issues} onAddIssue={handleAddIssue} onUpdateIssue={handleUpdateIssue} />;
      
      case 'petty-cash': return <PettyCashView ledger={ledger} onRecordExpense={handleRecordExpense} onAddFunds={handleAddFunds} />;
      case 'budget': return <BudgetView budgetPhases={budgetPhases} />;
      case 'procurement': return <ProcurementView orders={orders} onUpdateOrder={handleUpdatePO} />;
      case 'tasks': return <TasksView tasks={tasks} onUpdateTask={handleUpdateTask} onAddTask={handleAddTask} />;
      case 'documents': return <DocumentsView />;
      case 'schedule': return <ScheduleView />;
      case 'projects': return <ProjectsView onNavigate={setCurrentView} />;
      
      // New Chat Module
      case 'chat': return <ChatView 
                            materials={materials} 
                            budgetPhases={budgetPhases} 
                            tasks={tasks} 
                            issues={issues} 
                            workers={workers}
                            ledger={ledger}
                          />;
      
      case 'scan':
      case 'reports':
        return (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
                <div className="bg-slate-100 p-6 rounded-full mb-6">
                    <span className="text-4xl">🚧</span>
                </div>
                <h2 className="text-2xl font-bold text-slate-800 capitalize">{currentView} Module</h2>
                <p className="text-slate-500 mt-2 max-w-md">
                    This feature is currently under development for the ConstructFlow platform. 
                    Please check back later for updates.
                </p>
                <button 
                    onClick={() => setCurrentView('dashboard')}
                    className="mt-8 px-6 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
                >
                    Return to Dashboard
                </button>
            </div>
        );
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout currentView={currentView} onNavigate={setCurrentView}>
      {renderContent()}
    </Layout>
  );
};

export default App;
