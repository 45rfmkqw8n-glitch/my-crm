import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { 
  User, Team, Lead, ColdCall, Deal, Report, Activity, 
  DashboardStats, FilterOptions, UploadBatch, Note, ReportComment, UserPerformance 
} from '@/types';
import { calculateCommission, formatEGP } from '@/types';
import { useAuth } from './AuthContext';

interface DataContextType {
  // Data
  users: User[];
  teams: Team[];
  leads: Lead[];
  coldCalls: ColdCall[];
  deals: Deal[];
  reports: Report[];
  activities: Activity[];
  uploadBatches: UploadBatch[];
  
  // Actions - Users (Admin & Franchise Owner)
  addUser: (user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>) => User;
  updateUser: (id: string, updates: Partial<User>) => void;
  deleteUser: (id: string) => void;
  changeUserRole: (userId: string, newRole: User['role'], newManagerId?: string) => void;
  getUserPerformance: (userId: string) => UserPerformance;
  getUsersByRole: (role: string) => User[];
  getUsersByTeam: (teamId: string) => User[];
  getUserActivities: (userId: string) => Activity[];
  getUserDeals: (userId: string) => Deal[];
  
  // Actions - Teams
  addTeam: (team: Omit<Team, 'id' | 'createdAt' | 'updatedAt'>) => Team;
  updateTeam: (id: string, updates: Partial<Team>) => void;
  deleteTeam: (id: string) => void;
  
  // Actions - Leads
  addLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'notes'>) => Lead;
  updateLead: (id: string, updates: Partial<Lead>) => void;
  deleteLead: (id: string) => void;
  addLeadNote: (leadId: string, note: Omit<Note, 'id' | 'createdAt'>) => void;
  assignLead: (leadId: string, agentId: string) => void;
  convertLeadToDeal: (leadId: string, dealData: Partial<Deal>) => Deal;
  getLeadsByFilters: (filters: FilterOptions) => Lead[];
  getLeadsForCurrentUser: () => Lead[];
  
  // Actions - Cold Calls
  addColdCalls: (coldCalls: Omit<ColdCall, 'id' | 'createdAt' | 'updatedAt' | 'callNotes'>[]) => UploadBatch;
  updateColdCall: (id: string, updates: Partial<ColdCall>) => void;
  deleteColdCall: (id: string) => void;
  addColdCallNote: (coldCallId: string, note: Omit<Note, 'id' | 'createdAt'>) => void;
  assignColdCall: (coldCallId: string, agentId: string) => void;
  convertColdCallToLead: (coldCallId: string, leadData: Partial<Lead>) => Lead;
  getColdCallsByFilters: (filters: FilterOptions) => ColdCall[];
  getColdCallsForCurrentUser: () => ColdCall[];
  
  // Actions - Deals
  addDeal: (deal: Omit<Deal, 'id' | 'createdAt' | 'updatedAt' | 'notes' | 'commissionAmount' | 'remainingAmount'>) => Deal;
  updateDeal: (id: string, updates: Partial<Deal>) => void;
  deleteDeal: (id: string) => void;
  addDealNote: (dealId: string, note: Omit<Note, 'id' | 'createdAt'>) => void;
  closeDeal: (dealId: string, status: 'closed_won' | 'closed_lost') => void;
  getDealsByFilters: (filters: FilterOptions) => Deal[];
  getDealsForCurrentUser: () => Deal[];
  
  // Actions - Reports
  addReport: (report: Omit<Report, 'id' | 'createdAt' | 'updatedAt' | 'comments'>) => Report;
  updateReport: (id: string, updates: Partial<Report>) => void;
  addReportComment: (reportId: string, comment: Omit<ReportComment, 'id' | 'createdAt'>) => void;
  getReportsByFilters: (filters: FilterOptions) => Report[];
  getReportsForCurrentUser: () => Report[];
  getReportsForUser: (userId: string) => Report[];
  
  // Actions - Activities
  logActivity: (activity: Omit<Activity, 'id' | 'createdAt'>) => void;
  getActivities: (limit?: number) => Activity[];
  
  // Stats
  getDashboardStats: () => DashboardStats;
  
  // Loading state
  isLoading: boolean;
  
  // Helpers
  formatEGP: (amount: number) => string;
  calculateCommission: (totalPrice: number, commissionPerMillion?: number) => number;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Demo Teams
