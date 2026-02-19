import { Project, MaterialItem, Worker, Issue, Transaction, Indent } from './types';

export const MOCK_PROJECTS: Project[] = [
  {
    id: 'P001',
    name: 'Skyline Tower B',
    location: 'Sector 45, Gurgaon',
    status: 'In Progress',
    progress: 65,
    budget: 50000000,
    spent: 32000000,
    startDate: '2023-08-15'
  },
  {
    id: 'P002',
    name: 'Riverside Community Center',
    location: 'Vasant Kunj, Delhi',
    status: 'Delayed',
    progress: 40,
    budget: 12000000,
    spent: 6000000,
    startDate: '2023-11-01'
  }
];

export const MOCK_MATERIALS: MaterialItem[] = [
  { id: 'M001', name: 'Ambuja Cement (PPC)', category: 'Structural', stockLevel: 450, unit: 'Bags', reorderLevel: 100, unitCost: 385, lastUpdated: '2024-05-20', status: 'In Stock' },
  { id: 'M002', name: 'Tata Tiscon 12mm Rebar', category: 'Structural', stockLevel: 8, unit: 'Tons', reorderLevel: 10, unitCost: 62000, lastUpdated: '2024-05-19', status: 'Low Stock' },
  { id: 'M003', name: 'Red Bricks (Class 1)', category: 'Masonry', stockLevel: 25000, unit: 'Pcs', reorderLevel: 5000, unitCost: 9, lastUpdated: '2024-05-18', status: 'Excess Stock' },
  { id: 'M004', name: 'Asian Paints Royale (White)', category: 'Finishing', stockLevel: 5, unit: 'Liters', reorderLevel: 20, unitCost: 450, lastUpdated: '2024-05-20', status: 'Low Stock' },
  { id: 'M005', name: 'River Sand', category: 'Masonry', stockLevel: 800, unit: 'cft', reorderLevel: 1000, unitCost: 65, lastUpdated: '2024-05-21', status: 'Low Stock' },
  { id: 'M006', name: 'Teak Wood (Door Frames)', category: 'Finishing', stockLevel: 45, unit: 'cft', reorderLevel: 20, unitCost: 3200, lastUpdated: '2024-05-15', status: 'In Stock' },
];

export const MOCK_INDENTS: Indent[] = [
  { id: 'IND-101', materialId: 'M002', materialName: 'Tata Tiscon 12mm Rebar', requestedBy: 'Amit Singh', quantity: 5, date: '2024-05-21', status: 'Pending' },
  { id: 'IND-102', materialId: 'M004', materialName: 'Asian Paints Royale', requestedBy: 'Priya Sharma', quantity: 50, date: '2024-05-20', status: 'Approved' },
];

export const MOCK_WORKERS: Worker[] = [
  { id: 'W001', name: 'Rajesh Kumar', role: 'Head Mason', status: 'Present', checkInTime: '08:00 AM', dailyWage: 950 },
  { id: 'W002', name: 'Suresh Patel', role: 'Helper', status: 'Present', checkInTime: '08:15 AM', dailyWage: 550 },
  { id: 'W003', name: 'Abdul Khan', role: 'Electrician', status: 'Present', checkInTime: '08:30 AM', dailyWage: 850 },
  { id: 'W004', name: 'Manoj Singh', role: 'Carpenter', status: 'Absent', dailyWage: 850 },
  { id: 'W005', name: 'Vikram Malhotra', role: 'Site Supervisor', status: 'Present', checkInTime: '07:45 AM', dailyWage: 1200 },
  { id: 'W006', name: 'Dinesh Yadav', role: 'Plumber', status: 'On Leave', dailyWage: 900 },
];

export const MOCK_ISSUES: Issue[] = [
  { 
    id: 'I-001', 
    title: 'Foundation Crack Detected', 
    description: 'Hairline crack observed in sector 4 pillar base during routine inspection.', 
    priority: 'Critical', 
    status: 'Open', 
    category: 'Quality', 
    assignedTo: 'Vikram Malhotra', 
    reportedDate: '2024-05-21', 
    imageUrl: 'https://picsum.photos/400/300' 
  },
  { 
    id: 'I-002', 
    title: 'Delayed Cement Delivery', 
    description: 'Vendor shipment delayed by 24 hours due to transport strike. Work in Zone A halted.', 
    priority: 'Medium', 
    status: 'In Review', 
    category: 'Logistics', 
    assignedTo: 'Procurement Team', 
    reportedDate: '2024-05-20' 
  },
  { 
    id: 'I-003', 
    title: 'Electrical Wiring Spec Mismatch', 
    description: 'Wiring gauge delivered does not match blueprint specs (10mm vs 12mm).', 
    priority: 'High', 
    status: 'Open', 
    category: 'Design', 
    assignedTo: 'Abdul Khan', 
    reportedDate: '2024-05-19' 
  },
  { 
    id: 'I-004', 
    title: 'Perimeter Fence Damaged', 
    description: 'North side temporary fencing collapsed after storm. Security risk.', 
    priority: 'High', 
    status: 'Resolved', 
    category: 'Safety', 
    assignedTo: 'Suresh Patel', 
    reportedDate: '2024-05-18' 
  },
  { 
    id: 'I-005', 
    title: 'Helmet Compliance Issue', 
    description: 'Workers observed without helmets in Zone B.', 
    priority: 'Critical', 
    status: 'Open', 
    category: 'Safety', 
    assignedTo: 'Vikram Malhotra', 
    reportedDate: '2024-05-21' 
  },
  { 
    id: 'I-006', 
    title: 'Water Leakage in Store', 
    description: 'Minor leakage near cement storage area. Plastic covers deployed.', 
    priority: 'Medium', 
    status: 'In Review', 
    category: 'Logistics', 
    assignedTo: 'Rajesh Kumar', 
    reportedDate: '2024-05-21' 
  },
];

export const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 'T-1001', description: 'Emergency Plumbing Parts', amount: 1500, category: 'Material', date: '2024-05-21', spender: 'Dinesh Yadav' },
  { id: 'T-1002', description: 'Team Lunch', amount: 850, category: 'Food', date: '2024-05-20', spender: 'Vikram Malhotra' },
  { id: 'T-1003', description: 'Fuel for Generator', amount: 2000, category: 'Misc', date: '2024-05-19', spender: 'Amit Singh' },
];