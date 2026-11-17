import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import { ClinicStore } from '@/components/clinic-store';
import { ClinicShell } from '@/components/clinic-shell';
import { clinicQuery } from '@/lib/clinic-queries';
export const Route = createFileRoute('/_authenticated')({
  ssr: false,
  beforeLoad: async () => { const { data } = await supabase.auth.getUser(); if (!data.user) throw redirect({ to: '/auth' }); return { userId: data.user.id }; },
  loader: async ({ context }) => { await context.queryClient.ensureQueryData(clinicQuery(context.userId)); },
  component: () => { const { userId } = Route.useRouteContext(); return <ClinicStore userId={userId}><ClinicShell><Outlet/></ClinicShell></ClinicStore>; },
});
