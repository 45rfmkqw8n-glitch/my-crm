import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  Users, 
  UserPlus, 
  TrendingUp,
  DollarSign,
  Phone,
  Handshake,
  Mail
} from 'lucide-react';
import type { User, Lead, Deal } from '@/types';

function AgentDetailDialog({ 
  agent, 
  isOpen, 
  onClose,
  leads,
  deals,
  onAssignData
}: { 
  agent: User | null; 
  isOpen: boolean; 
  onClose: () => void;
  leads: Lead[];
  deals: Deal[];
  onAssignData: (agentId: string, type: 'leads' | 'cold_calls') => void;
}) {
  const { hasRole } = useAuth();
  
  if (!agent) return null;

  const agentLeads = leads.filter(l => l.assignedTo === agent.id);
  const agentDeals = deals.filter(d => d.agentId === agent.id);
  const wonDeals = agentDeals.filter(d => d.status === 'closed_won');
  const totalCommission = wonDeals.reduce((sum, d) => sum + (d.commissionAmount || 0), 0);

  const canAssign = hasRole(['team_leader', 'sales_manager', 'director', 'franchise_owner', 'admin']);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">Agent Profile</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Profile Header */}
          <div className="flex items-center gap-4">
            <Avatar className="w-20 h-20">
              <AvatarFallback className="bg-[#0070d6] text-white text-2xl font-bold">
                {agent.name.split(' ').map(n => n[0]).join('').toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="text-xl font-bold text-gray-900">{agent.name}</h3>
              <p className="text-gray-500">Real Estate Agent</p>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="secondary">{agent.email}</Badge>
                {agent.phone && <Badge variant="secondary">{agent.phone}</Badge>}
              </div>
            </div>
          </div>

          {/* Performance Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-gray-500">Leads</p>
                <p className="text-2xl font-bold">{agentLeads.length}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-gray-500">Active Deals</p>
                <p className="text-2xl font-bold text-blue-600">
                  {agentDeals.filter(d => !['closed_won', 'closed_lost'].includes(d.status)).length}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-gray-500">Deals Won</p>
                <p className="text-2xl font-bold text-green-600">{wonDeals.length}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-gray-500">Commission</p>
                <p className="text-2xl font-bold text-purple-600">${totalCommission.toLocaleString()}</p>
              </CardContent>
            </Card>
          </div>

          {/* Target Progress */}
          {agent.targetDeals && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Monthly Target</span>
                <span className="text-sm text-gray-500">{wonDeals.length} / {agent.targetDeals} deals</span>
              </div>
              <Progress value={(wonDeals.length / agent.targetDeals) * 100} className="h-2" />
            </div>
          )}

          {/* Recent Leads */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Assigned Leads</h4>
            {agentLeads.length > 0 ? (
              <div className="space-y-2">
                {agentLeads.slice(0, 5).map(lead => (
                  <div key={lead.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">{lead.firstName} {lead.lastName}</p>
                      <p className="text-sm text-gray-500">{lead.status.replace('_', ' ')}</p>
                    </div>
                    <Badge className={
                      lead.priority === 'urgent' ? 'bg-red-100 text-red-700' :
                      lead.priority === 'high' ? 'bg-orange-100 text-orange-700' :
                      lead.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-700'
                    }>
                      {lead.priority}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No leads assigned</p>
            )}
          </div>

          {/* Actions */}
          {canAssign && (
            <div className="flex gap-3">
              <Button 
                onClick={() => onAssignData(agent.id, 'leads')}
                className="flex-1 bg-[#0070d6] gap-2"
              >
                <UserPlus className="w-4 h-4" />
                Assign Leads
              </Button>
              <Button 
                onClick={() => onAssignData(agent.id, 'cold_calls')}
                variant="outline"
                className="flex-1 gap-2"
              >
                <Phone className="w-4 h-4" />
                Assign Cold Calls
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function TeamPage() {
  const { currentUser } = useAuth();
  const { getUsersByRole, getLeadsForCurrentUser, getDealsForCurrentUser, teams } = useData();
  const [agents, setAgents] = useState<User[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<User | null>(null);
  const [isAgentDetailOpen, setIsAgentDetailOpen] = useState(false);

  useEffect(() => {
    // Get agents based on role
    const allAgents = getUsersByRole('agent');
    let filteredAgents = allAgents;
    
    if (currentUser?.role === 'team_leader') {
      filteredAgents = allAgents.filter(a => a.teamLeaderId === currentUser.id);
    } else if (currentUser?.role === 'sales_manager') {
      filteredAgents = allAgents.filter(a => a.salesManagerId === currentUser.id);
    } else if (currentUser?.role === 'director') {
      filteredAgents = allAgents.filter(a => a.directorId === currentUser.id);
    }
    
    setAgents(filteredAgents);
    setLeads(getLeadsForCurrentUser());
    setDeals(getDealsForCurrentUser());
  }, [getUsersByRole, getLeadsForCurrentUser, getDealsForCurrentUser, currentUser]);

  const team = teams.find(t => t.id === currentUser?.teamId);

  const handleAssignData = (_agentId: string, type: 'leads' | 'cold_calls') => {
    // Navigate to the appropriate page for assignment
    if (type === 'leads') {
      window.location.href = '/leads';
    } else {
      window.location.href = '/cold-calls';
    }
  };

  const openAgentDetail = (agent: User) => {
    setSelectedAgent(agent);
    setIsAgentDetailOpen(true);
  };

  // Calculate team stats
  const teamLeads = leads.filter(l => agents.some(a => a.id === l.assignedTo));
  const teamDeals = deals.filter(d => agents.some(a => a.id === d.agentId));
  const teamWonDeals = teamDeals.filter(d => d.status === 'closed_won');
  const teamCommission = teamWonDeals.reduce((sum, d) => sum + (d.commissionAmount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Team Management</h1>
        <p className="text-gray-500 mt-1">View and manage your team members</p>
      </div>

      {/* Team Info */}
      {team && (
        <Card className="bg-gradient-to-r from-[#0070d6] to-[#004c91] text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm">Team Name</p>
                <h2 className="text-2xl font-bold">{team.name}</h2>
              </div>
              <div className="text-right">
                <p className="text-white/70 text-sm">Team Members</p>
                <p className="text-2xl font-bold">{agents.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Team Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-[#0070d6]" />
              <p className="text-sm text-gray-500">Total Agents</p>
            </div>
            <p className="text-2xl font-bold mt-1">{agents.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              <p className="text-sm text-gray-500">Active Leads</p>
            </div>
            <p className="text-2xl font-bold mt-1">{teamLeads.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Handshake className="w-5 h-5 text-blue-600" />
              <p className="text-sm text-gray-500">Deals Won</p>
            </div>
            <p className="text-2xl font-bold mt-1">{teamWonDeals.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-purple-600" />
              <p className="text-sm text-gray-500">Commission</p>
            </div>
            <p className="text-2xl font-bold mt-1">${teamCommission.toLocaleString()}</p>
          </CardContent>
        </Card>
      </div>

      {/* Agents List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Team Members</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-gray-100">
            {agents.length > 0 ? (
              agents.map((agent) => {
                const agentLeadsCount = leads.filter(l => l.assignedTo === agent.id).length;
                const agentDealsCount = deals.filter(d => d.agentId === agent.id && d.status === 'closed_won').length;
                const agentCommission = deals
                  .filter(d => d.agentId === agent.id && d.status === 'closed_won')
                  .reduce((sum, d) => sum + (d.commissionAmount || 0), 0);

                return (
                  <div 
                    key={agent.id} 
                    className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => openAgentDetail(agent)}
                  >
                    <div className="flex items-center gap-4">
                      <Avatar className="w-12 h-12">
                        <AvatarFallback className="bg-[#0070d6] text-white font-semibold">
                          {agent.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-gray-900">{agent.name}</p>
                        <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                          <span className="flex items-center gap-1">
                            <Mail className="w-3 h-3" /> {agent.email}
                          </span>
                          {agent.phone && (
                            <span className="flex items-center gap-1">
                              <Phone className="w-3 h-3" /> {agent.phone}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-center">
                        <p className="text-lg font-bold">{agentLeadsCount}</p>
                        <p className="text-xs text-gray-500">Leads</p>
                      </div>
                      <div className="text-center">
                        <p className="text-lg font-bold text-green-600">{agentDealsCount}</p>
                        <p className="text-xs text-gray-500">Deals</p>
                      </div>
                      <div className="text-center">
                        <p className="text-lg font-bold text-purple-600">${(agentCommission / 1000).toFixed(1)}k</p>
                        <p className="text-xs text-gray-500">Commission</p>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-12 text-center text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-lg font-medium">No team members found</p>
                <p className="text-sm">Agents will appear here once assigned to your team</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Agent Detail Dialog */}
      <AgentDetailDialog
        agent={selectedAgent}
        isOpen={isAgentDetailOpen}
        onClose={() => setIsAgentDetailOpen(false)}
        leads={leads}
        deals={deals}
        onAssignData={handleAssignData}
      />
    </div>
  );
}
