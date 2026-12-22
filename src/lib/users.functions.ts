import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
const input = z.object({ action: z.enum(['save','delete']), id: z.string().uuid().optional(), name: z.string().trim().min(1).optional(), email: z.string().email().optional(), password: z.string().min(8).optional(), role: z.enum(['superuser','administrativo','medico','enfermeiro','auxiliar','ti','sala']).optional(), room_id: z.string().uuid().optional(), is_admin: z.boolean().optional() });
export const manageUser = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator((value: z.input<typeof input>) => input.parse(value)).handler(async ({ data, context }) => {
  const { data: allowed, error: roleError } = await context.supabase.rpc('is_clinic_admin');
  if (roleError || !allowed) throw new Error('Somente administradores podem gerenciar usuários.');
  if (data.id === context.userId && (data.action === 'delete' || !data.is_admin)) throw new Error('Você não pode excluir ou remover seu próprio acesso de administrador.');
  if (data.action === 'save' && data.role === 'sala' && (!data.room_id || data.is_admin)) throw new Error('A conta de sala precisa de uma sala e não pode ser administradora.');
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  if (data.action === 'delete') { if (!data.id) throw new Error('Usuário obrigatório'); const result = await supabaseAdmin.auth.admin.deleteUser(data.id); if (result.error) throw result.error; return { ok: true }; }
  if (!data.name || !data.email || !data.role) throw new Error('Preencha nome, e-mail e cargo.');
  if (!data.id && !data.password) throw new Error('Informe uma senha inicial de pelo menos 8 caracteres.');
  const result = data.id ? await supabaseAdmin.auth.admin.updateUserById(data.id, { email: data.email, ...(data.password ? { password: data.password } : {}), user_metadata: { name: data.name } }) : await supabaseAdmin.auth.admin.createUser({ email: data.email, ...(data.password ? { password: data.password } : {}), email_confirm: true, user_metadata: { name: data.name } });
  if (result.error || !result.data.user) throw result.error ?? new Error('Não foi possível salvar o usuário.');
  const id = result.data.user.id;
  const profile = await supabaseAdmin.from('profiles').upsert({ id, name: data.name, email: data.email });
  if (profile.error) throw profile.error;
  const role = await supabaseAdmin.from('user_roles').upsert({ user_id: id, role: data.role, is_admin: data.is_admin ?? false, room_id: data.role === 'sala' ? data.room_id ?? null : null });
  if (role.error) throw role.error;
  return { ok: true };
});