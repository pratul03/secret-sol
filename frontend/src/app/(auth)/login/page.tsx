'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Building2, Lock, Mail, Building, Loader2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useLogin } from '@/queries/auth.queries';
import { toast } from 'sonner';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState('admin@bizcore.io');
  const [password, setPassword] = React.useState('Password@123');
  const [companySlug, setCompanySlug] = React.useState('acme-corp');

  const loginMutation = useLogin();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter email and password');
      return;
    }

    try {
      await loginMutation.mutateAsync({
        email,
        password,
        companySlug: companySlug || undefined,
      });
      toast.success('Signed in successfully');
      router.push('/dashboard');
    } catch (err: unknown) {
      const errorMsg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Invalid email or password. Please try again.';
      toast.error(errorMsg);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-muted/30">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Banner */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="h-12 w-12 rounded-xl bg-primary flex items-center justify-center text-primary-foreground shadow-md">
            <Building2 className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            BizCore ERP
          </h1>
          <p className="text-xs text-muted-foreground">
            Flagship Enterprise Resource, CRM & HRMS Platform
          </p>
        </div>

        {/* Login Card */}
        <Card className="border border-border shadow-sm bg-card">
          <CardHeader className="space-y-1">
            <CardTitle className="text-lg">Sign In</CardTitle>
            <CardDescription className="text-xs">
              Enter your credentials to access your organization workspace
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              {/* Company Slug */}
              <div className="space-y-1.5">
                <Label htmlFor="companySlug" className="text-xs font-semibold">
                  Company Workspace Slug
                </Label>
                <div className="relative">
                  <Building className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="companySlug"
                    type="text"
                    value={companySlug}
                    onChange={(e) => setCompanySlug(e.target.value)}
                    placeholder="e.g. acme-corp"
                    className="pl-9 h-9 text-sm"
                  />
                </div>
              </div>

              {/* Email Address */}
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs font-semibold">
                  Email Address
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    required
                    className="pl-9 h-9 text-sm"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-xs font-semibold">
                    Password
                  </Label>
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      toast.info('Password reset is managed by company administrator.');
                    }}
                    className="text-[11px] text-primary hover:underline"
                  >
                    Forgot password?
                  </a>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pl-9 h-9 text-sm"
                  />
                </div>
              </div>

              {/* Quick fill demo button */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setEmail('admin@bizcore.io');
                    setPassword('Password@123');
                    setCompanySlug('acme-corp');
                    toast.success('Loaded seeded admin credentials');
                  }}
                  className="text-[11px] text-muted-foreground hover:text-foreground underline"
                >
                  Fill Seeded Demo Admin Credentials
                </button>
              </div>
            </CardContent>

            <CardFooter className="pt-2">
              <Button
                type="submit"
                className="w-full gap-2 h-10 font-semibold"
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <span>Enter Workspace</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </CardFooter>
          </form>
        </Card>

        {/* Security Notice */}
        <p className="text-center text-[11px] text-muted-foreground">
          Protected by enterprise-grade TLS encryption and multi-tenant domain isolation.
        </p>
      </div>
    </div>
  );
}
