import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { useRouter } from '@/contexts/RouterContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Users, 
  Phone, 
  Handshake, 
  TrendingUp, 
  Target,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  MoreHorizontal
} from 'lucide-react';
import type { DashboardStats, Activity, Lead, Deal } from '@/types';
import { formatEGP } from '@/types';

function StatCard({ 
  title, 
  value, 
  change, 
  changeType, 
  icon: Icon, 
  color 
}: { 
  title: string; 
  value: string | number; 
  change?: string; 
  changeType?: 'positive' | 'negative' | 'neutral';
  icon: React.ElementType;
  color: string;
}) {
  return (
    <Card className="hover:shadow-lg transition-shadow duration-300">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className={`p-3 rounded-xl ${color}`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
          {change && (
            <div className={`flex items-center gap-1 text-sm font-medium ${
              changeType === 'positive' ? 'text-green-600' : 
              changeType === 'negative' ? 'text-red-600' : 'text-gray-500'
            }`}>
              {changeType === 'positive' ? <ArrowUpRight className="w-4 h-4" /> : 
               changeType === 'negative' ? <ArrowDownRight className="w-4 h-4" /> : null}
              {change}
            </div>
          )}
        </div>
        <div className="mt-4">
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          <p className="text-sm text-gray-500 mt-1">{title}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function RecentActivityItem({ activity }: { activity: Activity }) {
  const getIcon = () => {
    switch (activity.action) {
      case 'lead_created':
        return <Users className="w-4 h-4 text-blue-600" />;
      case 'deal_closed':
        return <Handshake className="w-4 h-4 text-green-600" />;
      default:
        return <CheckCircle2 className="w-4 h-4 text-gray-600" />;
    }
  };

  const getColor = () => {
    switch (activity.action) {
      case 'lead_created':
        return 'bg-blue-100';
      case 'deal_closed':
        return 'bg-green-100';
      default:
        return 'bg-gray-100';
    }
  };

  return (
    <div className="flex items-start gap-4 p-4 hover:bg-gray-50 rounded-xl transition-colors">
      <div className={`p-2 rounded-lg ${getColor()}`}>
        {getIcon()}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900">{activity.description}</p>
        <p className="text-xs text-gray-500 mt-1">
          by {activity.performedByName} • {new Date(activity.createdAt).toLocaleDateString()}
        </p>
      </div>
    </div>
  );
}

function LeadItem({ lead }: { lead: Lead }) {
  const priorityColors = {
    low: 'bg-gray-100 text-gray-700',
    medium: 'bg-yellow-100 text-yellow-700',
    high: 'bg-orange-100 text-orange-700',
    urgent: 'bg-red-100 text-red-700',
  };

  const statusColors: Record<string, string> = {
    new: 'bg-blue-100 text-blue-700',
    contacted: 'bg-purple-100 text-purple-700',
    qualified: 'bg-green-100 text-green-700',
    viewing: 'bg-yellow-100 text-yellow-700',
    offer: 'bg-orange-100 text-orange-700',
    negotiation: 'bg-pink-100 text-pink-700',
    closed_won: 'bg-green-100 text-green-700',
    closed_lost: 'bg-red-100 text-red-700',
  };

  return (
    <div className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-xl transition-colors">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-[#0070d6]/10 rounded-full flex items-center justify-center">
          <span className="text-[#0070d6] font-semibold text-sm">
            {lead.firstName[0]}{lead.lastName[0]}
          </span>
        </div>
        <div>
          <p className="font-medium text-gray-900">{lead.firstName} {lead.lastName}</p>
          <p className="text-sm text-gray-500">{lead.email}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Badge variant="secondary" className={priorityColors[lead.priority]}>
          {lead.priority}
        </Badge>
        <Badge variant="secondary" className={statusColors[lead.status] || 'bg-gray-100'}>
          {lead.status.replace('_', ' ')}
        </Badge>
      </div>
    </div>
  );
}

function DealItem({ deal }: { deal: Deal }) {
  const statusColors: Record<string, string> = {
    prospecting: 'bg-blue-100 text-blue-700',
    qualification: 'bg-purple-100 text-purple-700',
    meeting: 'bg-yellow-100 text-yellow-700',
    proposal: 'bg-orange-100 text-orange-700',
    negotiation: 'bg-pink-100 text-pink-700',
    closed_won: 'bg-green-100 text-green-700',
    closed_lost: 'bg-red-100 text-red-700',
  };

  const displayName = deal.clientName || deal.leadName || 'Unknown Client';
  const displayProperty = deal.projectName || deal.propertyAddress || 'No project';
  const displayAmount = deal.totalPrice || deal.listingPrice || 0;

  return (
    <div className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-xl transition-colors">
      <div>
        <p className="font-medium text-gray-900">{displayName}</p>
        <p className="text-sm text-gray-500 truncate max-w-[200px]">{displayProperty}</p>
      </div>
      <div className="text-right">
        <p className="font-semibold text-gray-900">
          {formatEGP(displayAmount)}
        </p>
        <Badge variant="secondary" className={statusColors[deal.status] || 'bg-gray-100'}>
          {deal.status.replace('_', ' ')}
        </Badge>
      </div>
    </div>
  );
}

export function DashboardPage() {
  const { currentUser } = useAuth();
  const { navigate } = useRouter();
  const { getDashboardStats, getActivities, getLeadsForCurrentUser, getDealsForCurrentUser } = useData();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [recentLeads, setRecentLeads] = useState<Lead[]>([]);
  const [recentDeals, setRecentDeals] = useState<Deal[]>([]);

  useEffect(() => {
    setStats(getDashboardStats());
    setActivities(getActivities(5));
    setRecentLeads(getLeadsForCurrentUser().slice(0, 5));
    setRecentDeals(getDealsForCurrentUser().slice(0, 5));
  }, [getDashboardStats, getActivities, getLeadsForCurrentUser, getDealsForCurrentUser]);

  if (!stats) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-8 h-8 border-4 border-[#0070d6]/30 border-t-[#0070d6] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {currentUser?.name.split(' ')[0]}!
          </h1>
          <p className="text-gray-500 mt-1">
            Here's what's happening with your business today.
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="gap-2" onClick={() => navigate('/reports')}>
            <Clock className="w-4 h-4" />
            View History
          </Button>
          <Button className="bg-[#0070d6] hover:bg-[#004c91] gap-2" onClick={() => navigate('/analytics')}>
            <TrendingUp className="w-4 h-4" />
            View Reports
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Leads"
          value={stats.totalLeads}
          change="+12%"
          changeType="positive"
          icon={Users}
          color="bg-blue-500"
        />
        <StatCard
          title="Cold Calls"
          value={stats.totalColdCalls}
          change="+8%"
          changeType="positive"
          icon={Phone}
          color="bg-purple-500"
        />
        <StatCard
          title="Active Deals"
          value={stats.activeDeals}
          change="-3%"
          changeType="negative"
          icon={Handshake}
          color="bg-green-500"
        />
        <StatCard
          title="Revenue"
          value={formatEGP(stats.revenueThisMonth)}
          change="+24%"
          changeType="positive"
          icon={Target}
          color="bg-amber-500"
        />
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Conversion Rate */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Conversion Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mb-4">
              <span className="text-3xl font-bold text-gray-900">
                {stats.conversionRate.toFixed(1)}%
              </span>
              <div className="flex items-center gap-1 text-green-600 text-sm font-medium">
                <ArrowUpRight className="w-4 h-4" />
                +2.4%
              </div>
            </div>
            <Progress value={stats.conversionRate} className="h-2" />
            <p className="text-xs text-gray-500 mt-2">
              {stats.convertedLeads} out of {stats.totalLeads} leads converted
            </p>
          </CardContent>
        </Card>

        {/* Monthly Target */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Monthly Target</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mb-4">
              <span className="text-3xl font-bold text-gray-900">
                {stats.dealsThisMonth}
              </span>
              <span className="text-sm text-gray-500">/ {currentUser?.targetDeals || 10} deals</span>
            </div>
            <Progress 
              value={((stats.dealsThisMonth / (currentUser?.targetDeals || 10)) * 100)} 
              className="h-2" 
            />
            <p className="text-xs text-gray-500 mt-2">
              {(((stats.dealsThisMonth / (currentUser?.targetDeals || 10)) * 100)).toFixed(0)}% of monthly target
            </p>
          </CardContent>
        </Card>

        {/* Total Commission */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Total Commission</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mb-4">
              <span className="text-3xl font-bold text-gray-900">
                {formatEGP(stats.totalCommission)}
              </span>
              <div className="flex items-center gap-1 text-green-600 text-sm font-medium">
                <ArrowUpRight className="w-4 h-4" />
                +18%
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-500">
                From {stats.wonDeals} closed deals
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Leads */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Leads</CardTitle>
            <Button variant="ghost" size="sm" className="gap-1" onClick={() => navigate('/leads')}>
              View All <ArrowUpRight className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            {recentLeads.length > 0 ? (
              <div className="divide-y divide-gray-100">
                {recentLeads.map((lead) => (
                  <LeadItem key={lead.id} lead={lead} />
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-gray-500">
                <AlertCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No leads found</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Activity</CardTitle>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            {activities.length > 0 ? (
              <div className="divide-y divide-gray-100">
                {activities.map((activity) => (
                  <RecentActivityItem key={activity.id} activity={activity} />
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-gray-500">
                <Clock className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No recent activity</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Deals Section */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Deals</CardTitle>
          <Button variant="ghost" size="sm" className="gap-1" onClick={() => navigate('/deals')}>
            View All <ArrowUpRight className="w-4 h-4" />
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {recentDeals.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {recentDeals.map((deal) => (
                <DealItem key={deal.id} deal={deal} />
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-gray-500">
              <Handshake className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No deals found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
