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
import { Progress } from '@/components/ui/progress';
import { 
  Search, 
  Handshake, 
  Filter, 
  MoreHorizontal, 
  MapPin,
  Calendar,
  CheckCircle2,
  XCircle,
  MessageSquare
} from 'lucide-react';
import type { Deal, DealStatus } from '@/types';
import { formatEGP, calculateCommission } from '@/types';

const DEAL_STATUSES: DealStatus[] = ['prospecting', 'qualification', 'meeting', 'proposal', 'negotiation', 'closed_won', 'closed_lost', 'cancelled', 'eoi', 'deal_done'];

const STATUS_COLORS: Record<DealStatus, string> = {
  prospecting: 'bg-blue-100 text-blue-700',
  qualification: 'bg-purple-100 text-purple-700',
  meeting: 'bg-yellow-100 text-yellow-700',
  proposal: 'bg-orange-100 text-orange-700',
  negotiation: 'bg-pink-100 text-pink-700',
  closed_won: 'bg-green-100 text-green-700',
  closed_lost: 'bg-red-100 text-red-700',
  cancelled: 'bg-gray-100 text-gray-700',
  eoi: 'bg-cyan-100 text-cyan-700',
  deal_done: 'bg-emerald-100 text-emerald-700',
};

const STATUS_PROGRESS: Record<DealStatus, number> = {
  prospecting: 10,
  qualification: 25,
  meeting: 40,
  proposal: 60,
  negotiation: 80,
  closed_won: 100,
  closed_lost: 100,
  cancelled: 0,
  eoi: 15,
  deal_done: 100,
};

const STATUS_LABELS: Record<DealStatus, string> = {
  prospecting: 'Prospecting',
  qualification: 'Qualification',
  meeting: 'Meeting',
  proposal: 'Proposal',
  negotiation: 'Negotiation',
  closed_won: 'Closed Won',
  closed_lost: 'Closed Lost',
  cancelled: 'Cancelled',
  eoi: 'EOI',
  deal_done: 'Deal Done',
};

