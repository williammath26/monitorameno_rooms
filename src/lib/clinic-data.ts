export type RoomStatus = 'available' | 'occupied' | 'maintenance';
export type Room = { id: number; name: string; specialty: string; floor: string; status: RoomStatus; doctorId: string | null; updated: string };
export const statuses: Record<RoomStatus, { label: string; className: string }> = {
  available: { label: 'Disponível', className: 'status-available' },
  occupied: { label: 'Ocupada', className: 'status-occupied' },
  maintenance: { label: 'Manutenção', className: 'status-maintenance' },
};
export const roles = { superuser: 'Superuser', administrativo: 'Administrativo', medico: 'Médico', enfermeiro: 'Enfermeiro', ti: 'TI' };
export type Role = keyof typeof roles;
export const doctors = [
  { id: 'd1', name: 'Dra. Mariana Costa', specialty: 'Cardiologia', initials: 'MC', crm: 'CRM 154.203' },
  { id: 'd2', name: 'Dr. Rafael Almeida', specialty: 'Ortopedia', initials: 'RA', crm: 'CRM 168.452' },
  { id: 'd3', name: 'Dra. Camila Santos', specialty: 'Dermatologia', initials: 'CS', crm: 'CRM 172.901' },
  { id: 'd4', name: 'Dr. Pedro Oliveira', specialty: 'Clínica geral', initials: 'PO', crm: 'CRM 145.876' },
  { id: 'd5', name: 'Dra. Ana Ferreira', specialty: 'Pediatria', initials: 'AF', crm: 'CRM 182.034' },
];
export const initialRooms: Room[] = [
  { id: 1, name: 'Sala 01', specialty: 'Cardiologia', floor: 'Térreo', status: 'occupied', doctorId: 'd1', updated: 'Há 12 min' },
  { id: 2, name: 'Sala 02', specialty: 'Clínica geral', floor: 'Térreo', status: 'available', doctorId: null, updated: 'Há 5 min' },
  { id: 3, name: 'Sala 03', specialty: 'Ortopedia', floor: 'Térreo', status: 'occupied', doctorId: 'd2', updated: 'Há 18 min' },
  { id: 4, name: 'Sala 04', specialty: 'Dermatologia', floor: 'Térreo', status: 'occupied', doctorId: 'd3', updated: 'Há 8 min' },
  { id: 5, name: 'Sala 05', specialty: 'Pediatria', floor: 'Térreo', status: 'available', doctorId: null, updated: 'Há 3 min' },
  { id: 6, name: 'Sala 06', specialty: 'Clínica geral', floor: 'Térreo', status: 'maintenance', doctorId: null, updated: 'Há 35 min' },
  { id: 7, name: 'Sala 07', specialty: 'Clínica geral', floor: '1º andar', status: 'occupied', doctorId: 'd4', updated: 'Há 22 min' },
  { id: 8, name: 'Sala 08', specialty: 'Ginecologia', floor: '1º andar', status: 'available', doctorId: null, updated: 'Há 10 min' },
  { id: 9, name: 'Sala 09', specialty: 'Pediatria', floor: '1º andar', status: 'occupied', doctorId: 'd5', updated: 'Há 15 min' },
  { id: 10, name: 'Sala 10', specialty: 'Neurologia', floor: '1º andar', status: 'available', doctorId: null, updated: 'Há 7 min' },
  { id: 11, name: 'Sala 11', specialty: 'Procedimentos', floor: '1º andar', status: 'maintenance', doctorId: null, updated: 'Há 1 h' },
  { id: 12, name: 'Sala 12', specialty: 'Clínica geral', floor: '1º andar', status: 'available', doctorId: null, updated: 'Há 2 min' },
];
export function updateRoomAssignment(room: Room, status: RoomStatus, doctorId: string | null): Room {
  return { ...room, status, doctorId: status === 'occupied' ? doctorId : null, updated: 'Agora' };
}
export function roomCounts(rooms: Room[]) {
  return { total: rooms.length, available: rooms.filter(r => r.status === 'available').length, occupied: rooms.filter(r => r.status === 'occupied').length, maintenance: rooms.filter(r => r.status === 'maintenance').length };
}