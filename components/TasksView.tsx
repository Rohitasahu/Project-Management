import React, { useState } from 'react';
import { 
  Plus, 
  LayoutGrid, 
  Calendar, 
  Clock, 
  MoreHorizontal, 
  Paperclip,
  X,
  ChevronDown
} from 'lucide-react';
import { ConstructionTask, TaskStatus, TaskPriority } from '../types';

interface TasksViewProps {
  tasks: ConstructionTask[];
  onUpdateTask: (task: ConstructionTask) => void;
  onAddTask: (task: ConstructionTask) => void;
}

const getPriorityColor = (priority: TaskPriority) => {
  switch (priority) {
    case 'Critical': return 'bg-red-100 text-red-700 border-red-200';
    case 'High': return 'bg-orange-100 text-orange-700 border-orange-200';
    case 'Normal': return 'bg-blue-100 text-blue-700 border-blue-200';
    case 'Low': return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
};

export const TasksView: React.FC<TasksViewProps> = ({ tasks, onUpdateTask, onAddTask }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Group tasks for Board View
  const columns: Record<TaskStatus, ConstructionTask[]> = {
    'To Do': tasks.filter(t => t.status === 'To Do'),
    'In Progress': tasks.filter(t => t.status === 'In Progress'),
    'Quality Check': tasks.filter(t => t.status === 'Quality Check'),
    'Done': tasks.filter(t => t.status === 'Done'),
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    // Simplified for demo - normally collect from form
    const newTask: ConstructionTask = {
        id: `T-${Date.now()}`,
        title: 'New Site Task',
        description: 'Auto-generated from form',
        status: 'To Do',
        priority: 'Normal',
        phase: 'Execution',
        assignee: 'Unassigned',
        startDate: new Date().toISOString().split('T')[0],
        dueDate: new Date().toISOString().split('T')[0],
        estCost: 5000,
        progress: 0
    };
    onAddTask(newTask);
    setIsModalOpen(false);
  };

  const handleDragMock = (task: ConstructionTask, newStatus: TaskStatus) => {
      onUpdateTask({ ...task, status: newStatus });
  };

  const TaskCard: React.FC<{ task: ConstructionTask }> = ({ task }) => (
    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow group cursor-pointer">
      <div className="flex justify-between items-start mb-2">
        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border ${getPriorityColor(task.priority)}`}>{task.priority}</span>
        <button className="text-slate-400 hover:text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity"><MoreHorizontal className="w-4 h-4" /></button>
      </div>
      <h4 className="font-bold text-slate-800 text-sm mb-1">{task.title}</h4>
      <p className="text-xs text-slate-500 mb-3 line-clamp-2">{task.description}</p>
      <div className="flex items-center gap-2 mb-3">
         <span className="text-[10px] font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full border border-slate-200">{task.phase}</span>
         {task.materialLink && (
           <span className="text-[10px] font-semibold bg-purple-50 text-purple-600 px-2 py-0.5 rounded-full border border-purple-100 flex items-center gap-1"><Paperclip className="w-3 h-3" /> Mat. Linked</span>
         )}
      </div>
      
      {/* Mock Status Changer Buttons for Demo */}
      <div className="flex gap-1 mt-2">
          {task.status !== 'Done' && <button onClick={(e) => { e.stopPropagation(); handleDragMock(task, 'Done'); }} className="text-[10px] font-bold bg-green-100 text-green-700 px-2 py-1 rounded">Mark Done</button>}
      </div>
    </div>
  );

  return (
    <div className="h-full flex flex-col relative pb-20 md:pb-0">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Site Tasks</h2>
          <p className="text-slate-500 text-sm">Manage schedules, assignments, and work orders</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-lg shadow-orange-600/20 transition-all ml-auto md:ml-0"><Plus className="w-4 h-4" /> New Task</button>
      </div>

      <div className="flex-1 overflow-x-auto overflow-y-hidden">
           <div className="flex gap-6 h-full min-w-[1000px] pb-4">
              {Object.keys(columns).map(col => (
                  <div key={col} className="flex-1 flex flex-col bg-slate-100/50 rounded-xl border border-slate-200/60 h-full">
                    <div className="p-4 border-b border-slate-200 bg-slate-50 rounded-t-xl flex justify-between items-center sticky top-0">
                        <div className="flex items-center gap-2 font-bold text-slate-700 text-sm">{col}</div>
                        <span className="bg-slate-200 text-slate-600 text-xs font-bold px-2 py-0.5 rounded-full">{columns[col as TaskStatus].length}</span>
                    </div>
                    <div className="p-3 space-y-3 overflow-y-auto custom-scrollbar flex-1">
                        {columns[col as TaskStatus].map(task => <TaskCard key={task.id} task={task} />)}
                    </div>
                  </div>
              ))}
           </div>
        </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
           <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg relative z-10 overflow-hidden animate-slide-up">
              <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                 <h3 className="font-bold text-lg text-slate-800">Create New Task</h3>
                 <button onClick={() => setIsModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
              </div>
              <form onSubmit={handleCreateTask} className="p-6 space-y-4">
                 <p className="text-sm text-slate-500">Form simplified for demo.</p>
                 <button type="submit" className="w-full py-3 bg-orange-600 text-white font-bold rounded-lg shadow-lg hover:bg-orange-700 transition-colors mt-2">Create Task</button>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};
