/** Typed API endpoint functions used by hooks and pages. */

import { apiRequest } from '@/lib/api';
import type {
  Account,
  AuthResponse,
  DashboardSummary,
  PublicConfig,
  Transaction,
} from '@/types';

export const api = {
  getConfig: () => apiRequest<PublicConfig>('/api/config', { auth: false }),

  register: (body: {
    account_number: string;
    name: string;
    pin: string;
    initial_deposit: number;
  }) =>
    apiRequest<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body,
      auth: false,
    }),

  login: (body: { account_number: string; pin: string }) =>
    apiRequest<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body,
      auth: false,
    }),

  me: () => apiRequest<Account>('/api/auth/me'),

  balance: () => apiRequest<Account>('/api/account/balance'),

  summary: () => apiRequest<DashboardSummary>('/api/account/summary'),

  history: (limit = 50, offset = 0) =>
    apiRequest<Transaction[]>(
      `/api/transactions?limit=${limit}&offset=${offset}`,
    ),

  deposit: (amount: number) =>
    apiRequest<Transaction>('/api/transactions/deposit', {
      method: 'POST',
      body: { amount },
    }),

  withdraw: (amount: number) =>
    apiRequest<Transaction>('/api/transactions/withdraw', {
      method: 'POST',
      body: { amount },
    }),

  transfer: (to_account_number: string, amount: number) =>
    apiRequest<Transaction>('/api/transactions/transfer', {
      method: 'POST',
      body: { to_account_number, amount },
    }),

  changeAccountNumber: (new_account_number: string) =>
    apiRequest<Account>('/api/account/number', {
      method: 'PATCH',
      body: { new_account_number },
    }),
};
