REVOKE EXECUTE ON FUNCTION public.is_clinic_admin(), public.is_clinic_member(), public.ticket_transition(uuid,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_clinic_admin(), public.is_clinic_member(), public.ticket_transition(uuid,text) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.create_clinic_profile(), public.message_identity(), public.record_ticket_status(), public.normalize_room() FROM PUBLIC, anon, authenticated;
DROP POLICY channels_admin ON public.chat_channels;
CREATE POLICY channels_insert_admin ON public.chat_channels FOR INSERT TO authenticated WITH CHECK (public.is_clinic_admin());
CREATE POLICY channels_update_admin ON public.chat_channels FOR UPDATE TO authenticated USING (public.is_clinic_admin()) WITH CHECK (public.is_clinic_admin());
CREATE POLICY channels_delete_admin ON public.chat_channels FOR DELETE TO authenticated USING (public.is_clinic_admin());
CREATE FUNCTION public.update_clinic_profile(_name text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT public.is_clinic_member() THEN RAISE EXCEPTION 'Acesso não autorizado'; END IF;
 IF _name IS NULL OR length(trim(_name)) < 1 OR length(trim(_name)) > 100 THEN RAISE EXCEPTION 'Informe um nome de até 100 caracteres'; END IF;
 UPDATE public.profiles SET name=trim(_name) WHERE id=auth.uid();
 IF NOT FOUND THEN RAISE EXCEPTION 'Perfil não encontrado'; END IF;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.update_clinic_profile(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.update_clinic_profile(text) TO authenticated;