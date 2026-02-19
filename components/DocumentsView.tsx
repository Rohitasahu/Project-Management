import React, { useState } from 'react';
import { 
  Folder, 
  FileText, 
  Image as ImageIcon, 
  LayoutGrid, 
  List, 
  Upload, 
  Search, 
  Filter, 
  MoreVertical, 
  ChevronRight, 
  Download, 
  Share2, 
  File,
  AlertOctagon,
  HardDrive,
  Plus,
  X,
  Send,
  History,
  CheckCircle2,
  Clock
} from 'lucide-react';

// --- Types ---

type FileStatus = 'GFC' | 'Draft' | 'Superseded';
type FileType = 'PDF' | 'DWG' | 'IMG' | 'DOC';

interface DocFile {
  id: string;
  name: string;
  type: FileType;
  size: string;
  uploadedBy: string;
  date: string;
  status: FileStatus;
  revision: string;
  folderId: string;
}

interface FolderStructure {
  id: string;
  name: string;
  subFolders?: FolderStructure[];
}

interface TransmittalLog {
  id: string;
  docId: string;
  docName: string;
  revision: string;
  sentTo: string;
  purpose: 'For Construction' | 'For Approval' | 'For Information';
  message: string;
  date: string;
  sentBy: string;
}

// --- Mock Data ---

const FOLDER_TREE: FolderStructure[] = [
  {
    id: 'drawings',
    name: 'Drawings (GFC)',
    subFolders: [
      { id: 'arch', name: 'Architectural' },
      { id: 'struct', name: 'Structural' },
      { id: 'mep', name: 'MEP Services' },
    ]
  },
  {
    id: 'contracts',
    name: 'Contracts & Legal',
    subFolders: [
      { id: 'vendor', name: 'Vendor Agreements' },
      { id: 'noc', name: 'NOCs & Permits' },
    ]
  },
  {
    id: 'photos',
    name: 'Site Photos',
    subFolders: [
      { id: 'prog-oct', name: 'Progress Oct 24' },
      { id: 'safety', name: 'Safety Inspections' },
    ]
  },
  {
    id: 'invoices',
    name: 'Invoices & Challans'
  }
];

const MOCK_FILES: DocFile[] = [
  { id: 'F001', name: 'Tower_B_Foundation_Layout_Rev3.pdf', type: 'PDF', size: '4.2 MB', uploadedBy: 'Rahul (Architect)', date: '2024-05-20', status: 'GFC', revision: 'Rev 3', folderId: 'struct' },
  { id: 'F002', name: 'Ground_Floor_Beam_Detail.dwg', type: 'DWG', size: '12.5 MB', uploadedBy: 'Siva Structural', date: '2024-05-18', status: 'Draft', revision: 'Rev 1', folderId: 'struct' },
  { id: 'F003', name: 'Old_Foundation_Layout_Rev2.pdf', type: 'PDF', size: '4.1 MB', uploadedBy: 'Rahul (Architect)', date: '2024-04-10', status: 'Superseded', revision: 'Rev 2', folderId: 'struct' },
  { id: 'F004', name: 'NOC_Fire_Department.pdf', type: 'PDF', size: '1.2 MB', uploadedBy: 'Legal Team', date: '2024-01-15', status: 'GFC', revision: 'Rev 0', folderId: 'noc' },
  { id: 'F005', name: 'Vendor_Agreement_L&T.docx', type: 'DOC', size: '850 KB', uploadedBy: 'Procurement', date: '2023-11-20', status: 'GFC', revision: 'Rev 0', folderId: 'vendor' },
  { id: 'F006', name: 'Site_Progress_Oct_24_01.jpg', type: 'IMG', size: '3.5 MB', uploadedBy: 'Site Super', date: '2024-05-21', status: 'Draft', revision: '-', folderId: 'prog-oct' },
  { id: 'F007', name: 'Site_Progress_Oct_24_02.jpg', type: 'IMG', size: '3.8 MB', uploadedBy: 'Site Super', date: '2024-05-21', status: 'Draft', revision: '-', folderId: 'prog-oct' },
];

