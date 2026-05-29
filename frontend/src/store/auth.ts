/** Authentication state (token + current account), persisted to localStorage. */

import { create } from 'zustand';

import { TOKEN_STORAGE_KEY } from '@/lib/api';
import type { Account } from '@/types';

const ACCOUNT_STORAGE_KEY = 'asurpay-account';

function readAccount(): Account | null {
  try {
    const raw = localStorage.getItem(ACCOUNT_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Account) : null;
  } catch {
    return null;
  }
}

function readToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

interface AuthState {
  token: string | null;
  account: Account | null;
  isAuthenticated: boolean;
  setAuth: (token: string, account: Account) => void;
  setAccount: (account: Account) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: readToken(),
  account: readAccount(),
  isAuthenticated: Boolean(readToken()),

  setAuth: (token, account) => {
    try {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
      localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(account));
    } catch {
      /* storage may be unavailable (private mode) — keep in-memory state */
    }
    set({ token, account, isAuthenticated: true });
  },

  setAccount: (account) => {
    try {
      localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(account));
    } catch {
      /* ignore */
    }
    set({ account });
  },

  logout: () => {
    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(ACCOUNT_STORAGE_KEY);
    } catch {
      /* ignore */
    }
    set({ token: null, account: null, isAuthenticated: false });
  },
}));
