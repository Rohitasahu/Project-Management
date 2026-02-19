import React, { useMemo } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend 
} from 'recharts';
import { 
  DollarSign, 
  Users, 
  AlertTriangle, 
  ArrowUpRight, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  TrendingUp,
  Calendar,
  Package,
  X,
  Siren
} from 'lucide-react';
import { MOCK_PROJECTS, MOCK_ISSUES, MOCK_WORKERS, MOCK_INDENTS } from '../constants';
import { MaterialItem, ConstructionTask } from '../types';

// Mock data for Material Consumption Trend (Static for demo)
const MATERIAL_TREND_DATA = [
  { day: 'Mon', Cement: 45, Steel: 12, Bricks: 15 },
  { day: 'Tue', Cement: 52, Steel: 18, Bricks: 12 },
  { day: 'Wed', Cement: 38, Steel: 15, Bricks: 20 },
  { day: 'Thu', Cement: 65, Steel: 25, Bricks: 28 },
  { day: 'Fri', Cement: 48, Steel: 22, Bricks: 25 },
  { day: 'Sat', Cement: 55, Steel: 30, Bricks: 18 },
  { day: 'Sun', Cement: 20, Steel: 8, Bricks: 5 },
];

interface DashboardProps {
  materials?: MaterialItem[];
  tasks?: ConstructionTask[];
}