function DealDetailDialog({ 
  deal, 
  isOpen, 
  onClose, 
  onUpdate,
  onCloseDeal 
}: { 
  deal: Deal | null; 
  isOpen: boolean; 
  onClose: () => void;
  onUpdate: (id: string, updates: Partial<Deal>) => void;
  onCloseDeal: (deal: Deal, status: 'closed_won' | 'closed_lost') => void;
}) {
  const { currentUser, hasRole } = useAuth();
  const { addDealNote } = useData();
  const [newNote, setNewNote] = useState('');
  const [localDeal, setLocalDeal] = useState<Deal | null>(deal);

  useEffect(() => {
    setLocalDeal(deal);
  }, [deal]);

  if (!localDeal) return null;

  const handleAddNote = () => {
    if (!newNote.trim() || !currentUser) return;
    
    addDealNote(localDeal.id, {
      content: newNote,
      createdBy: currentUser.id,
      createdByName: currentUser.name,
    });
    setNewNote('');
  };

  const handleStatusChange = (status: DealStatus) => {
    onUpdate(localDeal.id, { status });
    setLocalDeal({ ...localDeal, status });
  };

  const isClosed = ['closed_won', 'closed_lost', 'cancelled', 'deal_done'].includes(localDeal.status);
  const canUpdate = hasRole(['agent', 'team_leader', 'sales_manager', 'director', 'franchise_owner', 'admin']);
  const canEditStatus = hasRole(['admin']); // Only admins can edit deal status

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl">Deal Details</DialogTitle>
            <Badge className={STATUS_COLORS[localDeal.status]}>
              {STATUS_LABELS[localDeal.status]}
            </Badge>
          </div>
        </DialogHeader>

        <ScrollArea className="flex-1 pr-4">
          <div className="space-y-6">
            {/* Progress */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-500">Deal Progress</span>
                <span className="text-sm font-medium">{STATUS_PROGRESS[localDeal.status]}%</span>
              </div>
              <Progress value={STATUS_PROGRESS[localDeal.status]} className="h-2" />
            </div>

            {/* Property & Client Info */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Property Information</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#0070d6]/10 rounded-full flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-[#0070d6]" />
                  </div>
                  <div>
                    <p className="font-medium">{localDeal.propertyAddress}</p>
                    <p className="text-sm text-gray-500">Property Address</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                    <span className="text-purple-600 font-semibold text-sm capitalize">
                      {(localDeal.propertyType || 'U')[0]}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium capitalize">{localDeal.propertyType || 'Unknown'}</p>
                    <p className="text-sm text-gray-500">Property Type</p>
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Financial Info */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Financial Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500">Total Price</p>
                  <p className="text-xl font-bold text-gray-900">{formatEGP(localDeal.totalPrice || localDeal.listingPrice || 0)}</p>
                </div>
                {localDeal.amountPaid !== undefined && (
                  <div className="p-3 bg-green-50 rounded-lg">
                    <p className="text-sm text-gray-500">Amount Paid</p>
                    <p className="text-xl font-bold text-green-600">{formatEGP(localDeal.amountPaid)}</p>
                  </div>
                )}
                {localDeal.remainingAmount !== undefined && (
                  <div className="p-3 bg-orange-50 rounded-lg">
                    <p className="text-sm text-gray-500">Remaining</p>
                    <p className="text-xl font-bold text-orange-600">{formatEGP(localDeal.remainingAmount)}</p>
                  </div>
                )}
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-gray-500">Commission Rate</p>
                  <p className="text-xl font-bold text-blue-600">{localDeal.commissionPerMillion || 5000} EGP/million</p>
                </div>
                {localDeal.commissionAmount !== undefined && (
                  <div className="p-3 bg-purple-50 rounded-lg">
                    <p className="text-sm text-gray-500">Commission Amount</p>
                    <p className="text-xl font-bold text-purple-600">{formatEGP(localDeal.commissionAmount)}</p>
                  </div>
                )}
              </div>
            </div>

            <Separator />

            {/* Agent Info */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Assigned Agent</h3>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-10 h-10 bg-[#0070d6] rounded-full flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">
                    {localDeal.agentName.split(' ').map(n => n[0]).join('').toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="font-medium">{localDeal.agentName}</p>
                  <p className="text-sm text-gray-500">Real Estate Agent</p>
                </div>
              </div>
            </div>

            {/* Timeline */}
            {(localDeal.expectedCloseDate || localDeal.actualCloseDate) && (
              <>
                <Separator />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Timeline</h3>
                  <div className="space-y-2">
                    {localDeal.expectedCloseDate && (
                      <div className="flex items-center gap-3">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-500">Expected Close:</span>
                        <span className="text-sm font-medium">
                          {new Date(localDeal.expectedCloseDate).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                    {localDeal.actualCloseDate && (
                      <div className="flex items-center gap-3">
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                        <span className="text-sm text-gray-500">Actual Close:</span>
                        <span className="text-sm font-medium text-green-600">
                          {new Date(localDeal.actualCloseDate).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* Status Update - Admin Only */}
            {canEditStatus && (
              <>
                <Separator />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">
                    Update Status 
                    <span className="text-xs font-normal text-gray-500 ml-2">(Admin Only)</span>
                  </h3>
                  <Select value={localDeal.status} onValueChange={handleStatusChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      {DEAL_STATUSES.map(status => (
                        <SelectItem key={status} value={status}>
                          {STATUS_LABELS[status]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}

            {/* Close Deal Actions */}
            {!isClosed && canUpdate && (
              <>
                <Separator />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Close Deal</h3>
                  <div className="flex gap-3">
                    <Button 
                      onClick={() => onCloseDeal(localDeal, 'closed_won')}
                      className="flex-1 bg-green-600 hover:bg-green-700 gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Mark as Won
                    </Button>
                    <Button 
                      onClick={() => onCloseDeal(localDeal, 'closed_lost')}
                      variant="outline"
                      className="flex-1 gap-2 text-red-600 border-red-200 hover:bg-red-50"
                    >
                      <XCircle className="w-4 h-4" />
                      Mark as Lost
                    </Button>
                  </div>
                </div>
              </>
            )}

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
                {localDeal.notes.length > 0 ? (
                  localDeal.notes.map((note) => (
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

function CloseDealDialog({ 
  deal, 
  isOpen, 
  onClose, 
  onConfirm,
  status 
}: { 
  deal: Deal | null; 
  isOpen: boolean; 
  onClose: () => void;
  onConfirm: (soldPrice?: number) => void;
  status: 'closed_won' | 'closed_lost';
}) {
  const [soldPrice, setSoldPrice] = useState('');

  if (!deal) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(status === 'closed_won' ? Number(soldPrice) : undefined);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {status === 'closed_won' ? 'Mark Deal as Won' : 'Mark Deal as Lost'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">
              <strong>Project:</strong> {deal.projectName || deal.propertyAddress}
            </p>
            <p className="text-sm text-gray-600">
              <strong>Client:</strong> {deal.clientName || deal.leadName}
            </p>
            <p className="text-sm text-gray-600">
              <strong>Total Price:</strong> {formatEGP(deal.totalPrice || deal.listingPrice || 0)}
            </p>
          </div>

          {status === 'closed_won' && (
            <div className="space-y-2">
              <Label>Final Amount Paid *</Label>
              <Input
                type="number"
                required
                value={soldPrice}
                onChange={(e) => setSoldPrice(e.target.value)}
                placeholder="Enter final amount paid"
              />
              <p className="text-xs text-gray-500">
                Commission ({deal.commissionPerMillion || 5000} EGP/million): {soldPrice ? formatEGP(calculateCommission(Number(soldPrice), deal.commissionPerMillion || 5000)) : formatEGP(0)}
              </p>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button 
              type="submit" 
              className={status === 'closed_won' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}
            >
              {status === 'closed_won' ? 'Confirm Win' : 'Confirm Loss'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function DealsPage() {
  const { getDealsForCurrentUser, updateDeal, closeDeal } = useData();
  const [deals, setDeals] = useState<Deal[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<DealStatus | 'all'>('all');
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCloseOpen, setIsCloseOpen] = useState(false);
  const [closeStatus, setCloseStatus] = useState<'closed_won' | 'closed_lost'>('closed_won');

  useEffect(() => {
    setDeals(getDealsForCurrentUser());
  }, [getDealsForCurrentUser]);

  const filteredDeals = deals.filter(deal => {
    const matchesSearch = 
      (deal.clientName || deal.leadName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (deal.projectName || deal.propertyAddress || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || deal.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalCommission = deals
    .filter(d => d.status === 'closed_won')
    .reduce((sum, d) => sum + (d.commissionAmount || 0), 0);

  const handleUpdateDeal = (id: string, updates: Partial<Deal>) => {
    updateDeal(id, updates);
    setDeals(getDealsForCurrentUser());
  };

  const handleCloseDeal = (deal: Deal, status: 'closed_won' | 'closed_lost') => {
    setSelectedDeal(deal);
    setCloseStatus(status);
    setIsCloseOpen(true);
  };

  const confirmCloseDeal = (soldPrice?: number) => {
    if (!selectedDeal) return;
    // Update the deal with sold price before closing
    if (soldPrice) {
      updateDeal(selectedDeal.id, { 
        amountPaid: soldPrice,
        remainingAmount: (selectedDeal.totalPrice || selectedDeal.listingPrice || 0) - soldPrice
      });
    }
    closeDeal(selectedDeal.id, closeStatus);
    setDeals(getDealsForCurrentUser());
    setIsCloseOpen(false);
    setIsDetailOpen(false);
  };

  const openDealDetail = (deal: Deal) => {
    setSelectedDeal(deal);
    setIsDetailOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Deals</h1>
          <p className="text-gray-500 mt-1">Track and manage your deals pipeline</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">Total Deals</p>
            <p className="text-2xl font-bold">{deals.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">Active</p>
            <p className="text-2xl font-bold text-blue-600">
              {deals.filter(d => !['closed_won', 'closed_lost', 'cancelled', 'deal_done'].includes(d.status)).length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">Won/Done</p>
            <p className="text-2xl font-bold text-green-600">
              {deals.filter(d => ['closed_won', 'deal_done'].includes(d.status)).length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">Total Commission</p>
            <p className="text-2xl font-bold text-purple-600">{formatEGP(totalCommission)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search deals..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as DealStatus | 'all')}>
              <SelectTrigger className="w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                {DEAL_STATUSES.map(status => (
                  <SelectItem key={status} value={status}>
                    {STATUS_LABELS[status]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Pipeline Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Pipeline Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {['prospecting', 'qualification', 'meeting', 'proposal', 'negotiation', 'eoi'].map(status => {
              const count = deals.filter(d => d.status === status).length;
              const total = deals.filter(d => ['prospecting', 'qualification', 'meeting', 'proposal', 'negotiation', 'eoi'].includes(d.status)).length;
              const percentage = total > 0 ? (count / total) * 100 : 0;
              
              return (
                <div key={status} className="flex-1 min-w-[120px] p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500">{STATUS_LABELS[status as DealStatus]}</p>
                  <p className="text-xl font-bold">{count}</p>
                  <div className="w-full bg-gray-200 rounded-full h-1 mt-2">
                    <div 
                      className="bg-[#0070d6] h-1 rounded-full" 
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Deals List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">All Deals ({filteredDeals.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-gray-100">
            {filteredDeals.length > 0 ? (
              filteredDeals.map((deal) => (
                <div 
                  key={deal.id} 
                  className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => openDealDetail(deal)}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-[#0070d6]/10 rounded-full flex items-center justify-center">
                      <Handshake className="w-5 h-5 text-[#0070d6]" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{deal.clientName || deal.leadName}</p>
                      <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> 
                          {(deal.projectName || deal.propertyAddress || '').substring(0, 40)}...
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">{formatEGP(deal.totalPrice || deal.listingPrice || 0)}</p>
                      <p className="text-xs text-gray-500">{(deal.commissionPerMillion || 5000).toLocaleString()} EGP/million</p>
                    </div>
                    <Badge className={STATUS_COLORS[deal.status]}>
                      {STATUS_LABELS[deal.status]}
                    </Badge>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); openDealDetail(deal); }}>
                          View Details
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-12 text-center text-gray-500">
                <Handshake className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-lg font-medium">No deals found</p>
                <p className="text-sm">Convert leads to deals to see them here</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Dialogs */}
      <DealDetailDialog
        deal={selectedDeal}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        onUpdate={handleUpdateDeal}
        onCloseDeal={handleCloseDeal}
      />

      <CloseDealDialog
        deal={selectedDeal}
        isOpen={isCloseOpen}
        onClose={() => setIsCloseOpen(false)}
        onConfirm={confirmCloseDeal}
        status={closeStatus}
      />
    </div>
  );
}
