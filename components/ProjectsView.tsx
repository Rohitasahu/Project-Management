import React, { useState } from 'react';
import { 
  Building2, 
  MapPin, 
  Calendar, 
  IndianRupee, 
  MoreVertical, 
  Plus, 
  Search, 
  Filter, 
  Upload, 
  X,
  Briefcase,
  CheckCircle2,
  Clock,
  ArrowRight,
  LayoutGrid,
  List,
  AlertTriangle,
  TrendingUp,
  Activity,
  AlertCircle
} from 'lucide-react';
import { ViewState } from '../types';

// --- Types ---

type ProjectStatus = 'Active' | 'Planning' | 'Completed';
type ProjectType = 'Residential' | 'Commercial' | 'Industrial' | 'Infrastructure';
type ProjectHealth = 'On Track' | 'At Risk' | 'Delayed';

interface ProjectPortfolioItem {
  id: string;
  code: string;
  name: string;
  client: string;
  location: string;
  type: ProjectType;
  status: ProjectStatus;
  health: ProjectHealth;
  progress: number;
  startDate: string;
  endDate: string;
  budget: number;
  imageUrl: string;
}

// --- Mock Data ---

const MOCK_PORTFOLIO: ProjectPortfolioItem[] = [
  {
    id: 'P-001',
    code: 'GVA-101',
    name: 'Green Valley Apartments',
    client: 'Raheja Group',
    location: 'Sector 45, Gurgaon, Haryana',
    type: 'Residential',
    status: 'Active',
    health: 'On Track',
    progress: 65,
    startDate: '2023-08-15',
    endDate: '2025-02-28',
    budget: 250000000, // 25 Cr
    imageUrl: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 'P-002',
    code: 'TPP-002',
    name: 'Tech Park Phase 2',
    client: 'Infosys Ltd',
    location: 'Electronic City, Bangalore',
    type: 'Commercial',
    status: 'Planning',
    health: 'On Track',
    progress: 0,
    startDate: '2024-07-01',
    endDate: '2026-12-31',
    budget: 450000000, // 45 Cr
    imageUrl: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 'P-003',
    code: 'CCM-003',
    name: 'City Center Mall',
    client: 'DLF India',
    location: 'Vasant Kunj, Delhi',
    type: 'Commercial',
    status: 'Active',
    health: 'Delayed',
    progress: 82,
    startDate: '2022-03-01',
    endDate: '2024-08-15',
    budget: 120000000, // 12 Cr
    imageUrl: 'https://images.unsplash.com/photo-1555636222-cae831e670b3?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 'P-004',
    code: 'RIV-004',
    name: 'Riverside Community Center',
    client: 'Municipal Corp.',
    location: 'Dwarka, Delhi',
    type: 'Infrastructure',
    status: 'Active',
    health: 'At Risk',
    progress: 40,
    startDate: '2023-11-01',
    endDate: '2024-12-31',
    budget: 85000000, // 8.5 Cr
    imageUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=800&auto=format&fit=crop'
  }
];

// --- Helpers ---