const MOCK_TRANSMITTALS: TransmittalLog[] = [
  { id: 'TR-1055', docId: 'F001', docName: 'Tower_B_Foundation_Layout_Rev3.pdf', revision: 'Rev 3', sentTo: 'L&T Construction', purpose: 'For Construction', message: 'Please proceed with excavation based on this layout.', date: '2024-05-20', sentBy: 'Alex Morgan' },
  { id: 'TR-1054', docId: 'F004', docName: 'NOC_Fire_Department.pdf', revision: 'Rev 0', sentTo: 'Municipal Corp', purpose: 'For Information', message: 'Submitted for record.', date: '2024-05-15', sentBy: 'Legal Dept' },
];

const CONTRACTORS = ['L&T Construction', 'Siva Structural', 'Shree Balaji Traders', 'Municipal Corp', 'Client (Raheja)'];

// --- Helpers ---

const getStatusStyle = (status: FileStatus) => {
  switch (status) {
    case 'GFC': return 'bg-green-100 text-green-700 border-green-200';
    case 'Draft': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    case 'Superseded': return 'bg-red-50 text-red-600 border-red-100 opacity-70';
    default: return 'bg-slate-100 text-slate-600';
  }
};

const getFileIcon = (type: FileType) => {
  switch (type) {
    case 'PDF': return <FileText className="w-8 h-8 text-red-500" />;
    case 'DWG': return <HardDrive className="w-8 h-8 text-blue-600" />;
    case 'IMG': return <ImageIcon className="w-8 h-8 text-purple-600" />;
    case 'DOC': return <FileText className="w-8 h-8 text-blue-400" />;
    default: return <File className="w-8 h-8 text-slate-400" />;
  }
};

// Recursive function to add a node to the tree
const addNodeToTree = (nodes: FolderStructure[], parentId: string | null, newNode: FolderStructure): FolderStructure[] => {
  if (parentId === null) {
    return [...nodes, newNode];
  }
  return nodes.map(node => {
    if (node.id === parentId) {
      return { ...node, subFolders: [...(node.subFolders || []), newNode] };
    }
    if (node.subFolders) {
      return { ...node, subFolders: addNodeToTree(node.subFolders, parentId, newNode) };
    }
    return node;
  });
};

// --- Sub-Components (Moved Outside) ---

interface FolderItemProps {
  folder: FolderStructure;
  level?: number;
  expandedFolders: string[];
  currentFolderId: string;
  onToggle: (id: string) => void;
  onSelect: (id: string) => void;
  onAddSubFolder: (parentId: string) => void;
}

const FolderItem: React.FC<FolderItemProps> = ({ 
  folder, 
  level = 0, 
  expandedFolders, 
  currentFolderId, 
  onToggle, 
  onSelect,
  onAddSubFolder
}) => {
  const isExpanded = expandedFolders.includes(folder.id);
  const isSelected = currentFolderId === folder.id;
  const hasSubs = !!folder.subFolders?.length;

  return (
    <div className="select-none">
      <div 
        className={`group flex items-center justify-between px-3 py-2 cursor-pointer transition-colors rounded-lg mb-0.5 ${
          isSelected ? 'bg-orange-100 text-orange-700 font-bold' : 'hover:bg-slate-100 text-slate-700'
        }`}
        style={{ paddingLeft: `${level * 16 + 12}px` }}
        onClick={() => onSelect(folder.id)}
      >
        <div className="flex items-center gap-2 overflow-hidden">
           {/* Chevron - Toggle Only */}
           <div 
              onClick={(e) => {
                 e.stopPropagation();
                 onToggle(folder.id);
              }}
              className={`p-0.5 rounded-md hover:bg-black/5 transition-colors ${hasSubs ? '' : 'invisible'}`}
           >
              <ChevronRight className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
           </div>

           <Folder className={`w-4 h-4 shrink-0 ${isSelected ? 'fill-orange-500 text-orange-600' : 'text-slate-400'}`} />
           <span className="text-sm truncate">{folder.name}</span>
        </div>
        
        {/* Hover Action: Add Subfolder */}
        <button 
           onClick={(e) => {
              e.stopPropagation();
              onAddSubFolder(folder.id);
           }}
           className="opacity-0 group-hover:opacity-100 p-1 hover:bg-slate-200 rounded text-slate-500 transition-opacity"
           title="Add Sub-folder"
        >
           <Plus className="w-3 h-3" />
        </button>
      </div>
      
      {hasSubs && isExpanded && (
        <div>
          {folder.subFolders!.map(sub => (
            <FolderItem 
               key={sub.id} 
               folder={sub} 
               level={level + 1}
               expandedFolders={expandedFolders}
               currentFolderId={currentFolderId}
               onToggle={onToggle}
               onSelect={onSelect}
               onAddSubFolder={onAddSubFolder}
            />
          ))}
        </div>
      )}
    </div>
  );
};

