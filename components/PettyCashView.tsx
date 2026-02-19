import React, { useState } from 'react';
import { 
  Plus, 
  Receipt, 
  Download, 
  AlertCircle, 
  CheckCircle2, 
  X, 
  ArrowDownLeft,
  ArrowUpRight,
  FileText,
  Paperclip,
  Camera,
  Lock,
  Filter
} from 'lucide-react';
import { LedgerEntry } from '../types';

interface PettyCashViewProps {
  ledger: LedgerEntry[];
  onRecordExpense: (entry: LedgerEntry) => void;
  onAddFunds: (entry: LedgerEntry) => void;
}

export const PettyCashView: React.FC<PettyCashViewProps> = ({ ledger, onRecordExpense, onAddFunds }) => {
  const [isAddFundsOpen, setIsAddFundsOpen] = useState(false);
  const [isExpenseOpen, setIsExpenseOpen] = useState(false);

  // Forms State
  const [fundsForm, setFundsForm] = useState({
    amount: '',
    source: 'Head Office',
    mode: 'Cash',
    reference: '',
    date: new Date().toISOString().split('T')[0]
  });

  const [expenseForm, setExpenseForm] = useState({
    amount: '',
    description: '',
    category: 'Material',
    spender: '',
    date: new Date().toISOString().split('T')[0]
  });

  // Derived State
  const currentBalance = ledger.length > 0 ? ledger[ledger.length - 1].balanceAfter : 0;
  const totalIn = ledger.filter(t => t.type === 'Credit').reduce((acc, t) => acc + t.amount, 0);
  const totalOut = ledger.filter(t => t.type === 'Debit').reduce((acc, t) => acc + t.amount, 0);
  const isLowBalance = currentBalance < 5000;

  // --- Handlers ---

  const handleAddFundsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(fundsForm.amount);
    if (!amount) return;

    const newEntry: LedgerEntry = {
      id: `TX-${Date.now()}`,
      type: 'Credit',
      date: fundsForm.date,
      description: `Funds Received from ${fundsForm.source}`,
      category: 'Funds In',
      amount: amount,
      balanceAfter: currentBalance + amount,
      spenderOrSource: fundsForm.source,
      mode: fundsForm.mode as any,
      referenceId: fundsForm.reference
    };

    onAddFunds(newEntry);
    setIsAddFundsOpen(false);
    setFundsForm({ amount: '', source: 'Head Office', mode: 'Cash', reference: '', date: new Date().toISOString().split('T')[0] });
  };

  const handleRecordExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(expenseForm.amount);
    if (!amount) return;

    const newEntry: LedgerEntry = {
      id: `TX-${Date.now()}`,
      type: 'Debit',
      date: expenseForm.date,
      voucherNo: `VCH-${100 + ledger.length + 1}`,
      description: expenseForm.description,
      category: expenseForm.category,
      amount: amount,
      balanceAfter: currentBalance - amount,
      spenderOrSource: expenseForm.spender || 'Site Admin',
      receiptUrl: 'placeholder'
    };

    onRecordExpense(newEntry);
    setIsExpenseOpen(false);
    setExpenseForm({ amount: '', description: '', category: 'Material', spender: '', date: new Date().toISOString().split('T')[0] });
  };

  const handleCloseBook = () => {
    if(confirm("Are you sure you want to close the weekly book? This will freeze current entries and generate a report.")) {
      alert("Weekly Cash Book Closed. Report generated: WK-MAY-02.pdf");
    }
  };

  return (
    <div className="space-y-6 relative h-full flex flex-col pb-20 md:pb-0">
        {/* TOP ROW: WALLET & SUMMARY */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 shrink-0">
            <div className={`md:col-span-2 rounded-xl p-6 border shadow-sm relative overflow-hidden transition-all duration-300 flex flex-col sm:flex-row justify-between items-start sm:items-center ${
                isLowBalance ? 'bg-red-50 border-red-200' : 'bg-white border-slate-200'
            }`}>
                <div>
                    <h2 className={`text-xs font-bold uppercase tracking-wider mb-1 ${isLowBalance ? 'text-red-600' : 'text-slate-500'}`}>
                        Cash In Hand
                    </h2>
                    <div className="flex items-center gap-3">
                        <span className={`text-4xl font-bold ${isLowBalance ? 'text-red-700' : 'text-slate-800'}`}>
                            ₹{currentBalance.toLocaleString('en-IN')}
                        </span>
                        {isLowBalance && (
                           <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                              <AlertCircle className="w-3 h-3" /> Low Balance
                           </span>
                        )}
                    </div>
                    <p className="text-xs text-slate-400 mt-2">Last updated: Today</p>
                </div>

                <div className="flex gap-3 mt-4 sm:mt-0 w-full sm:w-auto">
                    <button onClick={() => setIsAddFundsOpen(true)} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-lg text-sm font-bold shadow-lg shadow-green-600/20 transition-all">
                        <Plus className="w-4 h-4" /> Add Funds
                    </button>
                    <button onClick={() => setIsExpenseOpen(true)} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-4 py-3 rounded-lg text-sm font-bold shadow-lg shadow-slate-900/20 transition-all">
                        <Receipt className="w-4 h-4" /> Record Expense
                    </button>
                </div>
            </div>

            <div className="bg-slate-800 rounded-xl p-5 text-white shadow-lg flex flex-col justify-between">
                <div className="flex justify-between items-start">
                   <div>
                      <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Total Inflow</p>
                      <p className="text-lg font-bold text-green-400 flex items-center gap-1">
                         <ArrowDownLeft className="w-4 h-4" /> ₹{totalIn.toLocaleString()}
                      </p>
                   </div>
                   <div className="text-right">
                      <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Total Outflow</p>
                      <p className="text-lg font-bold text-red-400 flex items-center justify-end gap-1">
                         <ArrowUpRight className="w-4 h-4" /> ₹{totalOut.toLocaleString()}
                      </p>
                   </div>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-700/50 flex justify-between items-center">
                    <span className="text-xs text-slate-400">Weekly Cycle: May 01 - May 07</span>
                    <button onClick={handleCloseBook} className="text-xs font-bold text-orange-400 hover:text-orange-300 flex items-center gap-1">
                       <Lock className="w-3 h-3" /> Close Book
                    </button>
                </div>
            </div>
        </div>

        {/* LEDGER TABLE */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex-1 overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 shrink-0">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-slate-400" />
                    Cash Book Ledger
                </h3>
                <div className="flex gap-2">
                   <button className="p-2 hover:bg-white rounded-lg text-slate-500 hover:text-slate-800 transition-colors">
                      <Filter className="w-4 h-4" />
                   </button>
                   <button className="flex items-center gap-2 text-xs font-bold text-slate-600 bg-white border border-slate-200 px-3 py-1.5 rounded-lg hover:bg-slate-50">
                      <Download className="w-3.5 h-3.5" /> Export PDF
                   </button>
                </div>
            </div>
            
            <div className="flex-1 overflow-auto">
               <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold sticky top-0 z-10">
                     <tr>
                        <th className="px-6 py-4 border-b border-slate-200">Date</th>
                        <th className="px-6 py-4 border-b border-slate-200">Particulars</th>
                        <th className="px-6 py-4 border-b border-slate-200">Category</th>
                        <th className="px-6 py-4 border-b border-slate-200 text-right text-green-700">Cash In (+)</th>
                        <th className="px-6 py-4 border-b border-slate-200 text-right text-red-700">Cash Out (-)</th>
                        <th className="px-6 py-4 border-b border-slate-200 text-right">Balance</th>
                        <th className="px-6 py-4 border-b border-slate-200 text-center">Proof</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                     {ledger.map((entry) => (
                        <tr key={entry.id} className="hover:bg-slate-50 transition-colors group">
                           <td className="px-6 py-4 whitespace-nowrap">
                              <div className="font-medium text-slate-700">{entry.date}</div>
                              {entry.voucherNo && <div className="text-[10px] text-slate-400 font-mono">{entry.voucherNo}</div>}
                           </td>
                           <td className="px-6 py-4">
                              <div className="font-bold text-slate-800">{entry.description}</div>
                              <div className="text-xs text-slate-500">
                                 {entry.type === 'Credit' ? `Source: ${entry.spenderOrSource}` : `Spender: ${entry.spenderOrSource}`}
                                 {entry.referenceId && ` • Ref: ${entry.referenceId}`}
                              </div>
                           </td>
                           <td className="px-6 py-4">
                              <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                                 entry.category === 'Funds In' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-slate-100 text-slate-600 border border-slate-200'
                              }`}>
                                 {entry.category}
                              </span>
                           </td>
                           <td className="px-6 py-4 text-right">
                              {entry.type === 'Credit' ? <span className="font-bold text-green-600">+ ₹{entry.amount.toLocaleString()}</span> : <span className="text-slate-300">-</span>}
                           </td>
                           <td className="px-6 py-4 text-right">
                              {entry.type === 'Debit' ? <span className="font-bold text-red-600">- ₹{entry.amount.toLocaleString()}</span> : <span className="text-slate-300">-</span>}
                           </td>
                           <td className="px-6 py-4 text-right font-bold text-slate-800">
                              ₹{entry.balanceAfter.toLocaleString()}
                           </td>
                           <td className="px-6 py-4 text-center">
                              {entry.receiptUrl ? (
                                 <button className="text-slate-400 hover:text-blue-600 p-1 rounded-lg hover:bg-blue-50 transition-colors" title="View Receipt">
                                    <Paperclip className="w-4 h-4" />
                                 </button>
                              ) : <span className="text-slate-200">-</span>}
                           </td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
        </div>

        {/* MODALS */}
        {isAddFundsOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
               <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsAddFundsOpen(false)} />
               <div className="bg-white rounded-xl shadow-2xl w-full max-w-md relative z-10 overflow-hidden animate-slide-up">
                  <div className="bg-green-50 px-6 py-4 border-b border-green-100 flex justify-between items-center">
                     <div>
                        <h3 className="font-bold text-lg text-green-800">Add Cash (Credit)</h3>
                        <p className="text-xs text-green-600">Record fund inflow to petty cash wallet</p>
                     </div>
                     <button onClick={() => setIsAddFundsOpen(false)}><X className="w-5 h-5 text-green-700" /></button>
                  </div>
                  <form onSubmit={handleAddFundsSubmit} className="p-6 space-y-4">
                     <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Amount Received (₹)</label>
                        <input type="number" className="w-full p-3 border border-slate-200 rounded-lg text-lg font-bold text-green-700 focus:border-green-500 outline-none" placeholder="0.00" autoFocus required value={fundsForm.amount} onChange={(e) => setFundsForm({...fundsForm, amount: e.target.value})} />
                     </div>
                     <div className="grid grid-cols-2 gap-4">
                        <div>
                           <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Source</label>
                           <select className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-white focus:border-green-500 outline-none" value={fundsForm.source} onChange={(e) => setFundsForm({...fundsForm, source: e.target.value})}>
                              <option>Head Office</option>
                              <option>Client Advance</option>
                              <option>Owner Personal</option>
                              <option>Misc Income</option>
                           </select>
                        </div>
                        <div>
                           <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Mode</label>
                           <select className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-white focus:border-green-500 outline-none" value={fundsForm.mode} onChange={(e) => setFundsForm({...fundsForm, mode: e.target.value})}>
                              <option>Cash</option>
                              <option>UPI</option>
                              <option>Cheque</option>
                              <option>Bank Transfer</option>
                           </select>
                        </div>
                     </div>
                     <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Reference / Txn ID</label>
                        <input type="text" className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:border-green-500 outline-none" placeholder="e.g. UPI Ref No" value={fundsForm.reference} onChange={(e) => setFundsForm({...fundsForm, reference: e.target.value})} />
                     </div>
                     <button type="submit" className="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg shadow-lg transition-all flex items-center justify-center gap-2 mt-2">
                        <Plus className="w-4 h-4" /> Add Funds to Ledger
                     </button>
                  </form>
               </div>
            </div>
        )}

        {isExpenseOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
               <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsExpenseOpen(false)} />
               <div className="bg-white rounded-xl shadow-2xl w-full max-w-md relative z-10 overflow-hidden animate-slide-up">
                  <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                     <div>
                        <h3 className="font-bold text-lg text-slate-800">Record Expense (Debit)</h3>
                        <p className="text-xs text-slate-500">Create voucher for cash outflow</p>
                     </div>
                     <button onClick={() => setIsExpenseOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
                  </div>
                  <form onSubmit={handleRecordExpenseSubmit} className="p-6 space-y-4">
                     <div className="bg-yellow-50 border border-yellow-100 rounded-lg p-3 flex justify-between items-center">
                        <span className="text-xs font-bold text-yellow-800 uppercase">Voucher No</span>
                        <span className="font-mono font-bold text-slate-800">VCH-{100 + ledger.length + 1}</span>
                     </div>
                     <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Expense Amount (₹)</label>
                        <input type="number" className="w-full p-3 border border-slate-200 rounded-lg text-lg font-bold text-red-700 focus:border-red-500 outline-none" placeholder="0.00" autoFocus required value={expenseForm.amount} onChange={(e) => setExpenseForm({...expenseForm, amount: e.target.value})} />
                     </div>
                     <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Description</label>
                        <input type="text" className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:border-orange-500 outline-none" placeholder="e.g. Diesel for Generator" required value={expenseForm.description} onChange={(e) => setExpenseForm({...expenseForm, description: e.target.value})} />
                     </div>
                     <div className="grid grid-cols-2 gap-4">
                        <div>
                           <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Category</label>
                           <select className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-white focus:border-orange-500 outline-none" value={expenseForm.category} onChange={(e) => setExpenseForm({...expenseForm, category: e.target.value})}>
                              <option>Material</option>
                              <option>Food</option>
                              <option>Fuel</option>
                              <option>Transport</option>
                              <option>Labour</option>
                              <option>Misc</option>
                           </select>
                        </div>
                        <div>
                           <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Spent By</label>
                           <input type="text" className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:border-orange-500 outline-none" placeholder="Name" value={expenseForm.spender} onChange={(e) => setExpenseForm({...expenseForm, spender: e.target.value})} />
                        </div>
                     </div>
                     <div className="border-2 border-dashed border-slate-300 rounded-xl p-4 flex flex-col items-center justify-center text-slate-400 hover:bg-slate-50 hover:border-slate-500 transition-colors cursor-pointer">
                        <Camera className="w-6 h-6 mb-1" />
                        <p className="text-xs font-bold">Upload Bill / Receipt</p>
                     </div>
                     <button type="submit" className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg shadow-lg transition-all flex items-center justify-center gap-2 mt-2">
                        <CheckCircle2 className="w-4 h-4" /> Save Voucher
                     </button>
                  </form>
               </div>
            </div>
        )}
    </div>
  );
};
