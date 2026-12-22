export const roles = { superuser: 'Superuser', administrativo: 'Administrativo', medico: 'Médico', enfermeiro: 'Enfermeiro', auxiliar: 'Auxiliar', ti: 'TI', sala: 'Sala (computador/tablet)' };
export type Role = keyof typeof roles;
export const statuses = { available: { label: 'Disponível', className: 'status-available' }, occupied: { label: 'Ocupada', className: 'status-occupied' }, maintenance: { label: 'Manutenção', className: 'status-maintenance' } };
export type RoomStatus = keyof typeof statuses;
export function assignedDoctor(status: string, id: string | null) { return status === 'occupied' ? id : null; }
export function ticketLabel(ticket: { status: string; is_pending: boolean }) { return ticket.status === 'resolved' ? 'Resolvidos' : ticket.is_pending ? 'Pendentes' : 'Abertos'; }
export function canManageUsers(role?: { is_admin: boolean } | null) { return role?.is_admin === true; }