interface FileCardProps {
  file: DocFile;
  onShare: (file: DocFile) => void;
}

const FileCard: React.FC<FileCardProps> = ({ file, onShare }) => (
  <div className={`bg-white rounded-xl border shadow-sm hover:shadow-md transition-all group relative flex flex-col ${
    file.status === 'Superseded' ? 'border-red-100 bg-red-50/10' : 'border-slate-200'
  }`}>
    {file.status === 'Superseded' && (
      <div className="absolute inset-0 bg-white/40 z-10 pointer-events-none rounded-xl" />
    )}
    <div className="p-4 flex items-start justify-between border-b border-slate-50">
       <div className="bg-slate-50 p-3 rounded-lg relative z-0">
          {getFileIcon(file.type)}
          <span className="absolute -bottom-1 -right-1 bg-slate-800 text-white text-[8px] px-1 rounded uppercase font-bold">{file.type}</span>
       </div>
       <div className="relative z-20 flex gap-2">
          <button 
            onClick={() => onShare(file)}
            className="text-slate-400 hover:text-blue-600 hover:bg-blue-50 p-1.5 rounded-lg transition-colors"
            title="Share / Transmittal"
          >
             <Share2 className="w-4 h-4" />
          </button>
          <button className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100">
             <MoreVertical className="w-4 h-4" />
          </button>
       </div>
    </div>
    <div className="p-4 flex-1 flex flex-col relative z-0">
       <div className="flex justify-between items-start mb-2">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStatusStyle(file.status)}`}>
             {file.status === 'Superseded' ? <span className="flex items-center gap-1"><AlertOctagon className="w-3 h-3"/> Void</span> : file.status}
          </span>
          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">{file.revision}</span>
       </div>
       <h4 className={`text-sm font-bold mb-1 line-clamp-2 ${file.status === 'Superseded' ? 'text-slate-500 line-through decoration-red-400' : 'text-slate-800'}`}>
         {file.name}
       </h4>
       <div className="mt-auto pt-3 flex items-end justify-between text-xs text-slate-500">
          <div>
             <p className="font-medium">{file.uploadedBy}</p>
             <p>{file.date}</p>
          </div>
          <p>{file.size}</p>
       </div>
    </div>
  </div>
);

interface FileListItemProps {
  file: DocFile;
  onShare: (file: DocFile) => void;
}

const FileListItem: React.FC<FileListItemProps> = ({ file, onShare }) => (
  <div className={`flex items-center gap-4 p-3 bg-white border-b border-slate-100 hover:bg-slate-50 transition-colors ${
     file.status === 'Superseded' ? 'opacity-70 bg-slate-50' : ''
  }`}>
     <div className="w-10 h-10 flex items-center justify-center bg-slate-100 rounded-lg shrink-0">
        {getFileIcon(file.type)}
     </div>
     <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
           <h4 className={`text-sm font-bold truncate ${file.status === 'Superseded' ? 'text-slate-500 line-through decoration-red-400' : 'text-slate-800'}`}>
             {file.name}
           </h4>
           <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${getStatusStyle(file.status)}`}>
             {file.status}
           </span>
           {file.status === 'Superseded' && <span className="text-[10px] text-red-500 font-bold uppercase">(Do Not Use)</span>}
        </div>
        <p className="text-xs text-slate-500 flex items-center gap-2">
           <span>{file.revision}</span> • <span>{file.size}</span> • <span>Updated {file.date} by {file.uploadedBy}</span>
        </p>
     </div>
     <div className="flex items-center gap-2 shrink-0">
        <button className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full">
           <Download className="w-4 h-4" />
        </button>
        <button 
            onClick={() => onShare(file)}
            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full" 
            title="Create Transmittal"
        >
           <Share2 className="w-4 h-4" />
        </button>
        <button className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full">
           <MoreVertical className="w-4 h-4" />
        </button>
     </div>
  </div>
);

// --- Main Component ---

