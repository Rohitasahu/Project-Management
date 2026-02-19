import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  PieChart, 
  Package, 
  HardHat, 
  Wallet, 
  ClipboardList, 
  AlertTriangle, 
  CheckSquare, 
  FileText, 
  MessageSquare, 
  ScanLine, 
  Menu, 
  X, 
  Bell, 
  Building2,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Search,
  LogOut,
  Settings,
  CalendarRange,
  Briefcase
} from 'lucide-react';
import { ViewState } from '../types';

interface LayoutProps {
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ currentView, onNavigate, children }) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [currentProject, setCurrentProject] = useState('Skyline Tower B');

  // Desktop Sidebar Structure
  const sidebarGroups = [
    {
      title: 'Overview',
      items: [
        { id: 'projects' as ViewState, label: 'Projects', icon: Briefcase },
        { id: 'dashboard' as ViewState, label: 'Dashboard', icon: LayoutDashboard },
        { id: 'analytics' as ViewState, label: 'Analytics', icon: PieChart },
      ]
    },
    {
      title: 'Resource Mgmt',
      items: [
        { id: 'materials' as ViewState, label: 'Inventory', icon: Package },
        { id: 'labour' as ViewState, label: 'Labour', icon: HardHat },
      ]
    },
    {
      title: 'Financials',
      items: [
        { id: 'budget' as ViewState, label: 'Budget', icon: ClipboardList },
        { id: 'petty-cash' as ViewState, label: 'Petty Cash', icon: Wallet },
        { id: 'procurement' as ViewState, label: 'Procurement', icon: Package }, // Reusing Package icon or specific one
      ]
    },
    {
      title: 'Site Ops',
      items: [
        { id: 'schedule' as ViewState, label: 'Schedule', icon: CalendarRange },
        { id: 'tasks' as ViewState, label: 'Tasks', icon: CheckSquare },
        { id: 'issues' as ViewState, label: 'Issues', icon: AlertTriangle },
        { id: 'documents' as ViewState, label: 'Documents', icon: FileText },
      ]
    }
  ];

  // Mobile Bottom Navigation (Key Actions)
  const mobileNavItems = [
    { id: 'dashboard' as ViewState, label: 'Home', icon: LayoutDashboard },
    { id: 'tasks' as ViewState, label: 'Tasks', icon: CheckSquare },
    { id: 'scan' as ViewState, label: 'Scan', icon: ScanLine, isPrimary: true },
    { id: 'chat' as ViewState, label: 'Chat', icon: MessageSquare },
  ];

  const handleNavClick = (view: ViewState) => {
    onNavigate(view);
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-inter">
      {/* 
        ========================================
        DESKTOP SIDEBAR 
        ========================================
      */}
      <aside 
        className={`hidden md:flex flex-col bg-slate-900 text-slate-300 transition-all duration-300 ease-in-out z-20 ${
          isSidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {/* Brand */}
        <div className="h-16 flex items-center px-4 border-b border-slate-800">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="bg-orange-500 p-1.5 rounded-lg flex-shrink-0">
               <Building2 className="w-5 h-5 text-white" />
            </div>
            {!isSidebarCollapsed && (
              <span className="font-bold text-lg text-white tracking-tight whitespace-nowrap">
                ConstructFlow
              </span>
            )}
          </div>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto py-6 space-y-8 custom-scrollbar">
          {sidebarGroups.map((group, idx) => (
            <div key={idx} className="px-3">
              {!isSidebarCollapsed && (
                <h3 className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  {group.title}
                </h3>
              )}
              <div className="space-y-1">
                {group.items.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    title={isSidebarCollapsed ? item.label : ''}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                      currentView === item.id 
                        ? 'bg-orange-600 text-white shadow-lg shadow-orange-900/20' 
                        : 'hover:bg-slate-800 hover:text-white'
                    } ${isSidebarCollapsed ? 'justify-center' : ''}`}
                  >
                    <item.icon className={`w-5 h-5 flex-shrink-0 ${
                      currentView === item.id ? 'text-white' : 'text-slate-400 group-hover:text-white'
                    }`} />
                    {!isSidebarCollapsed && (
                      <span className="font-medium text-sm whitespace-nowrap">{item.label}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* Sidebar Footer / Collapse Toggle */}
        <div className="p-4 border-t border-slate-800 bg-slate-900">
          <button 
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="w-full flex items-center justify-center p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            {isSidebarCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
        </div>
      </aside>


      {/* 
        ========================================
        MAIN CONTENT WRAPPER
        ========================================
      */}
      <div className="flex-1 flex flex-col h-full w-full relative">
        
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 lg:px-8 z-10">
          {/* Left: Mobile Toggle & Desktop Search/Breadcrumb */}
          <div className="flex items-center gap-4">
            <button 
              className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>
            
            {/* Desktop: Project Selector */}
            <div className="hidden md:flex items-center gap-3 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
               <Building2 className="w-4 h-4 text-slate-500" />
               <select 
                  value={currentProject}
                  onChange={(e) => setCurrentProject(e.target.value)}
                  className="bg-transparent text-sm font-semibold text-slate-700 focus:outline-none cursor-pointer"
               >
                  <option>Skyline Tower B</option>
                  <option>Riverside Community Center</option>
                  <option>City Mall Phase 2</option>
               </select>
               <ChevronDown className="w-3 h-3 text-slate-400" />
            </div>

            {/* Mobile Project Title (Simple) */}
            <span className="md:hidden font-bold text-slate-800 truncate max-w-[150px]">
              {currentProject}
            </span>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-3 md:gap-6">
            <div className="hidden md:flex relative">
                <input 
                    type="text" 
                    placeholder="Search..." 
                    className="pl-9 pr-4 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-orange-500 w-64"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>

            <button className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-orange-500 rounded-full border-2 border-white"></span>
            </button>
            
            <div className="h-8 w-px bg-slate-200 mx-1 hidden md:block"></div>
            
            <div className="flex items-center gap-3 cursor-pointer hover:bg-slate-50 p-1.5 rounded-lg transition-colors">
              <img src="https://picsum.photos/40/40" alt="Profile" className="w-8 h-8 rounded-full border border-slate-200" />
              <div className="hidden md:block text-left">
                <p className="text-sm font-bold text-slate-700 leading-none">Alex Morgan</p>
                <p className="text-xs text-slate-500 mt-1 leading-none">Site Superintendent</p>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto bg-slate-50/50 p-4 md:p-8 pb-20 md:pb-8">
           {children}
        </main>

        {/* 
          ========================================
          MOBILE BOTTOM NAVIGATION
          ========================================
        */}
        <nav className="md:hidden fixed bottom-0 left-0 w-full bg-white border-t border-slate-200 pb-safe z-30 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
           <div className="flex justify-around items-center h-16 px-2">
              {mobileNavItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${
                    item.isPrimary ? '-mt-6' : ''
                  }`}
                >
                  {item.isPrimary ? (
                    // Floating Action Button Style for Primary Action (Scan)
                    <div className={`p-4 rounded-full shadow-lg transform transition-transform active:scale-95 ${
                      currentView === item.id ? 'bg-orange-600 text-white' : 'bg-slate-900 text-white'
                    }`}>
                      <item.icon className="w-6 h-6" />
                    </div>
                  ) : (
                    // Standard Tab
                    <div className={`flex flex-col items-center ${
                      currentView === item.id ? 'text-orange-600' : 'text-slate-500'
                    }`}>
                      <item.icon className="w-5 h-5" />
                      <span className="text-[10px] font-medium mt-1">{item.label}</span>
                    </div>
                  )}
                </button>
              ))}
              {/* Menu Button for non-critical items */}
              <button 
                onClick={() => setIsMobileMenuOpen(true)}
                className="flex flex-col items-center justify-center w-full h-full space-y-1 text-slate-500"
              >
                  <Menu className="w-5 h-5" />
                  <span className="text-[10px] font-medium mt-1">More</span>
              </button>
           </div>
        </nav>
      </div>

      {/* 
        ========================================
        MOBILE FULL MENU (HAMBURGER DRAWER)
        ========================================
      */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          
          {/* Drawer Panel */}
          <div className="absolute right-0 top-0 bottom-0 w-[280px] bg-white shadow-2xl flex flex-col animate-slide-in">
             <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <div className="flex items-center gap-2 font-bold text-slate-800">
                   <div className="bg-orange-500 p-1.5 rounded text-white">
                      <Building2 className="w-4 h-4" />
                   </div>
                   ConstructFlow
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 bg-white rounded-full text-slate-400 hover:text-slate-800 shadow-sm border border-slate-100">
                  <X className="w-5 h-5" />
                </button>
             </div>

             <div className="p-5 border-b border-slate-100">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">Current Project</label>
                <select 
                    value={currentProject}
                    onChange={(e) => setCurrentProject(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 outline-none focus:border-orange-500"
                >
                    <option>Skyline Tower B</option>
                    <option>Riverside Comm. Center</option>
                </select>
             </div>

             <div className="flex-1 overflow-y-auto p-4 space-y-6">
                {sidebarGroups.map((group, idx) => (
                  <div key={idx}>
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 pl-2">
                      {group.title}
                    </h4>
                    <div className="space-y-1">
                      {group.items.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => handleNavClick(item.id)}
                          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-sm font-medium ${
                            currentView === item.id 
                              ? 'bg-orange-50 text-orange-700' 
                              : 'text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <item.icon className="w-4 h-4" />
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
             </div>
             
             <div className="p-4 border-t border-slate-100 bg-slate-50 space-y-2">
                <button className="w-full flex items-center gap-3 px-4 py-3 text-slate-600 font-medium text-sm hover:bg-white rounded-lg transition-colors">
                   <Settings className="w-4 h-4" /> Settings
                </button>
                <button className="w-full flex items-center gap-3 px-4 py-3 text-red-600 font-medium text-sm hover:bg-red-50 rounded-lg transition-colors">
                   <LogOut className="w-4 h-4" /> Sign Out
                </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};