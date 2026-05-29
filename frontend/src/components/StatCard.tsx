import type { LucideIcon } from 'lucide-react';

import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/cn';

interface StatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  tone?: 'primary' | 'success' | 'danger';
  isLoading?: boolean;
}

const tones = {
  primary: 'bg-primary/10 text-primary',
  success: 'bg-success/10 text-success',
  danger: 'bg-danger/10 text-danger',
};

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = 'primary',
  isLoading,
}: StatCardProps) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted-foreground">
          {label}
        </span>
        <span
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-xl',
            tones[tone],
          )}
        >
          <Icon className="h-5 w-5" />
        </span>
      </div>
      {isLoading ? (
        <Skeleton className="mt-3 h-8 w-28" />
      ) : (
        <p className="mt-3 text-2xl font-bold tabular-nums tracking-tight">
          {value}
        </p>
      )}
    </Card>
  );
}
