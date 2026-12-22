-- Etapa 1: cargo auxiliar e contas de sala. Nao apaga dados. Rode inteiro, uma vez.
BEGIN;
ALTER TABLE public.user_roles DROP CONSTRAINT user_roles_role_check;
ALTER TABLE public.user_roles ADD CONSTRAINT user_roles_role_check CHECK (role IN ('superuser','administrativo','medico','enfermeiro','auxiliar','ti','sala'));
ALTER TABLE public.user_roles ADD COLUMN room_id uuid REFERENCES public.rooms(id) ON DELETE SET NULL;
ALTER TABLE public.user_roles ADD CONSTRAINT user_roles_room_not_admin CHECK (role <> 'sala' OR is_admin = false);
ALTER TABLE public.tickets ADD COLUMN author_label text;
ALTER TABLE public.ticket_events ADD COLUMN author_label text;

CREATE FUNCTION public.is_room_account() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS
$$ SELECT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=auth.uid() AND role='sala') $$;
CREATE FUNCTION public.my_room_id() RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS
$$ SELECT room_id FROM public.user_roles WHERE user_id=auth.uid() AND role='sala' $$;
CREATE FUNCTION public.is_clinic_staff() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS
$$ SELECT public.is_clinic_member() AND NOT public.is_room_account() $$;

-- Nome exibido: conta de sala = "Sala · nome informado"; demais = nome do perfil.
CREATE FUNCTION public.clinic_author(_informed text) RETURNS text LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE _room text;
BEGIN
 IF NOT public.is_room_account() THEN RETURN (SELECT name FROM public.profiles WHERE id=auth.uid()); END IF;
 IF coalesce(trim(_informed),'')='' THEN RAISE EXCEPTION 'Informe quem está usando a sala'; END IF;
 SELECT name INTO _room FROM public.rooms WHERE id=public.my_room_id();
 RETURN coalesce(_room,'Sala sem vínculo') || ' · ' || left(trim(_informed),60);
END $$;

CREATE FUNCTION public.ticket_author() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF auth.uid() IS NOT NULL THEN
  NEW.author_label:=public.clinic_author(NEW.author_label);
  IF TG_TABLE_NAME='tickets' THEN NEW.created_by:=auth.uid(); END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER ticket_author BEFORE INSERT ON public.tickets FOR EACH ROW EXECUTE FUNCTION public.ticket_author();
CREATE TRIGGER ticket_event_author BEFORE INSERT ON public.ticket_events FOR EACH ROW EXECUTE FUNCTION public.ticket_author();

CREATE OR REPLACE FUNCTION public.message_identity() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 NEW.sender_id:=auth.uid();
 NEW.sender_name:=public.clinic_author(NEW.sender_name);
 IF NEW.sender_name IS NULL THEN RAISE EXCEPTION 'Perfil não encontrado'; END IF;
 IF coalesce(trim(NEW.content),'')='' AND NEW.file_url IS NULL THEN RAISE EXCEPTION 'Mensagem vazia'; END IF;
 RETURN NEW;
END $$;

-- Conta de sala so muda status e medico da propria sala.
CREATE FUNCTION public.guard_room_account() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF public.is_room_account() AND (NEW.id,NEW.name,NEW.specialty,NEW.floor,NEW.created_at) IS DISTINCT FROM (OLD.id,OLD.name,OLD.specialty,OLD.floor,OLD.created_at)
 THEN RAISE EXCEPTION 'A conta da sala só altera status e médico'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER guard_room_account BEFORE UPDATE ON public.rooms FOR EACH ROW EXECUTE FUNCTION public.guard_room_account();

