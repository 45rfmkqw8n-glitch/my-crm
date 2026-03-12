import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  Search, 
  Plus, 
  MoreHorizontal, 
  Filter, 
  Phone, 
  Mail, 
  MapPin, 
  MessageSquare,
  Users,
  User,
  PhoneCall
} from 'lucide-react';
import type { Lead, LeadStatus } from '@/types';

const LEAD_STATUSES: LeadStatus[] = ['new', 'contacted', 'qualified', 'viewing', 'offer', 'negotiation', 'closed_won', 'closed_lost'];

const STATUS_COLORS: Record<LeadStatus, string> = {
  new: 'bg-blue-100 text-blue-700',
  contacted: 'bg-purple-100 text-purple-700',
  qualified: 'bg-green-100 text-green-700',
  viewing: 'bg-yellow-100 text-yellow-700',
  offer: 'bg-orange-100 text-orange-700',
  negotiation: 'bg-pink-100 text-pink-700',
  closed_won: 'bg-green-100 text-green-700',
  closed_lost: 'bg-red-100 text-red-700',
};

const PRIORITY_COLORS = {
  low: 'bg-gray-100 text-gray-700',
  medium: 'bg-yellow-100 text-yellow-700',
  high: 'bg-orange-100 text-orange-700',
  urgent: 'bg-red-100 text-red-700',
};

