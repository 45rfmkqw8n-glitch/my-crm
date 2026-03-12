import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Users, 
  UserPlus, 
  Search,
  Mail,
  Phone,
  MoreHorizontal,
  Filter,
  Edit2,
  Trash2,
  TrendingUp
} from 'lucide-react';
import type { User, UserRole } from '@/types';
import { formatEGP } from '@/types';

const ROLE_LABELS: Record<UserRole, string> = {
  'admin': 'Admin',
  'franchise_owner': 'Franchise Owner',
  'director': 'Director',
  'sales_manager': 'Sales Manager',
  'team_leader': 'Team Leader',
  'agent': 'Agent',
};

const ROLE_COLORS: Record<UserRole, string> = {
  'admin': 'bg-purple-100 text-purple-700',
  'franchise_owner': 'bg-red-100 text-red-700',
  'director': 'bg-orange-100 text-orange-700',
  'sales_manager': 'bg-blue-100 text-blue-700',
  'team_leader': 'bg-green-100 text-green-700',
  'agent': 'bg-gray-100 text-gray-700',
};

function EditUserDialog({ 
  user, 
  isOpen, 
  onClose, 
  onUpdate,
  currentUserRole 
}: { 
  user: User | null;
  isOpen: boolean; 
  onClose: () => void;
  onUpdate: (id: string, updates: Partial<User>) => void;
  currentUserRole: UserRole;
}) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'agent' as UserRole,
    teamId: '',
    isActive: true,
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        role: user.role,
        teamId: user.teamId || '',
        isActive: user.isActive,
      });
    }
  }, [user]);

  // Determine which roles can be assigned based on current user role
  const getAvailableRoles = (): UserRole[] => {
    switch (currentUserRole) {
      case 'admin':
        return ['admin', 'franchise_owner', 'director', 'sales_manager', 'team_leader', 'agent'];
      case 'franchise_owner':
        return ['director', 'sales_manager', 'team_leader', 'agent'];
      case 'director':
        return ['sales_manager', 'team_leader', 'agent'];
      case 'sales_manager':
        return ['team_leader', 'agent'];
      case 'team_leader':
        return ['agent'];
      default:
        return [];
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    onUpdate(user.id, {
      name: formData.name,
      email: formData.email,
      phone: formData.phone || undefined,
      role: formData.role,
      teamId: formData.teamId || undefined,
      isActive: formData.isActive,
    });
    onClose();
  };

  const availableRoles = getAvailableRoles();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit User</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Full Name *</Label>
            <Input 
              required
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              placeholder="Enter full name"
            />
          </div>
          
          <div className="space-y-2">
            <Label>Email *</Label>
            <Input 
              type="email"
              required
              value={formData.email}
              onChange={e => setFormData({ ...formData, email: e.target.value })}
              placeholder="Enter email address"
            />
          </div>
          
          <div className="space-y-2">
            <Label>Phone</Label>
            <Input 
              type="tel"
              value={formData.phone}
              onChange={e => setFormData({ ...formData, phone: e.target.value })}
              placeholder="Enter phone number"
            />
          </div>

          <div className="space-y-2">
            <Label>Role *</Label>
            <Select value={formData.role} onValueChange={v => setFormData({ ...formData, role: v as UserRole })}>
              <SelectTrigger>
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                {availableRoles.map(role => (
                  <SelectItem key={role} value={role}>
                    {ROLE_LABELS[role]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Status</Label>
            <Select value={formData.isActive ? 'active' : 'inactive'} onValueChange={v => setFormData({ ...formData, isActive: v === 'active' })}>
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="bg-[#0070d6]">Save Changes</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function UserPerformanceDialog({ 
  user, 
  isOpen, 
  onClose 
}: { 
  user: User | null;
  isOpen: boolean; 
  onClose: () => void;
}) {
  const { getUserPerformance } = useData();
  const [performance, setPerformance] = useState<{
    totalLeads: number;
    totalDeals: number;
    wonDeals: number;
    totalCommission: number;
    conversionRate: number;
  } | null>(null);

  useEffect(() => {
    if (user) {
      setPerformance(getUserPerformance(user.id));
    }
  }, [user, getUserPerformance]);

  if (!user || !performance) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>User Performance - {user.name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg text-center">
              <p className="text-3xl font-bold text-blue-600">{performance.totalLeads}</p>
              <p className="text-sm text-gray-600">Total Leads</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg text-center">
              <p className="text-3xl font-bold text-green-600">{performance.wonDeals}</p>
              <p className="text-sm text-gray-600">Deals Won</p>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg text-center">
              <p className="text-3xl font-bold text-purple-600">{performance.conversionRate.toFixed(1)}%</p>
              <p className="text-sm text-gray-600">Conversion Rate</p>
            </div>
            <div className="p-4 bg-orange-50 rounded-lg text-center">
              <p className="text-3xl font-bold text-orange-600">{formatEGP(performance.totalCommission)}</p>
              <p className="text-sm text-gray-600">Total Commission</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function AddUserDialog({ 
  isOpen, 
  onClose, 
  onAdd,
  currentUserRole 
}: { 
  isOpen: boolean; 
  onClose: () => void;
  onAdd: (user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>) => void;
  currentUserRole: UserRole;
}) {
  const { currentUser } = useAuth();
  const { teams } = useData();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'agent' as UserRole,
    teamId: '',
    commissionRate: '3',
    targetDeals: '10',
  });

  // Determine which roles can be created based on current user role
  const getAvailableRoles = (): UserRole[] => {
    switch (currentUserRole) {
      case 'admin':
        return ['franchise_owner', 'director', 'sales_manager', 'team_leader', 'agent'];
      case 'franchise_owner':
        return ['director', 'sales_manager', 'team_leader', 'agent'];
      case 'director':
        return ['sales_manager', 'team_leader', 'agent'];
      case 'sales_manager':
        return ['team_leader', 'agent'];
      case 'team_leader':
        return ['agent'];
      default:
        return [];
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    const newUser: Omit<User, 'id' | 'createdAt' | 'updatedAt'> = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      role: formData.role,
      isActive: true,
      teamId: formData.teamId || undefined,
      franchiseOwnerId: currentUser.role === 'franchise_owner' ? currentUser.id : currentUser.franchiseOwnerId,
      directorId: currentUser.role === 'director' ? currentUser.id : currentUser.directorId,
      salesManagerId: currentUser.role === 'sales_manager' ? currentUser.id : currentUser.salesManagerId,
      teamLeaderId: currentUser.role === 'team_leader' ? currentUser.id : undefined,
    };

    if (formData.role === 'agent') {
      newUser.commissionRate = Number(formData.commissionRate);
      newUser.targetDeals = Number(formData.targetDeals);
    }

    onAdd(newUser);
    onClose();
    setFormData({
      name: '',
      email: '',
      phone: '',
      role: 'agent',
      teamId: '',
      commissionRate: '3',
      targetDeals: '10',
    });
  };

  const availableRoles = getAvailableRoles();
  const availableTeams = teams.filter(t => {
    if (currentUser?.role === 'team_leader') return t.teamLeaderId === currentUser.id;
    if (currentUser?.role === 'sales_manager') return t.salesManagerId === currentUser.id;
    if (currentUser?.role === 'director') return t.directorId === currentUser.id;
    return true;
  });

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New User</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Full Name *</Label>
            <Input 
              required
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              placeholder="Enter full name"
            />
          </div>
          
          <div className="space-y-2">
            <Label>Email *</Label>
            <Input 
              type="email"
              required
              value={formData.email}
              onChange={e => setFormData({ ...formData, email: e.target.value })}
              placeholder="Enter email address"
            />
          </div>
          
          <div className="space-y-2">
            <Label>Phone</Label>
            <Input 
              type="tel"
              value={formData.phone}
              onChange={e => setFormData({ ...formData, phone: e.target.value })}
              placeholder="Enter phone number"
            />
          </div>

          <div className="space-y-2">
            <Label>Role *</Label>
            <Select value={formData.role} onValueChange={v => setFormData({ ...formData, role: v as UserRole })}>
              <SelectTrigger>
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                {availableRoles.map(role => (
                  <SelectItem key={role} value={role}>
                    {ROLE_LABELS[role]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {formData.role === 'agent' && (
            <>
              <div className="space-y-2">
                <Label>Team</Label>
                <Select value={formData.teamId} onValueChange={v => setFormData({ ...formData, teamId: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select team" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableTeams.map(team => (
                      <SelectItem key={team.id} value={team.id}>{team.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Commission Rate (%)</Label>
                  <Input 
                    type="number"
                    value={formData.commissionRate}
                    onChange={e => setFormData({ ...formData, commissionRate: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Monthly Target (Deals)</Label>
                  <Input 
                    type="number"
                    value={formData.targetDeals}
                    onChange={e => setFormData({ ...formData, targetDeals: e.target.value })}
                  />
                </div>
              </div>
            </>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="bg-[#0070d6]">Add User</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function UsersPage() {
  const { currentUser, hasRole, canViewUser } = useAuth();
  const { users, addUser, updateUser, deleteUser, teams } = useData();
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | 'all'>('all');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isPerformanceOpen, setIsPerformanceOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  useEffect(() => {
    // Filter users based on role hierarchy
    let filtered = users.filter(u => {
      // Don't show current user
      if (u.id === currentUser?.id) return false;
      
      // Check if current user can view this user
      return canViewUser(u);
    });

    // Apply search and role filters
    filtered = filtered.filter(u => {
      const matchesSearch = 
        u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRole = roleFilter === 'all' || u.role === roleFilter;
      return matchesSearch && matchesRole;
    });

    setFilteredUsers(filtered);
  }, [users, currentUser, canViewUser, searchQuery, roleFilter]);

  const handleAddUser = (userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>) => {
    addUser(userData);
  };

  const handleUpdateUser = (id: string, updates: Partial<User>) => {
    updateUser(id, updates);
  };

  const handleDeleteUser = (id: string) => {
    if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      deleteUser(id);
    }
  };

  const openEditDialog = (user: User) => {
    setSelectedUser(user);
    setIsEditOpen(true);
  };

  const openPerformanceDialog = (user: User) => {
    setSelectedUser(user);
    setIsPerformanceOpen(true);
  };

  // Get available roles for filter based on current user
  const getFilterRoles = (): UserRole[] => {
    switch (currentUser?.role) {
      case 'admin':
        return ['franchise_owner', 'director', 'sales_manager', 'team_leader', 'agent'];
      case 'franchise_owner':
        return ['director', 'sales_manager', 'team_leader', 'agent'];
      case 'director':
        return ['sales_manager', 'team_leader', 'agent'];
      case 'sales_manager':
        return ['team_leader', 'agent'];
      default:
        return [];
    }
  };

  const canAddUser = hasRole(['admin', 'franchise_owner', 'director', 'sales_manager', 'team_leader']);

  // Group users by role
  const usersByRole = filteredUsers.reduce((acc, user) => {
    if (!acc[user.role]) acc[user.role] = [];
    acc[user.role].push(user);
    return acc;
  }, {} as Record<UserRole, User[]>);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-500 mt-1">Manage users and their permissions</p>
        </div>
        {canAddUser && (
          <Button onClick={() => setIsAddOpen(true)} className="bg-[#0070d6] gap-2">
            <UserPlus className="w-4 h-4" />
            Add User
          </Button>
        )}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={roleFilter} onValueChange={(v) => setRoleFilter(v as UserRole | 'all')}>
              <SelectTrigger className="w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                {getFilterRoles().map(role => (
                  <SelectItem key={role} value={role}>
                    {ROLE_LABELS[role]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Users by Role Tabs */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 lg:grid-cols-6">
          <TabsTrigger value="all">All ({filteredUsers.length})</TabsTrigger>
          {getFilterRoles().map(role => (
            <TabsTrigger key={role} value={role}>
              {ROLE_LABELS[role]} ({usersByRole[role]?.length || 0})
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="all" className="mt-6">
          <UsersList 
            users={filteredUsers} 
            teams={teams} 
            onEdit={openEditDialog}
            onDelete={handleDeleteUser}
            onViewPerformance={openPerformanceDialog}
            canManage={canAddUser}
          />
        </TabsContent>

        {getFilterRoles().map(role => (
          <TabsContent key={role} value={role} className="mt-6">
            <UsersList 
              users={usersByRole[role] || []} 
              teams={teams}
              onEdit={openEditDialog}
              onDelete={handleDeleteUser}
              onViewPerformance={openPerformanceDialog}
              canManage={canAddUser}
            />
          </TabsContent>
        ))}
      </Tabs>

      {/* Add User Dialog */}
      <AddUserDialog
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={handleAddUser}
        currentUserRole={currentUser?.role || 'agent'}
      />

      {/* Edit User Dialog */}
      <EditUserDialog
        user={selectedUser}
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onUpdate={handleUpdateUser}
        currentUserRole={currentUser?.role || 'agent'}
      />

      {/* User Performance Dialog */}
      <UserPerformanceDialog
        user={selectedUser}
        isOpen={isPerformanceOpen}
        onClose={() => setIsPerformanceOpen(false)}
      />
    </div>
  );
}

function UsersList({ 
  users, 
  teams, 
  onEdit, 
  onDelete, 
  onViewPerformance,
  canManage 
}: { 
  users: User[]; 
  teams: import('@/types').Team[];
  onEdit?: (user: User) => void;
  onDelete?: (id: string) => void;
  onViewPerformance?: (user: User) => void;
  canManage?: boolean;
}) {
  if (users.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center text-gray-500">
          <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p className="text-lg font-medium">No users found</p>
          <p className="text-sm">Users will appear here once added</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-0">
        <div className="divide-y divide-gray-100">
          {users.map((user) => (
            <div 
              key={user.id} 
              className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-4">
                <Avatar className="w-12 h-12">
                  <AvatarFallback className={`font-semibold ${ROLE_COLORS[user.role]}`}>
                    {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-gray-900">{user.name}</p>
                    {!user.isActive && (
                      <Badge variant="outline" className="text-gray-400">Inactive</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                    <span className="flex items-center gap-1">
                      <Mail className="w-3 h-3" /> {user.email}
                    </span>
                    {user.phone && (
                      <span className="flex items-center gap-1">
                        <Phone className="w-3 h-3" /> {user.phone}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge className={ROLE_COLORS[user.role]}>
                  {ROLE_LABELS[user.role]}
                </Badge>
                {user.teamId && (
                  <Badge variant="outline">
                    {teams.find(t => t.id === user.teamId)?.name || 'Unknown Team'}
                  </Badge>
                )}
                {canManage && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => onViewPerformance?.(user)}>
                        <TrendingUp className="w-4 h-4 mr-2" />
                        View Performance
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onEdit?.(user)}>
                        <Edit2 className="w-4 h-4 mr-2" />
                        Edit User
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => onDelete?.(user.id)}
                        className="text-red-600"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete User
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
