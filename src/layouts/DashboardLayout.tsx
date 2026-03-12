import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from '@/contexts/RouterContext';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  LayoutDashboard,
  Users,
  Phone,
  Handshake,
  FileText,
  Upload,
  BarChart3,
  Settings,
  Menu,
  ChevronDown,
  LogOut,
  UserCircle,
  Bell,
} from 'lucide-react';
import type { UserRole } from '@/types';

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  roles: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['admin', 'franchise_owner', 'director', 'sales_manager', 'team_leader', 'agent'] },
  { label: 'Leads', href: '/leads', icon: Users, roles: ['admin', 'franchise_owner', 'director', 'sales_manager', 'team_leader', 'agent'] },
  { label: 'Cold Calls', href: '/cold-calls', icon: Phone, roles: ['admin', 'franchise_owner', 'director', 'sales_manager', 'team_leader', 'agent'] },
  { label: 'Deals', href: '/deals', icon: Handshake, roles: ['admin', 'franchise_owner', 'director', 'sales_manager', 'team_leader', 'agent'] },
  { label: 'Reports', href: '/reports', icon: FileText, roles: ['admin', 'franchise_owner', 'director', 'sales_manager', 'team_leader', 'agent'] },
  { label: 'Team', href: '/team', icon: UserCircle, roles: ['admin', 'franchise_owner', 'director', 'sales_manager', 'team_leader'] },
  { label: 'Users', href: '/users', icon: Users, roles: ['admin', 'franchise_owner', 'director', 'sales_manager'] },
  { label: 'Upload Data', href: '/upload', icon: Upload, roles: ['admin'] },
  { label: 'Analytics', href: '/analytics', icon: BarChart3, roles: ['admin', 'franchise_owner', 'director', 'sales_manager'] },
  { label: 'Settings', href: '/settings', icon: Settings, roles: ['admin', 'franchise_owner', 'director', 'sales_manager', 'team_leader', 'agent'] },
];

function getRoleLabel(role: UserRole): string {
  const labels: Record<UserRole, string> = {
    'admin': 'System Admin',
    'franchise_owner': 'Franchise Owner',
    'director': 'Director',
    'sales_manager': 'Sales Manager',
    'team_leader': 'Team Leader',
    'agent': 'Agent',
  };
  return labels[role] || role;
}

function Navigation({ items, currentPath, onNavigate }: { items: NavItem[]; currentPath: string; onNavigate: (href: string) => void }) {
  return (
    <nav className="flex flex-col gap-1">
      {items.map((item) => {
        const isActive = currentPath === item.href;
        const Icon = item.icon;
        
        return (
          <button
            key={item.href}
            onClick={() => onNavigate(item.href)}
            className={`
              flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
              ${isActive 
                ? 'bg-[#0070d6] text-white shadow-lg shadow-blue-500/25' 
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }
            `}
          >
            <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-gray-400'}`} />
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { currentUser, logout, hasRole } = useAuth();
  const { pathname, navigate } = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const availableNavItems = NAV_ITEMS.filter(item => 
    hasRole(item.roles as UserRole[])
  );

  const handleNavigate = (href: string) => {
    navigate(href);
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#f5f7fa] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-72 bg-white border-r border-gray-200 fixed h-full z-30">
        {/* Logo */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl overflow-hidden">
              <img src="/logo.png" alt="Mentors" className="w-full h-full object-cover" />
            </div>
            <div>
              <h1 className="font-bold text-gray-900 text-lg" style={{ fontFamily: 'Exo, sans-serif' }}>
                Mentors
              </h1>
              <p className="text-xs text-gray-500">CRM</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <ScrollArea className="flex-1 px-4 py-6">
          <Navigation 
            items={availableNavItems} 
            currentPath={pathname}
            onNavigate={handleNavigate}
          />
        </ScrollArea>

        {/* User Profile */}
        <div className="p-4 border-t border-gray-100">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-3 w-full p-3 rounded-xl hover:bg-gray-50 transition-colors">
                <Avatar className="w-10 h-10">
                  <AvatarFallback className="bg-[#0070d6] text-white font-semibold">
                    {currentUser?.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 text-left">
                  <p className="font-medium text-gray-900 text-sm truncate">{currentUser?.name}</p>
                  <p className="text-xs text-gray-500">{getRoleLabel(currentUser?.role || 'agent')}</p>
                </div>
                <ChevronDown className="w-4 h-4 text-gray-400" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleNavigate('/settings')}>
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuItem onClick={logout} className="text-red-600">
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 z-40 flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg overflow-hidden">
            <img src="/logo.png" alt="Mentors" className="w-full h-full object-cover" />
          </div>
          <span className="font-bold text-gray-900" style={{ fontFamily: 'Exo, sans-serif' }}>
            Mentors
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="w-5 h-5 text-gray-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
          </Button>
          
          <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="w-5 h-5 text-gray-600" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0">
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl overflow-hidden">
                    <img src="/logo.png" alt="Mentors" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h1 className="font-bold text-gray-900 text-lg">Mentors</h1>
                    <p className="text-xs text-gray-500">CRM</p>
                  </div>
                </div>
              </div>
              
              <ScrollArea className="h-[calc(100vh-180px)] px-4 py-6">
                <Navigation 
                  items={availableNavItems} 
                  currentPath={pathname}
                  onNavigate={handleNavigate}
                />
              </ScrollArea>
              
              <div className="p-4 border-t border-gray-100">
                <button 
                  onClick={logout}
                  className="flex items-center gap-3 w-full p-3 rounded-xl text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="font-medium">Logout</span>
                </button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 lg:ml-72 pt-16 lg:pt-0 min-h-screen">
        {/* Desktop Header */}
        <header className="hidden lg:flex items-center justify-between h-16 px-8 bg-white border-b border-gray-200 sticky top-0 z-20">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              {availableNavItems.find(item => item.href === pathname)?.label || 'Dashboard'}
            </h2>
          </div>
          
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="w-5 h-5 text-gray-600" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </Button>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-4 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
