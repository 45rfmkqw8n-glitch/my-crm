import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { User, UserRole } from '@/types';

interface AuthContextType {
  currentUser: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  hasRole: (roles: UserRole[]) => boolean;
  hasPermission: (permission: string) => boolean;
  canViewUser: (targetUser: User) => boolean;
  canManageUser: (targetRole: UserRole) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Demo users for testing different roles
const DEMO_USERS: User[] = [
  // ADMINS
  {
    id: 'admin-1',
    email: 'fatma@crm.com',
    name: 'Fatma Hefnawy',
    role: 'admin',
    phone: '+20 100 000 0001',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'admin-2',
    email: 'alaa@crm.com',
    name: 'Alaa Hefnawy',
    role: 'admin',
    phone: '+20 100 000 0002',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'admin-3',
    email: 'yassmine@crm.com',
    name: 'Yassmine Hefnawy',
    role: 'admin',
    phone: '+20 100 000 0003',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  
  // FRANCHISE OWNER
  {
    id: 'fo-1',
    email: 'seif@crm.com',
    name: 'Seif Shafie',
    role: 'franchise_owner',
    phone: '+20 100 000 0004',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  
  // DIRECTORS
  {
    id: 'dir-1',
    email: 'mohamed.abdelsallam@crm.com',
    name: 'Mohamed Abdelsallam',
    role: 'director',
    phone: '+20 100 000 0005',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    franchiseOwnerId: 'fo-1',
  },
  {
    id: 'dir-2',
    email: 'ahmed.adel@crm.com',
    name: 'Ahmed Adel',
    role: 'director',
    phone: '+20 100 000 0006',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    franchiseOwnerId: 'fo-1',
  },
  
  // SALES MANAGERS
  {
    id: 'sm-1',
    email: 'omar@crm.com',
    name: 'Omar Kishk',
    role: 'sales_manager',
    phone: '+20 100 000 0007',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    franchiseOwnerId: 'fo-1',
    directorId: 'dir-1',
  },
  {
    id: 'sm-2',
    email: 'mohamed.battat@crm.com',
    name: 'Mohamed Battat',
    role: 'sales_manager',
    phone: '+20 100 000 0008',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    franchiseOwnerId: 'fo-1',
    directorId: 'dir-2',
  },
  
  // TEAM LEADERS
  {
    id: 'tl-1',
    email: 'ahmed.hesham@crm.com',
    name: 'Ahmed Hesham',
    role: 'team_leader',
    phone: '+20 100 000 0009',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    franchiseOwnerId: 'fo-1',
    directorId: 'dir-1',
    salesManagerId: 'sm-1',
    teamId: 'team-1',
  },
  {
    id: 'tl-2',
    email: 'shaimaa@crm.com',
    name: 'Shaimaa',
    role: 'team_leader',
    phone: '+20 100 000 0010',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    franchiseOwnerId: 'fo-1',
    directorId: 'dir-1',
    salesManagerId: 'sm-1',
    teamId: 'team-2',
  },
  {
    id: 'tl-3',
    email: 'gasser@crm.com',
    name: 'Gasser',
    role: 'team_leader',
    phone: '+20 100 000 0011',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    franchiseOwnerId: 'fo-1',
    directorId: 'dir-1',
    salesManagerId: 'sm-1',
    teamId: 'team-3',
  },
  {
    id: 'tl-4',
    email: 'yousef@crm.com',
    name: 'Yousef Elabeidy',
    role: 'team_leader',
    phone: '+20 100 000 0012',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    franchiseOwnerId: 'fo-1',
    directorId: 'dir-2',
    salesManagerId: 'sm-2',
    teamId: 'team-4',
  },
  {
    id: 'tl-5',
    email: 'amr@crm.com',
    name: 'Amr Selim',
    role: 'team_leader',
    phone: '+20 100 000 0013',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    franchiseOwnerId: 'fo-1',
    directorId: 'dir-1',
    salesManagerId: 'sm-1',
    teamId: 'team-5',
  },
  {
    id: 'tl-6',
    email: 'ali@crm.com',
    name: 'Ali',
    role: 'team_leader',
    phone: '+20 100 000 0014',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    franchiseOwnerId: 'fo-1',
    directorId: 'dir-2',
    salesManagerId: 'sm-2',
    teamId: 'team-6',
  },
  
  // AGENTS - Ahmed Hesham Team (under Omar Kishk and Mohamed Abdelsallam)
  {
    id: 'agent-1',
    email: 'ziad@crm.com',
    name: 'Ziad Elkhouly',
    role: 'agent',
    phone: '+20 100 000 0015',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    franchiseOwnerId: 'fo-1',
    directorId: 'dir-1',
    salesManagerId: 'sm-1',
    teamLeaderId: 'tl-1',
    teamId: 'team-1',
    commissionRate: 3,
    targetDeals: 10,
  },
  {
    id: 'agent-2',
    email: 'ahmed.elbalshy@crm.com',
    name: 'Ahmed Elbalshy',
    role: 'agent',
    phone: '+20 100 000 0016',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    franchiseOwnerId: 'fo-1',
    directorId: 'dir-1',
    salesManagerId: 'sm-1',
    teamLeaderId: 'tl-1',
    teamId: 'team-1',
    commissionRate: 3,
    targetDeals: 10,
  },
  {
    id: 'agent-3',
    email: 'ahmed.elsenary@crm.com',
    name: 'Ahmed Elsenary',
    role: 'agent',
    phone: '+20 100 000 0017',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    franchiseOwnerId: 'fo-1',
    directorId: 'dir-1',
    salesManagerId: 'sm-1',
    teamLeaderId: 'tl-1',
    teamId: 'team-1',
    commissionRate: 3,
    targetDeals: 10,
  },
  {
    id: 'agent-4',
    email: 'nadeen@crm.com',
    name: 'Nadeen',
    role: 'agent',
    phone: '+20 100 000 0018',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    franchiseOwnerId: 'fo-1',
    directorId: 'dir-1',
    salesManagerId: 'sm-1',
    teamLeaderId: 'tl-1',
    teamId: 'team-1',
    commissionRate: 3,
    targetDeals: 8,
  },
  {
    id: 'agent-5',
    email: 'amira@crm.com',
    name: 'Amira',
    role: 'agent',
    phone: '+20 100 000 0019',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    franchiseOwnerId: 'fo-1',
    directorId: 'dir-1',
    salesManagerId: 'sm-1',
    teamLeaderId: 'tl-1',
    teamId: 'team-1',
    commissionRate: 3,
    targetDeals: 8,
  },
  {
    id: 'agent-6',
    email: 'mariam.mohamed@crm.com',
    name: 'Mariam Mohamed',
    role: 'agent',
    phone: '+20 100 000 0020',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    franchiseOwnerId: 'fo-1',
    directorId: 'dir-1',
    salesManagerId: 'sm-1',
    teamLeaderId: 'tl-1',
    teamId: 'team-1',
    commissionRate: 3,
    targetDeals: 8,
  },
  {
    id: 'agent-7',
    email: 'mariam.roshdy@crm.com',
    name: 'Mariam Roshdy',
    role: 'agent',
    phone: '+20 100 000 0021',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    franchiseOwnerId: 'fo-1',
    directorId: 'dir-1',
    salesManagerId: 'sm-1',
    teamLeaderId: 'tl-1',
    teamId: 'team-1',
    commissionRate: 3,
    targetDeals: 8,
  },
  
  // AGENTS - Amr Selim Team (under Omar Kishk and Mohamed Abdelsallam)
  {
    id: 'agent-8',
    email: 'rahma@crm.com',
    name: 'Rahma',
    role: 'agent',
    phone: '+20 100 000 0022',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    franchiseOwnerId: 'fo-1',
    directorId: 'dir-1',
    salesManagerId: 'sm-1',
    teamLeaderId: 'tl-5',
    teamId: 'team-5',
    commissionRate: 3,
    targetDeals: 10,
  },
  {
    id: 'agent-9',
    email: 'maha@crm.com',
    name: 'Maha',
    role: 'agent',
    phone: '+20 100 000 0023',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    franchiseOwnerId: 'fo-1',
    directorId: 'dir-1',
    salesManagerId: 'sm-1',
    teamLeaderId: 'tl-5',
    teamId: 'team-5',
    commissionRate: 3,
    targetDeals: 10,
  },
  {
    id: 'agent-10',
    email: 'norhan@crm.com',
    name: 'Norhan',
    role: 'agent',
    phone: '+20 100 000 0024',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    franchiseOwnerId: 'fo-1',
    directorId: 'dir-1',
    salesManagerId: 'sm-1',
    teamLeaderId: 'tl-5',
    teamId: 'team-5',
    commissionRate: 3,
    targetDeals: 10,
  },
  {
    id: 'agent-11',
    email: 'rawan@crm.com',
    name: 'Rawan',
    role: 'agent',
    phone: '+20 100 000 0025',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    franchiseOwnerId: 'fo-1',
    directorId: 'dir-1',
    salesManagerId: 'sm-1',
    teamLeaderId: 'tl-5',
    teamId: 'team-5',
    commissionRate: 3,
    targetDeals: 10,
  },
];

// Simple password mapping for demo (in production, use proper auth)
const DEMO_PASSWORDS: Record<string, string> = {
  // Admins
  'fatma@crm.com': 'admin123',
  'alaa@crm.com': 'admin123',
  'yassmine@crm.com': 'admin123',
  // Franchise Owner
  'seif@crm.com': 'franchise123',
  // Directors
  'mohamed.abdelsallam@crm.com': 'director123',
  'ahmed.adel@crm.com': 'director123',
  // Sales Managers
  'omar@crm.com': 'manager123',
  'mohamed.battat@crm.com': 'manager123',
  // Team Leaders
  'ahmed.hesham@crm.com': 'teamlead123',
  'shaimaa@crm.com': 'teamlead123',
  'gasser@crm.com': 'teamlead123',
  'yousef@crm.com': 'teamlead123',
  'amr@crm.com': 'teamlead123',
  'ali@crm.com': 'teamlead123',
  // Agents - Ahmed Hesham Team
  'ziad@crm.com': 'agent123',
  'ahmed.elbalshy@crm.com': 'agent123',
  'ahmed.elsenary@crm.com': 'agent123',
  'nadeen@crm.com': 'agent123',
  'amira@crm.com': 'agent123',
  'mariam.mohamed@crm.com': 'agent123',
  'mariam.roshdy@crm.com': 'agent123',
  // Agents - Amr Selim Team
  'rahma@crm.com': 'agent123',
  'maha@crm.com': 'agent123',
  'norhan@crm.com': 'agent123',
  'rawan@crm.com': 'agent123',
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('crm_current_user');
    if (storedUser) {
      try {
        setCurrentUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem('crm_current_user');
      }
    }
    setIsLoading(false);
  }, []);

  // Initialize demo users - always reset to ensure latest data
  useEffect(() => {
    localStorage.setItem('crm_users', JSON.stringify(DEMO_USERS));
    // Also clear other data to ensure fresh start
    localStorage.removeItem('crm_teams');
    localStorage.removeItem('crm_leads');
    localStorage.removeItem('crm_cold_calls');
    localStorage.removeItem('crm_deals');
    localStorage.removeItem('crm_reports');
    localStorage.removeItem('crm_activities');
    localStorage.removeItem('crm_upload_batches');
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    // Demo authentication
    const expectedPassword = DEMO_PASSWORDS[email.toLowerCase()];
    if (!expectedPassword || expectedPassword !== password) {
      return false;
    }

    const users = JSON.parse(localStorage.getItem('crm_users') || '[]') as User[];
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (user && user.isActive) {
      setCurrentUser(user);
      localStorage.setItem('crm_current_user', JSON.stringify(user));
      return true;
    }
    
    return false;
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
    localStorage.removeItem('crm_current_user');
  }, []);

  const hasRole = useCallback((roles: UserRole[]): boolean => {
    if (!currentUser) return false;
    return roles.includes(currentUser.role);
  }, [currentUser]);

  const hasPermission = useCallback((permission: string): boolean => {
    if (!currentUser) return false;
    
    // Define permissions based on roles
    const rolePermissions: Record<UserRole, string[]> = {
      'admin': ['*'], // All permissions
      'franchise_owner': [
        'view.dashboard',
        'view.reports',
        'view.deals',
        'view.leads',
        'view.cold_calls',
        'view.teams',
        'view.users',
        'view.analytics',
        'export.data',
      ],
      'director': [
        'view.dashboard',
        'view.reports',
        'view.deals',
        'view.leads',
        'view.cold_calls',
        'view.teams',
        'view.users.managers',
        'view.users.team_leaders',
        'view.users.agents',
        'export.data',
      ],
      'sales_manager': [
        'view.dashboard',
        'view.reports',
        'view.deals',
        'view.leads',
        'view.cold_calls',
        'view.teams',
        'view.users.team_leaders',
        'view.users.agents',
      ],
      'team_leader': [
        'view.dashboard',
        'view.reports',
        'view.deals',
        'view.leads',
        'view.cold_calls',
        'view.team',
        'view.users.agents',
        'assign.leads',
        'assign.cold_calls',
        'create.reports',
      ],
      'agent': [
        'view.dashboard',
        'view.deals.own',
        'view.leads.own',
        'view.cold_calls.own',
        'update.leads',
        'update.cold_calls',
        'create.reports',
      ],
    };

    const permissions = rolePermissions[currentUser.role] || [];
    return permissions.includes('*') || permissions.includes(permission);
  }, [currentUser]);

  const canViewUser = useCallback((targetUser: User): boolean => {
    if (!currentUser) return false;
    
    // User can always view themselves
    if (currentUser.id === targetUser.id) return true;
    
    // Admin can view everyone
    if (currentUser.role === 'admin') return true;
    
    // Franchise owner can view everyone except admin
    if (currentUser.role === 'franchise_owner') {
      return targetUser.role !== 'admin';
    }
    
    // Director can view managers, team leaders, and agents in their hierarchy
    if (currentUser.role === 'director') {
      if (targetUser.role === 'franchise_owner' || targetUser.role === 'admin') return false;
      return targetUser.directorId === currentUser.id;
    }
    
    // Sales manager can view team leaders and agents in their hierarchy
    if (currentUser.role === 'sales_manager') {
      if (targetUser.role === 'franchise_owner' || targetUser.role === 'director' || targetUser.role === 'admin') return false;
      return targetUser.salesManagerId === currentUser.id;
    }
    
    // Team leader can only view their team agents
    if (currentUser.role === 'team_leader') {
      return targetUser.role === 'agent' && targetUser.teamLeaderId === currentUser.id;
    }
    
    return false;
  }, [currentUser]);

  const canManageUser = useCallback((targetRole: UserRole): boolean => {
    if (!currentUser) return false;
    
    // Admin can manage everyone
    if (currentUser.role === 'admin') return true;
    
    // Franchise owner can manage directors, managers, team leaders
    if (currentUser.role === 'franchise_owner') {
      return ['director', 'sales_manager', 'team_leader'].includes(targetRole);
    }
    
    // Director can manage managers and team leaders under them
    if (currentUser.role === 'director') {
      return ['sales_manager', 'team_leader'].includes(targetRole);
    }
    
    // Sales manager can manage team leaders
    if (currentUser.role === 'sales_manager') {
      return targetRole === 'team_leader';
    }
    
    // Team leader can manage their agents
    if (currentUser.role === 'team_leader') {
      return targetRole === 'agent';
    }
    
    return false;
  }, [currentUser]);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: !!currentUser,
        isLoading,
        login,
        logout,
        hasRole,
        hasPermission,
        canViewUser,
        canManageUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
