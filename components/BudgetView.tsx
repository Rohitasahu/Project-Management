import React, { useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import {
  IndianRupee,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  FileText,
  CheckCircle2,
  XCircle,
  Clock,
  Filter,
  Download,
  Plus,
  ChevronDown,
  Briefcase
} from 'lucide-react';
import { BudgetPhase } from '../types';

interface ChangeOrder {
  id: string;
  description: string;
  reason: string;
  amount: number;
  date: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  requestedBy: string;
}

const CHANGE_ORDERS: ChangeOrder[] = [
  { id: 'CO-001', description: 'Extra Balcony Grill', reason: 'Client Request', amount: 85000, date: '2024-05-10', status: 'Approved', requestedBy: 'Amit Singh' },
  { id: 'CO-002', description: 'Premium Tile Upgrade (Lobby)', reason: 'Design Change', amount: 250000, date: '2024-05-15', status: 'Pending', requestedBy: 'Architect' },
  { id: 'CO-003', description: 'Rooftop Waterproofing Add-on', reason: 'Safety Requirement', amount: 120000, date: '2024-05-18', status: 'Rejected', requestedBy: 'Site Engineer' },
  { id: 'CO-004', description: 'Additional Power Points', reason: 'Client Request', amount: 45000, date: '2024-05-20', status: 'Pending', requestedBy: 'Abdul Khan' },
];

const CASH_FLOW_DATA = [
  { month: 'Jan', planned: 2000000, actual: 1800000 },
  { month: 'Feb', planned: 4500000, actual: 4600000 },
  { month: 'Mar', planned: 7500000, actual: 8000000 },
  { month: 'Apr', planned: 11000000, actual: 11200000 },
  { month: 'May', planned: 15000000, actual: 15290000 },
  { month: 'Jun', planned: 19000000, actual: null },
  { month: 'Jul', planned: 24000000, actual: null },
];

const formatCurrency = (value: number) => {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)} Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(2)} L`;
  return `₹${value.toLocaleString('en-IN')}`;
};

const getProgressBarColor = (percent: number) => {
  if (percent > 100) return 'bg-red-500';
  if (percent > 85) return 'bg-orange-500';
  return 'bg-green-500';
};

interface BudgetViewProps {
  budgetPhases: BudgetPhase[];
}

export const BudgetView: React.FC<BudgetViewProps> = ({ budgetPhases }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'change-orders'>('overview');
  const [expandedPhase, setExpandedPhase] = useState<string | null>(null);

  // --- Calculations ---
  let totalOriginal = 0;
  let totalRevised = 0;
  let totalActual = 0;
  let totalCommitted = 0;

  budgetPhases.forEach(phase => {
    phase.items.forEach(item => {
      totalOriginal += item.originalEstimate;
      totalRevised += item.revisedBudget;
      totalActual += item.actualCost;
      totalCommitted += item.committedCost;
    });
  });

  const projectedVariance = totalRevised - (totalActual + totalCommitted);
  const isOverBudget = projectedVariance < 0; 

  const togglePhase = (id: string) => {
    if (expandedPhase === id) setExpandedPhase(null);
    else setExpandedPhase(id);
  };

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      {/* FINANCIAL SNAPSHOT */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Budget */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="absolute right-0 top-0 p-3 opacity-10"><Briefcase className="w-24 h-24 text-blue-600" /></div>
          <div className="relative z-10">
            <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Total Revised Budget</p>
            <h3 className="text-2xl font-bold text-slate-800">{formatCurrency(totalRevised)}</h3>
            <p className="text-xs text-slate-400 mt-1">Original: {formatCurrency(totalOriginal)}</p>
          </div>
        </div>

        {/* Actual Spent */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="absolute right-0 top-0 p-3 opacity-10"><IndianRupee className="w-24 h-24 text-orange-600" /></div>
          <div className="relative z-10">
            <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Actual Spent</p>
            <h3 className="text-2xl font-bold text-slate-800">{formatCurrency(totalActual)}</h3>
            <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2">
               <div className="bg-orange-500 h-1.5 rounded-full" style={{ width: `${Math.min((totalActual / totalRevised) * 100, 100)}%` }}></div>
            </div>
            <p className="text-xs text-slate-400 mt-1">{(totalActual / totalRevised * 100).toFixed(1)}% Utilized</p>
          </div>
        </div>

        {/* Committed Cost */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden">
           <div className="absolute right-0 top-0 p-3 opacity-10"><FileText className="w-24 h-24 text-purple-600" /></div>
          <div className="relative z-10">
            <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Committed Cost (POs)</p>
            <h3 className="text-2xl font-bold text-slate-800">{formatCurrency(totalCommitted)}</h3>
            <p className="text-xs text-slate-400 mt-1">Pending Invoices</p>
          </div>
        </div>

        {/* Variance */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="absolute right-0 top-0 p-3 opacity-10">
            {isOverBudget ? <TrendingDown className="w-24 h-24 text-red-600" /> : <TrendingUp className="w-24 h-24 text-green-600" />}
          </div>
          <div className="relative z-10">
            <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Projected Variance</p>
            <h3 className={`text-2xl font-bold ${isOverBudget ? 'text-red-600' : 'text-green-600'}`}>{formatCurrency(Math.abs(projectedVariance))}</h3>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
              {isOverBudget ? <AlertCircle className="w-3 h-3 text-red-500" /> : <CheckCircle2 className="w-3 h-3 text-green-500" />}
              {isOverBudget ? 'Over Budget' : 'Under Budget'}
            </p>
          </div>
        </div>
      </div>

      {/* TABS */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-1">
         <div className="flex gap-6">
            <button onClick={() => setActiveTab('overview')} className={`pb-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'overview' ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>Budget Overview</button>
            <button onClick={() => setActiveTab('change-orders')} className={`pb-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'change-orders' ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>Change Orders</button>
         </div>
      </div>

      {/* CONTENT */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
           <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                 <table className="w-full text-left border-collapse">
                    <thead>
                       <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-bold border-b border-slate-200">
                          <th className="px-6 py-4">Cost Code & Desc</th>
                          <th className="px-6 py-4 text-right">Original Est.</th>
                          <th className="px-6 py-4 text-right">Revised Budget</th>
                          <th className="px-6 py-4 text-right">Actual Cost</th>
                          <th className="px-6 py-4 text-right">Variance</th>
                          <th className="px-6 py-4 w-32 text-center">% Spent</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                       {budgetPhases.map((phase) => (
                          <React.Fragment key={phase.id}>
                             <tr className="bg-slate-50/50 hover:bg-slate-100 cursor-pointer transition-colors" onClick={() => togglePhase(phase.id)}>
                                <td colSpan={6} className="px-6 py-3 font-bold text-slate-800 flex items-center gap-2">
                                   <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${expandedPhase === phase.id ? 'rotate-180' : ''}`} />
                                   {phase.name}
                                </td>
                             </tr>
                             {(expandedPhase === null || expandedPhase === phase.id) && phase.items.map((item) => {
                                const variance = item.revisedBudget - item.actualCost;
                                const percent = (item.actualCost / item.revisedBudget) * 100;
                                const isOver = item.actualCost > item.revisedBudget;
                                return (
                                   <tr key={item.id} className="hover:bg-slate-50 group transition-colors">
                                      <td className="px-6 py-4">
                                         <div className="font-bold text-slate-800">{item.description}</div>
                                         <div className="text-xs text-slate-400 font-mono mt-0.5">{item.costCode}</div>
                                      </td>
                                      <td className="px-6 py-4 text-right text-slate-500">{formatCurrency(item.originalEstimate)}</td>
                                      <td className="px-6 py-4 text-right font-medium text-slate-800">{formatCurrency(item.revisedBudget)}</td>
                                      <td className="px-6 py-4 text-right font-medium text-slate-800">{formatCurrency(item.actualCost)}</td>
                                      <td className={`px-6 py-4 text-right font-bold ${isOver ? 'text-red-600' : 'text-green-600'}`}>{formatCurrency(variance)}</td>
                                      <td className="px-6 py-4">
                                         <div className="flex items-center gap-2">
                                            <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                               <div className={`h-full rounded-full ${getProgressBarColor(percent)}`} style={{ width: `${Math.min(percent, 100)}%` }}></div>
                                            </div>
                                            <span className="text-xs font-bold text-slate-500 w-8 text-right">{percent.toFixed(0)}%</span>
                                         </div>
                                      </td>
                                   </tr>
                                );
                             })}
                          </React.Fragment>
                       ))}
                    </tbody>
                 </table>
              </div>
           </div>
           {/* Cash Flow Chart - Static for now */}
           <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                 <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-slate-400" />
                    Cash Flow S-Curve (Cumulative)
                 </h3>
              </div>
              <div className="h-72">
                 <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={CASH_FLOW_DATA} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                       <defs>
                          <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                             <stop offset="5%" stopColor="#f97316" stopOpacity={0.1}/>
                             <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                          </linearGradient>
                       </defs>
                       <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                       <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                       <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={(val) => `₹${val/100000}L`} />
                       <Tooltip formatter={(value: number) => formatCurrency(value)} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                       <Area type="monotone" dataKey="planned" stroke="#cbd5e1" strokeWidth={2} strokeDasharray="5 5" fill="transparent" />
                       <Area type="monotone" dataKey="actual" stroke="#f97316" strokeWidth={3} fill="url(#colorActual)" activeDot={{ r: 6 }} />
                    </AreaChart>
                 </ResponsiveContainer>
              </div>
           </div>
        </div>
      )}

      {activeTab === 'change-orders' && (
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CHANGE_ORDERS.map((order) => (
               <div key={order.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative">
                  <div className="flex justify-between items-start mb-3">
                     <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded-full">{order.id}</span>
                     <span className={`text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1 border ${order.status === 'Approved' ? 'bg-green-50 text-green-700 border-green-200' : order.status === 'Rejected' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-yellow-50 text-yellow-700 border-yellow-200'}`}>
                        {order.status === 'Approved' && <CheckCircle2 className="w-3 h-3" />}
                        {order.status === 'Rejected' && <XCircle className="w-3 h-3" />}
                        {order.status === 'Pending' && <Clock className="w-3 h-3" />}
                        {order.status}
                     </span>
                  </div>
                  <h4 className="font-bold text-slate-800 mb-1">{order.description}</h4>
                  <p className="text-xs text-slate-500 mb-4">{order.reason}</p>
                  <div className="flex items-end justify-between border-t border-slate-100 pt-3">
                     <div><p className="text-[10px] uppercase font-bold text-slate-400">Amount</p><p className="text-lg font-bold text-slate-800">{formatCurrency(order.amount)}</p></div>
                     <div className="text-right"><p className="text-[10px] uppercase font-bold text-slate-400">Requested By</p><p className="text-xs font-semibold text-slate-700">{order.requestedBy}</p><p className="text-[10px] text-slate-400">{order.date}</p></div>
                  </div>
               </div>
            ))}
            <button className="border-2 border-dashed border-slate-300 rounded-xl p-6 flex flex-col items-center justify-center text-slate-400 hover:text-orange-600 hover:border-orange-300 hover:bg-orange-50 transition-all group">
               <div className="w-12 h-12 rounded-full bg-slate-100 group-hover:bg-orange-100 flex items-center justify-center mb-3 transition-colors"><Plus className="w-6 h-6" /></div>
               <span className="font-bold text-sm">Create Change Order</span>
            </button>
         </div>
      )}
    </div>
  );
};
