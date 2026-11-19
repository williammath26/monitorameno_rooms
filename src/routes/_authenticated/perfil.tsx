import { createFileRoute } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { Save, LockKeyhole, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useClinic } from '@/components/clinic-store';
import { supabase } from '@/integrations/supabase/client';
import { updateProfileName } from '@/lib/profile.functions';
import { profileNameSchema, profilePasswordSchema } from '@/lib/profile-settings';
import { roles, type Role } from '@/lib/clinic-rules';
import { toast } from 'sonner';

export const Route = createFileRoute('/_authenticated/perfil')({
  head: () => ({ meta: [
    { title: 'Meu perfil | Conecta Salas' },
    { name: 'description', content: 'Dados pessoais e senha de acesso à clínica.' },
    { property: 'og:title', content: 'Meu perfil | Conecta Salas' },
    { property: 'og:description', content: 'Configurações da conta Conecta Salas.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: Profile,
});

function Profile() {
  const { data, userId, name, isAdmin, save } = useClinic();
  const updateName = useServerFn(updateProfileName);
  const profile = data.profiles.find(value => value.id === userId);
  const role = data.user_roles.find(value => value.user_id === userId);
  const [draftName, setDraftName] = useState(name);
  const [password, setPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [nameError, setNameError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  return <>
    <div className="page-heading"><div><p className="eyebrow">MINHA CONTA</p><h1>Meu perfil</h1></div><UserRound className="text-primary" /></div>
    <div className="grid max-w-3xl gap-10">
      <section className="border-b border-border pb-8">
        <h2 className="mb-6 text-lg font-semibold">Dados pessoais</h2>
        <form className="form-stack max-w-md" onSubmit={async event => {
          event.preventDefault();
          const result = profileNameSchema.safeParse(draftName);
          if (!result.success) { setNameError(result.error.issues[0]?.message ?? 'Nome inválido.'); return; }
          setNameError(''); setSavingName(true);
          try { await save(async () => { await updateName({ data: result.data }); return { error: null }; }); }
          finally { setSavingName(false); }
        }}>
          <label>Nome completo<Input required maxLength={100} autoComplete="name" value={draftName} onChange={event => setDraftName(event.target.value)} /></label>
          <label>E-mail<Input type="email" value={profile?.email ?? ''} readOnly autoComplete="email" /></label>
          <dl className="grid grid-cols-2 gap-4 text-sm"><div><dt className="text-muted-foreground">Cargo</dt><dd className="mt-1 font-medium">{roles[role?.role as Role] ?? 'Sem cargo'}</dd></div><div><dt className="text-muted-foreground">Administrador</dt><dd className="mt-1 font-medium">{isAdmin ? 'Sim' : 'Não'}</dd></div></dl>
          {nameError && <p role="alert" className="text-destructive">{nameError}</p>}
          <Button className="self-start" disabled={savingName}><Save />{savingName ? 'Salvando...' : 'Salvar perfil'}</Button>
        </form>
      </section>
      <section>
        <h2 className="mb-6 text-lg font-semibold">Alterar senha</h2>
        <form className="form-stack max-w-md" onSubmit={async event => {
          event.preventDefault();
          const result = profilePasswordSchema.safeParse({ password, confirm });
          if (!result.success) { setPasswordError(result.error.issues[0]?.message ?? 'Senha inválida.'); return; }
          setPasswordError(''); setSavingPassword(true);
          try {
            const { error } = await supabase.auth.updateUser({ password: result.data.password, current_password: currentPassword });
            if (error) { setPasswordError(error.code === 'invalid_credentials' || error.code === 'current_password_invalid' ? 'A senha atual está incorreta.' : error.code === 'same_password' ? 'Escolha uma senha diferente da atual.' : 'Não foi possível alterar a senha. Confira a senha atual e tente novamente.'); return; }
            setCurrentPassword(''); setPassword(''); setConfirm(''); toast.success('Senha alterada');
          } catch { setPasswordError('Não foi possível alterar a senha. Tente novamente.'); }
          finally { setSavingPassword(false); }
        }}>
          <label>Senha atual<Input type="password" required autoComplete="current-password" value={currentPassword} onChange={event => setCurrentPassword(event.target.value)} /></label>
          <label>Nova senha<Input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} /></label>
          <label>Confirmar nova senha<Input type="password" required minLength={8} autoComplete="new-password" value={confirm} onChange={event => setConfirm(event.target.value)} /></label>
          {passwordError && <p role="alert" className="text-destructive">{passwordError}</p>}
          <Button className="self-start" disabled={savingPassword}><LockKeyhole />{savingPassword ? 'Salvando...' : 'Alterar senha'}</Button>
        </form>
      </section>
    </div>
  </>;
}