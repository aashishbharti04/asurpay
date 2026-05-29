import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';

import { api } from '@/lib/endpoints';
import { setCurrencySymbol } from '@/lib/format';

/** Fetch non-secret server config (currency, limits) and apply the currency. */
export function useConfig() {
  const query = useQuery({
    queryKey: ['config'],
    queryFn: api.getConfig,
    staleTime: Infinity,
  });

  useEffect(() => {
    if (query.data?.currency_symbol) {
      setCurrencySymbol(query.data.currency_symbol);
    }
  }, [query.data?.currency_symbol]);

  return query;
}
