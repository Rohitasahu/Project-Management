import React, { useState, useRef, useEffect } from 'react';
import { 
  CalendarRange, 
  Download, 
  Layers, 
  AlertTriangle,
  CloudRain,
  Flag,
  Clock,
  Plus,
  Trash2,
  X,
  Save,
  Calendar,
  Edit2
} from 'lucide-react';

// --- Types ---

interface ScheduleItem {
  id: string;
  name: string;
  type: 'phase' | 'task' | 'milestone';
  start: string; // YYYY-MM-DD
  end: string;   // YYYY-MM-DD
  baselineStart?: string; // Original Plan
  baselineEnd?: string;   // Original Plan
  duration: number; // days
  progress: number; // 0-100
  critical?: boolean;
  dependencies?: string[]; 
  delayReason?: string;
}

// --- Mock Data (Initial State) ---

const PROJECT_START_DATE = new Date('2024-05-01');

const INITIAL_SCHEDULE_DATA: ScheduleItem[] = [
  { 
    id: '1', name: 'Phase 1: Mobilization', type: 'phase', 
    start: '2024-05-01', end: '2024-05-10', baselineStart: '2024-05-01', baselineEnd: '2024-05-10',
    duration: 10, progress: 100 
  },
  { 
    id: '1-1', name: 'Site Clearing & Fencing', type: 'task', 
    start: '2024-05-01', end: '2024-05-05', baselineStart: '2024-05-01', baselineEnd: '2024-05-05',
    duration: 5, progress: 100, critical: true 
  },
  { 
    id: '1-2', name: 'Labor Shed Construction', type: 'task', 
    start: '2024-05-04', end: '2024-05-10', baselineStart: '2024-05-04', baselineEnd: '2024-05-10',
    duration: 7, progress: 100, dependencies: ['1-1'] 
  },
  
  { 
    id: '2', name: 'Phase 2: Foundation', type: 'phase', 
    start: '2024-05-11', end: '2024-06-18', baselineStart: '2024-05-11', baselineEnd: '2024-06-15', // Phase extended
    duration: 38, progress: 45 
  },
  { 
    id: '2-1', name: 'Excavation (Pit & Trench)', type: 'task', 
    start: '2024-05-11', end: '2024-05-22', baselineStart: '2024-05-11', baselineEnd: '2024-05-20', // 2 Days Delay
    duration: 12, progress: 100, critical: true, dependencies: ['1-2'],
    delayReason: 'Unexpected Rock Bed'
  },
  { 
    id: '2-2', name: 'Anti-Termite Treatment', type: 'task', 
    start: '2024-05-23', end: '2024-05-24', baselineStart: '2024-05-21', baselineEnd: '2024-05-22', // Rippled Delay
    duration: 2, progress: 50, dependencies: ['2-1'],
    delayReason: 'Dependent on Excavation'
  },
  { 
    id: '2-3', name: 'PCC Pouring', type: 'task', 
    start: '2024-05-24', end: '2024-05-30', baselineStart: '2024-05-22', baselineEnd: '2024-05-28',
    duration: 7, progress: 10, critical: true, dependencies: ['2-1'],
    delayReason: 'Rain Delay'
  },
  { 
    id: '2-4', name: 'Footing Reinforcement', type: 'task', 
    start: '2024-05-31', end: '2024-06-08', baselineStart: '2024-05-29', baselineEnd: '2024-06-05',
    duration: 9, progress: 0, critical: true, dependencies: ['2-3'] 
  },
  
  { 
    id: 'M-1', name: 'Foundation Inspection', type: 'milestone', 
    start: '2024-06-09', end: '2024-06-09', baselineStart: '2024-06-06', baselineEnd: '2024-06-06',
    duration: 1, progress: 0, critical: true, dependencies: ['2-4'],
    delayReason: 'Schedule Shift'
  },
  
  { 
    id: '3', name: 'Phase 3: Superstructure', type: 'phase', 
    start: '2024-06-10', end: '2024-08-30', baselineStart: '2024-06-07', baselineEnd: '2024-08-30',
    duration: 82, progress: 0 
  },
  { 
    id: '3-1', name: 'Plinth Beam Casting', type: 'task', 
    start: '2024-06-10', end: '2024-06-17', baselineStart: '2024-06-07', baselineEnd: '2024-06-14',
    duration: 8, progress: 0, critical: true, dependencies: ['M-1'] 
  },
  { 
    id: '3-2', name: 'Column Raising (G-Floor)', type: 'task', 
    start: '2024-06-18', end: '2024-07-03', baselineStart: '2024-06-15', baselineEnd: '2024-06-30',
    duration: 16, progress: 0, dependencies: ['3-1'] 
  },
];

