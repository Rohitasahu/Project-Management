import React, { useState } from 'react';
import { 
  ShoppingCart, 
  FileText, 
  AlertTriangle, 
  IndianRupee, 
  Plus, 
  Search, 
  Filter, 
  CheckCircle2, 
  Clock, 
  Truck, 
  Phone, 
  Mail, 
  Star, 
  MapPin,
  ArrowRight,
  X,
  ChevronDown
} from 'lucide-react';
import { MOCK_MATERIALS } from '../constants';
import { PurchaseOrder } from '../types';

interface ProcurementIndent {
  id: string;
  material: string;
  quantity: string;
  unit: string;
  urgency: 'High' | 'Medium' | 'Low';
  requestedBy: string;
  date: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  project: string;
}

interface Vendor {
  id: string;
  name: string;
  category: string;
  contactPerson: string;
  phone: string;
  email: string;
  location: string;
  rating: number;
  status: 'Active' | 'Blacklisted';
}

const INITIAL_INDENTS: ProcurementIndent[] = [
  { id: 'IND-204', material: 'UltraTech Cement (PPC)', quantity: '500', unit: 'Bags', urgency: 'High', requestedBy: 'Amit Singh', date: '2024-05-20', status: 'Pending', project: 'Skyline Tower B' },
];

const MOCK_VENDORS: Vendor[] = [
  { id: 'V-001', name: 'Shree Balaji Traders', category: 'Cement & Aggregates', contactPerson: 'Rahul Gupta', phone: '+91 98765 43210', email: 'sales@balajibuild.com', location: 'Okhla Ind. Area, Delhi', rating: 4.5, status: 'Active' },
  { id: 'V-002', name: 'Jindal Steel Distributors', category: 'Steel & Metal', contactPerson: 'Vikram Jindal', phone: '+91 99887 76655', email: 'orders@jindalsteel.in', location: 'Faridabad, Haryana', rating: 4.8, status: 'Active' },
];

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
};

interface ProcurementViewProps {
  orders: PurchaseOrder[];
  onUpdateOrder: (po: PurchaseOrder) => void;
}

export const ProcurementView: React.FC<ProcurementViewProps> = ({ orders, onUpdateOrder }) => {
  const [activeTab, setActiveTab] = useState<'indents' | 'orders' | 'vendors'>('orders');
  const [indents, setIndents] = useState<ProcurementIndent[]>(INITIAL_INDENTS);
  
  const handlePOStatusChange = (po: PurchaseOrder, newStatus: PurchaseOrder['status']) => {
      onUpdateOrder({ ...po, status: newStatus });
  };

  return (
    <div className="space-y-6 pb-20 md:pb-0 relative">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Procurement</h2>
        <p className="text-slate-500 text-sm">Manage Indents, POs, and Vendors</p>
      </div>

      <div className="flex gap-6 border-b border-slate-200 pb-1 overflow-x-auto">
         <button onClick={() => setActiveTab('orders')} className={`pb-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'orders' ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>Purchase Orders</button>
         <button onClick={() => setActiveTab('indents')} className={`pb-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'indents' ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>Indents</button>
         <button onClick={() => setActiveTab('vendors')} className={`pb-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'vendors' ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>Vendor Directory</button>
      </div>

      {activeTab === 'orders' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
           <div className="overflow-x-auto">
              <table className="w-full text-left">
                 <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold">
                    <tr>
                       <th className="px-6 py-4">PO Number</th>
                       <th className="px-6 py-4">Vendor</th>
                       <th className="px-6 py-4 text-right">Amount (Inc. GST)</th>
                       <th className="px-6 py-4">Date Issued</th>
                       <th className="px-6 py-4 text-center">Status</th>
                       <th className="px-6 py-4 text-center">Actions</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-100 text-sm">
                    {orders.map((po) => (
                       <tr key={po.poNumber} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4">
                             <div className="font-bold text-slate-800">{po.poNumber}</div>
                             <div className="text-xs text-slate-500 mt-0.5 max-w-[150px] truncate" title={po.items}>{po.items}</div>
                          </td>
                          <td className="px-6 py-4 font-medium text-slate-700">{po.vendor}</td>
                          <td className="px-6 py-4 text-right font-bold text-slate-800">{formatCurrency(po.amount)}</td>
                          <td className="px-6 py-4 text-slate-600">{po.dateIssued}</td>
                          <td className="px-6 py-4 text-center">
                             <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${po.status === 'Sent' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' : po.status === 'Partially Received' ? 'bg-blue-50 text-blue-700 border-blue-200' : po.status === 'Closed' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-slate-50 text-slate-600 border-slate-200'}`}>
                                {po.status}
                             </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                             <select 
                                value={po.status}
                                onChange={(e) => handlePOStatusChange(po, e.target.value as PurchaseOrder['status'])}
                                className="text-xs font-bold text-slate-600 bg-slate-100 border border-slate-200 rounded px-2 py-1 outline-none focus:border-orange-500 cursor-pointer"
                             >
                                 <option value="Draft">Draft</option>
                                 <option value="Sent">Sent</option>
                                 <option value="Approved">Approved</option>
                                 <option value="Partially Received">Receiving</option>
                                 <option value="Closed">Closed</option>
                             </select>
                          </td>
                       </tr>
                    ))}
                 </tbody>
              </table>
           </div>
        </div>
      )}
      {/* Other tabs omitted for brevity */}
    </div>
  );
};
