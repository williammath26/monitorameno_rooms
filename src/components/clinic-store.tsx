import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { clinicQuery, clinicTables } from '@/lib/clinic-queries';
import { canManageUsers } from '@/lib/clinic-rules';
import { toast } from 'sonner';
type ClinicData = Awaited<ReturnType<NonNullable<ReturnType<typeof clinicQuery>['queryFn']>>>;
type Store = { data: ClinicData; userId: string; isAdmin: boolean; name: string; isRoom: boolean; hasRole: boolean; roomId: string | null; operator: string; setOperator: (value: string) => void; authorName: string; save: (operation: () => PromiseLike<{ error: { message: string } | null }>) => Promise<boolean> };
const Context = createContext<Store | null>(null);
export function ClinicStore({ userId, children }: { userId: string; children: ReactNode }) {
  const { data } = useSuspenseQuery(clinicQuery(userId)); const queryClient = useQueryClient();
  useEffect(() => {
    const channel = supabase.channel(`clinic-${userId}-${Date.now()}-${Math.random().toString(36).slice(2)}`);
    for (const table of clinicTables) channel.on('postgres_changes', { event: '*', schema: 'public', table }, () => { void queryClient.invalidateQueries({ queryKey: ['clinic', userId] }); });
    channel.subscribe();
    const timer = window.setInterval(() => { void queryClient.invalidateQueries({ queryKey: ['clinic', userId] }); }, 15000);
    return () => { window.clearInterval(timer); void supabase.removeChannel(channel); };
  }, [userId, queryClient]);
  const role = data.user_roles.find(r => r.user_id === userId);
  const isRoom = role?.role === 'sala';
  const profileName = data.profiles.find(p => p.id === userId)?.name ?? 'Funcionário';
  const key = `conecta-operador-${userId}`;
  const [operator, setState] = useState(() => { try { return window.sessionStorage.getItem(key) ?? ''; } catch { return ''; } });
  const setOperator = (value: string) => { setState(value); try { window.sessionStorage.setItem(key, value); } catch { /* sem armazenamento */ } };
  const roomName = data.rooms.find(r => r.id === role?.room_id)?.name ?? 'Sala sem vínculo';
  return <Context.Provider value={{ isRoom, hasRole: !!role, roomId: role?.room_id ?? null, operator, setOperator, authorName: isRoom ? operator : profileName, data, userId, isAdmin: canManageUsers(role), name: isRoom ? `${roomName}${operator ? ` · ${operator}` : ''}` : profileName, save: async operation => {
    try { const result = await operation(); if (result.error) throw result.error; await queryClient.invalidateQueries({ queryKey: ['clinic', userId] }); toast.success('Alteração salva'); return true; } catch (error) { toast.error(error instanceof Error ? error.message : (error as { message?: string }).message ?? 'Não foi possível salvar'); return false; }
  } }}>{children}</Context.Provider>;
}
export function useClinic() { const value = useContext(Context); if (!value) throw new Error('Acesso à clínica indisponível'); return value; }