const MONSOON_START = new Date('2024-07-01');
const MONSOON_END = new Date('2024-08-31');

const FESTIVALS = [
  { name: 'Local Festival', date: new Date('2024-05-23') },
  { name: 'Independence Day', date: new Date('2024-08-15') }
];

// --- Helpers ---

const getDaysDiff = (start: Date, end: Date) => {
  return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
};

const addDays = (date: Date, days: number) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

const getTodayString = () => new Date().toISOString().split('T')[0];

// --- Main Component ---

export const ScheduleView: React.FC = () => {
  // State
  const [tasks, setTasks] = useState<ScheduleItem[]>(INITIAL_SCHEDULE_DATA);
  const [viewScale, setViewScale] = useState<'Day' | 'Week'>('Day');
  const [showCriticalPath, setShowCriticalPath] = useState(true);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  
  // Form State
  const [formData, setFormData] = useState({
    name: '',
    type: 'task' as 'task' | 'milestone' | 'phase',
    phaseId: '', // For grouping tasks under a phase
    start: getTodayString(),
    end: getTodayString(),
    progress: 0,
    delayReason: ''
  });

  // Refs for synced scrolling
  const timelineHeaderRef = useRef<HTMLDivElement>(null);
  const timelineBodyRef = useRef<HTMLDivElement>(null);
  const taskListRef = useRef<HTMLDivElement>(null);

  // Constants for rendering
  const CELL_WIDTH = viewScale === 'Day' ? 40 : 20; // pixels per unit
  const TOTAL_DAYS = 120; // 4 months projection
  const START_DATE_OBJ = PROJECT_START_DATE;
  
  // Generate Timeline Header Dates
  const timelineDates = Array.from({ length: TOTAL_DAYS }, (_, i) => {
    const d = addDays(START_DATE_OBJ, i);
    return {
      date: d,
      day: d.getDate(),
      dayName: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
      month: d.toLocaleDateString('en-US', { month: 'short' }),
      year: d.getFullYear(),
      isMonthStart: d.getDate() === 1 || i === 0,
      isWeekend: d.getDay() === 0 || d.getDay() === 6
    };
  });

  // Calculated Duration
  const calculatedDuration = Math.max(0, getDaysDiff(new Date(formData.start), new Date(formData.end)) + (formData.type === 'milestone' ? 0 : 1));

  // Handlers
  const handleTimelineScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (timelineHeaderRef.current) {
      timelineHeaderRef.current.scrollLeft = e.currentTarget.scrollLeft;
    }
    if (taskListRef.current) {
      taskListRef.current.scrollTop = e.currentTarget.scrollTop;
    }
  };

  const calculateBarPosition = (start: string, end: string) => {
    const startDiff = getDaysDiff(START_DATE_OBJ, new Date(start));
    const duration = getDaysDiff(new Date(start), new Date(end)) + 1;
    const left = startDiff * CELL_WIDTH;
    const width = duration * CELL_WIDTH;
    return { left: Math.max(0, left), width: Math.max(0, width) };
  };

  // CRUD Operations
  const openNewTaskModal = () => {
    setEditingTaskId(null);
    setFormData({
        name: '',
        type: 'task',
        phaseId: tasks.find(t => t.type === 'phase')?.id || '',
        start: getTodayString(),
        end: getTodayString(),
        progress: 0,
        delayReason: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (task: ScheduleItem) => {
    setEditingTaskId(task.id);
    // Find parent phase logic (simplified: find last phase before this task)
    const taskIndex = tasks.findIndex(t => t.id === task.id);
    let parentPhaseId = '';
    for (let i = taskIndex; i >= 0; i--) {
        if (tasks[i].type === 'phase') {
            parentPhaseId = tasks[i].id;
            break;
        }
    }

    setFormData({
        name: task.name,
        type: task.type,
        phaseId: parentPhaseId,
        start: task.start,
        end: task.end,
        progress: task.progress,
        delayReason: task.delayReason || ''
    });
    setIsModalOpen(true);
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (new Date(formData.end) < new Date(formData.start)) {
        alert("End date cannot be before start date.");
        return;
    }

    if (editingTaskId) {
        // UPDATE EXISTING
        setTasks(prev => prev.map(t => {
            if (t.id === editingTaskId) {
                return {
                    ...t,
                    name: formData.name,
                    type: formData.type,
                    start: formData.start,
                    end: formData.end,
                    duration: calculatedDuration,
                    progress: formData.progress,
                    delayReason: formData.delayReason,
                    // Preserve Baseline if it exists, otherwise set it if it was missing?
                    // Typically we don't change baseline on edit unless requested.
                };
            }
            return t;
        }));
    } else {
        // CREATE NEW
        const newTask: ScheduleItem = {
            id: `T-${Date.now()}`,
            name: formData.name,
            type: formData.type,
            start: formData.start,
            end: formData.end,
            baselineStart: formData.start, // New tasks start on track
            baselineEnd: formData.end,
            duration: calculatedDuration,
            progress: formData.progress,
            critical: false
        };

        // Insert logic: Place after the selected phase
        const phaseIndex = tasks.findIndex(t => t.id === formData.phaseId);
        if (phaseIndex !== -1 && formData.type !== 'phase') {
             // Find the end of this phase block
             let insertIndex = phaseIndex + 1;
             while(insertIndex < tasks.length && tasks[insertIndex].type !== 'phase') {
                 insertIndex++;
             }
             const newTasks = [...tasks];
             newTasks.splice(insertIndex, 0, newTask);
             setTasks(newTasks);
        } else {
             setTasks([...tasks, newTask]);
        }
    }
    setIsModalOpen(false);
  };

  const handleDeleteTask = () => {
    if (!editingTaskId) return;
    if (confirm("Are you sure you want to delete this task?")) {
        setTasks(prev => prev.filter(t => t.id !== editingTaskId));
        setIsModalOpen(false);
    }
  };

  const handleAddPhase = () => {
    const newPhase: ScheduleItem = {
        id: `PH-${Date.now()}`,
        name: 'New Phase',
        type: 'phase',
        start: getTodayString(),
        end: getTodayString(),
        duration: 1,
        progress: 0,
        baselineStart: getTodayString(),
        baselineEnd: getTodayString()
    };
    setTasks([...tasks, newPhase]);
  };

  return (
    <div className="flex flex-col h-full pb-20 md:pb-0 overflow-hidden relative">
      
      {/* 
        ========================================
        TOOLBAR controls
        ========================================
      */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4 flex-shrink-0">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <CalendarRange className="w-6 h-6 text-orange-600" /> 
            Project Schedule
          </h2>
          <p className="text-slate-500 text-sm">Baseline Comparison & Delay Tracking</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
           {/* View Scale Toggle */}
           <div className="flex bg-slate-200 p-1 rounded-lg">
              <button 
                onClick={() => setViewScale('Day')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewScale === 'Day' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Day View
              </button>
              <button 
                onClick={() => setViewScale('Week')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewScale === 'Week' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Week View
              </button>
           </div>

           <button 
             onClick={() => setShowCriticalPath(!showCriticalPath)}
             className={`flex items-center gap-2 px-3 py-2 border rounded-lg text-xs font-bold transition-colors ${
                showCriticalPath ? 'bg-red-50 border-red-200 text-red-600' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
             }`}
           >
              <AlertTriangle className="w-3.5 h-3.5" /> 
              {showCriticalPath ? 'Hide Critical' : 'Critical Path'}
           </button>

           <button 
              onClick={openNewTaskModal}
              className="flex items-center gap-2 bg-orange-600 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-orange-700 shadow-lg shadow-orange-600/20"
           >
              <Plus className="w-3.5 h-3.5" /> Add Task
           </button>
        </div>
      </div>

      {/* 
        ========================================
        GANTT CHART CONTAINER
        ========================================
      */}
      <div className="flex-1 border border-slate-200 rounded-xl bg-white flex flex-col overflow-hidden shadow-sm relative">
        
        {/* HEADER ROW */}
        <div className="flex border-b border-slate-200 bg-slate-50 h-14 shrink-0">
           {/* Left Header (Task List) */}
           <div className="w-64 md:w-80 shrink-0 border-r border-slate-200 px-4 flex items-center font-bold text-xs text-slate-500 uppercase tracking-wider bg-slate-50 z-20">
              Phase / Task Name
           </div>
           
           {/* Right Header (Timeline Dates) - Scroll Synced */}
           <div 
             ref={timelineHeaderRef}
             className="flex-1 overflow-hidden flex items-end relative"
           >
              <div className="flex h-full" style={{ width: `${TOTAL_DAYS * CELL_WIDTH}px` }}>
                 {timelineDates.map((d, i) => (
                    <div 
                      key={i} 
                      className={`flex flex-col justify-end items-center border-r border-slate-200/50 pb-1 text-[10px] select-none ${
                        d.isWeekend ? 'bg-slate-100/50 text-slate-400' : 'text-slate-600'
                      }`}
                      style={{ width: `${CELL_WIDTH}px` }}
                    >
                       {d.isMonthStart && (
                          <div className="absolute top-1 left-0 pl-1 font-bold text-slate-800 text-xs z-10 sticky-month">
                             {d.month} {d.year}
                          </div>
                       )}
                       <span className="font-bold">{d.day}</span>
                       <span className="text-[9px] uppercase opacity-70">{d.dayName[0]}</span>
                    </div>
                 ))}
              </div>
           </div>
        </div>

        {/* BODY ROW */}
        <div className="flex flex-1 overflow-hidden relative">
           
           {/* Left Sidebar (Task List) - Scroll Synced */}
           <div 
             ref={taskListRef}
             className="w-64 md:w-80 shrink-0 border-r border-slate-200 overflow-hidden bg-white z-10 flex flex-col"
           >
              <div className="flex-1 overflow-y-hidden">
                  {tasks.map((item) => (
                    <div 
                        key={item.id} 
                        className={`h-12 flex items-center px-4 border-b border-slate-100 text-sm truncate group relative cursor-pointer hover:bg-orange-50/50 transition-colors ${
                          item.type === 'phase' ? 'bg-slate-50 font-bold text-slate-800' : 'text-slate-600 pl-8'
                        }`}
                        onClick={() => openEditModal(item)}
                    >
                        {item.type === 'milestone' && <Flag className="w-3 h-3 text-orange-500 mr-2 shrink-0" />}
                        {item.type === 'phase' && <Layers className="w-3 h-3 text-slate-400 mr-2 shrink-0" />}
                        
                        <span className="truncate flex-1">{item.name}</span>
                        
                        {item.baselineEnd && item.end > item.baselineEnd && (
                            <span className="flex shrink-0 w-2 h-2 rounded-full bg-red-500 ml-2" title="Delayed"></span>
                        )}
                        
                        <Edit2 className="w-3 h-3 text-slate-300 ml-2 opacity-0 group-hover:opacity-100" />
                    </div>
                  ))}
                  {/* "New Phase" Button at bottom of list */}
                  <button 
                    onClick={handleAddPhase}
                    className="w-full text-left px-4 py-3 text-xs font-bold text-slate-400 hover:text-slate-700 hover:bg-slate-50 flex items-center gap-2 border-b border-dashed border-slate-200"
                  >
                    <Plus className="w-3 h-3" /> New Phase
                  </button>
                  <div className="h-40"></div>
              </div>
           </div>

           {/* Right Timeline (Grid + Bars) - Main Scroll Area */}
           <div 
             ref={timelineBodyRef}
             onScroll={handleTimelineScroll}
             className="flex-1 overflow-auto bg-white relative custom-scrollbar"
           >
              <div className="relative h-full" style={{ width: `${TOTAL_DAYS * CELL_WIDTH}px` }}>
                 
                 {/* Grid Layers */}
                 <div className="absolute inset-0 flex pointer-events-none">
                    {timelineDates.map((d, i) => (
                       <div 
                          key={i} 
                          className={`border-r border-slate-100 h-full ${d.isWeekend ? 'bg-slate-50/60' : ''}`}
                          style={{ width: `${CELL_WIDTH}px` }}
                       />
                    ))}
                 </div>

                 {/* Seasonality & Festivals Layers */}
                 <div 
                    className="absolute top-0 bottom-0 bg-blue-50/40 border-l border-r border-blue-200 pointer-events-none flex items-center justify-center overflow-hidden"
                    style={{
                       left: `${getDaysDiff(START_DATE_OBJ, MONSOON_START) * CELL_WIDTH}px`,
                       width: `${getDaysDiff(MONSOON_START, MONSOON_END) * CELL_WIDTH}px`
                    }}
                 >
                    <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'repeating-linear-gradient(45deg, #3b82f6 0, #3b82f6 1px, transparent 0, transparent 10px)' }}></div>
                    <div className="bg-white/80 px-3 py-1 rounded-full border border-blue-200 text-blue-700 text-xs font-bold flex items-center gap-1 shadow-sm z-10">
                       <CloudRain className="w-3 h-3" /> Monsoon Season
                    </div>
                 </div>

                 {FESTIVALS.map((fest, idx) => {
                    const left = getDaysDiff(START_DATE_OBJ, fest.date) * CELL_WIDTH;
                    if (left < 0) return null;
                    return (
                       <div 
                          key={idx}
                          className="absolute top-0 bottom-0 w-px border-l-2 border-dashed border-orange-300 z-0 pointer-events-none flex flex-col items-center pt-2"
                          style={{ left: `${left + (CELL_WIDTH/2)}px` }}
                       >
                          <div className="bg-orange-100 text-orange-700 text-[9px] font-bold px-1.5 py-0.5 rounded border border-orange-200 whitespace-nowrap transform -rotate-90 mt-8 origin-center">
                             {fest.name}
                          </div>
                       </div>
                    );
                 })}

                 {/* Task Bars Layer */}
                 <div className="relative pt-0 pb-40">
                    {tasks.map((item) => {
                       const isCritical = showCriticalPath && item.critical;
                       const actualPos = calculateBarPosition(item.start, item.end);
                       const baselinePos = item.baselineStart && item.baselineEnd 
                          ? calculateBarPosition(item.baselineStart, item.baselineEnd) 
                          : null;

                       // Delay Logic (Ghost Bars)
                       let delayWidth = 0;
                       let delayLeft = 0;
                       let isDelayed = false;
                       let safeWidth = actualPos.width;

                       if (item.baselineEnd && new Date(item.end) > new Date(item.baselineEnd)) {
                          isDelayed = true;
                          const baselineEndPos = calculateBarPosition(item.baselineStart!, item.baselineEnd!);
                          const baselineRightEdge = baselineEndPos.left + baselineEndPos.width;
                          const actualRightEdge = actualPos.left + actualPos.width;
                          delayWidth = Math.max(0, actualRightEdge - baselineRightEdge);
                          delayLeft = Math.max(actualPos.left, baselineRightEdge);
                          safeWidth = Math.max(0, actualPos.width - delayWidth);
                       }

                       return (
                          <div 
                             key={item.id} 
                             className="h-12 flex items-center relative group border-b border-transparent cursor-pointer"
                             onClick={() => openEditModal(item)}
                          >
                             {/* Ghost Bar (Baseline) */}
                             {baselinePos && (
                                <div 
                                   className="absolute h-1.5 bg-slate-300 rounded-sm bottom-3 z-0"
                                   style={{ left: `${baselinePos.left}px`, width: `${baselinePos.width}px` }}
                                   title={`Baseline: ${item.baselineStart} to ${item.baselineEnd}`}
                                />
                             )}

                             {/* Actual Bar */}
                             {item.type === 'milestone' ? (
                                <div 
                                   className="absolute w-6 h-6 bg-orange-500 rotate-45 transform -translate-x-1/2 flex items-center justify-center shadow-md border-2 border-white z-20 top-3"
                                   style={{ left: `${actualPos.left}px` }}
                                >
                                   <Flag className="w-3 h-3 text-white -rotate-45" />
                                </div>
                             ) : (
                                <div className="absolute top-2 h-5 z-10 flex transition-opacity hover:opacity-80">
                                   <div 
                                      className={`h-full rounded-l-md shadow-sm flex items-center px-2 overflow-hidden ${
                                         !isDelayed ? 'rounded-r-md' : ''
                                      } ${
                                         item.type === 'phase' ? 'bg-slate-800' : 'bg-blue-500'
                                      } ${isCritical && !item.type.includes('phase') ? 'ring-2 ring-red-500 ring-offset-1' : ''}`}
                                      style={{ left: `${actualPos.left}px`, width: `${safeWidth}px`, position: 'absolute' }}
                                   >
                                      {item.progress > 0 && (
                                         <div className="absolute left-0 top-0 bottom-0 bg-black/20" style={{ width: `${item.progress}%` }} />
                                      )}
                                      <span className="relative z-10 text-[10px] text-white font-medium drop-shadow-md whitespace-nowrap">
                                         {item.name}
                                      </span>
                                   </div>

                                   {isDelayed && delayWidth > 0 && (
                                      <div 
                                         className="h-full bg-red-500 rounded-r-md shadow-sm flex items-center justify-center cursor-help"
                                         style={{ left: `${delayLeft}px`, width: `${delayWidth}px`, position: 'absolute' }}
                                      >
                                         <Clock className="w-3 h-3 text-white animate-pulse" />
                                      </div>
                                   )}
                                </div>
                             )}
                          </div>
                       );
                    })}
                 </div>

              </div>
           </div>
        </div>
      </div>

      {/* 
        ========================================
        ADD / EDIT MODAL
        ========================================
      */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
           <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg relative z-10 overflow-hidden animate-slide-up">
              <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                 <h3 className="font-bold text-lg text-slate-800">
                    {editingTaskId ? 'Edit Task Details' : 'Add New Task'}
                 </h3>
                 <button onClick={() => setIsModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
              </div>
              
              <form onSubmit={handleSaveTask} className="p-6 space-y-4">
                 <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Task Name</label>
                    <input 
                        type="text" 
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:border-orange-500 outline-none" 
                        placeholder="e.g. Electrical Wiring"
                        required 
                        autoFocus
                    />
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                     <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Type</label>
                        <div className="flex bg-slate-100 rounded-lg p-1">
                            <button 
                                type="button"
                                onClick={() => setFormData({...formData, type: 'task'})}
                                className={`flex-1 py-1.5 text-xs font-bold rounded ${formData.type === 'task' ? 'bg-white shadow text-slate-900' : 'text-slate-500'}`}
                            >
                                Task
                            </button>
                            <button 
                                type="button"
                                onClick={() => setFormData({...formData, type: 'milestone'})}
                                className={`flex-1 py-1.5 text-xs font-bold rounded ${formData.type === 'milestone' ? 'bg-white shadow text-slate-900' : 'text-slate-500'}`}
                            >
                                Milestone
                            </button>
                        </div>
                     </div>
                     {!editingTaskId && (
                         <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Group Under Phase</label>
                            <select 
                                value={formData.phaseId}
                                onChange={(e) => setFormData({...formData, phaseId: e.target.value})}
                                className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:border-orange-500 outline-none bg-white h-[34px]"
                            >
                                <option value="">(None - Top Level)</option>
                                {tasks.filter(t => t.type === 'phase').map(p => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                ))}
                            </select>
                         </div>
                     )}
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                     <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Start Date</label>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input 
                                type="date" 
                                value={formData.start}
                                onChange={(e) => setFormData({...formData, start: e.target.value})}
                                className="w-full pl-9 pr-2 py-2.5 border border-slate-200 rounded-lg text-sm focus:border-orange-500 outline-none"
                                required 
                            />
                        </div>
                     </div>
                     <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">End Date</label>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input 
                                type="date" 
                                value={formData.end}
                                onChange={(e) => setFormData({...formData, end: e.target.value})}
                                className="w-full pl-9 pr-2 py-2.5 border border-slate-200 rounded-lg text-sm focus:border-orange-500 outline-none"
                                required 
                            />
                        </div>
                     </div>
                 </div>

                 <div className="bg-slate-50 p-3 rounded-lg flex justify-between items-center text-sm border border-slate-100">
                     <span className="font-medium text-slate-600">Calculated Duration:</span>
                     <span className="font-bold text-slate-900">{calculatedDuration} Days</span>
                 </div>

                 <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Progress (%)</label>
                    <div className="flex items-center gap-3">
                        <input 
                            type="range" 
                            min="0" max="100" 
                            value={formData.progress} 
                            onChange={(e) => setFormData({...formData, progress: parseInt(e.target.value)})}
                            className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-orange-600"
                        />
                        <span className="w-12 text-right font-bold text-slate-700">{formData.progress}%</span>
                    </div>
                 </div>
                 
                 {editingTaskId && (
                     <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Delay Reason (If any)</label>
                        <input 
                            type="text" 
                            value={formData.delayReason}
                            onChange={(e) => setFormData({...formData, delayReason: e.target.value})}
                            className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:border-orange-500 outline-none" 
                            placeholder="e.g. Rain, Material Shortage"
                        />
                     </div>
                 )}

                 <div className="flex gap-3 pt-2">
                    {editingTaskId && (
                        <button 
                            type="button"
                            onClick={handleDeleteTask}
                            className="px-4 py-3 bg-red-50 text-red-600 font-bold rounded-lg hover:bg-red-100 transition-colors"
                        >
                            <Trash2 className="w-5 h-5" />
                        </button>
                    )}
                    <button type="submit" className="flex-1 py-3 bg-slate-900 text-white font-bold rounded-lg shadow-lg hover:bg-slate-800 transition-colors flex items-center justify-center gap-2">
                        <Save className="w-4 h-4" /> Save Changes
                    </button>
                 </div>
              </form>
           </div>
        </div>
      )}

    </div>
  );
};
