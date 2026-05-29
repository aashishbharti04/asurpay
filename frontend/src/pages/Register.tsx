import { useMutation } from '@tanstack/react-query';
import { CreditCard, KeyRound, User, Wallet } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, Navigate, useNavigate } from 'react-router-dom';

import { AuthShell } from '@/components/auth/AuthShell';
import { Seo } from '@/components/Seo';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ApiError } from '@/lib/api';
import { api } from '@/lib/endpoints';
import { formatCurrency } from '@/lib/format';
import { useConfig } from '@/hooks/useConfig';
import { useAuthStore } from '@/store/auth';

export function Register() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { data: config } = useConfig();

  const [form, setForm] = useState({
    name: '',
    account_number: '',
    pin: '',
    initial_deposit: '',
  });

  const minDeposit = config?.initial_min_deposit ?? 1000;

  const mutation = useMutation({
    mutationFn: () =>
      api.register({
        name: form.name,
        account_number: form.account_number,
        pin: form.pin,
        initial_deposit: Number(form.initial_deposit),
      }),
    onSuccess: (data) => {
      setAuth(data.access_token, data.account);
      toast.success('Account created — welcome to AsurPay!');
      navigate('/dashboard');
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiError ? error.message : 'Could not create account.',
      );
    },
  });

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const update = (key: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <>
      <Seo title="Create account" />
      <AuthShell
        title="Create your account"
        subtitle="Open an AsurPay account in seconds."
        footer={
          <>
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-primary hover:underline">
              Sign in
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
            label="Full name"
            autoComplete="name"
            placeholder="Aashish Bharti"
            leftIcon={<User className="h-4 w-4" />}
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
            required
          />
          <Input
            label="Account number"
            inputMode="numeric"
            placeholder="Choose a 4–6 digit number"
            leftIcon={<CreditCard className="h-4 w-4" />}
            value={form.account_number}
            onChange={(e) => update('account_number', e.target.value.replace(/\D/g, ''))}
            required
          />
          <Input
            label="PIN"
            type="password"
            inputMode="numeric"
            autoComplete="new-password"
            placeholder="4–6 digits"
            leftIcon={<KeyRound className="h-4 w-4" />}
            value={form.pin}
            onChange={(e) => update('pin', e.target.value.replace(/\D/g, ''))}
            required
          />
          <Input
            label="Opening deposit"
            inputMode="numeric"
            placeholder={String(minDeposit)}
            hint={`Minimum opening deposit is ${formatCurrency(minDeposit)}.`}
            leftIcon={<Wallet className="h-4 w-4" />}
            value={form.initial_deposit}
            onChange={(e) => update('initial_deposit', e.target.value.replace(/\D/g, ''))}
            required
          />
          <Button type="submit" fullWidth size="lg" isLoading={mutation.isPending}>
            Create account
          </Button>
        </form>
      </AuthShell>
    </>
  );
}
