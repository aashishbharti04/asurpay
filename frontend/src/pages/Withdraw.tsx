import { Wallet } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

import { PageHeader } from '@/components/PageHeader';
import { QuickAmounts } from '@/components/QuickAmounts';
import { Seo } from '@/components/Seo';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useConfig } from '@/hooks/useConfig';
import { useWithdraw } from '@/hooks/useBanking';
import { ApiError } from '@/lib/api';
import { formatCurrency } from '@/lib/format';
import { useAuthStore } from '@/store/auth';

export function Withdraw() {
  const navigate = useNavigate();
  const account = useAuthStore((s) => s.account);
  const { data: config } = useConfig();
  const [amount, setAmount] = useState('');
  const withdraw = useWithdraw();

  const numeric = Number(amount);
  const minBalance = config?.minimum_balance ?? 1000;
  const available = Math.max((account?.balance ?? 0) - minBalance, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    withdraw.mutate(numeric, {
      onSuccess: (txn) => {
        toast.success(`Withdrew ${formatCurrency(txn.amount)}`);
        navigate('/dashboard');
      },
      onError: (error) =>
        toast.error(error instanceof ApiError ? error.message : 'Withdrawal failed.'),
    });
  };

  return (
    <div className="container max-w-lg py-8">
      <Seo title="Withdraw" noIndex />
      <PageHeader title="Withdraw money" subtitle="Take cash out of your account." />

      <Card>
        <CardContent className="space-y-5">
          <p className="text-sm text-muted-foreground">
            Available to withdraw:{' '}
            <span className="font-semibold text-foreground">
              {formatCurrency(available)}
            </span>{' '}
            <span className="text-xs">
              (keeps {formatCurrency(minBalance)} minimum balance)
            </span>
          </p>
          <form className="space-y-5" onSubmit={handleSubmit}>
            <Input
              label="Amount"
              inputMode="numeric"
              autoFocus
              placeholder="0"
              leftIcon={<Wallet className="h-4 w-4" />}
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))}
              error={
                numeric > available
                  ? `Maximum withdrawal is ${formatCurrency(available)}.`
                  : undefined
              }
              required
            />
            <QuickAmounts onSelect={(a) => setAmount(String(a))} selected={numeric} />
            <Button
              type="submit"
              size="lg"
              fullWidth
              isLoading={withdraw.isPending}
              disabled={!numeric || numeric > available}
            >
              Withdraw {numeric ? formatCurrency(numeric) : ''}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
