/* eslint-disable react-refresh/only-export-components */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createContext, useContext, type PropsWithChildren } from 'react';
import type { SessionContext } from '@/shared/contracts.js';
import { apiRequest, ApiRequestError } from './api.js';

type SessionState = {
  session: SessionContext | null;
  isLoading: boolean;
  setSession: (session: SessionContext | null) => void;
};

const SessionContextValue = createContext<SessionState | null>(null);

export function SessionProvider({ children }: PropsWithChildren) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ['session'],
    queryFn: () => apiRequest<SessionContext>('/api/v1/auth/me'),
    retry: (count, error) =>
      !(error instanceof ApiRequestError && error.status === 401) && count < 1,
    staleTime: 60_000,
  });
  return (
    <SessionContextValue.Provider
      value={{
        session: query.data ?? null,
        isLoading: query.isLoading,
        setSession: (session) => queryClient.setQueryData(['session'], session),
      }}
    >
      {children}
    </SessionContextValue.Provider>
  );
}

export function useSession(): SessionState {
  const value = useContext(SessionContextValue);
  if (!value) throw new Error('useSession must be used inside SessionProvider');
  return value;
}