DROP FUNCTION public.ticket_transition(uuid,text);
CREATE FUNCTION public.ticket_transition(_id uuid,_action text) RETURNS void LANGUAGE plpgsql SET search_path=public AS $$
DECLARE _status text;
BEGIN
 IF public.is_room_account() THEN RAISE EXCEPTION 'A conta da sala não altera a situação do chamado'; END IF;
 SELECT status INTO _status FROM public.tickets WHERE id=_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Chamado não encontrado'; END IF;
 IF _action='pending' THEN
  IF _status='resolved' THEN RAISE EXCEPTION 'Reabra o chamado antes de marcar pendente'; END IF;
  UPDATE public.tickets SET status='open',is_pending=true WHERE id=_id;
 ELSIF _action='resolve' THEN UPDATE public.tickets SET status='resolved',is_pending=false WHERE id=_id;
 ELSIF _action='reopen' THEN UPDATE public.tickets SET status='open',is_pending=false WHERE id=_id;
 ELSE RAISE EXCEPTION 'Ação inválida';
 END IF;
 INSERT INTO public.ticket_events(ticket_id,content) VALUES(_id,CASE _action WHEN 'pending' THEN 'Chamado marcado como pendente' WHEN 'resolve' THEN 'Chamado concluído' ELSE 'Chamado reaberto' END);
END $$;

DROP POLICY profiles_read ON public.profiles;
CREATE POLICY profiles_read ON public.profiles FOR SELECT TO authenticated USING(public.is_clinic_staff() OR (id=auth.uid() AND public.is_clinic_member()));
DROP POLICY roles_read ON public.user_roles;
CREATE POLICY roles_read ON public.user_roles FOR SELECT TO authenticated USING(public.is_clinic_staff() OR user_id=auth.uid());

DROP POLICY rooms_team ON public.rooms;
CREATE POLICY rooms_read ON public.rooms FOR SELECT TO authenticated USING(public.is_clinic_member());
CREATE POLICY rooms_insert ON public.rooms FOR INSERT TO authenticated WITH CHECK(public.is_clinic_staff());
CREATE POLICY rooms_update ON public.rooms FOR UPDATE TO authenticated USING(public.is_clinic_staff() OR id=public.my_room_id()) WITH CHECK(public.is_clinic_staff() OR id=public.my_room_id());
CREATE POLICY rooms_delete ON public.rooms FOR DELETE TO authenticated USING(public.is_clinic_staff());

DROP POLICY doctors_team ON public.doctors;
CREATE POLICY doctors_read ON public.doctors FOR SELECT TO authenticated USING(public.is_clinic_member());
CREATE POLICY doctors_staff ON public.doctors FOR ALL TO authenticated USING(public.is_clinic_staff()) WITH CHECK(public.is_clinic_staff());

DROP POLICY tickets_team ON public.tickets;
CREATE POLICY tickets_read ON public.tickets FOR SELECT TO authenticated USING(public.is_clinic_member());
CREATE POLICY tickets_insert ON public.tickets FOR INSERT TO authenticated WITH CHECK(public.is_clinic_staff() OR (room_id=public.my_room_id() AND status='open' AND is_pending=false));
CREATE POLICY tickets_update ON public.tickets FOR UPDATE TO authenticated USING(public.is_clinic_staff()) WITH CHECK(public.is_clinic_staff());
CREATE POLICY tickets_delete ON public.tickets FOR DELETE TO authenticated USING(public.is_clinic_staff());

DROP POLICY events_write ON public.ticket_events;
CREATE POLICY events_write ON public.ticket_events FOR INSERT TO authenticated WITH CHECK(author_id=auth.uid() AND (public.is_clinic_staff() OR EXISTS(SELECT 1 FROM public.tickets t WHERE t.id=ticket_id AND t.room_id=public.my_room_id())));

REVOKE EXECUTE ON FUNCTION public.is_room_account(),public.my_room_id(),public.is_clinic_staff(),public.clinic_author(text),public.ticket_transition(uuid,text),public.ticket_author(),public.guard_room_account() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_room_account(),public.my_room_id(),public.is_clinic_staff(),public.ticket_transition(uuid,text) TO authenticated;
COMMIT;
