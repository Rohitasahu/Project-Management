
import React, { useState } from 'react';
import { 
  Plus, 
  Camera, 
  X,
  FileText,
  Eye,
  Calendar,
  MoreHorizontal
} from 'lucide-react';
import { Issue, Priority, IssueCategory } from '../types';

interface IssuesViewProps {
  issues: Issue[];
  onAddIssue: (issue: Issue) => void;
  onUpdateIssue: (issue: Issue) => void;
}

export const IssuesView: React.FC<IssuesViewProps> = ({ issues, onAddIssue, onUpdateIssue }) => {
  const [isNewIssueModalOpen, setIsNewIssueModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'reported' | 'progress' | 'resolved'>('reported');

  // Columns for Kanban
  const reportedIssues = issues.filter(i => i.status === 'Open');
  const inProgressIssues = issues.filter(i => i.status === 'In Review');
  const resolvedIssues = issues.filter(i => i.status === 'Resolved');

  // Helper for Priority Colors
  const getPriorityColor = (priority: Priority) => {
    switch (priority) {
      case 'Critical': return 'bg-red-100 text-red-700 border-red-200';
      case 'High': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'Medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'Low': return 'bg-green-100 text-green-700 border-green-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getCategoryColor = (cat: IssueCategory) => {
    switch (cat) {
      case 'Safety': return 'text-red-600 bg-red-50';
      case 'Quality': return 'text-purple-600 bg-purple-50';
      case 'Logistics': return 'text-blue-600 bg-blue-50';
      default: return 'text-slate-600 bg-slate-50';
    }
  };

  const handleCreateIssue = (e: React.FormEvent) => {
      e.preventDefault();
      // Simplified mock create
      const newIssue: Issue = {
          id: `I-${Date.now()}`,
          title: 'New Reported Issue',
          description: 'Auto-generated from form submission',
          priority: 'High',
          status: 'Open',
          category: 'Safety',
          assignedTo: 'Unassigned',
          reportedDate: new Date().toISOString().split('T')[0]
      };
      onAddIssue(newIssue);
      setIsNewIssueModalOpen(false);
  };

  const IssueCard: React.FC<{ issue: Issue }> = ({ issue }) => (
    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative group">
      <div className="flex justify-between items-start mb-3">
        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getPriorityColor(issue.priority)}`}>
          {issue.priority}
        </span>
        <button className="text-slate-400 hover:text-slate-600 p-1">
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>

      <h4 className="font-bold text-slate-800 text-sm mb-1 leading-snug">{issue.title}</h4>
      <p className="text-xs text-slate-500 line-clamp-2 mb-3">{issue.description}</p>

      <div className="flex items-center gap-2 mb-4">
         <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${getCategoryColor(issue.category)}`}>
            {issue.category}
         </span>
         <span className="text-[10px] text-slate-400 flex items-center gap-1">
            <Calendar className="w-3 h-3" /> {issue.reportedDate}
         </span>
      </div>

      <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
         {issue.status !== 'Resolved' && (
           <button 
             className="flex-1 flex items-center justify-center gap-2 text-xs font-bold text-green-600 hover:bg-green-50 py-2 rounded-lg transition-colors"
             onClick={() => onUpdateIssue({...issue, status: 'Resolved'})}
           >
              <FileText className="w-3.5 h-3.5" /> Resolve
           </button>
         )}
      </div>
    </div>
  );

  return (
    <div className="h-full flex flex-col relative pb-20 md:pb-0">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Field Reports</h2>
          <p className="text-slate-500 text-sm">Track safety, quality, and logistics issues</p>
        </div>
        <button 
          onClick={() => setIsNewIssueModalOpen(true)}
          className="hidden md:flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-lg shadow-red-600/20 transition-all"
        >
          <Plus className="w-4 h-4" />
          Report Issue
        </button>
      </div>

      {/* DESKTOP KANBAN LAYOUT */}
      <div className="hidden md:grid grid-cols-3 gap-6 h-full overflow-hidden">
         {/* Column 1: Reported */}
         <div className="flex flex-col h-full bg-slate-100/50 rounded-xl border border-slate-200">
            <div className="p-4 border-b border-slate-200 bg-slate-50 rounded-t-xl flex justify-between items-center">
               <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <span className="font-bold text-sm text-slate-700">Reported</span>
               </div>
               <span className="bg-slate-200 text-slate-600 text-xs font-bold px-2 py-0.5 rounded-full">{reportedIssues.length}</span>
            </div>
            <div className="p-4 space-y-3 overflow-y-auto custom-scrollbar flex-1">
               {reportedIssues.map(issue => <IssueCard key={issue.id} issue={issue} />)}
            </div>
         </div>

         {/* Column 2: In Progress */}
         <div className="flex flex-col h-full bg-slate-100/50 rounded-xl border border-slate-200">
            <div className="p-4 border-b border-slate-200 bg-slate-50 rounded-t-xl flex justify-between items-center">
               <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <span className="font-bold text-sm text-slate-700">In Progress</span>
               </div>
               <span className="bg-slate-200 text-slate-600 text-xs font-bold px-2 py-0.5 rounded-full">{inProgressIssues.length}</span>
            </div>
            <div className="p-4 space-y-3 overflow-y-auto custom-scrollbar flex-1">
               {inProgressIssues.map(issue => <IssueCard key={issue.id} issue={issue} />)}
            </div>
         </div>

         {/* Column 3: Resolved */}
         <div className="flex flex-col h-full bg-slate-100/50 rounded-xl border border-slate-200">
            <div className="p-4 border-b border-slate-200 bg-slate-50 rounded-t-xl flex justify-between items-center">
               <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="font-bold text-sm text-slate-700">Resolved</span>
               </div>
               <span className="bg-slate-200 text-slate-600 text-xs font-bold px-2 py-0.5 rounded-full">{resolvedIssues.length}</span>
            </div>
            <div className="p-4 space-y-3 overflow-y-auto custom-scrollbar flex-1">
               {resolvedIssues.map(issue => <IssueCard key={issue.id} issue={issue} />)}
            </div>
         </div>
      </div>

      {/* NEW ISSUE MODAL */}
      {isNewIssueModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4">
           <div 
             className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
             onClick={() => setIsNewIssueModalOpen(false)}
           />
           <div className="bg-white rounded-t-2xl md:rounded-xl shadow-2xl w-full max-w-lg relative z-10 overflow-hidden animate-slide-up">
              <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                 <h3 className="font-bold text-lg text-slate-800">Report New Issue</h3>
                 <button onClick={() => setIsNewIssueModalOpen(false)} className="text-slate-400 hover:text-slate-800 p-2">
                    <X className="w-6 h-6" />
                 </button>
              </div>
              
              <div className="p-6 space-y-5 overflow-y-auto max-h-[80vh]">
                 <form onSubmit={handleCreateIssue}>
                    <div className="mb-4">
                        <label className="block text-sm font-bold text-slate-700 mb-2">Description</label>
                        <textarea 
                        className="w-full p-3 bg-white border border-slate-300 rounded-xl text-slate-700 focus:border-red-500 outline-none h-32 resize-none text-sm" 
                        placeholder="Describe the issue in detail..."
                        ></textarea>
                    </div>
                    <button 
                        type="submit"
                        className="w-full py-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-lg shadow-red-600/20 transition-all mt-2 text-base"
                    >
                        Submit Report
                    </button>
                 </form>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
