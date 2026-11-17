import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { clinicQuery, clinicTables } from '@/lib/clinic-queries';
import { canManageUsers } from '@/lib/clinic-rules';
import { toast } from 'sonner';
type ClinicData = Awaited<ReturnType<NonNullable<ReturnType<typeof clinicQuery>['queryFn']>>>;
type Store = { data: ClinicData; userId: string; isAdmin: boolean; name: string; save: (operation: () => PromiseLike<{ error: { message: string } | null }>) => Promise<boolean> };
const Context = createContext<Store | null>(null);
export function ClinicStore({ userId, children }: { userId: string; children: ReactNode }) {
  const { data } = useSuspenseQuery(clinicQuery(userId)); const queryClient = useQueryClient();
  useEffect(() => {
    const channel = supabase.channel(`clinic-${userId}-${crypto.randomUUID()}`);
    for (const table of clinicTables) channel.on('postgres_changes', { event: '*', schema: 'public', table }, () => { void queryClient.invalidateQueries({ queryKey: ['clinic', userId] }); });
    channel.subscribe();
    const timer = window.setInterval(() => { void queryClient.invalidateQueries({ queryKey: ['clinic', userId] }); }, 15000);
    return () => { window.clearInterval(timer); void supabase.removeChannel(channel); };
  }, [userId, queryClient]);
  return <Context.Provider value={{ data, userId, isAdmin: canManageUsers(data.user_roles.find(r => r.user_id === userId)), name: data.profiles.find(p => p.id === userId)?.name ?? 'Funcionário', save: async operation => {
    try { const result = await operation(); if (result.error) throw result.error; await queryClient.invalidateQueries({ queryKey: ['clinic', userId] }); toast.success('Alteração salva'); return true; } catch (error) { toast.error(error instanceof Error ? error.message : (error as { message?: string }).message ?? 'Não foi possível salvar'); return false; }
  } }}>{children}</Context.Provider>;
}
export function useClinic() { const value = useContext(Context); if (!value) throw new Error('Acesso à clínica indisponível'); return value; }