export const DocumentsView: React.FC = () => {
  const [activeSection, setActiveSection] = useState<'files' | 'transmittals'>('files');
  const [folderStructure, setFolderStructure] = useState<FolderStructure[]>(FOLDER_TREE);
  const [currentFolderId, setCurrentFolderId] = useState<string>('struct');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [expandedFolders, setExpandedFolders] = useState<string[]>(['drawings', 'contracts', 'photos']);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Transmittal State
  const [transmittals, setTransmittals] = useState<TransmittalLog[]>(MOCK_TRANSMITTALS);
  const [isTransmittalModalOpen, setIsTransmittalModalOpen] = useState(false);
  const [fileToTransmit, setFileToTransmit] = useState<DocFile | null>(null);
  
  // Transmittal Form State
  const [transmittalForm, setTransmittalForm] = useState({
    sentTo: '',
    purpose: 'For Construction',
    message: ''
  });

  // Folder Creation State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createParentId, setCreateParentId] = useState<string | null>(null);
  const [newFolderName, setNewFolderName] = useState('');

  // Logic
  const toggleFolder = (id: string) => {
    setExpandedFolders(prev => 
      prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
    );
  };

  const currentFiles = MOCK_FILES.filter(f => f.folderId === currentFolderId || searchQuery !== '' && f.name.toLowerCase().includes(searchQuery.toLowerCase()));

  const openCreateModal = (parentId: string | null) => {
    setCreateParentId(parentId);
    setNewFolderName('');
    setIsCreateModalOpen(true);
  };

  const handleCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;

    const newFolderId = `folder-${Date.now()}`;
    const newFolder: FolderStructure = {
      id: newFolderId,
      name: newFolderName,
      subFolders: []
    };

    const updatedTree = addNodeToTree(folderStructure, createParentId, newFolder);
    setFolderStructure(updatedTree);
    
    if (createParentId) {
       if (!expandedFolders.includes(createParentId)) {
          setExpandedFolders(prev => [...prev, createParentId]);
       }
    }
    setCurrentFolderId(newFolderId);
    
    setIsCreateModalOpen(false);
    setCreateParentId(null);
  };

  const openTransmittalModal = (file: DocFile) => {
    setFileToTransmit(file);
    setTransmittalForm({
        sentTo: CONTRACTORS[0],
        purpose: 'For Construction',
        message: `Please find attached ${file.revision} of the document.`
    });
    setIsTransmittalModalOpen(true);
  };

  const handleSendTransmittal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileToTransmit) return;

    const newTransmittal: TransmittalLog = {
        id: `TR-${Math.floor(Math.random() * 10000)}`,
        docId: fileToTransmit.id,
        docName: fileToTransmit.name,
        revision: fileToTransmit.revision,
        sentTo: transmittalForm.sentTo,
        purpose: transmittalForm.purpose as TransmittalLog['purpose'],
        message: transmittalForm.message,
        date: new Date().toISOString().split('T')[0],
        sentBy: 'Alex Morgan'
    };

    setTransmittals([newTransmittal, ...transmittals]);
    setIsTransmittalModalOpen(false);
    alert("Transmittal Issued Successfully! Logged in History.");
  };

  const getBreadcrumbs = () => {
     if (activeSection === 'transmittals') {
         return (
            <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
                <span>Documents</span>
                <ChevronRight className="w-4 h-4" />
                <span className="font-bold text-slate-800">Transmittal History</span>
            </div>
         );
     }

     const findPath = (nodes: FolderStructure[], targetId: string, path: string[]): string[] | null => {
        for (const node of nodes) {
           if (node.id === targetId) return [...path, node.name];
           if (node.subFolders) {
              const result = findPath(node.subFolders, targetId, [...path, node.name]);
              if (result) return result;
           }
        }
        return null;
     };

     const path = findPath(folderStructure, currentFolderId, []);
     if (!path) return <span className="font-bold text-slate-800">Search Results</span>;

     return (
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-4 flex-wrap">
           <span>Documents</span>
           {path.map((segment, idx) => (
              <React.Fragment key={idx}>
                 <ChevronRight className="w-4 h-4" />
                 <span className={idx === path.length - 1 ? "font-bold text-slate-800" : ""}>{segment}</span>
              </React.Fragment>
           ))}
        </div>
     );
  };

  return (
    <div className="h-full flex flex-col pb-20 md:pb-0 overflow-hidden relative">
      
      {/* 
        ========================================
        SPLIT VIEW CONTAINER
        ========================================
      */}
      <div className="flex-1 flex flex-col md:flex-row h-full overflow-hidden bg-white md:bg-transparent rounded-xl md:rounded-none shadow-sm md:shadow-none border border-slate-200 md:border-none">
        
        {/* LEFT SIDEBAR (Navigation) */}
        <aside className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-slate-200 flex flex-col shrink-0">
           
           {/* Primary Nav Switch */}
           <div className="p-2 border-b border-slate-100 flex gap-2">
              <button 
                onClick={() => setActiveSection('files')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition-colors ${
                    activeSection === 'files' ? 'bg-orange-50 text-orange-700' : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                 <Folder className="w-4 h-4" /> Files
              </button>
              <button 
                onClick={() => setActiveSection('transmittals')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition-colors ${
                    activeSection === 'transmittals' ? 'bg-orange-50 text-orange-700' : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                 <History className="w-4 h-4" /> History
              </button>
           </div>

           {/* Folder Tree (Only visible if Files active) */}
           {activeSection === 'files' && (
               <>
                <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <h3 className="font-bold text-xs text-slate-500 uppercase tracking-wider">
                        Folders
                    </h3>
                    <button 
                        onClick={() => openCreateModal(null)}
                        className="p-1 hover:bg-slate-200 rounded text-slate-500 transition-colors"
                        title="New Root Folder"
                    >
                        <Plus className="w-4 h-4" />
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
                    {folderStructure.map(folder => (
                        <FolderItem 
                            key={folder.id} 
                            folder={folder} 
                            expandedFolders={expandedFolders}
                            currentFolderId={currentFolderId}
                            onToggle={toggleFolder}
                            onSelect={setCurrentFolderId}
                            onAddSubFolder={openCreateModal}
                        />
                    ))}
                </div>
                {/* Storage Usage Placeholder */}
                <div className="p-4 bg-slate-50 border-t border-slate-200">
                    <div className="flex justify-between items-end mb-2">
                        <span className="text-xs font-bold text-slate-600">Storage</span>
                        <span className="text-xs font-medium text-slate-400">75% Used</span>
                    </div>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-orange-500 h-full w-3/4 rounded-full"></div>
                    </div>
                </div>
               </>
           )}

           {/* Transmittal Summary (Only visible if Transmittals active) */}
           {activeSection === 'transmittals' && (
               <div className="flex-1 p-4 bg-slate-50/30">
                   <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 mb-4">
                        <h4 className="text-blue-800 font-bold text-sm mb-1">Total Issued</h4>
                        <p className="text-2xl font-bold text-blue-900">{transmittals.length}</p>
                   </div>
                   <p className="text-xs text-slate-500 leading-relaxed">
                       Transmittals serve as a formal record of document delivery. Use this log for legal and audit purposes.
                   </p>
               </div>
           )}
        </aside>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 flex flex-col min-w-0 bg-slate-50/50 md:bg-transparent relative">
           
           {/* Top Toolbar */}
           <div className="p-4 md:px-8 md:pt-2 md:pb-6 flex flex-col gap-4 bg-white md:bg-transparent border-b md:border-b-0 border-slate-200">
              {getBreadcrumbs()}
              
              {activeSection === 'files' ? (
                  <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
                     {/* Search */}
                     <div className="relative w-full md:w-80">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input 
                           type="text" 
                           placeholder="Search filenames..." 
                           value={searchQuery}
                           onChange={(e) => setSearchQuery(e.target.value)}
                           className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-orange-500 bg-white"
                        />
                     </div>

                     <div className="flex items-center gap-2 w-full md:w-auto">
                        {/* View Toggle */}
                        <div className="flex bg-slate-200 p-1 rounded-lg shrink-0">
                           <button 
                             onClick={() => setViewMode('grid')}
                             className={`p-1.5 rounded transition-all ${viewMode === 'grid' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                           >
                             <LayoutGrid className="w-4 h-4" />
                           </button>
                           <button 
                             onClick={() => setViewMode('list')}
                             className={`p-1.5 rounded transition-all ${viewMode === 'list' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                           >
                             <List className="w-4 h-4" />
                           </button>
                        </div>

                        {/* Filter Button */}
                        <button className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-50">
                           <Filter className="w-4 h-4" /> Filter
                        </button>
                     </div>
                  </div>
              ) : (
                  // Transmittal View Toolbar (Simpler)
                  <div className="flex items-center justify-between">
                      <h3 className="font-bold text-lg text-slate-800">Transmittal Log</h3>
                      <button className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-50">
                         <Download className="w-4 h-4" /> Export Report
                      </button>
                  </div>
              )}

              {/* Upload Zone (Only Files) */}
              {activeSection === 'files' && (
                  <div className="w-full border-2 border-dashed border-slate-300 rounded-xl p-6 flex flex-col items-center justify-center text-slate-500 bg-slate-50 hover:bg-orange-50 hover:border-orange-300 hover:text-orange-600 transition-colors cursor-pointer group">
                     <Upload className="w-8 h-8 mb-2 text-slate-400 group-hover:text-orange-500" />
                     <p className="text-sm font-medium">Drag & Drop files here to upload</p>
                     <p className="text-xs text-slate-400 mt-1">Supports PDF, DWG, DOCX, JPG</p>
                  </div>
              )}
           </div>

           {/* Content Display Switch */}
           <div className="flex-1 overflow-y-auto p-4 md:px-8 custom-scrollbar">
              
              {/* VIEW 1: FILES */}
              {activeSection === 'files' && (
                  currentFiles.length === 0 ? (
                     <div className="h-full flex flex-col items-center justify-center text-slate-400 pb-20">
                        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                           <Search className="w-8 h-8 opacity-50" />
                        </div>
                        <p>No files found in this folder.</p>
                     </div>
                  ) : (
                     <>
                        {viewMode === 'grid' ? (
                           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                              {currentFiles.map(file => <FileCard key={file.id} file={file} onShare={openTransmittalModal} />)}
                           </div>
                        ) : (
                           <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                              <div className="divide-y divide-slate-100">
                                 {currentFiles.map(file => <FileListItem key={file.id} file={file} onShare={openTransmittalModal} />)}
                              </div>
                           </div>
                        )}
                     </>
                  )
              )}

              {/* VIEW 2: TRANSMITTAL HISTORY */}
              {activeSection === 'transmittals' && (
                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                      <table className="w-full text-left">
                          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase font-bold">
                              <tr>
                                  <th className="px-6 py-4">Transmittal ID</th>
                                  <th className="px-6 py-4">To (Recipient)</th>
                                  <th className="px-6 py-4">Document Issued</th>
                                  <th className="px-6 py-4">Purpose</th>
                                  <th className="px-6 py-4 text-right">Date Sent</th>
                                  <th className="px-6 py-4 text-center">Status</th>
                              </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-sm">
                              {transmittals.map(tr => (
                                  <tr key={tr.id} className="hover:bg-slate-50 transition-colors">
                                      <td className="px-6 py-4 font-mono text-xs font-bold text-slate-500">
                                          {tr.id}
                                      </td>
                                      <td className="px-6 py-4 font-bold text-slate-800">
                                          {tr.sentTo}
                                      </td>
                                      <td className="px-6 py-4">
                                          <div className="font-medium text-slate-700">{tr.docName}</div>
                                          <div className="text-xs text-slate-500">{tr.revision}</div>
                                      </td>
                                      <td className="px-6 py-4">
                                          <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide border ${
                                              tr.purpose === 'For Construction' ? 'bg-red-50 text-red-700 border-red-100' :
                                              tr.purpose === 'For Approval' ? 'bg-orange-50 text-orange-700 border-orange-100' :
                                              'bg-blue-50 text-blue-700 border-blue-100'
                                          }`}>
                                              {tr.purpose}
                                          </span>
                                      </td>
                                      <td className="px-6 py-4 text-right text-slate-600">
                                          {tr.date}
                                      </td>
                                      <td className="px-6 py-4 text-center">
                                          <span className="inline-flex items-center gap-1 text-green-600 bg-green-50 px-2 py-1 rounded-full text-xs font-bold">
                                              <CheckCircle2 className="w-3 h-3" /> Sent
                                          </span>
                                      </td>
                                  </tr>
                              ))}
                          </tbody>
                      </table>
                      {transmittals.length === 0 && (
                          <div className="p-8 text-center text-slate-400">No transmittals issued yet.</div>
                      )}
                  </div>
              )}

           </div>
        </main>
      </div>

      {/* 
        ========================================
        CREATE FOLDER MODAL
        ========================================
      */}
      {isCreateModalOpen && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsCreateModalOpen(false)} />
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm relative z-10 overflow-hidden animate-slide-up">
               <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                  <h3 className="font-bold text-lg text-slate-800">Create New Folder</h3>
                  <button onClick={() => setIsCreateModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
               </div>
               <form onSubmit={handleCreateFolder} className="p-6">
                  <div className="mb-4">
                     <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Folder Name</label>
                     <input 
                        type="text" 
                        value={newFolderName}
                        onChange={(e) => setNewFolderName(e.target.value)}
                        className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:border-orange-500 outline-none" 
                        placeholder="e.g. Storm Damage Report" 
                        autoFocus
                     />
                  </div>
                  <div className="flex justify-end gap-3">
                     <button 
                        type="button" 
                        onClick={() => setIsCreateModalOpen(false)}
                        className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100 rounded-lg"
                     >
                        Cancel
                     </button>
                     <button 
                        type="submit" 
                        className="px-4 py-2 text-sm font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-lg shadow-lg shadow-orange-600/20"
                     >
                        Create
                     </button>
                  </div>
               </form>
            </div>
         </div>
      )}

      {/* 
        ========================================
        TRANSMITTAL MODAL
        ========================================
      */}
      {isTransmittalModalOpen && fileToTransmit && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsTransmittalModalOpen(false)} />
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg relative z-10 overflow-hidden animate-slide-up">
               <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                  <div>
                      <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                          <Send className="w-5 h-5 text-orange-600" />
                          Issue Transmittal
                      </h3>
                      <p className="text-xs text-slate-500">Formal document issuance record</p>
                  </div>
                  <button onClick={() => setIsTransmittalModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
               </div>
               
               <form onSubmit={handleSendTransmittal} className="p-6 space-y-4">
                  {/* File Context */}
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex items-center gap-3">
                      <div className="bg-white p-2 rounded border border-slate-100">
                          {getFileIcon(fileToTransmit.type)}
                      </div>
                      <div>
                          <p className="font-bold text-sm text-slate-800 line-clamp-1">{fileToTransmit.name}</p>
                          <p className="text-xs text-slate-500">{fileToTransmit.revision} • {fileToTransmit.status}</p>
                      </div>
                  </div>

                  <div>
                     <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Send To (Recipient)</label>
                     <select 
                        className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:border-orange-500 outline-none bg-white"
                        value={transmittalForm.sentTo}
                        onChange={(e) => setTransmittalForm({...transmittalForm, sentTo: e.target.value})}
                     >
                        {CONTRACTORS.map(c => <option key={c} value={c}>{c}</option>)}
                     </select>
                  </div>

                  <div>
                     <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Purpose of Issue</label>
                     <select 
                        className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:border-orange-500 outline-none bg-white"
                        value={transmittalForm.purpose}
                        onChange={(e) => setTransmittalForm({...transmittalForm, purpose: e.target.value})}
                     >
                        <option>For Construction</option>
                        <option>For Approval</option>
                        <option>For Information</option>
                        <option>For Quotation</option>
                     </select>
                  </div>

                  <div>
                     <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Remarks / Message</label>
                     <textarea 
                        className="w-full p-2.5 border border-slate-200 rounded-lg text-sm focus:border-orange-500 outline-none h-24 resize-none"
                        value={transmittalForm.message}
                        onChange={(e) => setTransmittalForm({...transmittalForm, message: e.target.value})}
                     ></textarea>
                  </div>

                  <div className="flex items-start gap-2 bg-yellow-50 p-3 rounded-lg border border-yellow-100 text-xs text-yellow-800">
                      <AlertOctagon className="w-4 h-4 shrink-0 mt-0.5" />
                      <p>
                          This action will create a permanent Transmittal Record. The recipient will be notified via email with a secure download link.
                      </p>
                  </div>

                  <button type="submit" className="w-full py-3 bg-slate-900 text-white font-bold rounded-lg shadow-lg hover:bg-slate-800 transition-colors flex items-center justify-center gap-2">
                     <Send className="w-4 h-4" /> Send Transmittal
                  </button>
               </form>
            </div>
         </div>
      )}

    </div>
  );
};
