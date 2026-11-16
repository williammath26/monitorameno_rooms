import { describe, expect, it } from 'vitest';
import { initialRooms, roomCounts, updateRoomAssignment, statuses, roles } from './clinic-data';
describe('Room state rules', () => {
  it('clears a doctor when a room is available', () => { expect(updateRoomAssignment(initialRooms[0], 'available', 'd1').doctorId).toBeNull(); });
  it('clears a doctor when a room is in maintenance', () => { expect(updateRoomAssignment(initialRooms[0], 'maintenance', 'd1').doctorId).toBeNull(); });
  it('allocates a doctor to an occupied room', () => { expect(updateRoomAssignment(initialRooms[1], 'occupied', 'd2').doctorId).toBe('d2'); });
  it('counts each of the requested room states', () => { expect(roomCounts(initialRooms)).toEqual({ total: 12, available: 5, occupied: 5, maintenance: 2 }); });
  it('supports the three specified status values', () => { expect(Object.keys(statuses)).toEqual(['available', 'occupied', 'maintenance']); });
  it('supports the five specified employee roles', () => { expect(Object.keys(roles)).toEqual(['superuser', 'administrativo', 'medico', 'enfermeiro', 'ti']); });
});