import { useMutation } from '@tanstack/react-query';
import { CreditCard, KeyRound, LogIn } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, Navigate, useNavigate } from 'react-router-dom';

import { AuthShell } from '@/components/auth/AuthShell';
import { Seo } from '@/components/Seo';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ApiError } from '@/lib/api';
import { api } from '@/lib/endpoints';
import { useAuthStore } from '@/store/auth';

export function Login() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const [accountNumber, setAccountNumber] = useState('');
  const [pin, setPin] = useState('');

  const mutation = useMutation({
    mutationFn: () => api.login({ account_number: accountNumber, pin }),
    onSuccess: (data) => {
      setAuth(data.access_token, data.account);
      toast.success(`Welcome back, ${data.account.name.split(' ')[0]}!`);
      navigate('/dashboard');
    },
    onError: (error) => {
      toast.error(error instanceof ApiError ? error.message : 'Login failed.');
    },
  });

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  return (
    <>
      <Seo title="Sign in" />
      <AuthShell
        title="Welcome back"
        subtitle="Sign in to access your account."
        footer={
          <>
            New to AsurPay?{' '}
            <Link to="/register" className="font-semibold text-primary hover:underline">
              Create an account
            </Link>
          </>
        }
      >
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            mutation.mutate();
          }}
        >
          <Input
            label="Account number"
            inputMode="numeric"
            autoComplete="username"
            placeholder="1012"
            leftIcon={<CreditCard className="h-4 w-4" />}
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ''))}
            required
          />
          <Input
            label="PIN"
            type="password"
            inputMode="numeric"
            autoComplete="current-password"
            placeholder="••••"
            leftIcon={<KeyRound className="h-4 w-4" />}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
            required
          />
          <Button
            type="submit"
            fullWidth
            size="lg"
            isLoading={mutation.isPending}
            leftIcon={<LogIn className="h-4 w-4" />}
          >
            Sign in
          </Button>
        </form>

        <div className="mt-4 rounded-xl border border-dashed border-border bg-muted/40 p-3 text-center text-sm text-muted-foreground">
          Demo account — <span className="font-semibold text-foreground">1012</span>{' '}
          / PIN <span className="font-semibold text-foreground">4321</span>
        </div>
      </AuthShell>
    </>
  );
}
