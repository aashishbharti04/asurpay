import { cn } from '@/lib/cn';
import { formatCurrency } from '@/lib/format';

const PRESETS = [500, 1000, 2000, 5000];

export function QuickAmounts({
  onSelect,
  selected,
}: {
  onSelect: (amount: number) => void;
  selected?: number;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {PRESETS.map((amount) => (
        <button
          key={amount}
          type="button"
          onClick={() => onSelect(amount)}
          className={cn(
            'rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors',
            selected === amount
              ? 'border-primary bg-primary/10 text-primary'
              : 'border-border text-muted-foreground hover:bg-muted',
          )}
        >
          {formatCurrency(amount)}
        </button>
      ))}
    </div>
  );
}
