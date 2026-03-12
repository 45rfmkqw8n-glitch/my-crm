import { useState, useEffect } from 'react';
import { useData } from '@/contexts/DataContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Users,
  Handshake,
  Target,
  Calendar,
  ArrowUpRight
} from 'lucide-react';
import type { Lead, Deal, User } from '@/types';
import { formatEGP } from '@/types';

export function AnalyticsPage() {
  const { getLeadsForCurrentUser, getDealsForCurrentUser, getUsersByRole } = useData();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [agents, setAgents] = useState<User[]>([]);
  const [timeRange, setTimeRange] = useState('30');

  useEffect(() => {
    setLeads(getLeadsForCurrentUser());
    setDeals(getDealsForCurrentUser());
    setAgents(getUsersByRole('agent'));
  }, [getLeadsForCurrentUser, getDealsForCurrentUser, getUsersByRole]);

  // Calculate stats
  const totalLeads = leads.length;
  const totalDeals = deals.length;
  const wonDeals = deals.filter(d => d.status === 'closed_won');
  const totalRevenue = wonDeals.reduce((sum, d) => sum + (d.soldPrice || 0), 0);
  const conversionRate = totalLeads > 0 ? (wonDeals.length / totalLeads) * 100 : 0;

  // Lead status breakdown
  const leadStatusCounts = leads.reduce((acc, lead) => {
    acc[lead.status] = (acc[lead.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Deal status breakdown
  const dealStatusCounts = deals.reduce((acc, deal) => {
    acc[deal.status] = (acc[deal.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Agent performance
  const agentPerformance = agents.map(agent => {
    const agentLeads = leads.filter(l => l.assignedTo === agent.id).length;
    const agentDeals = deals.filter(d => d.agentId === agent.id);
    const agentWonDeals = agentDeals.filter(d => d.status === 'closed_won');
    const agentCommission = agentWonDeals.reduce((sum, d) => sum + (d.commissionAmount || 0), 0);
    
    return {
      agent,
      leads: agentLeads,
      deals: agentDeals.length,
      wonDeals: agentWonDeals.length,
      commission: agentCommission,
    };
  }).sort((a, b) => b.commission - a.commission);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics & Insights</h1>
          <p className="text-gray-500 mt-1">Track performance and key metrics</p>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-[180px]">
            <Calendar className="w-4 h-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">Last 7 days</SelectItem>
            <SelectItem value="30">Last 30 days</SelectItem>
            <SelectItem value="90">Last 90 days</SelectItem>
            <SelectItem value="365">Last year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex items-center gap-1 text-green-600 text-sm">
                <ArrowUpRight className="w-4 h-4" />
                <span>12%</span>
              </div>
            </div>
            <p className="text-2xl font-bold mt-3">{totalLeads}</p>
            <p className="text-sm text-gray-500">Total Leads</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="p-2 bg-green-100 rounded-lg">
                <Handshake className="w-5 h-5 text-green-600" />
              </div>
              <div className="flex items-center gap-1 text-green-600 text-sm">
                <ArrowUpRight className="w-4 h-4" />
                <span>8%</span>
              </div>
            </div>
            <p className="text-2xl font-bold mt-3">{wonDeals.length}</p>
            <p className="text-sm text-gray-500">Deals Won</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Target className="w-5 h-5 text-purple-600" />
              </div>
              <div className="flex items-center gap-1 text-green-600 text-sm">
                <ArrowUpRight className="w-4 h-4" />
                <span>24%</span>
              </div>
            </div>
            <p className="text-2xl font-bold mt-3">{formatEGP(totalRevenue)}</p>
            <p className="text-sm text-gray-500">Total Revenue</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Target className="w-5 h-5 text-orange-600" />
              </div>
              <div className="flex items-center gap-1 text-gray-500 text-sm">
                <span>{conversionRate.toFixed(1)}%</span>
              </div>
            </div>
            <p className="text-2xl font-bold mt-3">{conversionRate.toFixed(1)}%</p>
            <p className="text-sm text-gray-500">Conversion Rate</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts & Breakdown */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-3 max-w-md">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
          <TabsTrigger value="agents">Agents</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6 space-y-6">
          {/* Lead Status Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Lead Status Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(leadStatusCounts).map(([status, count]) => {
                    const percentage = totalLeads > 0 ? (count / totalLeads) * 100 : 0;
                    const colors: Record<string, string> = {
                      new: 'bg-blue-500',
                      contacted: 'bg-purple-500',
                      qualified: 'bg-green-500',
                      viewing: 'bg-yellow-500',
                      offer: 'bg-orange-500',
                      negotiation: 'bg-pink-500',
                      closed_won: 'bg-green-600',
                      closed_lost: 'bg-red-500',
                    };
                    return (
                      <div key={status}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm capitalize">{status.replace('_', ' ')}</span>
                          <span className="text-sm font-medium">{count} ({percentage.toFixed(0)}%)</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${colors[status] || 'bg-gray-500'}`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Deal Pipeline</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(dealStatusCounts).map(([status, count]) => {
                    const percentage = totalDeals > 0 ? (count / totalDeals) * 100 : 0;
                    const colors: Record<string, string> = {
                      prospecting: 'bg-blue-500',
                      qualification: 'bg-purple-500',
                      meeting: 'bg-yellow-500',
                      proposal: 'bg-orange-500',
                      negotiation: 'bg-pink-500',
                      closed_won: 'bg-green-600',
                      closed_lost: 'bg-red-500',
                    };
                    return (
                      <div key={status}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm capitalize">{status.replace('_', ' ')}</span>
                          <span className="text-sm font-medium">{count} ({percentage.toFixed(0)}%)</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${colors[status] || 'bg-gray-500'}`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="pipeline" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Pipeline Value</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {['prospecting', 'qualification', 'meeting', 'proposal', 'negotiation'].map(status => {
                  const stageDeals = deals.filter(d => d.status === status);
                  const stageValue = stageDeals.reduce((sum, d) => sum + (d.totalPrice || d.listingPrice || 0), 0);
                  const totalValue = deals.filter(d => !['closed_won', 'closed_lost'].includes(d.status))
                    .reduce((sum, d) => sum + (d.totalPrice || d.listingPrice || 0), 0);
                  const percentage = totalValue > 0 ? (stageValue / totalValue) * 100 : 0;

                  return (
                    <div key={status} className="flex items-center gap-4">
                      <div className="w-32 text-sm capitalize">{status.replace('_', ' ')}</div>
                      <div className="flex-1">
                        <div className="w-full bg-gray-100 rounded-full h-3">
                          <div 
                            className="bg-[#0070d6] h-3 rounded-full"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                      <div className="w-32 text-right">
                        <p className="font-medium">{formatEGP(stageValue)}</p>
                        <p className="text-xs text-gray-500">{stageDeals.length} deals</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="agents" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Agent Performance</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-gray-100">
                {agentPerformance.map(({ agent, leads, deals, wonDeals, commission }) => (
                  <div key={agent.id} className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-[#0070d6] rounded-full flex items-center justify-center">
                        <span className="text-white font-semibold text-sm">
                          {agent.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium">{agent.name}</p>
                        <p className="text-sm text-gray-500">{leads} leads • {deals} deals</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600">{formatEGP(commission)}</p>
                      <p className="text-xs text-gray-500">{wonDeals} deals won</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
