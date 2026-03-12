// User Roles Hierarchy (from highest to lowest):
// 1. Franchise Owner (can see everything)
// 2. Director (can see managers, team leaders, agents - but NOT franchise owner)
// 3. Sales Manager (can see team leaders and agents under them)
// 4. Team Leader (can only see their own team agents)
// 5. Agent (base level - can only see their own data)
// 6. Admin (system admin - can assign data, manage users)

export type UserRole = 
  | 'franchise_owner' 
  | 'director' 
  | 'sales_manager' 
  | 'team_leader' 
  | 'agent' 
  | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  avatar?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  // Hierarchy fields
  franchiseOwnerId?: string;
  directorId?: string;
  salesManagerId?: string;
  teamLeaderId?: string;
  // Team assignment
  teamId?: string;
  // Commission settings
  commissionRate?: number;
  targetDeals?: number;
  // Performance tracking
  totalDealsClosed?: number;
  totalCommissionEarned?: number;
  lastActiveAt?: string;
}

export interface Team {
  id: string;
  name: string;
  teamLeaderId: string;
  franchiseOwnerId?: string;
  directorId?: string;
  salesManagerId?: string;
  agentIds: string[];
  createdAt: string;
  updatedAt: string;
}

// Lead Status Flow
export type LeadStatus = 
  | 'new' 
  | 'contacted' 
  | 'qualified' 
  | 'viewing' 
  | 'offer' 
  | 'negotiation' 
  | 'closed_won' 
  | 'closed_lost';

export interface Lead {
  id: string;
  source: 'manual' | 'upload' | 'referral' | 'website' | 'cold_call';
  sourceId?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  alternativePhone?: string;
  whatsappNumber?: string;
  propertyType?: 'residential' | 'commercial' | 'land' | 'rental';
  budgetMin?: number;
  budgetMax?: number;
  location?: string;
  bedrooms?: number;
  bathrooms?: number;
  status: LeadStatus;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assignedTo?: string;
  assignedBy?: string;
  teamId?: string;
  notes: Note[];
  lastContactDate?: string;
  nextFollowUpDate?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  convertedToDeal?: boolean;
  dealId?: string;
}

export interface Note {
  id: string;
  content: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
}

// Cold Call Status
export type ColdCallStatus = 
  | 'pending' 
  | 'in_progress' 
  | 'completed' 
  | 'converted' 
  | 'not_interested' 
  | 'callback_requested';

export interface ColdCall {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  whatsappNumber?: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  status: ColdCallStatus;
  assignedTo?: string;
  assignedBy?: string;
  teamId?: string;
  uploadedBy: string;
  callNotes: Note[];
  lastCallDate?: string;
  nextCallDate?: string;
  callAttempts: number;
  convertedToLead?: boolean;
  leadId?: string;
  createdAt: string;
  updatedAt: string;
}

// Deal Status
export type DealStatus = 
  | 'prospecting' 
  | 'qualification' 
  | 'meeting' 
  | 'proposal' 
  | 'negotiation' 
  | 'closed_won' 
  | 'closed_lost'
  | 'cancelled'
  | 'eoi'
  | 'deal_done';

export interface Deal {
  id: string;
  // Client Information (new fields)
  clientName?: string;
  clientPhone?: string;
  clientWhatsapp?: string;
  // Legacy client info (for backward compatibility)
  leadName?: string;
  // Project Information
  projectName?: string;
  unitNumber?: string;
  propertyType?: string;
  propertyAddress?: string;
  // Financial Information
  totalPrice?: number;
  amountPaid?: number;
  remainingAmount?: number;
  listingPrice?: number; // Legacy field
  soldPrice?: number; // Legacy field
  paymentMethod?: 'cash' | 'installment' | 'bank_transfer';
  // Commission Calculation
  commissionPerMillion?: number;
  commissionAmount?: number;
  commission?: number; // Legacy field (percentage)
  // Deal tracking
  status: DealStatus;
  // Assignment
  agentId: string;
  agentName: string;
  teamId?: string;
  teamLeaderId?: string;
  salesManagerId?: string;
  directorId?: string;
  franchiseOwnerId?: string;
  // Timeline
  expectedCloseDate?: string;
  actualCloseDate?: string;
  // Notes
  notes: Note[];
  // Metadata
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}

// Report Types
export type ReportType = 
  | 'support' 
  | 'lead_issue' 
  | 'deal_update' 
  | 'general' 
  | 'escalation';

