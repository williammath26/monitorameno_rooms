import { Link, useLocation } from '@tanstack/react-router';
import { useState, type ReactNode } from 'react';
import { LayoutGrid, Stethoscope, UsersRound, MessagesSquare, Ticket, Menu, X, ChevronDown, Hospital, LogIn, UserRound } from 'lucide-react';
import { useClinic } from '@/components/clinic-store';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
const navigation = [
  { to: '/painel', label: 'Visão geral', icon: LayoutGrid },
  { to: '/medicos', label: 'Médicos', icon: Stethoscope },
  { to: '/mensagens', label: 'Mensagens', icon: MessagesSquare },
  { to: '/chamados', label: 'Chamados', icon: Ticket },
  { to: '/usuarios', label: 'Usuários', icon: UsersRound },
  { to: '/perfil', label: 'Meu perfil', icon: UserRound },
] as const;
export function Brand() { return <div className="brand"><span className="brand-mark"><Hospital size={24}/></span><div>conecta<span className="brand-salas">salas</span></div></div>; }
export function ClinicShell({ children }: { children: ReactNode }) {
  const { name, isAdmin } = useClinic(); const { pathname } = useLocation(); const [menu, setMenu] = useState(false);
  if (pathname === '/auth') return <>{children}</>;
  const current = navigation.find(n => n.to === pathname);
  return <div className="app-layout">
    {menu && <div className="mobile-overlay" onClick={() => setMenu(false)}/>}
    <aside className={`sidebar ${menu ? 'is-open' : ''}`}>
      <Link to="/" className="brand-link" onClick={() => setMenu(false)}><Brand/></Link>
      <Button variant="ghost" size="icon" className="mobile-close" aria-label="Fechar menu" onClick={() => setMenu(false)}><X/></Button>
      <div className="clinic-switch"><span className="clinic-icon"><Hospital size={19}/></span><div><strong>Clínica Conecta</strong><small>Unidade principal</small></div></div>
      <p className="nav-caption">PRINCIPAL</p>
      <nav>{navigation.map(item => <Button key={item.to} asChild variant="ghost" className={`nav-item ${pathname === item.to ? 'active' : ''}`}><Link to={item.to} onClick={() => setMenu(false)}><item.icon size={19}/><span>{item.label}</span></Link></Button>)}</nav>
      <div className="sidebar-bottom"><Button variant="ghost" className="nav-item" onClick={()=>void supabase.auth.signOut()}><LogIn size={19}/>Sair da conta</Button><div className="sidebar-footer">Conecta Salas <span>v1.0</span></div></div>
    </aside>
    <div className="workspace"><header className="topbar"><div className="flex items-center gap-3"><Button className="mobile-menu" variant="ghost" size="icon" aria-label="Abrir menu" onClick={() => setMenu(true)}><Menu/></Button><span className="breadcrumb">Principal <span>/</span> <strong>{current?.label ?? 'Visão geral'}</strong></span></div><div className="topbar-right"><span className="demo-pill"><span/>Cloud ativo</span><div className="topbar-divider"/><span className="user-avatar">CS</span><span className="topbar-account">{name}<small>{isAdmin?'Administrador':'Funcionário'}</small></span><ChevronDown size={14} className="text-muted-foreground"/></div></header><main className="main-content">{children}</main><footer className="workspace-footer">© 2026 Conecta Salas<span>Cuidando de cada espaço, conectando pessoas.</span></footer></div>
  </div>;
}