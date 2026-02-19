import React, { useState } from 'react';
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  PieChart,
  Pie,
  Cell,
  LineChart
} from 'recharts';
import {
  Download,
  Calendar,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  DollarSign,
  Activity,
  HardHat,
  ChevronDown,
  Clock,
  Package,
  Wallet,
  AlertOctagon,
  Scale,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { MOCK_MATERIALS } from '../constants';

// --- MOCK DATA ---

// Overview & General
const FINANCIAL_DATA = [
  { month: 'Jan', planned: 4000000, actual: 3800000, earned: 3900000 },
  { month: 'Feb', planned: 8500000, actual: 8700000, earned: 8400000 },
  { month: 'Mar', planned: 12500000, actual: 13200000, earned: 12000000 },
  { month: 'Apr', planned: 18000000, actual: 17500000, earned: 17800000 },
  { month: 'May', planned: 24000000, actual: 23800000, earned: 23500000 },
  { month: 'Jun', planned: 30000000, actual: 31500000, earned: 29000000 },
];

const MATERIAL_CONSUMPTION = [
  { name: 'Cement (Bags)', estimated: 1200, actual: 1350 },
  { name: 'Steel (Tons)', estimated: 45, actual: 42 },
  { name: 'Sand (cft)', estimated: 5000, actual: 5200 },
  { name: 'Bricks (Pcs)', estimated: 25000, actual: 28000 },
];

const LABOUR_DISTRIBUTION = [
  { name: 'Masons', value: 35, color: '#f97316' }, // Orange
  { name: 'Helpers', value: 65, color: '#94a3b8' }, // Slate 400
  { name: 'Electricians', value: 12, color: '#3b82f6' }, // Blue
  { name: 'Plumbers', value: 8, color: '#10b981' }, // Emerald
  { name: 'Carpenters', value: 15, color: '#8b5cf6' }, // Violet
];

const VARIANCE_DATA = [
  { id: 'T-101', task: 'Foundation Pouring', budget: 1500000, actual: 1650000, variance: -150000, status: 'Over Budget' },
  { id: 'T-102', task: 'Ground Floor Brickwork', budget: 850000, actual: 820000, variance: 30000, status: 'Under Budget' },
  { id: 'T-103', task: 'Electrical Cabling L1', budget: 450000, actual: 510000, variance: -60000, status: 'Over Budget' },
  { id: 'T-104', task: 'Plumbing Rough-in', budget: 320000, actual: 325000, variance: -5000, status: 'On Track' },
  { id: 'T-105', task: 'Site Cleanup (May)', budget: 50000, actual: 45000, variance: 5000, status: 'Under Budget' },
];

// Financials Tab Specific
const BUDGET_BREAKDOWN = [
  { name: 'Materials', value: 45, color: '#f97316' },
  { name: 'Labour', value: 30, color: '#3b82f6' },
  { name: 'Overhead', value: 10, color: '#64748b' },
  { name: 'Equipment', value: 15, color: '#8b5cf6' },
];

const CASH_FLOW_DATA = [
  { month: 'Jan', inflow: 45, outflow: 38 },
  { month: 'Feb', inflow: 52, outflow: 48 },
  { month: 'Mar', inflow: 48, outflow: 50 },
  { month: 'Apr', inflow: 60, outflow: 55 },
  { month: 'May', inflow: 58, outflow: 52 },
  { month: 'Jun', inflow: 65, outflow: 60 },
];

// Labour Tab Specific
const ATTENDANCE_TREND = [
  { day: '1', workers: 42 }, { day: '5', workers: 45 },
  { day: '10', workers: 40 }, { day: '15', workers: 48 },
  { day: '20', workers: 46 }, { day: '25', workers: 44 },
  { day: '30', workers: 45 },
];

// Reconciliation Tab Specific
const RECONCILIATION_DATA = [
  {
    id: 'REC-101',
    item: 'Cement (PPC)',
    workDone: '100 m³ Concrete',
    theoretical: 800,
    actual: 850,
    unit: 'Bags',
    variance: -50,
    wastagePercent: 6.25,
    status: 'Critical'
  },
  {
    id: 'REC-102',
    item: 'Steel Rebar (12mm)',
    workDone: '2,000 Sq.ft Slab',
    theoretical: 5000,
    actual: 5100,
    unit: 'kg',
    variance: -100,
    wastagePercent: 2.0,
    status: 'Acceptable'
  },
  {
    id: 'REC-103',
    item: 'River Sand',
    workDone: '5,000 Sq.ft Plastering',
    theoretical: 2500,
    actual: 2800,
    unit: 'cft',
    variance: -300,
    wastagePercent: 12.0,
    status: 'Critical'
  },
  {
    id: 'REC-104',
    item: 'Red Bricks',
    workDone: '1,000 Sq.ft Wall (9")',
    theoretical: 8000,
    actual: 8100,
    unit: 'Pcs',
    variance: -100,
    wastagePercent: 1.25,
    status: 'Good'
  }
];

export const AnalyticsView: React.FC = () => {
  const [activeTab, setActiveTab] = useState('Overview');
  const [dateRange, setDateRange] = useState('Last 30 Days');

  // --- RENDER FUNCTIONS ---

  const renderOverview = () => (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
         {/* Cost Variance */}
         <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
               <div className="p-2 bg-red-50 text-red-600 rounded-lg">
                  <DollarSign className="w-5 h-5" />
               </div>
               <span className="flex items-center text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded">
                  <TrendingDown className="w-3 h-3 mr-1" /> 4.2%
               </span>
            </div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Cost Variance (CV)</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">-₹15.2L</h3>
            <p className="text-xs text-slate-400 mt-1">Budget vs Actuals</p>
         </div>

         {/* Schedule Performance */}
         <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
               <div className="p-2 bg-orange-50 text-orange-600 rounded-lg">
                  <Activity className="w-5 h-5" />
               </div>
               <span className="flex items-center text-xs font-bold text-orange-600 bg-orange-50 px-2 py-1 rounded">
                  SPI: 0.92
               </span>
            </div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Schedule Performance</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">Behind Schedule</h3>
            <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3">
               <div className="bg-orange-500 h-1.5 rounded-full" style={{ width: '92%' }}></div>
            </div>
         </div>

         {/* Safety Incidents */}
         <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
               <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                  <AlertTriangle className="w-5 h-5" />
               </div>
               <span className="text-xs font-bold text-slate-500">Last 30 Days</span>
            </div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Safety Incidents</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">2 <span className="text-sm font-normal text-slate-400">Open</span></h3>
            <p className="text-xs text-slate-400 mt-1">Zero fatalities recorded</p>
         </div>

         {/* Man Hours */}
         <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
               <div className="p-2 bg-green-50 text-green-600 rounded-lg">
                  <HardHat className="w-5 h-5" />
               </div>
               <span className="flex items-center text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded">
                  <TrendingUp className="w-3 h-3 mr-1" /> +12%
               </span>
            </div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Total Man-Hours</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">1,250 hrs</h3>
            <p className="text-xs text-slate-400 mt-1">This week</p>
         </div>
      </div>

      {/* Main Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         {/* Financial EVM Chart */}
         <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-800 mb-6">Earned Value Analysis (EVM)</h3>
            <div className="h-72">
               <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={FINANCIAL_DATA} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                     <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                     <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                     <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={(value: number) => `₹${value / 100000}L`} />
                     <Tooltip 
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        formatter={(value: number) => `₹${(value / 100000).toFixed(1)}L`}
                     />
                     <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                     <Bar dataKey="planned" name="Planned Value" fill="#cbd5e1" radius={[4, 4, 0, 0]} barSize={20} />
                     <Bar dataKey="actual" name="Actual Cost" fill="#f97316" radius={[4, 4, 0, 0]} barSize={20} />
                     <Line type="monotone" dataKey="earned" name="Earned Value" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} />
                  </ComposedChart>
               </ResponsiveContainer>
            </div>
         </div>

         {/* Labour Distribution */}
         <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-800 mb-6">Workforce Distribution</h3>
            <div className="h-72 flex items-center justify-center">
               <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                     <Pie
                        data={LABOUR_DISTRIBUTION}
                        cx="50%"
                        cy="50%"
                        innerRadius={80}
                        outerRadius={110}
                        paddingAngle={5}
                        dataKey="value"
                     >
                        {LABOUR_DISTRIBUTION.map((entry, index) => (
                           <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                        ))}
                     </Pie>
                     <Tooltip 
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                     />
                     <Legend 
                        layout="vertical" 
                        verticalAlign="middle" 
                        align="right"
                        iconType="circle"
                     />
                  </PieChart>
               </ResponsiveContainer>
            </div>
         </div>
      </div>

      {/* Material Consumption & Variance Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         {/* Material Chart */}
         <div className="lg:col-span-1 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-800 mb-6">Material Consumption</h3>
            <div className="h-64">
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={MATERIAL_CONSUMPTION} layout="vertical" margin={{ top: 0, right: 30, left: 40, bottom: 0 }}>
                     <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                     <XAxis type="number" hide />
                     <YAxis dataKey="name" type="category" width={80} tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                     <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                     <Bar dataKey="estimated" name="Est." fill="#cbd5e1" radius={[0, 4, 4, 0]} barSize={10} />
                     <Bar dataKey="actual" name="Actual" fill="#0f172a" radius={[0, 4, 4, 0]} barSize={10} />
                  </BarChart>
               </ResponsiveContainer>
            </div>
         </div>

         {/* Variance Table */}
         <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
               <h3 className="font-bold text-slate-800">Budget Variance Report</h3>
               <button className="text-xs font-bold text-orange-600 hover:text-orange-700">View All</button>
            </div>
            <div className="overflow-x-auto">
               <table className="w-full text-left">
                  <thead className="bg-slate-50">
                     <tr>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Task</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-right">Budget</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-right">Actual</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-right">Variance</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-center">Status</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                     {VARIANCE_DATA.map((row) => (
                        <tr key={row.id} className="hover:bg-slate-50">
                           <td className="px-6 py-4">
                              <p className="text-sm font-bold text-slate-800">{row.task}</p>
                              <p className="text-xs text-slate-400">{row.id}</p>
                           </td>
                           <td className="px-6 py-4 text-sm text-slate-600 text-right">₹{(row.budget/1000).toFixed(0)}k</td>
                           <td className="px-6 py-4 text-sm text-slate-600 text-right">₹{(row.actual/1000).toFixed(0)}k</td>
                           <td className={`px-6 py-4 text-sm font-bold text-right ${row.variance < 0 ? 'text-red-600' : 'text-green-600'}`}>
                              {row.variance < 0 ? '-' : '+'}₹{(Math.abs(row.variance)/1000).toFixed(0)}k
                           </td>
                           <td className="px-6 py-4 text-center">
                              <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                                 row.status === 'Over Budget' ? 'bg-red-100 text-red-700' :
                                 row.status === 'Under Budget' ? 'bg-green-100 text-green-700' :
                                 'bg-blue-100 text-blue-700'
                              }`}>
                                 {row.status}
                              </span>
                           </td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
         </div>
      </div>
    </div>
  );

  const renderFinancials = () => (
    <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Budget Breakdown Pie Chart */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="font-bold text-slate-800 mb-6">Budget Allocation</h3>
                <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={BUDGET_BREAKDOWN}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={100}
                                paddingAngle={2}
                                dataKey="value"
                            >
                                {BUDGET_BREAKDOWN.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip formatter={(value: number) => `${value}%`} />
                            <Legend layout="vertical" verticalAlign="middle" align="right" />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Monthly Cash Flow Bar Chart */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="font-bold text-slate-800 mb-6">Monthly Cash Flow</h3>
                <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={CASH_FLOW_DATA} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={(val: number) => `₹${val}L`} />
                            <Tooltip 
                                cursor={{ fill: '#f8fafc' }}
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                formatter={(value: number) => `₹${value} Lakhs`}
                            />
                            <Legend wrapperStyle={{ paddingTop: '20px' }} />
                            <Bar dataKey="inflow" name="Cash In" fill="#10b981" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="outflow" name="Cash Out" fill="#ef4444" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    </div>
  );

  const renderLabour = () => (
    <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             {/* Overtime KPI Card */}
             <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                   <div className="flex justify-between items-start mb-2">
                       <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Overtime Hours</p>
                       <Clock className="w-5 h-5 text-orange-500" />
                   </div>
                   <h3 className="text-3xl font-bold text-slate-900">450 hrs</h3>
                   <p className="text-xs text-slate-400 mt-1">This Month</p>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-100">
                    <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2 py-1 rounded">
                        High Usage
                    </span>
                </div>
             </div>

             {/* Attendance Trend Chart */}
             <div className="md:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="font-bold text-slate-800 mb-6">Worker Attendance (Last 30 Days)</h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={ATTENDANCE_TREND}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} label={{ value: 'Day of Month', position: 'insideBottom', offset: -5, fontSize: 10, fill: '#94a3b8' }} />
                            <YAxis domain={[0, 60]} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                            <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                            <Line type="monotone" dataKey="workers" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
             </div>
        </div>
    </div>
  );

  const renderMaterials = () => {
    const lowStockItems = MOCK_MATERIALS.filter(m => m.status === 'Low Stock' || m.stockLevel <= m.reorderLevel);

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Top Consumed Materials */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="font-bold text-slate-800 mb-6">Top 5 Consumed Materials</h3>
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={MATERIAL_CONSUMPTION} layout="vertical" margin={{ top: 0, right: 30, left: 40, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                <Bar dataKey="actual" name="Consumption" fill="#0f172a" radius={[0, 4, 4, 0]} barSize={20} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Low Stock Alerts */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                        <h3 className="font-bold text-slate-800 flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 text-red-500" />
                            Low Stock Alerts
                        </h3>
                        <span className="text-xs font-bold bg-red-100 text-red-700 px-2 py-0.5 rounded-full">{lowStockItems.length} Items</span>
                    </div>
                    <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                        {lowStockItems.length > 0 ? lowStockItems.map((item) => (
                        <div key={item.id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between group">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center text-red-600">
                                    <Package className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-slate-800">{item.name}</p>
                                    <p className="text-xs text-slate-500">Current: <span className="font-bold text-red-600">{item.stockLevel} {item.unit}</span></p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-slate-400">Reorder Level</p>
                                <p className="text-sm font-medium text-slate-700">{item.reorderLevel} {item.unit}</p>
                            </div>
                        </div>
                        )) : (
                            <div className="p-8 text-center text-slate-400 text-sm">No low stock alerts.</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
  };

  const renderReconciliation = () => (
    <div className="space-y-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <Scale className="w-5 h-5 text-orange-500" />
                    Material Reconciliation Report
                </h3>
                <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded flex items-center gap-1">
                        <AlertOctagon className="w-3 h-3 text-red-500" /> Threshold: 5% Wastage
                    </span>
                    <button className="text-xs font-bold text-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded transition-colors border border-blue-200">
                        Export Report
                    </button>
                </div>
            </div>
            
            <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-bold border-b border-slate-200">
                            <th className="px-6 py-4">Item (Material)</th>
                            <th className="px-6 py-4">Work Done</th>
                            <th className="px-6 py-4 text-right">Theoretical Qty</th>
                            <th className="px-6 py-4 text-right">Actual Issued</th>
                            <th className="px-6 py-4 text-right">Variance</th>
                            <th className="px-6 py-4 text-center">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                        {RECONCILIATION_DATA.map((row) => {
                            const isCritical = row.wastagePercent > 5;
                            return (
                                <tr key={row.id} className={`hover:bg-slate-50 transition-colors ${isCritical ? 'bg-red-50/50' : ''}`}>
                                    <td className="px-6 py-4">
                                        <div className="font-bold text-slate-800">{row.item}</div>
                                        <div className="text-xs text-slate-400 mt-0.5">{row.id}</div>
                                    </td>
                                    <td className="px-6 py-4 font-medium text-slate-700">
                                        {row.workDone}
                                    </td>
                                    <td className="px-6 py-4 text-right text-slate-600">
                                        {row.theoretical.toLocaleString()} {row.unit}
                                    </td>
                                    <td className="px-6 py-4 text-right font-bold text-slate-800">
                                        {row.actual.toLocaleString()} {row.unit}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className={`font-bold ${isCritical ? 'text-red-600' : 'text-green-600'}`}>
                                            {row.variance} {row.unit}
                                        </div>
                                        <div className={`text-xs ${isCritical ? 'text-red-500' : 'text-green-500'}`}>
                                            ({Math.abs(row.wastagePercent)}% Loss)
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        {isCritical ? (
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-200">
                                                <AlertOctagon className="w-3 h-3" /> Critical Wastage
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200">
                                                <CheckCircle2 className="w-3 h-3" /> Acceptable
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            <div className="mt-4 p-3 bg-blue-50 border border-blue-100 rounded-lg text-xs text-blue-800 flex gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <p>
                    <strong>Tip:</strong> Theoretical consumption is calculated based on standard coefficients (e.g., 8 bags cement per m³ M25 concrete). 
                    Investigate site mix ratios or theft if variance exceeds 5% consistently.
                </p>
            </div>
        </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'Financials':
        return renderFinancials();
      case 'Labour':
        return renderLabour();
      case 'Materials':
        return renderMaterials();
      case 'Reconciliation':
        return renderReconciliation();
      default:
        return renderOverview();
    }
  };

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">Project Analytics</h2>
           <p className="text-slate-500 text-sm">Performance metrics and EVM analysis</p>
        </div>
        <div className="flex flex-wrap gap-3 w-full md:w-auto">
           <div className="relative">
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="appearance-none bg-white border border-slate-300 text-slate-700 py-2 pl-4 pr-10 rounded-lg text-sm font-medium focus:outline-none focus:border-orange-500 shadow-sm cursor-pointer"
              >
                 <option>Last 30 Days</option>
                 <option>Last Quarter</option>
                 <option>Year to Date</option>
              </select>
              <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
           </div>
           <button className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/10">
              <Download className="w-4 h-4" /> Export Report
           </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200">
         {/* Mobile Dropdown */}
         <div className="md:hidden mb-4 relative">
            <select
               value={activeTab}
               onChange={(e) => setActiveTab(e.target.value)}
               className="w-full p-3 bg-white border border-slate-200 rounded-lg text-slate-800 font-bold appearance-none shadow-sm focus:border-orange-500 outline-none"
            >
               <option>Overview</option>
               <option>Financials</option>
               <option>Labour</option>
               <option>Materials</option>
               <option>Reconciliation</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
         </div>
         {/* Desktop Tabs */}
         <div className="hidden md:flex gap-8">
            {['Overview', 'Financials', 'Labour', 'Materials', 'Reconciliation'].map((tab) => (
               <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-3 text-sm font-bold border-b-2 transition-colors ${
                     activeTab === tab
                     ? 'border-orange-500 text-orange-600'
                     : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
               >
                  {tab}
               </button>
            ))}
         </div>
      </div>

      {/* Main Content Area */}
      {renderContent()}
    </div>
  );
};