import { createContext, useContext, useState, type ReactNode } from 'react';
import { initialRooms, updateRoomAssignment, type Room, type RoomStatus, type Role } from '@/lib/clinic-data';
export type Ticket = { id: number; title: string; room: string; category: string; priority: string; status: string };
export type Message = { id: number; channel: string; author: string; text: string; time: string };
export type Employee = { id: number; name: string; email: string; role: Role; permissions: Record<string, boolean> };
type ClinicState = {
  rooms: Room[]; updateRoom: (id: number, status: RoomStatus, doctorId: string | null) => void;
  activity: string[]; tickets: Ticket[]; addTicket: (ticket: Omit<Ticket, 'id' | 'status'>) => void; closeTicket: (id: number) => void;
  messages: Message[]; sendMessage: (channel: string, text: string) => void;
  employees: Employee[]; saveEmployee: (employee: Omit<Employee, 'id'>, id?: number) => void;
};
const ClinicContext = createContext<ClinicState | null>(null);
export function ClinicProvider({ children }: { children: ReactNode }) {
  const [rooms, setRooms] = useState(initialRooms);
  const [activity, setActivity] = useState(['Sala 12 está disponível', 'Sala 05 está disponível', 'Dra. Camila Santos alocada na Sala 04', 'Manutenção solicitada para Sala 06']);
  const [tickets, setTickets] = useState<Ticket[]>([
    { id: 1042, title: 'Ar-condicionado não está resfriando', room: 'Sala 06', category: 'Manutenção', priority: 'Alta', status: 'Aberto' },
    { id: 1041, title: 'Computador sem acesso à rede', room: 'Sala 11', category: 'TI', priority: 'Média', status: 'Em andamento' },
    { id: 1040, title: 'Impressora com falha na impressão', room: 'Sala 03', category: 'TI', priority: 'Baixa', status: 'Aberto' },
  ]);
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, channel: 'Geral', author: 'Ana Ferreira', text: 'Bom dia, equipe! Desejo um ótimo início de semana a todos.', time: '08:12' },
    { id: 2, channel: 'Geral', author: 'Rafael Almeida', text: 'Bom dia! A Sala 03 já está pronta para os atendimentos.', time: '08:15' },
    { id: 3, channel: 'Geral', author: 'Mariana Costa', text: 'Obrigada pelo aviso, Rafael. Bom trabalho a todos!', time: '08:18' },
    { id: 4, channel: 'Manutenção', author: 'Equipe de manutenção', text: 'Estamos verificando o ar-condicionado da Sala 06.', time: '09:05' },
  ]);
  const [employees, setEmployees] = useState<Employee[]>([
    { id: 1, name: 'Juliana Martins', email: 'juliana@example.com', role: 'superuser', permissions: { rooms: true, chat: true, tickets: true, users: true } },
    { id: 2, name: 'Mariana Costa', email: 'mariana@example.com', role: 'medico', permissions: { rooms: true, chat: true, tickets: true, users: false } },
    { id: 3, name: 'Lucas Silva', email: 'lucas@example.com', role: 'ti', permissions: { rooms: true, chat: true, tickets: true, users: false } },
    { id: 4, name: 'Beatriz Lima', email: 'beatriz@example.com', role: 'enfermeiro', permissions: { rooms: true, chat: true, tickets: true, users: false } },
  ]);
  return <ClinicContext.Provider value={{ rooms, activity, tickets, messages, employees,
    updateRoom: (id, status, doctorId) => { setRooms(current => current.map(r => r.id === id ? updateRoomAssignment(r, status, doctorId) : r)); setActivity(a => [`Sala ${String(id).padStart(2, '0')} ${status === 'available' ? 'está disponível' : status === 'occupied' ? 'foi ocupada' : 'entrou em manutenção'}`, ...a].slice(0, 8)); },
    addTicket: ticket => setTickets(t => [{ ...ticket, id: Math.max(1042, ...t.map(i => i.id)) + 1, status: 'Aberto' }, ...t]),
    closeTicket: id => setTickets(t => t.map(i => i.id === id ? { ...i, status: 'Resolvido' } : i)),
    sendMessage: (channel, text) => setMessages(m => [...m, { id: Date.now(), channel, text, author: 'Você · demonstração', time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) }]),
    saveEmployee: (employee, id) => setEmployees(e => id ? e.map(i => i.id === id ? { ...employee, id } : i) : [...e, { ...employee, id: Date.now() }]),
  }}>{children}</ClinicContext.Provider>;
}
export function useClinic() { const context = useContext(ClinicContext); if (!context) throw new Error('ClinicProvider missing'); return context; }