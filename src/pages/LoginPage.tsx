import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Eye, EyeOff, Lock, Mail, Users } from 'lucide-react';

const DEMO_CREDENTIALS = [
  // Admins
  { role: 'Admin', email: 'fatma@crm.com', password: 'admin123' },
  { role: 'Admin', email: 'alaa@crm.com', password: 'admin123' },
  { role: 'Admin', email: 'yassmine@crm.com', password: 'admin123' },
  // Franchise Owner
  { role: 'Franchise Owner', email: 'seif@crm.com', password: 'franchise123' },
  // Directors
  { role: 'Director', email: 'mohamed.abdelsallam@crm.com', password: 'director123' },
  { role: 'Director', email: 'ahmed.adel@crm.com', password: 'director123' },
  // Sales Managers
  { role: 'Sales Manager', email: 'omar@crm.com', password: 'manager123' },
  { role: 'Sales Manager', email: 'mohamed.battat@crm.com', password: 'manager123' },
  // Team Leaders
  { role: 'Team Leader', email: 'ahmed.hesham@crm.com', password: 'teamlead123' },
  { role: 'Team Leader', email: 'shaimaa@crm.com', password: 'teamlead123' },
  { role: 'Team Leader', email: 'gasser@crm.com', password: 'teamlead123' },
  { role: 'Team Leader', email: 'yousef@crm.com', password: 'teamlead123' },
  { role: 'Team Leader', email: 'amr@crm.com', password: 'teamlead123' },
  { role: 'Team Leader', email: 'ali@crm.com', password: 'teamlead123' },
  // Agents
  { role: 'Agent (Ahmed Hesham)', email: 'ziad@crm.com', password: 'agent123' },
  { role: 'Agent (Ahmed Hesham)', email: 'ahmed.elbalshy@crm.com', password: 'agent123' },
  { role: 'Agent (Ahmed Hesham)', email: 'ahmed.elsenary@crm.com', password: 'agent123' },
  { role: 'Agent (Ahmed Hesham)', email: 'nadeen@crm.com', password: 'agent123' },
  { role: 'Agent (Ahmed Hesham)', email: 'amira@crm.com', password: 'agent123' },
  { role: 'Agent (Ahmed Hesham)', email: 'mariam.mohamed@crm.com', password: 'agent123' },
  { role: 'Agent (Ahmed Hesham)', email: 'mariam.roshdy@crm.com', password: 'agent123' },
  { role: 'Agent (Amr Selim)', email: 'rahma@crm.com', password: 'agent123' },
  { role: 'Agent (Amr Selim)', email: 'maha@crm.com', password: 'agent123' },
  { role: 'Agent (Amr Selim)', email: 'norhan@crm.com', password: 'agent123' },
  { role: 'Agent (Amr Selim)', email: 'rawan@crm.com', password: 'agent123' },
];

export function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showDemoAccounts, setShowDemoAccounts] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const success = await login(email, password);
      if (!success) {
        setError('Invalid email or password');
      }
    } catch {
      setError('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const fillCredentials = (cred: typeof DEMO_CREDENTIALS[0]) => {
    setEmail(cred.email);
    setPassword(cred.password);
    setShowDemoAccounts(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0070d6] via-[#0058a8] to-[#004c91] relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-white/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-white/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/3 rounded-full blur-3xl" />
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '50px 50px',
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-md px-4">
        {/* Logo Section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-white rounded-2xl shadow-2xl mb-6 transform hover:scale-105 transition-transform duration-300 overflow-hidden">
            <img src="/logo.png" alt="Mentors Logo" className="w-full h-full object-cover" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2" style={{ fontFamily: 'Exo, sans-serif' }}>
            Mentors
          </h1>
          <p className="text-white/70 text-lg">
            Real Estate CRM System
          </p>
        </div>

        {/* Login Card */}
        <Card className="backdrop-blur-xl bg-white/95 border-0 shadow-2xl">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold text-center text-gray-900">
              Welcome Back
            </CardTitle>
            <CardDescription className="text-center">
              Sign in to access your dashboard
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 h-11"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-10 h-11"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm text-center">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                className="w-full h-11 bg-[#0070d6] hover:bg-[#004c91] text-white font-semibold"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in...
                  </div>
                ) : (
                  'Sign In'
                )}
              </Button>
            </form>

            {/* Demo Accounts */}
            <div className="mt-6 pt-6 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setShowDemoAccounts(!showDemoAccounts)}
                className="flex items-center justify-center gap-2 w-full text-sm text-[#0070d6] hover:text-[#004c91] font-medium"
              >
                <Users className="w-4 h-4" />
                {showDemoAccounts ? 'Hide Demo Accounts' : 'Show Demo Accounts'}
              </button>

              {showDemoAccounts && (
                <div className="mt-4 space-y-2 max-h-64 overflow-y-auto">
                  <p className="text-xs text-gray-500 text-center mb-3">
                    Click any account to auto-fill
                  </p>
                  {DEMO_CREDENTIALS.map((cred) => (
                    <button
                      key={cred.email}
                      type="button"
                      onClick={() => fillCredentials(cred)}
                      className="w-full p-3 text-left rounded-lg border border-gray-200 hover:border-[#0070d6] hover:bg-blue-50 transition-all duration-200"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-900">{cred.role}</span>
                        <span className="text-xs text-gray-500">{cred.email}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <p className="text-center text-white/60 text-sm mt-8">
          © 2024 Mentors. All rights reserved.
        </p>
      </div>
    </div>
  );
}