const formatCurrency = (amount: number) => {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)} Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)} L`;
  return `₹${amount.toLocaleString('en-IN')}`;
};

const getStatusColor = (status: ProjectStatus) => {
  switch (status) {
    case 'Active': return 'bg-green-500 text-white';
    case 'Planning': return 'bg-yellow-500 text-white';
    case 'Completed': return 'bg-blue-600 text-white';
    default: return 'bg-slate-500 text-white';
  }
};

const getProgressBarColor = (status: ProjectStatus, health: ProjectHealth) => {
  if (status === 'Completed') return 'bg-blue-600';
  if (health === 'Delayed') return 'bg-red-500';
  if (health === 'At Risk') return 'bg-orange-500';
  return 'bg-green-500';
};

interface ProjectsViewProps {
    onNavigate: (view: ViewState) => void;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({ onNavigate }) => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [projects] = useState<ProjectPortfolioItem[]>(MOCK_PORTFOLIO);

  // Stats Calculation
  const activeProjects = projects.filter(p => p.status === 'Active').length;
  const totalValue = projects.reduce((sum, p) => sum + p.budget, 0);
  const delayedProjects = projects.filter(p => p.health === 'Delayed').length;

  // Modal Form State
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    client: '',
    type: 'Residential',
    address: '',
    city: '',
    state: '',
    startDate: '',
    endDate: '',
    budget: '',
    contractType: 'Item Rate'
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Project Created Successfully!");
    setIsModalOpen(false);
  };

  return (
    <div className="h-full flex flex-col pb-20 md:pb-0 relative space-y-6">
      
      {/* 
        ========================================
        PORTFOLIO SUMMARY STATS
        ========================================
      */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                  <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Total Active Projects</p>
                  <h3 className="text-2xl font-bold text-slate-900 mt-1">{activeProjects} <span className="text-lg font-medium text-slate-400">/ {projects.length}</span></h3>
              </div>
              <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                  <Activity className="w-6 h-6" />
              </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                  <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Total Portfolio Value</p>
                  <h3 className="text-2xl font-bold text-slate-900 mt-1">{formatCurrency(totalValue)}</h3>
              </div>
              <div className="p-3 bg-green-50 text-green-600 rounded-lg">
                  <IndianRupee className="w-6 h-6" />
              </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                  <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Critical Alerts</p>
                  <h3 className={`text-2xl font-bold mt-1 ${delayedProjects > 0 ? 'text-red-600' : 'text-slate-900'}`}>
                      {delayedProjects > 0 ? `${delayedProjects} Sites Delayed` : 'All On Track'}
                  </h3>
              </div>
              <div className={`p-3 rounded-lg ${delayedProjects > 0 ? 'bg-red-50 text-red-600' : 'bg-slate-50 text-slate-400'}`}>
                  <AlertTriangle className="w-6 h-6" />
              </div>
          </div>
      </div>

      {/* 
        ========================================
        TOOLBAR (Filter & Toggle)
        ========================================
      */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Projects Directory</h2>
          <p className="text-slate-500 text-sm">View and manage all construction sites</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:flex-none">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
             <input 
                type="text" 
                placeholder="Search projects..." 
                className="w-full md:w-64 pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-orange-500 shadow-sm"
             />
          </div>

          {/* View Toggle */}
          <div className="flex bg-slate-200 p-1 rounded-lg shrink-0">
              <button 
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded transition-all ${viewMode === 'grid' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                title="Grid View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setViewMode('list')}
                className={`p-2 rounded transition-all ${viewMode === 'list' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                title="List View"
              >
                <List className="w-4 h-4" />
              </button>
          </div>

          <button className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-50 shadow-sm">
             <Filter className="w-4 h-4" /> Filter
          </button>
        </div>
      </div>

      {/* 
        ========================================
        GRID VIEW
        ========================================
      */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto pb-8 custom-scrollbar">
            
            {/* Create New Project Card - Always First */}
            <button 
                onClick={() => setIsModalOpen(true)}
                className="border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center p-8 text-slate-400 hover:border-orange-400 hover:text-orange-600 hover:bg-orange-50/50 transition-all min-h-[400px] group h-full"
            >
                <div className="w-20 h-20 rounded-full bg-slate-100 group-hover:bg-orange-100 flex items-center justify-center mb-6 transition-colors shadow-sm">
                    <Plus className="w-10 h-10 text-slate-400 group-hover:text-orange-600 transition-colors" />
                </div>
                <h3 className="text-xl font-bold text-slate-600 group-hover:text-orange-700">New Project</h3>
                <p className="text-sm text-center mt-2 max-w-[200px]">Initialize a new site dashboard</p>
            </button>

            {/* Project Cards */}
            {projects.map((project) => (
                <div 
                    key={project.id} 
                    className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group overflow-hidden flex flex-col h-full cursor-pointer"
                    onClick={() => onNavigate('dashboard')}
                >
                    {/* Cover Image */}
                    <div className="h-48 relative bg-slate-100 shrink-0">
                        <img 
                            src={project.imageUrl} 
                            alt={project.name} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
                        
                        {/* Status Pill */}
                        <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide shadow-sm backdrop-blur-md ${getStatusColor(project.status)}`}>
                            {project.status}
                        </div>

                        {/* Health Indicator (if issue) */}
                        {project.health !== 'On Track' && (
                           <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide shadow-sm flex items-center gap-1">
                              <AlertCircle className="w-3 h-3" /> {project.health}
                           </div>
                        )}
                    </div>

                    {/* Card Body */}
                    <div className="p-5 flex-1 flex flex-col">
                        <div className="mb-4">
                            <h3 className="text-xl font-bold text-slate-900 leading-tight mb-1 group-hover:text-orange-600 transition-colors">{project.name}</h3>
                            <div className="flex items-center gap-2 text-sm text-slate-500">
                                <Briefcase className="w-3.5 h-3.5" />
                                <span>Client: {project.client}</span>
                            </div>
                        </div>

                        <div className="flex items-start gap-2 text-sm text-slate-600 mb-6">
                            <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                            <span className="line-clamp-2">{project.location}</span>
                        </div>

                        {/* Progress */}
                        <div className="mb-6">
                            <div className="flex justify-between items-end mb-2">
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Completion</span>
                                <span className="text-sm font-bold text-slate-800">{project.progress}%</span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                                <div 
                                    className={`h-full rounded-full ${getProgressBarColor(project.status, project.health)}`} 
                                    style={{ width: `${project.progress}%` }}
                                ></div>
                            </div>
                        </div>

                        {/* Footer Metrics */}
                        <div className="mt-auto grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                            <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase">Budget</p>
                                <p className="text-sm font-bold text-slate-800">{formatCurrency(project.budget)}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] font-bold text-slate-400 uppercase">Deadline</p>
                                <p className="text-sm font-bold text-slate-800">{new Date(project.endDate).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</p>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
      )}

      {/* 
        ========================================
        LIST VIEW
        ========================================
      */}
      {viewMode === 'list' && (
         <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex-1">
            <div className="overflow-x-auto">
               <table className="w-full text-left border-collapse">
                  <thead>
                     <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-bold border-b border-slate-200">
                        <th className="px-6 py-4">Project Name</th>
                        <th className="px-6 py-4">Location</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4 w-48">Progress</th>
                        <th className="px-6 py-4 text-right">Budget</th>
                        <th className="px-6 py-4 text-right">Deadline</th>
                        <th className="px-6 py-4 text-center">Action</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                     {projects.map((project) => (
                        <tr key={project.id} className="hover:bg-slate-50 transition-colors group">
                           <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                 <div className="w-10 h-10 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                                    <img src={project.imageUrl} alt="" className="w-full h-full object-cover" />
                                 </div>
                                 <div>
                                    <div className="font-bold text-slate-800 group-hover:text-orange-600 transition-colors">{project.name}</div>
                                    <div className="text-xs text-slate-500">{project.client}</div>
                                 </div>
                              </div>
                           </td>
                           <td className="px-6 py-4 text-slate-600 max-w-[200px] truncate" title={project.location}>
                              {project.location}
                           </td>
                           <td className="px-6 py-4">
                              <div className="flex flex-col gap-1 items-start">
                                 <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                                    project.status === 'Active' ? 'bg-green-50 text-green-700 border-green-200' :
                                    project.status === 'Planning' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                                    'bg-blue-50 text-blue-700 border-blue-200'
                                 }`}>
                                    {project.status}
                                 </span>
                                 {project.health !== 'On Track' && (
                                    <span className="text-[10px] font-bold text-red-600 flex items-center gap-1">
                                       <AlertCircle className="w-3 h-3" /> {project.health}
                                    </span>
                                 )}
                              </div>
                           </td>
                           <td className="px-6 py-4">
                              <div className="w-full bg-slate-100 rounded-full h-1.5 mb-1">
                                 <div 
                                    className={`h-full rounded-full ${getProgressBarColor(project.status, project.health)}`} 
                                    style={{ width: `${project.progress}%` }}
                                 ></div>
                              </div>
                              <span className="text-xs font-bold text-slate-500">{project.progress}% Complete</span>
                           </td>
                           <td className="px-6 py-4 text-right font-medium text-slate-800">
                              {formatCurrency(project.budget)}
                           </td>
                           <td className="px-6 py-4 text-right text-slate-600">
                              {new Date(project.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}
                           </td>
                           <td className="px-6 py-4 text-center">
                              <button 
                                 onClick={() => onNavigate('dashboard')}
                                 className="text-xs font-bold text-orange-600 hover:text-orange-700 border border-orange-200 px-3 py-1.5 rounded hover:bg-orange-50 transition-colors"
                              >
                                 Open
                              </button>
                           </td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
         </div>
      )}

      {/* 
        ========================================
        CREATE PROJECT MODAL
        ========================================
      */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
           {/* Backdrop */}
           <div 
             className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" 
             onClick={() => setIsModalOpen(false)} 
           />
           
           {/* Modal Panel */}
           <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl relative z-10 overflow-hidden flex flex-col max-h-[90vh] animate-scale-in">
              
              {/* Modal Header */}
              <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center shrink-0">
                 <div>
                    <h3 className="font-bold text-xl text-slate-800">Create New Project</h3>
                    <p className="text-xs text-slate-500">Enter project details to initialize dashboard</p>
                 </div>
                 <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-800 p-1 hover:bg-slate-200 rounded-full transition-colors">
                    <X className="w-6 h-6" />
                 </button>
              </div>
              
              {/* Modal Body (Scrollable) */}
              <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                 <form id="create-project-form" onSubmit={handleSubmit} className="space-y-8">
                    
                    {/* Step 1: Basic Info */}
                    <div>
                        <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2 mb-4 flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-xs">1</span>
                            Basic Information
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="col-span-2">
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Project Name</label>
                                <input type="text" name="name" onChange={handleInputChange} className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:border-orange-500 outline-none" placeholder="e.g. Skyline Heights Phase 1" required />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Project Code</label>
                                <input type="text" name="code" onChange={handleInputChange} className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:border-orange-500 outline-none" placeholder="e.g. SKY-001" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Client Name</label>
                                <input type="text" name="client" onChange={handleInputChange} className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:border-orange-500 outline-none" placeholder="e.g. Raheja Developers" />
                            </div>
                            <div className="col-span-2">
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Project Type</label>
                                <select name="type" onChange={handleInputChange} className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:border-orange-500 outline-none bg-white">
                                    <option>Residential</option>
                                    <option>Commercial</option>
                                    <option>Industrial</option>
                                    <option>Infrastructure</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Step 2: Location & Timeline */}
                    <div>
                        <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2 mb-4 flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs">2</span>
                            Location & Timeline
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="col-span-2">
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Site Address</label>
                                <textarea name="address" onChange={handleInputChange} className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:border-orange-500 outline-none h-20 resize-none" placeholder="Full site address..."></textarea>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">City</label>
                                <select name="city" onChange={handleInputChange} className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:border-orange-500 outline-none bg-white">
                                    <option value="">Select City</option>
                                    <option>Gurgaon</option>
                                    <option>Noida</option>
                                    <option>Bangalore</option>
                                    <option>Mumbai</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">State</label>
                                <select name="state" onChange={handleInputChange} className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:border-orange-500 outline-none bg-white">
                                    <option value="">Select State</option>
                                    <option>Haryana</option>
                                    <option>Uttar Pradesh</option>
                                    <option>Karnataka</option>
                                    <option>Maharashtra</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Start Date</label>
                                <input type="date" name="startDate" onChange={handleInputChange} className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:border-orange-500 outline-none" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Est. End Date</label>
                                <input type="date" name="endDate" onChange={handleInputChange} className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:border-orange-500 outline-none" />
                            </div>
                        </div>
                    </div>

                    {/* Step 3: Financials */}
                    <div>
                        <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2 mb-4 flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs">3</span>
                            Financials
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Estimated Budget</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold">₹</span>
                                    <input type="number" name="budget" onChange={handleInputChange} className="w-full pl-8 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:border-orange-500 outline-none" placeholder="0.00" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Contract Type</label>
                                <select name="contractType" onChange={handleInputChange} className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:border-orange-500 outline-none bg-white">
                                    <option>Item Rate</option>
                                    <option>Lump Sum</option>
                                    <option>Cost Plus</option>
                                    <option>Design & Build</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Step 4: Cover Image */}
                    <div>
                        <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2 mb-4 flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-xs">4</span>
                            Project Cover
                        </h4>
                        <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 flex flex-col items-center justify-center text-slate-400 hover:bg-slate-50 hover:border-slate-400 transition-colors cursor-pointer">
                            <Upload className="w-8 h-8 mb-2" />
                            <p className="text-sm font-medium">Drag & Drop cover image here</p>
                            <p className="text-xs text-slate-400 mt-1">or click to browse</p>
                        </div>
                    </div>

                 </form>
              </div>

              {/* Modal Footer */}
              <div className="p-6 border-t border-slate-100 bg-slate-50 shrink-0 flex justify-end gap-3">
                 <button 
                    onClick={() => setIsModalOpen(false)}
                    className="px-6 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
                 >
                    Cancel
                 </button>
                 <button 
                    type="submit"
                    form="create-project-form"
                    className="px-6 py-2.5 text-sm font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-lg shadow-lg shadow-orange-600/20 transition-colors flex items-center gap-2"
                 >
                    <CheckCircle2 className="w-4 h-4" /> Create Project
                 </button>
              </div>

           </div>
        </div>
      )}

    </div>
  );
};