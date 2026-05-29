import { ArrowLeftRight, CreditCard, Wallet } from 'lucide-react';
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
import { useTransfer } from '@/hooks/useBanking';
import { ApiError } from '@/lib/api';
import { formatCurrency } from '@/lib/format';
import { useAuthStore } from '@/store/auth';

export function Transfer() {
  const navigate = useNavigate();
  const account = useAuthStore((s) => s.account);
  const { data: config } = useConfig();
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const transfer = useTransfer();

  const numeric = Number(amount);
  const minBalance = config?.minimum_balance ?? 1000;
  const available = Math.max((account?.balance ?? 0) - minBalance, 0);
  const isSelf = recipient === account?.account_number;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    transfer.mutate(
      { to: recipient, amount: numeric },
      {
        onSuccess: (txn) => {
          toast.success(
            `Sent ${formatCurrency(txn.amount)} to ${recipient}`,
          );
          navigate('/dashboard');
        },
        onError: (error) =>
          toast.error(
            error instanceof ApiError ? error.message : 'Transfer failed.',
          ),
      },
    );
  };

  return (
    <div className="container max-w-lg py-8">
      <Seo title="Transfer" noIndex />
      <PageHeader
        title="Transfer money"
        subtitle="Send money to another AsurPay account."
      />

      <Card>
        <CardContent className="space-y-5">
          <p className="text-sm text-muted-foreground">
            Available to send:{' '}
            <span className="font-semibold text-foreground">
              {formatCurrency(available)}
            </span>
          </p>
          <form className="space-y-5" onSubmit={handleSubmit}>
            <Input
              label="Recipient account number"
              inputMode="numeric"
              autoFocus
              placeholder="e.g. 2024"
              leftIcon={<CreditCard className="h-4 w-4" />}
              value={recipient}
              onChange={(e) => setRecipient(e.target.value.replace(/\D/g, ''))}
              error={isSelf ? 'You cannot transfer to your own account.' : undefined}
              required
            />
            <Input
              label="Amount"
              inputMode="numeric"
              placeholder="0"
              leftIcon={<Wallet className="h-4 w-4" />}
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))}
              error={
                numeric > available
                  ? `Maximum transfer is ${formatCurrency(available)}.`
                  : undefined
              }
              required
            />
            <QuickAmounts onSelect={(a) => setAmount(String(a))} selected={numeric} />
            <Button
              type="submit"
              size="lg"
              fullWidth
              isLoading={transfer.isPending}
              leftIcon={<ArrowLeftRight className="h-4 w-4" />}
              disabled={!recipient || !numeric || isSelf || numeric > available}
            >
              Send {numeric ? formatCurrency(numeric) : 'money'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
