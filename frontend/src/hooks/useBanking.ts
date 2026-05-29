/** React Query hooks for banking data and money-movement mutations. */

import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/endpoints';
import { useAuthStore } from '@/store/auth';
import type { Transaction } from '@/types';

export const queryKeys = {
  summary: ['summary'] as const,
  history: ['history'] as const,
};

export function useSummary() {
  return useQuery({
    queryKey: queryKeys.summary,
    queryFn: api.summary,
    staleTime: 10_000,
  });
}

export function useHistory(limit = 50) {
  return useQuery({
    queryKey: [...queryKeys.history, limit],
    queryFn: () => api.history(limit),
    staleTime: 10_000,
  });
}

/** Shared success handler: refresh balances/history and sync the auth store. */
function useRefreshAfterTxn() {
  const queryClient = useQueryClient();
  const setAccount = useAuthStore((s) => s.setAccount);
  const account = useAuthStore((s) => s.account);

  return (txn: Transaction) => {
    if (account) setAccount({ ...account, balance: txn.balance_after });
    queryClient.invalidateQueries({ queryKey: queryKeys.summary });
    queryClient.invalidateQueries({ queryKey: queryKeys.history });
  };
}

export function useDeposit() {
  const onSuccess = useRefreshAfterTxn();
  return useMutation({ mutationFn: api.deposit, onSuccess });
}

export function useWithdraw() {
  const onSuccess = useRefreshAfterTxn();
  return useMutation({ mutationFn: api.withdraw, onSuccess });
}

export function useTransfer() {
  const onSuccess = useRefreshAfterTxn();
  return useMutation({
    mutationFn: ({ to, amount }: { to: string; amount: number }) =>
      api.transfer(to, amount),
    onSuccess,
  });
}

export function useChangeAccountNumber() {
  const queryClient = useQueryClient();
  const setAccount = useAuthStore((s) => s.setAccount);
  return useMutation({
    mutationFn: api.changeAccountNumber,
    onSuccess: (account) => {
      setAccount(account);
      queryClient.invalidateQueries({ queryKey: queryKeys.summary });
      queryClient.invalidateQueries({ queryKey: queryKeys.history });
    },
  });
}
