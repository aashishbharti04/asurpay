import {
  ArrowDownLeft,
  ArrowUpRight,
  PiggyBank,
  Wallet,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/cn';
import { formatCurrency, formatRelativeTime } from '@/lib/format';
import type { Transaction, TransactionType } from '@/types';

const META: Record<
  TransactionType,
  { label: string; icon: LucideIcon; positive: boolean }
> = {
  deposit: { label: 'Deposit', icon: PiggyBank, positive: true },
  withdrawal: { label: 'Withdrawal', icon: Wallet, positive: false },
  transfer_in: { label: 'Received', icon: ArrowDownLeft, positive: true },
  transfer_out: { label: 'Sent', icon: ArrowUpRight, positive: false },
};

function TransactionRow({ txn }: { txn: Transaction }) {
  const meta = META[txn.type];
  const Icon = meta.icon;
  return (
    <li className="flex items-center gap-3 py-3">
      <span
        className={cn(
          'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
          meta.positive
            ? 'bg-success/10 text-success'
            : 'bg-muted text-muted-foreground',
        )}
      >
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">
          {meta.label}
          {txn.counterparty_account && (
            <span className="text-muted-foreground">
              {' '}
              · {txn.counterparty_account}
            </span>
          )}
        </p>
        <p className="text-xs text-muted-foreground">
          {formatRelativeTime(txn.created_at)}
        </p>
      </div>
      <div className="text-right">
        <p
          className={cn(
            'text-sm font-semibold tabular-nums',
            meta.positive ? 'text-success' : 'text-foreground',
          )}
        >
          {meta.positive ? '+' : '-'}
          {formatCurrency(txn.amount)}
        </p>
        <p className="text-xs text-muted-foreground tabular-nums">
          {formatCurrency(txn.balance_after)}
        </p>
      </div>
    </li>
  );
}

export function TransactionListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <ul className="divide-y divide-border">
      {Array.from({ length: rows }).map((_, i) => (
        <li key={i} className="flex items-center gap-3 py-3">
          <Skeleton className="h-10 w-10 rounded-xl" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-32" />
            <Skeleton className="h-3 w-20" />
          </div>
          <Skeleton className="h-4 w-16" />
        </li>
      ))}
    </ul>
  );
}

export function TransactionList({ transactions }: { transactions: Transaction[] }) {
  return (
    <ul className="divide-y divide-border">
      {transactions.map((txn) => (
        <TransactionRow key={txn.id} txn={txn} />
      ))}
    </ul>
  );
}
