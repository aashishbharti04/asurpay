import { PiggyBank } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

import { PageHeader } from '@/components/PageHeader';
import { QuickAmounts } from '@/components/QuickAmounts';
import { Seo } from '@/components/Seo';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useDeposit } from '@/hooks/useBanking';
import { ApiError } from '@/lib/api';
import { formatCurrency } from '@/lib/format';
import { useAuthStore } from '@/store/auth';

export function Deposit() {
  const navigate = useNavigate();
  const account = useAuthStore((s) => s.account);
  const [amount, setAmount] = useState('');
  const deposit = useDeposit();

  const numeric = Number(amount);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    deposit.mutate(numeric, {
      onSuccess: (txn) => {
        toast.success(`Deposited ${formatCurrency(txn.amount)}`);
        navigate('/dashboard');
      },
      onError: (error) =>
        toast.error(error instanceof ApiError ? error.message : 'Deposit failed.'),
    });
  };

  return (
    <div className="container max-w-lg py-8">
      <Seo title="Deposit" noIndex />
      <PageHeader title="Deposit money" subtitle="Add funds to your account." />

      <Card>
        <CardContent className="space-y-5">
          <p className="text-sm text-muted-foreground">
            Current balance:{' '}
            <span className="font-semibold text-foreground">
              {formatCurrency(account?.balance ?? 0)}
            </span>
          </p>
          <form className="space-y-5" onSubmit={handleSubmit}>
            <Input
              label="Amount"
              inputMode="numeric"
              autoFocus
              placeholder="0"
              leftIcon={<PiggyBank className="h-4 w-4" />}
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))}
              required
            />
            <QuickAmounts onSelect={(a) => setAmount(String(a))} selected={numeric} />
            <Button
              type="submit"
              size="lg"
              fullWidth
              isLoading={deposit.isPending}
              disabled={!numeric}
            >
              Deposit {numeric ? formatCurrency(numeric) : ''}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