const DEMO_TEAMS: Team[] = [
  {
    id: 'team-1',
    name: 'Ahmed Hesham Team',
    teamLeaderId: 'tl-1',
    franchiseOwnerId: 'fo-1',
    directorId: 'dir-1',
    salesManagerId: 'sm-1',
    agentIds: ['agent-1', 'agent-2', 'agent-3', 'agent-4', 'agent-5', 'agent-6', 'agent-7'],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'team-2',
    name: 'Shaimaa Team',
    teamLeaderId: 'tl-2',
    franchiseOwnerId: 'fo-1',
    directorId: 'dir-1',
    salesManagerId: 'sm-1',
    agentIds: [],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'team-3',
    name: 'Gasser Team',
    teamLeaderId: 'tl-3',
    franchiseOwnerId: 'fo-1',
    directorId: 'dir-1',
    salesManagerId: 'sm-1',
    agentIds: [],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'team-4',
    name: 'Yousef Elabeidy Team',
    teamLeaderId: 'tl-4',
    franchiseOwnerId: 'fo-1',
    directorId: 'dir-2',
    salesManagerId: 'sm-2',
    agentIds: [],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'team-5',
    name: 'Amr Selim Team',
    teamLeaderId: 'tl-5',
    franchiseOwnerId: 'fo-1',
    directorId: 'dir-1',
    salesManagerId: 'sm-1',
    agentIds: ['agent-8', 'agent-9', 'agent-10', 'agent-11'],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'team-6',
    name: 'Ali Team',
    teamLeaderId: 'tl-6',
    franchiseOwnerId: 'fo-1',
    directorId: 'dir-2',
    salesManagerId: 'sm-2',
    agentIds: [],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
];

// Demo Leads
const DEMO_LEADS: Lead[] = [
  {
    id: 'lead-1',
    source: 'manual',
    firstName: 'Ahmed',
    lastName: 'Mohamed',
    email: 'ahmed.mohamed@email.com',
    phone: '+20 100 123 4567',
    whatsappNumber: '+20 100 123 4567',
    propertyType: 'residential',
    budgetMin: 2000000,
    budgetMax: 3500000,
    location: 'New Cairo',
    status: 'qualified',
    priority: 'high',
    assignedTo: 'agent-1',
    assignedBy: 'tl-1',
    teamId: 'team-1',
    notes: [],
    lastContactDate: '2024-01-15T10:00:00Z',
    nextFollowUpDate: '2024-01-18T14:00:00Z',
    createdBy: 'tl-1',
    createdAt: '2024-01-10T09:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
    convertedToDeal: false,
  },
  {
    id: 'lead-2',
    source: 'referral',
    firstName: 'Sara',
    lastName: 'Hassan',
    email: 'sara.hassan@email.com',
    phone: '+20 101 234 5678',
    whatsappNumber: '+20 101 234 5678',
    propertyType: 'commercial',
    budgetMin: 5000000,
    budgetMax: 8000000,
    location: '6th of October',
    status: 'viewing',
    priority: 'urgent',
    assignedTo: 'agent-2',
    assignedBy: 'tl-1',
    teamId: 'team-1',
    notes: [],
    createdBy: 'tl-1',
    createdAt: '2024-01-08T11:00:00Z',
    updatedAt: '2024-01-14T15:30:00Z',
    convertedToDeal: false,
  },
];

// Demo Cold Calls
const DEMO_COLD_CALLS: ColdCall[] = [
  {
    id: 'cc-1',
    firstName: 'Khaled',
    lastName: 'Ibrahim',
    phone: '+20 102 345 6789',
    whatsappNumber: '+20 102 345 6789',
    city: 'Cairo',
    status: 'pending',
    teamId: 'team-1',
    uploadedBy: 'admin-1',
    callNotes: [],
    callAttempts: 0,
    convertedToLead: false,
    createdAt: '2024-01-10T00:00:00Z',
    updatedAt: '2024-01-10T00:00:00Z',
  },
  {
    id: 'cc-2',
    firstName: 'Mona',
    lastName: 'Saeed',
    phone: '+20 103 456 7890',
    whatsappNumber: '+20 103 456 7890',
    city: 'Alexandria',
    status: 'in_progress',
    assignedTo: 'agent-1',
    assignedBy: 'tl-1',
    teamId: 'team-1',
    uploadedBy: 'admin-1',
    callNotes: [],
    callAttempts: 1,
    convertedToLead: false,
    createdAt: '2024-01-12T00:00:00Z',
    updatedAt: '2024-01-12T16:00:00Z',
  },
];

// Demo Deals
const DEMO_DEALS: Deal[] = [
  {
    id: 'deal-1',
    clientName: 'Mohamed Ali',
    clientPhone: '+20 100 999 8888',
    clientWhatsapp: '+20 100 999 8888',
    projectName: 'Mountain View iCity',
    unitNumber: 'A-105',
    propertyType: 'residential',
    propertyAddress: 'New Cairo',
    totalPrice: 10000000,
    amountPaid: 3000000,
    remainingAmount: 7000000,
    paymentMethod: 'installment',
    commissionPerMillion: 5000,
    commissionAmount: 50000,
    status: 'closed_won',
    agentId: 'agent-1',
    agentName: 'Ziad Elkhouly',
    teamId: 'team-1',
    teamLeaderId: 'tl-1',
    salesManagerId: 'sm-1',
    directorId: 'dir-1',
    franchiseOwnerId: 'fo-1',
    actualCloseDate: '2024-01-20T00:00:00Z',
    notes: [],
    createdBy: 'tl-1',
    createdByName: 'Ahmed Hesham',
    createdAt: '2024-01-16T00:00:00Z',
    updatedAt: '2024-01-20T00:00:00Z',
  },
  {
    id: 'deal-2',
    clientName: 'Fatima Zahra',
    clientPhone: '+20 101 888 7777',
    clientWhatsapp: '+20 101 888 7777',
    projectName: 'Palm Hills',
    unitNumber: 'B-220',
    propertyType: 'residential',
    propertyAddress: '6th of October',
    totalPrice: 7500000,
    amountPaid: 7500000,
    remainingAmount: 0,
    paymentMethod: 'cash',
    commissionPerMillion: 5000,
    commissionAmount: 35000,
    status: 'negotiation',
    agentId: 'agent-2',
    agentName: 'Ahmed Elbalshy',
    teamId: 'team-1',
    teamLeaderId: 'tl-1',
    salesManagerId: 'sm-1',
    directorId: 'dir-1',
    franchiseOwnerId: 'fo-1',
    expectedCloseDate: '2024-02-01T00:00:00Z',
    notes: [],
    createdBy: 'tl-1',
    createdByName: 'Ahmed Hesham',
    createdAt: '2024-01-18T00:00:00Z',
    updatedAt: '2024-01-18T00:00:00Z',
  },
];

// Demo Reports
const DEMO_REPORTS: Report[] = [
  {
    id: 'report-1',
    title: 'Client not responding',
    description: 'I have tried calling this client multiple times but no response.',
    type: 'lead_issue',
    status: 'open',
    priority: 'medium',
    createdBy: 'agent-1',
    createdByName: 'Ziad Elkhouly',
    createdByRole: 'agent',
    leadId: 'lead-1',
    teamId: 'team-1',
    teamLeaderId: 'tl-1',
    salesManagerId: 'sm-1',
    directorId: 'dir-1',
    franchiseOwnerId: 'fo-1',
    comments: [],
    createdAt: '2024-01-16T10:00:00Z',
    updatedAt: '2024-01-16T10:00:00Z',
  },
];

// Demo Activities
const DEMO_ACTIVITIES: Activity[] = [
  {
    id: 'act-1',
    action: 'deal_created',
    description: 'New deal created: Mohamed Ali - Mountain View iCity - EGP 10,000,000',
    performedBy: 'tl-1',
    performedByName: 'Ahmed Hesham',
    performedByRole: 'team_leader',
    dealId: 'deal-1',
    createdAt: '2024-01-16T00:00:00Z',
  },
  {
    id: 'act-2',
    action: 'deal_closed',
    description: 'Deal closed: Mohamed Ali - Commission: EGP 50,000',
    performedBy: 'agent-1',
    performedByName: 'Ziad Elkhouly',
    performedByRole: 'agent',
    dealId: 'deal-1',
    createdAt: '2024-01-20T00:00:00Z',
  },
];

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { currentUser } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  
  const [users, setUsers] = useState<User[]>([]);
  const [teams, setTeams] = useState<Team[]>(DEMO_TEAMS);
  const [leads, setLeads] = useState<Lead[]>(DEMO_LEADS);
  const [coldCalls, setColdCalls] = useState<ColdCall[]>(DEMO_COLD_CALLS);
  const [deals, setDeals] = useState<Deal[]>(DEMO_DEALS);
  const [reports, setReports] = useState<Report[]>(DEMO_REPORTS);
  const [activities, setActivities] = useState<Activity[]>(DEMO_ACTIVITIES);
  const [uploadBatches, setUploadBatches] = useState<UploadBatch[]>([]);

  // Load users from localStorage
  useEffect(() => {
    const storedUsers = localStorage.getItem('crm_users');
    if (storedUsers) {
      setUsers(JSON.parse(storedUsers));
    }
    setIsLoading(false);
  }, []);

  // Save data to localStorage
  useEffect(() => { if (!isLoading) localStorage.setItem('crm_users', JSON.stringify(users)); }, [users, isLoading]);
  useEffect(() => { if (!isLoading) localStorage.setItem('crm_teams', JSON.stringify(teams)); }, [teams, isLoading]);
  useEffect(() => { if (!isLoading) localStorage.setItem('crm_leads', JSON.stringify(leads)); }, [leads, isLoading]);
  useEffect(() => { if (!isLoading) localStorage.setItem('crm_cold_calls', JSON.stringify(coldCalls)); }, [coldCalls, isLoading]);
  useEffect(() => { if (!isLoading) localStorage.setItem('crm_deals', JSON.stringify(deals)); }, [deals, isLoading]);
  useEffect(() => { if (!isLoading) localStorage.setItem('crm_reports', JSON.stringify(reports)); }, [reports, isLoading]);
  useEffect(() => { if (!isLoading) localStorage.setItem('crm_activities', JSON.stringify(activities)); }, [activities, isLoading]);
  useEffect(() => { if (!isLoading) localStorage.setItem('crm_upload_batches', JSON.stringify(uploadBatches)); }, [uploadBatches, isLoading]);

  // User Management Functions
  const addUser = useCallback((user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): User => {
    const newUser: User = {
      ...user,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setUsers(prev => [...prev, newUser]);
    logActivity({
      action: 'user_created',
      description: `New user created: ${user.name} (${user.role})`,
      performedBy: currentUser?.id || '',
      performedByName: currentUser?.name || '',
      performedByRole: currentUser?.role || 'admin',
      userId: newUser.id,
    });
    return newUser;
  }, [currentUser]);

  const updateUser = useCallback((id: string, updates: Partial<User>) => {
    setUsers(prev => prev.map(u => 
      u.id === id ? { ...u, ...updates, updatedAt: new Date().toISOString() } : u
    ));
  }, []);

  const deleteUser = useCallback((id: string) => {
    const user = users.find(u => u.id === id);
    setUsers(prev => prev.filter(u => u.id !== id));
    if (user) {
      logActivity({
        action: 'user_deleted',
        description: `User deleted: ${user.name}`,
        performedBy: currentUser?.id || '',
        performedByName: currentUser?.name || '',
        performedByRole: currentUser?.role || 'admin',
      });
    }
  }, [users, currentUser]);

  const changeUserRole = useCallback((userId: string, newRole: User['role'], newManagerId?: string) => {
    const user = users.find(u => u.id === userId);
    if (!user) return;

    const updates: Partial<User> = { role: newRole };
    
    // Update hierarchy based on new role
    if (newRole === 'agent' && newManagerId) {
      const teamLeader = users.find(u => u.id === newManagerId);
      updates.teamLeaderId = newManagerId;
      updates.teamId = teamLeader?.teamId;
      updates.salesManagerId = teamLeader?.salesManagerId;
      updates.directorId = teamLeader?.directorId;
      updates.franchiseOwnerId = teamLeader?.franchiseOwnerId;
    } else if (newRole === 'team_leader' && newManagerId) {
      const manager = users.find(u => u.id === newManagerId);
      updates.salesManagerId = newManagerId;
      updates.directorId = manager?.directorId;
      updates.franchiseOwnerId = manager?.franchiseOwnerId;
    } else if (newRole === 'sales_manager' && newManagerId) {
      const director = users.find(u => u.id === newManagerId);
      updates.directorId = newManagerId;
      updates.franchiseOwnerId = director?.franchiseOwnerId;
    } else if (newRole === 'director' && newManagerId) {
      updates.franchiseOwnerId = newManagerId;
    }

    setUsers(prev => prev.map(u => 
      u.id === userId ? { ...u, ...updates, updatedAt: new Date().toISOString() } : u
    ));

    logActivity({
      action: 'user_role_changed',
      description: `User ${user.name} role changed from ${user.role} to ${newRole}`,
      performedBy: currentUser?.id || '',
      performedByName: currentUser?.name || '',
      performedByRole: currentUser?.role || 'admin',
      userId,
    });
  }, [users, currentUser]);

  const getUserPerformance = useCallback((userId: string): UserPerformance => {
    const user = users.find(u => u.id === userId);
    const userDeals = deals.filter(d => d.agentId === userId);
    const userLeads = leads.filter(l => l.assignedTo === userId);
    const wonDeals = userDeals.filter(d => d.status === 'closed_won');
    
    return {
      userId,
      userName: user?.name || 'Unknown',
      userRole: user?.role || 'agent',
      period: 'All Time',
      totalLeads: userLeads.length,
      totalDeals: userDeals.length,
      wonDeals: wonDeals.length,
      lostDeals: userDeals.filter(d => d.status === 'closed_lost').length,
      totalRevenue: wonDeals.reduce((sum, d) => sum + (d.totalPrice || d.listingPrice || 0), 0),
      totalCommission: wonDeals.reduce((sum, d) => sum + (d.commissionAmount || 0), 0),
      conversionRate: userLeads.length > 0 ? (wonDeals.length / userLeads.length) * 100 : 0,
    };
  }, [users, deals, leads]);

  const getUsersByRole = useCallback((role: string) => {
    return users.filter(u => u.role === role);
  }, [users]);

  const getUsersByTeam = useCallback((teamId: string) => {
    return users.filter(u => u.teamId === teamId);
  }, [users]);

  const getUserActivities = useCallback((userId: string) => {
    return activities.filter(a => a.performedBy === userId || a.userId === userId);
  }, [activities]);

  const getUserDeals = useCallback((userId: string) => {
    return deals.filter(d => d.agentId === userId);
  }, [deals]);

  // Team Functions
  const addTeam = useCallback((team: Omit<Team, 'id' | 'createdAt' | 'updatedAt'>): Team => {
    const newTeam: Team = {
      ...team,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setTeams(prev => [...prev, newTeam]);
    return newTeam;
  }, []);

  const updateTeam = useCallback((id: string, updates: Partial<Team>) => {
    setTeams(prev => prev.map(t => 
      t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
    ));
  }, []);

  const deleteTeam = useCallback((id: string) => {
    setTeams(prev => prev.filter(t => t.id !== id));
  }, []);

  // Lead Functions
  const addLead = useCallback((lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'notes'>): Lead => {
    const newLead: Lead = {
      ...lead,
      id: generateId(),
      notes: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setLeads(prev => [...prev, newLead]);
    logActivity({
      action: 'lead_created',
      description: `New lead created: ${lead.firstName} ${lead.lastName}`,
      performedBy: currentUser?.id || '',
      performedByName: currentUser?.name || '',
      performedByRole: currentUser?.role || 'agent',
      leadId: newLead.id,
    });
    return newLead;
  }, [currentUser]);

  const updateLead = useCallback((id: string, updates: Partial<Lead>) => {
    setLeads(prev => prev.map(l => 
      l.id === id ? { ...l, ...updates, updatedAt: new Date().toISOString() } : l
    ));
  }, []);

  const deleteLead = useCallback((id: string) => {
    setLeads(prev => prev.filter(l => l.id !== id));
  }, []);

  const addLeadNote = useCallback((leadId: string, note: Omit<Note, 'id' | 'createdAt'>) => {
    const newNote: Note = { ...note, id: generateId(), createdAt: new Date().toISOString() };
    setLeads(prev => prev.map(l => 
      l.id === leadId 
        ? { ...l, notes: [...l.notes, newNote], updatedAt: new Date().toISOString() } 
        : l
    ));
  }, []);

  const assignLead = useCallback((leadId: string, agentId: string) => {
    setLeads(prev => prev.map(l => 
      l.id === leadId 
        ? { ...l, assignedTo: agentId, assignedBy: currentUser?.id, updatedAt: new Date().toISOString() } 
        : l
    ));
  }, [currentUser]);

  const convertLeadToDeal = useCallback((leadId: string, dealData: Partial<Deal>): Deal => {
    const lead = leads.find(l => l.id === leadId);
    if (!lead) throw new Error('Lead not found');

    const commissionAmount = calculateCommission(dealData.totalPrice || 0, dealData.commissionPerMillion || 5000);

    const newDeal: Deal = {
      id: generateId(),
      clientName: `${lead.firstName} ${lead.lastName}`,
      clientPhone: lead.phone,
      clientWhatsapp: lead.whatsappNumber,
      projectName: dealData.projectName || '',
      unitNumber: dealData.unitNumber,
      propertyType: dealData.propertyType || lead.propertyType || 'residential',
      propertyAddress: dealData.propertyAddress || lead.location || '',
      totalPrice: dealData.totalPrice || 0,
      amountPaid: dealData.amountPaid || 0,
      remainingAmount: (dealData.totalPrice || 0) - (dealData.amountPaid || 0),
      paymentMethod: dealData.paymentMethod,
      commissionPerMillion: dealData.commissionPerMillion || 5000,
      commissionAmount,
      status: 'prospecting',
      agentId: lead.assignedTo || '',
      agentName: users.find(u => u.id === lead.assignedTo)?.name || '',
      teamId: lead.teamId,
      teamLeaderId: lead.assignedBy,
      salesManagerId: users.find(u => u.id === lead.assignedBy)?.salesManagerId,
      directorId: users.find(u => u.id === lead.assignedBy)?.directorId,
      franchiseOwnerId: users.find(u => u.id === lead.assignedBy)?.franchiseOwnerId,
      notes: [],
      createdBy: currentUser?.id || '',
      createdByName: currentUser?.name || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    setDeals(prev => [...prev, newDeal]);
    setLeads(prev => prev.map(l => 
      l.id === leadId 
        ? { ...l, convertedToDeal: true, dealId: newDeal.id, status: 'closed_won', updatedAt: new Date().toISOString() } 
        : l
    ));
    
    return newDeal;
  }, [leads, users, currentUser]);

  const getLeadsByFilters = useCallback((filters: FilterOptions) => {
    return leads.filter(lead => {
      if (filters.status?.length && !filters.status.includes(lead.status)) return false;
      if (filters.priority?.length && !filters.priority.includes(lead.priority)) return false;
      if (filters.assignedTo?.length && !filters.assignedTo.includes(lead.assignedTo || '')) return false;
      if (filters.teamId?.length && !filters.teamId.includes(lead.teamId || '')) return false;
      return true;
    });
  }, [leads]);

  const getLeadsForCurrentUser = useCallback(() => {
    if (!currentUser) return [];
    switch (currentUser.role) {
      case 'admin': return leads;
      case 'franchise_owner':
        return leads.filter(l => {
          const team = teams.find(t => t.id === l.teamId);
          return team?.franchiseOwnerId === currentUser.id;
        });
      case 'director':
        return leads.filter(l => {
          const team = teams.find(t => t.id === l.teamId);
          return team?.directorId === currentUser.id;
        });
      case 'sales_manager':
        return leads.filter(l => {
          const team = teams.find(t => t.id === l.teamId);
          return team?.salesManagerId === currentUser.id;
        });
      case 'team_leader':
        return leads.filter(l => l.teamId === currentUser.teamId);
      case 'agent':
        return leads.filter(l => l.assignedTo === currentUser.id);
      default:
        return [];
    }
  }, [leads, currentUser, teams]);

  // Cold Call Functions
  const addColdCalls = useCallback((coldCallData: Omit<ColdCall, 'id' | 'createdAt' | 'updatedAt' | 'callNotes'>[]): UploadBatch => {
    const batchId = generateId();
    const newColdCalls: ColdCall[] = coldCallData.map(cc => ({
      ...cc,
      id: generateId(),
      callNotes: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));
    
    setColdCalls(prev => [...prev, ...newColdCalls]);
    
    const batch: UploadBatch = {
      id: batchId,
      type: 'cold_calls',
      filename: 'upload.csv',
      totalRecords: newColdCalls.length,
      processedRecords: newColdCalls.length,
      failedRecords: 0,
      uploadedBy: currentUser?.id || '',
      uploadedByName: currentUser?.name || '',
      status: 'completed',
      createdAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
    };
    
    setUploadBatches(prev => [...prev, batch]);
    return batch;
  }, [currentUser]);

  const updateColdCall = useCallback((id: string, updates: Partial<ColdCall>) => {
    setColdCalls(prev => prev.map(cc => 
      cc.id === id ? { ...cc, ...updates, updatedAt: new Date().toISOString() } : cc
    ));
  }, []);

  const deleteColdCall = useCallback((id: string) => {
    setColdCalls(prev => prev.filter(cc => cc.id !== id));
  }, []);

  const addColdCallNote = useCallback((coldCallId: string, note: Omit<Note, 'id' | 'createdAt'>) => {
    const newNote: Note = { ...note, id: generateId(), createdAt: new Date().toISOString() };
    setColdCalls(prev => prev.map(cc => 
      cc.id === coldCallId 
        ? { ...cc, callNotes: [...cc.callNotes, newNote], updatedAt: new Date().toISOString() } 
        : cc
    ));
  }, []);

  const assignColdCall = useCallback((coldCallId: string, agentId: string) => {
    setColdCalls(prev => prev.map(cc => 
      cc.id === coldCallId 
        ? { ...cc, assignedTo: agentId, assignedBy: currentUser?.id, status: 'in_progress', updatedAt: new Date().toISOString() } 
        : cc
    ));
  }, [currentUser]);

  const convertColdCallToLead = useCallback((coldCallId: string, leadData: Partial<Lead>): Lead => {
    const coldCall = coldCalls.find(cc => cc.id === coldCallId);
    if (!coldCall) throw new Error('Cold call not found');

    const newLead = addLead({
      source: 'cold_call',
      sourceId: coldCallId,
      firstName: coldCall.firstName,
      lastName: coldCall.lastName,
      email: coldCall.email || '',
      phone: coldCall.phone,
      whatsappNumber: coldCall.whatsappNumber,
      status: 'new',
      priority: 'medium',
      assignedTo: coldCall.assignedTo,
      assignedBy: coldCall.assignedBy,
      teamId: coldCall.teamId,
      createdBy: currentUser?.id || '',
      ...leadData,
    });
    
    setColdCalls(prev => prev.map(cc => 
      cc.id === coldCallId 
        ? { ...cc, convertedToLead: true, leadId: newLead.id, status: 'converted', updatedAt: new Date().toISOString() } 
        : cc
    ));
    
    return newLead;
  }, [coldCalls, addLead, currentUser]);

  const getColdCallsByFilters = useCallback((filters: FilterOptions) => {
    return coldCalls.filter(cc => {
      if (filters.status?.length && !filters.status.includes(cc.status)) return false;
      if (filters.assignedTo?.length && !filters.assignedTo.includes(cc.assignedTo || '')) return false;
      if (filters.teamId?.length && !filters.teamId.includes(cc.teamId || '')) return false;
      return true;
    });
  }, [coldCalls]);

  const getColdCallsForCurrentUser = useCallback(() => {
    if (!currentUser) return [];
    switch (currentUser.role) {
      case 'admin': return coldCalls;
      case 'franchise_owner':
        return coldCalls.filter(cc => {
          const team = teams.find(t => t.id === cc.teamId);
          return team?.franchiseOwnerId === currentUser.id;
        });
      case 'director':
        return coldCalls.filter(cc => {
          const team = teams.find(t => t.id === cc.teamId);
          return team?.directorId === currentUser.id;
        });
      case 'sales_manager':
        return coldCalls.filter(cc => {
          const team = teams.find(t => t.id === cc.teamId);
          return team?.salesManagerId === currentUser.id;
        });
      case 'team_leader':
        return coldCalls.filter(cc => cc.teamId === currentUser.teamId);
      case 'agent':
        return coldCalls.filter(cc => cc.assignedTo === currentUser.id);
      default:
        return [];
    }
  }, [coldCalls, currentUser, teams]);

  // Deal Functions
  const addDeal = useCallback((deal: Omit<Deal, 'id' | 'createdAt' | 'updatedAt' | 'notes' | 'commissionAmount' | 'remainingAmount'>): Deal => {
    const totalPrice = deal.totalPrice || deal.listingPrice || 0;
    const amountPaid = deal.amountPaid || 0;
    const commissionPerMillion = deal.commissionPerMillion || 5000;
    const commissionAmount = calculateCommission(totalPrice, commissionPerMillion);
    const remainingAmount = totalPrice - amountPaid;

    const newDeal: Deal = {
      ...deal,
      totalPrice,
      amountPaid,
      commissionPerMillion,
      id: generateId(),
      commissionAmount,
      remainingAmount,
      notes: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setDeals(prev => [...prev, newDeal]);
    logActivity({
      action: 'deal_created',
      description: `New deal created: ${deal.clientName || deal.leadName} - ${deal.projectName || deal.propertyAddress} - ${formatEGP(totalPrice)}`,
      performedBy: currentUser?.id || '',
      performedByName: currentUser?.name || '',
      performedByRole: currentUser?.role || 'agent',
      dealId: newDeal.id,
    });
    return newDeal;
  }, [currentUser]);

  const updateDeal = useCallback((id: string, updates: Partial<Deal>) => {
    setDeals(prev => prev.map(d => {
      if (d.id !== id) return d;
      const newData = { ...d, ...updates };
      // Recalculate commission and remaining if price or payment changed
      if (updates.totalPrice !== undefined || updates.amountPaid !== undefined) {
        const totalPrice = newData.totalPrice || newData.listingPrice || 0;
        const amountPaid = newData.amountPaid || 0;
        const commissionPerMillion = newData.commissionPerMillion || 5000;
        newData.commissionAmount = calculateCommission(totalPrice, commissionPerMillion);
        newData.remainingAmount = totalPrice - amountPaid;
      }
      return { ...newData, updatedAt: new Date().toISOString() };
    }));
  }, []);

  const deleteDeal = useCallback((id: string) => {
    setDeals(prev => prev.filter(d => d.id !== id));
  }, []);

  const addDealNote = useCallback((dealId: string, note: Omit<Note, 'id' | 'createdAt'>) => {
    const newNote: Note = { ...note, id: generateId(), createdAt: new Date().toISOString() };
    setDeals(prev => prev.map(d => 
      d.id === dealId 
        ? { ...d, notes: [...d.notes, newNote], updatedAt: new Date().toISOString() } 
        : d
    ));
  }, []);

  const closeDeal = useCallback((dealId: string, status: 'closed_won' | 'closed_lost') => {
    const deal = deals.find(d => d.id === dealId);
    if (!deal) return;

    setDeals(prev => prev.map(d => 
      d.id === dealId 
        ? { 
            ...d, 
            status, 
            actualCloseDate: new Date().toISOString(),
            updatedAt: new Date().toISOString() 
          } 
        : d
    ));

    logActivity({
      action: 'deal_closed',
      description: `Deal ${status === 'closed_won' ? 'won' : 'lost'}: ${deal.clientName || deal.leadName} - ${deal.projectName || deal.propertyAddress}${status === 'closed_won' ? ` - Commission: ${formatEGP(deal.commissionAmount || 0)}` : ''}`,
      performedBy: currentUser?.id || '',
      performedByName: currentUser?.name || '',
      performedByRole: currentUser?.role || 'agent',
      dealId,
    });
  }, [deals, currentUser]);

  const getDealsByFilters = useCallback((filters: FilterOptions) => {
    return deals.filter(deal => {
      if (filters.status?.length && !filters.status.includes(deal.status)) return false;
      if (filters.assignedTo?.length && !filters.assignedTo.includes(deal.agentId)) return false;
      if (filters.teamId?.length && !filters.teamId.includes(deal.teamId || '')) return false;
      return true;
    });
  }, [deals]);

  const getDealsForCurrentUser = useCallback(() => {
    if (!currentUser) return [];
    switch (currentUser.role) {
      case 'admin': return deals;
      case 'franchise_owner':
        return deals.filter(d => d.franchiseOwnerId === currentUser.id);
      case 'director':
        return deals.filter(d => d.directorId === currentUser.id);
      case 'sales_manager':
        return deals.filter(d => d.salesManagerId === currentUser.id);
      case 'team_leader':
        return deals.filter(d => d.teamLeaderId === currentUser.id);
      case 'agent':
        return deals.filter(d => d.agentId === currentUser.id);
      default:
        return [];
    }
  }, [deals, currentUser]);

  // Report Functions
  const addReport = useCallback((report: Omit<Report, 'id' | 'createdAt' | 'updatedAt' | 'comments'>): Report => {
    const newReport: Report = {
      ...report,
      id: generateId(),
      comments: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setReports(prev => [...prev, newReport]);
    return newReport;
  }, []);

  const updateReport = useCallback((id: string, updates: Partial<Report>) => {
    setReports(prev => prev.map(r => 
      r.id === id ? { ...r, ...updates, updatedAt: new Date().toISOString() } : r
    ));
  }, []);

  const addReportComment = useCallback((reportId: string, comment: Omit<ReportComment, 'id' | 'createdAt'>) => {
    const newComment: ReportComment = { ...comment, id: generateId(), createdAt: new Date().toISOString() };
    setReports(prev => prev.map(r => 
      r.id === reportId 
        ? { ...r, comments: [...r.comments, newComment], updatedAt: new Date().toISOString() } 
        : r
    ));
  }, []);

  const getReportsByFilters = useCallback((filters: FilterOptions) => {
    return reports.filter(report => {
      if (filters.status?.length && !filters.status.includes(report.status)) return false;
      if (filters.priority?.length && !filters.priority.includes(report.priority)) return false;
      return true;
    });
  }, [reports]);

  const getReportsForCurrentUser = useCallback(() => {
    if (!currentUser) return [];
    switch (currentUser.role) {
      case 'admin': return reports;
      case 'franchise_owner':
        return reports.filter(r => r.franchiseOwnerId === currentUser.id);
      case 'director':
        return reports.filter(r => r.directorId === currentUser.id);
      case 'sales_manager':
        return reports.filter(r => r.salesManagerId === currentUser.id);
      case 'team_leader':
        return reports.filter(r => r.teamLeaderId === currentUser.id);
      case 'agent':
        return reports.filter(r => r.createdBy === currentUser.id);
      default:
        return [];
    }
  }, [reports, currentUser]);

  const getReportsForUser = useCallback((userId: string) => {
    return reports.filter(r => r.createdBy === userId);
  }, [reports]);

  // Activity Functions
  const logActivity = useCallback((activity: Omit<Activity, 'id' | 'createdAt'>) => {
    const newActivity: Activity = {
      ...activity,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    setActivities(prev => [newActivity, ...prev].slice(0, 1000));
  }, []);

  const getActivities = useCallback((limit = 50) => {
    return activities.slice(0, limit);
  }, [activities]);

  // Stats
  const getDashboardStats = useCallback((): DashboardStats => {
    const userLeads = getLeadsForCurrentUser();
    const userColdCalls = getColdCallsForCurrentUser();
    const userDeals = getDealsForCurrentUser();
    
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const leadsThisMonth = userLeads.filter(l => new Date(l.createdAt) >= startOfMonth);
    const dealsThisMonth = userDeals.filter(d => d.actualCloseDate && new Date(d.actualCloseDate) >= startOfMonth);
    const revenueThisMonth = dealsThisMonth.reduce((sum, d) => sum + (d.status === 'closed_won' ? (d.totalPrice || d.listingPrice || 0) : 0), 0);
    
    const wonDeals = userDeals.filter(d => d.status === 'closed_won');
    const totalRevenue = wonDeals.reduce((sum, d) => sum + (d.totalPrice || d.listingPrice || 0), 0);
    const totalCommission = wonDeals.reduce((sum, d) => sum + (d.commissionAmount || 0), 0);
    
    return {
      totalLeads: userLeads.length,
      newLeads: userLeads.filter(l => l.status === 'new').length,
      qualifiedLeads: userLeads.filter(l => l.status === 'qualified').length,
      convertedLeads: userLeads.filter(l => l.convertedToDeal).length,
      totalColdCalls: userColdCalls.length,
      pendingColdCalls: userColdCalls.filter(cc => cc.status === 'pending').length,
      completedColdCalls: userColdCalls.filter(cc => cc.status === 'completed' || cc.status === 'converted').length,
      convertedColdCalls: userColdCalls.filter(cc => cc.convertedToLead).length,
      totalDeals: userDeals.length,
      activeDeals: userDeals.filter(d => !['closed_won', 'closed_lost'].includes(d.status)).length,
      wonDeals: wonDeals.length,
      lostDeals: userDeals.filter(d => d.status === 'closed_lost').length,
      totalRevenue,
      totalCommission,
      conversionRate: userLeads.length > 0 ? (userLeads.filter(l => l.convertedToDeal).length / userLeads.length) * 100 : 0,
      averageDealValue: wonDeals.length > 0 ? totalRevenue / wonDeals.length : 0,
      leadsThisMonth: leadsThisMonth.length,
      dealsThisMonth: dealsThisMonth.length,
      revenueThisMonth,
    };
  }, [getLeadsForCurrentUser, getColdCallsForCurrentUser, getDealsForCurrentUser]);

  return (
    <DataContext.Provider
      value={{
        users,
        teams,
        leads,
        coldCalls,
        deals,
        reports,
        activities,
        uploadBatches,
        addUser,
        updateUser,
        deleteUser,
        changeUserRole,
        getUserPerformance,
        getUsersByRole,
        getUsersByTeam,
        getUserActivities,
        getUserDeals,
        addTeam,
        updateTeam,
        deleteTeam,
        addLead,
        updateLead,
        deleteLead,
        addLeadNote,
        assignLead,
        convertLeadToDeal,
        getLeadsByFilters,
        getLeadsForCurrentUser,
        addColdCalls,
        updateColdCall,
        deleteColdCall,
        addColdCallNote,
        assignColdCall,
        convertColdCallToLead,
        getColdCallsByFilters,
        getColdCallsForCurrentUser,
        addDeal,
        updateDeal,
        deleteDeal,
        addDealNote,
        closeDeal,
        getDealsByFilters,
        getDealsForCurrentUser,
        addReport,
        updateReport,
        addReportComment,
        getReportsByFilters,
        getReportsForCurrentUser,
        getReportsForUser,
        logActivity,
        getActivities,
        getDashboardStats,
        isLoading,
        formatEGP,
        calculateCommission,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
