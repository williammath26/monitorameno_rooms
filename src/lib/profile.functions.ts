import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { profileNameSchema } from '@/lib/profile-settings';

export const updateProfileName = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((value: string) => profileNameSchema.parse(value))
  .handler(async ({ data, context }) => {
    const result = await context.supabase.rpc('update_clinic_profile', { _name: data });
    if (result.error) throw new Error(result.error.message);
    return { ok: true };
  });