export type ReportStatus = 
  | 'open' 
  | 'in_progress' 
  | 'resolved' 
  | 'closed';

export interface Report {
  id: string;
  title: string;
  description: string;
  type: ReportType;
  status: ReportStatus;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  createdBy: string;
  createdByName: string;
  createdByRole: UserRole;
  assignedTo?: string;
  assignedToName?: string;
  leadId?: string;
  dealId?: string;
  coldCallId?: string;
  teamId?: string;
  teamLeaderId?: string;
  salesManagerId?: string;
  directorId?: string;
  franchiseOwnerId?: string;
  comments: ReportComment[];
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
}

export interface ReportComment {
  id: string;
  content: string;
  createdBy: string;
  createdByName: string;
  createdByRole: UserRole;
  createdAt: string;
}

// Activity Log
export interface Activity {
  id: string;
  action: string;
  description: string;
  performedBy: string;
  performedByName: string;
  performedByRole: UserRole;
  userId?: string;
  leadId?: string;
  dealId?: string;
  coldCallId?: string;
  reportId?: string;
  teamId?: string;
  createdAt: string;
}

// User Performance History
export interface UserPerformance {
  userId: string;
  userName: string;
  userRole: UserRole;
  period: string;
  totalLeads: number;
  totalDeals: number;
  wonDeals: number;
  lostDeals: number;
  totalRevenue: number;
  totalCommission: number;
  conversionRate: number;
}

// Dashboard Statistics
export interface DashboardStats {
  totalLeads: number;
  newLeads: number;
  qualifiedLeads: number;
  convertedLeads: number;
  totalColdCalls: number;
  pendingColdCalls: number;
  completedColdCalls: number;
  convertedColdCalls: number;
  totalDeals: number;
  activeDeals: number;
  wonDeals: number;
  lostDeals: number;
  totalRevenue: number;
  totalCommission: number;
  conversionRate: number;
  averageDealValue: number;
  leadsThisMonth: number;
  dealsThisMonth: number;
  revenueThisMonth: number;
}

// Filter options
export interface FilterOptions {
  dateRange?: { from: string; to: string };
  status?: string[];
  priority?: string[];
  assignedTo?: string[];
  teamId?: string[];
  source?: string[];
  propertyType?: string[];
  createdBy?: string[];
}

// Upload Batch
export interface UploadBatch {
  id: string;
  type: 'leads' | 'cold_calls';
  filename: string;
  totalRecords: number;
  processedRecords: number;
  failedRecords: number;
  assignedToTeamLeaderId?: string;
  assignedToTeamLeaderName?: string;
  uploadedBy: string;
  uploadedByName: string;
  status: 'processing' | 'completed' | 'failed';
  errors?: string[];
  createdAt: string;
  completedAt?: string;
}

// Commission Calculator
export function calculateCommission(totalPrice: number, commissionPerMillion: number = 5000): number {
  const millions = Math.floor(totalPrice / 1000000);
  return millions * commissionPerMillion;
}

// Format EGP currency
export function formatEGP(amount: number): string {
  return new Intl.NumberFormat('en-EG', {
    style: 'currency',
    currency: 'EGP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// Role hierarchy
export const ROLE_HIERARCHY: Record<UserRole, number> = {
  'admin': 999,
  'franchise_owner': 5,
  'director': 4,
  'sales_manager': 3,
  'team_leader': 2,
  'agent': 1,
};

export function canViewRole(viewerRole: UserRole, targetRole: UserRole): boolean {
  const viewerLevel = ROLE_HIERARCHY[viewerRole];
  const targetLevel = ROLE_HIERARCHY[targetRole];
  
  if (viewerRole === 'admin') return true;
  if (viewerRole === 'franchise_owner') return targetRole !== 'admin';
  if (viewerRole === 'director') return targetLevel < viewerLevel;
  if (viewerRole === 'sales_manager') return targetLevel < viewerLevel;
  if (viewerRole === 'team_leader') return targetRole === 'agent';
  return false;
}

export function canManageRole(managerRole: UserRole, targetRole: UserRole): boolean {
  if (managerRole === 'admin') return true;
  if (managerRole === 'franchise_owner') return ['director', 'sales_manager', 'team_leader', 'agent'].includes(targetRole);
  if (managerRole === 'director') return ['sales_manager', 'team_leader', 'agent'].includes(targetRole);
  if (managerRole === 'sales_manager') return ['team_leader', 'agent'].includes(targetRole);
  if (managerRole === 'team_leader') return targetRole === 'agent';
  return false;
}