export const Dashboard: React.FC<DashboardProps> = ({ materials = [], tasks = [] }) => {
  
  // LOGIC: Check Material Readiness for Upcoming Tasks
  const materialReadinessAlerts = useMemo(() => {
    const alerts: { task: string; material: string; shortage: number; date: string }[] = [];
    const today = new Date('2024-05-01'); // Mock Today
    const next7Days = new Date(today);
    next7Days.setDate(today.getDate() + 7);

    tasks.forEach(task => {
        const taskStart = new Date(task.startDate);
        // Check if task starts in next 7 days and is not done
        if (taskStart >= today && taskStart <= next7Days && task.status !== 'Done' && task.materialLink) {
            const material = materials.find(m => m.name.includes(task.materialLink!));
            const required = task.estimatedMaterialQuantity || 50;
            
            if (material && material.stockLevel < required) {
                alerts.push({
                    task: task.title,
                    material: material.name,
                    shortage: required - material.stockLevel,
                    date: task.startDate
                });
            }
        }
    });
    return alerts;
  }, [materials, tasks]);

  // 1. Calculate Metrics
  const totalBudget = MOCK_PROJECTS.reduce((acc, p) => acc + p.budget, 0);
  const totalSpent = MOCK_PROJECTS.reduce((acc, p) => acc + p.spent, 0);
  const budgetVariance = totalBudget - totalSpent;
  const variancePercent = (budgetVariance / totalBudget) * 100;
  
  const totalWorkers = MOCK_WORKERS.length;
  const activeWorkers = MOCK_WORKERS.filter(w => w.status === 'Present').length;
  const attendanceRate = Math.round((activeWorkers / totalWorkers) * 100);

  const criticalIssues = MOCK_ISSUES.filter(
    i => (i.priority === 'Critical' || i.priority === 'High') && i.status === 'Open'
  ).length;

  const lowStockItems = materials.filter(
    m => m.status === 'Low Stock' || m.stockLevel <= m.reorderLevel
  );

  const pendingIndents = MOCK_INDENTS.filter(i => i.status === 'Pending');

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      
      {/* CRITICAL ALERTS SECTION */}
      {materialReadinessAlerts.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 animate-pulse-slow">
            <div className="flex items-start gap-3">
                <div className="p-2 bg-red-100 text-red-600 rounded-full">
                    <Siren className="w-6 h-6" />
                </div>
                <div className="flex-1">
                    <h3 className="text-red-800 font-bold text-lg">Critical Material Shortage Alert</h3>
                    <p className="text-red-600 text-sm mb-3">The following upcoming tasks (Next 7 Days) are at risk due to insufficient material stock:</p>
                    <div className="space-y-2">
                        {materialReadinessAlerts.map((alert, idx) => (
                            <div key={idx} className="bg-white/60 p-2 rounded border border-red-100 flex justify-between items-center text-sm">
                                <div>
                                    <span className="font-bold text-slate-800">{alert.task}</span>
                                    <span className="text-slate-500 mx-2">|</span>
                                    <span className="text-slate-600">Starts: {alert.date}</span>
                                </div>
                                <div className="text-red-700 font-bold">
                                    Shortage: {alert.shortage} units of {alert.material}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
      )}

      {/* 
        ========================================
        TOP ROW: KEY METRICS 
        ========================================
      */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Metric 1: Budget Variance */}
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between h-32">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Budget Variance</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">
                ${(budgetVariance / 1000000).toFixed(2)}M
              </h3>
            </div>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-md">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <span className="flex items-center text-xs font-bold text-green-600 bg-green-50 px-1.5 py-0.5 rounded">
              <ArrowUpRight className="w-3 h-3 mr-1" />
              {variancePercent.toFixed(1)}%
            </span>
            <span className="text-xs text-slate-400">Remaining</span>
          </div>
        </div>

        {/* Metric 2: Labour Count */}
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between h-32">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Labour Force</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">
                {activeWorkers} <span className="text-slate-400 text-lg font-normal">/ {totalWorkers}</span>
              </h3>
            </div>
            <div className="p-2 bg-orange-50 text-orange-600 rounded-md">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
               <div className="h-full bg-orange-500 rounded-full" style={{ width: `${attendanceRate}%` }}></div>
            </div>
            <span className="text-xs font-bold text-slate-600">{attendanceRate}% Active</span>
          </div>
        </div>

        {/* Metric 3: Critical Issues */}
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between h-32">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">High Priority Issues</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">
                {criticalIssues}
              </h3>
            </div>
            <div className="p-2 bg-red-50 text-red-600 rounded-md">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-xs text-red-600 bg-red-50 px-2 py-0.5 rounded font-medium flex items-center">
              <AlertCircle className="w-3 h-3 mr-1" /> Action Required
            </span>
          </div>
        </div>
      </div>

      {/* 
        ========================================
        MIDDLE ROW: VISUALS (HIDDEN ON MOBILE)
        ========================================
      */}
      <div className="hidden md:grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Material Consumption */}
        <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-slate-400" />
              Material Consumption Trend
            </h3>
            <select className="text-xs border border-slate-200 rounded p-1 text-slate-600 outline-none">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MATERIAL_TREND_DATA} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid stroke="#f1f5f9" strokeDasharray="3 3" vertical={false} />
                <XAxis 
                  dataKey="day" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12 }} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12 }} 
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                <Line type="monotone" dataKey="Cement" stroke="#f97316" strokeWidth={3} dot={{ r: 4, fill: '#f97316', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="Steel" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Project Progress (Timeline Summary) */}
        <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-slate-400" />
              Project Progress
            </h3>
          </div>
          <div className="space-y-6">
            {MOCK_PROJECTS.map((project) => (
              <div key={project.id} className="relative">
                <div className="flex justify-between items-end mb-2">
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">{project.name}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">{project.location} • Started {project.startDate}</p>
                  </div>
                  <span className={`text-xs font-bold px-2 py-1 rounded ${
                    project.status === 'Delayed' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'
                  }`}>
                    {project.status}
                  </span>
                </div>
                
                {/* Timeline Bar Background */}
                <div className="h-4 bg-slate-100 rounded-full w-full overflow-hidden relative">
                  {/* Progress Fill */}
                  <div 
                    className={`absolute top-0 left-0 h-full rounded-full transition-all duration-1000 ${
                       project.status === 'Delayed' ? 'bg-red-500' : 'bg-green-500'
                    }`} 
                    style={{ width: `${project.progress}%` }}
                  ></div>
                  
                  {/* Stripes for texture (Industrial feel) */}
                  <div className="absolute inset-0 w-full h-full opacity-10 bg-[linear-gradient(45deg,rgba(0,0,0,0.1)_25%,transparent_25%,transparent_50%,rgba(0,0,0,0.1)_50%,rgba(0,0,0,0.1)_75%,transparent_75%,transparent)] bg-[length:1rem_1rem]"></div>
                </div>

                <div className="flex justify-between mt-2 text-xs font-medium text-slate-500">
                  <span>0%</span>
                  <span className="text-slate-800 font-bold">{project.progress}% Complete</span>
                  <span>100%</span>
                </div>
              </div>
            ))}

            {/* Placeholder for future projects */}
            <div className="p-4 border border-dashed border-slate-200 rounded-lg text-center">
              <p className="text-xs text-slate-400">Next Phase: City Mall Foundation (Starts Jun 15)</p>
            </div>
          </div>
        </div>
      </div>

      {/* 
        ========================================
        BOTTOM ROW: ACTION ITEMS 
        ========================================
      */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Recent Alerts (Inventory) */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
             <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wide flex items-center gap-2">
               <AlertTriangle className="w-4 h-4 text-orange-500" />
               Critical Stock Alerts
             </h3>
             <span className="text-xs font-bold bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">{lowStockItems.length}</span>
          </div>
          <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
            {lowStockItems.length > 0 ? lowStockItems.map((item) => (
              <div key={item.id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between group">
                <div className="flex items-center gap-3">
                   <div className="w-8 h-8 rounded bg-red-50 flex items-center justify-center text-red-600">
                      <Package className="w-4 h-4" />
                   </div>
                   <div>
                      <p className="text-sm font-bold text-slate-800">{item.name}</p>
                      <p className="text-xs text-slate-500">Stock: <span className="font-semibold text-red-600">{item.stockLevel} {item.unit}</span> (Reorder: {item.reorderLevel})</p>
                   </div>
                </div>
                <button className="text-xs font-bold text-blue-600 border border-blue-200 px-3 py-1.5 rounded hover:bg-blue-50 transition-colors">
                  Order Now
                </button>
              </div>
            )) : (
              <div className="p-8 text-center text-slate-400 text-sm">All systems normal. No stock alerts.</div>
            )}
          </div>
        </div>

        {/* Pending Approvals */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
             <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wide flex items-center gap-2">
               <Clock className="w-4 h-4 text-blue-500" />
               Pending Approvals
             </h3>
             <span className="text-xs font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">{pendingIndents.length}</span>
          </div>
          <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
             {pendingIndents.length > 0 ? pendingIndents.map((indent) => (
               <div key={indent.id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-slate-500">{indent.id}</span>
                      <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded uppercase tracking-wider">Purchase Order</span>
                    </div>
                    <p className="text-sm font-medium text-slate-900">{indent.materialName} ({indent.quantity} units)</p>
                    <p className="text-xs text-slate-500 mt-0.5">Requested by {indent.requestedBy} • {indent.date}</p>
                  </div>
                  <div className="flex gap-2">
                    <button className="p-1.5 text-green-600 hover:bg-green-50 rounded transition-colors" title="Approve">
                       <CheckCircle2 className="w-5 h-5" />
                    </button>
                    <button className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors" title="Reject">
                       <X className="w-5 h-5" />
                    </button>
                  </div>
               </div>
             )) : (
              <div className="p-8 text-center text-slate-400 text-sm">No pending approvals.</div>
             )}
          </div>
        </div>

      </div>
    </div>
  );
};