function LeadDetailDialog({ lead, isOpen, onClose, onUpdate }: { 
  lead: Lead | null; 
  isOpen: boolean; 
  onClose: () => void;
  onUpdate: (id: string, updates: Partial<Lead>) => void;
}) {
  const { users, addLeadNote } = useData();
  const { currentUser } = useAuth();
  const [newNote, setNewNote] = useState('');
  const [localLead, setLocalLead] = useState<Lead | null>(lead);

  useEffect(() => {
    setLocalLead(lead);
  }, [lead]);

  if (!localLead) return null;

  const assignedAgent = users.find(u => u.id === localLead.assignedTo);

  const handleAddNote = () => {
    if (!newNote.trim() || !currentUser) return;
    
    addLeadNote(localLead.id, {
      content: newNote,
      createdBy: currentUser.id,
      createdByName: currentUser.name,
    });
    setNewNote('');
  };

  const handleStatusChange = (status: LeadStatus) => {
    onUpdate(localLead.id, { status });
    setLocalLead({ ...localLead, status });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl">Lead Details</DialogTitle>
            <div className="flex gap-2">
              <Badge className={STATUS_COLORS[localLead.status]}>
                {localLead.status.replace('_', ' ')}
              </Badge>
              <Badge className={PRIORITY_COLORS[localLead.priority]}>
                {localLead.priority}
              </Badge>
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="flex-1 pr-4">
          <div className="space-y-6">
            {/* Contact Info */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Contact Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#0070d6]/10 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-[#0070d6]" />
                  </div>
                  <div>
                    <p className="font-medium">{localLead.firstName} {localLead.lastName}</p>
                    <p className="text-sm text-gray-500">Full Name</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <Phone className="w-5 h-5 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{localLead.phone}</p>
                    <p className="text-sm text-gray-500">Phone</p>
                  </div>
                  <div className="flex gap-2">
                    <a 
                      href={`tel:${localLead.phone}`}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button size="sm" variant="outline" className="gap-1 text-green-600 border-green-200 hover:bg-green-50">
                        <PhoneCall className="w-3 h-3" />
                        Call
                      </Button>
                    </a>
                    <a 
                      href={`https://wa.me/${localLead.phone.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button size="sm" className="gap-1 bg-green-500 hover:bg-green-600">
                        <MessageSquare className="w-3 h-3" />
                        WhatsApp
                      </Button>
                    </a>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <Mail className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium">{localLead.email}</p>
                    <p className="text-sm text-gray-500">Email</p>
                  </div>
                </div>
                {localLead.location && (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-medium">{localLead.location}</p>
                      <p className="text-sm text-gray-500">Location</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <Separator />

            {/* Property Requirements */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Property Requirements</h3>
              <div className="grid grid-cols-3 gap-4">
                {localLead.propertyType && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-500">Property Type</p>
                    <p className="font-medium capitalize">{localLead.propertyType}</p>
                  </div>
                )}
                {(localLead.budgetMin || localLead.budgetMax) && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-500">Budget</p>
                    <p className="font-medium">
                      ${localLead.budgetMin?.toLocaleString()} - ${localLead.budgetMax?.toLocaleString()}
                    </p>
                  </div>
                )}
                {localLead.bedrooms && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-500">Bedrooms</p>
                    <p className="font-medium">{localLead.bedrooms}</p>
                  </div>
                )}
                {localLead.bathrooms && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-500">Bathrooms</p>
                    <p className="font-medium">{localLead.bathrooms}</p>
                  </div>
                )}
              </div>
            </div>

            <Separator />

            {/* Assignment */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Assignment</h3>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#0070d6] rounded-full flex items-center justify-center">
                    <span className="text-white font-semibold text-sm">
                      {assignedAgent?.name.split(' ').map(n => n[0]).join('').toUpperCase() || '?'}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium">{assignedAgent?.name || 'Unassigned'}</p>
                    <p className="text-sm text-gray-500">Assigned Agent</p>
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Status Update */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Update Status</h3>
              <Select value={localLead.status} onValueChange={handleStatusChange}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {LEAD_STATUSES.map(status => (
                    <SelectItem key={status} value={status}>
                      <span className="capitalize">{status.replace('_', ' ')}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Separator />

            {/* Notes */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Notes & Activity</h3>
              
              {/* Add Note */}
              <div className="flex gap-2 mb-4">
                <Textarea
                  placeholder="Add a note..."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  className="flex-1"
                  rows={2}
                />
                <Button onClick={handleAddNote} className="bg-[#0070d6]">
                  <MessageSquare className="w-4 h-4" />
                </Button>
              </div>

              {/* Notes List */}
              <div className="space-y-3">
                {localLead.notes.length > 0 ? (
                  localLead.notes.map((note) => (
                    <div key={note.id} className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm">{note.content}</p>
                      <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                        <span>{note.createdByName}</span>
                        <span>•</span>
                        <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-4">No notes yet</p>
                )}
              </div>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

function AddLeadDialog({ isOpen, onClose, onAdd }: { 
  isOpen: boolean; 
  onClose: () => void;
  onAdd: (lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'notes'>) => void;
}) {
  const { currentUser } = useAuth();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    propertyType: '' as const,
    budgetMin: '',
    budgetMax: '',
    location: '',
    bedrooms: '',
    bathrooms: '',
    priority: 'medium' as const,
    notes: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      source: 'manual',
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      phone: formData.phone,
      propertyType: formData.propertyType || undefined,
      budgetMin: formData.budgetMin ? Number(formData.budgetMin) : undefined,
      budgetMax: formData.budgetMax ? Number(formData.budgetMax) : undefined,
      location: formData.location || undefined,
      bedrooms: formData.bedrooms ? Number(formData.bedrooms) : undefined,
      bathrooms: formData.bathrooms ? Number(formData.bathrooms) : undefined,
      status: 'new',
      priority: formData.priority,
      teamId: currentUser?.teamId,
      createdBy: currentUser?.id || '',
    });
    onClose();
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      propertyType: '' as const,
      budgetMin: '',
      budgetMax: '',
      location: '',
      bedrooms: '',
      bathrooms: '',
      priority: 'medium' as const,
      notes: '',
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Lead</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>First Name *</Label>
              <Input 
                required
                value={formData.firstName}
                onChange={e => setFormData({ ...formData, firstName: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Last Name *</Label>
              <Input 
                required
                value={formData.lastName}
                onChange={e => setFormData({ ...formData, lastName: e.target.value })}
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label>Email *</Label>
            <Input 
              type="email"
              required
              value={formData.email}
              onChange={e => setFormData({ ...formData, email: e.target.value })}
            />
          </div>
          
          <div className="space-y-2">
            <Label>Phone *</Label>
            <Input 
              type="tel"
              required
              value={formData.phone}
              onChange={e => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label>Property Type</Label>
            <Select value={formData.propertyType} onValueChange={v => setFormData({ ...formData, propertyType: v as any })}>
              <SelectTrigger>
                <SelectValue placeholder="Select property type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="residential">Residential</SelectItem>
                <SelectItem value="commercial">Commercial</SelectItem>
                <SelectItem value="land">Land</SelectItem>
                <SelectItem value="rental">Rental</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Budget Min</Label>
              <Input 
                type="number"
                value={formData.budgetMin}
                onChange={e => setFormData({ ...formData, budgetMin: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Budget Max</Label>
              <Input 
                type="number"
                value={formData.budgetMax}
                onChange={e => setFormData({ ...formData, budgetMax: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Location</Label>
            <Input 
              value={formData.location}
              onChange={e => setFormData({ ...formData, location: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label>Priority</Label>
            <Select value={formData.priority} onValueChange={v => setFormData({ ...formData, priority: v as any })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="bg-[#0070d6]">Add Lead</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function LeadsPage() {
  const { hasRole } = useAuth();
  const { getLeadsForCurrentUser, updateLead, addLead } = useData();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<LeadStatus | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);

  useEffect(() => {
    setLeads(getLeadsForCurrentUser());
  }, [getLeadsForCurrentUser]);

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = 
      `${lead.firstName} ${lead.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.phone.includes(searchQuery);
    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || lead.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const handleUpdateLead = (id: string, updates: Partial<Lead>) => {
    updateLead(id, updates);
    setLeads(getLeadsForCurrentUser());
  };

  const handleAddLead = (leadData: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'notes'>) => {
    addLead(leadData);
    setLeads(getLeadsForCurrentUser());
  };

  const openLeadDetail = (lead: Lead) => {
    setSelectedLead(lead);
    setIsDetailOpen(true);
  };

  const canAddLead = hasRole(['admin', 'team_leader', 'sales_manager', 'director', 'franchise_owner']);
  const canAssign = hasRole(['team_leader', 'sales_manager', 'director', 'franchise_owner', 'admin']);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Leads</h1>
          <p className="text-gray-500 mt-1">Manage and track your leads</p>
        </div>
        {canAddLead && (
          <Button onClick={() => setIsAddOpen(true)} className="bg-[#0070d6] gap-2">
            <Plus className="w-4 h-4" />
            Add Lead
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
                placeholder="Search leads..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as LeadStatus | 'all')}>
                <SelectTrigger className="w-[140px]">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  {LEAD_STATUSES.map(status => (
                    <SelectItem key={status} value={status}>
                      <span className="capitalize">{status.replace('_', ' ')}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priority</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Leads List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">All Leads ({filteredLeads.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-gray-100">
            {filteredLeads.length > 0 ? (
              filteredLeads.map((lead) => (
                <div 
                  key={lead.id} 
                  className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => openLeadDetail(lead)}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-[#0070d6]/10 rounded-full flex items-center justify-center">
                      <span className="text-[#0070d6] font-semibold">
                        {lead.firstName[0]}{lead.lastName[0]}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{lead.firstName} {lead.lastName}</p>
                      <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                        <span className="flex items-center gap-1">
                          <Mail className="w-3 h-3" /> {lead.email}
                        </span>
                        <span className="flex items-center gap-1">
                          <Phone className="w-3 h-3" /> {lead.phone}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <a 
                      href={`tel:${lead.phone}`}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button size="sm" variant="outline" className="gap-1 text-green-600 border-green-200 hover:bg-green-50 h-8">
                        <PhoneCall className="w-3 h-3" />
                      </Button>
                    </a>
                    <a 
                      href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button size="sm" className="gap-1 bg-green-500 hover:bg-green-600 h-8 px-2">
                        <MessageSquare className="w-3 h-3" />
                      </Button>
                    </a>
                    <Badge className={STATUS_COLORS[lead.status]}>
                      {lead.status.replace('_', ' ')}
                    </Badge>
                    <Badge className={PRIORITY_COLORS[lead.priority]}>
                      {lead.priority}
                    </Badge>
                    {canAssign && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); openLeadDetail(lead); }}>
                            View Details
                          </DropdownMenuItem>
                          {hasRole(['team_leader']) && (
                            <>
                              <DropdownMenuItem>Assign to Agent</DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="p-12 text-center text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-lg font-medium">No leads found</p>
                <p className="text-sm">Try adjusting your filters or add a new lead</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Dialogs */}
      <LeadDetailDialog
        lead={selectedLead}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        onUpdate={handleUpdateLead}
      />

      <AddLeadDialog
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={handleAddLead}
      />
    </div>
  );
}
