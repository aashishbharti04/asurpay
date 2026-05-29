import { CreditCard, LogOut, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

import { PageHeader } from '@/components/PageHeader';
import { Seo } from '@/components/Seo';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useChangeAccountNumber } from '@/hooks/useBanking';
import { ApiError } from '@/lib/api';
import { formatDate } from '@/lib/format';
import { useAuthStore } from '@/store/auth';

export function Settings() {
  const navigate = useNavigate();
  const account = useAuthStore((s) => s.account);
  const logout = useAuthStore((s) => s.logout);
  const changeNumber = useChangeAccountNumber();
  const [newNumber, setNewNumber] = useState('');

  const handleChangeNumber = (e: React.FormEvent) => {
    e.preventDefault();
    changeNumber.mutate(newNumber, {
      onSuccess: (acct) => {
        toast.success(`Account number changed to ${acct.account_number}`);
        setNewNumber('');
      },
      onError: (error) =>
        toast.error(error instanceof ApiError ? error.message : 'Update failed.'),
    });
  };

  return (
    <div className="container max-w-2xl space-y-6 py-8">
      <Seo title="Settings" noIndex />
      <PageHeader title="Settings" subtitle="Manage your account." />

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">Account holder</p>
            <p className="font-medium">{account?.name}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Account number</p>
            <p className="font-medium tabular-nums">{account?.account_number}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Member since</p>
            <p className="font-medium">
              {account ? formatDate(account.created_at) : '—'}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Change account number</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            className="flex flex-col gap-4 sm:flex-row sm:items-end"
            onSubmit={handleChangeNumber}
          >
            <div className="flex-1">
              <Input
                label="New account number"
                inputMode="numeric"
                placeholder="4–6 digits"
                leftIcon={<CreditCard className="h-4 w-4" />}
                value={newNumber}
                onChange={(e) => setNewNumber(e.target.value.replace(/\D/g, ''))}
                required
              />
            </div>
            <Button
              type="submit"
              isLoading={changeNumber.isPending}
              disabled={!newNumber}
            >
              Update
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-success" />
            Security
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <p className="text-sm text-muted-foreground">
            Signed in on this device. End your session at any time.
          </p>
          <Button
            variant="danger"
            leftIcon={<LogOut className="h-4 w-4" />}
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            Logout
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
