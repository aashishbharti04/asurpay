import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  Eye,
  EyeOff,
  PiggyBank,
  Receipt,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import { PageHeader } from '@/components/PageHeader';
import { Seo } from '@/components/Seo';
import { StatCard } from '@/components/StatCard';
import {
  TransactionList,
  TransactionListSkeleton,
} from '@/components/TransactionList';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { useSummary } from '@/hooks/useBanking';
import { formatCurrency } from '@/lib/format';
import { useAuthStore } from '@/store/auth';

const quickActions = [
  { to: '/deposit', label: 'Deposit', icon: PiggyBank },
  { to: '/withdraw', label: 'Withdraw', icon: Wallet },
  { to: '/transfer', label: 'Transfer', icon: ArrowLeftRight },
];

export function Dashboard() {
  const account = useAuthStore((s) => s.account);
  const { data, isLoading, isError, refetch } = useSummary();
  const [showBalance, setShowBalance] = useState(true);

  const firstName = account?.name.split(' ')[0] ?? 'there';
  const balance = data?.account.balance ?? account?.balance ?? 0;

  return (
    <div className="container py-8">
      <Seo title="Dashboard" noIndex />
      <PageHeader title={`Welcome back, ${firstName} 👋`} subtitle="Here's your account at a glance." />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Balance hero */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2"
        >
          <Card className="gradient-mesh relative overflow-hidden p-7">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Available balance</p>
                <div className="mt-2 flex items-center gap-3">
                  <span className="text-4xl font-bold tracking-tight tabular-nums sm:text-5xl">
                    {showBalance ? formatCurrency(balance) : '••••••'}
                  </span>
                  <button
                    onClick={() => setShowBalance((v) => !v)}
                    className="text-muted-foreground transition-colors hover:text-foreground"
                    aria-label={showBalance ? 'Hide balance' : 'Show balance'}
                  >
                    {showBalance ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                <p className="mt-3 text-sm text-muted-foreground">
                  Account <span className="font-semibold text-foreground">{account?.account_number}</span>
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              {quickActions.map(({ to, label, icon: Icon }) => (
                <Link key={to} to={to}>
                  <Button variant="secondary" leftIcon={<Icon className="h-4 w-4" />}>
                    {label}
                  </Button>
                </Link>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <StatCard
            label="Total deposited"
            value={formatCurrency(data?.total_deposited ?? 0)}
            icon={TrendingUp}
            tone="success"
            isLoading={isLoading}
          />
          <StatCard
            label="Total withdrawn"
            value={formatCurrency(data?.total_withdrawn ?? 0)}
            icon={TrendingDown}
            tone="danger"
            isLoading={isLoading}
          />
        </div>
      </div>

      {/* Recent transactions */}
      <Card className="mt-6">
        <CardHeader className="flex items-center justify-between">
          <CardTitle>Recent transactions</CardTitle>
          <Link
            to="/transfer"
            className="text-sm font-medium text-primary hover:underline"
          >
            New transfer
          </Link>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <TransactionListSkeleton />
          ) : isError ? (
            <ErrorState onRetry={() => refetch()} />
          ) : data && data.recent_transactions.length > 0 ? (
            <TransactionList transactions={data.recent_transactions} />
          ) : (
            <EmptyState
              icon={Receipt}
              title="No transactions yet"
              description="Make your first deposit to see your activity here."
              action={
                <Link to="/deposit">
                  <Button>Make a deposit</Button>
                </Link>
              }
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
