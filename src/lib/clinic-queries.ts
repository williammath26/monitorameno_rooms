import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';
export const clinicTables = ['rooms', 'doctors', 'profiles', 'user_roles', 'tickets', 'ticket_events', 'chat_channels', 'chat_messages'] as const;
export const clinicQuery = (userId: string) => queryOptions({
  queryKey: ['clinic', userId],
  queryFn: async () => {
    const [rooms, doctors, profiles, user_roles, tickets, ticket_events, chat_channels, chat_messages] = await Promise.all(clinicTables.map(table => supabase.from(table).select('*')));
    for (const result of [rooms, doctors, profiles, user_roles, tickets, ticket_events, chat_channels, chat_messages]) if (result.error) throw result.error;
    return {
      rooms: (rooms.data ?? []) as Tables<'rooms'>[], doctors: (doctors.data ?? []) as Tables<'doctors'>[], profiles: (profiles.data ?? []) as Tables<'profiles'>[],
      user_roles: (user_roles.data ?? []) as Tables<'user_roles'>[], tickets: (tickets.data ?? []) as Tables<'tickets'>[], ticket_events: (ticket_events.data ?? []) as Tables<'ticket_events'>[],
      chat_channels: (chat_channels.data ?? []) as Tables<'chat_channels'>[], chat_messages: (chat_messages.data ?? []) as Tables<'chat_messages'>[],
    };
  },
});