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
  Phone, 
  Filter, 
  MoreHorizontal, 
  User,
  MapPin,
  MessageSquare,
  CheckCircle2,
  Clock,
  PhoneCall
} from 'lucide-react';
import type { ColdCall, ColdCallStatus, Lead } from '@/types';

const COLD_CALL_STATUSES: ColdCallStatus[] = ['pending', 'in_progress', 'completed', 'converted', 'not_interested', 'callback_requested'];

const STATUS_COLORS: Record<ColdCallStatus, string> = {
  pending: 'bg-gray-100 text-gray-700',
  in_progress: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
  converted: 'bg-purple-100 text-purple-700',
  not_interested: 'bg-red-100 text-red-700',
  callback_requested: 'bg-yellow-100 text-yellow-700',
};

function ColdCallDetailDialog({ 
  coldCall, 
  isOpen, 
  onClose, 
  onUpdate,
  onConvertToLead,
  agents 
}: { 
  coldCall: ColdCall | null; 
  isOpen: boolean; 
  onClose: () => void;
  onUpdate: (id: string, updates: Partial<ColdCall>) => void;
  onConvertToLead: (coldCall: ColdCall) => void;
  agents: { id: string; name: string }[];
}) {
  const { currentUser, hasRole } = useAuth();
  const { addColdCallNote } = useData();
  const [newNote, setNewNote] = useState('');
  const [localColdCall, setLocalColdCall] = useState<ColdCall | null>(coldCall);

  useEffect(() => {
    setLocalColdCall(coldCall);
  }, [coldCall]);

  if (!localColdCall) return null;

  const handleAddNote = () => {
    if (!newNote.trim() || !currentUser) return;
    
    addColdCallNote(localColdCall.id, {
      content: newNote,
      createdBy: currentUser.id,
      createdByName: currentUser.name,
    });
    setNewNote('');
  };

  const handleStatusChange = (status: ColdCallStatus) => {
    onUpdate(localColdCall.id, { status });
    setLocalColdCall({ ...localColdCall, status });
  };

  const handleAssign = (agentId: string) => {
    onUpdate(localColdCall.id, { assignedTo: agentId, status: 'in_progress' });
    setLocalColdCall({ ...localColdCall, assignedTo: agentId, status: 'in_progress' });
  };

  const canAssign = hasRole(['team_leader', 'sales_manager', 'director', 'franchise_owner', 'admin']);
  const canUpdate = hasRole(['agent', 'team_leader', 'sales_manager', 'director', 'franchise_owner', 'admin']);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl">Cold Call Details</DialogTitle>
            <Badge className={STATUS_COLORS[localColdCall.status]}>
              {localColdCall.status.replace('_', ' ')}
            </Badge>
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
                    <p className="font-medium">{localColdCall.firstName} {localColdCall.lastName}</p>
                    <p className="text-sm text-gray-500">Full Name</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <Phone className="w-5 h-5 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{localColdCall.phone}</p>
                    <p className="text-sm text-gray-500">Phone</p>
                  </div>
                  <div className="flex gap-2">
                    <a 
                      href={`tel:${localColdCall.phone}`}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button size="sm" variant="outline" className="gap-1 text-green-600 border-green-200 hover:bg-green-50">
                        <PhoneCall className="w-3 h-3" />
                        Call
                      </Button>
                    </a>
                    <a 
                      href={`https://wa.me/${localColdCall.phone.replace(/[^0-9]/g, '')}`}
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
                {localColdCall.email && (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 font-semibold text-sm">@</span>
                    </div>
                    <div>
                      <p className="font-medium">{localColdCall.email}</p>
                      <p className="text-sm text-gray-500">Email</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Address */}
            {(localColdCall.address || localColdCall.city) && (
              <>
                <Separator />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Address</h3>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-medium">
                        {localColdCall.address}
                        {localColdCall.city && `, ${localColdCall.city}`}
                        {localColdCall.state && `, ${localColdCall.state}`}
                      </p>
                      {localColdCall.zipCode && (
                        <p className="text-sm text-gray-500">{localColdCall.zipCode}</p>
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}

            <Separator />

            {/* Assignment */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Assignment</h3>
              {localColdCall.assignedTo ? (
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#0070d6] rounded-full flex items-center justify-center">
                      <span className="text-white font-semibold text-sm">
                        {agents.find(a => a.id === localColdCall.assignedTo)?.name.split(' ').map(n => n[0]).join('').toUpperCase() || '?'}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium">{agents.find(a => a.id === localColdCall.assignedTo)?.name || 'Unknown'}</p>
                      <p className="text-sm text-gray-500">Assigned Agent</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-500">
                      {localColdCall.callAttempts} call{localColdCall.callAttempts !== 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-gray-50 rounded-lg text-center">
                  <p className="text-gray-500 mb-3">Not assigned to any agent</p>
                  {canAssign && (
                    <Select onValueChange={handleAssign}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Assign to agent..." />
                      </SelectTrigger>
                      <SelectContent>
                        {agents.map(agent => (
                          <SelectItem key={agent.id} value={agent.id}>{agent.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
              )}
            </div>

            <Separator />

            {/* Status Update */}
            {canUpdate && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Update Status</h3>
                <Select value={localColdCall.status} onValueChange={handleStatusChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {COLD_CALL_STATUSES.map(status => (
                      <SelectItem key={status} value={status}>
                        <span className="capitalize">{status.replace('_', ' ')}</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Convert to Lead */}
            {localColdCall.status !== 'converted' && canUpdate && (
              <>
                <Separator />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Actions</h3>
                  <Button 
                    onClick={() => onConvertToLead(localColdCall)}
                    className="w-full bg-green-600 hover:bg-green-700 gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Convert to Lead
                  </Button>
                </div>
              </>
            )}

            <Separator />

            {/* Call Notes */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Call Notes</h3>
              
              {/* Add Note */}
              <div className="flex gap-2 mb-4">
                <Textarea
                  placeholder="Add a call note..."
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
                {localColdCall.callNotes.length > 0 ? (
                  localColdCall.callNotes.map((note) => (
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
                  <p className="text-gray-500 text-center py-4">No call notes yet</p>
                )}
              </div>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

function ConvertToLeadDialog({ 
  coldCall, 
  isOpen, 
  onClose, 
  onConvert 
}: { 
  coldCall: ColdCall | null; 
  isOpen: boolean; 
  onClose: () => void;
  onConvert: (leadData: Partial<Lead>) => void;
}) {
  const [formData, setFormData] = useState({
    propertyType: '' as const,
    budgetMin: '',
    budgetMax: '',
    location: '',
    priority: 'medium' as const,
  });

  if (!coldCall) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConvert({
      propertyType: formData.propertyType || undefined,
      budgetMin: formData.budgetMin ? Number(formData.budgetMin) : undefined,
      budgetMax: formData.budgetMax ? Number(formData.budgetMax) : undefined,
      location: formData.location || undefined,
      priority: formData.priority,
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Convert to Lead</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800">
              Converting <strong>{coldCall.firstName} {coldCall.lastName}</strong> from cold call to lead.
            </p>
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
            <Button type="submit" className="bg-green-600 hover:bg-green-700 gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Convert to Lead
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ColdCallsPage() {
  const { hasRole } = useAuth();
  const { getColdCallsForCurrentUser, updateColdCall, convertColdCallToLead, getUsersByRole } = useData();
  const [coldCalls, setColdCalls] = useState<ColdCall[]>([]);
  const [agents, setAgents] = useState<{ id: string; name: string }[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ColdCallStatus | 'all'>('all');
  const [selectedColdCall, setSelectedColdCall] = useState<ColdCall | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isConvertOpen, setIsConvertOpen] = useState(false);

  useEffect(() => {
    setColdCalls(getColdCallsForCurrentUser());
    const agentUsers = getUsersByRole('agent');
    setAgents(agentUsers.map(a => ({ id: a.id, name: a.name })));
  }, [getColdCallsForCurrentUser, getUsersByRole]);

  const filteredColdCalls = coldCalls.filter(cc => {
    const matchesSearch = 
      `${cc.firstName} ${cc.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cc.phone.includes(searchQuery);
    const matchesStatus = statusFilter === 'all' || cc.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleUpdateColdCall = (id: string, updates: Partial<ColdCall>) => {
    updateColdCall(id, updates);
    setColdCalls(getColdCallsForCurrentUser());
  };

  const handleConvertToLead = (leadData: Partial<Lead>) => {
    if (!selectedColdCall) return;
    convertColdCallToLead(selectedColdCall.id, leadData);
    setColdCalls(getColdCallsForCurrentUser());
    setIsConvertOpen(false);
    setIsDetailOpen(false);
  };

  const openColdCallDetail = (coldCall: ColdCall) => {
    setSelectedColdCall(coldCall);
    setIsDetailOpen(true);
  };

  const openConvertDialog = (coldCall: ColdCall) => {
    setSelectedColdCall(coldCall);
    setIsConvertOpen(true);
  };

  const canAssign = hasRole(['team_leader', 'sales_manager', 'director', 'franchise_owner', 'admin']);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Cold Calls</h1>
          <p className="text-gray-500 mt-1">Manage cold call lists and assignments</p>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search cold calls..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as ColdCallStatus | 'all')}>
              <SelectTrigger className="w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                {COLD_CALL_STATUSES.map(status => (
                  <SelectItem key={status} value={status}>
                    <span className="capitalize">{status.replace('_', ' ')}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">Total</p>
            <p className="text-2xl font-bold">{coldCalls.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">Pending</p>
            <p className="text-2xl font-bold">{coldCalls.filter(c => c.status === 'pending').length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">In Progress</p>
            <p className="text-2xl font-bold">{coldCalls.filter(c => c.status === 'in_progress').length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">Converted</p>
            <p className="text-2xl font-bold text-green-600">{coldCalls.filter(c => c.status === 'converted').length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Cold Calls List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">All Cold Calls ({filteredColdCalls.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-gray-100">
            {filteredColdCalls.length > 0 ? (
              filteredColdCalls.map((coldCall) => (
                <div 
                  key={coldCall.id} 
                  className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => openColdCallDetail(coldCall)}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                      <Phone className="w-5 h-5 text-gray-500" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{coldCall.firstName} {coldCall.lastName}</p>
                      <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                        <span>{coldCall.phone}</span>
                        {coldCall.city && (
                          <>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" /> {coldCall.city}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <a 
                      href={`tel:${coldCall.phone}`}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button size="sm" variant="outline" className="gap-1 text-green-600 border-green-200 hover:bg-green-50 h-8">
                        <PhoneCall className="w-3 h-3" />
                      </Button>
                    </a>
                    <a 
                      href={`https://wa.me/${coldCall.phone.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button size="sm" className="gap-1 bg-green-500 hover:bg-green-600 h-8 px-2">
                        <MessageSquare className="w-3 h-3" />
                      </Button>
                    </a>
                    <Badge className={STATUS_COLORS[coldCall.status]}>
                      {coldCall.status.replace('_', ' ')}
                    </Badge>
                    {coldCall.assignedTo ? (
                      <div className="flex items-center gap-1 text-sm text-gray-500">
                        <User className="w-3 h-3" />
                        {agents.find(a => a.id === coldCall.assignedTo)?.name || 'Unknown'}
                      </div>
                    ) : (
                      <Badge variant="outline" className="text-gray-400">Unassigned</Badge>
                    )}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); openColdCallDetail(coldCall); }}>
                          View Details
                        </DropdownMenuItem>
                        {canAssign && !coldCall.assignedTo && (
                          <DropdownMenuItem>Assign to Agent</DropdownMenuItem>
                        )}
                        {coldCall.status !== 'converted' && (
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); openConvertDialog(coldCall); }}>
                            Convert to Lead
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-12 text-center text-gray-500">
                <Phone className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-lg font-medium">No cold calls found</p>
                <p className="text-sm">Upload cold call data from the Upload page</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Dialogs */}
      <ColdCallDetailDialog
        coldCall={selectedColdCall}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        onUpdate={handleUpdateColdCall}
        onConvertToLead={openConvertDialog}
        agents={agents}
      />

      <ConvertToLeadDialog
        coldCall={selectedColdCall}
        isOpen={isConvertOpen}
        onClose={() => setIsConvertOpen(false)}
        onConvert={handleConvertToLead}
      />
    </div>
  );
}
