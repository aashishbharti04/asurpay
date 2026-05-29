/** Shared API types (mirrors the backend Pydantic schemas). */

export type TransactionType =
  | 'deposit'
  | 'withdrawal'
  | 'transfer_in'
  | 'transfer_out';

export interface Account {
  account_number: string;
  name: string;
  balance: number;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  account: Account;
}

export interface Transaction {
  id: number;
  type: TransactionType;
  amount: number;
  balance_after: number;
  counterparty_account: string | null;
  description: string | null;
  created_at: string;
}

export interface DashboardSummary {
  account: Account;
  total_deposited: number;
  total_withdrawn: number;
  transaction_count: number;
  recent_transactions: Transaction[];
}

export interface PublicConfig {
  app_name: string;
  currency_symbol: string;
  currency_code: string;
  minimum_balance: number;
  initial_min_deposit: number;
  account_number_min_length: number;
  account_number_max_length: number;
  pin_min_length: number;
  pin_max_length: number;
}
